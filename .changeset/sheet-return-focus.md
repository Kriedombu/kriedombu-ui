---
"kriedombu-ui": minor
---

`Drawer` · `BottomSheet`에 `returnFocus`를 더했습니다(`ConfirmDialog` · `FormDialog`와 같은 이름 · 타입). 닫힌 뒤 포커스는 연 요소 → `returnFocus` → 첫 메뉴 링크 → 본문 순서로 갑니다 — 목록 항목에서 연 드로어를 닫으며 그 항목을 삭제하면, 이제 첫 메뉴 링크가 아니라 앱이 정한 위치(예: 지금 탭)로 포커스가 돌아갑니다.
