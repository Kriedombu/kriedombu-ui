---
"kriedombu-ui": minor
---

`Banner` block에 홍보 판 자료(빈틈 G6 · 결정 161). `eyebrow`(제목 위 짧은 분류 글 — `--kui-x`) · `actions`(행동 둘까지 — 앞 주 단추 · 뒤 보조 단추, `BannerAction` 그대로) · `media`(`{ src?, alt, seed?, cover? }` — 끝 칸 그림 16:9, 판 칸 641 이상에서 글 3 : 그림 2). `actions`와 `href`(판 전체 링크)는 형으로 함께 못 씀. 바탕은 부품이 고름 — 행동이 있으면 옅은 판(`--sel` · 글 `--foreground` — 주 단추가 강조색 바탕에 묻히지 않게), 없으면 지금처럼 `--action`. 판 칸 640 아래에서 그림은 한 열 — `alt=""`(장식)이면 숨기고 뜻 있는 그림은 글 위로 쌓음. 제목은 `--kui-s` → `--kui-t`(밀도 따라감 — 모양이 바뀜) · 최소 높이 없음 · 판 밖으로 걸친 그림 없음. block 판을 판 폭을 재는 칸(`.kui-banner-box` — 자리 이름 없음)이 한 겹 감쌈(`data-slot="banner"` · `id` · `data-*` · `aria-*`는 그대로 판 요소에). 새 형 `BannerMedia`.
