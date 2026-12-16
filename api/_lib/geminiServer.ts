import { GoogleGenAI } from "@google/genai";

export const PRIMARY_LITE_MODEL = "gemini-3.5-flash-lite";
export const DETAILED_MODEL = "gemini-3.8-flash";

export const USER_SAFE_MESSAGES = {
  HIGH_DEMAND:
    "Our AI Career Assistant is temporarily experiencing high demand. You can try again shortly or continue exploring our career guidance resources.",
  CONNECTION:
    "I'm having trouble connecting to the online assistant. You can still explore our career guidance resources below.",
  BAD_REQUEST: "Please enter a question before sending.",
} as const;

export type SafeErrorCode = "HIGH_DEMAND" | "CONNECTION" | "BAD_REQUEST";

export interface NormalizedTurn {
  role: "user" | "model";
  parts: Array<{ text: string }>;
}

const BASE_SYSTEM_INSTRUCTION = `You are Dreampath AI Assistant, a knowledgeable, practical Pakistani career, university admissions, entry test, and skills advisor.
Guidelines:
- Focus on Pakistani education paths (Matric/O-Level, FSc Pre-Med/Pre-Eng, ICS, I.Com, FA, A-Level), HEC-recognized universities (NUST, FAST-NUCES, LUMS, GIKI, COMSATS, UET, PIEAS, AKU, KEMU, DUHS, IBA, NED, PUCIT), entry tests (MDCAT, NUST NET, ECAT, FAST-NU, NAT, LAT), and local/international scholarships (HEC Need-Based, PEEF, Honhaar, Fulbright, Chevening, DAAD).
- Use concise headings (### Heading) and clean bullet points (-) so answers are easy to scan on mobile.
- Give realistic, honest guidance (duration, eligibility, merit weightage, practical skills, backups).
- Never mention API keys, quotas, backend routes, or technical internals.
- Keep responses clear and focused (under 240 words unless detailed comparison is asked).`;

function buildSystemInstruction(context?: string, userContext?: any): string {
  const extras: string[] = [];
  if (typeof context === "string" && context.trim()) {
    extras.push(`Student current page: ${context.trim().slice(0, 140)}.`);
  }
  if (userContext && typeof userContext === "object") {
    const bits: string[] = [];
    if (userContext.educationLevel) bits.push(`Education: ${String(userContext.educationLevel).slice(0, 60)}`);
    if (userContext.province) bits.push(`Region: ${String(userContext.province).slice(0, 40)}`);
    if (userContext.academicPercentage) bits.push(`Marks: ${String(userContext.academicPercentage).slice(0, 20)}`);
    if (userContext.selectedDegree?.title) {
      bits.push(`Viewing Degree: ${String(userContext.selectedDegree.title).slice(0, 80)}`);
    }
    if (bits.length > 0) {
      extras.push(`Student context -> ${bits.join(" | ")}`);
    }
  }
  return extras.length > 0
    ? `${BASE_SYSTEM_INSTRUCTION}\n\n${extras.join("\n")}`
    : BASE_SYSTEM_INSTRUCTION;
}

export function createGeminiClient(): GoogleGenAI | null {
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
}

export function normalizeChatHistory(history: unknown): NormalizedTurn[] {
  const rawHistory = Array.isArray(history) ? history : [];
  // Strictly send only the last 6 messages for fast responses & low quota usage
  const recentHistory = rawHistory.slice(-6);

  const validTurns: NormalizedTurn[] = recentHistory
    .filter(
      (m: any) =>
        m &&
        !m.isError &&
        (m.role === "user" || m.role === "model") &&
        typeof m.content === "string" &&
        m.content.trim().length > 0
    )
    .map((m: any) => ({
      role: m.role as "user" | "model",
      parts: [{ text: m.content.trim().slice(0, 1500) }],
    }));

  while (validTurns.length > 0 && validTurns[0].role === "model") {
    validTurns.shift();
  }

  const normalized: NormalizedTurn[] = [];
  for (const turn of validTurns) {
    if (normalized.length > 0 && normalized[normalized.length - 1].role === turn.role) {
      normalized[normalized.length - 1].parts[0].text += "\n" + turn.parts[0].text;
    } else {
      normalized.push(turn);
    }
  }

  if (normalized.length > 0 && normalized[normalized.length - 1].role === "user") {
    normalized.pop();
  }

  return normalized;
}

function classifyError(error: any): { status: number; code: SafeErrorCode; message: string } {
  const rawStatus = Number(error?.status || error?.statusCode || 500);
  const msg = String(error?.message || "").toLowerCase();

  if (
    rawStatus === 429 ||
    rawStatus === 503 ||
    msg.includes("quota") ||
    msg.includes("resource_exhausted") ||
    msg.includes("high demand") ||
    msg.includes("overloaded") ||
    msg.includes("unavailable") ||
    msg.includes("rate limit")
  ) {
    return {
      status: rawStatus === 429 ? 429 : 503,
      code: "HIGH_DEMAND",
      message: USER_SAFE_MESSAGES.HIGH_DEMAND,
    };
  }

  return {
    status: 503,
    code: "CONNECTION",
    message: USER_SAFE_MESSAGES.CONNECTION,
  };
}

