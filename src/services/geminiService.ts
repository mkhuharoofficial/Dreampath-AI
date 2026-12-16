import type { ChatResourceCard } from '../data/chatbotKnowledgeBase';

/**
 * Dreampath AI - Client Service for Career Guidance AI Endpoints
 * Communicates strictly with server-side AI routes and never exposes technical errors or secrets.
 */

export type ChatMode = 'balanced' | 'fast';

export interface StudentCareerContext {
  studentName?: string;
  city?: string;
  province?: string;
  educationLevel?: string;
  academicPercentage?: string;
  careerStage: string;
  currentScreen: string;
  pageDescription: string;
  assessmentProgress: {
    step: number;
    answeredCount: number;
    totalQuestions: number;
    completed: boolean;
    targetDomain?: string;
    preferredTrack?: string;
  };
  selectedDegree?: {
    id: string;
    title: string;
    domain: string;
    category: string;
    duration: string;
    summary: string;
    universities: string[];
    salaryBenchmarks: string[];
    keySkills: string[];
  };
  savedDegrees: string[];
  counselingBooking?: {
    booked: boolean;
    status?: string;
    slot?: string;
  };
}

export interface ChatMessage {
  id?: string;
  role: 'user' | 'model';
  content: string;
  isError?: boolean;
  source?: 'online' | 'prepared';
  resources?: ChatResourceCard[];
  notice?: string;
  errorCode?: 'HIGH_DEMAND' | 'CONNECTION';
  retryPrompt?: string;
}

export interface ChatResponseResult {
  text: string;
  model?: string;
}

export interface ChatOptions {
  context?: string;
  userContext?: StudentCareerContext;
  mode?: ChatMode;
}

export const SAFE_CHAT_MESSAGES = {
  HIGH_DEMAND:
    'Our AI Career Assistant is temporarily experiencing high demand. You can try again shortly or continue exploring our career guidance resources.',
  CONNECTION:
    "I'm having trouble connecting to the online assistant. You can still explore our career guidance resources below.",
  PREPARED_MODE:
    "You're using Dreampath AI Career Help. Explore the categories and resources below.",
} as const;

export class ChatServiceError extends Error {
  status: number;
  errorCode: 'HIGH_DEMAND' | 'CONNECTION';

  constructor(errorCode: 'HIGH_DEMAND' | 'CONNECTION', status = 503, customMessage?: string) {
    super(
      customMessage ||
        (errorCode === 'HIGH_DEMAND'
          ? SAFE_CHAT_MESSAGES.HIGH_DEMAND
          : SAFE_CHAT_MESSAGES.CONNECTION)
    );
    this.errorCode = errorCode;
    this.status = status;
  }
}

const REQUEST_TIMEOUT_MS = 18000;

async function fetchWithTimeout(url: string, init: RequestInit): Promise<Response> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } catch {
    throw new ChatServiceError('CONNECTION', 0);
  } finally {
    clearTimeout(timeoutId);
  }
}

async function parseSafeApiError(res: Response): Promise<ChatServiceError> {
  const raw = await res.text().catch(() => '');
  let parsed: any = null;
  if (raw) {
    try {
      parsed = JSON.parse(raw);
    } catch {
      parsed = null;
    }
  }

  if (parsed?.errorCode === 'HIGH_DEMAND' || res.status === 429 || res.status === 503) {
    const safeMsg =
      parsed?.errorCode === 'CONNECTION'
        ? SAFE_CHAT_MESSAGES.CONNECTION
        : SAFE_CHAT_MESSAGES.HIGH_DEMAND;
    return new ChatServiceError(
      parsed?.errorCode === 'CONNECTION' ? 'CONNECTION' : 'HIGH_DEMAND',
      res.status,
      typeof parsed?.error === 'string' && !/api|key|fetch|http|404|vercel|serverless/i.test(parsed.error)
        ? parsed.error
        : safeMsg
    );
  }

  return new ChatServiceError('CONNECTION', res.status);
}

/**
 * Generates a fast contextual career insight tip via the server-side endpoint.
 */
export const getAISuggestion = async (
  context: string,
  userContext?: StudentCareerContext
): Promise<string> => {
  const res = await fetchWithTimeout('/api/gemini/suggest', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ context, userContext }),
  });

  if (!res.ok) {
    throw await parseSafeApiError(res);
  }

  const data = await res.json().catch(() => ({}));
  if (!data?.text || typeof data.text !== 'string') {
    throw new ChatServiceError('CONNECTION', 503);
  }

  return data.text;
};

