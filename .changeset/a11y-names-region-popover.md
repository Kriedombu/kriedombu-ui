---
"kriedombu-ui": minor
---

쓰는 앱의 axe가 짚은 접근성 결함을 고치고 `ErrorState`에 `variant="card"`를 더했습니다.

- 사람 버튼 이름이 보이는 글로 시작합니다(`AdminFrame` · `SiteFrame` 사람 메뉴 · `ProductCard` 링크 · `FileButton`). `Avatar` 첫 글자는 CSS 생성 글이라 보이는 글에 섞이지 않습니다(WCAG 2.5.3 · axe label-content-name-mismatch).
- 랜드마크 밖 글이 없습니다 — `SideNav` 로고 행은 `nav` 안, `Banner` 밴드는 이름 붙은 `region`, 열린 `Tooltip` 칸은 `aria-hidden`(글은 설명으로 읽힘) (axe region).
- `Popover` · `DateRangePicker` · `FilterPick`의 바깥 칸에 역할 없는 이름이 붙지 않습니다(axe aria-prohibited-attr). `Popover` 내용이 칸 높이를 넘으면 제목은 남고 몸통만 스크롤하며, 넘칠 때만 몸통이 Tab을 받아 키로 스크롤합니다.
- `ErrorState`의 `variant="card"`: `EmptyState` card와 같은 `Panel` 서피스입니다. `block`은 그대로 바탕을 칠하지 않습니다(놓인 서피스를 따름).