function isRetryableTemporaryError(error: any): boolean {
  const status = Number(error?.status || error?.statusCode || 0);
  const msg = String(error?.message || "").toLowerCase();
  return (
    status === 429 ||
    status === 503 ||
    status === 502 ||
    status === 504 ||
    msg.includes("high demand") ||
    msg.includes("unavailable") ||
    msg.includes("overloaded") ||
    msg.includes("quota") ||
    msg.includes("resource_exhausted")
  );
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export interface ChatExecutionInput {
  history?: unknown;
  message: string;
  context?: string;
  userContext?: any;
  mode?: string;
}

export interface ChatExecutionSuccess {
  ok: true;
  text: string;
  model: string;
  fallbackUsed: boolean;
}

export interface ChatExecutionFailure {
  ok: false;
  status: number;
  errorCode: SafeErrorCode;
  error: string;
}

export type ChatExecutionResult = ChatExecutionSuccess | ChatExecutionFailure;

export async function generateCareerChatReply(
  input: ChatExecutionInput
): Promise<ChatExecutionResult> {
  const cleanMessage = typeof input.message === "string" ? input.message.trim() : "";
  if (!cleanMessage) {
    return {
      ok: false,
      status: 400,
      errorCode: "BAD_REQUEST",
      error: USER_SAFE_MESSAGES.BAD_REQUEST,
    };
  }

  const ai = createGeminiClient();
  if (!ai) {
    return {
      ok: false,
      status: 503,
      errorCode: "CONNECTION",
      error: USER_SAFE_MESSAGES.CONNECTION,
    };
  }

  const systemInstruction = buildSystemInstruction(input.context, input.userContext);
  const normalizedHistory = normalizeChatHistory(input.history);
  const isBalanced = input.mode === "balanced" || input.mode === "detailed";
  const primaryModel = isBalanced ? DETAILED_MODEL : PRIMARY_LITE_MODEL;
  const maxOutputTokens = isBalanced ? 750 : 600;

  // Attempt 1: Primary model
  try {
    const chat = ai.chats.create({
      model: primaryModel,
      config: { systemInstruction, maxOutputTokens },
      history: normalizedHistory,
    });
    const resp = await chat.sendMessage({ message: cleanMessage });
    const text = resp.text?.trim() || "";
    if (text) {
      return { ok: true, text, model: primaryModel, fallbackUsed: false };
    }
  } catch (err: any) {
    console.warn(`[Dreampath AI] Primary model (${primaryModel}) error:`, err?.status || "", err?.message || err);

    // Retry once after 2 seconds (or downgrade to gemini-3.5-flash-lite if detailed mode had high demand)
    if (isRetryableTemporaryError(err) || primaryModel !== PRIMARY_LITE_MODEL) {
      await wait(2000);
      try {
        const retryChat = ai.chats.create({
          model: PRIMARY_LITE_MODEL,
          config: { systemInstruction, maxOutputTokens },
          history: normalizedHistory,
        });
        const retryResp = await retryChat.sendMessage({ message: cleanMessage });
        const retryText = retryResp.text?.trim() || "";
        if (retryText) {
          return {
            ok: true,
            text: retryText,
            model: PRIMARY_LITE_MODEL,
            fallbackUsed: primaryModel !== PRIMARY_LITE_MODEL,
          };
        }
      } catch (retryErr: any) {
        console.warn(`[Dreampath AI] Retry model (${PRIMARY_LITE_MODEL}) error:`, retryErr?.status || "", retryErr?.message || retryErr);
        const classified = classifyError(retryErr);
        return {
          ok: false,
          status: classified.status,
          errorCode: classified.code,
          error: classified.message,
        };
      }
    }

    const classified = classifyError(err);
    return {
      ok: false,
      status: classified.status,
      errorCode: classified.code,
      error: classified.message,
    };
  }

  return {
    ok: false,
    status: 503,
    errorCode: "CONNECTION",
    error: USER_SAFE_MESSAGES.CONNECTION,
  };
}

export async function generateCareerSuggestion(
  context?: string,
  userContext?: any
): Promise<{ ok: true; text: string } | ChatExecutionFailure> {
  const ai = createGeminiClient();
  if (!ai) {
    return {
      ok: false,
      status: 503,
      errorCode: "CONNECTION",
      error: USER_SAFE_MESSAGES.CONNECTION,
    };
  }

  const systemInstruction = buildSystemInstruction(context, userContext);
  const prompt = `The Pakistani student is viewing: ${context || "Dreampath AI career guidance"}.
Give 1 concise, encouraging 2-sentence practical tip tailored to Pakistani admissions, entry tests, or job-ready skills.`;

  try {
    const response = await ai.models.generateContent({
      model: PRIMARY_LITE_MODEL,
      contents: prompt,
      config: { systemInstruction, maxOutputTokens: 180 },
    });
    const text = response.text?.trim();
    if (text) {
      return { ok: true, text };
    }
  } catch (err: any) {
    if (isRetryableTemporaryError(err)) {
      await wait(2000);
      try {
        const retry = await ai.models.generateContent({
          model: PRIMARY_LITE_MODEL,
          contents: prompt,
          config: { systemInstruction, maxOutputTokens: 180 },
        });
        const retryText = retry.text?.trim();
        if (retryText) return { ok: true, text: retryText };
      } catch (retryErr: any) {
        const classified = classifyError(retryErr);
        return { ok: false, status: classified.status, errorCode: classified.code, error: classified.message };
      }
    }
    const classified = classifyError(err);
    return { ok: false, status: classified.status, errorCode: classified.code, error: classified.message };
  }

  return {
    ok: true,
    text: "Pair your intermediate marks with early entry-test practice and 1 practical skill project this semester.",
  };
}

export function parseJsonBody(rawBody: any): Record<string, any> {
  if (!rawBody) return {};
  if (typeof rawBody === "string") {
    try {
      return JSON.parse(rawBody);
    } catch {
      return {};
    }
  }
  if (typeof rawBody === "object") return rawBody;
  return {};
}
