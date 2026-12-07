---
"kriedombu-ui": minor
---

조립 린트가 「배치 · 글 부품이 있는데 손으로 같은 일을 하는」 길을 잡습니다(결정 161 ④ — 규칙 아홉 → 열넷). 쓰는 앱에서 새로 빨강이 날 수 있습니다 — 메시지가 바꿀 부품을 가리킵니다. 정말 예외인 자리는 그 줄 위에 「kui-allow 규칙: 이유」(탈출 장부 `kriedombu-ui check`).

- `no-page-skeleton`이 날 `<h1>`을 잡습니다 — 페이지 제목은 페이지 틀의 `header.title` · `OverviewPage hero.title` · `DocumentPage bar.title`이 그립니다(보이지 않는 제목은 `header.isHidden`).
- `no-raw-font-size`가 함수 꼴 글 크기(`text-[clamp(…)]` · `text-[calc(…)]` · `text-[length:min(…)]`) · 날 요소 `style.fontSize` · 날 줄 높이 · 자간(`leading-*` · `tracking-*` · `style.lineHeight` · `style.letterSpacing`)을 잡습니다. 글 크기 단계와 그 짝(`text-(length:--kui-t)` · `leading-(--kui-t-lh)` · `var(--kui-…)`)은 됩니다.
- `no-arbitrary-width`가 임의 열 폭 `grid-cols-[…]`을 잡습니다 — 열은 `CardGrid` · `Columns` · `Split` · `SplitPane` · 틀의 옆칸 폭으로.
- 새 규칙 다섯:
  - `no-hand-grid` — 날 요소의 열 수 class(`grid-cols-N`) → 카드 줄은 `CardGrid`, 칸 나눔은 `Columns` · `Split` · `SplitPane`.
  - `no-hand-sticky` — 날 요소의 `sticky` class · `style.position: "sticky"` → 옆칸은 `DetailPage` · `FormPage` `asideSticky`, 아래 막대는 `StickyBar`, 머리글은 셸 틀.
  - `no-hand-link` — 날 `<a>` · `next/link` · `AppLink`에 링크 꼴(`text-link` · `underline`) → `TextLink`.
  - `no-hand-date` — 손으로 셈한 날짜 · 시각 글(`getMonth() + 1` · `get…()` 둘 이상 이어 붙임 · 「`${m}월 ${d}일`」 · `replaceAll("-", ".")`) → `dateText` · `dateRangeText` · `dateTimeText` · `timeText`. 닫은 목록 `HAND_DATE_PATHS`(판 번호 · 개수 글 · 하이픈 공백 같은 비슷한 꼴은 걸지 않음 — `HAND_DATE_CLEAN`).
  - `no-stat-panel` — 내용 없는 `Panel`의 `title`에 값(「등급 — 플러스」 · 「12건」) → `StatTiles`(글 값 — 빈틈 G8) · `DetailList`.
- 렌더 검사(`kriedombu-ui render` · `kriedombu-ui/testing` `checkRender`)에 ⑧ 상품 사진 비율 하나 — 한 페이지에 보이는 세로 상품 카드의 그림 틀 비율이 둘 이상이면 위반(기초 5). 보고에 `photoRatios`(비율 → 카드 수)를 더했습니다.
