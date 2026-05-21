// @vitest-environment node
import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("@/services/gemini", () => ({
  generateText: vi.fn(),
  GEMINI_MODEL: "test-model",
  GEMINI_TIMEOUT_MS: 10_000,
}));

import { generateText } from "@/services/gemini";
import { POST } from "./route";

const validBody = {
  questionText: "세상에서 가장 빠른 새는?",
  choices: ["눈 깜짝할 새", "참새", "독수리", "비둘기"],
  answerIndex: 0,
  selectedIndex: 1,
  isCorrect: false,
  tone: "medium" as const,
};

function makeRequest(body: unknown): Request {
  return new Request("http://localhost/api/comment", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
}

const mockGenerateText = vi.mocked(generateText);

beforeEach(() => {
  mockGenerateText.mockReset();
});

describe("POST /api/comment", () => {
  it("returns 200 with comment when generateText resolves", async () => {
    mockGenerateText.mockResolvedValue("이걸 틀려요? 비둘기가 더 빠를 리가 있나.");
    const res = await POST(makeRequest(validBody));
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.fallback).toBe(false);
    expect(json.comment).toBe("이걸 틀려요? 비둘기가 더 빠를 리가 있나.");
    expect(mockGenerateText).toHaveBeenCalledOnce();
  });

  it("passes the user's tone into the system prompt", async () => {
    mockGenerateText.mockResolvedValue("ok");
    await POST(makeRequest({ ...validBody, tone: "spicy" }));
    const call = mockGenerateText.mock.calls[0][0];
    expect(call.systemPrompt).toContain("사정없는 디스");
  });

  it("returns fallback when generateText rejects (SDK error)", async () => {
    mockGenerateText.mockRejectedValue(new Error("SDK error"));
    const res = await POST(makeRequest(validBody));
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.fallback).toBe(true);
    expect(json.comment).toBe("AI가 잠시 입을 그쳐서…");
  });

  it("returns fallback when generateText rejects with timeout-style error", async () => {
    mockGenerateText.mockRejectedValue(new Error("gemini timed out after 10000ms"));
    const res = await POST(makeRequest(validBody));
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.fallback).toBe(true);
    expect(json.comment).toBe("AI가 잠시 입을 그쳐서…");
  });

  it("returns 400 when body is missing required fields", async () => {
    const res = await POST(makeRequest({ tone: "medium" }));
    expect(res.status).toBe(400);
  });

  it("returns 400 when tone is invalid", async () => {
    const res = await POST(makeRequest({ ...validBody, tone: "extra-spicy" }));
    expect(res.status).toBe(400);
  });

  it("returns 400 when choices has wrong length", async () => {
    const res = await POST(makeRequest({ ...validBody, choices: ["a", "b", "c"] }));
    expect(res.status).toBe(400);
  });
});
