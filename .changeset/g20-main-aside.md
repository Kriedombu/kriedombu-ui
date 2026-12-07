---
"kriedombu-ui": patch
---

「주 + 보조」 두 칸(옛 2 : 1 — 대시보드 차트 + 할 일)은 `Split layout="aside"`라고 안내합니다(결정 162 · 빈틈 G20). 비율 칸(2fr 1fr)은 더하지 않습니다 — 옆칸 폭은 열거형 그대로(256 · 320 · `half`).

- 조립 린트 `no-hand-grid` · `no-arbitrary-width`의 안내 글에 「주 + 보조(2 : 1) 칸은 Split aside(옆칸 320 · 256 — 비율 칸은 두지 않음)」를 더했습니다.
- 쓰는 법(`/parts/grid`) · README 6절에 같은 줄을 적었습니다. 코드 바뀜은 없습니다.
