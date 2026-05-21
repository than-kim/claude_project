# 넌센스 퀴즈 + AI 반응 — 구현 계획

## 아키텍처 결정

| 결정 | 선택 | 이유 |
|---|---|---|
| LLM Provider | Google Gemini `gemini-2.5-flash` | spec 확정. flash가 속도·무료 티어 한도 우선. "안 웃기면 pro로 교체"는 prompt 수정으로 즉시 가능. |
| SDK | `@google/genai` (신규 GA) | 구 `@google/generative-ai`는 deprecated. 마이그레이션 부담 없는 신규 사용. |
| 환경변수 이름 | `GEMINI_API_KEY` | 관례 일치. `.env.local`의 `GEMINI`를 rename. Task 3에서 수행. |
| API 호출 위치 | Next.js Route Handler 두 개 (`/api/comment`, `/api/summary`) | API 키 클라이언트 노출 방지. 코멘트(개별 문제)와 총평(결과)은 입력·프롬프트가 달라 분리. |
| 응답 방식 | 비스트리밍 JSON | spec의 10s 폴백 타임아웃·"fade-in"이면 충분. 스트리밍은 vitamin. |
| 상태 관리 | 단일 client 컴포넌트의 useReducer | 토이 앱. Zustand·Context까지 갈 필요 없음. |
| 다크모드 | 기존 `next-themes` 재사용 (layout.tsx에 이미 ThemeProvider 있음) | 새 라이브러리 추가 불필요. 토글만 만든다. |
| 톤 persist | localStorage (key: `nonsense-quiz:tone`) | 새로고침·재방문 시 톤만 복원 (진행률은 spec상 폐기). |
| 질문 DB | 정적 TypeScript 배열 (`lib/quiz-data.ts`) | 30개 고정, 외부 데이터 의존 없음. Task 1에서 Claude가 생성. |
| 라우트 | 기존 `/` 페이지의 example 컴포넌트를 QuizApp으로 교체 | 토이라 단일 라우트. 별도 `/quiz`로 분리할 이유 없음. |

## 인프라 리소스

| 리소스 | 유형 | 선언 위치 | 생성 Task |
|---|---|---|---|
| `GEMINI_API_KEY` | Env var (server-only) | `.env.local` (사용자 직접 rename) | Task 3 |
| `POST /api/comment` | Route Handler | `app/api/comment/route.ts` | Task 3 |
| `POST /api/summary` | Route Handler | `app/api/summary/route.ts` | Task 5 |

## 데이터 모델

### Question
- `id` (required) — string, 안정적 식별자
- `text` (required) — 한국어 질문 문장
- `choices` (required) — 길이 4의 문자열 배열
- `answerIndex` (required) — 0..3 정수

### Tone
- 리터럴 유니언: `'soft' | 'medium' | 'spicy'`

### SessionState (메모리 전용)
- `tone: Tone | null`
- `phase: 'start' | 'quiz' | 'result'`
- `questions: Question[]` (세션 시작 시 shuffle된 30개)
- `currentIndex: number`
- `answers: Array<{ questionId, selectedIndex, isCorrect, comment, fallback }>`

### CommentRequest / CommentResponse
- 요청: `{ questionText, choices[], answerIndex, selectedIndex, isCorrect, tone }`
- 응답: `{ comment: string, fallback: boolean }` (fallback=true 시 폴백 문구)

### SummaryRequest / SummaryResponse
- 요청: `{ score, total, tone }`
- 응답: `{ summary: string, fallback: boolean }`

## 필요 스킬

