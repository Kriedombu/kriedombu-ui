---
"kriedombu-ui": minor
---

`Split layout="aside"`의 옆칸을 시작 쪽에 둡니다 — `asideAt="start"`(결정 162 · 빈틈 G24).

- 「좁은 그림 + 글」 꼴입니다 — 첫째 자식이 시작 칸입니다(보이는 순서 = DOM 순서). 폭은 `asideWidth` 320 · 256 그대로, 두 칸이 되는 것도 부모 800 그대로입니다(Primer PageLayout.Pane `position`).
- 부모 800 아래에서는 시작 칸이 위로 쌓이고, 칸 폭(320 · 256) 그대로 시작선에 맞춥니다.
- `asideAt`은 `layout="aside"`만 받습니다(tsc 오류 — `half` · `filter`). 기본은 `end`(지금과 같음).
- 반반 `half` 안에 그림을 가운데 두거나 임의 열 폭(`grid-cols-[11rem_1fr]`)으로 세우던 자리는 이것으로 옮깁니다 — 조립 린트 `no-hand-grid` · `no-arbitrary-width` 안내에 같은 줄을 더했습니다.
