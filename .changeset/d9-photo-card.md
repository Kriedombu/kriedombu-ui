---
"kriedombu-ui": minor
---

89 Photo에 비율 넷과 자리표시 둘을, 49 LinkCard · 50 ProductCard에 그림 자리 · 위 글 · 설명 · 가로 꼴을 더합니다(D9 · 결정 115).

- `Photo` · `AspectRatio` · `Gallery`의 `ratio`에 `2:3` · `3:4` · `4:3` · `16:9`를 더합니다(상품 사진은 지금처럼 `1:1` · `4:5`).
- `Photo placeholder="tone"` — 사진이 없거나 받지 못하면 시드 색 칸을 그립니다. `seed`(같은 시드는 늘 같은 색 — 없으면 `cover.title` → `alt`)로 색 여섯 가운데 하나를 고르고, `cover={{ title, sub }}`로 표지 글을 얹습니다. 색은 테마 역할 `--placeholder-1` … `--placeholder-6` · `--placeholder-n-foreground`(굳힌 테마 · 뽑은 테마 모두 같은 값 · 라이트 · 다크)입니다.
- `Photo placeholder="stripes"` — 줄무늬 이미지 자리입니다(`fallbackText`는 가운데). 기본 `placeholder="icon"`은 지금 모양 그대로입니다.
- `LinkCard`(card) — `media`(그림 자리 · 세로는 카드 위 끝까지) · `eyebrow`(제목 위 짧은 글) · `orientation="horizontal"`(그림 96 왼쪽 · 글 오른쪽).
- `ProductCard` — `photo` 대신 `media`(아무 그림 — 둘 가운데 하나) · `eyebrow` · `description`(두 줄) · `orientation="horizontal"`(그림 96 왼쪽 · 두 꼴 모두 안쪽 여백 둘레).

기존 값과 기본 모양은 그대로입니다.
