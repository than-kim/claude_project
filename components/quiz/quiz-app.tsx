"use client";

import { useQuizSession } from "@/hooks/use-quiz-session";
import { StartScreen } from "./start-screen";
import { QuizScreen } from "./quiz-screen";

export function QuizApp() {
  const session = useQuizSession();
  const { state, currentQuestion } = session;
  const currentAnswer = state.answers[state.answers.length - 1] ?? null;
  const isCurrentAnswered =
    state.phase === "quiz" && state.answers.length > state.currentIndex;

  return (
    <main className="flex min-h-screen items-center justify-center p-4">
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
        <div className="text-sm text-muted-foreground">
          (Result 화면은 Task 5에서 구현됩니다)
        </div>
      )}
    </main>
  );
}
