export type Tone = "soft" | "medium" | "spicy";

export type ChoiceIndex = 0 | 1 | 2 | 3;

export interface Question {
  readonly id: string;
  readonly text: string;
  readonly choices: readonly [string, string, string, string];
  readonly answerIndex: ChoiceIndex;
}

export type Phase = "start" | "quiz" | "result";

export interface Answer {
  readonly questionId: string;
  readonly selectedIndex: ChoiceIndex;
  readonly isCorrect: boolean;
  readonly comment: string | null;
  readonly fallback: boolean;
}

export interface SessionState {
  readonly tone: Tone | null;
  readonly phase: Phase;
  readonly questions: readonly Question[];
  readonly currentIndex: number;
  readonly answers: readonly Answer[];
  readonly summary: string | null;
  readonly summaryFallback: boolean;
}
