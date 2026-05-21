import { NextResponse } from "next/server";
import type { Tone } from "@/types/quiz";
import { summarySystemPrompt, summaryUserPrompt, FALLBACK_COMMENT } from "@/lib/prompts";
import { generateText } from "@/services/gemini";

interface SummaryRequest {
  score: number;
  total: number;
  tone: Tone;
}

const TONES: readonly Tone[] = ["soft", "medium", "spicy"];

function parseBody(body: unknown): SummaryRequest | null {
  if (typeof body !== "object" || body === null) return null;
  const o = body as Record<string, unknown>;
  if (typeof o.score !== "number" || !Number.isInteger(o.score) || o.score < 0) return null;
  if (typeof o.total !== "number" || !Number.isInteger(o.total) || o.total <= 0) return null;
  if (o.score > o.total) return null;
  if (typeof o.tone !== "string" || !TONES.includes(o.tone as Tone)) return null;
  return o as unknown as SummaryRequest;
}

export async function POST(req: Request) {
  let parsed: SummaryRequest | null;
  try {
    parsed = parseBody(await req.json());
  } catch {
    return NextResponse.json({ error: "invalid json" }, { status: 400 });
  }
  if (parsed === null) {
    return NextResponse.json({ error: "invalid body" }, { status: 400 });
  }

  try {
    const text = await generateText({
      systemPrompt: summarySystemPrompt(parsed.tone),
      userPrompt: summaryUserPrompt(parsed),
    });
    return NextResponse.json({ summary: text, fallback: false });
  } catch {
    return NextResponse.json({ summary: FALLBACK_COMMENT, fallback: true });
  }
}
