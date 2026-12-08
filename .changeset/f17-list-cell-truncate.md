---
"kriedombu-ui": patch
---

결함 F17 — DataTable 줄 목록(좁은 폭)의 값 칸 · 제목 칸에서 `CellText`(16rem) · `CellLink`(18rem)가 칸보다 넓으면 칸 밖으로 나가던 것을 칸 안 말줄임으로. `Truncate`의 `maxWidth`는 이제 CSS 변수 `--kui-truncate-max`로 넘어가고, 줄 목록에서만 `min(최대, 100%)`로 묶는다(표 칸 · 격자 열은 고정 최대 폭 그대로 — 열이 글 전체 폭으로 늘지 않음).
