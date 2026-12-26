---
"kriedombu-ui": minor
---

페이지 템플릿 일곱의 헤더 데이터(`header` · `DocumentPage`의 `bar`)가 `id` · `data-*` · `aria-*`를 받아 헤더 루트(`page-head` · 숨은 제목이면 그 `h1` · `FocusPage`는 `focus-head` · `DocumentPage`는 `document-bar`)에 그대로 붙입니다. 앱이 컴포넌트 안쪽 이름(`[data-slot="page-head"]`)을 찾지 않아도 됩니다.
