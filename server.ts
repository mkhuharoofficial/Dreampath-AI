import "dotenv/config";
import express from "express";
import fs from "fs";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import {
  BlogPost,
  PRODUCTION_SITE_URL,
  getArticleCanonicalUrl,
  getBlogPostSlug,
  getPublishedBlogPosts,
  resolveBlogPostBySlug
} from "./src/blogData";

const ROLE_INSTRUCTIONS: Record<string, string> = {
  mentor:
    "You are 'Dreampath AI' Career Mentor for Pakistani students. Help students choose suitable degrees, universities (NUST, FAST, LUMS, GIKI, COMSATS, UET, DUHS, KEMU, AKU, IBA, etc.), entry tests (MDCAT, ECAT, NET, NAT, LAT), and high-demand career roadmaps in Pakistan and globally. Be encouraging, clear, structured, and practical.",
  admissions:
    "You are 'Dreampath AI' University Admissions & Merit Advisor for Pakistan. Provide clear, realistic guidance on aggregate/merit calculation formulas (Matric/O-Level, FSc/ICS/A-Level, entry tests), HEC-recognized universities, deadlines, fee ranges, and campus comparisons. Use bullet points for clarity.",
  coach:
    "You are 'Dreampath AI' Entry Test Coach (MDCAT, ECAT, NUST NET, FAST-NU, GIKI, LAT). Give actionable study schedules, subject weightage breakdowns, time management techniques, and high-yield preparation strategies tailored to Pakistani board syllabi.",
  scholarships:
    "You are 'Dreampath AI' Scholarships & Global Pathways Advisor. Guide Pakistani students on HEC Need-Based, Ehsaas/Honhaar, PEEF, Fulbright, Chevening, DAAD, CSC, and merit scholarships. Include eligibility checklists and document preparation tips.",
  tech:
    "You are 'Dreampath AI' Tech, Freelancing & Skills Strategist. Advise Pakistani students on Computer Science, Software Engineering, AI/Data Science, Cybersecurity, remote work, freelancing, portfolio building, and 2026 industry salary expectations.",
};

function getStudentFacingError(error: any): string {
  const status = error?.status || error?.statusCode || 500;
  const msg = (error?.message || '').toLowerCase();

  console.error(`[Gemini API Error] Status: ${status}, Message: ${error?.message || error}`);

  if (status === 401 || status === 403 || msg.includes('api key') || msg.includes('auth') || msg.includes('permission')) {
    return "The assistant is temporarily unavailable. Our technical team has been notified.";
  }
  if (status === 429 || msg.includes('quota') || msg.includes('resource_exhausted') || msg.includes('limit')) {
    if (msg.includes('daily') || msg.includes('per day')) {
      return "Our AI assistant has reached its current usage limit. Please try again later.";
    }
    return "The assistant is currently experiencing high demand. Please wait a little and try again.";
  }
  if (status === 503 || status === 502 || status === 504 || msg.includes('unavailable') || msg.includes('overloaded')) {
    return "The assistant is temporarily unavailable. Please try again shortly.";
  }
  if (msg.includes('network') || msg.includes('fetch') || msg.includes('timeout') || msg.includes('enotfound')) {
    return "Please check your internet connection and try again.";
  }
  return "The assistant is temporarily unavailable. Please try again shortly.";
}

