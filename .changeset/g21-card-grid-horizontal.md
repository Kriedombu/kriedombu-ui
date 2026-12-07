---
"kriedombu-ui": minor
---

줄 카드(그림 + 글 가로) 목록 격자 — `CardGrid orientation="horizontal"`(결정 162 · 빈틈 G21).

- 격자가 안 카드의 방향을 쥡니다 — 안의 `ProductCard` · `LinkCard`(card)는 `orientation`을 적지 않고 격자를 따릅니다. 카드에 다르게 적으면 격자가 이기고 개발 중 경고가 납니다(한 격자에 방향 하나 — `photoRatio`와 같은 길).
- 최소 칸 256 하나로 끝까지 채웁니다(열 수를 적지 않음 — 판정 3B) — 부모 1168에서 네 열 · 928에서 세 열 · 좁으면 한 열. 틈은 세로 카드와 같은 격자 값(줄 `max(--kui-card-p, 16)` · 열 16 · `cardVariant="inset"`이면 그 0.75).
- `orientation="horizontal"`은 `size` · `photoRatio`를 받지 않습니다(tsc 오류 — 최소 칸이 하나이고, 가로 꼴은 격자 비율을 따르지 않음).
- 목록 뜻(`ul` · `li`)은 그대로입니다. 손 격자(`ul.grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4`)로 세우던 줄 카드는 이것으로 옮깁니다 — 조립 린트 `no-hand-grid` 안내에 같은 줄을 더했습니다.