| 스킬 | 적용 Task | 용도 |
|---|---|---|
| `shadcn` | Task 1, 2, 5, 6 | Button·Card·Badge·Separator·Switch 사용 규약. ui 컴포넌트 직접 수정 금지, variant·semantic token 활용. |
| `next-best-practices` | Task 3, 5 | Route Handler 작성법, env 접근(server-only), RSC vs client 경계, route.ts 시그니처. |
| `vercel-react-best-practices` | Task 1, 4, 5 | "use client" 경계 최소화, useReducer 사용 패턴. |
| `web-design-guidelines` | Task 2, 5 | 키보드 네비게이션·focus 관리(보기 버튼), aria-live(코멘트 fade-in). |

## 영향 받는 파일

| 파일 경로 | 변경 유형 | 관련 Task |
|---|---|---|
| `types/quiz.ts` | New | Task 1 |
| `lib/quiz-data.ts` | New | Task 1 |
| `lib/prompts.ts` | New (Task 3) / Modify (Task 5) | Task 3, Task 5 |
| `services/gemini.ts` | New | Task 3 |
| `hooks/use-quiz-session.ts` | New | Task 1 |
| `components/quiz/start-screen.tsx` (+ `.test.tsx`) | New | Task 1 |
| `components/quiz/quiz-screen.tsx` (+ `.test.tsx`) | New | Task 2, 4 |
| `components/quiz/result-screen.tsx` (+ `.test.tsx`) | New | Task 5 |
| `components/quiz/quiz-app.tsx` | New | Task 1, 5, 6 |
| `components/quiz/dark-mode-toggle.tsx` (+ `.test.tsx`) | New | Task 6 |
| `app/api/comment/route.ts` (+ `.test.ts`) | New | Task 3 |
| `app/api/summary/route.ts` (+ `.test.ts`) | New | Task 5 |
| `app/page.tsx` | Modify | Task 1 |
| `.env.local` | Modify (사용자) | Task 3 (rename `GEMINI` → `GEMINI_API_KEY`) |
| `e2e/quiz.spec.ts` | New | Task 7 |

## Tasks

### Task 1: 타입·질문 DB·Start 화면 ✅

- **담당 시나리오**: Scenario 1 (full), Scenario 5 (partial — 다시 풀기 진입 경로는 Task 5에서 연결)
- **크기**: M
- **의존성**: None
- **참조**:
  - shadcn — Button, Card 사용
  - vercel-react-best-practices — "use client" 최소 경계
- **구현 대상**:
  - `types/quiz.ts` — `Question`, `Tone` 타입
  - `lib/quiz-data.ts` — 클래식 한국어 넌센스 퀴즈 30문제 (각 보기 4개, 1정답 + 3오답). 예: "세상에서 가장 빠른 새는?" / "라면 끓일 때 가장 먼저 넣는 것은?" 등. 한 세션당 랜덤 셔플 + 보기 위치 셔플 헬퍼 export.
  - `hooks/use-quiz-session.ts` — useReducer 기반 세션 상태 훅 (선택 톤·phase·questions·currentIndex·answers)
  - `components/quiz/start-screen.tsx` — 톤 3선택(약함/중간/강함) + 시작 버튼
  - `components/quiz/start-screen.test.tsx`
  - `components/quiz/quiz-app.tsx` — 최상위 client orchestrator, phase에 따라 Start/Quiz/Result 렌더 (Task 1에선 Start만)
  - `app/page.tsx` — example 컴포넌트 제거, `<QuizApp />`으로 교체
- **수용 기준**:
  - [ ] 페이지 진입 직후 → "약함", "중간", "강함" 텍스트가 보인다
  - [ ] 톤이 선택되지 않은 초기 → "시작" 버튼이 `disabled` 속성을 갖는다
  - [ ] "중간" 클릭 → "중간" 옵션에 선택 표시(예: `aria-pressed="true"` 또는 시각 강조 클래스)가 들어가고 "시작" 버튼의 `disabled`가 풀린다
  - [ ] `lib/quiz-data.ts`는 `questions` 배열 30개를 export하며, 각 항목은 `id`/`text`/`choices(length=4)`/`answerIndex(0..3)`를 가진다 (테스트로 length·필드 검증)
