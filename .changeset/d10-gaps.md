---
"kriedombu-ui": minor
---

89 Photo에 바깥 배치 둘을 열고, 50 ProductCard 배지와 80 NavDrawer 지금 줄의 자리 · 꼴을 고칩니다(D10 ① · 패키지 빈틈 셋).

- `Photo ratio="fill"` — 비율 없이 부모 칸(폭 · 높이)을 채웁니다. 부모에 높이가 있어야 합니다(격자 칸 · 늘인 flex 칸 · `inset-block: 0` 등 — 높이가 0이면 개발 중 경고). 앱이 비율 틀을 감싸 잘라 쓰지 않아도 됩니다.
- `Photo radius="none"` — 칸 끝까지 닿는 그림의 모서리를 뺍니다(기본 `photo`는 지금 모양 그대로). 색 · 안쪽 여백 · 자리표시 모양은 열지 않습니다.
- `ProductCard` — 배지를 사진 위에 겹치는 것은 세로 꼴 `photo`일 때만입니다. `media`와 가로 꼴(`orientation="horizontal"`)은 그림 밖 값 구역의 값 다음 줄에 가로로 놓습니다(그림 위 표지 제목을 가리지 않게). 배지는 지금처럼 링크 밖 · 링크의 설명이고 누름을 받지 않습니다.
- `NavDrawer` — 지금 줄(`aria-current="page"`)을 81 `SideNav`의 지금 위치와 같은 꼴로 그립니다: 바탕 `nav-active` · 글 · 아이콘 `accent-soft-foreground` · 시작 쪽 2px `accent` 띠 · 굵은 글(앞 꼴 「옅은 칸 + 안쪽 1px 선」은 검색 칸 · 입력 칸과 같아 보였습니다).

API는 더하기만 했습니다. 세로 `photo` 카드의 배지 · `Photo` 기본 모양은 그대로입니다.
