---
"kriedombu-ui": minor
---

웹 셸 틀 `SiteFrame`이 머리글 검색 · 주요 행동 · 계정 메뉴 · 머리글 위 띠 · 바닥글 여러 열 · 로고 줄을 받습니다(결정 161 · 빈틈 G1).

- 모두 데이터로 받고 틀이 그립니다(닫힌 꼴 — 요소 자리를 열지 않습니다). 헤더 자리 순서는 로고 → 메뉴 → 검색 → 아이콘 링크 → 모드 → 주요 행동 → 계정 → 드로어 버튼으로 고정입니다.
- `search` — `{ action, label, placeholder?, name? }`(형 `SiteFrameSearch`). 셸 너비 1024부터 헤더 안 검색 칸(256), 그 아래는 돋보기 버튼 → 위 드로어입니다. 자바스크립트 전에는 GET 폼, 붙은 뒤에는 앱 안 이동입니다. `action`은 질의 없는 경로로 줍니다.
- `action` — `{ label, href }`(형 `SiteFrameAction`) 채운 버튼 하나. 셸 너비 640부터 헤더에 보이고, 그 아래는 메뉴 드로어의 한 줄입니다.
- `account` — `{ name, description?, avatar?, items }`(형 `SiteFrameAccount`). 머리글자(그림이 있으면 얼굴) 32 + 이름 메뉴 버튼이고, 접근 이름은 「사용자 메뉴: 이름」입니다. `items`는 묶음 배열이고 묶음 사이에 구분선을 그립니다. 항목은 링크(`href`)나 누름(`onPress(opener)` — 로그아웃) 둘 중 하나입니다(형 `UserMenuItem` · `UserMenuGroup` — 어드민 셸 사용자 메뉴와 같은 꼴).
- `top` — `{ label, text, shortText?, action? }`(형 `SiteFrameTop` — `Banner variant="strip"` 데이터). 붙은 헤더 밖 위라 내리면 사라집니다. 높이는 `--kui-top-h`에 적힙니다.
- `footer.groups`(여러 열 — 열 제목 + 링크 · 형 `SiteFrameFooterGroup`) · `footer.logo`(헤더 로고를 글 줄 위에 한 번 더). 순서는 여러 열 → 로고 줄 → 글 줄 → 하단 메뉴입니다.
- `navWideFrom: 768 | 1024`(기본 1024) — 가로 메뉴가 보이기 시작하는 셸 너비. 그 아래는 메뉴 · 모드 · 계정이 드로어로 갑니다.
- 바뀌는 모양(넘기는 속성이 없어도): 모드 버튼은 `navWideFrom` 아래에서 헤더 아이콘 대신 드로어 줄로 갑니다. 셸은 짧은 페이지에서도 화면 높이(`--kui-screen-h` − `--kui-top-h`)를 채워 푸터가 화면 아래에 섭니다.
- 앱이 `kui-allow no-page-skeleton`으로 손수 그리던 헤더(검색 칸 · 계정 · 주요 행동 · 드로어 덧줄)와 푸터(로고 · 여러 줄)는 `SiteFrame`의 데이터로 옮기면 됩니다. 깨지는 변경은 없습니다(새 속성은 모두 선택).
