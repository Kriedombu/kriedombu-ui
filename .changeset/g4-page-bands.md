---
"kriedombu-ui": minor
---

페이지 틀이 화면 폭 띠를 받습니다 — 첫 화면 띠 `OverviewPage hero`와 띠 머리 `header.band`(결정 161 · 빈틈 G4).

- `OverviewPage`의 `hero`(형 `PageHero`) — `{ title: string | string[], text?, primaryAction?, secondaryAction?, media?: { src, alt } }`. 틀 맨 위에 화면 폭 띠(바탕 `accent-soft` · 위아래 64 · 최소 높이 없음)를 그리고, 띠 너비 760부터 글 60 : 그림 40으로 나란히 놓습니다. 글은 아래 본문과 같은 왼쪽 선에 서고 그림만 오른쪽 화면 끝까지 닿습니다(1584 위에서도). 760 아래는 그림을 글 아래 16:9로 화면 끝에서 끝까지 쌓습니다. 제목은 쪽의 h1이고 크기는 표시 단계(띠 1024 아래 35/40 · 위 60/60)입니다. 행동은 링크 · 누름(`HeroAction`)만 하나씩 — [주][보조] 순서입니다. `hero`와 `header`(· 머리 행동 자리)는 함께 받지 않습니다(tsc 오류).
- `header.band: true` — 목록 · 상세 · 폼 · 개요 틀의 머리 줄(상위 링크 · 제목 · 상태 · 설명 · 번호 · 행동)을 틀 맨 위 화면 폭 띠에 얹습니다. 띠 위아래는 틀 값 `--sec`, 띠 안 머리는 본문과 같은 페이지 너비 · 같은 왼쪽 선(폼 한 열이면 같은 열)입니다. 띠 안 상위 링크는 둘레 글 색입니다. 숨은 제목(`isHidden` — 불러오는 중)이어도 띠와 상위 링크는 남습니다. 목록 옆 상세(`ListDetailPage`)는 받지 않습니다.
- 띠 색 · 여백 · 글 : 그림 비율 · 쌓는 너비는 고르지 않습니다(형이 받지 않음).
- 앱이 `kui-allow no-page-skeleton`(띠 안 `Container`) · `kui-allow no-arbitrary-width`(히어로 글 칸 · 그림 칸 퍼센트 너비)로 손수 그리던 전체 폭 띠 · 히어로는 `hero` · `header.band`로 옮기면 됩니다. 앱 색 변수(`--band` 등)로 칠하던 띠 바탕은 걷습니다.
