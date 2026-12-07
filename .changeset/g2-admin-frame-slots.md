---
"kriedombu-ui": minor
---

어드민 셸 틀 `AdminFrame`이 사용자 메뉴 · 접힘 기억 · 지금 위치를 받습니다(결정 161 · 빈틈 G2).

- `user.items` — 사용자 메뉴 항목 묶음(형 `UserMenuGroup[]` — 웹 `SiteFrame account.items`와 같은 형). 항목은 링크(`href`)나 누름(`onPress(opener)` — 로그아웃) 둘 중 하나이고, 묶음 사이에 구분선을 그립니다. 항목 글은 모두 보통 글입니다(로그아웃도 위험 색이 아님). `items`가 있으면 사이드 내비게이션 아래 사람 줄이 메뉴 버튼이 됩니다 — 얼굴 + 이름 · 보조, 접근 이름 「사용자 메뉴: 이름 보조」, 메뉴는 위로 열립니다. 접힌 막대(56)에서는 얼굴만 보이고 올리면 이름 툴팁(기다림 0)이 뜹니다. `items`가 없으면 지금처럼 사람만 그립니다.
- `user.avatar` — 얼굴 그림 주소(없으면 머리글자). 형 `AdminFrameUser`를 내보냅니다.
- `defaultIsRail` · `isRail` · `onRailChange` — SideNav와 같은 이름의 접힘 셋. 패키지는 쿠키를 쓰지 않습니다 — 서버 레이아웃이 쿠키를 읽어 `defaultIsRail`로 넘기면 첫 그림부터 그 폭이고, 바뀌면 `onRailChange`에서 앱이 적습니다.
- `current` — 사이드 내비게이션의 지금 위치(href · `null`이면 없음). 안 주면 지금처럼 `NavLocation` 주소로 가장 구체적인 링크를 고릅니다.
- 앱이 `kui-allow no-page-skeleton`으로 손수 짜던 어드민 셸(Shell · SideNavRoot · SideNav · main + 사용자 메뉴 파일)은 `AdminFrame`의 데이터로 옮기면 됩니다. 깨지는 변경은 없습니다(새 속성은 모두 선택).
