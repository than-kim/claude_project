import type { ChoiceIndex, Question } from "@/types/quiz";

export const questions: readonly Question[] = [
  { id: "q01", text: "세상에서 가장 빠른 새는?", choices: ["눈 깜짝할 새", "참새", "독수리", "비둘기"], answerIndex: 0 },
  { id: "q02", text: "다리는 다리인데 건너지 못하는 다리는?", choices: ["한강다리", "책상다리", "구름다리", "기차다리"], answerIndex: 1 },
  { id: "q03", text: "왕이 넘어지면?", choices: ["퇴위", "킹콩", "엎어진 왕", "왕왕"], answerIndex: 1 },
  { id: "q04", text: "추장보다 높은 사람은?", choices: ["회장", "대장", "고추장", "총장"], answerIndex: 2 },
  { id: "q05", text: "아몬드가 죽으면?", choices: ["다이아몬드", "씨앗몬드", "사몬드", "아몬드 가루"], answerIndex: 0 },
  { id: "q06", text: "도둑이 가장 좋아하는 아이스크림은?", choices: ["메로나", "보석바", "투게더", "월드콘"], answerIndex: 1 },
  { id: "q07", text: "별이 가장 좋아하는 음식은?", choices: ["라면", "비빔밥", "별식", "햄버거"], answerIndex: 2 },
  { id: "q08", text: "세상에서 가장 큰 코는?", choices: ["코끼리코", "주먹코", "딸기코", "멕시코"], answerIndex: 3 },
  { id: "q09", text: "코끼리가 가장 싫어하는 것은?", choices: ["사자", "코감기", "악어", "쥐"], answerIndex: 1 },
  { id: "q10", text: "세상에서 가장 차가운 바다는?", choices: ["북극해", "썰렁해", "남극해", "동해"], answerIndex: 1 },
  { id: "q11", text: "거꾸로 매달려도 잘 사는 동물은?", choices: ["원숭이", "왕거미", "박쥐", "나무늘보"], answerIndex: 2 },
  { id: "q12", text: "사슴이 웃으면?", choices: ["사슴 미소", "헤헤사슴", "히죽사슴", "웃기는 사슴"], answerIndex: 3 },
  { id: "q13", text: "학생들이 가장 좋아하는 학교는?", choices: ["휴교", "등교", "졸업", "방학"], answerIndex: 0 },
  { id: "q14", text: "세상에서 가장 무서운 콩은?", choices: ["된장콩", "강낭콩", "데드콩", "콩나물"], answerIndex: 2 },
  { id: "q15", text: "신발이 화내면?", choices: ["슬리퍼", "발끈", "발광", "분노"], answerIndex: 1 },
  { id: "q16", text: "토끼가 가장 잘 부르는 노래는?", choices: ["토토가", "당근송", "산토끼", "껑충송"], answerIndex: 2 },
  { id: "q17", text: "사과를 한 입 베어물면?", choices: ["맛있다", "씨앗", "사과 한 입", "사라진다"], answerIndex: 2 },
  { id: "q18", text: "못된 발을 뭐라고 하나?", choices: ["악마발", "악발", "약발", "발칙"], answerIndex: 3 },
  { id: "q19", text: "비가 1cm 오면?", choices: ["추적추적", "이슬비", "보슬보슬", "주룩주룩"], answerIndex: 0 },
  { id: "q20", text: "떡 중에 가장 빠른 떡은?", choices: ["송편", "쑥떡", "백설기", "헐레벌떡"], answerIndex: 3 },
  { id: "q21", text: "가장 슬픈 음식은?", choices: ["쓴 음식", "신 음식", "짠 음식", "매운 음식"], answerIndex: 2 },
  { id: "q22", text: "김밥이 다이어트 하면?", choices: ["다이어트김밥", "김", "밥김", "김밥말이"], answerIndex: 1 },
  { id: "q23", text: "사람이 매일 만나는 사람은?", choices: ["엄마", "친구", "자기 자신", "직장 동료"], answerIndex: 2 },
  { id: "q24", text: "새 중에 가장 작은 새는?", choices: ["참새", "잠시 후", "벌새", "방울새"], answerIndex: 1 },
  { id: "q25", text: "닭에서 머리를 떼면?", choices: ["닭머리", "닭몸", "닭살", "닭다리"], answerIndex: 2 },
  { id: "q26", text: "산이 웃으면?", choices: ["산뜻", "산소", "산만", "산림"], answerIndex: 1 },
  { id: "q27", text: "못 만들어도 잘 만들었다고 하는 것은?", choices: ["망치", "돈", "못", "무엇이든"], answerIndex: 2 },
  { id: "q28", text: "천 명을 데리고 있는 사람은?", choices: ["부자", "장군", "대통령", "천재"], answerIndex: 3 },
  { id: "q29", text: "어두운 곳에서 가장 잘 보이는 것은?", choices: ["빛", "별", "달", "안 보임"], answerIndex: 3 },
  { id: "q30", text: "잘 먹어도 배 안 부른 것은?", choices: ["욕", "공기", "냄새", "물"], answerIndex: 0 },
];

function fisherYatesShuffle<T>(arr: readonly T[]): T[] {
  const result = [...arr];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function shuffleQuestions(source: readonly Question[]): Question[] {
  return fisherYatesShuffle(source);
}

export function shuffleChoices(q: Question): Question {
  const indices = fisherYatesShuffle([0, 1, 2, 3] as const);
  const newChoices = indices.map((i) => q.choices[i]) as [string, string, string, string];
  const newAnswerIndex = indices.indexOf(q.answerIndex) as ChoiceIndex;
  return { ...q, choices: newChoices, answerIndex: newAnswerIndex };
}
