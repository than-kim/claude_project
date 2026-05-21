"use client";

import { useEffect } from "react";
import { useQuizSession } from "@/hooks/use-quiz-session";
import { FALLBACK_COMMENT } from "@/lib/prompts";
import { StartScreen } from "./start-screen";
import { QuizScreen } from "./quiz-screen";
import { ResultScreen } from "./result-screen";
import { DarkModeToggle } from "./dark-mode-toggle";

export function QuizApp() {
  const session = useQuizSession();
  const { state, currentQuestion, score, commentArrived, summaryArrived } = session;
  const currentAnswer = state.answers[state.answers.length - 1] ?? null;
  const isCurrentAnswered =
    state.phase === "quiz" && state.answers.length > state.currentIndex;

  useEffect(() => {
    if (state.phase !== "quiz") return;
    const lastIdx = state.answers.length - 1;
    if (lastIdx < 0) return;
    const last = state.answers[lastIdx];
    if (last.comment !== null) return;
    const q = state.questions[lastIdx];
    if (!q || !state.tone) return;

    let aborted = false;
    (async () => {
      try {
        const r = await fetch("/api/comment", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            questionText: q.text,
            choices: q.choices,
            answerIndex: q.answerIndex,
            selectedIndex: last.selectedIndex,
            isCorrect: last.isCorrect,
            tone: state.tone,
          }),
        });
        const data = await r.json();
        if (aborted) return;
        if (typeof data?.comment === "string") {
          commentArrived(data.comment, Boolean(data.fallback));
        } else {
          commentArrived(FALLBACK_COMMENT, true);
        }
      } catch {
        if (aborted) return;
        commentArrived(FALLBACK_COMMENT, true);
      }
    })();
    return () => {
      aborted = true;
    };
  }, [state.phase, state.answers, state.questions, state.tone, commentArrived]);

  useEffect(() => {
    if (state.phase !== "result") return;
    if (state.summary !== null) return;
    if (!state.tone) return;

    let aborted = false;
    (async () => {
      try {
        const r = await fetch("/api/summary", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            score,
            total: state.questions.length,
            tone: state.tone,
          }),
        });
        const data = await r.json();
        if (aborted) return;
        if (typeof data?.summary === "string") {
          summaryArrived(data.summary, Boolean(data.fallback));
        } else {
          summaryArrived(FALLBACK_COMMENT, true);
        }
      } catch {
        if (aborted) return;
        summaryArrived(FALLBACK_COMMENT, true);
      }
    })();
    return () => {
      aborted = true;
    };
  }, [state.phase, state.summary, state.tone, state.questions.length, score, summaryArrived]);

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col p-4">
      <header className="flex items-center justify-between py-3">
        <span className="text-sm text-muted-foreground">넌센스 퀴즈</span>
        <DarkModeToggle />
      </header>
      <div className="flex flex-1 items-center justify-center">
        {state.phase === "start" && (
          <StartScreen
            tone={state.tone}
            onSelectTone={session.selectTone}
            onStart={session.start}
          />
        )}
        {state.phase === "quiz" && currentQuestion && (
          <QuizScreen
            question={currentQuestion}
            progress={{ current: state.currentIndex + 1, total: state.questions.length }}
            selectedIndex={isCurrentAnswered ? currentAnswer?.selectedIndex ?? null : null}
            comment={isCurrentAnswered ? currentAnswer?.comment ?? null : null}
            fallback={isCurrentAnswered ? currentAnswer?.fallback ?? false : false}
            onAnswer={session.answer}
            onNext={session.next}
          />
        )}
        {state.phase === "result" && (
          <ResultScreen
            score={score}
            total={state.questions.length}
            summary={state.summary}
            summaryFallback={state.summaryFallback}
            onRetry={session.restart}
          />
        )}
      </div>
    </main>
  );
}