/**
 * Multi-turn chat handler (non-streaming) via server-side Gemini Chat API.
 */
export const chatWithMentor = async (
  history: ChatMessage[],
  currentMessage: string,
  options?: ChatOptions
): Promise<ChatResponseResult> => {
  const res = await fetchWithTimeout('/api/gemini/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      history: history.slice(-6).map((m) => ({ role: m.role, content: m.content })),
      message: currentMessage,
      context: options?.context,
      userContext: options?.userContext,
      mode: options?.mode || 'fast',
    }),
  });

  if (!res.ok) {
    throw await parseSafeApiError(res);
  }

  const data = await res.json().catch(() => ({}));
  if (!data?.text || typeof data.text !== 'string') {
    throw new ChatServiceError('CONNECTION', 503);
  }

  return {
    text: data.text,
    model: data.model,
  };
};

function processSseEventBlock(
  rawEvent: string,
  onDelta: (chunk: string) => void,
  onModel: (model: string) => void
) {
  const lines = rawEvent.split(/\r?\n/);
  for (const line of lines) {
    if (!line.startsWith('data: ')) continue;
    const payloadStr = line.slice(6).trim();
    if (!payloadStr) continue;

    let parsed: any;
    try {
      parsed = JSON.parse(payloadStr);
    } catch {
      continue;
    }

    if (parsed.error) {
      throw new ChatServiceError(
        parsed.errorCode === 'HIGH_DEMAND' ? 'HIGH_DEMAND' : 'CONNECTION',
        503
      );
    }
    if (typeof parsed.chunk === 'string' && parsed.chunk.length > 0) {
      onDelta(parsed.chunk);
    }
    if (parsed.model) {
      onModel(parsed.model);
    }
  }
}

/**
 * Multi-turn streaming chat handler via Server-Sent Events (SSE).
 * Falls back cleanly to standard non-streaming JSON chat if streaming is unavailable.
 */
export const streamChatWithMentor = async (
  history: ChatMessage[],
  currentMessage: string,
  onChunk: (chunkText: string) => void,
  options?: ChatOptions
): Promise<ChatResponseResult> => {
  let fullText = '';
  let usedModel: string | undefined;

  const trimmedHistory = history
    .slice(-6)
    .map((m) => ({ role: m.role, content: m.content }));

  const fallbackToNonStreaming = async (): Promise<ChatResponseResult> => {
    const result = await chatWithMentor(history, currentMessage, options);
    onChunk(result.text);
    return result;
  };

  let res: Response;
  try {
    res = await fetchWithTimeout('/api/gemini/chat/stream', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        history: trimmedHistory,
        message: currentMessage,
        context: options?.context,
        userContext: options?.userContext,
        mode: options?.mode || 'fast',
      }),
    });
  } catch {
    return fallbackToNonStreaming();
  }

  if (!res.ok) {
    const apiErr = await parseSafeApiError(res);
    if (apiErr.errorCode === 'HIGH_DEMAND') {
      throw apiErr;
    }
    return fallbackToNonStreaming();
  }

  const contentType = res.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    const data = await res.json().catch(() => ({}));
    if (data?.text && typeof data.text === 'string') {
      onChunk(data.text);
      return { text: data.text, model: data.model };
    }
    throw new ChatServiceError('CONNECTION', 503);
  }

  if (!res.body) {
    return fallbackToNonStreaming();
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) {
        buffer += decoder.decode();
        break;
      }

      buffer += decoder.decode(value, { stream: true });
      const events = buffer.split(/\r?\n\r?\n/);
      buffer = events.pop() || '';

      for (const rawEvent of events) {
        processSseEventBlock(
          rawEvent,
          (delta) => {
            fullText += delta;
            onChunk(delta);
          },
          (model) => {
            usedModel = model;
          }
        );
      }
    }

    if (buffer.trim()) {
      processSseEventBlock(
        buffer,
        (delta) => {
          fullText += delta;
          onChunk(delta);
        },
        (model) => {
          usedModel = model;
        }
      );
    }
  } catch (err) {
    if (!fullText.trim()) {
      return fallbackToNonStreaming();
    }
    if (err instanceof ChatServiceError) throw err;
    throw new ChatServiceError('CONNECTION', 503);
  }

  if (!fullText.trim()) {
    return fallbackToNonStreaming();
  }

  return { text: fullText, model: usedModel };
};
