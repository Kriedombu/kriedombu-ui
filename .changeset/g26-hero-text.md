---
"kriedombu-ui": minor
---

첫 화면 띠(`OverviewPage hero`) 설명 글이 한 단계 커지고 제목과 사이가 넓어집니다(결정 162 · 빈틈 G26).

- 설명(`hero.text`)은 `--kui-s` 흐린 글입니다(촘촘 16 · 보통 18 · 넉넉 20 — GOV.UK body-l). 전에는 머리 설명 줄과 같은 `--kui-x`였습니다.
- [표지 글 · 제목] ↔ 설명 사이는 `--kui-space-5`(24 — Primer Brand Hero)입니다. 표지 글 ↔ 제목 사이 4와 설명 ↔ 행동 줄 사이는 그대로입니다.
- 히어로만 바뀝니다 — 머리 설명 줄과 표시 머리(`PageHead size="display"`)의 설명은 `--kui-x` 그대로입니다.
- 앱 쪽에서 바꿀 것은 없습니다. 띠 글 칸 안에 표지 글과 제목을 묶는 칸(`.kui-hero-head`)이 하나 생겼습니다.
