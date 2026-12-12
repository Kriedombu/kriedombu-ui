---
"kriedombu-ui": minor
---

오류 화면을 더했습니다. `ErrorState`에 `focusTitle`(그려지면 제목에 포커스 — 그리다 실패해 누른 버튼이 사라져도 화면 낭독기가 제목을 읽음)을 더했습니다. 황금 페이지에 앱 뿌리의 오류 화면 셋(`not-found.tsx` · `error.tsx` · `global-error.tsx`)과 판 하나만 실패할 때 쓰는 판 경계(`panel-boundary.tsx` — Next `catchError` + `ErrorState block` · 안에 `Suspense`)를 실었습니다. `SideNav`(뿌리 밖 하위 컴포넌트)와 `DataTable`(`rowName` 없음)은 운영에서 더 이상 던지지 않고 개발 때만 알립니다.