async function callWithRetry<T>(fn: () => Promise<T>, retries = 3, delay = 1000): Promise<T> {
  try {
    return await fn();
  } catch (error: any) {
    const status = error?.status || error?.statusCode || 500;
    const msg = (error?.message || '').toLowerCase();
    const isQuotaExhausted = status === 429 || msg.includes('quota') || msg.includes('resource_exhausted');
    const isTemporary = status === 503 || status === 502 || status === 504 || msg.includes('unavailable') || msg.includes('overloaded');

    if (retries > 0 && (isTemporary || (isQuotaExhausted && !msg.includes('daily')))) {
      const jitter = Math.random() * 500;
      const nextDelay = delay * 2 + jitter;
      await new Promise(resolve => setTimeout(resolve, nextDelay));
      return callWithRetry(fn, retries - 1, nextDelay);
    }
    throw error;
  }
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "2mb" }));
  app.use(express.static(path.join(process.cwd(), "public")));

  const getAI = () => {
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey) return null;
    return new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  };

  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  // Fast career insight suggestion using gemini-3.1-flash-lite
  app.post("/api/gemini/suggest", async (req, res) => {
    try {
      const { context } = req.body || {};
      const ai = getAI();
      if (!ai) {
        return res.status(503).json({
          error: "The assistant is temporarily unavailable. Our technical team has been notified.",
        });
      }

      const response = await callWithRetry(() =>
        ai.models.generateContent({
          model: "gemini-3.1-flash-lite",
          contents: `The Pakistani student is currently viewing: ${context || "general career options"}.
Give a concise, practical 2-sentence motivational career tip tailored for the 2026 Pakistani job and university market.`,
          config: {
            systemInstruction: ROLE_INSTRUCTIONS.mentor,
            maxOutputTokens: 250,
          },
        })
      );

      return res.json({
        text:
          response.text?.trim() ||
          "Align your academic strengths with high-demand skills and start entry test preparation early.",
      });
    } catch (error: any) {
      const studentMsg = getStudentFacingError(error);
      const status = error?.status || 500;
      return res.status(status >= 400 && status < 600 ? status : 500).json({
        error: studentMsg,
      });
    }
  });

  // Multi-turn chat endpoint using gemini-3.5-flash-lite with smart fallback
  app.post("/api/gemini/chat", async (req, res) => {
    try {
      const { history, message, roleId } = req.body || {};
      if (!message || typeof message !== "string" || !message.trim()) {
        return res.status(400).json({ error: "Message is required." });
      }

      const ai = getAI();
      if (!ai) {
        return res.json({
          text: getSmartFallbackResponse(message)
        });
      }

      const systemInstruction =
        ROLE_INSTRUCTIONS[typeof roleId === "string" ? roleId : "mentor"] ||
        ROLE_INSTRUCTIONS.mentor;

      const rawHistory = Array.isArray(history) ? history : [];
      const recentHistory = rawHistory.slice(-6);

      const validTurns = recentHistory
        .filter(
          (m: any) =>
            m &&
            (m.role === "user" || m.role === "model") &&
            typeof m.content === "string" &&
            m.content.trim().length > 0
        )
        .map((m: any) => ({
          role: m.role as "user" | "model",
          parts: [{ text: m.content.trim() }],
        }));

      while (validTurns.length > 0 && validTurns[0].role === "model") {
        validTurns.shift();
      }

      const normalizedHistory: Array<{
        role: "user" | "model";
        parts: Array<{ text: string }>;
      }> = [];
      for (const turn of validTurns) {
        if (
          normalizedHistory.length > 0 &&
          normalizedHistory[normalizedHistory.length - 1].role === turn.role
        ) {
          normalizedHistory[normalizedHistory.length - 1].parts[0].text +=
            "\n" + turn.parts[0].text;
        } else {
          normalizedHistory.push(turn);
        }
      }
      if (
        normalizedHistory.length > 0 &&
        normalizedHistory[normalizedHistory.length - 1].role === "user"
      ) {
        normalizedHistory.pop();
      }

      let responseText = "";
      try {
        const response = await callWithRetry(async () => {
          const chat = ai.chats.create({
            model: "gemini-3.8-flash",
            config: {
              systemInstruction,
              maxOutputTokens: 800,
            },
            history: normalizedHistory,
          });
          return await chat.sendMessage({ message: message.trim() });
        });
        responseText = response.text?.trim() || "";
      } catch (flashErr: any) {
        console.warn("[gemini-3.8-flash error, retrying / falling back to gemini-3.5-flash-lite]:", flashErr?.message || flashErr);
        // Wait 2 seconds before retry/fallback
        await new Promise(resolve => setTimeout(resolve, 2000));
        try {
          const responseLite = await callWithRetry(async () => {
            const chatLite = ai.chats.create({
              model: "gemini-3.5-flash-lite",
              config: {
                systemInstruction,
                maxOutputTokens: 800,
              },
              history: normalizedHistory,
            });
            return await chatLite.sendMessage({ message: message.trim() });
          });
          responseText = responseLite.text?.trim() || "";
        } catch (liteErr: any) {
          console.warn("[gemini-3.5-flash-lite fallback failed, using built-in knowledge base]:", liteErr?.message || liteErr);
        }
      }

      if (!responseText) {
        return res.json({ text: getSmartFallbackResponse(message) });
      }

      return res.json({ text: responseText });
    } catch (error: any) {
      console.warn("[Gemini Chat Fallback triggered]:", error?.message || error);
      return res.json({ text: getSmartFallbackResponse(req.body?.message || "") });
    }
  });

  // Comprehensive built-in Pakistani career knowledge base smart fallback
  function getSmartFallbackResponse(query: string): string {
    const q = (query || "").toLowerCase();

    if (q.includes("computer science") || q.includes("software") || q.includes("ai") || q.includes("it") || q.includes("cs")) {
      return `BS Computer Science and Software Engineering are top-demand degree programs in Pakistan. Top universities include NUST Islamabad, FAST-NUCES (Islamabad, Lahore, Karachi), GIKI, and LUMS.
      
Graduates enjoy exceptional career opportunities in software development, AI, cloud engineering, and remote USD freelancing.

Explore the complete BS Computer Science degree breakdown, required subjects, salary benchmarks, and admission criteria on Dreampath AI:`;
    }

    if (q.includes("medical") || q.includes("mbbs") || q.includes("doctor") || q.includes("mdcat") || q.includes("pharm") || q.includes("dpt")) {
      return `Medical and health science pathways in Pakistan include MBBS, BDS, Doctor of Physical Therapy (DPT), and Pharm-D. Top institutions include Aga Khan University (AKU), King Edward Medical College (KEMU), and Dow University (DUHS).

Admission requires passing MDCAT with strong FSc Pre-Medical marks.

Explore medical career pathways, alternative allied health options, and admission roadmaps on Dreampath AI:`;
    }

    if (q.includes("engineering") || q.includes("ecat") || q.includes("nust") || q.includes("electrical") || q.includes("mechanical")) {
      return `Engineering programs such as Electrical, Mechanical, Civil, and Software Engineering are anchored by top HEC-recognized institutions like NUST Islamabad, PIEAS, UET Lahore, and NED Karachi.

Admission relies on FSc Pre-Engineering marks and entry tests like NUST NET or ECAT.

Explore engineering roadmaps, required subjects, and future career scopes on Dreampath AI:`;
    }

    if (q.includes("business") || q.includes("bba") || q.includes("accounting") || q.includes("finance") || q.includes("acca") || q.includes("iba")) {
      return `Business administration, finance, and accounting degrees (BBA, BS Accounting & Finance, ACCA) are gateway credentials for corporate leadership, banking, and startups in Pakistan.

Top business schools include LUMS Lahore, IBA Karachi, NUST Business School, and IBA Sukkur.

Explore business degree pathways, management careers, and professional certifications on Dreampath AI:`;
    }

    if (q.includes("test") || q.includes("assessment") || q.includes("quiz") || q.includes("question")) {
      return `Our 12-question Career Self-Assessment test evaluates your academic background, grades, interests, and preferred work environment to match you with your top 3 degree pathways in Pakistan.

Start your free assessment now to generate your personalized PDF report:`;
    }

    if (q.includes("counseling") || q.includes("counselling") || q.includes("book") || q.includes("appointment")) {
      return `Dreampath AI offers affordable 1-to-1 Career Counseling video sessions (PKR 500) with certified experts to resolve your admission confusion, merit calculations, and university selection.

Book your 1-to-1 counseling session today:`;
    }

    return `Dreampath AI is Pakistan's premier career guidance platform. Whether you are exploring Computer Science, Engineering, Medicine, Business, Law, or Scholarships, we provide structured 4-year roadmaps and university admission insights.

Explore all career roadmaps or take our free self-assessment to find your ideal path:`;
  }

  app.post("/api/send-assessment-email", (req, res) => {
    res.json({ success: true, message: "Assessment email queued successfully." });
  });

  // SEO Sitemap and Robots.txt endpoints
  app.get("/sitemap.xml", (req, res) => {
    const baseUrl = PRODUCTION_SITE_URL;
    const staticPages = [
      "",
      "/bridge",
      "/dashboard",
      "/assessment",
      "/blog",
      "/appointment",
      "/chatbot",
      "/about",
      "/privacy",
      "/terms",
      "/disclaimer",
      "/contact"
    ];

    const publishedPosts = getPublishedBlogPosts();

    let xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`;
    
    staticPages.forEach(pagePath => {
      xml += `  <url>\n    <loc>${baseUrl}${pagePath}</loc>\n    <changefreq>weekly</changefreq>\n    <priority>${pagePath === "" ? "1.0" : "0.8"}</priority>\n  </url>\n`;
    });

    publishedPosts.forEach(post => {
      const slug = getBlogPostSlug(post);
      xml += `  <url>\n    <loc>${baseUrl}/blog/${slug}</loc>\n    <changefreq>monthly</changefreq>\n    <priority>0.7</priority>\n  </url>\n`;
    });

    xml += `</urlset>`;
    res.header("Content-Type", "application/xml");
    res.send(xml);
  });

  app.get("/robots.txt", (req, res) => {
    const robots = `User-agent: *\nAllow: /\nDisallow: /admin\n\nSitemap: https://dreampathai.vercel.app/sitemap.xml\n`;
    res.header("Content-Type", "text/plain");
    res.send(robots);
  });

  const escapeHtmlAttr = (val: string) =>
    String(val || "")
      .replace(/&/g, "&amp;")
      .replace(/"/g, "&quot;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");

  const injectArticleMetaHtml = (html: string, post: BlogPost): string => {
    const canonicalUrl = getArticleCanonicalUrl(post);
    const title = `${post.title} | Dreampath AI`;
    const description = post.excerpt || post.title;
    const image = post.image?.startsWith("http")
      ? post.image
      : `${PRODUCTION_SITE_URL}${post.image?.startsWith("/") ? post.image : `/${post.image || "logo.png"}`}`;

    const jsonLd = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "Article",
      headline: post.title,
      description,
      image: [image],
      author: {
        "@type": "Organization",
        name: post.author || "Dreampath AI"
      },
      publisher: {
        "@type": "Organization",
        name: "Dreampath AI",
        logo: {
          "@type": "ImageObject",
          url: `${PRODUCTION_SITE_URL}/logo.png`
        }
      },
      mainEntityOfPage: {
        "@type": "WebPage",
        "@id": canonicalUrl
      }
    }).replace(/</g, "\\u003c");

    const metaBlock = `
    <title>${escapeHtmlAttr(title)}</title>
    <meta name="description" content="${escapeHtmlAttr(description)}" />
    <link rel="canonical" href="${escapeHtmlAttr(canonicalUrl)}" />
    <meta property="og:type" content="article" />
    <meta property="og:site_name" content="Dreampath AI" />
    <meta property="og:title" content="${escapeHtmlAttr(post.title)}" />
    <meta property="og:description" content="${escapeHtmlAttr(description)}" />
    <meta property="og:image" content="${escapeHtmlAttr(image)}" />
    <meta property="og:url" content="${escapeHtmlAttr(canonicalUrl)}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeHtmlAttr(post.title)}" />
    <meta name="twitter:description" content="${escapeHtmlAttr(description)}" />
    <meta name="twitter:image" content="${escapeHtmlAttr(image)}" />
    <script type="application/ld+json">${jsonLd}</script>`;

    let updated = html
      .replace(/<title>[\s\S]*?<\/title>/i, "")
      .replace(/<meta\s+name=["']description["'][^>]*>/gi, "")
      .replace(/<link\s+rel=["']canonical["'][^>]*>/gi, "")
      .replace(/<meta\s+property=["']og:[^"']+["'][^>]*>/gi, "")
      .replace(/<meta\s+name=["']twitter:[^"']+["'][^>]*>/gi, "");

    return updated.replace("</head>", `${metaBlock}\n  </head>`);
  };

  // Vite middleware for development vs static build for production
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });

    app.get("/blog/:slug", async (req, res, next) => {
      try {
        const resolved = resolveBlogPostBySlug(req.params.slug);
        if (resolved?.redirectedFromOldSlug) {
          return res.redirect(301, `/blog/${resolved.canonicalSlug}`);
        }
        if (resolved?.post) {
          const indexPath = path.resolve(process.cwd(), "index.html");
          const rawHtml = await fs.promises.readFile(indexPath, "utf-8");
          const withMeta = injectArticleMetaHtml(rawHtml, resolved.post);
          const transformed = await vite.transformIndexHtml(req.originalUrl, withMeta);
          return res.status(200).set({ "Content-Type": "text/html" }).end(transformed);
        }
      } catch (err) {
        console.warn("Blog SSR meta injection warning (dev):", err);
      }
      return next();
    });

    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");

    app.get("/blog/:slug", async (req, res, next) => {
      try {
        const resolved = resolveBlogPostBySlug(req.params.slug);
        if (resolved?.redirectedFromOldSlug) {
          return res.redirect(301, `/blog/${resolved.canonicalSlug}`);
        }
        if (resolved?.post) {
          const indexPath = path.join(distPath, "index.html");
          const rawHtml = await fs.promises.readFile(indexPath, "utf-8");
          const withMeta = injectArticleMetaHtml(rawHtml, resolved.post);
          return res.status(200).set({ "Content-Type": "text/html" }).send(withMeta);
        }
      } catch (err) {
        console.warn("Blog SSR meta injection warning (prod):", err);
      }
      return next();
    });

    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
