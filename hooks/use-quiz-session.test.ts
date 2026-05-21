import { describe, it, expect, beforeEach } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { useQuizSession } from "./use-quiz-session";

beforeEach(() => {
  window.localStorage.clear();
});

describe("useQuizSession", () => {
  it("starts in 'start' phase with no tone", () => {
    const { result } = renderHook(() => useQuizSession());
    expect(result.current.state.phase).toBe("start");
    expect(result.current.state.tone).toBeNull();
  });

  it("hydrates the tone from localStorage on mount", () => {
    window.localStorage.setItem("nonsense-quiz:tone", "spicy");
    const { result } = renderHook(() => useQuizSession());
    expect(result.current.state.tone).toBe("spicy");
  });

  it("ignores invalid stored tone values", () => {
    window.localStorage.setItem("nonsense-quiz:tone", "extra-spicy");
    const { result } = renderHook(() => useQuizSession());
    expect(result.current.state.tone).toBeNull();
  });

  it("persists the tone to localStorage when selectTone is called", () => {
    const { result } = renderHook(() => useQuizSession());
    act(() => result.current.selectTone("medium"));
    expect(window.localStorage.getItem("nonsense-quiz:tone")).toBe("medium");
  });

  it("selectTone sets the tone but stays in start phase", () => {
    const { result } = renderHook(() => useQuizSession());
    act(() => result.current.selectTone("medium"));
    expect(result.current.state.tone).toBe("medium");
    expect(result.current.state.phase).toBe("start");
  });

  it("start advances to quiz with 30 shuffled questions and resets answers", () => {
    const { result } = renderHook(() => useQuizSession());
    act(() => result.current.selectTone("soft"));
    act(() => result.current.start());
    expect(result.current.state.phase).toBe("quiz");
    expect(result.current.state.questions).toHaveLength(30);
    expect(result.current.state.currentIndex).toBe(0);
    expect(result.current.state.answers).toHaveLength(0);
  });

  it("does not start when no tone selected", () => {
    const { result } = renderHook(() => useQuizSession());
    act(() => result.current.start());
    expect(result.current.state.phase).toBe("start");
  });

  it("answer records isCorrect=true when selecting the correct index", () => {
    const { result } = renderHook(() => useQuizSession());
    act(() => result.current.selectTone("medium"));
    act(() => result.current.start());
    const correctIdx = result.current.state.questions[0].answerIndex;
    act(() => result.current.answer(correctIdx));
    expect(result.current.state.answers).toHaveLength(1);
    expect(result.current.state.answers[0].isCorrect).toBe(true);
    expect(result.current.score).toBe(1);
  });

  it("answer records isCorrect=false when selecting a wrong index", () => {
    const { result } = renderHook(() => useQuizSession());
    act(() => result.current.selectTone("medium"));
    act(() => result.current.start());
    const correctIdx = result.current.state.questions[0].answerIndex;
    const wrongIdx = ((correctIdx + 1) % 4) as 0 | 1 | 2 | 3;
    act(() => result.current.answer(wrongIdx));
    expect(result.current.state.answers[0].isCorrect).toBe(false);
    expect(result.current.score).toBe(0);
  });

  it("isCorrect is preserved when a fallback comment arrives — fallback flag goes to true but score reflects the original answer", () => {
    const { result } = renderHook(() => useQuizSession());
    act(() => result.current.selectTone("spicy"));
    act(() => result.current.start());
    const correctIdx = result.current.state.questions[0].answerIndex;
    act(() => result.current.answer(correctIdx));
    act(() => result.current.commentArrived("AI가 잠시 입을 그쳐서…", true));
    expect(result.current.state.answers[0].isCorrect).toBe(true);
    expect(result.current.state.answers[0].fallback).toBe(true);
    expect(result.current.state.answers[0].comment).toBe("AI가 잠시 입을 그쳐서…");
    expect(result.current.score).toBe(1);
  });

  it("next advances currentIndex only after a comment has arrived", () => {
    const { result } = renderHook(() => useQuizSession());
    act(() => result.current.selectTone("medium"));
    act(() => result.current.start());
    act(() => result.current.answer(0));
    // No comment yet
    act(() => result.current.next());
    expect(result.current.state.currentIndex).toBe(0);
    act(() => result.current.commentArrived("ok", false));
    act(() => result.current.next());
    expect(result.current.state.currentIndex).toBe(1);
  });

  it("next from the last question transitions to result phase", () => {
    const { result } = renderHook(() => useQuizSession());
    act(() => result.current.selectTone("medium"));
    act(() => result.current.start());
    for (let i = 0; i < 30; i++) {
      const q = result.current.state.questions[i];
      act(() => result.current.answer(q.answerIndex));
      act(() => result.current.commentArrived(`c${i}`, false));
      act(() => result.current.next());
    }
    expect(result.current.state.phase).toBe("result");
    expect(result.current.score).toBe(30);
  });

  it("summaryArrived stores the summary on the session once in result phase", () => {
    const { result } = renderHook(() => useQuizSession());
    act(() => result.current.selectTone("spicy"));
    act(() => result.current.start());
    for (let i = 0; i < 30; i++) {
      const q = result.current.state.questions[i];
      act(() => result.current.answer(q.answerIndex));
      act(() => result.current.commentArrived("c", false));
      act(() => result.current.next());
    }
    expect(result.current.state.phase).toBe("result");
    expect(result.current.state.summary).toBeNull();
    act(() => result.current.summaryArrived("멋지네요.", false));
    expect(result.current.state.summary).toBe("멋지네요.");
    expect(result.current.state.summaryFallback).toBe(false);
  });

  it("summaryArrived in non-result phase has no effect", () => {
    const { result } = renderHook(() => useQuizSession());
    act(() => result.current.selectTone("medium"));
    act(() => result.current.summaryArrived("nope", false));
    expect(result.current.state.summary).toBeNull();
  });

  it("restart returns to start phase but preserves the tone", () => {
    const { result } = renderHook(() => useQuizSession());
    act(() => result.current.selectTone("medium"));
    act(() => result.current.start());
    act(() => result.current.answer(0));
    act(() => result.current.restart());
    expect(result.current.state.phase).toBe("start");
    expect(result.current.state.tone).toBe("medium");
    expect(result.current.state.answers).toHaveLength(0);
    expect(result.current.state.questions).toHaveLength(0);
    expect(result.current.state.summary).toBeNull();
  });
});
