---
"kriedombu-ui": minor
---

페이지 틀(템플릿 층)을 더합니다(D10 ④ — 원칙 1 「배치 셋」).

- 셸 틀 셋 `SiteFrame`(헤더 → 본문 → 푸터) · `AdminFrame`(사이드 내비게이션 → 상단바 → 본문) · `PlainFrame`(본문만). 앱 레이아웃에 하나를 둡니다. `main id="main"`은 틀이 그립니다.
- 페이지 틀 일곱 `ListPage`(+ `ListPageFilterToggle`) · `DetailPage` · `FormPage` · `OverviewPage` · `ListDetailPage` · `DocumentPage` · `FocusPage`. 영역 이름은 틀이 닫았고 폭은 열거형만(`PageWidth` page · wide · full · 옆칸 256 · 320 · half · 폼 `layout` two · one), 행동 자리(`primaryAction` · `secondaryActions`)는 자료만 받습니다(`LinkAction` · `PressAction` · `SubmitAction` · 보조 자리의 `PrintAction`) — 틀이 kui 버튼을 그립니다. 영역 순서가 곧 랜드마크 · Tab 순서입니다. 불러오는 중은 `loading`, 머리 아래 알림은 `notice`.
- 폭 토큰 넷 `--kui-focus-max` 400 · `--kui-phone-max` 480 · `--kui-column-max` 560 · `--kui-panel-w` 400(tokens.json에도).
- 조립 린트 `no-page-skeleton`(`kriedombu-ui/eslint` 규칙 아홉째) — 틀 밖에서 `main` · `Shell` · `StickyHeader` · `SideNav.Root`(`SideNavRoot`) · `Container` · `PageHead`를 그리면 쓸 틀 이름과 템플릿 선택 안내를 메시지로 알립니다. 앱이 이 부품으로 페이지 뼈대를 직접 그렸다면 린트가 빨강이 됩니다 — 틀로 옮기거나 그 자리에 「kui-allow no-page-skeleton: 이유」를 적습니다.
- 템플릿 선택 안내 — README 「템플릿 선택」 표와 데모 앱 `/guide` 5절(황금 페이지 링크).

부품 API는 더하기만 했습니다. 린트 규칙 하나가 늘어 기존 앱이 빨강이 될 수 있습니다(위 넷째 줄).
