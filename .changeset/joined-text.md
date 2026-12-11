---
"kriedombu-ui": patch
---

NVDA가 나란히 선 글을 「재고 있음신상품」처럼 붙여 읽던 것을 고쳤습니다(결정 194).

- `StatusBadge` · `Tag` · `Mark` · `DueText`의 글 앞뒤와 `ProductCard` 배지 자리 · `CellStack` · `DetailList` 풀이 · `StickyBarItem` · `FileList` · `FileValue`의 글 사이에 보이지 않는 낭독 경계를 두었습니다. 모양은 그대로입니다.
- `Price`는 `role="paragraph"`를 답니다.
- `ProductCard`에 배지를 둘 이상 넘기면 배지 자리 안에 감춘 요소가 섞입니다. 배지를 자식 순서로 찾던 시험은 고쳐야 합니다.
