import "server-only";
import { GoogleGenAI } from "@google/genai";

export const GEMINI_MODEL = "gemini-2.5-flash";
export const GEMINI_TIMEOUT_MS = 10_000;

let cachedClient: GoogleGenAI | null = null;

function getClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not set");
  }
  if (!cachedClient) {
    cachedClient = new GoogleGenAI({ apiKey });
  }
  return cachedClient;
}

async function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<T>((_, reject) => {
    timer = setTimeout(() => reject(new Error(`${label} timed out after ${ms}ms`)), ms);
  });
  try {
    return await Promise.race([promise, timeout]);
  } finally {
    if (timer !== undefined) clearTimeout(timer);
  }
}

export const __testing = { withTimeout };

export interface GenerateInput {
  systemPrompt: string;
  userPrompt: string;
}

export async function generateText({ systemPrompt, userPrompt }: GenerateInput): Promise<string> {
  const client = getClient();
  const response = await withTimeout(
    client.models.generateContent({
      model: GEMINI_MODEL,
      contents: userPrompt,
      config: { systemInstruction: systemPrompt },
    }),
    GEMINI_TIMEOUT_MS,
    "gemini",
  );
  const text = response.text;
  if (typeof text !== "string" || text.trim().length === 0) {
    throw new Error("gemini returned empty text");
  }
  return text.trim();
}
