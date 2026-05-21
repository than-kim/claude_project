// @vitest-environment node
import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("@/services/gemini", () => ({
  generateText: vi.fn(),
  GEMINI_MODEL: "test-model",
  GEMINI_TIMEOUT_MS: 10_000,
}));

import { generateText } from "@/services/gemini";
import { POST } from "./route";

const validBody = { score: 13, total: 30, tone: "medium" as const };

function makeRequest(body: unknown): Request {
  return new Request("http://localhost/api/summary", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
}

const mockGenerateText = vi.mocked(generateText);

beforeEach(() => {
  mockGenerateText.mockReset();
});

describe("POST /api/summary", () => {
  it("returns 200 with summary when generateText resolves", async () => {
    mockGenerateText.mockResolvedValue("13개라 라면 끓이는 게 더 빠르겠어요.");
    const res = await POST(makeRequest(validBody));
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.fallback).toBe(false);
    expect(json.summary).toBe("13개라 라면 끓이는 게 더 빠르겠어요.");
  });

  it("includes the score and total in the user prompt passed to generateText", async () => {
    mockGenerateText.mockResolvedValue("ok");
    await POST(makeRequest({ score: 7, total: 30, tone: "soft" }));
    const call = mockGenerateText.mock.calls[0][0];
    expect(call.userPrompt).toContain("7 / 30");
  });

  it("returns fallback when generateText rejects", async () => {
    mockGenerateText.mockRejectedValue(new Error("SDK error"));
    const res = await POST(makeRequest(validBody));
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.fallback).toBe(true);
    expect(json.summary).toBe("AI가 잠시 입을 그쳐서…");
  });

  it("returns 400 when tone is invalid", async () => {
    const res = await POST(makeRequest({ ...validBody, tone: "neutral" }));
    expect(res.status).toBe(400);
  });

  it("returns 400 when score exceeds total", async () => {
    const res = await POST(makeRequest({ score: 31, total: 30, tone: "medium" }));
    expect(res.status).toBe(400);
  });

  it("returns 400 when total is non-positive", async () => {
    const res = await POST(makeRequest({ score: 0, total: 0, tone: "medium" }));
    expect(res.status).toBe(400);
  });
});
