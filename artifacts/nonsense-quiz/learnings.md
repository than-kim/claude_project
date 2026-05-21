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
