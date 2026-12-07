---
"kriedombu-ui": minor
---

왼쪽 필터 칸과 필터 서랍 단추가 같은 잣대로 바뀝니다 — `FilterToggle` · `FilterDrawer placement="auto"`(결정 162 · 빈틈 G23).

- 새 `FilterToggle` — 왼쪽 필터 칸(`Split layout="filter"`)이 숨는 폭(칸 상자 760 아래)에서만 보이는 서랍 단추 자리입니다. `Split filter` 상자가 칸 질의 이름 `kui-filter`를 열고 단추 자리가 그것을 잽니다 — 화면 폭이 아니라 칸 폭이라 화면 약 800–1023에서 칸과 단추가 함께 보이지 않습니다. 목록 틀의 `ListPageFilterToggle`은 같은 것으로 남습니다(같은 잣대 하나 — 옛 칸 질의 이름 `kui-list`는 걷음).
- `FilterDrawer placement="auto"` — 화면 768 아래 아래 시트(59) · 위 오른쪽 서랍(58)을 한 벌로 고릅니다(시트는 화면을 덮는 겹침이라 화면 폭 — M3 아래 시트 ↔ 옆 시트). 서버 · 첫 그림은 아래 시트이고, 열린 채 문턱을 넘으면 닫지 않고 놓임만 바뀝니다. 화면 폭 클래스로 서랍 두 벌을 그려 하나를 감추던 것은 이것 하나로 옮깁니다.
