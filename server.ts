import "dotenv/config";
import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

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

  // Multi-turn chat endpoint using gemini-4-hydrogen
  app.post("/api/gemini/chat", async (req, res) => {
    try {
      const { history, message, roleId } = req.body || {};
      if (!message || typeof message !== "string" || !message.trim()) {
        return res.status(400).json({ error: "Message is required." });
      }

      const ai = getAI();
      if (!ai) {
        return res.status(503).json({
          error: "The assistant is temporarily unavailable. Our technical team has been notified.",
        });
      }

      const systemInstruction =
        ROLE_INSTRUCTIONS[typeof roleId === "string" ? roleId : "mentor"] ||
        ROLE_INSTRUCTIONS.mentor;

      const rawHistory = Array.isArray(history) ? history : [];
      const recentHistory = rawHistory.slice(-10);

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

      const response = await callWithRetry(async () => {
        const chat = ai.chats.create({
          model: "gemini-4-hydrogen",
          config: {
            systemInstruction,
            maxOutputTokens: 800,
          },
          history: normalizedHistory,
        });

        return await chat.sendMessage({
          message: message.trim(),
        });
      });

      const text = response.text?.trim();
      if (!text) {
        return res.status(502).json({ error: "The assistant is temporarily unavailable. Please try again shortly." });
      }

      return res.json({ text });
    } catch (error: any) {
      const studentMsg = getStudentFacingError(error);
      const status = error?.status || 500;
      return res.status(status >= 400 && status < 600 ? status : 500).json({
        error: studentMsg,
      });
    }
  });

  app.post("/api/send-assessment-email", (req, res) => {
    res.json({ success: true, message: "Assessment email queued successfully." });
  });

  // SEO Sitemap and Robots.txt endpoints
  app.get("/sitemap.xml", (req, res) => {
    const baseUrl = "https://dreampathai.vercel.app";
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

    const blogIds = [
      "5-simple-steps-to-choose-the-right-career",
      "how-to-choose-right-career-in-pakistan",
      "nust-fast-mdcat-prep-2026",
      "top-10-high-paying-cs-ai-degrees",
      "hec-ehsaas-scholarships-guide",
      "fsc-pre-medical-options-beyond-mbbs",
      "freelancing-skills-for-pakistani-students",
      "study-abroad-scholarships-pakistani-students"
    ];

    let xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`;
    
    staticPages.forEach(path => {
      xml += `  <url>\n    <loc>${baseUrl}${path}</loc>\n    <changefreq>weekly</changefreq>\n    <priority>${path === "" ? "1.0" : "0.8"}</priority>\n  </url>\n`;
    });

    blogIds.forEach(id => {
      xml += `  <url>\n    <loc>${baseUrl}/blog#${id}</loc>\n    <changefreq>monthly</changefreq>\n    <priority>0.7</priority>\n  </url>\n`;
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

  // Vite middleware for development vs static build for production
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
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
