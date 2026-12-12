---
"kriedombu-ui": minor
---

⚠️ `ProductCard`의 옛 `photo.ratio`를 걷었습니다(0.6.0부터 제거 예정). 그림 틀 비율은 카드 `ratio` 하나로 적고, `CardGrid` 안에서는 격자 `photoRatio`가 정합니다. `photo={{ ratio: "1:1" }}`은 기본값과 같으므로 `photo={{}}`로, 다른 비율은 `<ProductCard ratio="4:5" … />`로 옮깁니다.
