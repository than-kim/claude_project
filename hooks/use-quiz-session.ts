"use client";

import { useCallback, useEffect, useReducer } from "react";
import type { Answer, ChoiceIndex, Phase, Question, SessionState, Tone } from "@/types/quiz";
import { questions as questionBank, shuffleChoices, shuffleQuestions } from "@/lib/quiz-data";

const TONE_STORAGE_KEY = "nonsense-quiz:tone";

function isTone(value: unknown): value is Tone {
  return value === "soft" || value === "medium" || value === "spicy";
}

function loadStoredTone(): Tone | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(TONE_STORAGE_KEY);
    return isTone(raw) ? raw : null;
  } catch {
    return null;
  }
}

function persistTone(tone: Tone | null) {
  if (typeof window === "undefined") return;
  try {
    if (tone === null) {
      window.localStorage.removeItem(TONE_STORAGE_KEY);
    } else {
      window.localStorage.setItem(TONE_STORAGE_KEY, tone);
    }
  } catch {
    // ignore
  }
}

type Action =
  | { type: "select-tone"; tone: Tone }
  | { type: "start" }
  | { type: "answer"; selectedIndex: ChoiceIndex }
  | { type: "comment-arrived"; comment: string; fallback: boolean }
  | { type: "summary-arrived"; summary: string; fallback: boolean }
  | { type: "next" }
  | { type: "restart" };

const initialState: SessionState = {
  tone: null,
  phase: "start",
  questions: [],
  currentIndex: 0,
  answers: [],
  summary: null,
  summaryFallback: false,
};

function reducer(state: SessionState, action: Action): SessionState {
  switch (action.type) {
    case "select-tone":
      return { ...state, tone: action.tone };

    case "start": {
      if (state.tone === null) return state;
      const shuffled = shuffleQuestions(questionBank).map(shuffleChoices);
      return {
        ...state,
        phase: "quiz" as Phase,
        questions: shuffled,
        currentIndex: 0,
        answers: [],
        summary: null,
        summaryFallback: false,
      };
    }

    case "answer": {
      if (state.phase !== "quiz") return state;
      const current = state.questions[state.currentIndex];
      if (!current) return state;
      if (state.answers.length > state.currentIndex) return state;
      const isCorrect = action.selectedIndex === current.answerIndex;
      const newAnswer: Answer = {
        questionId: current.id,
        selectedIndex: action.selectedIndex,
        isCorrect,
        comment: null,
        fallback: false,
      };
      return { ...state, answers: [...state.answers, newAnswer] };
    }

    case "comment-arrived": {
      if (state.phase !== "quiz") return state;
      const lastIdx = state.answers.length - 1;
      if (lastIdx < 0) return state;
      const updated = state.answers.map((a, i) =>
        i === lastIdx ? { ...a, comment: action.comment, fallback: action.fallback } : a,
      );
      return { ...state, answers: updated };
    }

    case "summary-arrived": {
      if (state.phase !== "result") return state;
      return { ...state, summary: action.summary, summaryFallback: action.fallback };
    }

    case "next": {
      if (state.phase !== "quiz") return state;
      const lastAnswer = state.answers[state.answers.length - 1];
      if (!lastAnswer || lastAnswer.comment === null) return state;
      const isLast = state.currentIndex >= state.questions.length - 1;
      if (isLast) {
        return { ...state, phase: "result" as Phase };
      }
      return { ...state, currentIndex: state.currentIndex + 1 };
    }

    case "restart":
      return { ...initialState, tone: state.tone };
  }
}

export interface QuizSession {
  state: SessionState;
  currentQuestion: Question | null;
  score: number;
  selectTone: (tone: Tone) => void;
  start: () => void;
  answer: (selectedIndex: ChoiceIndex) => void;
  commentArrived: (comment: string, fallback: boolean) => void;
  summaryArrived: (summary: string, fallback: boolean) => void;
  next: () => void;
  restart: () => void;
}

export function useQuizSession(): QuizSession {
  const [state, dispatch] = useReducer(reducer, initialState);

  const currentQuestion =
    state.phase === "quiz" ? state.questions[state.currentIndex] ?? null : null;

  const score = state.answers.filter((a) => a.isCorrect).length;

  // Hydrate tone from localStorage on mount (client-only to avoid SSR mismatch).
  useEffect(() => {
    const saved = loadStoredTone();
    if (saved) dispatch({ type: "select-tone", tone: saved });
  }, []);

  const selectTone = useCallback((tone: Tone) => {
    dispatch({ type: "select-tone", tone });
    persistTone(tone);
  }, []);
  const start = useCallback(() => dispatch({ type: "start" }), []);
  const answer = useCallback(
    (selectedIndex: ChoiceIndex) => dispatch({ type: "answer", selectedIndex }),
    [],
  );
  const commentArrived = useCallback(
    (comment: string, fallback: boolean) =>
      dispatch({ type: "comment-arrived", comment, fallback }),
    [],
  );
  const summaryArrived = useCallback(
    (summary: string, fallback: boolean) =>
      dispatch({ type: "summary-arrived", summary, fallback }),
    [],
  );
  const next = useCallback(() => dispatch({ type: "next" }), []);
  const restart = useCallback(() => dispatch({ type: "restart" }), []);

  return {
    state,
    currentQuestion,
    score,
    selectTone,
    start,
    answer,
    commentArrived,
    summaryArrived,
    next,
    restart,
  };
}