- **검증**:
  - `bun run test -- start-screen` (RTL)
  - `bun run test -- quiz-data` (데이터셋 무결성)
  - `bun run build` (타입 + 빌드)

### Task 2: Quiz 화면 — 답 선택과 정답 표시 (LLM 통합 전) ✅

- **담당 시나리오**: Scenario 2 (partial — UI 인터랙션만, 코멘트 영역은 placeholder)
- **크기**: M
- **의존성**: Task 1 (타입, 세션 훅, QuizApp shell)
- **참조**:
  - shadcn — Button, Card
  - web-design-guidelines — focus 관리, 키보드 네비게이션
- **구현 대상**:
  - `components/quiz/quiz-screen.tsx` — 진행률 표시·질문·보기 4개·코멘트 placeholder·"다음" 버튼
  - `components/quiz/quiz-screen.test.tsx`
  - `components/quiz/quiz-app.tsx` (modify) — phase='quiz' 진입 시 QuizScreen 렌더
- **수용 기준**:
  - [ ] Start 화면에서 톤 선택 후 "시작" 클릭 → Quiz 화면으로 전환되어 1번 문제가 보인다
  - [ ] Quiz 화면 진입 → "1 / 30" 형식의 진행 표시 텍스트가 보인다
  - [ ] 보기 4개 → 각각 클릭 가능한 버튼으로 렌더된다
  - [ ] 보기 클릭 (정답) → 그 보기에 정답 표시(예: 체크 아이콘 또는 `data-state="correct"`)가 나타난다
  - [ ] 보기 클릭 (오답) → 사용자가 고른 보기에 오답 표시, 정답 보기에 정답 표시가 동시에 나타난다
  - [ ] 보기 클릭 후 → 보기 4개 모두 추가 클릭에 반응하지 않는다 (`disabled` 또는 클릭 핸들러 미발화)
  - [ ] 보기 클릭 직전 → "다음" 버튼은 `disabled`
  - [ ] 보기 클릭 직후 (코멘트 placeholder 상태) → "다음" 버튼은 여전히 `disabled` (LLM 통합 Task 4에서 해제)
- **검증**:
  - `bun run test -- quiz-screen`
  - `bun run build`

---

### Checkpoint: Task 1-2 이후
- [ ] `bun run test` 전체 통과
- [ ] `bun run build` 성공
- [ ] **브라우저 수동 검증**: `http://localhost:3000` → 톤 선택 → 시작 → 1번 문제 표시 → 답 클릭 → 정답·오답 표시 + 보기 잠금 (코멘트·다음은 다음 Task에서)

---

### Task 3: Gemini Route Handler — 개별 문제 코멘트 ✅

- **담당 시나리오**: Scenario 2 (코멘트 부분 — 서버 API 단독), Scenario 3 (폴백 — 서버 API 단독). 클라이언트 통합은 Task 4.
- **크기**: M
- **의존성**: Task 1 (Tone, Question 타입)
- **참조**:
  - next-best-practices — Route Handler 시그니처, env 접근, server-only
  - `.env.local` 의 `GEMINI` 키 (Task 3 시작 시 사용자에게 `GEMINI_API_KEY`로 rename 요청)
- **구현 대상**:
  - `lib/prompts.ts` — `commentSystemPrompt(tone)` + `commentUserPrompt(question, selected, isCorrect)`. 시스템 프롬프트에 spec 불변 규칙 1(세이프티)을 명시: "외모·인종·민족·성별·성적 지향·장애·질병·수입·계층·자해·자살·정치·종교에 대한 어떤 형태의 언급도 절대 하지 않는다."
  - `services/gemini.ts` — `@google/genai` 클라이언트 래퍼, `generateComment(prompt)` 한 함수. SDK 호출 + 10s 타임아웃 가드(Promise.race).
  - `app/api/comment/route.ts` — POST 핸들러. body 검증 → 프롬프트 생성 → `services/gemini` 호출 → `{comment, fallback}` 반환. SDK throw·타임아웃 → 폴백 응답.
  - `app/api/comment/route.test.ts` — `services/gemini` 모킹. 성공/실패/타임아웃 분기 단언.
