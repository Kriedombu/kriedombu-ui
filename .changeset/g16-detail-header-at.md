---
"kriedombu-ui": minor
---

상세 틀(`DetailPage`)의 머리를 옆칸 맨 위에 둘 수 있습니다 — `headerAt`(결정 162 · 빈틈 G16).

- `headerAt`은 `"top"`(기본 — 두 칸 위 전체 폭)과 `"aside"` 둘뿐입니다. 자료는 같은 `header` 하나이고, `"aside"`면 틀이 옆칸 맨 위에 머리(제목 h1 · 설명 · 번호 · 상태)를 그립니다 — 상품 상세처럼 제목이 사진 옆에 서는 화면입니다.
- 옆칸 머리는 옆칸 자리 안이라 `asideSticky`면 함께 따라옵니다. 좁은 폭(한 열)에서는 옆칸이 본문 아래로 가므로 사진 → 제목 → 구매 칸 순서입니다.
- `"aside"`면 머리 행동(`primaryAction` · `secondaryActions`) · 띠(`header.band`) · 상위 링크(`header.parentLink`)를 받지 않고, `aside`가 있어야 합니다(tsc 오류). 구매 버튼은 옆칸 내용으로 둡니다.
- 불러오는 중(`loading`)에는 옆칸이 뼈대 묶음이라, 틀이 읽는 프로그램만 읽는 제목(h1)을 따로 둡니다.

옮기는 법 — 옆칸 맨 위에 날 `h1`을 손으로 그리던 상품 상세:

```tsx
// 전
<DetailPage asideWidth="half" aside={<>{/* kui-allow no-page-skeleton: … */}<h1>{name}</h1><p>{spec}</p><Price … /></>}>
// 뒤
<DetailPage headerAt="aside" header={{ title: name, description: spec }} asideWidth="half" aside={<Price … />}>
```

제목과 설명 사이는 머리 줄 값(4)입니다.
