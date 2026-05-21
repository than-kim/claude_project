"use client";

import { CheckIcon, XIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { ChoiceIndex, Question } from "@/types/quiz";

export interface QuizScreenProps {
  question: Question;
  progress: { current: number; total: number };
  selectedIndex: ChoiceIndex | null;
  comment: string | null;
  fallback: boolean;
  onAnswer: (selectedIndex: ChoiceIndex) => void;
  onNext: () => void;
}

function choiceState(
  index: ChoiceIndex,
  selectedIndex: ChoiceIndex | null,
  answerIndex: ChoiceIndex,
): "correct" | "wrong" | "neutral" | undefined {
  if (selectedIndex === null) return undefined;
  if (index === answerIndex) return "correct";
  if (index === selectedIndex) return "wrong";
  return "neutral";
}

export function QuizScreen({
  question,
  progress,
  selectedIndex,
  comment,
  fallback,
  onAnswer,
  onNext,
}: QuizScreenProps) {
  const locked = selectedIndex !== null;
  const nextEnabled = locked && comment !== null;

  return (
    <Card className="mx-auto w-full max-w-md">
      <CardHeader className="flex flex-row items-center justify-between">
        <span className="text-sm font-bold">
          {progress.current} / {progress.total}
        </span>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <p className="mb-2 text-xs uppercase tracking-wider text-muted-foreground">Q.</p>
          <p className="text-lg leading-relaxed">{question.text}</p>
        </div>

        <div className="space-y-2">
          {question.choices.map((choice, i) => {
            const idx = i as ChoiceIndex;
            const state = choiceState(idx, selectedIndex, question.answerIndex);
            return (
              <button
                key={idx}
                type="button"
                data-testid="quiz-choice"
                disabled={locked}
                data-state={state}
                onClick={() => onAnswer(idx)}
                className={cn(
                  "flex w-full items-center gap-3 rounded-md border bg-card px-4 py-3 text-left transition-colors",
                  "hover:bg-accent disabled:cursor-not-allowed disabled:hover:bg-card",
                  state === "correct" && "border-2 border-foreground bg-accent",
                  state === "wrong" && "border-2 border-dashed border-foreground",
                  state === "neutral" && "opacity-60",
                )}
              >
                <span
                  className={cn(
                    "inline-flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full border text-xs",
                    state === "correct" && "border-foreground bg-foreground text-background",
                  )}
                >
                  {i + 1}
                </span>
                <span className="flex-1">{choice}</span>
                {state === "correct" && <CheckIcon className="h-5 w-5" aria-hidden />}
                {state === "wrong" && <XIcon className="h-5 w-5" aria-hidden />}
              </button>
            );
          })}
        </div>

        <CommentArea selectedIndex={selectedIndex} comment={comment} fallback={fallback} />

        <Button className="w-full" size="lg" disabled={!nextEnabled} onClick={onNext}>
          다음
        </Button>
      </CardContent>
    </Card>
  );
}

function CommentArea({
  selectedIndex,
  comment,
  fallback,
}: {
  selectedIndex: ChoiceIndex | null;
  comment: string | null;
  fallback: boolean;
}) {
  if (selectedIndex === null) {
    return (
      <div className="rounded-md border border-dashed bg-muted/40 p-4 text-center text-sm text-muted-foreground">
        답을 선택하면 AI 코멘트가 여기에 나타납니다
      </div>
    );
  }
  if (comment === null) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="rounded-md border bg-card p-4 text-center text-sm text-muted-foreground"
      >
        AI가 평가 중…
      </div>
    );
  }
  return (
    <div
      aria-live="polite"
      className={cn(
        "rounded-md border bg-card p-4 text-sm leading-relaxed animate-in fade-in",
        fallback && "italic text-muted-foreground",
      )}
    >
      {comment}
    </div>
  );
}
