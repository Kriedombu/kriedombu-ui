---
"kriedombu-ui": minor
---

비텍스트 대비 · 겹침 안 패널 · 좁은 목록-상세의 제목을 고치고, 대화 컴포넌트와 속성 셋을 더했습니다.

- `Switch` 꺼진 트랙은 `field-border`입니다 — 트랙과 페이지 바탕, 흰 손잡이와 트랙이 모두 3:1 이상(WCAG 1.4.11). 테마 생성기가 두 쌍과 `muted`/`default` 3:1을 검사합니다.
- `Tabs` 상자의 고른 칸은 둘레 1px `muted` 선을 그립니다(칸 바탕만으로는 목록 바탕과 1.1:1). `ProgressBar` · `Meter` 채움은 `accent`입니다(다크의 `action`은 트랙과 1.3:1 · 라이트 값은 같음).
- `FormDialog` · `Drawer` · `ConfirmDialog` · `BottomSheet` 안의 `Panel` · `EmptyState` · `ErrorState`는 선과 바탕을 떼어 창의 한 구역이 됩니다. `Alert`은 상태 색 바탕을 그대로 둡니다. `checkRender`는 창 안 패널을 「서피스 안 서피스」로 셉니다(창 안 `Alert` · `ErrorSummary`는 허용 짝).
- `ListDetailPage`는 부모 800 아래에서 상세를 보일 때 헤더를 숨은 글로 남겨 `h1`이 읽힙니다(axe page-has-heading-one). 헤더 안 조작은 Tab에 서지 않습니다.
- 불러오는 중: 페이지 템플릿의 `loading` 본문은 `inert`입니다(axe aria-hidden-focus). `DataTable` 뼈대 줄은 `aria-hidden` + `inert`입니다(axe empty-table-header).
- 인쇄할 때 `[data-slot="page-actions"]`도 숨깁니다(헤더 액션 줄의 `data-print-hide`와 함께).
- 새 컴포넌트 `Conversation` · `ConversationMessage`: 질문 · 답 버블 목록(`role="log"` · 내 말은 끝 · 상대 말은 시작 · 보낸 이는 말 앞에 읽힘 · 만드는 중 `aria-busy`).
- `SideNav` 항목의 `description`(이름 아래 보조 글 · 설명으로 읽힘)과 `isDisabled`(흐림 · 이동 없음 · 포커스는 받음).
- `DataTable`의 `listBelow`: `400`(기본) · `640` · `800` — `narrow="list"`가 리스트로 바뀌는 부모 너비.
