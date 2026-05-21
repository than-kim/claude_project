import { describe, it, expect } from "vitest";
import { questions, shuffleQuestions, shuffleChoices } from "./quiz-data";

describe("quiz-data", () => {
  it("exports 30 questions", () => {
    expect(questions).toHaveLength(30);
  });

  it("each question has required fields", () => {
    for (const q of questions) {
      expect(typeof q.id).toBe("string");
      expect(q.id.length).toBeGreaterThan(0);
      expect(typeof q.text).toBe("string");
      expect(q.text.length).toBeGreaterThan(0);
      expect(q.choices).toHaveLength(4);
      for (const c of q.choices) {
        expect(typeof c).toBe("string");
        expect(c.length).toBeGreaterThan(0);
      }
      expect([0, 1, 2, 3]).toContain(q.answerIndex);
    }
  });

  it("question ids are unique", () => {
    const ids = new Set(questions.map((q) => q.id));
    expect(ids.size).toBe(questions.length);
  });

  it("shuffleQuestions returns same set in different order (with high probability)", () => {
    const original = questions.map((q) => q.id);
    let differentOrderSeen = false;
    for (let i = 0; i < 10; i++) {
      const shuffled = shuffleQuestions(questions).map((q) => q.id);
      expect(new Set(shuffled)).toEqual(new Set(original));
      expect(shuffled).toHaveLength(original.length);
      if (shuffled.some((id, idx) => id !== original[idx])) {
        differentOrderSeen = true;
      }
    }
    expect(differentOrderSeen).toBe(true);
  });

  it("shuffleChoices preserves correctness — answerIndex points to original answer", () => {
    for (const q of questions) {
      const shuffled = shuffleChoices(q);
      const originalAnswer = q.choices[q.answerIndex];
      expect(shuffled.choices[shuffled.answerIndex]).toBe(originalAnswer);
      expect(new Set(shuffled.choices)).toEqual(new Set(q.choices));
      expect(shuffled.choices).toHaveLength(4);
    }
  });
});
