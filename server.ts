import "dotenv/config";
import express from "express";
import fs from "fs";
import path from "path";
import { createServer as createViteServer } from "vite";
import {
  generateCareerChatReply,
  generateCareerSuggestion,
  USER_SAFE_MESSAGES,
} from "./api/_lib/geminiServer";
import {
  BlogPost,
  PRODUCTION_SITE_URL,
  getArticleCanonicalUrl,
  getBlogPostSlug,
  getPublishedBlogPosts,
  resolveBlogPostBySlug
} from "./src/blogData";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "2mb" }));
  app.use(express.static(path.join(process.cwd(), "public")));

  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  // Fast career insight suggestion using verified gemini-3.5-flash-lite
  app.post("/api/gemini/suggest", async (req, res) => {
    try {
      const { context, userContext } = req.body || {};
      const result = await generateCareerSuggestion(context, userContext);

      if (result.ok === false) {
        return res.status(result.status).json({
          ok: false,
          errorCode: result.errorCode,
          error: result.error,
        });
      }

      return res.json({ ok: true, text: result.text });
    } catch {
      return res.status(503).json({
        ok: false,
        errorCode: "CONNECTION",
        error: USER_SAFE_MESSAGES.CONNECTION,
      });
    }
  });

  // Multi-turn streaming chat endpoint (SSE)
  app.post("/api/gemini/chat/stream", async (req, res) => {
    try {
      const { history, message, context, userContext, mode } = req.body || {};
      const result = await generateCareerChatReply({
        history,
        message,
        context,
        userContext,
        mode,
      });

      if (result.ok === false) {
        return res.status(result.status).json({
          ok: false,
          errorCode: result.errorCode,
          error: result.error,
        });
      }

      res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
      res.setHeader("Cache-Control", "no-cache, no-transform");
      res.setHeader("Connection", "keep-alive");

      const words = result.text.split(/(\s+)/);
      const chunkSize = 18;
      for (let i = 0; i < words.length; i += chunkSize) {
        const piece = words.slice(i, i + chunkSize).join("");
        res.write(`data: ${JSON.stringify({ chunk: piece, model: result.model })}\n\n`);
      }
      res.write(`data: ${JSON.stringify({ done: true, model: result.model })}\n\n`);
      return res.end();
    } catch {
      return res.status(503).json({
        ok: false,
        errorCode: "CONNECTION",
        error: USER_SAFE_MESSAGES.CONNECTION,
      });
    }
  });

  // Multi-turn chat endpoint (JSON)
  app.post("/api/gemini/chat", async (req, res) => {
    try {
      const { history, message, context, userContext, mode } = req.body || {};
      const result = await generateCareerChatReply({
        history,
        message,
        context,
        userContext,
        mode,
      });

      if (result.ok === false) {
        return res.status(result.status).json({
          ok: false,
          errorCode: result.errorCode,
          error: result.error,
        });
      }

      return res.json({
        ok: true,
        mode: "online",
        text: result.text,
        model: result.model,
        fallbackUsed: result.fallbackUsed,
      });
    } catch {
      return res.status(503).json({
        ok: false,
        errorCode: "CONNECTION",
        error: USER_SAFE_MESSAGES.CONNECTION,
      });
    }
  });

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