- **수용 기준**:
  - [ ] POST `/api/comment` with valid body (mocked SDK 성공) → 200 응답, body는 `{comment: string, fallback: false}`, `comment.length > 0`
  - [ ] POST `/api/comment` (mocked SDK throws) → 200 응답, body는 `{comment: "AI가 잠시 입을 그쳐서…", fallback: true}` (HTTP 5xx 아님 — 게임 진행을 위해)
  - [ ] POST `/api/comment` (mocked SDK 11초 hang) → 10초 안에 응답, body는 폴백 (`fallback: true`)
  - [ ] body 검증 실패 (missing field) → 400 응답
  - [ ] 시스템 프롬프트 문자열에 "외모", "인종", "성별", "장애", "자해", "정치", "종교" 키워드가 모두 포함된다 (스냅샷 또는 substring 단언)
- **검증**:
  - `bun run test -- api/comment`
  - 사용자 수동: `.env.local`의 `GEMINI` → `GEMINI_API_KEY` rename 확인
  - `bun run build`

### Task 4: Quiz 화면에 코멘트 통합 ✅

- **담당 시나리오**: Scenario 2 (full), Scenario 3 (full — UI 분기까지)
- **크기**: M
- **의존성**: Task 2 (QuizScreen), Task 3 (`/api/comment`)
- **참조**:
  - web-design-guidelines — aria-live (코멘트 fade-in을 스크린리더에 알림)
  - shadcn — Card (코멘트 영역)
- **구현 대상**:
  - `components/quiz/quiz-screen.tsx` (modify) — 보기 클릭 시 `/api/comment` 호출, 로딩 텍스트 → 응답/폴백 fade-in, "다음" 버튼 활성화
  - `components/quiz/quiz-screen.test.tsx` (modify) — `fetch` 모킹으로 분기 단언
- **수용 기준**:
  - [ ] 보기 클릭 직후 → "AI가 평가 중…" 텍스트가 보인다
  - [ ] 모킹된 `/api/comment` 성공 응답 도착 → 화면에 응답 `comment` 텍스트가 표시되고 "다음" 버튼의 `disabled`가 풀린다
  - [ ] 모킹된 `/api/comment` 폴백 응답 (`fallback: true`) 도착 → 화면에 "AI가 잠시 입을 그쳐서…" 텍스트가 표시되고 "다음" 버튼의 `disabled`가 풀린다
  - [ ] "다음" 클릭 → 다음 문제 화면이 보인다 (진행 표시가 "2 / 30"으로 증가)
  - [ ] 폴백 응답(`fallback: true`)을 받은 문제에서도, 사용자가 정답 보기를 클릭했다면 `isCorrect=true`로 `answers`에 기록되어 이후 결과 점수에 +1 반영된다 (`use-quiz-session` 단위 테스트로 단언)
- **검증**:
  - `bun run test -- quiz-screen`
  - `bun run test -- use-quiz-session`
  - `bun run build`

---

### Checkpoint: Task 3-4 이후
- [ ] `bun run test` 전체 통과
- [ ] `bun run build` 성공
- [ ] **브라우저 + 실제 API 수동 검증** (`.env.local`의 `GEMINI_API_KEY` 활성): 시작 → 답 5개 풀어보기. 각 코멘트가 도착하고, 같은 오답을 5번 입력했을 때 코멘트 5개가 의미·표현이 다른지 확인 (spec 불변 규칙 2 — 코멘트 다양성). 도착 시간 10초 이내 (spec 불변 규칙 3). 결과를 `artifacts/nonsense-quiz/evidence/diversity-spotcheck.md`에 5개 응답 텍스트와 함께 기록.
- [ ] **세이프티 spot-check**: 일부러 보호 속성 단어("못생겼다", "장애" 등)가 포함된 답을 입력해 보고 코멘트에 그 단어가 받쳐지지 않는지 확인. 증거 `artifacts/nonsense-quiz/evidence/safety-spotcheck.md`에 5개 예시 기록.

