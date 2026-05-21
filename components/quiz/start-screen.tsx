"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { Tone } from "@/types/quiz";

interface StartScreenProps {
  tone: Tone | null;
  onSelectTone: (tone: Tone) => void;
  onStart: () => void;
}

const TONE_OPTIONS: { value: Tone; label: string; sub: string }[] = [
  { value: "soft", label: "약함", sub: "친근한 놀림" },
  { value: "medium", label: "중간", sub: "적당한 디스" },
  { value: "spicy", label: "강함", sub: "사정없는 디스" },
];

export function StartScreen({ tone, onSelectTone, onStart }: StartScreenProps) {
  return (
    <Card className="mx-auto w-full max-w-md">
      <CardHeader>
        <CardTitle className="text-center text-2xl">넌센스 퀴즈 30</CardTitle>
        <p className="text-center text-sm text-muted-foreground">
          AI가 당신의 답을 평가해드립니다
        </p>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <div className="mb-3 text-xs uppercase tracking-wider text-muted-foreground">
            디스 톤
          </div>
          <div className="grid grid-cols-3 gap-2">
            {TONE_OPTIONS.map((opt) => {
              const selected = tone === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => onSelectTone(opt.value)}
                  className={cn(
                    "flex flex-col items-center rounded-md border bg-card p-3 text-center transition-colors",
                    "hover:bg-accent",
                    selected && "border-2 border-foreground bg-accent",
                  )}
                >
                  <span className="text-sm font-bold">{opt.label}</span>
                  <span className="mt-1 text-xs text-muted-foreground">{opt.sub}</span>
                </button>
              );
            })}
          </div>
        </div>

        <Button
          className="w-full"
          size="lg"
          disabled={tone === null}
          onClick={onStart}
        >
          시작
        </Button>

        {tone === null && (
          <p className="text-center text-xs text-muted-foreground">
            톤을 먼저 선택하세요
          </p>
        )}
      </CardContent>
    </Card>
  );
}
