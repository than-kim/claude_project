# nonsense-quiz — Learnings

---
category: task-ordering
applied: discarded
---
## Task 순서: plan.md 그대로 1→7 순차 진행

**상황**: Step 2, Task 의존성 식별. plan.md가 이미 vertical slice + 의존성 우선으로 작성됨.
**판단**: 재정렬 없이 그대로 순차 실행. Task 4가 Task 2·3에 의존, Task 5가 Task 4에 의존, Task 6이 Task 5에 의존, Task 7이 Task 6에 의존 — 의존성 그래프가 선형이라 병합·재배치 이득 없음.
**다시 마주칠 가능성**: 낮음 — feature별 plan이 이미 잘 짜여있으면 재정렬은 예외 케이스.

---
category: tooling
applied: not-yet
---
## vitest가 e2e/*.spec.ts를 픽업하던 버그

**상황**: Task 1 끝, `bun run test` 실행 시 기존 `e2e/smoke.spec.ts`가 vitest에 잡혀 "test is not defined" 류로 실패. CLAUDE.md는 `*.test.ts`=Vitest, `*.spec.ts`=Playwright로 명시했지만 vitest 기본 include 패턴이 `*.{test,spec}.ts`라 충돌.
**판단**: `vitest.config.ts`의 exclude에 `e2e/**` 추가. exclude가 컨벤션과 일치하도록 프로젝트 템플릿에 박는 게 깔끔. 모든 후속 feature에서 동일 문제 재발 방지.
**다시 마주칠 가능성**: 높음 — 다른 feature를 만들 때마다 같은 충돌. 이 fix는 영구적이므로 더 발생 안 함. 다만 **CLAUDE.md의 "테스트 컨벤션"이 빈 프로젝트의 기본 설정과 충돌하는 패턴**이 다른 영역(예: 빌드 산출물 위치, 린트 룰)에서도 잠재. 다음 feature 시작 전에 "CLAUDE.md 규약 ↔ tooling 실제 동작" 일치 여부를 점검하는 게 안전.

---
category: tooling
applied: not-yet
---
## `server-only` import가 jsdom 테스트에서 throw

**상황**: Task 3에서 `services/gemini.ts`에 `import "server-only"` 추가 → route handler 테스트는 `vi.mock("@/services/gemini")`로 우회됐지만 Task 9 follow-up에서 `services/gemini.test.ts` (실제 import) 추가 시 throw 발생. `server-only` 패키지의 기본 동작은 무조건 throw, Next.js 번들러가 빌드 시 빈 모듈로 alias할 뿐.
**판단**: `vitest.config.ts`의 resolve.alias에 `"server-only": ".../node_modules/server-only/empty.js"` 추가. `server-only` 패키지를 devDependency로 설치(번들러가 require 가능하도록). 모든 server 모듈 테스트가 환경 영향 없이 import 가능해짐.
**다시 마주칠 가능성**: 높음 — Next.js + server-only 패턴이 표준화되는 추세. 다른 feature에서 server module 테스트 작성 시 동일 alias 필요. 이 fix는 영구적이지만 **template-level 셋업으로 승격할 만한 패턴** — Vitest와 Next.js의 server-only 충돌은 다른 프로젝트에서도 동일.

---
category: code-review
applied: not-yet
---
## code-reviewer 6개 Suggestion 중 3개 채택

**상황**: Step 4 code-reviewer Critical/Important 0개, Suggestion 6개. 모두 토이 범위에서 유효한 지적이지만 비용·효용 다름.
**판단**:
- **채택 (S1, S6, invariant 3 자동화 갭)**: `clearTimeout` 누락은 5분 fix로 메모리 압력 해소. data-testid 활용은 테스트 견고성↑. fake-timer로 10s 타임아웃 직접 검증은 spec 불변 규칙 3을 코드로 봉인.
- **연기 (S2 AbortController, S3 questionId 기반 prompt-injection 차단, S4 rate limit, S5 questionId-aware comment 매칭)**: 모두 프로덕션화·확장 시점에 가치 있는 변경. 1인용 토이라 즉시 비용 < 이득. 회피 비용도 낮음(future migration 한 번이면 끝).
**다시 마주칠 가능성**: 중간 — "프로덕션화 trigger가 발생할 때 활성화될 후보들"이라는 패턴 자체가 반복된다. 다음 feature에서 비슷한 review가 나오면 같은 분류 기준으로 거른다. 일반화하면 **"Critical/Important만 즉시, Suggestion은 트리거 시점 매핑"**.