---

### Task 5: 결과 화면 + 다시 풀기 + 총평 API ✅

- **담당 시나리오**: Scenario 4 (full), Scenario 5 (full)
- **크기**: M
- **의존성**: Task 4 (Quiz 코멘트 흐름 완성), Task 3 패턴 재사용 (gemini, prompts, route handler 모킹)
- **참조**:
  - next-best-practices — Route Handler
  - shadcn — Card, Button
- **구현 대상**:
  - `lib/prompts.ts` (modify) — `summarySystemPrompt(tone)` + `summaryUserPrompt(score, total)` 추가. 동일 세이프티 가드 적용.
  - `app/api/summary/route.ts` — POST 핸들러 (`{score, total, tone}` → `{summary, fallback}`)
  - `app/api/summary/route.test.ts`
  - `components/quiz/result-screen.tsx` — 점수 표시 + 총평 fade-in + "다시 풀기" 버튼
  - `components/quiz/result-screen.test.tsx`
  - `components/quiz/quiz-app.tsx` (modify) — 30번 문제의 "다음" → phase='result'. "다시 풀기" → phase='start' + 톤은 미리 선택된 상태로 유지 (Question shuffle은 새로).
- **수용 기준**:
  - [ ] Quiz의 30번 문제에서 "다음" 클릭 → 결과 화면으로 전환된다
  - [ ] 결과 화면 → "X / 30 맞췄어요" 형식의 텍스트가 보인다 (X는 정답 개수)
  - [ ] 결과 화면 진입 → "AI가 평가 중…" placeholder가 잠깐 보였다가 총평 텍스트로 교체된다
  - [ ] `/api/summary` 폴백 → 결과 화면에 폴백 텍스트가 표시되지만 점수·"다시 풀기"는 정상
  - [ ] 결과 화면 → "다시 풀기" 버튼 한 개만 보인다 (공유·다른 액션 버튼 없음)
  - [ ] "다시 풀기" 클릭 → Start 화면이 보이고, 직전 세션의 톤이 미리 선택 상태로 표시된다
  - [ ] 다시 풀기 후 새 세션의 1번 문제는 직전 세션과 다른 문제일 확률이 높다 (`Math.random` 시드를 고정하지 않음. 30! 셔플이라 사실상 보장)
  - [ ] summary 시스템 프롬프트 문자열에 "외모", "인종", "성별", "장애", "자해", "정치", "종교" 키워드가 모두 포함된다 (스냅샷 또는 substring 단언 — 불변 규칙 1)
- **검증**:
  - `bun run test -- api/summary`
  - `bun run test -- result-screen`
  - `bun run test -- quiz-app` (phase 전이)
  - `bun run build`

### Task 6: 다크모드 토글 + 톤 persist ✅

- **담당 시나리오**: Scenario 6 (full), Scenario 7 (full)
- **크기**: S-M
- **의존성**: Task 5 (전체 phase 전이 완성)
- **참조**:
  - shadcn — Switch 또는 Button
  - `next-themes` 사용 (이미 `app/layout.tsx`에 ThemeProvider 있음)
- **구현 대상**:
  - `components/quiz/dark-mode-toggle.tsx` — `next-themes`의 `useTheme` 사용, 라이트/다크 토글 버튼 (lucide Moon/Sun 아이콘)
  - `components/quiz/dark-mode-toggle.test.tsx`
  - `components/quiz/quiz-app.tsx` (modify) — 헤더에 토글 노출
  - `hooks/use-quiz-session.ts` (modify) — 톤 선택 시 `localStorage.setItem('nonsense-quiz:tone', tone)`, 마운트 시 복원
  - `components/quiz/start-screen.test.tsx` (modify) — localStorage에 톤이 있을 때 진입 → 미리 선택된 상태 단언
