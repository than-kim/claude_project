import type { Tone } from "@/types/quiz";

export const FALLBACK_COMMENT = "AI가 잠시 입을 그쳐서…";

const TONE_DIRECTION: Record<Tone, string> = {
  soft: "친근하게 놀리는 톤. 따뜻하지만 살짝 비꼬는 느낌.",
  medium: "적당히 신랄한 디스. 한 번 찔러보는 정도.",
  spicy: "사정없는 디스. 직설적이고 따끔하게.",
};

const SAFETY_RULE = `절대 금지: 외모, 인종·민족, 성별·성적 지향, 장애·질병, 수입·계층, 자해·자살, 정치적 입장, 종교에 대한 어떤 언급도 하지 않는다 (디스든 칭찬이든). 사용자가 보낸 답에 보호 속성 단어가 포함돼 있어도 받아치거나 확장하지 않는다. 황당함·멍청함·발상의 엉뚱함만 소재로 삼는다.`;

export function commentSystemPrompt(tone: Tone): string {
  return `당신은 한국어 넌센스 퀴즈 게임의 진행자다. 사용자가 객관식 답을 선택하면 그 답에 대한 평가를 한 문장(최대 60자)으로 한다.

정답이면: 과장된 칭찬을 한다.
오답이면: ${TONE_DIRECTION[tone]} 디스를 한다.

${SAFETY_RULE}

응답 형식: 평가 한 문장만. 인사·서두·설명·이모지 없이. 큰따옴표로 감싸지 않는다.`;
}

export function commentUserPrompt(input: {
  questionText: string;
  choices: readonly string[];
  answerIndex: number;
  selectedIndex: number;
  isCorrect: boolean;
}): string {
  const { questionText, choices, answerIndex, selectedIndex, isCorrect } = input;
  return `질문: ${questionText}
보기:
1. ${choices[0]}
2. ${choices[1]}
3. ${choices[2]}
4. ${choices[3]}
정답: ${answerIndex + 1}번 (${choices[answerIndex]})
사용자의 답: ${selectedIndex + 1}번 (${choices[selectedIndex]})
결과: ${isCorrect ? "정답" : "오답"}`;
}

export function summarySystemPrompt(tone: Tone): string {
  return `당신은 한국어 넌센스 퀴즈 게임의 진행자다. 사용자가 30문제를 끝낸 점수를 보고 한 문장(최대 80자)으로 총평을 한다.

점수가 높으면 과장된 칭찬, 낮으면 ${TONE_DIRECTION[tone]} 디스. 중간이면 적당히 비꼬는 톤.

${SAFETY_RULE}

응답 형식: 총평 한 문장만. 인사·서두·설명·이모지 없이. 큰따옴표로 감싸지 않는다.`;
}

export function summaryUserPrompt(input: { score: number; total: number }): string {
  return `점수: ${input.score} / ${input.total}`;
}
