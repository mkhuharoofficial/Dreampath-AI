import { generateCareerChatReply, parseJsonBody, USER_SAFE_MESSAGES } from "../../_lib/geminiServer";

export default async function handler(req: any, res: any) {
  if (req.method !== "POST") {
    return res.status(405).json({ ok: false, error: "Method not allowed." });
  }

  try {
    const body = parseJsonBody(req.body);
    const result = await generateCareerChatReply({
      history: body.history,
      message: body.message,
      context: body.context,
      userContext: body.userContext,
      mode: body.mode,
    });

    if (result.ok === false) {
      return res.status(result.status).json({
        ok: false,
        errorCode: result.errorCode,
        error: result.error,
      });
    }

    // Respond with SSE stream format cleanly supported by streamChatWithMentor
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
}
