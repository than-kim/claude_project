"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export interface ResultScreenProps {
  score: number;
  total: number;
  summary: string | null;
  summaryFallback: boolean;
  onRetry: () => void;
}

export function ResultScreen({
  score,
  total,
  summary,
  summaryFallback,
  onRetry,
}: ResultScreenProps) {
  return (
    <Card className="mx-auto w-full max-w-md">
      <CardContent className="space-y-8 py-6">
        <div className="text-center">
          <div className="text-xs uppercase tracking-wider text-muted-foreground">
            최종 점수
          </div>
          <div className="mt-2 text-4xl font-bold">
            {score} / {total}
          </div>
          <div className="mt-1 text-sm text-muted-foreground">맞췄어요</div>
        </div>

        <div className="rounded-md border bg-card p-5">
          <div className="mb-2 text-xs uppercase tracking-wider text-muted-foreground">
            AI 한 줄 총평
          </div>
          {summary === null ? (
            <p
              role="status"
              aria-live="polite"
              className="text-sm text-muted-foreground"
            >
              AI가 평가 중…
            </p>
          ) : (
            <p
              aria-live="polite"
              className={cn(
                "text-sm leading-relaxed animate-in fade-in",
                summaryFallback && "italic text-muted-foreground",
              )}
            >
              {summary}
            </p>
          )}
        </div>

        <Button className="w-full" size="lg" onClick={onRetry}>
          다시 풀기
        </Button>
      </CardContent>
    </Card>
  );
}
