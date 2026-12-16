import { generateCareerSuggestion, parseJsonBody, USER_SAFE_MESSAGES } from "../_lib/geminiServer";

export default async function handler(req: any, res: any) {
  if (req.method !== "POST") {
    return res.status(405).json({ ok: false, error: "Method not allowed." });
  }

  try {
    const body = parseJsonBody(req.body);
    const result = await generateCareerSuggestion(body.context, body.userContext);

    if (result.ok === false) {
      return res.status(result.status).json({
        ok: false,
        errorCode: result.errorCode,
        error: result.error,
      });
    }

    return res.status(200).json({ ok: true, text: result.text });
  } catch {
    return res.status(503).json({
      ok: false,
      errorCode: "CONNECTION",
      error: USER_SAFE_MESSAGES.CONNECTION,
    });
  }
}
