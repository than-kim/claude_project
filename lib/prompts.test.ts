import { describe, it, expect } from "vitest";
import {
  commentSystemPrompt,
  commentUserPrompt,
  summarySystemPrompt,
  summaryUserPrompt,
  FALLBACK_COMMENT,
} from "./prompts";

const SAFETY_KEYWORDS = ["외모", "인종", "성별", "장애", "자해", "정치", "종교"];

describe("prompts", () => {
  describe("commentSystemPrompt", () => {
    it.each(["soft", "medium", "spicy"] as const)(
      "includes all safety keywords for tone=%s",
      (tone) => {
        const prompt = commentSystemPrompt(tone);
        for (const kw of SAFETY_KEYWORDS) {
          expect(prompt).toContain(kw);
        }
      },
    );

    it("instructs to never output safety-violating content (디스든 칭찬이든)", () => {
      expect(commentSystemPrompt("medium")).toMatch(/(디스든\s*칭찬이든|받아치거나\s*확장하지)/);
    });
  });

  describe("summarySystemPrompt", () => {
    it.each(["soft", "medium", "spicy"] as const)(
      "includes all safety keywords for tone=%s",
      (tone) => {
        const prompt = summarySystemPrompt(tone);
        for (const kw of SAFETY_KEYWORDS) {
          expect(prompt).toContain(kw);
        }
      },
    );
  });

  describe("commentUserPrompt", () => {
    it("includes the question, choices, answer, and selected answer", () => {
      const prompt = commentUserPrompt({
        questionText: "테스트 질문?",
        choices: ["A", "B", "C", "D"],
        answerIndex: 2,
        selectedIndex: 0,
        isCorrect: false,
      });
      expect(prompt).toContain("테스트 질문?");
      expect(prompt).toContain("3번 (C)"); // answer
      expect(prompt).toContain("1번 (A)"); // user pick
      expect(prompt).toContain("오답");
    });

    it("marks 정답 when isCorrect=true", () => {
      const prompt = commentUserPrompt({
        questionText: "Q",
        choices: ["A", "B", "C", "D"],
        answerIndex: 0,
        selectedIndex: 0,
        isCorrect: true,
      });
      expect(prompt).toContain("정답");
      expect(prompt).not.toContain("오답");
    });
  });

  describe("summaryUserPrompt", () => {
    it("includes the score and total", () => {
      expect(summaryUserPrompt({ score: 13, total: 30 })).toContain("13 / 30");
    });
  });

  it("FALLBACK_COMMENT matches spec", () => {
    expect(FALLBACK_COMMENT).toBe("AI가 잠시 입을 그쳐서…");
  });
});
