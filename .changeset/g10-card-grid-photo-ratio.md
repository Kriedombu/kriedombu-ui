---
"kriedombu-ui": minor
---

상품 카드의 그림 비율을 카드 그리드 하나가 정합니다 — `CardGrid photoRatio` · `ProductCard ratio`(결정 161 · 빈틈 G10).

- `CardGrid photoRatio?: PhotoRatio`(기본 `"1:1"`) — 안의 `ProductCard` 세로 그림 틀 비율. 비율 여섯(1:1 · 4:5 · 2:3 · 3:4 · 4:3 · 16:9) 가운데 하나를 그리드가 고르고 카드는 모두 따릅니다(`cardVariant`와 같은 꼴 · `ul`의 `data-photo-ratio`). 근거: Shopify Dawn 구역 설정 `image_ratio` · Carbon AspectRatio 열거형.
- `ProductCard ratio?: PhotoRatio` — 그리드 밖 카드만 적습니다. 그리드 안에서 다르게 적으면 그리드가 이기고 개발 중 경고가 나옵니다.
- 세로 꼴 그림 틀은 사진(`photo`) · 그림 자리(`media`) 모두 그 비율이고 카드 너비를 다 씁니다(세로로 긴 2:3 · 3:4도 — 길면 그리드 `size`로 카드 너비를 줄입니다). 넣은 그림의 제 비율(안 `Photo`의 `ratio`)이 틀과 다르면 틀이 이기고(그림이 틀을 채움) 개발 중 경고가 나옵니다. 지금까지 16:9 그림이 말없이 1:1이 되던 것이 경고로 보입니다.
- 가로 꼴(`orientation="horizontal"`)은 그대로입니다 — 그리드 비율을 따르지 않고 `media`는 안 그림 비율 그대로입니다.
- `photo.ratio`는 `ratio`로 옮겼습니다(@deprecated · `ratio`가 없을 때만 씀 · v0.6에서 걷음). 기본은 1:1 그대로라 비율을 적지 않은 화면은 고칠 것이 없습니다. 2:3 표지를 1:1 틀에 넣던 화면은 `CardGrid photoRatio="2:3"`(그리드 밖은 카드 `ratio="2:3"`)을 고릅니다.
