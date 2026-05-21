import { NextResponse } from "next/server";
import type { Tone } from "@/types/quiz";
import { commentSystemPrompt, commentUserPrompt, FALLBACK_COMMENT } from "@/lib/prompts";
import { generateText } from "@/services/gemini";

interface CommentRequest {
  questionText: string;
  choices: [string, string, string, string];
  answerIndex: 0 | 1 | 2 | 3;
  selectedIndex: 0 | 1 | 2 | 3;
  isCorrect: boolean;
  tone: Tone;
}

const TONES: readonly Tone[] = ["soft", "medium", "spicy"];
const INDICES = [0, 1, 2, 3] as const;

function parseBody(body: unknown): CommentRequest | null {
  if (typeof body !== "object" || body === null) return null;
  const o = body as Record<string, unknown>;
  if (typeof o.questionText !== "string" || o.questionText.length === 0) return null;
  if (!Array.isArray(o.choices) || o.choices.length !== 4) return null;
  if (o.choices.some((c) => typeof c !== "string" || c.length === 0)) return null;
  if (typeof o.answerIndex !== "number" || !INDICES.includes(o.answerIndex as 0)) return null;
  if (typeof o.selectedIndex !== "number" || !INDICES.includes(o.selectedIndex as 0)) return null;
  if (typeof o.isCorrect !== "boolean") return null;
  if (typeof o.tone !== "string" || !TONES.includes(o.tone as Tone)) return null;
  return o as unknown as CommentRequest;
}

export async function POST(req: Request) {
  let parsed: CommentRequest | null;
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
      systemPrompt: commentSystemPrompt(parsed.tone),
      userPrompt: commentUserPrompt(parsed),
    });
    return NextResponse.json({ comment: text, fallback: false });
  } catch {
    return NextResponse.json({ comment: FALLBACK_COMMENT, fallback: true });
  }
}
