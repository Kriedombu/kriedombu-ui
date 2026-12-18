---
"kriedombu-ui": minor
---

페이지 템플릿(`ListPage` · `DetailPage` · `FormPage` · `OverviewPage`)의 주요 액션(press 꼴)에 `isDisabled` · `disabledReason`을 더했습니다. 이유을 주면 액션 바 아래에 보이는 글로 두고, 버튼은 흐린 채 포커스를 받아 이유과 함께 읽힙니다(`aria-disabled` · `aria-describedby`). 이유 없이 `isDisabled`만 주면 네이티브 비활성입니다. 제출 꼴에는 열지 않았습니다.