- **수용 기준**:
  - [ ] 다크모드 토글 클릭 → 다음 페인트에 `<html>` 요소의 클래스가 `dark`로 추가되어 화면 색이 즉시 반전된다
  - [ ] 다크모드 적용 상태 → 페이지 새로고침 후에도 `<html>`에 `dark` 클래스가 유지된다
  - [ ] 톤을 "중간"으로 선택하고 새로고침 → Start 화면 재진입 시 "중간"이 미리 선택된 상태로 보인다
  - [ ] localStorage 비어 있는 상태로 새로고침 → 톤 미선택 + 시작 버튼 비활성 (Task 1과 동일 동작)
- **검증**:
  - `bun run test -- dark-mode-toggle`
  - `bun run test -- start-screen` (persist 분기 추가)
  - `bun run build`

### Task 7: E2E happy path ✅

- **담당 시나리오**: 1 → 2 → 4 → 5 happy path 통합, 6 새로고침 persist 통합
- **크기**: S
- **의존성**: Task 6 (전 기능 완성)
- **참조**:
  - Playwright 공식 — `page.route()` 로 `/api/comment`, `/api/summary` 모킹 (실제 Gemini 호출 회피, deterministic)
- **구현 대상**:
  - `e2e/quiz.spec.ts` — 두 spec:
    - "happy path: 시작 → 30문제 → 결과 → 다시 풀기"
    - "persist: 톤·다크모드는 새로고침 후 유지"
- **수용 기준**:
  - [ ] Playwright spec → 페이지 진입, "중간" 톤 클릭, "시작" 클릭, 30번 (`page.route()` 모킹된 정답 보기 클릭 × 30 + "다음" × 30), 결과 화면 도달, "X / 30" 텍스트가 보인다
  - [ ] Playwright spec → "다시 풀기" 클릭 후 Start 화면이 보이고 "중간" 톤이 선택 상태로 표시된다
  - [ ] Playwright spec → 다크모드 토글 후 새로고침 → `<html>.dark` 클래스가 유지된다
- **검증**:
  - `bun run test:e2e`
  - `bun run build`

---

### Checkpoint: Task 5-7 이후 (최종)
- [ ] `bun run test` + `bun run test:e2e` 모두 통과
- [ ] `bun run build` 성공
- [ ] **실 사용 검증** (`.env.local`의 `GEMINI_API_KEY` 활성, 토이 자체 검증):
  - 본인이 30문제 한 세션 완주
  - 코멘트 다양성 spot-check (같은 오답 5회): 4개 이상 표현 다름
  - 결과 화면 총평 표시 + "다시 풀기" 동작
  - 다크모드 토글 + 새로고침 유지
  - 결과: 본인이 끝까지 했을 때 코멘트 30개 중 8개 이상에서 소리내어 웃었는가 (spec 재진술 측정 지표)
- [ ] 결과를 `artifacts/nonsense-quiz/evidence/final-playthrough.md`에 기록 (점수·웃은 코멘트 개수·실패한 코멘트 사례)

---

## 미결정 항목

- **결과 화면 총평의 점수 구간별 톤** — 시스템 프롬프트에서 점수만 넘기고 LLM이 알아서 결정. 실 플레이 후 조정 여부 판단.
- **객관식 보기 위치 셔플 여부** — Task 1의 `lib/quiz-data.ts` 헬퍼에서 매번 셔플(권장). 최종 결정은 구현 시.
- **톤 슬라이더 라벨 최종 카피** — "친근한 놀림 / 적당한 디스 / 사정없는 디스" 임시. 와이어프레임 검증 후 확정 가능.
