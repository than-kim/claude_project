# nonsense-quiz — Learnings

---
category: task-ordering
applied: discarded
---
## Task 순서: plan.md 그대로 1→7 순차 진행

**상황**: Step 2, Task 의존성 식별. plan.md가 이미 vertical slice + 의존성 우선으로 작성됨.
**판단**: 재정렬 없이 그대로 순차 실행. Task 4가 Task 2·3에 의존, Task 5가 Task 4에 의존, Task 6이 Task 5에 의존, Task 7이 Task 6에 의존 — 의존성 그래프가 선형이라 병합·재배치 이득 없음.
**다시 마주칠 가능성**: 낮음 — feature별 plan이 이미 잘 짜여있으면 재정렬은 예외 케이스.
