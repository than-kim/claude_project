"use client";

import { useQuizSession } from "@/hooks/use-quiz-session";
import { StartScreen } from "./start-screen";

export function QuizApp() {
  const session = useQuizSession();

  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      {session.state.phase === "start" && (
        <StartScreen
          tone={session.state.tone}
          onSelectTone={session.selectTone}
          onStart={session.start}
        />
      )}
      {session.state.phase === "quiz" && (
        <div className="text-sm text-muted-foreground">
          (Quiz 화면은 Task 2에서 구현됩니다)
        </div>
      )}
      {session.state.phase === "result" && (
        <div className="text-sm text-muted-foreground">
          (Result 화면은 Task 5에서 구현됩니다)
        </div>
      )}
    </main>
  );
}
