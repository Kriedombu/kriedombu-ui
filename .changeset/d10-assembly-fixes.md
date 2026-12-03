---
"kriedombu-ui": minor
---

조립 비교(D10 ⑥) 전에 찾은 패키지 결함 넷을 고칩니다.

- 문서 코드 토막: README · 한 페이지 설명의 예시가 앱 린트(eslint-config-next + `kuiLint`)를 그대로 통과합니다 — `postcss.config.mjs`(2절) · `eslint.config.mjs`(12절)는 이름을 붙여 내보내고(익명이면 `import/no-anonymous-default-export` 경고), 7절 예시는 틀 밖 뼈대(SideNavRoot · SideNav) 대신 `NavDrawer` · `NavDrawerRow`를 보입니다. 매니페스트 토막도 next 규칙까지 거칩니다.
- `NextNavLocation`: 질의(`useSearchParams`)를 제 Suspense 경계 안에서 읽습니다 — 황금 페이지 셸을 정적으로 미리 그리는 새 앱 레이아웃에 옮겨도 `next build`가 통과합니다(앱이 경계를 두지 않음). 질의 붙은 메뉴의 지금 표시는 붙은 뒤에 켜집니다. `BackForwardRefresh`도 제 경계를 둡니다. `useListQuery`는 훅이라 JSDoc에 경계를 적었습니다.
- `BackForwardRefresh` · `ScrollTop`: popstate를 듣는 순서와 상관없이 뒤로 · 앞으로를 알아챕니다. 부품이 경계 안에서 늦게 붙어 Next 라우터가 먼저 들으면 React가 그 사건 안에서 새 주소를 그려, 전에는 캐시에 없던 앞으로에도 refresh를 한 번 더 불렀고(서버 받기 두 번) `ScrollTop`은 표시가 남아 다음 링크 이동이 맨 위로 가지 않았습니다.
- `kui/no-runtime-date-format`: 런타임 ICU 날짜 · 시각 길을 닫은 목록으로 봅니다 — `Intl.DateTimeFormat` · `RelativeTimeFormat` · `DurationFormat` · `DisplayNames`(dateTimeField) · `toLocaleDateString` · `toLocaleTimeString` · Date · Temporal의 `toLocaleString`(날짜임이 보일 때만 — 숫자는 그대로) · `DateFormatter` · `useDateFormatter` · 글 없는 `DateSegment`. 앱 린트가 전에 놓치던 꼴을 새로 잡습니다(ESLint 판 규칙처럼 오류가 늘 수 있는 고침은 minor).
- 표면 겹침 허용 짝은 목록 하나(`NESTING_ALLOWED_PAIRS` — 지금 0)를 렌더 검사(`checkRender`) · 매니페스트 `allowedIn`이 함께 읽습니다. 판 안 빈 화면은 `EmptyState variant="line"`입니다.

API는 더하거나 고치기만 했습니다.
