# 빈틈 G 조사 — 레퍼런스 · 후보 · 권고

결정 160(2026-12-07 · 사용자 「모두 승인」)의 ③ 판정 자료다. 빈틈마다 잎이 손수 만든 것 → 레퍼런스 → 후보 2–3 → 권고 → 근거 없음 · 확인 못 함 순서로 적는다. 빈틈 목록의 원문은 `docs/D10-옮기기-빈틈.md`다.

- 묶음 1(셸): G1 `SiteFrame` · G2 `AdminFrame` · G14 아래 고정 막대 — 이 문서
- 묶음 2(페이지 틀 · 배치 G3–G7) — 이 문서 「묶음 2」 절(2026-12-07 · 사용자 「다음」) · 묶음 3(부품 세부 G8–G12)은 그 뒤에 잇는다. G13은 결정 155로 풀렸다
- 조사는 에이전트 셋이 읽기만 하며 했다(kriedombu-ui master 7be2713 · 웹 보일러플레이트 `d11-kui-0.4.0` 4b161d9 · 어드민 보일러플레이트 `d11-kui-0.4.0` 3cfaf8b). 브라우저로 재지 않은 것은 「추정」으로 적었다
- 묶음 2 판정 HTML: 비공개 아티팩트 「빈틈 G 묶음 2 판정」 https://claude.ai/artifact/AWPQ9t3J1yGLtUSwL7GRvx (2026-12-07 · 판정 항목 47 · 그림 224장). 그림은 견본 앱 판정 페이지 `/gap/g3` – `/gap/g7`(검토 모드만 · bfaad15 · 4856057 · 3d93319 · 0280e59 · db7d2f6)을 개발 서버에서 찍었다
- 묶음 2 조사는 에이전트 다섯이 빈틈 하나씩 읽기만 하며 했다(kriedombu-ui master ea2d2fb · 웹 보일러플레이트 master 3161ad3 · 어드민 보일러플레이트 master 811c1ef — 맥 사본이 낡아 그 커밋을 레포 밖에 풀어 읽음)
- 후보 그림과 판정은 판정 HTML(묶음마다 하나)에 있다. 판정 결과는 `docs/decisions.md`에 적는다
- 묶음 1 판정 HTML: 비공개 아티팩트 「빈틈 G 묶음 1 판정」 https://claude.ai/artifact/Wst3Vp4SmWyK6KJvLxSb5p (2026-12-07 · 판정 항목 13 · 그림 98장 — 라이트 · 다크 × 360 · 800 · 1280). 그림은 견본 앱 판정 페이지 `/gap/g1` · `/gap/g2` · `/gap/g14`(검토 모드만 · 77552a1)를 개발 서버에서 찍었다
- 구현 · 시험 · 그림 기준 승인 · 판 올림 · 잎 탈출 걷기는 판정 뒤에 한다

## 묶음 1 권고 한눈에

| 빈틈 | 권고 | 걷히는 잎 탈출 | 사람이 판정할 모양 |
| --- | --- | --- | --- |
| G1 `SiteFrame` | A 닫힌 꼴(검색 · 주요 행동 · 계정 · 바닥글 로고 · 묶음을 자료로 받고, 좁은 폭 옮김은 틀이 함) + 위 띠는 `Banner strip` 자료만 · 검토 막대는 틀 밖 | 웹 6 확실 · D-L3 모양 판정에 따라 8 | 좁은 폭 검색 꼴 · 행동이 보이기 시작하는 폭 · 계정 꼴 · 바닥글 로고 줄과 여러 열 · D-L3 꼴 · 위 띠 자리 |
| G2 `AdminFrame` | B 사용자 메뉴는 자료(`user.items`) · 접힘은 평평한 셋(`defaultIsRail` · `isRail` · `onRailChange`) · `current` 통과 | 어드민 4 → 0 | 로그아웃 위험 색 · 접힌 막대 풍선 · 항목 묶음(구분선) |
| G14 아래 고정 막대 | 가 시스템이 스스로 뺌 — 아래 막대가 높이를 쪽 변수에 적으면 `--kui-screen-h`가 줄고 문서 끝 여백 · scroll-padding을 `html` 한 곳에서(WCAG C43 · EUI) | 어드민 `globals.css` 덮어쓰기(탈출 수에는 안 셈) | 설계 판정 — 변수 이름 · 막대 둘이면 합인지 큰 것인지 · 띄움 포함 |

G1의 `account` 형과 G2의 `user` 형은 한 꼴로 맞춘다(웹 · 어드민 계정 자리를 한 판정으로).


---

---

## G1 — 셸 틀 `SiteFrame`에 없는 자리 (조사 · 2026-12-07)

- 원문(`docs/D10-옮기기-빈틈.md` 25줄): 「머리글 검색 · 계정 · 주요 행동 · 서랍 덧줄, 머리글 위 자리(검토 막대), 여러 줄 · 로고 바닥글」 — 웹 탈출 8(머리 3 · 바닥 3 · 프리셋 셸 2)
- 읽은 곳: kriedombu-ui `master` 7be2713(`components/templates/SiteFrame.tsx` · `types.ts` · `components/nav/TopNav.tsx` · `Footer.tsx` · `components/styles/templates.css` 223-246 · `nav.css` 577-594 · 941-953 · `components/card/Banner.tsx` · `components/layout/page-vars.ts` · `components/overlay/Menu.tsx` · `app/(kui)/parts/_usage/templates.ts` · `app/(sample)/_sample/web-shell.tsx` · `review-top.tsx` · `docs/권고-기록.md` D10 ④) · 웹 보일러플레이트 `d11-kui-0.4.0` 4b161d9(읽기만)
- 이 문서에서 쓰는 말: **닫힌 꼴** = 틀이 자료(글 · 주소 · 열거형)만 받고 그리기는 틀이 하는 것(지금 `tools` · `PageAction`과 같은 꼴). **열린 슬롯** = 틀이 `ReactNode`를 받아 그 자리에 그대로 두는 것(지금 `children` · `notice`와 같은 꼴)

### 1. 잎이 손수 만든 것

탈출 8줄은 `kui-allow no-page-skeleton`(grep으로 셈 — 문서의 8과 같음).

| # | 어디(웹 보일러플레이트) | 탈출 대상 | 잎이 그린 것(실제 마크업) | 왜 `SiteFrame`으로 안 되는가 |
| - | --- | --- | --- | --- |
| 1 | `components/site/site-header.tsx:24` (기본 프리셋 머리글) | `StickyHeader` | 글 로고(`--kui-s` · bold · 그림 없음) → `NavLinks wideFrom={768}` → 빈칸 → `HeaderSearch`(lg↑ 넓은 칸 w-64 · lg↓ 돋보기 단추 → 위 서랍 `Drawer placement="top"` 안 검색 폼) → `ThemeToggle` 아이콘(md↑) → 주요 행동 `ButtonLink`(계정 「○○ 님/로그인」 또는 CTA · sm↑) → `NavDrawer` 아래 묶음에 행동 `ButtonLink fullWidth` + `ThemeToggle variant="row"` | ① 머리글 검색 자리 없음 ② 주요 행동 · 계정 자리 없음(`tools`는 아이콘 링크 자료만) ③ 서랍 아래 덧줄 자리 없음(`NavDrawer`의 children을 틀이 열지 않음) ④ 모드 단추가 좁은 폭에서도 아이콘으로 남고 서랍 줄로 옮기지 않음 ⑤ `wideFrom`을 열지 않아 768 문턱을 못 고름(틀은 1024 고정) |
| 2 | `components/site/site-footer.tsx:11` (기본 바닥글) | `Container` | `div.mt-16` > `Container` > `Footer links` > `<p>© 해 회사</p>` | 자리만 보면 `footer.lines` · `links`로 된다. 머리글(1)이 틀로 안 돼 틀 전체(머리 · 본문 · 바닥 한 덩어리)를 못 쓰니 따라 나온 탈출. `mt-16`은 잎이 고른 간격 |
| 3 | `components/presets/d-l1/shell.tsx:64` (D-L1 머리글) | `StickyHeader` | 그림 로고(SVG 32 + 이름 `--kui-s` 600) → `NavLinks wideFrom={1024}`(`isEmphasis` 한 칸) → 빈칸 → `SearchForm`(lg↑ w-48 · xl w-64 · **좁으면 돋보기 없이 서랍 안으로**) → 모드 아이콘(lg↑) → 행동 `ButtonLink`(lg↑) → 서랍 아래: 검색 폼 + 행동 + 모드 줄 | 1의 ①②③④와 같음. 로고는 `brand.logo`로 되나 글 크기 · 굵기가 틀 값(14/20 · 600 — W2 판정 7)과 다름 |
| 4 | `components/presets/d-l1/shell.tsx:97` (D-L1 바닥글) | `Container` | `div.mt-24` > `Footer` > [로고(머리글과 같은 `BarLogo`) + `<p>© 해 회사 · 설명</p>`] + 하단 링크 | 바닥글 로고 자리 없음(`lines`는 글 줄만) · 로고와 글 줄을 한 덩어리로 묶는 자리 없음 |
| 5 | `components/presets/d-l3/shell.tsx:91` (D-L3 앱형 머리글) | `StickyHeader` | 글자 로고(첫 낱말 강조색 + 별 SVG + 나머지 · `--kui-t` extrabold) → **로고 바로 뒤** `SearchForm`(md↑ w-72 · lg w-44 · xl w-80) → 빈칸 → **메뉴가 오른쪽**(`NavLinks` 아이콘 + 글 · 1024) → 모드 아이콘(lg↑) → 동그란 계정(40 원 `bg-accent-soft` 사람 아이콘 + 이름 링크 · md↑) → 서랍 아래: 검색 + 계정 + 모드 줄 | 1의 ①②③④ + ⑥ 자리 순서가 다름(틀은 로고 → 메뉴 → 빈칸 → 도구로 고정) ⑦ 계정 모양(동그란 그림 + 이름)을 잎이 Tailwind로 그림 ⑧ 글자 로고(`name`을 쪼개 색을 다르게)는 `brand`(`logo` + 평글 `name`)로 못 그림 |
| 6 | `components/presets/d-l3/shell.tsx:119` (D-L3 바닥글) | `Container` | `div.mt-20` > `Footer` > [작은 글자 로고 + `<p>© 해 회사 · 설명</p>`] + 하단 링크 | 4와 같음 + ⑧ |
| 7 | `components/presets/preset-shell.tsx:57` (프리셋 셸) | `Shell` | `div[data-preset]` > `Shell` > `div.flex.min-h-svh.flex-col` > [`before`(검토 막대) → `NextNavLocation`(프리셋이 고른 머리글 변형) → `main#main` → 프리셋이 고른 바닥글 변형] + `BackToTop` | ⑨ 머리글 위 자리 없음 ⑩ 머리글 · 바닥글이 프리셋마다 다른 컴포넌트(1–6)라 틀 하나로 못 넣음 ⑪ 짧은 화면에서 바닥글을 맨 아래로 미는 최소 높이가 틀에 없음(확인: `.kui-shell` · `.kui-frame-main` · `.kui-site-*`에 최소 높이 없음 — `AdminFrame` · `FocusPage`만 `calc(var(--kui-screen-h) - var(--kui-top-h))`) |
| 8 | `components/presets/preset-shell.tsx:63` | `main` | 7과 같은 곳의 `<main id="main" tabIndex={-1}>` | 7과 같은 까닭(틀을 못 써 셸이 main을 그림) |

같은 꼴 훑기에서 함께 본 것:

- **문턱이 둘로 갈림**: 잎은 화면 폭 문턱(Tailwind `sm` · `md` · `lg` · `xl` — 뷰포트)으로 숨기고, 패키지는 `Shell` 칸 폭(컨테이너 질의 768 · 1024 — `nav.css` 577-594)으로 숨긴다. 좁은 칸(iframe · 옆칸)에서는 메뉴는 서랍인데 검색 · 행동은 넓은 꼴로 남는 어긋남이 날 수 있다(추정 — 재지 않음)
- **좁은 폭 검색 꼴이 잎끼리 다름**: 기본은 돋보기 → 위 서랍, D-L1 · D-L3은 메뉴 서랍 안 폼. 시스템이 하나로 정할 일
- **행동 한 자리**: 세 머리글 모두 `site.account ?? site.cta` — 계정과 CTA가 한 자리를 나눠 씀(둘 다 링크 · 메뉴 아님)
- **검토 막대**: 이 레포 견본(`app/(sample)/_sample/web-shell.tsx`)은 `{review}`를 `SiteFrame` **밖 앞 형제**로 두고, 막대가 제 높이를 `--kui-top-h`에 적는다(`review-top.tsx:9`). 잎 검토 막대(`components/review/review-bar-client.tsx` — `<section aria-label="검토 도구">`)는 `--kui-top-h`를 적지 않는다(grep 0). 곧 「머리글 위 자리」 홀로는 탈출 까닭이 아니고, 7 · 8은 ⑩ · ⑪이 함께 풀려야 걷힌다
- 패키지에 이미 있는 재료: 얇은 안내 띠 `Banner variant="strip"`(`role="note"` · 문서 흐름 안 · 고정 안 함 · `--kui-top-h`를 적음) · `SearchField`(`<form role="search">` · GET `action` · `keep`) · `Menu`(react-aria — 섹션 자료 · `header` 이름 줄) · `Avatar` · `Person` · `NavDrawer.Row` · `ThemeToggle variant="row"`

### 2. 레퍼런스

#### Carbon — UI shell header
- 출처: https://carbondesignsystem.com/components/UI-shell-header/usage/ · 코드 https://github.com/carbon-design-system/carbon/tree/main/packages/react/src/components/UIShell (`HeaderGlobalAction.tsx` 읽음)
- 자리: 햄버거(접히는 왼쪽 패널이 있을 때만) · header name · header links(선택) · sub-menu(누르면 열림 · 이름은 링크가 아님) · **header utilities**(검색 · 알림 · 프로필 같은 「universal, system-level functions」만) · switcher. 아이콘은 오른쪽 끝에 사이 없이, 예시 순서 Search → … → Help → Notifications → Account → Switcher
- 꼴: React는 조립형 — `Header` > `HeaderName` · `HeaderNavigation` · `HeaderGlobalBar` > `HeaderGlobalAction`(children = 아이콘 노드 · `aria-label` 필수 · `isActive`) · `HeaderPanel`(오른쪽 패널). 노드를 받는 열린 꼴
- 좁은 폭: 「header links and menus should collapse into a left-panel hamburger menu」 — 왼쪽 패널이 있으면 그 위에 얹음
- 접근성: 「Skip to main」 링크를 머리글 첫 초점 자리에(WCAG 2.4.1) · 누름 자리는 머리글 높이 전체. `HeaderGlobalAction`은 `aria-expanded`를 형에 두지 않음(넘기면 펼침) · 랜드마크는 문서에 적지 않음
- 머리글 위 띠: UI shell 문서에 없음(근거 없음)

#### Shopify Polaris — Frame · TopBar
- 출처(Polaris React 문서는 https://shopify.dev/docs/api/polaris 로 넘어감 — 소스로 읽음): https://github.com/Shopify/polaris/blob/main/polaris-react/src/components/TopBar/TopBar.tsx · `TopBar/components/UserMenu/UserMenu.tsx` · `Frame/Frame.tsx`
- `TopBar` 속성: `userMenu` · `secondaryMenu` · `searchField` · `searchResults` · `contextControl` · `logoSuffix` — 모두 `ReactNode`(열린 슬롯)지만 「static member」(`TopBar.UserMenu` · `TopBar.SearchField` · `TopBar.Menu`)를 넣으라고 적어 **자리마다 들어갈 부품이 정해져 있음**
- `TopBar.UserMenu`는 **자료**: `name` · `detail` · `initials` · `avatar` · `actions: {items: IconableAction[]}[]`(섹션 묶음) · `message` · `open` · `onToggle` — 활성 단추만 `customActivator` 노드
- `Frame`: `logo`(자료 — TopBar · Navigation이 함께 씀) · `topBar` · `navigation`(노드) · `globalRibbon`(**아래에 고정되는 띠** — 위 띠 자리는 없음) · `skipToContentTarget`. 건너뛰기 링크를 틀이 그림 · 본문은 `<main id="AppFrameMain">`
- 좁은 폭: `showNavigationToggle` → 메뉴 단추(`aria-label`) → 내비가 `role="dialog"` `aria-modal` · 초점 가둠 · Esc · 뒤판 누름으로 닫힘

#### GOV.UK Frontend — header · service navigation · phase banner · footer
- header: https://design-system.service.gov.uk/components/header/ — 「should only show the GOV.UK logo and any GOV.UK-wide links and tools」 · 서비스 이름과 메뉴는 머리글에서 뺌(Service navigation으로)
- service navigation: https://design-system.service.gov.uk/components/service-navigation/ — 서비스 이름(`<section aria-label="Service information">`) + `<nav aria-label="Menu">`(지금 위치 `aria-current`) · **열린 슬롯** `slots.start` · `slots.end`(`align: "inline"`이면 메뉴 옆) · `slots.navigationStart` · `slots.navigationEnd` — end에 둘 것은 「language navigation, or authentication and account links」. 스스로 경고: 「You must provide your own styles and JavaScript for the custom HTML code within a slot」 · 「There's a risk that slot contents may look or work differently in a future release」. 좁은 폭은 「Menu」 단추(`aria-controls` · JS가 돌 때만 보임)
- phase banner: https://design-system.service.gov.uk/components/phase-banner/ — **머리글 안, service navigation 바로 뒤**(Nunjucks `headerEnd` 블록) · 「Phase banners are shown across all pages of a service, so users should understand it as a service-level message」 · 꼴은 `p` > 태그(Alpha/Beta) + 글 · 2025-04 「sticky」 안내를 걷음(붙이지 않음)
- footer: https://design-system.service.gov.uk/components/footer/ — **자료(닫힌 꼴)**: `navigation[]`(`title` · `width` `"two-thirds"|"one-third"` · `columns` · `items[{href, text}]`) · `meta{items[], html}` · 저작권 · 라이선스 · 문장(crest) 로고. 메타 링크 글은 표준(Privacy · Accessibility · Cookies · Terms and conditions) · 도움 링크는 쪽마다 같은 자리(WCAG 2.2 **3.2.6 Consistent Help**) · 메타 목록에 숨은 제목 「Support links」 · 열마다 제목(`govuk-heading-m`). v6.0.0에서 감싸개가 `footer` → `div`(랜드마크는 페이지 틀 몫)

#### Atlassian — navigation-system
- 출처: https://atlassian.design/components/navigation-system/layout/examples · https://atlassian.design/components/navigation-system/top-nav-items/examples
- 자리 순서 고정: `Root` > **`Banner`**(「will always display at the top of the screen」 — 머리글 위 자리) → `TopNav`(`TopNavStart` · `TopNavMiddle` · `TopNavEnd`) → `SideNav` → `Main` → `ChatPanel`. 자리 안은 노드(열린 슬롯)지만 **자리마다 들어갈 부품이 정해짐**: Start = `SideNavToggleButton` · `AppSwitcher` · `AppLogo`/`CustomLogo`/`CustomTitle` · Middle = `Search`(첫 자식) → `CreateButton`(주요 행동) · End = `Notifications` · `Help` · `Settings` · `Profile` · `EndItem`
- 좁은 폭(**칸 폭** 기준 — 우리 `Shell` 컨테이너 질의와 같은 생각): 「At container widths below 480px, it [Search] displays as an icon button」 · CreateButton은 768 아래 아이콘 단추 · 「At container widths below 768px, the other end items move into the More menu」 · 로고 이름은 1024 아래 숨김
- 접근성: 「`Root` automatically provides skip-link navigation as the first tab stop」 · 자리마다 건너뛰기 링크를 스스로 등록

#### Primer
- Primer React `PageLayout`(Header · Content · Pane · Footer 영역 — `SiteFrame` 머리말의 근거)은 영역만 주고 머리글 안 자리를 정하지 않음
- Primer Brand `SubdomainNavBar`: https://primer.style/brand/components/SubdomainNavBar — 조립형 자식이 정해짐: `SubdomainNavBar.Link` · **`.Search`**(`onSubmit` · `onChange` · `searchResults` — 검색은 대화 창으로 열림 · 결과는 polite live 영역) · **`.PrimaryAction`** · **`.SecondaryAction`**. 루트 `title` · `titleHref` · `logoHref` · `fixed` · `fullWidth` · `skipToContentTargetId`. 좁은 폭 메뉴는 열리면 「hide the rest of the document from screen readers」(`inert`) · 단축키를 쓰면 「Always provide another visible way to open search」 · 「Render SubdomainNavBar before other focusable page content」(건너뛰기 링크가 첫 자리)

#### Material 3 — top app bar (보조 출처)
- 공식 https://m3.material.io/components/top-app-bar/guidelines 은 본문을 못 읽음(스크립트 페이지). 보조: https://material.io/components/app-bars-top · Jetpack Compose `AppBarRow` https://developer.android.com/reference/kotlin/androidx/compose/material3/AppBarRow.composable
- 앞 = 내비 아이콘 · 가운데 = 제목 · 뒤 = 행동 아이콘. 폭이 줄면 「actions are consolidated into the overflow menu」 · Compose 주석 「3 items max in compact, and 5 items max elsewhere」(AppBarRow 몫)

#### 동작 · 접근성 공통(WAI-ARIA APG · WCAG 2.2)
- 사이트 메뉴는 menu 역할이 아님 — APG disclosure navigation https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/examples/disclosure-navigation/ : 단추 `aria-expanded` · `aria-controls` · Esc로 닫고 단추로 초점 · 링크는 `aria-current="page"` · 「does not use the WAI-ARIA menu role」
- 계정 메뉴(항목이 동작이면) — APG menu button https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/ : `aria-haspopup` · `aria-expanded` · Enter/Space/↓로 열고 첫 항목에 초점 · Esc로 닫고 단추로. 항목이 링크 하나면 그냥 링크
- 서랍(좁은 폭 메뉴 · 검색) — APG dialog(modal) https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/ : 초점 가둠 · Esc · 연 단추로 초점(패키지 `Drawer`가 이미 함)
- 랜드마크: 머리글 = banner 하나 · 메뉴 nav(이름) · 검색 `role="search"` · 바닥글 = contentinfo(main · article · aside · nav · section 밖) — https://www.w3.org/WAI/ARIA/apg/practices/landmark-regions/
- WCAG 2.2: 2.4.1 Bypass Blocks(건너뛰기 링크 또는 랜드마크) · **2.4.11 Focus Not Obscured (Minimum)**(붙은 머리글이 초점을 가리지 않게 — 위 띠를 붙은 머리글 안에 넣으면 붙은 높이가 커짐) · 3.2.3 Consistent Navigation · 3.2.6 Consistent Help · 1.4.10 Reflow(320) · 2.5.8 Target Size (Minimum)(24×24) — https://www.w3.org/TR/WCAG22/

#### 정리 — 레퍼런스끼리 같은 것
1. 머리글 자리 순서는 **시스템이 고정**한다(Carbon · Atlassian · Primer Brand · Material 모두). 잎이 순서를 바꾸는 꼴은 없음
2. 검색 · 주요 행동 · 계정은 **이름 붙은 자리**다(Polaris `searchField` · `userMenu` / Atlassian `Search` · `CreateButton` · `Profile` / Primer `.Search` · `.PrimaryAction` / Carbon utilities)
3. 계정은 **자료**로 받는 쪽이 많다(Polaris UserMenu — 이름 · 머리글자 · 그림 · 동작 섹션)
4. 좁은 폭에서 **틀이 스스로 옮긴다**(Carbon 햄버거 · Atlassian More 메뉴 · 검색 아이콘 · Material overflow) — 앱이 서랍 안을 다시 그리지 않음
5. 머리글 위 띠: Atlassian `Banner`(위 고정 자리) · GOV.UK phase banner(머리글 안 끝 · 붙이지 않음). Polaris는 아래(`globalRibbon`). Carbon은 없음
6. 바닥글은 **자료**(GOV.UK `navigation` 열 · `meta` · 저작권 · 로고)
7. 노드를 받는 열린 슬롯(GOV.UK `slots.*`)은 레퍼런스 스스로 「모양 · 동작은 네 몫 · 다음 판에서 깨질 수 있음」이라 적음

### 3. 후보

공통으로 넣는 것(셋 모두): 셸 최소 높이 `calc(var(--kui-screen-h) - var(--kui-top-h))`(⑪ — `AdminFrame` · `FocusPage`와 같은 식) · `navWideFrom?: 768 | 1024`(⑤ — `NavLinks` · `NavDrawer`가 이미 받는 열거형).

| | A. 닫힌 꼴(자료) | B. 열린 슬롯(노드) | C. 닫힌 꼴 + 머리글 꼴 열거형 |
| --- | --- | --- | --- |
| API | `header.search?: { action; label; placeholder?; name? }` · `header.action?: { label; href }`(`LinkAction` — primary 하나) · `header.account?: { name; href?; initial?; avatar?; menu?: MenuSection[] }`(menu가 있으면 메뉴 단추, 없으면 링크 — G2 `AdminFrame` 사용자 메뉴와 같은 형) · 서랍 아래 묶음은 **틀이 만든다**(좁은 폭에서 숨긴 행동 · 계정 · 모드 줄 · `drawer.extra` 없음) · `top?: { text; shortText?; action?; label }`(= `Banner variant="strip"` 자료) · `footer: { lines; links?; logo?: true(=brand 다시 씀); groups?: { title; links }[] }` | `header.end?: ReactNode` · `drawer.extra?: ReactNode` · `top?: ReactNode` · `footer.body?: ReactNode`(GOV.UK `slots.*` · Polaris `topBar` 꼴) | A 전부 + `header.layout?: "nav-start" \| "nav-end"`(D-L3 메뉴 오른쪽) · `header.account.display?: "button" \| "avatar"`(D-L3 동그란 계정) · `brand.wordmark?`(D-L3 글자 로고) — 프리셋 변형을 시스템 열거형으로 |
| 좁은 폭 | 틀이 정함: 메뉴 · 행동 · 계정 · 모드는 `navWideFrom` 아래 서랍 줄로, 검색은 아이콘 단추 → 위 서랍(Atlassian · Primer · Carbon 꼴) — 문턱은 `Shell` 칸 폭 하나 | 잎이 정함(지금처럼 뷰포트 문턱 · 서랍 안도 잎이 다시 그림) | A와 같음 |
| 원칙 1(시스템이 정함) | 맞음 — 잎은 글 · 주소 · 켬/끔만 | **어긋남** — 잎이 행동 · 계정 · 바닥글 모양을 그림 | 맞음(열거형 값마다 사용자 판정) · 단 「화면이 고르는 것은 색 · 밀도 · 배치 셋뿐」에 머리글 꼴 선택이 하나 늘어남 |
| 원칙 2(레퍼런스) | Polaris UserMenu · GOV.UK footer · Atlassian 자리 고정 · Primer `.Search` `.PrimaryAction` | GOV.UK `slots.*`(레퍼런스 스스로 경고) | D-L3 꼴(메뉴 오른쪽 · 동그란 계정)은 Dribbble 시안 근거 — 디자인 시스템 레퍼런스에서는 찾지 못함(근거 없음) |
| 검사 | 린트 · 렌더 검사 · 그림 비교가 안을 앎 · 형 시험(`@ts-expect-error`)으로 잘못된 조합을 막음 · 지금 `tools` · `PageAction`(D10 ④ 「행동 자리는 자료」)과 한 꼴 | 슬롯 안은 린트 밖(손 표면 · 임의 폭이 다시 들어옴) · `no-page-skeleton`이 걷혀도 같은 탈출이 다른 규칙으로 옮겨 갈 수 있음 | A와 같음 + 열거형 값마다 그림 기준 조각이 늘어남 |
| 걷히는 웹 탈출 | **6 확실**(기본 1 · 2 · D-L1 3 · 4 · 프리셋 셸 7 · 8) + D-L3 5 · 6은 D-L3 모양(메뉴 왼쪽으로 · 계정 꼴 · 글자 로고)을 시스템 꼴로 바꾸는 판정이 나면 **8** | **8**(모양 그대로) | **8**(D-L3 꼴을 열거형으로 받을 때) |
| 바뀌는 모양 | 로고 글이 틀 값(14/20 · 600)으로 · 좁은 폭 검색이 하나로 · 바닥글 위 여백 `mt-16/20/24`이 틀 값으로 · 행동이 보이기 시작하는 폭이 `navWideFrom`으로 | 없음 | A와 같음(D-L3 빼고) |
| G2와 묶임 | `account` 형을 `AdminFrame` 사용자 메뉴(G2 「내 계정 · 로그아웃」)와 함께 씀 | 따로 | A와 같음 |

`top` 자리의 두 갈래(A · C 안):
- (가) 닫힌 꼴 — `Banner variant="strip"` 자료만. 사이트 공지 · 체험 안내(GOV.UK phase banner · Atlassian Banner와 같은 몫). 검토 막대는 **화면 디자인이 아닌 개발 도구**라 이 레포 견본처럼 `SiteFrame` 밖 앞 형제로 두고 제 높이를 `--kui-top-h`에 적는다(`app/(sample)/_sample/web-shell.tsx` · `review-top.tsx` 꼴) — 탈출 없음(`no-page-skeleton`이 짚는 이름을 쓰지 않음)
- (나) 열린 꼴 — `top?: ReactNode`(`PageHeadSlots.notice`와 같은 선례). 검토 막대도 들어가나 안의 모양을 시스템이 모름

### 4. 권고

**A(닫힌 꼴) + `top` (가)** 를 권고한다.

까닭:
1. 원칙 1 — 잎이 고르는 것이 글 · 주소 · 켬/끔뿐이다. B는 지금 탈출을 「합법 슬롯」으로 바꿀 뿐 잎이 모양을 그리는 일은 그대로다
2. 원칙 2 — 레퍼런스 일곱 가운데 머리글 자리 순서 · 좁은 폭 옮김을 앱에 맡기는 곳이 없고, 열린 슬롯을 주는 GOV.UK도 「네 몫 · 깨질 수 있음」이라 적는다. 계정은 Polaris UserMenu처럼 자료, 바닥글은 GOV.UK footer처럼 자료가 선례다
3. 이 패키지 선례와 한 꼴 — `tools`(아이콘 링크 자료) · D10 ④ 판정 「행동 자리는 요소가 아니라 자료」 · `NavLinks wideFrom` 열거형 · `Banner strip` · `Menu` 섹션 자료 · `Person`
4. 좁은 폭 문턱이 `Shell` 칸 폭 하나로 모인다(Atlassian 「container widths」와 같음) — 지금 잎의 뷰포트 문턱 어긋남이 없어진다
5. 서랍 덧줄을 틀이 만들면 같은 행동을 두 번 적는 일(머리글 + 서랍 `fullWidth`)이 사라진다 — 세 잎 모두 서랍 안이 「머리글에서 숨긴 것」과 정확히 같았다
6. `account` 형을 G2와 함께 정하면 웹 · 어드민 계정 자리가 한 판정으로 끝난다

사람이 판정할 것(모양 — 원칙 3 · 하나씩):
- 좁은 폭 검색 꼴 — 아이콘 단추 → 위 서랍(기본 프리셋 · Atlassian · Primer · Carbon) / 메뉴 서랍 안(D-L1 · D-L3)
- 주요 행동이 머리글에 보이기 시작하는 폭 — `navWideFrom`과 같게 / 더 좁은 폭부터(기본 프리셋은 640부터 보임) / Atlassian처럼 좁으면 아이콘만(아이콘이 필요)
- 계정 꼴 — 글 링크 · 단추 · 동그란 머리글자(D-L3) 가운데 시스템 하나(Polaris는 머리글자 + 이름)
- 바닥글 로고 줄 · `groups`(여러 열) 모양
- D-L3 메뉴 오른쪽 · 글자 로고를 시스템 꼴로 바꿀지(바꾸면 탈출 8 모두 걷힘 · 남기면 C의 열거형이 필요 — 그때는 D-L3 5 · 6 두 줄만 C로)
- `top` 띠 자리 — 붙은 머리글 밖 위(권고 · 2.4.11 · GOV.UK가 sticky 안내를 걷음) / 머리글 안 끝(GOV.UK phase banner 자리)

### 5. 근거 없음 · 확인 못 함

- **근거 없음**: 짧은 화면에서 바닥글을 맨 아래로 미는 셸 최소 높이 — 레퍼런스 문서에서 찾지 못함. 이 패키지 안 선례(`AdminFrame` · `FocusPage`)뿐
- **근거 없음**: D-L3의 「메뉴 오른쪽」 · 「동그란 계정 + 이름」 · 글자 로고 — 디자인 시스템 레퍼런스에서 같은 꼴을 찾지 못함(잎 주석의 근거는 Dribbble 시안)
- **확인 못 함**: 원문 「여러 줄 · 로고 바닥글」의 「여러 줄」이 글 줄 여럿(`footer.lines` — 이미 있음)인지, 여러 열 링크 묶음(GOV.UK `navigation` 열)인지. 잎 주석은 「로고 · 여러 줄 덩어리」라 앞의 뜻에 가깝다(추정). 후보 A는 둘 다 담음(`logo` + `lines` · `groups`)
- **확인 못 함**: 원칙 1의 「배치 셋」에 머리글 자리 순서가 드는지
- **확인 못 함**: Material 3 공식 지침 본문(스크립트 페이지라 못 읽음 — 보조 출처만) · Carbon React UI shell 코드 문서(storybook — `HeaderGlobalAction.tsx` 소스만 읽음) · Polaris React 문서(새 주소로 넘어감 — GitHub 소스로 읽음 · 그 레포가 유지되는지 확인 못 함) · GOV.UK footer의 저작권 · 라이선스 옵션 이름
- **확인 못 함**: 탈출 수는 파일 grep으로 셈(8 — 문서와 같음). 잎에서 `kriedombu-ui check` 탈출 장부를 돌려 보지 않음
- **추정**: 잎의 뷰포트 문턱 ↔ 패키지 칸 문턱 어긋남이 실제 화면에서 깨지는지는 재지 않음
- 원문 밖이지만 걸린 것: 레퍼런스 다섯(Carbon · Polaris · Atlassian · Primer Brand · GOV.UK 페이지 틀)이 모두 건너뛰기 링크를 틀이 그린다. 이 패키지는 없다(`docs/권고-기록.md` D10 ④ 「건너뛰기 링크 — 해당 없음 · 새 모양 사람 판정 필요」). G1 범위 밖이라 후보에 넣지 않고 적기만 함

---

## 빈틈 G2 — 셸 틀 `AdminFrame`에 없는 자리(조사)

- 조사일: 2026-12-07 · 읽기만(어떤 레포도 고치지 않음 · git은 show · log · ls-tree만)
- 원문(`docs/D10-옮기기-빈틈.md:26`): 「사용자 메뉴(내 계정 · 로그아웃) · 접힘 기억(`defaultIsRail` · `onRailChange`) · 지금 위치(`current`)」 — 어드민 탈출 4(셸)
- 읽은 것
  - 패키지: `components/templates/AdminFrame.tsx` · `types.ts` · `index.ts` · `components/nav/SideNav.tsx`(1–130 · 440–627) · `components/nav/current.ts` · `components/overlay/Menu.tsx`(형) · `components/styles/nav.css:829-852`(`.kui-side-foot`) · `components/styles/templates.css:249-293` · `app/(kui)/parts/_usage/templates.ts`(admin-frame) · `app/(sample)/_sample/admin-shell.tsx` · `docs/규칙.md:375-381` · `docs/명세/60-이동-글.md:177-196` · `docs/부품-기록.md:100` · `docs/유즈케이스.md:1712`
  - 잎(어드민 보일러플레이트 `origin/d11-kui-0.4.0` 3cfaf8b): `components/shell/shell.tsx` · `components/shell/user-menu.tsx` · `lib/nav.ts` · `lib/admin.ts` · `app/(admin)/layout.tsx` · `docs/decisions.md` D43 · `docs/platform-notes.md:258-267` · 앱 경로 목록(`git ls-tree`)

### 잎이 손수 만든 것

탈출 넷은 모두 같은 까닭 한 줄(`kui-allow no-page-skeleton: AdminFrame에 사용자 메뉴 · 접힘 기억 · current 자리가 없음(패키지 빈틈 — 결정 D43)`)이고, 뼈대 네 자리를 틀 밖에서 짰기 때문에 붙었다. 셋 중 **하나라도** 틀에 없으면 틀 전체를 못 쓰므로 탈출 넷은 한 덩어리다(자리 하나를 더해도 넷이 그대로 남음).

| 탈출 | 줄(shell.tsx) | 마크업 | 
| --- | --- | --- |
| 1 | 98 → 99 | `<Shell>` |
| 2 | 100 → 101–114 | `<SideNavRoot items current defaultIsRail onRailChange logo brand footer={<UserMenu/>}>` |
| 3 | 117 → 115–119 | `div.flex.min-h-(--kui-screen-h).bg-(--page)` › `div.sticky.top-0.h-(--kui-screen-h)` › `<SideNav />` (= 패키지 `.kui-admin-frame` · `.kui-admin-side`와 같은 값) |
| 4 | 122 → 120–130 | `div.flex-1.flex-col` › `<TopBar/>`(손수 짠 header — 패키지 `TopBar`와 같은 SideNav.Trigger · RailToggle · Breadcrumb bar · ThemeMenu · `usePageVar("--kui-header-h")`) › `<main id="main" tabIndex={-1}>` + `<ScrollTop/>` |

자리마다 — 무엇 · 왜 `AdminFrame`으로 안 되는지:

| 자리 | 잎이 한 것 | `AdminFrame`(v0.4.1)이 하는 것 | 안 되는 까닭 |
| --- | --- | --- | --- |
| **사용자 메뉴** | `user-menu.tsx` — 패키지 `Menu`(label 「사용자 메뉴」 · `placement="top start"`) + 여는 단추 `Button variant="ghost" fullWidth aria-label="사용자 메뉴: 이름 이메일"`(보이는 글을 품음 — WCAG 2.5.3) 안에 `Person size="sm"`. 항목은 `lib/admin.ts USER_MENU` — 「내 계정」(href `/me`) · 「로그아웃」(href 없음 · `tone: "danger"`). `onAction("logout")` → `DELETE /api/session` 뒤 `window.location.assign("/login")`(쪽 전체를 새로 불러 남은 상태를 버림 · 실패해도 로그인 쪽으로) | `user?: { name; description? }` → 옆 막대 아래 자리에 `Person`만 그림(눌리지 않음) | 틀의 `footer`가 닫혀 있어 메뉴를 넣을 길이 없음 → 옮기면 **로그아웃이 화면에서 사라짐**(D43 「옮기면 로그아웃이 사라짐」) |
| **접힘 기억** | 레이아웃(서버)이 `(await cookies()).get("adminnav")?.value === "rail"`로 읽어 `initialRail`로 넘김 → `defaultIsRail={initialRail}`. 바꿀 때 `onRailChange` → `document.cookie = "adminnav=rail\|open; path=/; max-age=31536000; samesite=lax"`(한 해). 서버가 처음부터 그 폭으로 그려 깜박임 없음 | `SideNavRoot`에 `defaultIsRail` · `isRail` · `onRailChange`를 넘기지 않음 → 늘 펼침(256)으로 시작 · 바뀐 것을 앱이 알 수 없음 | 틀이 받지 않음. 부품 명세는 「앱이 쿠키에 적어 첫 그림부터 맞춘다」(`명세/60:186` · 부품-기록 81 「쿠키 저장은 앱」)인데 틀이 그 길을 막음 |
| **지금 위치(`current`)** | `lib/nav.ts currentHref(pathname)` — 역할로 숨긴 것까지 모든 링크 중 가장 구체적인 하나 · `exact: true` 링크(`/items/new`)는 정확히 같을 때만 | `current`를 넘기지 않음 → `useCurrent`가 `NavLocation`(앱이 `NextNavLocation`으로 감쌈)에서 고름: 보이는 링크 중 경로가 가장 긴 접두 일치(「/」는 정확히 같을 때만 · 쿼리 붙은 링크 지원) | 명시로 넘길 자리가 없음. 다만 **지금 앱 경로 10개(`/` · `/items` · `/items/new` · `/items/[id]` · `/admins` · `/admins/new` · `/admins/[id]` · `/audit` · `/forbidden` · `/me`)에서는 패키지 자동 고르기와 잎 셈의 결과가 같다**(내 손 셈 — 시험으로 재지 않음). `exact`가 차이를 내는 것은 `/items/new/…` 아래 경로뿐인데 그런 경로가 없음. 숨긴 링크 주소로 들어오면 잎은 메뉴에 없는 href를 돌려주고 패키지는 null — 둘 다 칠해지는 줄 0 |
| (참고) 상단바 지금 위치 | `TopBar`에서 `crumbsFor(usePathname(), useCrumbLast())` | `crumbs` 속성 + `Breadcrumb placement="bar"`가 `SetCrumb`을 스스로 반영(`Breadcrumb.tsx:99`) | 빈틈 아님 — 잎이 `crumbsFor(pathname)`만 넘기면 됨 |
| (참고) `ScrollTop` · `BackToTop` · 검토 막대 | main 안 `ScrollTop` · 셸 밖 `BackToTop` · `ReviewBar` | `children`이 main 안 · 틀 밖은 앱 몫(견본 `admin-shell.tsx`도 children으로 `ScrollTop`) | 빈틈 아님 |

부수 관찰
- 패키지 `copy.userMenu`(「사용자 메뉴」 · `copy/ko.ts:577`)는 있는데 부품 안에서 쓰는 곳이 0 — 사용자 메뉴 부품을 만들 때 쓰려던 글로 보임(추정).
- 부품 명세 81은 이미 「아래 자리(사용자 메뉴 — 앱)」 · 원본 `어드민 components/shell/user-menu.tsx:25-74`를 근거로 적었고, `규칙.md:381`은 「계정 메뉴는 아이콘을 누르면 펼치는 `Menu`(마이페이지 첫 줄 · 화면 모드 · 로그아웃) — 항목과 순서는 앱(판정 모음 1-B.4 · 1-B.11)」. 즉 **모양 · 동작은 이미 정해져 있고 틀만 그 자리를 열지 않은 것**이다.
- `유즈케이스.md:1712` UC-62-12: 「로그아웃 항목이 실패 — 메뉴는 닫힌 채, 실패는 앱이 토스트로 알림(부품이 알리지 않음)」.

### 레퍼런스

#### IBM Carbon — UI Shell
- 링크: [UI shell header usage](https://carbondesignsystem.com/components/UI-shell-header/usage/) · [UI shell left panel usage](https://carbondesignsystem.com/components/UI-shell-left-panel/usage/) · [React `SideNav.tsx` 원본](https://raw.githubusercontent.com/carbon-design-system/carbon/main/packages/react/src/components/UIShell/SideNav.tsx)
- 사용자 자리: 머리글 오른쪽 유틸리티는 「universal, system-level functions such as profile, search, notifications」에 쓰고, 계정 아이콘은 오른쪽에서 둘째(전환기 switcher가 맨 오른쪽). 로그아웃 자리는 문서에 없음(계정 아이콘 안으로 추정).
- 접힘: `SideNav`는 `expanded`(주면 제어) · `defaultExpanded`(비제어 첫 값) · `onToggle` · `isRail` · `isPersistent`(lg 위에서 늘 보임). **저장은 없음** — 원본에 localStorage 등 없음, 다시 마운트되면 처음 값.
- 지금 위치: left panel 사용법 쪽에는 적혀 있지 않음(확인 못 함 — 코드의 `isActive`/`aria-current` 확인 안 함).

#### Atlassian — navigation-system
- 링크: [Layout code(props)](https://atlassian.design/components/navigation-system/layout/code) · [layout examples.mdx(7.2.1)](https://cdn.jsdelivr.net/npm/@atlaskit/navigation-system@7.2.1/constellation/layout/examples.mdx)
- 접힘: `Root`의 `defaultSideNavCollapsed` — 「Whether the side nav should be collapsed by default on desktop screens」. 저장은 앱: 「you should continuously update your persisted state using the `onCollapse` and `onExpand` callbacks」. SSR에서는 막대와 접기 단추의 첫 값이 수화 전에 같아야 한다(그래서 `SideNav` · `SideNavToggleButton`의 `defaultCollapsed`를 걷고 **뿌리 하나**로 옮김 — 우리 `SideNavRoot`가 한 상태를 나누는 것과 같은 꼴). 저장 수단(쿠키 · localStorage)은 정하지 않음. 폭은 `defaultWidth` + `onResizeEnd`로 같은 꼴.
- 사용자 자리: `TopNavEnd`(오른쪽 끝) — 프로필 항목은 이 문서에 없음(확인 못 함).
- 자리 순서: `Root`가 감싸고 영역은 모두 `Root`의 바로 아래 자식(지금 `AdminFrame` 주석의 근거와 같음).

#### Shopify Polaris — Frame · TopBar.UserMenu · Navigation
- 링크: [TopBar README(9.14.0)](https://unpkg.com/@shopify/polaris@9.14.0/src/components/TopBar/README.md) · [Navigation README(9.14.0)](https://unpkg.com/@shopify/polaris@9.14.0/src/components/Navigation/README.md) · [TopBar 옮기기 안내](https://shopify.dev/docs/apps/build/app-home/migrate-from-polaris-react/top-bar)
- 사용자 메뉴는 **자료로 받는다**: `TopBar.UserMenu` — `name` · `detail` · `initials` · `avatar` · `actions: { items: IconableAction[] }[]`(묶음 배열 → 판 안 ActionList) · `open` · `onToggle` · `message`. 로그아웃용 따로 된 속성은 없고 `actions`의 한 항목(예시가 문서에 없어 추정).
- 지금 위치: `Navigation location="/"`(앱이 지금 주소를 넘김) + 항목마다 `url` · `selected`(명시) · `exactMatch`(「respond to an exactly matching location」) · `matchPaths` · `excludePaths`. 자동 계산 규칙 자체는 문서에 없음.
- 지금 Polaris 웹 컴포넌트에서는 앱이 Shopify 어드민 안에 들어가 상단바 · 계정 메뉴를 어드민이 가짐(옮기기 안내) — 독립 어드민에는 React 판 꼴이 참고가 됨.

#### shadcn/ui — Sidebar(업계 사례 · 쿠키로 서버가 아는 꼴)
- 링크: [Sidebar 문서](https://ui.shadcn.com/docs/components/sidebar) · [`sidebar.tsx` 원본](https://raw.githubusercontent.com/shadcn-ui/ui/main/apps/v4/registry/new-york-v4/ui/sidebar.tsx)
- `SidebarProvider` `defaultOpen` · `open` · `onOpenChange` + **부품이 쿠키를 스스로 씀**: `SIDEBAR_COOKIE_NAME = "sidebar_state"` · `max-age = 60*60*24*7`(7일) · `document.cookie = \`${name}=${open}; path=/; max-age=…\``. 앱 레이아웃이 그 쿠키를 서버에서 읽어 `defaultOpen`으로 넘기는 꼴(문서 쪽 예시는 이번에 읽은 판에서 확인 못 함 — 원본의 쓰기만 확인).
- 지금 위치: `SidebarMenuButton isActive`(앱이 명시 → `data-active`) — 자동 아님.
- 사용자 메뉴: `SidebarFooter` 안에 사용자 단추(문서 예시는 단추만, 드롭다운은 머리 예시에서 `DropdownMenu` 트리거로 `SidebarMenuButton`).

#### Ant Design Pro — ProLayout(검색 요약으로만 · 원문 확인 못 함)
- 링크: [pro-layout API 미러(검색 결과)](https://jsdocs.io/package/@ant-design/pro-layout) · [ProComponents Layout](https://procomponents.ant.design/en-US/components/layout)
- 검색 요약: `collapsed` · `onCollapse(collapsed)` · `location: { pathname? }`(메뉴 선택의 지금 위치를 앱이 넘김) · `avatarProps: { src, title, render(props, dom) }`(아바타를 드롭다운으로 감싸 로그아웃) · `actionsRender`. 공식 쪽은 이번에 410 · 301로 열지 못함 → **확인 못 함**.

#### Primer — NavList
- 링크: [NavList](https://primer.style/product/components/nav-list/)
- 「Set `aria-current` to `"page"` to indicate that the item represents the current page」 — 앱이 항목마다 명시. 라우터 연결 안내는 없음.

#### 표준 — 지금 위치 · 메뉴 단추
- `aria-current` — [MDN](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-current) · [WAI-ARIA 1.2 §aria-current](https://www.w3.org/TR/wai-aria-1.2/#aria-current): 「indicates that this element represents the current item within a container or set of related elements」 · `page` = 「the current page within a set of pages」 · 「Only mark one element in a set of elements as current」(MDN). 우리 SideNav는 이미 링크에 `aria-current="page"` 하나 · 접힌 묶음 단추에 `"true"`(명세 60:192).
- 메뉴 단추 — [APG Menu Button](https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/) · [APG Menu and Menubar](https://www.w3.org/WAI/ARIA/apg/patterns/menubar/): 여는 요소 `button` + `aria-haspopup="menu"` · `aria-expanded` · (선택) `aria-controls`; Enter/Space는 열고 첫 항목, ↓(선택) 첫 항목, ↑(선택) 끝 항목; 항목은 `menuitem` 등; Esc는 「Close the menu … and return focus to the element or context」. APG 예시에 **링크로 된 항목(Navigation Menu Button)** 과 **동작 항목(Action Menu Button)** 이 둘 다 있어, 「내 계정」(링크) + 「로그아웃」(동작)을 한 메뉴에 두는 것이 이 꼴 안. 우리 `Menu`(react-aria)가 이 꼴을 이미 구현.
- 접근 이름 — WCAG 2.2 SC 2.5.3 Label in Name: 잎은 `aria-label="사용자 메뉴: 이름 이메일"`로 보이는 글을 품게 함(틀로 옮겨도 유지할 것).
- 서버가 쿠키를 읽는 법 — [Next.js `cookies`](https://nextjs.org/docs/app/api-reference/functions/cookies): 서버 컴포넌트(레이아웃)에서 **읽기만** 됨(「Setting cookies is not supported during Server Component rendering」 — 쓰기는 Server Function · Route Handler 또는 브라우저 `document.cookie`). 레이아웃에서 읽으면 그 경로는 동적 그리기(어드민 레이아웃은 이미 `getMe`로 동적).

#### 정리 — 레퍼런스가 겹치는 곳
| 물음 | 레퍼런스 | 겹치는 답 |
| --- | --- | --- |
| 접힘 API 꼴 | Carbon `defaultExpanded/expanded/onToggle` · Atlassian `defaultSideNavCollapsed` + `onCollapse/onExpand` · shadcn `defaultOpen/open/onOpenChange` · ProLayout `collapsed/onCollapse` | **평평한 셋(비제어 첫 값 · 제어 값 · 바뀜 콜백)** — 객체로 묶은 곳 없음. 뿌리 하나가 가짐(Atlassian) |
| 접힘 저장 | Carbon 없음 · Atlassian 앱 몫(콜백으로) · shadcn 부품이 쿠키 씀(7일) | 다수는 **앱 몫**, 업계 하나(shadcn)는 부품이 쿠키. 서버가 첫 그림을 맞추려면 쿠키(localStorage는 서버가 못 읽음 → 첫 그림 뒤 바뀜 — 또는 ThemeScript 같은 앞선 스크립트가 필요) |
| 사용자 메뉴 | Polaris `UserMenu { name, detail, avatar, actions[] }` · ProLayout `avatarProps` · Carbon 머리 유틸리티 · shadcn 앱 조립 | 이름 · 설명 · 그림 + **항목 자료 배열**(Polaris) 또는 감싸는 render(ProLayout) |
| 지금 위치 | Polaris `location` + 항목 `exactMatch/matchPaths/excludePaths` · ProLayout `location.pathname` · Primer · shadcn 항목마다 명시 | 앱이 **지금 주소를 넘기고** 부품이 고름(Polaris · ProLayout) + 예외 규칙(`exactMatch`) |

### 후보

공통: 셋 모두 `AdminFrame`이 `SideNavRoot`에 이미 있는 속성을 이어 주는 것이라 SideNav 부품 자체는 안 바뀜(후보 B의 `exact`만 예외). 탈출 수는 셋 다 열려야 0 — 하나라도 빠지면 4 그대로.

| | A. 얇은 통과 + 노드 슬롯 | B. 자료형 사용자 메뉴 + 평평한 접힘 셋 + `current` (권고) | C. B + 패키지가 쿠키를 가짐 |
| --- | --- | --- | --- |
| 사용자 메뉴 | `account?: ReactNode`(→ `SideNavRoot footer`) — 앱이 `Menu` · `Button` · `Person`을 조립해 넣음 | `user?: { name; description?; avatar?; label?: string(접근 이름 덧말); items?: readonly UserMenuItem[] }` — `items`가 있으면 틀이 `Menu`(label `copy.userMenu` · `placement="top start"`) + 여는 단추(`Button ghost fullWidth` + `Person sm` · 접근 이름 「사용자 메뉴: 이름 설명」)를 그림, 없으면 지금처럼 `Person`만. `UserMenuItem = { id?; label; href } \| { id?; label; onPress; tone?: "danger" }`(types.ts의 `LinkAction` · `PressAction`과 같은 판별 유니언 꼴) | B와 같음 |
| 접힘 기억 | `defaultIsRail` · `isRail` · `onRailChange` 통과 | 같음(이름은 SideNav와 같게 — 레퍼런스 넷 모두 평평한 셋) | `rail?: { cookie: string }` → 틀이 `document.cookie`를 씀 + `kriedombu-ui/next`에 서버 읽기 도우미(예: `railFrom(await cookies(), name)`) — 앱은 이름만 정함 |
| 지금 위치 | `current?: string \| null` 통과 | `current?: string \| null` 통과(안 주면 지금처럼 `NavLocation` 자동) + (선택) `SideNavLink.exact?: boolean`(Polaris `exactMatch`) | B와 같음 |
| 원칙 1(시스템이 정하고 화면이 따름) | **어긋남** — 틀의 다른 자리는 모두 자료(`types.ts` 머리 「행동 자리는 단추 자료만」 · SiteFrame `tools`도 자료)인데 여기만 노드라 앱이 아무 요소나 넣을 수 있음(사람 자리 모양이 잎마다 갈림) | **맞음** — 모양 · 동작(Menu 꼴 · 접힌 막대에서 얼굴만 · 접근 이름)은 틀이, 항목과 순서만 앱(`규칙.md:381`과 같음) | 맞음 + 저장 꼴까지 시스템이 정함 |
| 근거 | 노드 슬롯: Atlassian `TopNavEnd` · shadcn 조립 | 자료: Polaris `UserMenu.actions` · 평평한 셋: Carbon · Atlassian · shadcn · ProLayout · `current`: Polaris · ProLayout `location` · 메뉴 꼴: APG Menu Button | 부품이 쿠키를 씀: shadcn 하나뿐(Carbon 없음 · Atlassian은 앱 몫). 이름 · 수명(잎 1년 · shadcn 7일) · SameSite는 **근거 없음** |
| 걷히는 어드민 탈출 | 4 → 0 | 4 → 0 | 4 → 0 |
| 잎이 할 일 | `UserMenu` 파일 유지 · 쿠키 읽기/쓰기 유지 | `UserMenu` 파일 지움(항목 자료 + `onPress: signOut`) · 쿠키 읽기(레이아웃)/쓰기(`onRailChange`) 유지 · `currentHref`는 넘기거나 지움(지금 경로에서 결과 같음) | 쿠키 쓰기 지움 · 읽기는 도우미 |
| 장점 | 가장 작음 · 어떤 사용자 메뉴도 넣음 | 원칙 1 · 기존 `user` 속성을 넓히는 꼴이라 깨지는 변경 없음(`items` 선택) · 패키지 `copy.userMenu` 쓰는 곳이 생김 · 접근 이름 · 실패 처리(UC-62-12: 닫힌 뒤 앱이 토스트)가 틀에 고정 | 잎마다 쿠키 코드가 사라짐 |
| 단점 | 원칙 1 · 「요소는 받지 않음」 틀 관례와 어긋남 · 접근 이름 · 접힘 표시(얼굴만)를 앱이 매번 맞춰야 함 | 항목이 닫힌 자료라 체크 · 라디오 항목(화면 모드)은 못 넣음 — 화면 모드는 상단바 `ThemeMenu`가 이미 가져 문제 안 됨(추정) · 묶음(구분선)이 필요하면 `items`를 묶음 배열로 넓혀야 함(Polaris 꼴) | 패키지가 쿠키 이름 · 수명 · 저장 정책을 정하는데 근거가 하나(shadcn)뿐 · 명세 81 「쿠키 저장은 앱」을 뒤집음 · 다른 앱 틀(Next 아닌 곳)에 서버 도우미가 안 맞음 |

### 권고

**B** — 사용자 메뉴는 자료(`user.items`), 접힘은 SideNav와 같은 이름의 평평한 셋(`defaultIsRail` · `isRail` · `onRailChange`), 지금 위치는 `current` 통과(기본은 지금처럼 자동).

까닭
1. 원칙 1 · 틀 관례: 틀은 「영역 이름 · 폭 · 행동은 닫힌 열거형과 자료로만」(`types.ts:1`) 받는다. A의 노드 슬롯은 이 관례를 깨는 유일한 자리가 된다. B는 모양 · 동작을 틀이 갖고 항목 · 순서만 앱에 남겨 `규칙.md:381`(「항목과 순서는 앱」) · 명세 81(「아래 자리(사용자 메뉴)」)과 그대로 맞는다.
2. 레퍼런스: 사용자 메뉴를 자료 배열로 받는 것은 Polaris `TopBar.UserMenu`(`name` · `detail` · `avatar` · `actions[]`)와 같은 꼴이고, 동작은 APG Menu Button(링크 항목 + 동작 항목)을 우리 `Menu`가 이미 따른다. 접힘은 Carbon · Atlassian · shadcn · ProLayout 넷 모두 평평한 셋이라 `rail={{ default, onChange }}` 같은 객체는 근거가 없다 — 이미 있는 `SideNavRoot` 이름을 그대로 쓰면 새 이름도 0.
3. 저장은 앱(B) — Carbon(저장 없음) · Atlassian(「continuously update your persisted state using the onCollapse and onExpand callbacks」)이 앱 몫이고, 우리 명세 81도 「쿠키 저장은 앱」. 부품이 쿠키를 쓰는 근거는 shadcn 하나뿐이고 이름 · 수명 값은 근거 없음 → C는 고르지 않는다. 대신 쓰는 법(`_usage/templates.ts` admin-frame)에 **서버에서 쿠키를 읽어 `defaultIsRail`로 · `onRailChange`에서 `document.cookie`로**(Next `cookies()`는 서버 컴포넌트에서 읽기만 — 공식 문서) 토막을 싣는 것으로 첫 그림 깜박임을 막는 길을 보인다.
4. `current`: 지금 어드민 경로에서는 자동 결과가 잎 셈과 같아(위 표) 기능 빈틈은 아니지만, 틀이 `SideNavRoot`의 공개 속성을 가리는 것은 막을 까닭이 없고 Polaris · ProLayout도 앱이 위치를 넘기는 길을 둔다. `exact`(Polaris `exactMatch`)는 지금 차이를 내는 경로가 없어 **이번 빈틈에 꼭 필요하지 않음** — 넣을지는 판정 몫.
5. 탈출 4 → 0, 깨지는 변경 0(`user`의 `items` · 접힘 셋 · `current` 모두 선택 속성). 잎의 `user-menu.tsx`는 자료 한 줄로 바뀌고, 로그아웃 실패 처리(쪽 새로 불러오기)는 `onPress` 안에 앱이 그대로 둔다(UC-62-12 「부품이 알리지 않음」).

B를 고를 때 사람이 판정할 것(모양 — 원칙 3 「부품의 모양은 사용자가 하나씩 판정」)
- 로그아웃 항목의 `tone: "danger"`(잎이 고른 것 — 근거 없음. Polaris 예시에서 로그아웃은 보통 항목 꼴로 보이나 문서 예시가 없어 확인 못 함)
- 접힌 막대(56)에서 여는 단추에 다른 항목처럼 기다림 0 풍선을 붙일지(지금 잎은 풍선 없음 · 접근 이름은 aria-label로 있음)
- 항목 묶음(구분선) — 「내 계정」 / 「로그아웃」을 나눌지(Polaris는 묶음 배열)
- 사용자 자리 위치는 이미 판정됨(옆 막대 아래 — 어드민 13 · W2 판정 11). Carbon · Polaris · Atlassian은 머리글 오른쪽에 두지만 바꾸자는 것이 아님

### 근거 없음 · 확인 못 함

- **근거 없음**: 접힘 쿠키 이름 · 수명 · SameSite 값(잎 1년 · shadcn 7일 — 표준 근거 없음) · 로그아웃 항목의 위험 색 · `rail` 객체 꼴(레퍼런스에 없음).
- **확인 못 함**
  - Ant Design Pro ProLayout 공식 문서(procomponents · pro.ant.design 410 · 301) — 검색 요약만.
  - Carbon React의 `SideNavLink isActive` · `HeaderGlobalAction` · `HeaderPanel` 속성 원본, Carbon 문서의 로그아웃 자리.
  - Atlassian navigation-system의 사용자 프로필 자리(`TopNavEnd` 안 항목 부품).
  - shadcn 문서의 「서버에서 쿠키 읽어 `defaultOpen`」 예시(원본 코드의 쓰기만 봄).
  - WAI-ARIA 1.2 원문의 aria-current 절(페이지가 길어 MDN으로 대신 인용).
  - 「지금 어드민 경로 10개에서 자동 결과 = 잎 셈」은 손 셈 — 시험으로 재지 않음.
  - 접힌 막대에서 `Menu` 판 자리(`top start`)가 56 폭 막대 옆으로 잘 뜨는지 · 좁은 폭 서랍(Drawer) 안에서 `Menu`가 겹쳐 뜨는지 — 잎에서는 같은 조합이 돌고 있으나 패키지 시험으로 재지 않음.

---

## G14 — 아래 고정 막대가 「쓸 수 있는 화면 높이」를 줄이는 공식 자리

- 프로젝트: `/Users/clarko/Documents/외주/kriedombu-ui` (master 7be2713 · v0.4.1) — 읽기만 함
- 잎: `/Users/clarko/Documents/외주/fullstack-boilerplate-admin-web` `origin/d11-kui-0.4.0` — 읽기만 함
- 원문(`docs/D10-옮기기-빈틈.md` 38줄): 「쓸 수 있는 화면 높이를 줄이는 공식 자리(`--kui-float-h`는 틀 최소 높이를 바꾸지 않음) — 패키지 StickyBar 짧은 쪽 헛 스크롤은 확인 필요(추정)」 · 잎에서: 「어드민 globals.css에서 `--kui-screen-h`에서 막대 높이를 뺌」
- 이 글의 모든 판단은 **코드를 읽고 한 것**이다. 브라우저로 재지 않았다 — 「추정」 표시가 붙은 것은 그대로 추정이다.

용어: **헛 스크롤**은 내용이 화면보다 짧은데도 문서가 몇십 px 스크롤되는 것(빈 공간만 올라옴)을 말한다.

---

### 1. 지금 꼴과 문제

#### 1-1. 변수 셋이 하는 일

| 변수 | 정의 · 적는 곳 | 읽는 곳 |
| --- | --- | --- |
| `--kui-screen-h` | `components/styles/tokens.css` 42 · 46 — `100vh`, dvh를 알면 `100dvh`. **아무도 바꾸지 않는 고정값** | 틀 최소 높이 · 높이: `templates.css` 73(`.kui-focus-grid` min) · 152(`.kui-list-detail-grid` 800부터 height) · 190(`.kui-doc-frame[data-width=full]` 768부터 height) · 252(`.kui-admin-frame` min) · 260(`.kui-admin-side` height) · `notice.css` 444(`.kui-error[data-variant=page]` min) |
| `--kui-top-h` | 기본 0 · `usePageVar("--kui-top-h")`가 **합**으로 적음 — 지금 적는 이는 `Banner`(55 위 띠) 하나(`components/card/Banner.tsx` 54) | 위 틀 최소 높이에서 모두 뺌 — **위쪽에는 「쓸 수 있는 높이를 줄이는 공식 자리」가 이미 있다** |
| `--kui-float-h` | 기본 0 · `StickyBar`가 `<html>`(sticky면 스크롤 틀)에 직접 적음(`StickyBar.tsx` 132 — 막대 offsetHeight + 계산된 `bottom`, 곧 띄움 `--_gap` + 글쇠판 올림 `--_lift`). `usePageVar("--kui-float-h")`(큰 값)로도 적을 수 있음 | `base.css` 5-8 `html { scroll-padding-bottom: max(float-h, btt-reach) + 12px }` · `notice.css` 15 토스트 자리. **틀 높이 식에는 하나도 없다** |

곧 아래쪽은 「초점 · 앵커 · 토스트가 가리지 않게」(WCAG 2.4.11)만 있고, 「틀이 차지할 높이를 줄인다」는 자리가 없다. 위쪽(`--kui-top-h`)과 짝이 맞지 않는다.

#### 1-2. 헛 스크롤이 생기는 기제(일반)

고정(`position: fixed`) 아래 막대는 흐름에서 빠지므로, 마지막 내용이 막대 뒤에 숨지 않게 하려면 **문서 끝에 막대 높이 h만큼 자리를 더해야** 한다(어드민은 `body { padding-bottom: 40px }`, 패키지 StickyBar는 자리 div `sticky-bar-space`). 그런데 틀이 `min-height: 100dvh`(화면 높이 전체)를 잡고 그 **바깥**에 h가 더해지면:

```
문서 높이 = max(틀 최소 높이, 내용) + h
짧은 쪽:  = 100dvh + h  → 화면보다 h만큼 길다 → h px 헛 스크롤
```

막대 자리를 두 번 센 것이다(틀이 이미 화면 끝까지 채웠는데 그 뒤에 막대 자리를 또 붙임). 어드민 잎에서 실제로 난 것: 검토 막대(앱 것 · `components/review/review-bar-client.tsx` — `fixed bottom-0 h-10`)가 있는 로그인 `PlainFrame > FocusPage` — `.kui-focus-grid` min = 화면 + body 아래 여백 40 → 40px 헛 스크롤(어드민 `docs/decisions.md` 238줄 울림 10 · 캡처 대조에서 360 폭 800 → 840).

어드민이 한 것(`app/globals.css` 9-31): `:root:has([data-review-bar]) { --review-h: 40px; --kui-screen-h: calc(100dvh - var(--review-h)) }` + `body { padding-bottom: var(--review-h) }`. 화면 높이 **한 곳**에서 빼니 FocusPage · 셸 · 오류 쪽 · 목록-상세 · 문서 틀 · 옆 막대가 모두 따라온다. 패키지 규칙 「앱은 읽기만 합니다」(`docs/규칙.md` 578 — `--kui-screen-h`도 목록에 있음)와 어긋나는 덮어쓰기지만 `kui-allow` 탈출로는 세지 않는다(CSS 변수라 조립 린트가 보지 않음 — 「G14 탈출 아님」).

헛 스크롤 검사(어드민 `scripts/check-layout.mjs`, 커밋 a71e38a → 26727d2): 「내용 끝 + 막대 > 화면」은 틀 아래 여백의 정상 스크롤을 잡았고, 「min-height가 정하는 모든 요소」는 긴 쪽 단추 · 칸까지 잡아서, 마지막 판은 `--kui-screen-h`를 쪽 안에서 잠깐 100px 늘려 **최소 높이가 따라 변하는 요소(화면 높이에 묶인 것)**만 골라 「위치 + 최소 높이 + 막대 > 화면」이면 실패로 본다. 이 검사가 원인 꼴을 정확히 짚는다 — **화면 높이에 묶인 최소 높이 + 그 밖에서 더한 막대 자리**.

#### 1-3. 패키지 StickyBar에서도 생기는가(코드 근거 · 추정)

StickyBar `position="fixed"`(기본)는 막대 **바로 앞 형제**로 자리 div(`data-slot="sticky-bar-space"`, `height = offsetHeight`)를 그린다(`StickyBar.tsx` 263-269). 그래서 결과는 **앱이 StickyBar를 어디에 두느냐**로 갈린다.

| 놓인 자리 | 결과(추정) | 까닭 |
| --- | --- | --- |
| `AdminFrame`의 `main` 안(일반 목록 · 상세 · 폼) | 헛 스크롤 없음 | 자리 div가 `.kui-admin-frame`(min = 화면 − 위 띠) **안**이라 최소 높이에 포함됨 |
| `PlainFrame > FocusPage` 옆(틀 밖 형제) · 오류 쪽 옆 | **h px 헛 스크롤** | `.kui-focus-grid` · `.kui-error[page]` min = 화면 높이, 자리 div는 그 밖 → 1-2의 식 그대로 |
| `FocusPage` 칸 안 | 없음 | 자리 div가 최소 높이 칸 안 |
| `ListDetailPage`(부모 800부터) · `DocumentPage full`(768부터) 아래 | **h px 헛 스크롤 + 칸 아래 h가 막대에 가림** | 이 둘은 min이 아니라 **고정 `height`**(화면 − 위 띠 − 머리글) — 자리 div가 붙으면 문서가 h 길어지고, 칸마다 따로 스크롤하는 목록 · 패널의 아래 끝은 문서를 h 내려야 막대 위로 나옴(두 겹 스크롤) |
| `SiteFrame`(웹 셸) 어디든 | 없음 | 웹 셸 `.kui-shell`에는 최소 높이가 없다(`nav.css` 3-6) — 대신 짧은 쪽에서 바닥글이 화면 중간에 뜸(이 빈틈과 별개) |
| `position="sticky"` | 없음 | 막대가 흐름 안 · 자리 div를 그리지 않음 |

곁에서 본 것(모두 추정 · 재지 않음):

1. **어드민 옆 막대 바닥 가림** — `.kui-admin-side`는 `height: var(--kui-screen-h)`로 위에 붙고 z-index가 없다. StickyBar 막대 꼴(`data-look="bar"`)은 `inset-inline: 0` · z 30이라 화면 전체 폭으로 옆 막대 아래 h를 덮는다 → 옆 막대 바닥의 사람 자리(`.kui-side-foot`)가 가린다. 옆 막대는 문서가 아니라 제 칸 스크롤이라 `html`의 scroll-padding이 닿지 않음 → WCAG 2.4.11 위험. 어드민이 `--kui-screen-h`에서 뺀 까닭 중 「사이드바」가 이것(`review-bar-client.tsx` 7줄 주석).
2. **저장 막대 꼴의 자리 부족** — `data-look="save"`는 바닥에서 `--_gap`(8 + safe-area) 떠 있는데 자리 div는 `offsetHeight`만 → 문서 끝의 마지막 내용 아래 gap px가 막대에 걸림(`--kui-float-h`에는 gap이 들어가 scroll-padding은 맞음).
3. **적는 길이 둘** — StickyBar는 `usePageVar` 장부를 거치지 않고 `html.style`에 직접 쓰고, 걷을 때 `removeProperty`로 지운다. 같은 쪽에서 `usePageVar("--kui-float-h")`를 쓰는 다른 막대가 있으면 서로 덮거나 지운다(「큰 값」 규칙 · 둘이면 경고가 StickyBar에는 걸리지 않음).
4. **아래 막대 둘 겹침** — 어드민 검토 모드에서 StickyBar(저장 막대)를 쓰면 검토 막대(bottom 0 · z 30)와 저장 막대(bottom gap · z 30)가 같은 자리에 겹친다. 지금 어드민은 StickyBar를 쓰지 않는다(`git grep StickyBar` 0) — 확인 필요.

---

### 2. 레퍼런스

| 출처 | 막대와 화면 높이 · 문서 끝 여백을 어떻게 다루나 |
| --- | --- |
| [WCAG 2.2 이해 문서 SC 2.4.11 Focus Not Obscured (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html) | 아래 고정 막대(sticky footer)를 가림의 대표 출처로 듦. 초점 요소가 **완전히** 가리면 실패(일부 가림은 허용). 통과 길: 모달로 만들거나 scroll padding으로 막대가 다른 내용과 겹치지 않게 |
| [WCAG 기법 C43 — Using CSS scroll-padding to un-obscure content](https://www.w3.org/WAI/WCAG22/Techniques/css/C43) | 예시가 `html { padding-bottom: var(--height-dialog); scroll-padding-bottom: calc(var(--height-dialog) + var(--breathing-room)) }` — **문서 끝 여백과 스크롤 여백을 한 요소(`html`)에 같은 높이 변수로 함께** 건다. 좁은 화면에서는 막대를 `position: relative`로 풀기(→ [C34](https://www.w3.org/WAI/WCAG22/Techniques/css/C34)) |
| [WCAG 실패 F110 — sticky footer or header completely hiding focused elements](https://www.w3.org/WAI/WCAG22/Techniques/failures/F110) | 시험 절차: Tab · Shift+Tab으로 모든 칸을 돌며 초점이 완전히 가리는지 본다. 「Any "sticky" content that moves with the viewport can potentially obscure other elements」 |
| [Elastic EUI — EuiBottomBar](https://eui.elastic.co/docs/components/containers/bottom-bar/) | `position` fixed · sticky · static. fixed일 때 `affordForDisplacement`(기본 true) — **`<body>`에 막대 높이만큼 padding-bottom을 부품이 스스로** 걸고, 다른 고정 요소가 쓰도록 CSS 변수 `--euiBottomBarOffset`을 적고(크기 바뀌면 갱신 · 닫히면 지움). 앱이 계산하지 않는다 |
| [Jetpack Compose Material 3 — Scaffold](https://developer.android.com/develop/ui/compose/components/scaffold) | 틀이 `topBar` · `bottomBar` 자리를 갖고, 내용에 `PaddingValues`(innerPadding)를 넘겨 막대 높이만큼 안쪽을 줄인다 — **틀이 막대 자리를 알고 내용 높이를 줄이는** 꼴 |
| [Material — App bars: bottom](https://material.io/components/app-bars-bottom) · [Android HideBottomViewOnScrollBehavior](https://developer.android.com/reference/com/google/android/material/behavior/HideBottomViewOnScrollBehavior) | 내리면 숨는 동작은 선택. 화면 읽기 프로그램(Touch Exploration)이 켜지면 숨기기를 끄고 「Ensure that the content is not obscured … by adding padding to the content」 — 막대 높이만큼 내용에 여백. (M3 웹 문서는 이번에 본문을 읽지 못함 — 「확인 못 함」) |
| [Carbon v10 — Create flows(커뮤니티 패턴)](https://v10.carbondesignsystem.com/community/patterns/create-flows) | 넓은 tearsheet: 「The button footer is sticky and has a dividing line on top. The form content appears from underneath the sticky footer.」 전체 쪽 흐름은 「bottom sticky footer」(64 → 80px 단추). 막대는 **틀 안의 아래 칸**(틀 높이 안에서 내용 칸만 스크롤) — 문서 끝 여백 규칙은 따로 적혀 있지 않음 |
| [Shopify Polaris — Page actions(지원 끝)](https://polaris-react.shopify.com/components/deprecated/page-actions) · [Contextual save bar(지원 끝)](https://polaris-react.shopify.com/components/deprecated/contextual-save-bar) · [App Home 옮기기 안내](https://shopify.dev/docs/apps/build/app-home/migrate-from-polaris-react/page-actions) | 쪽 아래 행동(Save · Delete)은 **흐름 안**(고정 아님) 단추 묶음. 저장 막대는 `Frame` 안에서만(「must be wrapped in the frame component」) — 셸이 자리를 쥠. 지금은 App Bridge 저장 막대로 옮김 |
| [GOV.UK 기술 블로그 — sticky elements: functionality and accessibility testing (2018)](https://technology.blog.gov.uk/2018/05/21/sticky-elements-functionality-and-accessibility-testing/) | 붙는 머리를 **넣지 않기로** 함 — Shift+Tab에서 초점이 가림 · 기기마다 불안정 · 확대 때 잘림. 「A safer use would be a sticky element positioned over an empty part of the page, or to have the content scroll in a way that it is never overlapped by the sticky element.」 댓글: 확대 때 높이가 작으면 세로 미디어 질의로 풀기(작성자 동의) |
| [web.dev — The large, small, and dynamic viewport units](https://web.dev/blog/viewport-units) | `svh` = 브라우저 UI가 펼쳐진 작은 화면 · `lvh` = 접힌 큰 화면 · `dvh` = 그때그때(둘 사이 · 갱신은 늦춰짐). 화면 글쇠판은 기본으로 이 단위에 들지 않음 |
| [MDN — env()](https://developer.mozilla.org/en-US/docs/Web/CSS/env) | 아래 붙은 막대 예시 `padding: 1em 1em calc(1em + env(safe-area-inset-bottom))` — 패키지 `.kui-sticky`가 이미 같은 꼴 |
| [Atlassian — navigation-system layout](https://atlassian.design/components/navigation-system/layout) | 아래 고정 막대 부품은 없음. 옆 막대 바닥(SideNavFooter)을 제 칸 안 아래에 둠 — 「근거 없음」(아래 막대에 대해) |

요약: 레퍼런스는 두 갈래다. ① **부품 · 문서 쪽이 높이를 스스로 안다**(C43 html padding + scroll-padding · EUI body padding + 변수) ② **틀이 막대 자리를 쥔다**(Compose Scaffold · Polaris Frame · Carbon 틀 안 아래 칸). 「앱이 변수를 고쳐 버틴다」는 레퍼런스는 찾지 못했다.

---

### 3. 후보

| | 가. 시스템이 스스로 뺌(C43 · EUI 꼴) | 나. 셸 틀의 `bottomBar` 자리(Scaffold · Frame 꼴) | 다. 변수만 공식화(지금 어드민 꼴을 문서로) |
| --- | --- | --- | --- |
| 무엇 | 아래 고정 막대가 「쉬는 높이」(막대 높이 + 띄움, 글쇠판 올림 뺌)를 쪽 변수에 적으면 — ① `--kui-screen-h`가 그만큼 줄고(`calc(100dvh - 그 변수)`) ② 문서 끝 여백은 `html { padding-bottom: 그 변수 }` 한 곳에서(C43 예시 그대로) ③ StickyBar 자리 div는 걷음. 앱의 막대는 이미 공개된 `usePageVar`로 같은 변수에 적기만 함 | `AdminFrame` · `SiteFrame` · `PlainFrame`이 `bottomBar` 자리를 받아 틀 안 아래 칸(sticky)으로 그림. 틀 높이 = 화면, 막대는 그 안이라 두 번 셀 일이 없음 | README에 「아래 고정 막대를 앱이 그리면 `--kui-screen-h`에서 그 높이를 빼고 body에 여백」을 공식 방법으로 적음 |
| 패키지 StickyBar 헛 스크롤 | 풀림 — 어디에 두든 문서 = max(화면 − h, 내용) + h | 막대를 틀 자리로 옮긴 쪽만 풀림. `position="fixed"`를 틀 밖에서 쓰면 그대로 | 안 풀림(패키지 막대는 앱이 뺄 높이를 모름 — 앱이 또 손 계산) |
| 어드민 옆 막대 바닥 가림 | 풀림(옆 막대 높이도 `--kui-screen-h`) | 풀림(막대가 본문 칸 안 · 옆 막대 밖) — 단, 막대 폭이 본문 칸으로 줄어 꼴이 바뀜 | 앱이 뺄 때만 |
| 어드민 globals.css 우회 | **걷힘** — 검토 막대에 `usePageVar(이름, ref)` 한 줄 · `:has()` 두 블록 · `--review-h` · body 여백 지움 | 걷힘 — 검토 막대를 `AdminFrame bottomBar`로 넘김. 단 로그인(`PlainFrame`)도 자리가 있어야 하고, 검토 막대는 지금 틀 밖 루트 레이아웃에 있어 옮겨야 함(확인 필요) | 남음(공식이 되었을 뿐 — 규칙 578 「앱은 읽기만」과 충돌) |
| 원칙 1 「시스템이 정하고 화면이 따른다」 | 맞음 — 막대는 「나 여기 있다」만 적고, 틀 높이 · 문서 끝 · 초점 여백은 패키지가 셈 | 맞음 — 틀이 정함 | 어긋남 — 화면(앱)이 시스템 변수를 셈 |
| 바꿀 곳(추정) | `tokens.css` 2줄 · `base.css` 1줄 · `StickyBar.tsx` 자리 div 걷기 + 쉬는 높이 따로 적기 · `page-vars.ts` 이름 하나(또는 `--kui-float-h` 뜻 나눔) · README 4절 · 견본(`/parts/page-vars`) | 틀 셋 API · 템플릿 CSS · `check:layers` · 매니페스트 · 황금 페이지 · StickyBar를 화면에서 틀로 끌어올리는 길(포털이나 문맥) — 큰 판 | README 한 절 |
| 위험 · 빈 곳 | ① `--kui-float-h`에는 글쇠판 올림(`--_lift`)이 들어 있어 그대로 빼면 입력 중 틀 높이가 출렁임 → 쉬는 높이를 따로 적어야 함(추정) ② 여백을 `html`로 옮기면 지금 `body` 여백을 쓰는 앱(어드민)이 두 번 셈 — 옮길 때 함께 걷기 ③ 막대 둘(검토 + 저장)일 때 합인지 큰 것인지 — 지금 규칙은 「큰 것」 | StickyBar는 「한 화면이 정하는 것」(담기 막대 · 바뀌면 뜨는 저장 막대)인데 틀은 레이아웃 층 — 화면이 틀 자리에 꽂아야 해 조립이 어려워짐. Next App Router에서 layout이 틀을 쥐면 page가 slot을 채우는 길이 따로 필요 | 문제를 그대로 두고 이름만 붙임 |
| 레퍼런스 | C43 · EUI `affordForDisplacement` · M3 「adding padding to the content」 · 이 패키지의 `--kui-top-h`(위 띠) 선례와 대칭 | Compose Scaffold · Polaris Frame · Carbon 틀 안 아래 칸 | 없음 |

---

### 4. 권고 — 가

**가(시스템이 스스로 뺌)**를 권한다.

1. **같은 꼴이 이미 위쪽에 있다.** `Banner`가 `--kui-top-h`를 적고 틀 다섯 곳이 모두 그것을 뺀다. 아래쪽 막대도 같은 장부(`usePageVar`)로 적게 하면 새 개념 없이 대칭이 된다 — 「틀 최소 높이를 바꾸지 않는 `--kui-float-h`」라는 빈틈 문장이 그대로 닫힌다.
2. **원인 꼴을 한 곳에서 고친다.** 헛 스크롤의 원인은 「화면 높이에 묶인 최소 높이 + 그 밖에서 더한 막대 자리」(어드민 검사가 짚은 꼴)다. `--kui-screen-h` 정의와 문서 끝 여백을 같은 변수로 묶으면 `max(화면 − h, 내용) + h ≤ 화면`(짧은 쪽) · `내용 + h`(긴 쪽)가 **놓인 자리와 상관없이** 성립한다. 목록-상세 · 문서 틀의 고정 `height`와 옆 막대 높이도 같은 식을 쓰므로 함께 맞는다.
3. **레퍼런스가 이 꼴이다.** WCAG C43 예시가 `html`에 padding-bottom과 scroll-padding-bottom을 같은 막대 높이 변수로 함께 걸고, EUI가 부품이 스스로 body 여백 + 변수를 건다. 패키지에는 scroll-padding 반쪽만 있고 여백 반쪽이 부품마다(자리 div · 앱 body) 흩어져 있다.
4. **어드민 우회가 걷힌다.** 검토 막대가 `usePageVar` 한 줄로 높이를 알리면 `globals.css`의 `:has()` 두 블록 · `--review-h` · body 여백이 모두 빠진다(규칙 578 「앱은 읽기만」 회복). 나(틀 자리)는 StickyBar가 화면 층 부품이라 조립을 무겁게 하고 `fixed` 밖 사용을 남기며, 다(문서만)는 원칙 1에 어긋나고 패키지 막대를 고치지 못한다.

구현 때 사람이 정할 것(모양 판정 아님 · 설계 판정):

- 변수 이름 — `--kui-float-h`의 뜻을 「쉬는 높이」로 바꾸고 글쇠판 올림은 scroll-padding 쪽만 따로 더할지, 새 이름(예: 위 `--kui-top-h`와 짝인 아래 이름)을 둘지. 레퍼런스에 이름 근거는 없음
- 막대 둘(검토 + 저장)이 함께일 때 — 쌓아 올려 합으로 셀지(`--kui-top-h`처럼), 지금 규칙대로 큰 것만 셀지. 합이면 두 막대의 `bottom`도 쌓아야 함
- 저장 막대 꼴의 띄움(`--_gap`)까지 높이에 넣는 것(1-3 곁 2를 같이 고침)
- 다시 생기지 않게 막는 검사: 어드민 `check-layout.mjs`의 「`--kui-screen-h`를 잠깐 늘려 따라 변하는 요소만 고르기」 꼴을 패키지 브라우저 검사(`check:layout`)로 올리고, 위반 주입은 「변수 식에서 아래 막대 몫을 뺌」 → 빨강(짧은 쪽 FocusPage · 목록-상세 800+ · 오류 쪽 + StickyBar) → 원복 → 초록

---

### 5. 근거 없음 · 확인 못 함

- **근거 없음**: WAI-ARIA APG에는 아래 고정 막대 패턴이 없다(동작 근거 없음). Radix Themes에도 아래 막대 부품 · 높이 값이 없다(그림자 값은 이미 「만든 쪽」이라고 적혀 있음 — `overlay.css` 266). 변수 이름 · 막대 둘의 합/큰 것 규칙은 레퍼런스에서 찾지 못함 — 사람 결정
- **확인 못 함(재지 않음 — 추정)**: 1-3 표의 결과 전부(특히 `PlainFrame > FocusPage` 옆 · 목록-상세 800+ 아래의 h px 헛 스크롤) · 옆 막대 바닥 가림 · 저장 막대 gap 부족 · StickyBar와 `usePageVar` 적기 충돌. 브라우저로 재려면 견본 `/parts/sticky-bar`에 FocusPage · ListDetailPage 아래 사례가 있어야 함(지금 없음 — 견본은 부품 쪽 안)
- **확인 못 함**: M3 웹 가이드(m3.material.io)의 bottom app bar · toolbar 본문(자바스크립트 쪽이라 읽지 못함 — 옛 material.io와 Android API 문서로 대신함) · Polaris 저장 막대의 화면 위치(읽은 README에 없음) · Carbon 현재 판(v11) 전체 쪽 아래 막대 규칙(v10 커뮤니티 패턴만 읽음) · GOV.UK Design System에 아래 고정 부품이 있는지(블로그만 읽음)
- **확인 필요**: 어드민 검토 막대가 틀 밖(루트 레이아웃)에 있는지 — 후보 나의 비용에 걸림 · 어드민에서 검토 모드 + StickyBar 저장 막대가 한 화면에 함께 나는 경우가 있는지
- **이 빈틈 밖이지만 걸리는 것**: WCAG 1.4.10 · 확대 400%에서 고정 아래 막대가 화면 대부분을 차지하는 문제(GOV.UK 댓글 · C34 「좁거나 낮으면 고정을 푼다」) — 패키지는 높이가 낮을 때 막대를 푸는 규칙이 없음(재지 않음)

---

## 묶음 2 권고 한눈에

| 빈틈 | 권고 | 걷히는 잎 탈출 | 사람이 판정할 모양 |
| --- | --- | --- | --- |
| G3 페이지 틀 행동 · 머리 | A 닫힌 꼴 — 행동 자료에 아이콘 · 위험 · 꺼짐 · 연 단추 넘김을 더하고 보조 자리에 `MenuAction` 갈래 · 넘치는 행동은 틀이 「더보기」로 접음 · 배지 아이콘 · 머리 설명과 meta 줄은 시스템 끊기 값(`meta` · description은 글 그대로) | 어드민 2 + 목록 「등록」 「초대」 아이콘 되살림 · 웹 0 | 아이콘 자리 · 아이콘 줄 행동 · 메뉴 단추 꼴 · 머리 위험 행동 · 보이는 행동 수와 넘침 · 더보기 단추 · meta 긴 글 · 상태 배지 아이콘 |
| G4 전체 폭 띠 · 히어로 | 가 페이지 틀에 닫힌 자리 — `OverviewPage.hero`(글 · 행동 · 그림 자료) + 머리를 받는 틀의 `header.band`(색 띠 머리) · 번짐은 이 둘뿐 | 웹 5(`no-page-skeleton` 3 · 임의 폭 2) · d-l1 임의 폭 2는 G6 몫 | 자리 꼴 · 글:그림 비율 · 좁은 폭 그림 자리 · 나란히 시작 폭 · 띠 바탕 · 히어로 여백 · 띠 머리 여백 · 아주 넓은 화면 그림 |
| G5 표시 글 크기 | 가 Radix 8 · 9(35/40 · 60/60) 고정 · `kui` 칸 1024 아래에서 한 단계 내림 · 쓰는 곳은 히어로 · 배너 표지 글 · `PageHead size="display"`로 닫음 | 탈출 아님 — 잎 히어로 위계(히어로 = 쪽 제목 = 절 제목 20px)를 되찾음 | 누가 쓰나 · 값과 바뀌는 꼴 · 넓은 폭 크기 · 내리는 문턱 · 굵기 · 밀도 따라 바뀜 · 줄 높이 · 큰 절 제목 단계 · 자간 |
| G6 `Banner` | 가 block 꼴에 닫힌 자료(`eyebrow` · `actions` 둘까지 · `media`) · 행동과 판 전체 `href`는 형으로 함께 못 씀 · D-L3 `ProfilePanel`은 지금 부품 조립 · 판 밖 걸친 그림은 넣지 않음 | 웹 d-l1 임의 폭 2(G4와 함께) · D-L3 앱 부품 → 패키지 조립 | 이름 · 행동 수와 판 링크 · 표지 글 · 바탕 · 그림 자리 · 좁은 폭 그림 · 넘김 줄 안 그림 · 프로필 머리 · 걸친 표지 · 옆칸 판 묶음 · 제목 크기 · 판 최소 높이 |
| G7 옆칸 따라옴 · 폭 | 폭은 256 · 320 · half 셋 유지 · 따라옴은 `DetailPage asideSticky`(옆칸 자리째) · 옆칸이 화면보다 길면 끔(05 40-16을 틀로) · 높이 잴 때 아래 막대를 뺌(G14 가와 한 식) · 낮은 화면 CSS 받침(C34) | 탈출 아님 — 웹 상세 명령 칸 따라옴을 되찾음 | 옆칸 폭 · 따라옴 자리 · 위 틈 · 높이가 모자랄 때 · half 따라옴 · 좁은 폭 옆칸 자리 · 아래 막대와 함께 |

G4 · G5 · G6은 히어로 · 배너 · 표지 글이 겹쳐 함께 판정한다(G4 히어로 글 크기 = G5 · G6 제목 크기 = G5 · d-l1 임의 폭 2 = G6). G7 높이 재기는 G14 판정을 따른다.

조사에서 드러난 린트 구멍 — 잎이 탈출 장부에 잡히지 않고 같은 일을 할 수 있는 길. 원인 꼴 「조립 린트가 보는 꼴 밖의 같은 일」로 묶어 구현 판에서 함께 막는다(위반 주입 → 빨강 → 원복 → 초록 · 아직 린트를 돌려 재지 않음 — 확인 필요):

1. 날 `<h1>`을 `no-page-skeleton`이 짚지 않음 — 웹 손 h1 10곳(G3 조사 · 까닭은 G1 C · G4)
2. 날 글 크기 — `text-[clamp(…)]` · `text-[calc(…)]` 통과(판정 함수 정규식만 node로 확인) · 날 요소 `style.fontSize`를 막지 않음(코드 읽기)(G5)
3. 날 열 폭 — `no-arbitrary-width`가 `grid-cols-[…]`를 보지 않음(웹 프리셋 다섯 곳 208 · 280 · 296 · 296 · 336) · 손 `sticky`를 잡는 규칙 없음(G7)

G6 조사에서 함께 드러난 것: `Banner` block 바탕(`card.css:168`)과 주 단추 바탕(`button.css:67`)이 같은 `--action` — 행동 자리만 더하면 단추가 바탕에 묻힘 — 판정 그림(`/gap/g6?tone=action`)에서 주 단추 판이 바탕과 하나가 되어 글만 남는 것을 확인했다(2026-12-07). 판정 항목 G6-4 「바탕」으로 함께 정한다.


---

## G3 — 페이지 틀의 행동 자리 · 머리 (조사 · 2026-12-07)

- 원문(`docs/D10-옮기기-빈틈.md` 27줄): 「G3 | 페이지 틀 행동 자리 · 머리 | 행동이 자료만 받음(메뉴 단추 · 아이콘 없음) · `header.meta` · description이 글만 받음 | 어드민 탈출 2(상세 머리) · 목록 「등록」 「초대」 아이콘 빠짐」
- 읽은 곳: kriedombu-ui `master` ea2d2fb(`components/templates/types.ts` · `page-head.tsx` · `DetailPage.tsx` · `ListPage.tsx` · `components/text/PageHead.tsx` · `components/styles/text.css` 20-104 · `templates.css` 4-18 · `components/button/Button.tsx` · `IconButton.tsx` · `components/overlay/Menu.tsx` · `ConfirmDialog.tsx` · `components/table/RowMenu.tsx` · `components/status/StatusBadge.tsx` · `app/(kui)/parts/_usage/templates.ts` 80-143 · `tests/types/templates.tsx` · `docs/규칙.md` 3절 · 4.9 · `docs/권고-기록.md` 451 · `app/gap/[slug]/*`) · 어드민 보일러플레이트 811c1ef 사본(읽기만) · 웹 보일러플레이트 master 3161ad3(읽기만) · 아이콘이 빠지기 전 꼴은 어드민 원 레포의 태그 `v0.4`(옮기기 전)를 `git show`로만 봄
- 말: **닫힌 꼴** · **열린 슬롯**은 G1 절과 같은 뜻

### 1. 잎이 손수 만든 것

탈출 2줄은 `kui-allow no-page-skeleton`(grep으로 셈 — 원문의 2와 같음). 아이콘이 빠진 둘은 탈출이 아니라 틀로 옮기며 **모양을 잃은 것**이다.

| # | 어디(어드민 811c1ef) | 잎이 원한 것(실제 마크업) | 왜 틀로 안 되는가 |
| - | --- | --- | --- |
| 1 | `app/(admin)/(sample)/items/_components/item-detail.tsx:229` (항목 상세 머리 · 바깥은 쪽의 `DetailPage` — 머리 없이) | `PageHead` `title` · `badge={<ItemStatusBadge/>}`(tone만) · `meta="#id · 날짜 등록"`(글) · `actions=<ButtonGroup>` [① `Menu label="상태 변경" placement="bottom end"` + 트리거 `Button variant="outline" isPending={busy} endIcon={<ChevronDown/>}` · 묶음 `selectionMode: "single"`(지금 상태에 체크) ② `ConfirmDialog` 트리거 `Button variant="ghost" tone="danger"` 「삭제」 · `error={refusal}`] | ⓐ 행동 자료에 **메뉴가 없음**(`types.ts:35-60` — `LinkAction` · `PressAction` · `SubmitAction` · `PrintAction`뿐) ⓑ **위험 색이 없음**(자료에 `tone` 없음 — `page-head.tsx:20-55`가 보조는 늘 `outline`) ⓒ 주 행동이 없는 줄(보조만)은 되지만 `ghost` 꼴은 못 고름 |
| 2 | `app/(admin)/admins/_components/admin-detail.tsx:136` (관리자 상세 머리 · 쪽 `admins/[id]/page.tsx:37-47`에 까닭 주석) | `PageHead` `badge={<AdminStatusBadge/>}`(초대 대기는 **`MailPlus` 아이콘** — `components/platform/admin-status.tsx:19-21`) · `meta={<Wrap>{email} · #{id}</Wrap>}`(긴 이메일이 좁은 폭에서 넘지 않게) · `actions=<ButtonGroup>` [① `Menu label="역할 변경"` + 트리거 `Button variant="outline" isDisabled endIcon={<ChevronDown/>}` · 묶음 single ② `Button variant="outline" tone={disabled ? undefined : "danger"}` 「비활성화 / 다시 활성화」 — `onPress={(e) => ask(…, e.target)}`로 **연 단추**를 기억해 창이 닫히면 초점을 돌려줌] · 자기 계정이면 행동 없음 | ⓐ · ⓑ에 더해 ⓓ `PressAction.onPress`가 `() => void`(`types.ts:43`)라 **연 단추를 넘기지 않음**(Menu · RowMenu의 `onAction(id, opener)`와 다름) ⓔ `isDisabled` 없음 ⓕ `header.badge`가 `{ tone; label }`만(`types.ts:28`) — 배지 아이콘을 못 줌 ⓖ `header.meta`가 `string`(`types.ts:26`)이고 `.kui-page-sub`에 끊기 값이 없음(`text.css:76-81` — 제목 `.kui-page-title`은 `overflow-wrap: anywhere`가 있음 `:59-60`) |
| 3 | `app/(admin)/(sample)/items/page.tsx:79` (항목 목록) | `primaryAction={{ label: "등록", href }}` — 옮기기 전 `v0.4`에서는 `ButtonLink startIcon={<Plus aria-hidden />}` 「등록」 | ⓗ 행동 자료에 **아이콘이 없음**. 탈출로 두지 않고 아이콘을 뺐다(어드민 `docs/decisions.md` D43 「목록 머리 단추 아이콘 없음」) |
| 4 | `app/(admin)/admins/page.tsx:84` (관리자 목록) | 같음 — `v0.4`는 `startIcon={<UserPlus aria-hidden />}` 「초대」 | ⓗ |

- 대시보드 `app/(admin)/page.tsx:32` 「항목 등록」은 옮기기 전에도 아이콘이 없었다(`v0.4:app/(admin)/page.tsx:33`) — 빈틈 아님
- 등록 · 초대 폼(`item-form.tsx:178` · `invite-form.tsx:120`)은 `FormPage` 자료(`취소` 링크 + 제출)로 됨 — 빈틈 아님
- **description이 글만 받는 것**: 어드민 description 5곳(항목 · 관리자 · 기록 · 내 계정 · 목록)과 웹 템플릿 `header` 7곳이 모두 글이다. 글 아닌 것을 넣으려다 막힌 자리를 **찾지 못함**(아래 「같은 꼴 훑기」의 웹 D-L1 상세 하나 빼고 — 그것도 머리가 아니라 그림 옆 칸)

#### 패키지 지금 꼴(ea2d2fb)

- 틀 형: `PageHeadSlots = { header?: PageHeader; primaryAction?: PageAction; secondaryActions?: readonly SecondaryAction[]; notice?: ReactNode; loading? }`(`components/templates/types.ts:63-71`) — 머리를 받는 틀은 `ListPage` · `DetailPage` · `OverviewPage` · `FormPage`(`ListDetailPage`는 `HeadSlot`에 행동 없음 — `ListDetailPage.tsx:46`)
- `PageHeader = { title: string; isHidden?; description?: string; meta?: string; badge?: { tone: StatusTone; label: string }; parentLink?; back?(걷을 것) }`(`types.ts:19-33`)
- 행동: `PageAction = LinkAction | PressAction | SubmitAction`(주 — 하나) · `SecondaryAction = PageAction | PrintAction`(보조 — 배열). 모두 `label` + 갈래 하나 + `DomProps`. `PressAction`만 `isPending`. 아이콘 · tone · isDisabled · 메뉴 없음(`types.ts:35-60`). 잘못 섞으면 tsc 오류(`tests/types/templates.tsx:40-57` — 요소를 넣기 · 둘 섞기 · 인쇄를 주 자리에 · 주 자리에 배열)
- 그리기: `actionOf`가 인쇄 → `PrintButton` · href → `ButtonLink` · submit → `Button type="submit"` · 그 밖 → `Button onPress`(`page-head.tsx:20-55`). 보조가 있으면 `ButtonGroup isPending={주 행동 처리 중}`(보조 왼쪽 · 주 오른쪽 — 규칙 12)(`:58-74`). 머리는 `PageHead`(`:77-108`)
- 정작 안쪽 `PageHead`(`components/text/PageHead.tsx:14-34`)는 `overline` · `badge` · `description` · `meta` · `actions`를 **모두 `ReactNode`**로 받는다 — 틀이 자료로 좁힌 것이 D10 ④ 판정(`docs/권고-기록.md:451` 「행동 자리는 요소가 아니라 자료 … JSX 요소는 형이 모두 JSX.Element라 받는 부품을 형으로 가를 수 없음」 · `docs/규칙.md:457`)
- 좁은 폭: 부모(`@container kui`) 480 아래에서 행동 자리가 줄 전체 · **같은 폭 칸 한 줄**(`text.css:93-104`). 넘치는 행동을 접는 규칙은 없다 — 행동 수 문턱도 없다
- 쓰는 법 문서: `app/(kui)/parts/_usage/templates.ts:84-110`(목록 — `header` 「제목 · 설명 · 건수(meta) — 글 자료」 · `primaryAction` 「주 행동 버튼 하나 — 링크 · 누름 · 제출 가운데 하나의 자료」) · `:116-143`(상세 — `secondaryActions` 「보조 행동 자료 — 테두리 버튼 · 인쇄」)
- 패키지에 이미 있는 재료: `Menu`(섹션 자료 · `selectionMode: "single"`(menuitemradio) · 항목 `icon` · `tone: "danger"` · 섹션 사이 선(`overlay-base.css:71`) · `onAction(id, opener)` — 메뉴가 다 닫힌 뒤) · **`RowMenu`**(⋯ 단추 + 자료 항목 `{ id; label; href?; isDanger?; isDisabled? }` — 「넘치는 행동을 자료로 받는 메뉴」 선례 · `components/table/RowMenu.tsx:13-33`) · `Button` · `ButtonLink`(`startIcon` · `endIcon` · `tone: "danger"`) · `IconButton`(이름 필수 · 풍선) · `StatusBadge icon?: IconType`(컴포넌트를 받아 틀이 12로 그림 — `StatusBadge.tsx:7-17`) · `Wrap`(`.kui-wrap` = `overflow-wrap: anywhere` + `word-break: keep-all`) · `ConfirmDialog`(`isOpen` · `onOpenChange`로 다룰 수 있음 — 어드민 상세가 이미 이렇게 씀)

#### 같은 꼴 훑기 — 웹(3161ad3)

- 웹은 **G3 탈출이 0**이다(탈출 15는 G1 8 · G4 3 · 임의 폭 4). 템플릿 `primaryAction` · `secondaryActions`를 쓰는 곳도 0
- 대신 **손으로 그린 h1이 10곳**(`sr-only` 뺌) — `no-page-skeleton`은 `PageHead` 이름을 짚고 날 `<h1>`은 짚지 않아 탈출 장부에 안 잡힌다:
  - 목록 머리 셋(`components/presets/d-l1/list.tsx:27` · `d-l3/list.tsx:29` · `w-l3/list.tsx:50`) · 내 것 둘(`d-l1/me.tsx:22` · `d-l3/me.tsx:25`) — `title` + 설명 한 줄로 `header`가 그대로 받는 내용이다. 손으로 그린 까닭은 프리셋마다 다른 **제목 무게(medium · bold) · 가운데 맞춤(w-l3)** — G3이 아니라 G1 C안(프리셋 꼴 열거형)과 같은 갈래
  - 상세 셋(`d-l1/detail.tsx:45` · `d-l3/detail.tsx:41` · `w-l3/detail.tsx:80`)과 첫 화면 둘(`app/(site)/page.tsx:23` · `w-l3/home.tsx:46`) — 그림 옆 칸 · 히어로 안의 제목이라 G4(전체 폭 띠 · 히어로) 갈래. 이 가운데 머리 꼴로 읽을 만한 것은 제목 위 작은 글(eyebrow — `d-l3/detail.tsx:38` · `w-l3/detail.tsx:86`)과 D-L1 상세의 「`<span className="text-link">{분류}</span> · 부제」(`d-l1/detail.tsx:48-50` — 설명 안 색 글)뿐이다. `PageHead`에는 `overline`이 있으나 `PageHeader` 자료에 열려 있지 않다
- 템플릿 견본(잎으로 파생할 때 지우는 것) 둘: `app/(site)/(sample)/sample/page.tsx:66-68` — `ListPage` 머리 바로 아래 본문에 `<p><TextLink href="/sample/me">내 신청</TextLink></p>`(보조 행동을 글 링크로 — `secondaryActions`는 테두리 단추라 고르지 않은 것으로 보임 · 추정) · `app/(site)/(sample)/kit/_parts/kit-page.tsx:29-37` — 머리 **아래** 본문에 `Breadcrumb` + 손 회색 글 「출처: …」(`meta`로 받을 수 있는 글)

### 2. 레퍼런스

#### Carbon
- Button usage https://carbondesignsystem.com/components/button/usage/ — 「Each page should have only one primary button.」 · **「Any more than three actions should be grouped meaningfully using menu buttons.」** · 아이콘: 「Icons should always appear to the right of the label.」 · 「We recommend showing an icon for each button in a button group or showing no icons for consistency.」 · 「Danger buttons cannot be used in an icon only form.」
- Menu buttons usage https://carbondesignsystem.com/components/menu-buttons/usage/ — 「These buttons are ideal for page headers, where multiple, distinct actions may impact the page content」 · menu button은 「all actions in the menu list share the same level of importance」 · 트리거: 「The icon used within the menu button should always be a caret.」 · 「consider labeling the menu button as 'Actions'」 · overflow menu는 「when additional options are available … and there is a space constraint」(작은 범위 — 표 줄 · 카드)
- Overflow menu(검색 결과 요약 — 본문은 404로 못 읽음): 위험 동작은 구분선 아래 맨 끝
- IBM Products `PageHeader`(Carbon 위 확장 · 타입 https://cdn.jsdelivr.net/npm/@carbon/ibm-products@2.88.0/es/components/PageHeader/PageHeader.d.ts): **`pageActions`는 자료**(`ButtonProps[]` — `kind` · `renderIcon` · `label`) + 「When there is insufficient space to display all of the page actions inline a dropdown button menu is shown」(`pageActionsOverflowLabel` — 글 단추) · `actionBarItems`(아이콘만 단추 자료 · 넘치면 overflow 메뉴) · **`tags`는 자료**(`Tag[]` — 넘치면 메뉴 · 10개 넘으면 「모두 보기」 창) · `subtitle?: ReactNode` · 「Or a single object — content … must be capable of restricting itself to the space provided」(노드를 받는 길은 「크기를 스스로 지켜라」는 조건이 붙음)
- Carbon 코어 page header usage 주소(`/components/page-header/usage/`)는 404 — 확인 못 함

#### Shopify Polaris — Page
- 소스(React · GitHub — 문서 사이트는 웹 컴포넌트로 넘어감): https://github.com/Shopify/polaris/blob/main/polaris-react/src/components/Page/components/Header/Header.tsx · `Title/Title.tsx` · `src/types.ts` · 문서 https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/layout-and-structure/page.mdx
- 행동은 **자료가 기본**: `primaryAction?: PrimaryAction | ReactNode`(`DestructableAction` · `DisableableAction` · `LoadableAction` · **`IconableAction`** · `TooltipAction`) · `secondaryActions?: MenuActionDescriptor[] | ReactNode`(= `ComplexAction` — `icon` · `destructive` · `disabled` · `loading` · `outline` · `plain`) · **`actionGroups?: MenuGroupDescriptor[]`**(이름 붙은 메뉴 단추 — `title` · `icon` · `actions[]`). 아이콘은 `IconSource`(컴포넌트 — 요소가 아님). 노드도 받지만 예시 「With custom primary action」은 따로 둔 갈래
- 넘침: 넓을 때는 폭을 재서 남는 보조를 「More actions」 메뉴로(`ActionMenu/components/Actions/Actions.tsx` — `visibleActions` · `hiddenActions`), 좁을 때(`isNavigationCollapsed`)는 **보조 · 묶음을 모두 메뉴 하나로**(`rollup` — 「these groups will be further rolled up into a single action for smaller displays so that actions do not wrap or overflow the page bounds」)
- 머리: `subtitle?: string`(글만) · `titleMetadata?: ReactNode`(예시가 `<Badge tone="attention">` — 「brief, important and non-interactive status information about an entire page」) · `additionalMetadata?: ReactNode | string`
- 웹 컴포넌트 `s-page` https://shopify.dev/docs/api/app-home/polaris-web-components/layout-and-structure/page — 슬롯이지만 받는 부품을 못 박음: `primary-action` 「Only accepts a single button component with a variant of primary」 · `secondary-actions` 「Only accepts button group and button components」 · 「Include no more than one primary action and 3 secondary actions per page.」

#### Atlassian — PageHeader
- https://atlassian.design/components/page-header/examples · /usage — `actions`(노드 — 예시는 `ButtonGroup` 안 「Edit page」(주) · 「Share」 · 「…」 단추) · `bottomBar`(제목 아래 — 거르기 · 검색) · `breadcrumbs`. 「contains buttons that modify the page and its content」 · 「Use one page header per page」. 행동 수 · 넘침 · 아이콘 규칙은 문서에 없음

#### Primer — PageHeader
- https://primer.style/product/components/page-header/ · /guidelines/ · 스토리 https://github.com/primer/react/blob/main/packages/react/src/PageHeader/PageHeader.features.stories.tsx
- 모두 **조립형(열린 슬롯)**: `TitleArea` > `LeadingVisual` · `Title` · `TrailingVisual` · `LeadingAction` · `TrailingAction` · `Actions` · `Description` · `Navigation` · `ContextArea`(`ParentLink` · `ContextBar` · `ContextAreaActions`). 칸마다 `hidden={{ narrow | regular | wide }}`
- 「Trailing visual and trailing text can display auxiliary information … can denote status, privacy details」(모든 폭에서 보임) · Trailing action은 좁으면 「an item in an overflow button」으로 · Description 예시는 「작성자 링크 · 5 days ago · 14 commits · updated today」(메타 줄을 노드로)
- `Actions` 예시: 아이콘 단추 셋 + 주 단추 `trailingVisual={TriangleDownIcon}`(메뉴 단추 꺾쇠) · 좁은 폭은 앱이 `Hidden`으로 글을 줄임(「New webhook」 → 「New」) — 넘침 규칙은 앱 몫

#### GOV.UK
- Headings https://design-system.service.gov.uk/styles/headings/ — caption: 「Sometimes you may need to make it clear that a page is part of a larger section or group.」 · 제목 위 · 「If the caption should be considered part of the page heading, you can also nest the caption within the `<h1>`」. 글만
- 페이지 머리에 행동 단추 자리가 없다 — 행동은 본문 안(Button · Summary list 줄 행동)

#### Material 3 — top app bar(보조 출처)
- https://m3.material.io/components/top-app-bar/guidelines 은 본문을 못 읽음 · m2 페이지도 비어 옴. 검색 요약으로만: 많이 쓰는 행동을 앞(왼쪽)에, 나머지는 overflow 메뉴(맨 오른쪽), 폭이 줄면 오른쪽부터 overflow로. Compose `AppBarRow` 주석 「3 items max in compact, and 5 items max elsewhere」(G1 절에서 읽음)

#### 동작 · 접근성(WAI-ARIA APG · WCAG 2.2)
- Menu Button https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/ — 단추 `aria-haspopup="menu"` · `aria-expanded` · Enter/Space(선택: ↓)로 열고 첫 항목에 초점 · ↑는 마지막 항목 · 「often styled as a typical push button with a downward pointing arrow or triangle」. 하나 고르는 묶음은 `menuitemradio` + `aria-checked`(패키지 `Menu`가 이미 함). 이 패키지 `Menu`는 react-aria라 위 동작을 가짐
- 행동이 메뉴 안으로 접혀도 이름이 남아야 함 — 아이콘만 단추는 이름 + 풍선(규칙 3) · 위험 동작은 색만으로 알리지 않음(규칙 31 · WCAG 1.4.1) · 누름 자리 24×24(2.5.8 · 규칙 32) · 1.4.10 Reflow(320 — 넘치는 행동을 한 줄 같은 폭 칸에 넣으면 글이 줄어듦)

#### 정리 — 레퍼런스끼리 같은 것
1. 행동은 **자료로 받는 쪽이 셋**(Polaris React · IBM Products · 이 패키지 지금), **노드 쪽이 둘**(Primer · Atlassian). Polaris 웹 컴포넌트는 슬롯이지만 받는 부품 · 갈래를 못 박는다
2. 자료 꼴에서 행동은 **아이콘(컴포넌트) · 위험 · 꺼짐 · 처리 중**을 받는다(Polaris `ComplexAction` · Carbon `ButtonProps` `renderIcon` · `kind`)
3. 메뉴는 **이름 붙은 묶음 자료**로(Polaris `actionGroups` — 이름 + 항목 · Carbon menu button 「page headers에 맞음」 · 꺾쇠는 늘)
4. 넘치는 행동은 **틀이 접는다**(Polaris 폭 재기 + 좁으면 모두 · IBM Products dropdown · Material overflow · Primer trailing action) · 수 문턱은 Carbon 「셋 넘으면 메뉴로」 · Polaris 「주 하나 + 보조 셋까지」
5. 상태 표시(titleMetadata · TrailingVisual · tags)는 노드 셋(Polaris · Primer · Carbon subtitle) · 자료 하나(IBM Products tags). 그러나 들어가는 것은 모두 **배지 · 꼬리표**다(Polaris 「non-interactive status」)
6. 부제 · 설명은 **글**(Polaris `subtitle: string` · GOV.UK caption) 또는 노드(Primer · Carbon `subtitle`) — 갈림
7. 아이콘 자리: Carbon은 **늘 오른쪽**, Polaris · Primer · Material은 앞(왼쪽)

### 3. 후보

공통으로 넣는 것(셋 모두): `.kui-page-sub`(설명 · meta 줄)에 `.kui-wrap`과 같은 끊기 값(`overflow-wrap: anywhere` · `word-break: keep-all` — 제목이 이미 가진 값) — 관리자 상세 `meta`의 `Wrap` 까닭이 시스템 쪽에서 풀리고 `meta`는 글로 남는다.

| | A. 닫힌 꼴(자료를 넓힘) | B. 열린 슬롯(노드) | C. 섞음 — 행동은 A · 머리 글줄은 노드 |
| --- | --- | --- | --- |
| API | 모든 행동 자료에 `icon?: IconType`(컴포넌트 — 틀이 16 · `aria-hidden`으로 그림 · `StatusBadge icon`과 같은 형) · 보조 자료에 `tone?: "danger"` · `isDisabled?` · `PressAction.onPress: (opener: HTMLElement \| null) => void`(지금 `() => void`도 그대로 들어감) · **새 갈래 `MenuAction = { label; menu: readonly MenuSection[]; onAction: (id, opener) => void; icon?; isDisabled?; isPending? }`**(보조 자리만 — 틀이 `Button outline` + 꺾쇠 `ChevronDown` 끝 + `Menu`) · 넘침은 **틀이 접음**(「더보기」 메뉴 — 보조 자료를 `Menu` 항목으로 바꿔 그림 · `MenuAction`은 이름 붙은 섹션으로 · 위험은 맨 아래 섹션) · `header.badge.icon?: IconType` | `actions?: ReactNode`(틀이 받은 노드를 행동 자리에 그대로 — Primer `Actions` · Atlassian `actions`) · `header.meta?: ReactNode` · `header.description?: ReactNode` · `header.badge?: ReactNode` | A의 행동 + `header.meta` · `description`만 `ReactNode`(Polaris `titleMetadata` · `additionalMetadata` · Primer `Description` 꼴) |
| 메뉴 단추 · 아이콘 | 됨(자료) | 됨(잎이 그림) | 됨(자료) |
| 넘침 | 틀이 정함(판정 5 · 6) | 잎이 정함 — 지금처럼 같은 폭 칸에 끼워 넣거나 잎마다 다르게 | 틀이 정함 |
| 원칙 1(시스템이 정함) | 맞음 — 잎은 글 · 주소 · 아이콘 이름 · 켬/끔 | **어긋남** — 단추 꼴 · 위험 꼴 · 메뉴 꺾쇠 · 넘침을 잎이 그림 | 행동은 맞음 · 머리 글줄은 잎이 그림 |
| 원칙 2(레퍼런스) | Polaris `ComplexAction` · `actionGroups` · rollup · IBM Products `pageActions` · Carbon 「셋 넘으면 메뉴」 · 패키지 `RowMenu` 선례 | Primer · Atlassian | Polaris(행동 자료 + 메타 노드)와 같은 꼴 |
| D10 ④ 판정과 | 그대로 잇는다(「행동 자리는 자료」 · `tests/types/templates.tsx` 17에 막힐 쓰임을 더함 — 메뉴를 주 자리에 · 인쇄에 아이콘 · 제출을 넘침 메뉴로) | **뒤집는다**(권고-기록 451의 「고르지 않은 것 — ReactNode를 받고 렌더 검사로 거름」을 고름) | 머리 부분만 뒤집는다 |
| 흔들림(카드 안 카드 · 손 배지 · 손 칩) | 머리 · 행동에 노드가 들어갈 길이 없음 — 형으로 막힘 | 잎 코드는 린트(`no-hand-surface` 등)가 보지만 **kui 부품끼리 잘못 조합한 것**(머리 안 `Panel` · 행동 자리에 `Card` · 아이콘만 단추 줄)은 린트에 안 걸림 — 렌더 검사 · 측정기에 기댐(추정 — 재지 않음) | 행동은 막힘 · `meta`에 손 배지 · 손 링크가 다시 들어올 수 있음 |
| 걷히는 어드민 탈출 | **2**(항목 · 관리자 상세 머리 → `DetailPage` 자료) · 아이콘 2(「등록」 `Plus` · 「초대」 `UserPlus`) 되살림 | **2** · 아이콘 2 | **2** · 아이콘 2 |
| 바뀌는 모양 | 항목 「삭제」 `ghost` → 판정 4의 꼴 · 좁은 폭 줄이 판정 5 · 6의 꼴 · 관리자 배지 아이콘 그대로(`badge.icon`) | 없음 | A와 같음 |
| 웹 | 손 h1 10은 이 빈틈으로 걷히지 않음(1절 — G1 C · G4 갈래) | 같음 | 같음 |

자료 꼴(A · C)의 세부 — 사람이 아니라 설계로 정할 것:
- 「삭제 → 확인 창」은 `PressAction` + `onPress(opener)` + 다루는 `ConfirmDialog`(`isOpen` · `onOpenChange`)로 — 관리자 상세가 이미 이 꼴이다. `confirm` 자료를 틀이 받는 길은 창의 글 · 오류 · 처리 중까지 자료로 열어야 해 크다(근거 없음 — 레퍼런스 넷 모두 확인 창을 머리 자료에 두지 않음)
- 제출(`SubmitAction`)은 메뉴로 접지 않는다(메뉴 항목은 폼 제출 단추가 아님) — `FormPage`의 [취소][저장]은 늘 보임
- 접힌 행동의 처리 중은 「더보기」 단추가 `isPending`(지금 `ButtonGroup isPending`이 줄 전체를 잠그는 것과 같은 꼴)

### 4. 권고

**A(닫힌 꼴) + 공통(`.kui-page-sub` 끊기)** 를 권고한다.

까닭:
1. 원칙 1 — 잎이 고르는 것이 글 · 주소 · 아이콘 이름 · 위험 켬뿐이다. 두 탈출이 원한 것(메뉴 단추 · 위험 글 · 꺼짐 · 연 단추 · 배지 아이콘 · 긴 글 끊기)이 **모두 자료로 적힌다** — 노드를 열 까닭이 남지 않는다
2. 원칙 2 — Polaris React가 같은 일(아이콘 · 위험 · 꺼짐 · 처리 중 · 이름 붙은 메뉴 묶음 · 넘침 접기)을 자료로 한다. IBM Products `pageActions`도 자료 + 틀이 접음. 노드 쪽(Primer · Atlassian)은 넘침 규칙을 앱에 맡긴다
3. D10 ④ 판정(「행동 자리는 요소가 아니라 자료 — 형으로 막는다」)을 뒤집지 않고 넓힌다. 이 패키지의 `RowMenu`(⋯ + 자료 항목) · `Menu` 섹션 자료 · `SiteFrameTool`과 한 꼴이고, G1 A · G2 B(계정 메뉴를 자료로)와도 같은 결이다
4. `meta`를 노드로 열 증거가 없다 — 유일한 까닭(긴 이메일)은 시스템 값 하나로 풀리고, 제목이 이미 그 값을 가진다. description도 글 아닌 것을 원한 잎이 없다(1절)
5. 넘침을 틀이 정해야 480 아래 「같은 폭 칸 한 줄」(`text.css:93-104`)에 보조 셋이 끼어 글이 줄어드는 일(1.4.10 — 추정 · 재지 않음)을 시스템 한 곳에서 막는다

### 5. 근거 없음 · 확인 못 함

- **근거 없음**: 넘침 「더보기」의 문턱 수(보조 몇 개부터 접는지) — Carbon 「three actions」 · Polaris 웹 컴포넌트 「3 secondary」 · Material 「compact 3 · 그 밖 5」가 서로 다르다. 패키지 안 선례 없음 → 판정 5
- **근거 없음**: 「더보기」 단추를 글로 할지 ⋯ 아이콘으로 할지 — 페이지 머리 레퍼런스(Polaris 「More actions」 · IBM Products 글 단추)는 글, 표 줄 · 카드(Carbon overflow · 이 패키지 `RowMenu`)는 ⋯. 페이지 머리에서 ⋯를 쓴 것은 Primer 스토리 · Atlassian 예시(문서 규칙 아님)뿐
- **근거 없음**: 확인 창을 머리 자료로 받는 꼴(`confirm`) — 찾지 못함. 후보에 넣지 않았다
- **확인 못 함**: Carbon 코어 page header usage(404) · Carbon overflow menu usage 본문(404 — 검색 요약만) · Material 3 top app bar 본문(스크립트 페이지 · m2 빈 응답 — 검색 요약만) · Atlassian 문서에 행동 수 · 넘침 규칙이 다른 쪽에 있는지 · Polaris React 레포가 유지되는지(G1 절과 같음)
- **확인 못 함**: 탈출 수는 사본 grep으로 셈(2 — 원문과 같음). 잎에서 `kriedombu-ui check` 탈출 장부를 돌려 보지 않음
- **추정**: 관리자 상세의 긴 이메일이 `Wrap` 없이 실제로 넘치는지 · 480 아래 행동 셋이 같은 폭 칸에서 글이 잘리는지 — 브라우저로 재지 않음
- **추정**: 웹 `sample/page.tsx`의 「내 신청」을 글 링크로 둔 것이 테두리 단추를 피한 것인지(주석 없음)
- 원문 밖이지만 걸린 것: `no-page-skeleton`이 날 `<h1>`을 짚지 않아 웹의 손 머리 10곳이 탈출 장부에 없다(1절). G3 범위 밖이라 후보에 넣지 않고 적기만 한다

### 판정 항목과 그리는 법

#### 판정 항목(원칙 3 — 하나씩)

| # | 판정 항목 | 후보 | 권고 |
| - | --- | --- | --- |
| 1 | 행동 단추의 아이콘 자리 | 가 글 앞(Polaris · Primer · Material · 옮기기 전 어드민 `startIcon`) / 나 글 뒤(Carbon 「always appear to the right」) | **가** — 잎이 쓰던 꼴 · 레퍼런스 셋. 메뉴 단추 꺾쇠는 아이콘과 따로 늘 글 뒤(Carbon · APG) |
| 2 | 아이콘을 줄 수 있는 행동 | 가 주 행동만(형으로 막음) / 나 어느 행동이든 · 한 줄에서 섞지 않음(Carbon 「each button … or no icons」 — 개발 경고 · 렌더 검사) / 다 어느 행동이든 · 규칙 없음(Polaris) | **나** — Polaris · Carbon 모두 보조에도 아이콘을 줌 · 섞임만 시스템이 막음 |
| 3 | 이름 붙은 메뉴 단추 꼴 | 가 테두리 단추 + 글 + 꺾쇠(잎 지금 · Carbon menu button · APG) / 나 글 없는 ⋯ 단추 | **가** — 메뉴 이름(「상태 변경」)이 보여야 함 |
| 4 | 머리의 위험 행동(삭제 · 비활성화) 꼴 | 가 테두리 + 위험 글(관리자 「비활성화」 지금 · Polaris destructive 보조) / 나 글 단추(`ghost`) + 위험 글(항목 「삭제」 지금) / 다 늘 「더보기」 맨 아래 섹션(구분선 뒤 · Carbon overflow) | **가** — 보조는 모두 테두리라는 지금 틀 규칙과 한 꼴 · 넘치면 다의 자리로 |
| 5 | 보이는 행동 수와 넘침 | 가 다 보임 · 480 아래 같은 폭 칸 한 줄(지금) / 나 주 1 + 보조 2까지 보이고 나머지 「더보기」(Carbon 셋) / 다 나 + 부모 480 아래에서는 보조를 모두 「더보기」 하나로 · 주는 남김(Polaris rollup) | **다** |
| 6 | 「더보기」 단추 꼴 | 가 글 「더보기」 + 꺾쇠(Polaris 「More actions」 · IBM Products) / 나 ⋯ 아이콘 단추 + 풍선(`RowMenu` 선례 · Primer 스토리) | **가** — 페이지 머리 레퍼런스 쪽 · 아이콘만 단추를 늘리지 않음(규칙 3). 근거 없음 항목이라 사람이 판정 |
| 7 | 머리 `meta` 긴 글 | 가 시스템이 끊음(`.kui-page-sub`에 `kui-wrap` 값 · 글 그대로) / 나 한 줄로 자르고 풍선(`Truncate`) / 다 `meta`를 노드로 열어 잎이 `Wrap` | **가** — 번호 · 이메일을 숨기지 않음(규칙 26 「자르지 않음」 쪽) |
| 8 | 머리 상태 배지의 아이콘 | 가 `badge.icon`을 받음(`StatusBadge icon` 그대로 — 관리자 「초대 대기」 편지) / 나 tone 기본 아이콘만 | **가** — 배지 부품이 이미 받는 값 · 옮기며 모양을 잃지 않음 |

B(열린 슬롯)는 그림으로는 A와 같다(잎이 같은 부품을 손으로 놓은 꼴) — 갈리는 것은 API · 검사라 판정 쪽에서 따로 그리지 않고, 후보 고르기는 판정 HTML의 글 항목으로 둔다.

#### 판정 페이지에서 지금 부품으로 그릴 방법

자리: `app/gap/[slug]/g3.tsx`(새) · `slugs.ts`의 `GAP_SLUGS`에 `"g3"` · `gap-demo.tsx`에 `if (slug === "g3") return <G3 q={q} />` · 좁은 폭 바꿈 흉내는 `app/gap/gap.css`(`/* kui-allow overrides: 판정 쪽 후보 흉내 — 판정 뒤 틀에 넣으며 걷는다 */`). 검토 모드만(지금 `page.tsx`가 막음).

- **셸**: `NextNavLocation` > `Scope theme="admin" radius="base"` > `AdminFrame brand={{ name: "견본 관리" }} nav={…} user={{ name, description }} crumbs={[{ label: "홈", href }, { label: "항목" }]}`(g2와 달리 `AdminFrame`을 그대로 씀 — 사용자 메뉴는 이 판정과 무관)
- **머리 그리기**: 잎 탈출과 같은 꼴 — 틀은 머리 없이(`ListPage width="full"` / `DetailPage width="full"`, `aside` 없이) 두고 첫 자식으로 `PageHead`(`title` · `description` · `meta` · `badge` · `actions`가 모두 `ReactNode`라 후보 꼴을 그대로 놓을 수 있음). 틀 머리와 본문 사이는 둘 다 `--kui-sec`(`templates.css:7` · `:16`)라 같다고 봄(추정 — 재지 않음). 본문은 `Split layout="aside" asideWidth={320}` 안 `Panel` 둘(잎 상세와 같은 줄)
- **비교용 「지금」**: `?cand=now` — `ListPage header={…} primaryAction={{ label: "등록", href }}` · `DetailPage header={{ title, badge: { tone, label }, meta }} secondaryActions={[{ label: "비활성화", onPress }]}`(지금 틀이 그리는 그대로)

질의(`?k=v` — 모르는 값은 첫 값):

| 질의 | 값 | 그리는 것(부품 · props) |
| --- | --- | --- |
| `screen` | `list` · `detail` | list: 제목 「항목」 · 설명 한 줄 · 주 행동 「등록」. detail: 제목 「김담당」 · 배지 · meta · 보조 줄 |
| `cand` | `a` · `now` | a는 아래 질의대로 · now는 지금 틀 자료 |
| `icon` (판정 1) | `start` · `end` · `none` | 「등록」 `ButtonLink href={HERE("?at=new")} startIcon={<Plus aria-hidden />}` / `endIcon={<Plus aria-hidden />}` / 아이콘 없음. detail의 주 행동 「초대 다시 보내기」에도 `MailPlus`로 같은 자리 |
| `iconOn` (판정 2) | `primary` · `all` | primary: 주 행동에만 아이콘. all: 보조 `Button variant="outline" startIcon={<Copy aria-hidden />}` 「복제」 · `startIcon={<Printer aria-hidden />}` 등 줄 전체에 |
| `menu` (판정 3) | `label` · `dots` | label: `Menu label="상태 변경" placement="bottom end" defaultOpen={q.open === "menu"} trigger={<Button variant="outline" endIcon={<ChevronDown aria-hidden />}>상태 변경</Button>} sections={[{ id: "status", selectionMode: "single", items: STATUSES.map(s => ({ id: s, label: s, isSelected: s === "진행" })) }]}`. dots: 같은 `Menu`에 `trigger={<IconButton label="상태 변경" icon={<Ellipsis />} variant="outline" />}` |
| `danger` (판정 4) | `outline` · `ghost` · `menu` | outline: `Button variant="outline" tone="danger"` 「삭제」. ghost: `Button variant="ghost" tone="danger"`. menu: 「더보기」 `Menu`의 마지막 섹션 `{ id: "danger", items: [{ id: "delete", label: "삭제", tone: "danger" }] }`(섹션 사이 선은 `overlay-base.css:71`) |
| `over` (판정 5) | `all` · `count` · `narrow` | all: `ButtonGroup` 안에 보조 넷(「복제」 · 「인쇄」(`PrintButton`) · 상태 변경 메뉴 · 「삭제」) + 주 하나를 다. count: 보조 둘만 단추 · 나머지는 「더보기」 `Menu` 항목. narrow: count + `gap.css`의 `@container kui (max-width: 480px)`에서 `.demo-gap-wide-only`(보조 단추들)를 숨기고 `.demo-gap-narrow-only`(보조 모두를 담은 「더보기」)를 보임 — 주 행동은 늘 보임 |
| `more` (판정 6) | `text` · `dots` | text: `Menu label="더보기" trigger={<Button variant="outline" endIcon={<ChevronDown aria-hidden />}>더보기</Button>}`. dots: `trigger={<IconButton label="더보기" icon={<Ellipsis />} variant="outline" />}`(`RowMenu`의 `ghost` `xs`가 아니라 머리 크기 `md`) |
| `meta` (판정 7) | `wrap` · `cut` · `plain` | detail `meta`: wrap은 `<Wrap>{EMAIL} · #A-1001</Wrap>`(공통안 `.kui-page-sub` 끊기와 같은 값의 흉내) · cut은 `<Truncate>`로 한 줄 자름 · plain은 글 그대로(지금 — 넘침을 보임). `long=1`이면 `EMAIL`을 공백 없는 긴 주소(예: 64자)로 |
| `badge` (판정 8) | `icon` · `tone` | `PageHead badge={<StatusBadge tone="info" icon={MailPlus}>초대 대기</StatusBadge>}` / `icon` 없이(tone 기본) |
| `open` | `menu` · `more` | 그림용 — 해당 `Menu`에 `defaultOpen` |

- 그림: 지금 판정 HTML과 같이 라이트 · 다크 × 360 · 800 · 1280. 480 문턱(판정 5 다)은 800 · 1280에서는 단추 줄 · 360에서는 「더보기」 하나로 보여야 한다
- 확인할 것: `ButtonGroup` 안에 `Menu`를 둔 꼴은 잎이 이미 쓰는 조합(`item-detail.tsx:235-276`)이라 그대로 됨 · `PrintButton`이 `ButtonGroup` 안에서 테두리 꼴인지는 견본 `/parts/print-button`에서 먼저 볼 것(확인 못 함)

---

## G4 — 페이지 틀 · 배치 부품에 없는 「화면 폭 전체 띠 · 히어로」 자리 (조사 · 2026-12-07)

- 원문(`docs/D10-옮기기-빈틈.md` 28줄): 「G4 | 페이지 틀 · 배치 부품 | 화면 폭 전체 띠 · 히어로 자리, 「글 + 화면 끝까지 닿는 그림」 비율 | 웹 탈출 3(w-l3) · 임의 폭 4」
- 탈출 세는 기준(같은 문서 8줄): 「웹 15 = G1 8 · G4 3(w-l3 전체 폭 띠 `no-page-skeleton`) · 임의 폭 4(`no-arbitrary-width` — d-l1 배너 2 · w-l3 히어로 2)」
- 읽은 곳: kriedombu-ui `master` ea2d2fb(`components/templates/OverviewPage.tsx` · `DetailPage.tsx` · `SiteFrame.tsx` · `types.ts` · `components/layout/Container.tsx` · `Grid.tsx` · `components/photo/Photo.tsx` · `AspectRatio.tsx` · `components/lint/rules.ts` · `assembly.ts` · `assembly-fields.ts` · `components/styles/layout.css` · `templates.css` · `tokens.css` · `eslint.config.mjs` · `app/gap/[slug]/*` · `app/gap/gap.css` · `docs/권고-기록.md`) · 웹 보일러플레이트 master 3161ad3(읽기만) · 어드민 811c1ef 사본(G4 탈출 0 — grep으로 확인)
- 말: 「닫힌 꼴」 · 「열린 슬롯」은 G1 절의 뜻 그대로. **번짐(bleed)** = 쪽 폭(Container) 안의 내용이 좌우 여백을 넘어 화면 끝까지 닿는 것(Atlassian `Bleed` · Radix `Inset`의 말). **반쪽 번짐** = 한쪽(끝 쪽)만 화면 끝까지 닿는 것

### 1. 잎이 손수 만든 것

`kui-allow` grep 결과 — 문서의 G4 3 · 임의 폭 4와 같다.

| # | 어디(웹 보일러플레이트) | 탈출 | 잎이 그린 것(실제 마크업) | 원한 것 | 왜 패키지로 안 되는가 |
| - | --- | --- | --- | --- | --- |
| 1 | `components/presets/w-l3/home.tsx:39` (W-L3 첫 화면 — 주소 `/presets/w-l3`) | `no-page-skeleton` — `Container` | `section.relative.overflow-hidden.bg-(--band)`(전체 폭) > `Container` > `div.min-h-[24rem] lg:min-h-[26rem] py-12 flex items-center` > 글 칸(h1 줄 나눔 · `p` · 단추 둘 `ButtonLink primary/outline fullWidth="narrow"`) | 전체 폭 색 띠 안에서 글은 아래 `OverviewPage` 본문과 같은 왼쪽 선에 맞춤 | `SiteFrame`의 `main`은 폭을 묶지 않아(`templates.css:241-243` — `min-width:0`뿐) 띠 자체는 탈출 없이 그려진다. **글을 쪽 폭에 맞추려면 `Container`가 필요한데** `Container`는 `allowedIn: ["@templates"]`(`assembly-fields.ts:56` · `196`)라 틀 밖에서 쓰면 `no-page-skeleton`(`rules.ts:697-737`). 페이지 틀은 늘 `Container`로 감싸고(`OverviewPage.tsx:31` · `DetailPage.tsx:43`) 위아래 `--sec`를 넣어(`templates.css:4-10`) 띠를 틀 안에서 화면 끝까지 낼 길이 없다 |
| 2 | `w-l3/home.tsx:43` | `no-arbitrary-width` — `lg:w-[54%]` | 1의 글 칸(`max-w-xl` → lg에서 54% · `pr-10`) | 「글 + 끝까지 닿는 그림」의 글 쪽 몫 | `no-arbitrary-width`(`rules.ts:355-363` · `assembly.ts:280-286`)가 `w-[…]` 날 값을 막고, 대신 쓸 것(`WIDTH_REPLACES` — `assembly.ts:119-120`)에 비대칭 나눔이 없다. `Split layout="half"`는 50:50 · 부모 760부터(`Grid.tsx:98`)이고 **`Container` 안**이라 그림이 화면 끝에 닿지 못한다 |
| 3 | `w-l3/home.tsx:78` | `no-arbitrary-width` — `w-[42%]` | `div[aria-hidden].absolute.inset-y-0.right-0.hidden.w-[42%].lg:block` > `Photo src={null} ratio="fill" radius="none" placeholder="stripes"` | 그림이 `section`(= 화면) 오른쪽 끝까지 · 띠 높이 전체 · 모서리 없음 · 좁은 폭(lg 아래)에서는 숨김 | 그림 쪽 재료(`ratio="fill"` · `radius="none"` — `Photo.tsx:7-9` · `33-36`, D10 ①)는 이미 패키지에 있다. 빠진 것은 **그림 칸을 화면 끝에 붙이는 배치**뿐 |
| 4 | `w-l3/detail.tsx:41` (W-L3 상세 — 불러오는 중 · 오류) | `no-page-skeleton` — `Container` | `div.bg-(--band)` > `Container` > `div.min-h-[12rem] items-end py-10` > `p`(뒤로 글) → 아래 `DetailPage`(머리 없음) | 상태가 바뀌어도 띠 머리 자리를 그대로 둠(높이 흔들림 없음) | 1과 같음 — 띠 안 쪽 폭 맞춤에 `Container`가 필요 |
| 5 | `w-l3/detail.tsx:62` (W-L3 상세) | `no-page-skeleton` — `Container` | `section.bg-(--band)` > `Container` > `div.min-h-[16rem] lg:min-h-[18rem] py-10 lg:py-12` > 칩 줄(`li` 넷 — 아이콘 + 글 · `bg-surface` 알약) → `h1`(`--kui-t`) → `p`(머리글 · 부제) → 아래 `DetailPage`(머리 없음) | **페이지 머리(`PageHead`)를 전체 폭 색 띠에 얹음**(잎 주석 「사용자 판정 W-L3 색 띠 머리」) | 1과 같음. `DetailPage`의 머리 자리(`HeadSlot`)는 `Container` 안이라 띠를 깔 수 없다 |

같은 꼴 훑기에서 함께 본 것:

- **띠 색이 앱 변수다**: `--band`는 잎 `app/presets.css`가 프리셋마다 정한 날 색(w-l3 라이트 `#eef4ff` · 다크 `#19202b` — 859 · 948줄). 패키지 테마 역할에 「띠」는 없다(역할 목록 `components/lint/kui-names.json` 207줄 — `surface-secondary` · `accent-soft` 등). `bg-(--band)`는 `--kui-` 밖 변수라 지금 `no-raw-colors`가 짚지 않는다(추정 — 규칙 몸을 다 읽지는 않음)
- **글 크기**: 히어로 `h1`이 `--kui-t`(20 · 24 · 28)다. 잎 원본(2.25–3rem)이 t로 줄어든 것 — **G5와 함께 판정**
- **d-l1 임의 폭 2**(`d-l1/home.tsx:74` 사선 상자 88% · `:107` 걸친 그림 42%)는 `Rail itemSize="full"` 칸 **안**의 모양이라 화면 끝까지 닿는 번짐이 아니다 — **G6과 함께 판정**. G4 후보로는 걷히지 않는다
- **상세 띠의 칩 줄**(`detail.tsx:65-78`)은 손으로 그린 알약(`rounded-[calc(var(--radius)*2)] bg-surface px-4`)인데 테두리가 없어 `no-hand-surface`에 안 걸린다(규칙 설명 「둥근 모서리 + 테두리(그림자) + 안쪽 여백」 — `rules.ts:375-381`). `PageHeader`에는 칩 줄 자리가 없다(`badge` 하나 · `meta` 글 — `types.ts:19-33`). G4 범위 밖이라 적기만 한다
- **높이 값**: 히어로 `min-h-[24rem]`/`26rem` · 상세 `12rem`/`16rem`/`18rem` · `py-10`/`py-12`는 잎이 고른 값이다(`no-arbitrary-width`는 높이를 보지 않아 탈출로 안 셈)
- **이 레포 안 선례**: `docs/권고-기록.md` 90줄 「토큰 「첫 화면 칸(hero)」 대비 3쌍 — 이 패키지에 그 칸이 없어 대상 없음」. 황금 페이지(`golden/` 10)에도 첫 화면 · 띠 틀이 없다. 견본 앱에서 전체 폭 띠 꼴을 쓰는 곳은 없다(`components/` · `app/`에 `bleed` grep 0)
- 어드민: G4 탈출 0(811c1ef 사본 `kui-allow` 6줄은 모두 G2 · G3)

### 2. 레퍼런스

#### CSS 번짐 기법 — 이름 붙은 격자 줄
- Josh W. Comeau 「Full-Bleed Layout Using CSS Grid」 https://www.joshwcomeau.com/css/full-bleed/ — 세 열 `grid-template-columns: 1fr min(42rem, 100%) 1fr` · 자식은 모두 `grid-column: 2` · 번질 것만 `.full-bleed { width: 100%; grid-column: 1 / -1 }`. 좁은 폭 여백은 (가) 가운데 열에서 빼고 `gap` 또는 (나) 감싸개 `padding-inline` + 번질 것에 음수 `margin-inline`(글쓴이는 나를 고름). 아주 넓은 화면에서는 감싸개에 최대 폭을 다시 걸라고 적음
- Ryan Mulligan 「Layout Breakouts with CSS Grid」 https://ryanmulligan.dev/blog/layout-breakouts/ — 이름 줄 `[full-start] … [feature-start] … [popout-start] … [content-start] … [content-end] … [full-end]` · `--gap: clamp(1rem, 6vw, 3rem)` · `.content > * { grid-column: content }` · `.full { grid-column: full }`. **번짐 단계를 닫힌 이름(content · popout · feature · full)으로 고른다**
- Kevin Powell CodePen https://codepen.io/kevinpowell/pen/ByjJLRb — `[full-width-start] minmax(var(--padding), 1fr) [extra-wide-start] … [content-start] …` · **한쪽만 번지는 `.full-width-left-only { grid-column: full-width-start / content-end }`**(반쪽 번짐 선례). 검색 요약 · 펜으로만 확인 — 영상 원문은 확인 못 함
- MDN 「Layout using named grid lines」 https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_grid_layout/Layout_using_named_grid_lines — 이름 붙은 영역이 `*-start` · `*-end` 줄을 스스로 만든다
- 이 패키지에 대어 보면: `SiteFrame`의 `main`은 이미 화면 폭이라 `100vw`(세로 스크롤 막대 폭만큼 넘침) 없이 격자 줄만으로 번짐이 된다(추정 — 재지 않음)

#### Every Layout
- Cover https://every-layout.dev/layouts/cover/ · Frame https://every-layout.dev/layouts/frame/ — **본문이 유료라 못 읽음**(확인 못 함). 이 패키지가 이미 인용한 것은 Switcher(`Container.tsx:44` — 부모 폭 문턱)
- 같은 꼴의 공개 구현: Bedrock Layout `Cover` https://cdn.jsdelivr.net/npm/@bedrock-layout/cover@4.0.1/README.md — 「cover a predefined height on the screen and vertically center one child」 · `minHeight` 기본 100% · `variant: "default" | "stretch-content"`

#### Radix Themes — Section · Container · Inset
- Section https://www.radix-ui.com/themes/docs/components/section — 「Denotes a section of page content」 · `size` 1–4(기본 3). 값(소스 https://raw.githubusercontent.com/radix-ui/themes/main/packages/radix-ui-themes/src/components/section.css): 위아래 1 = `--space-5`(24) · 2 = `--space-7`(40) · 3 = `--space-9`(64) · 4 = `80px × scaling`. **이 패키지 `--kui-space-1…9`(4–64 — `tokens.css:19-27`)가 Radix 단계와 같아 1–3은 그대로 쓸 수 있다.** Section은 배경 · 폭을 갖지 않음(폭은 Container 몫)
- Container https://www.radix-ui.com/themes/docs/components/container — 「Constrains the maximum width of page content」 · size 1 448 · 2 688 · 3 880 · 4 1136(기본). 이 패키지는 page 1200 · wide 880 · text 688 · form 448(`tokens.css:7-10`) — Radix 4만 다름. 좌우 여백은 Container가 넣지 않음(이 패키지는 `--kui-gut`을 넣음 — `layout.css:10`)
- Inset https://www.radix-ui.com/themes/docs/components/inset — 「Applies a negative margin to allow content to bleed into the surrounding container」 · `side` · `clip`. 카드 끝까지 닿는 그림 예. 이 패키지 `Photo radius="none"`이 이미 이 근거를 적음(`Photo.tsx:9`)

#### Carbon — 2x Grid · Lead space
- 2x Grid 개요 https://carbondesignsystem.com/elements/2x-grid/overview/ — 비율 「1:1, 2:1, 2:3, 3:2, 4:3, 16:9」 · 「When sizing boxes, constrain dimensions to one of the aspect ratios shown below whenever possible」 · 바깥 여백은 단계 안에서 고정(sm 0 · md–xlg 16 · max 24 · max 1584)
- 2x Grid 쓰는 법 https://carbondesignsystem.com/elements/2x-grid/usage/ — 「the container, not the type, hangs 16px into the gutter」 · 「type never hangs into the gutter」 — **그릇 · 그림은 번질 수 있고 글은 늘 격자 열에 선다.** max(1584) 위에서 editorial · product는 최대 폭을 지킴
- Carbon for IBM.com 제작 안내(검색 요약 — https://github.imc.re/carbon-design-system/carbon-for-ibm-dotcom-website/wiki/Carbon-for-IBM.com-Production-guidelines): 「16:9, 4:3, 3:2, 2:1, 1:1」 · Lead space 「tall-with-image」 스토리가 있음. **Lead space 공식 쓰는 법(글 열 수 · 그림 비율 · 좁은 폭 순서)은 404 · 접근 막힘으로 확인 못 함**

#### Primer Brand — Hero · River · Section
- Hero https://primer.style/brand/components/Hero · React https://primer.style/brand/components/Hero/react — 「spans the full width of the viewport」 · 조립 자식이 정해짐(`Hero.Label` · `.Heading`(기본 `h1` — 「changing the heading level … may impact accessibility」) · `.Description` · `.ButtonGroup`(둘까지 — 첫째 primary · 둘째 secondary) · `.Image`). `align: "start" | "center"`(기본 start — 「an image can sit on the right」) · `Hero.Image position: "block-end" | "inline-end" | "inline-start"`(기본 **block-end** = 글 아래). 설명 글 대비 4.5:1 · 배경 그림 위에는 muted 금지
- River https://primer.style/brand/components/River · React https://primer.style/brand/components/River/react — 글 + 그림 나란히. **`imageTextRatio: "50:50" | "60:40"`(기본 50:50 — 「Use 60:40 only when the visual needs more space or emphasis」)** · `align: "start" | "end" | "center"` · `River.Visual fillMedia`(기본 true) · `rounded`(기본 true) · `padding="none"`이면 모서리도 없앰
- Section https://primer.style/brand/components/Section/react — `paddingBlockStart/End: "none" | "condensed" | "normal" | "spacious"` · `backgroundColor: "default" | "subtle" | 값` · `fullWidth` · `rounded`. 「Use different backgrounds and paddings to visually differentiate different sections」 — **전체 폭 띠 = 닫힌 여백 단계 + 닫힌 바탕 이름**

#### Shopify Polaris — MediaCard
- 소스 https://raw.githubusercontent.com/Shopify/polaris/main/polaris-react/src/components/MediaCard/MediaCard.module.css — 기본(medium) 그림 `flex-basis: 40%` · 글 60% · `size="small"` 그림 33% · 글 67% · `portrait`(세로) · `md-down`에서 세로로 쌓음. 「Use when vertical screen space is not limited or when the video card is the page's primary content」(검색 요약). 카드 안 나눔이라 화면 끝 번짐은 없음

#### Atlassian · GOV.UK · Material 3
- Atlassian `Bleed` https://atlassian.design/components/primitives/bleed/examples — 「A bleed controls negative whitespace in layouts」 · `inline` · `block` · `all`에 **간격 토큰만**(`space.050` …) — 부모 여백만큼 번짐. 화면 끝까지 번지는 꼴이나 첫 화면 부품은 찾지 못함(grid 문서는 스크립트 페이지라 못 읽음)
- GOV.UK 디자인 시스템 — 부품 37 https://design-system.service.gov.uk/components/ · 패턴 30 https://design-system.service.gov.uk/patterns/ 에 hero · masthead · 전체 폭 띠가 **없다**(가장 가까운 것은 「Panel」 확인 상자 · 「Phase banner」)
- Material 3 — carousel 지침 https://m3.material.io/components/carousel/guidelines 은 본문을 못 읽음. 보조 https://developer.android.com/develop/ui/compose/components/carousel : Hero 「Highlights one large image … and provides a peek of what's next」 · Full-screen 「Shows one edge-to-edge large item at a time」 — 넘김 부품의 몫(이 패키지 `Rail`)이라 G4 자리와는 다름

#### 접근성 공통(WCAG 2.2)
- 1.4.10 Reflow https://www.w3.org/WAI/WCAG22/Understanding/reflow.html — 320에서 두 방향 스크롤 없이. 「the sections of content stack vertically」(글 · 사진 나란히 → 한 열로 쌓는 예) — 좁은 폭에서 쌓거나 숨겨도 통과
- 1.4.3 대비 4.5:1 — 띠 바탕 위 글 · 링크(이 레포 선례: `--link`가 `accent-soft` 위 4.39라 머리 판 링크를 `tone="inherit"` — `권고-기록.md` 299줄)
- 1.1.1 — 장식 그림은 `alt=""`(잎은 그림 칸에 `aria-hidden`)
- 랜드마크: 히어로는 `section aria-labelledby=h1` — h1은 쪽에 하나(Primer Hero 기본 h1)

#### 정리 — 레퍼런스끼리 같은 것
1. 번짐은 **닫힌 이름 단계**로 고른다(Mulligan content · popout · feature · full / Atlassian Bleed 간격 토큰 / Primer Section `fullWidth`). 아무 폭 값을 받는 곳은 없다
2. **글은 쪽 열에, 그릇 · 그림만 번진다**(Carbon 「type never hangs」 · Comeau 가운데 열 · Powell left-only)
3. 글 : 그림 비율은 **열거형 두셋**(Primer 50:50 · 60:40 / Polaris 60:40 · 67:33). 비율 토큰도 닫힌 목록(Carbon 1:1 · 2:1 · 2:3 · 3:2 · 4:3 · 16:9)
4. 띠 = **닫힌 여백 단계 + 닫힌 바탕 이름**(Primer Section · Radix Section size)
5. 첫 화면 부품은 **조립 자리가 정해진 꼴**(Primer Hero — Label · Heading h1 · Description · ButtonGroup 둘 · Image)
6. 좁은 폭 그림 자리: Primer Hero 기본은 글 아래(block-end) · WCAG Reflow 예도 한 열로 쌓음. **좁은 폭에서 그림을 숨기는 규칙은 레퍼런스에서 찾지 못함**(잎 판정뿐)

### 3. 후보

공통(셋 모두): 띠 바탕은 테마 역할 이름 열거형(앱 날 색 `--band`를 걷음) · 위아래 여백은 Radix Section 단계(`--kui-space-7` · `--kui-space-9`) · 그림은 `Photo ratio="fill" radius="none"` 그대로 · 나란히 → 쌓기 문턱은 띠 칸 폭(컨테이너 질의 — 기존 `CollapseBelow` 값).

| | 가. 페이지 틀에 닫힌 자리(자료) | 나. 배치 부품 `Band`(열린) | 다. `Container` 번짐 꼴 |
| --- | --- | --- | --- |
| API | `OverviewPage`에 `hero?: { title: string \| readonly string[]; text?: string; actions?: readonly PageAction[](둘까지 — primary · outline); media?: { src: string \| null; alt: string }; tone?: BandTone }` — `header`와 둘 중 하나(형 시험 `@ts-expect-error`) · 머리를 받는 틀 넷(List · Detail · Form · Overview)의 `header`에 `band?: BandTone`(머리 줄을 전체 폭 띠에) | `Band`(`tone` · `space: 7 \| 9` · `children: ReactNode`) — 안에서 스스로 `Container`를 연다 · 덧꼴 `Band.Split`(`ratio` 열거형 · `media` 자료 — 그림은 끝 쪽으로 반쪽 번짐). 놓이는 곳은 셸 틀 `main` 바로 아래(`allowedIn: ["@frame"]` · `mustNotContain: ["@page"]`) | `Container`를 이름 줄 격자(`full` · `content`)로 바꾸고 페이지 틀 `children` 안에서 `<Bleed>`(전체) · `<Bleed side="end">`(반쪽)로 화면 끝까지 |
| 그리기 | 틀이 띠 · 쪽 폭 맞춤 · 글 칸 · 그림 칸 · 쌓기를 모두 그림. 틀 뿌리가 `Container` 하나에서 [띠 + `Container`]로 바뀜(띠는 틀 맨 위 — 위 `--sec` 틈 없음) | 앱이 `Band`를 틀 앞 · 사이에 둠. 띠 안 글은 앱이 그림(`PageHead` 등 부품) | 앱이 틀 본문 안에서 아무 자식을 번지게 함. 틀 위 `--sec`(`templates.css:9`) 때문에 맨 위 띠는 머리글과 틈이 생김 → 첫 자식이면 위로도 번지는 규칙이 더 필요 |
| 원칙 1(시스템이 정함) | 맞음 — 잎은 글 · 주소 · 그림 주소 · 열거형만 | 반쯤 — 띠 · 비율은 시스템, **띠 안 내용은 앱** | 어긋남 — 번질 자리 · 횟수를 앱이 정함 |
| 원칙 2(레퍼런스) | Primer Hero(자리 정해진 조립) · Primer Section 닫힌 단계 · Carbon 「type never hangs」 · D10 ④ 「행동 자리는 자료」 | Primer Section(노드를 받는 띠) · Mulligan 이름 단계 | Comeau · Mulligan · Powell(번짐 클래스) · Atlassian Bleed · Radix Inset |
| 조립 흔들림(아무 데서나 전체 폭 · 임의 폭) | **막음** — 번짐은 틀 자리 둘에만. `no-page-skeleton` · `no-arbitrary-width`는 지금 그대로 엄격 | 반쯤 — 자리는 `main` 바로 아래로 묶을 수 있으나(매니페스트 `allowedIn`) 몇 번이든 · 안은 아무 내용(손 표면 · 임의 폭이 띠 안으로 다시 들어올 수 있음) | 못 막음 — 모든 페이지 틀 안 아무 깊이에서 번짐 |
| 걷히는 웹 탈출 | **5** — `no-page-skeleton` 3(home 39 · detail 41 · 62) + 임의 폭 2(home 43 · 78) | `Band.Split`까지 넣으면 **5** · `Band`만이면 3 | `Bleed side="end"` + 나눔 열거형까지면 5 · 번짐만이면 3 |
| 바뀌는 모양 | 띠 색이 앱 `--band` → 테마 역할 · 높이 · 위아래 여백이 잎 값(`min-h-[24rem]` · `py-12` …) → Radix 단계 · 글 : 그림이 54:42 → 열거형 · 히어로 글 크기는 G5 판정을 따름 | 가와 같음(띠 안 글은 잎 모양 그대로) | 가와 같음 + 맨 위 틈 |
| 검사 | 형 시험(`hero` ↔ `header` 둘 중 하나 · 행동 셋 이상) · 렌더 검사가 띠 안을 앎 · 그림 기준 조각(비율 × 쌓기) | 매니페스트 `allowedIn` · 띠 안은 지금 린트 그대로 | 번짐 횟수 · 깊이를 재는 새 렌더 검사가 필요(근거 없음) |

### 4. 권고

**가(페이지 틀에 닫힌 자리)** 를 권고한다 — `OverviewPage.hero`(첫 화면) + 머리를 받는 틀의 `header.band`(띠 머리).

까닭:
1. 원칙 1 — 잎이 고르는 것이 글 · 주소 · 열거형뿐이다. 나 · 다는 탈출을 「합법 자리」로 옮길 뿐 띠 안 모양 · 번질 자리를 앱이 정한다
2. 원칙 2 — 레퍼런스 모두가 번짐을 닫힌 이름 단계로 고르고(정리 1), 글은 쪽 열에 둔다(정리 2). 첫 화면을 부품으로 주는 유일한 곳(Primer Hero)이 자리 정해진 조립이다(정리 5)
3. 이 패키지 선례와 한 꼴 — D10 ④ 「틀은 영역 이름을 닫고, 크기는 열거형만」(`types.ts:1-3`) · 「행동 자리는 자료」(`PageAction`) · G1 권고 A(닫힌 꼴). 히어로 행동은 `PageAction`을 그대로 다시 쓴다
4. 에이전트 조립 흔들림 — 번짐이 틀 자리 둘에만 있어 `no-page-skeleton` · `no-arbitrary-width`를 하나도 늦추지 않는다. 나 · 다는 「전체 폭」을 열린 조립으로 내줘 같은 탈출이 다른 모양으로 돌아올 길을 남긴다
5. 탈출 5를 걷는다(d-l1 2는 G6 몫)
6. 그림 재료(`Photo ratio="fill" radius="none"`)와 여백 단계(`--kui-space-7` · `9` = Radix Section 2 · 3)가 이미 있어 새 값을 지어내지 않는다

구현 때 걸리는 것(판정 뒤):
- 틀 뿌리 꼴이 바뀜 — 지금 `Container`가 뿌리이고 `domProps(rest)`는 안쪽 `div.kui-page`에 붙는다(`OverviewPage.tsx:31-32`). 띠를 틀 맨 위에 두려면 뿌리를 [띠 + `Container`] 둘로 — `data-slot` 자리 · 그림 기준 조각이 바뀜
- `hero.title`이 쪽의 h1 — `header`와 함께 받지 않는다(h1 하나)
- 반쪽 번짐은 이름 줄 격자(`[full-start] minmax(var(--kui-gut),1fr) [content-start] … [media-start] … [content-end] minmax(var(--kui-gut),1fr) [full-end]` — 그림 칸 `media-start / full-end`)로. `main`이 이미 화면 폭이라 `100vw`를 쓰지 않는다

### 5. 근거 없음 · 확인 못 함

- **근거 없음**: 좁은 폭에서 그림을 **숨기는** 갈래 — 레퍼런스(Primer Hero block-end · WCAG Reflow 예)는 쌓는다. 숨김은 잎 W-L3 판정뿐
- **근거 없음**: 히어로 최소 높이를 화면 높이 비율로(잎 원본 주석 「화면 높이의 2/3」 — `w-l3/home.tsx:2`). 공개 구현은 Bedrock Cover 기본 100% · 다른 값은 찾지 못함
- **근거 없음**: 띠 색 역할 — 레퍼런스는 「subtle」(Primer Section) 같은 이름만 주고 우리 역할(`surface-secondary` · `accent-soft`) 중 어느 것인지는 판정 몫
- **확인 못 함**: Every Layout Cover · Frame · Center 본문(유료) · Carbon for IBM.com Lead space 쓰는 법(404 · 막힘) · Material 3 · Atlassian grid 지침 본문(스크립트 페이지) · Kevin Powell 영상 원문(펜 · 검색 요약만)
- **확인 못 함**: Polaris MediaCard `md-down`의 픽셀 값 · Primer River 좁은 폭 쌓는 순서(문서에 없음)
- **확인 못 함**: 탈출 수는 파일 grep으로 셈(3 · 4 — 문서와 같음). 잎에서 `kriedombu-ui check` 탈출 장부를 돌려 보지 않음
- **추정**: `bg-(--band)`가 `no-raw-colors`에 안 걸리는 것(규칙 몸 일부만 읽음) · 아주 넓은 화면(1920)에서 잎 히어로 글 끝(약 1007)과 그림 시작(약 1114)이 겹치지 않는 것(계산만 — 재지 않음)
- 원문 밖이지만 걸린 것: 상세 띠의 칩 줄(손 알약 · `PageHeader`에 자리 없음)은 G4 밖 — 어느 빈틈(G8–G12 부품 세부?)에 드는지 확인 못 함

### 판정 항목과 그리는 법

#### 판정 항목(모양 — 원칙 3 · 하나씩)

| # | 항목 | 후보 | 권고 |
| - | --- | --- | --- |
| 1 | 자리 꼴(설계) | 가 틀의 닫힌 자리 · 나 배치 부품 `Band` · 다 `Container` 번짐 | 가(4절) — 그림으로는 가 · 나가 같아 보이고 다만 맨 위 틈이 보임 |
| 2 | 글 : 그림 비율(넓은 폭) | 50:50(Primer River · Hero 기본) · **60:40**(Polaris MediaCard 기본 — 잎 54:42(+틈 4)에 가장 가까움) · 40:60(Primer 「visual needs more emphasis」) | 60:40 — 잎이 판정받은 모양과 가장 가깝고 레퍼런스 값 |
| 3 | 좁은 폭 그림 자리 | 숨김(잎 W-L3 · 근거 없음) · 글 아래 쌓음(Primer Hero block-end · WCAG Reflow 예 — 16:9) · 글 위 쌓음 | 글 아래(16:9). 숨김을 고르면 「장식 그림(`alt=""`)만 숨김」으로 좁힘 |
| 4 | 나란히 시작 폭(띠 칸 폭) | 760(`Split half` 기존 문턱) · 1024(잎 `lg` · 셸 메뉴 문턱) | 760 — 새 수 없음 · 칸 폭 기준(G1 권고 4와 같은 생각) |
| 5 | 띠 바탕 역할 | `surface-secondary`(중립 — `FocusPage` 옆 판 선례 `templates.css:95`) · `accent-soft`(/guide 머리 판 선례 · 잎 `--band`가 강조 옅은 색) · 띠 없음(쪽 바탕) | `accent-soft` — 잎 색과 가장 가깝고 선례 있음. 안의 링크는 `tone="inherit"`(4.39 — 대비 다시 잼) |
| 6 | 히어로 위아래 여백 · 높이 | Radix Section 2(`--kui-space-7` 40) · Radix Section 3(`--kui-space-9` 64) · 화면 높이 2/3(잎 원본 · 근거 없음) | Section 3(64) — 내용 높이 + 64, 최소 높이 없음 |
| 7 | 띠 머리(상세 · 목록) 위아래 여백 | 틀 값 `--sec`(24 · 32 · 40 — 띠 밖 본문과 같음) · Radix Section 2(40) | `--sec` — 틀 안 간격 하나로 |
| 8 | 아주 넓은 화면(1584 위)의 그림 | 화면 끝까지(잎과 같음 · Comeau 기본) · 띠 전체를 1584에서 멈춤(Carbon max · Comeau 「add a max-width」) | 화면 끝까지 — G4의 뜻(끝까지 닿는 그림) |
| — | 히어로 글 크기 | G5와 함께 판정 | — |
| — | d-l1 사선 상자 · 걸친 그림 | G6과 함께 판정 | — |

#### 판정 페이지에서 지금 부품으로 그리는 법

자리: G1 · G14와 같은 판정 쪽(검토 모드만 · `app/gap/` — `eslint.config.mjs:129-136`의 조립 린트 밖이라 `Container`를 그대로 씀).

- `app/gap/[slug]/slugs.ts:2` — `GAP_SLUGS`에 `"g4"` · `app/gap/[slug]/gap-demo.tsx` — `if (slug === "g4") return <G4 q={q} />` · 새 파일 `app/gap/[slug]/g4.tsx`(`"use client"` · 머리 주석에 질의 목록)
- 셸: **진짜 `SiteFrame`**(G1과 달리 셸을 손으로 펴지 않음 — `main`이 이미 화면 폭임을 그대로 보임) · `NextNavLocation`으로 감쌈 · `nav`는 `HERE()` 주소 셋 · `footer.lines` 둘
- 그림: 견본 자산이 없다(`public/`은 `.gitkeep`뿐 · `app/icon.svg`만) → `Photo src={null} alt="" ratio="fill" radius="none" placeholder="stripes"`(잎과 같음). `?media=tone`이면 `placeholder="tone" seed="견본"`(색 칸 — 다크 그림 대조용). 좁은 폭 쌓기에서는 `Photo ratio="16:9" radius="none"`
- 질의(G1 `pick` 꼴 — 모르는 값은 첫째):
  - `scene=home|detail` — 첫 화면(히어로 + 아래 `OverviewPage width="page"` 판 셋) / 상세(띠 머리 + 아래 `DetailPage` 판 둘 · `aside` 판 하나)
  - `way=slot|band|bleed` — 판정 1. `slot` · `band`는 같은 그림(띠를 틀 앞 형제로) · `bleed`는 띠를 `OverviewPage` `children` 첫 자식으로 넣고 `.demo-gap-bleed`로 번지게 해 위 `--sec` 틈을 보임
  - `ratio=60|50|40` — 판정 2(글 몫 %)
  - `narrow=below|hide|above` — 판정 3
  - `from=760|1024` — 판정 4
  - `tone=accent|subtle|none` — 판정 5(`accent-soft` · `surface-secondary` · 바탕 없음)
  - `pad=9|7|screen` — 판정 6(64 · 40 · `calc(var(--kui-screen-h) * 2 / 3)` 최소 높이)
  - `headpad=sec|7` — 판정 7(scene=detail)
  - `guide=1` — 쪽 열 왼쪽 선(아래 본문 `Container` 안쪽 선)에 1px 세로 점선 — 히어로 글 시작이 본문과 같은 선인지 보는 표시
  - `state=ready|loading` — scene=detail에서 `DetailPage loading` · 띠 머리는 `header.isHidden`이 아닌 `parentLink`만(잎 detail.tsx:40-49 꼴)
- 히어로 조합(`scene=home`): `<section className="demo-gap-hero" data-tone data-ratio data-from data-narrow data-pad aria-label="첫 화면">`(`PageHead`의 `domProps`는 뿌리에 붙어 h1에 id를 줄 수 없으므로 `aria-labelledby` 대신 이름 — 틀에 넣을 때는 h1 id로) > `<div className="demo-gap-hero-text">` > `PageHead title="견본 상점 새 상품" level={1}`(글 크기는 t 그대로 · G5) + `description` + `ButtonGroup`(`ButtonLink` primary 「상품 보기」 · outline 「견적 요청」 — `fullWidth="narrow"`) · 형제 `<div className="demo-gap-hero-media">` > `Photo`
- 띠 머리 조합(`scene=detail`): `<section className="demo-gap-band" data-tone data-pad>` > `Container` > `PageHead`(`parentLink={{ href: HERE("?scene=detail"), label: "상품 목록" }}` · `title` · `description` · `meta` · `badge={<StatusBadge …/>}`) → 아래 `DetailPage`(header 없음 · `aside`에 `Panel`)
- `app/gap/gap.css`에 더할 이음(값은 모두 토큰 · 이름 줄 격자 — 판정 뒤 틀 CSS로 옮기며 걷는다):
  - `.demo-gap-band` · `.demo-gap-hero`: `background: var(--accent-soft)` · `[data-tone="subtle"]` → `var(--surface-secondary)` · `[data-tone="none"]` → `transparent` · `padding-block: var(--kui-space-9)` · `[data-pad="7"]` → `var(--kui-space-7)` · `[data-pad="screen"]` → `min-height: calc(var(--kui-screen-h) * 2 / 3)` · `.demo-gap-band[data-pad="sec"]` → `var(--kui-sec)`
  - `.demo-gap-hero`: `container: demo-gap-hero / inline-size` · `display: grid` · `--c: min(var(--kui-page-max), 100%) - 2 * var(--kui-gut)`(쪽 열 폭) · `grid-template-columns: [full-start] minmax(var(--kui-gut), 1fr) [content-start] minmax(0, calc((var(--c)) * var(--t))) [media-start] minmax(0, calc((var(--c)) * (1 - var(--t)))) [content-end] minmax(var(--kui-gut), 1fr) [full-end]` · `--t: 0.6`(`[data-ratio="50"]` 0.5 · `[data-ratio="40"]` 0.4). 글 칸 `grid-column: content-start / media-start` · `padding-inline-end: var(--kui-gut)` · 그림 칸 `grid-column: media-start / full-end` · `margin-block: calc(var(--kui-space-9) * -1)`(띠 위아래 끝까지 — `check:overrides` · `check:outer-margin`이 이 판정 CSS를 보면 `kui-allow` 이유 줄)
  - 쌓기: `@container demo-gap-hero (width < 760px)`(`[data-from="1024"]`이면 1024 — 컨테이너 질의는 data 값으로 못 갈라 두 규칙 · `:where([data-from="760"])` 묶음) → `grid-template-columns: [full-start] var(--kui-gut) [content-start] 1fr [content-end] var(--kui-gut) [full-end]` · 그림 칸 `grid-column: full-start / full-end` · `narrow=hide` → `display: none` · `above` → `order: -1` · 그림 비율은 `Photo ratio`를 좁은 폭 판(16:9)으로 바꿀 수 없어 그림 칸에 `aspect-ratio: 16 / 9`를 주고 `Photo ratio="fill"` 그대로
  - `.demo-gap-bleed`(way=bleed): `margin-inline: calc(50% - 50cqi)`는 `Container`가 `container: kui`를 열어 `cqi`가 쪽 폭이 됨 → 판정 쪽에서는 `margin-inline: calc((100% - 100vw) / 2)`로 흉내(세로 스크롤 막대 폭만큼 넘칠 수 있음 — 판정 그림에서 가로 넘침이 보이면 그것도 다의 흠으로 적음)
  - `.demo-gap-guide`(guide=1): 아래 `OverviewPage`의 `Container` 안쪽 왼쪽 선과 같은 `left` — `position: absolute; inset-block: 0; inset-inline-start: max(var(--kui-gut), (100% - var(--kui-page-max)) / 2 + var(--kui-gut)); border-inline-start: 1px dashed var(--muted)` · 띠 · 본문을 감싼 `div`에 `position: relative`
- 찍을 그림(묶음 1과 같은 판): 라이트 · 다크 × 360 · 800 · 1280. 항목마다 기본(`scene=home&ratio=60&narrow=below&from=760&tone=accent&pad=9`)에서 그 질의 하나만 바꾼 판 — 판정 2 셋 · 3 셋(360) · 4 둘(800) · 5 셋 · 6 셋 · 7 둘(detail) · 8은 1920 한 장 더(아주 넓은 화면 — 묶음 1 판에 없는 폭) · 판정 1은 `way=bleed` 한 판
- 이 판정 쪽은 그림을 찍지 않았다 — 위 모양은 모두 **추정**(브라우저로 재지 않음)

---

## G5 — 글 크기 토큰에 `--kui-t`보다 큰 표시 단계가 없음 (조사 · 2026-12-07)

- 원문(`docs/D10-옮기기-빈틈.md` 29줄): 「G5 | 글 크기 토큰 | `--kui-t`보다 큰 표시 단계 | 웹 히어로 2.25–3rem 글이 t로 줄어듦」
- 읽은 곳: kriedombu-ui `master` ea2d2fb(`components/tokens/source.mjs` · `components/tokens/tokens.json` · `components/styles/tokens.css` 50-160 · `text.css` · `card.css` · `notice.css` 464 · `photo.css` 133-166 · `components/text/PageHead.tsx` · `components/lint/assembly.ts` 287-296 · `components/lint/rules.ts` 176-190 · 364-373 · `docs/decisions.md` 86 · 87 · 131 · `docs/S0-기준.md` · `docs/규칙.md` 578 · 590 · 863 · `docs/권고-기록.md` 297 · 418 · `app/gap/**`) · 웹 보일러플레이트 `master` 3161ad3(읽기만 — 옮기기 커밋 98f27d2 · 그 앞 135f760 · `docs/decisions.md` 14)
- 이웃 빈틈: 히어로 띠 자리(G4) · 배너 표지 글(G6)과 겹치는 곳은 「G4/G6과 함께 판정」으로만 적는다
- 이 글의 값은 코드 · 공식 문서를 읽고 셈한 것이다. 브라우저로 재지 않았다 — 셈한 값은 「셈」, 재지 않은 판단은 「추정」으로 적는다

### 1. 잎이 손수 만든 것 · 잃은 것

#### 1-1. 패키지의 지금 글 크기 단계(모두 밀도별 · px)

원본 `components/tokens/source.mjs` 16-23(DTCG `dimension` px — `tokens.json` `density.<밀도>.t`):

| 토큰 | 촘촘(기본) | 보통 | 넉넉 | Radix 단계(값이 같은 것) | 굵기를 쓰는 곳 |
| --- | --- | --- | --- | --- | --- |
| `--kui-t` / `-lh` | 20 / 28 | 24 / 30 | 28 / 36 | 5 · 6 · 7 | 쪽 제목 `.kui-page-title`(text.css 61 · `--kui-weight-title` 700) · `Prose h2`(401) · 큰 값(`Price lg` 166 · `StatTiles` card.css 568) |
| `--kui-s` / `-lh` | 16 / 24 | 18 / 26 | 20 / 28 | 3 · 4 · 5 | 절 제목 `.kui-section-title`(text.css 121 · 600) · `Banner` 제목(card.css 175) |
| `--kui-b` / `-lh` | 14 / 20 | 16 / 24 | 16 / 24 | 2 · 3 · 3 | 본문 |
| `--kui-x` / `-lh` | 12 / 16 | 14 / 20 | 14 / 20 | 1 · 2 · 2 | 보조 |

- 굵기는 밀도와 상관없는 셋: `--kui-weight-title` 700 · `-strong` 600 · `-control` 500(tokens.css 15-17). **자간 토큰은 없다** — `letter-spacing`은 패키지에 두 곳뿐(`notice.css` 467 오류 쪽 숫자 −0.02em · `input.css` 1169 0)
- **반응형 글 크기는 없다** — `font-size`에 `clamp()` · `vw` · 미디어 · 칸 질의를 쓴 곳 0(git grep). 폭에 따라 바뀌는 것은 밀도(앱이 고름)뿐. 예외 둘: `photo.css` 157 · 166 표지 글 `10cqw` · `7cqw`(칸 폭 비례 — G6과 함께 판정) · `notice.css` 464 오류 쪽 숫자 `calc(var(--kui-t) * 4)`(80/96/112 · 줄 1)
- 제목 부품: `PageHead`는 `level`(h1–h6)만 받고 「크기는 그대로」(`PageHead.tsx` 16-17) — 늘 `--kui-t`. `SectionHead`는 늘 `--kui-s`. 크기를 고르는 `Heading` · `Text` 부품은 아직 없다(D14 몫 — 아래 결정 125)
- 린트 `no-raw-font-size`(`components/lint/rules.ts` 364-373 · 판정 `assembly.ts` 288-296): `text-xs` … `text-9xl` · `text-[13px]` · `text-[1.1rem]` · `text-(length:--앱변수)`를 막고 `text-(length:--kui-*)`는 넘긴다(권고-기록 418 「D10 ② 글 크기 규칙」)

정해진 근거(결정 기록 인용):

- `docs/decisions.md` 87 — 「S0 주 레퍼런스 Radix Themes 3.2.1 · Carbon은 후보에서 뺌(쓰는 규칙은 남김)」(사용자 「근데 carbon은 진짜 못생겼다 빼자.」 · 「radix 좋다」)
- `docs/decisions.md` 86 — 「S0 토큰 미리보기 승인 — 추정 짝 1-6은 지금 값 그대로」 · `docs/S0-기준.md` 4절 「크기 단계는 Radix 그대로, 역할 28개 × 밀도 3. 짝을 정한 것은 「추정」으로 적음」
- `docs/decisions.md` 131(= 결정 125 · `docs/규칙.md` 863) — 「D10 ②에 날 글자 크기 class 금지(→ `Text`) … D14에 타이포그래피 토큰(글꼴 · 크기 · 줄 높이 · 밀도별)을 `tokens.json`에 … `Text` · `Heading` 부품(크기는 단계 이름만 — Radix Themes · 모양은 원칙 3대로 하나씩)」
- `docs/권고-기록.md` 297(D4 소개 쪽 시안) — 「큰 제목은 넉넉 밀도의 t 28 — 더 큰 제목 토큰은 없음」: 이 빈틈이 이 레포 안에서도 이미 한 번 걸렸다

#### 1-2. 잎이 잃은 것(웹 보일러플레이트 · 커밋 98f27d2 「날 글 크기 → 밀도 토큰」)

잎 결정(`docs/decisions.md` 14): 「`text-xl` 이상 · 1.35rem 이상 → `--kui-t`. 반응형 크기 덧(`md:text-4xl` 등)은 걷음 — 밀도 토큰 넷 위의 표시 단계가 패키지에 없다(빈틈 목록)」. 잎 앱 밀도는 `data-density="compact"`(`app/layout.tsx` 75) → 지금 값은 모두 **20 / 28**이다. 값은 Tailwind 4.3.3 theme(`4xl` 2.25rem · `5xl` 3rem · `tracking-tight` −0.025em · `leading-tight` 1.25 · `leading-snug` 1.375).

| # | 자리(옮기기 전 135f760 → 지금 master) | 전: 크기(좁음 → 넓음) · 줄 · 굵기 · 자간 | 지금 | 줄어든 비율(넓은 폭) |
| - | --- | --- | --- | --- |
| 1 | W-L3 첫 화면 히어로 h1 `w-l3/home.tsx:47` → `:48` | 36 → 48(`lg` 뷰포트 1024) · 1.18 · 700 · −0.025em | 20 · 1.18 · 700 · −0.025em | 48 → 20(42%) |
| 2 | W-L3 상세 띠 h1 `w-l3/detail.tsx:83` → `:82` | 36 → 48(`lg:text-5xl`) · 1.15 · 700 · −0.025em | 20 · 1.15 | 42% |
| 3 | W-L3 목록 쪽 h1(가운데) `w-l3/list.tsx:62` → `:50` | 36 → 48 · 1.25 · 700 · −0.025em | 20 · 1.25 | 42% |
| 4 | W-L3 큰 절 제목 h2 `w-l3/home.tsx:105` → `:107` · `w-l3/detail.tsx:186` → `:197` | 28 → 36 · 1.25 · 700 · −0.025em | 20 · 1.25 | 56% |
| 5 | W-L3 절 제목 h2 `w-l3/home.tsx:145` → `:149` | 28 · 1.25 · 700 · −0.025em | 20 | 71% |
| 6 | D-L1 상세 h1 `d-l1/detail.tsx:45`(그대로 45) · 목록 · 내 쪽 h1 `d-l1/list.tsx:27` · `d-l1/me.tsx` | 28 → 32(`md`) · 1.375 · **500** · −0.025em / 32 · 1.25 · 500 | 20 | 63% |
| 7 | D-L3 상세 h1 `d-l3/detail.tsx:44` → `:41` | 25.6 → 30.4(`md`) · 1.375 · 700 | 20 | 66% |
| 8 | D-L1 배너 제목 `d-l1/home.tsx:82` → `:80` | 23.2 → 27.2 · 1.375 · 500 | 20 | **G6과 함께 판정** |
| 9 | 히어로 보조 글 `w-l3/home.tsx:56` → `:57` | `text-lg` 18 · 1.625 | `--kui-s` 16 · 1.625 | 89% |

- 사라진 것은 크기만이 아니다: ① **폭에 따른 두 단계**(36 → 48 · 28 → 36 — 모두 뷰포트 문턱 `lg` 1024 · `md` 768) ② 히어로 · 쪽 제목 · 큰 절 제목이 **서로 다른 크기**였던 위계 — 지금은 h1 · h2가 모두 20이라 히어로 제목 = 쪽 제목 = 절 제목이다(1 · 3 · 4 · 5) ③ 자간 −0.025em과 줄 1.15–1.25는 잎이 class로 남겨 두었다(20px 글에 1.15 줄 = 23px — 패키지 `-lh` 28보다 촘촘). 남은 `leading-[1.18]` · `tracking-tight`는 린트가 보지 않는 날 값이다(곁 2)
- 히어로 글 칸은 G4 탈출 그대로(`w-l3/home.tsx` 39-44 — 「전체 폭 색 띠 첫 화면」 · 「히어로 글 칸 54%」) — **G4와 함께 판정**
- 굵기 500(D-L1)은 프리셋이 고른 것이다. 원칙 1 「화면이 고르는 것은 색 값 · 밀도 하나 · 배치 셋뿐」에 따르면 굵기는 시스템 몫(판정 항목 5)

곁에서 본 것(같은 꼴 훑기):

1. **린트 구멍 — 함수 꼴 글 크기**: `rawFontSizeOf`의 정규식을 node로 따로 돌려 보니 `text-[clamp(2rem,5vw,3rem)]` · `text-[calc(var(--kui-t)*2)]` · `text-[length:calc(…)]`가 **걸리지 않는다**(숫자 + 단위만 봄). ESLint 규칙 자체는 돌려 보지 않았다(추정). 표시 단계가 없으면 잎이 다음에 고를 길이 이것이다
2. **린트 구멍 — 날 요소 style · 줄 · 자간**: `no-raw-font-size`는 class만 본다(`tokenRule`에 style 검사 인자 없음 — 색은 `inlineColors`가 있음). `style={{ fontSize: "3rem" }}` · `leading-[1.18]` · `tracking-tight`는 막지 않는다(추정 — 규칙 코드 읽음)
3. **`text-(length:--kui-*)`는 무엇이든 넘긴다** — 표시 단계 토큰이 생기면 아무 글에나 쓸 수 있다. 닫힌 꼴로 두려면 린트가 새 토큰 이름을 따로 막아야 한다(4절)

### 2. 레퍼런스

#### Radix Themes(값 — 주 레퍼런스)
- 출처: https://www.radix-ui.com/themes/docs/theme/typography · 토큰 CSS https://unpkg.com/@radix-ui/themes/tokens/base.css(판 번호는 페이지에 없음 — 이 레포 기준은 3.2.1) · `Heading` https://www.radix-ui.com/themes/docs/components/heading · 문턱 https://www.radix-ui.com/themes/docs/theme/breakpoints
- 단계 9개 — 「Every step has a corresponding font size, line height and letter spacing value」:

| 단계 | 크기 | 줄(본문) | 줄(제목 `--heading-line-height-n`) | 자간 |
| --- | --- | --- | --- | --- |
| 5 | 20 | 28 | 26 | −0.005em |
| 6 | 24 | 30 | 30 | −0.00625em |
| 7 | 28 | 36 | 36 | −0.0075em |
| **8** | **35** | **40** | **40** | **−0.01em** |
| **9** | **60** | **60** | **60** | **−0.025em** |

- 굵기 light 300 · regular 400 · medium 500 · bold 700. 모든 값에 `* var(--scaling)`(90–110%) — **글 크기에 미디어 질의 없음**(토큰 CSS)
- `Heading` `size`는 `Responsive<"1"…"9">` · 기본 `"6"` — 반응형은 **문턱마다 단계를 바꾸는 꼴**(`size={{ initial: "3", md: "5", xl: "7" }}` — 유동이 아님). 문턱은 뷰포트 initial 0 · xs 520 · sm 768 · md 1024 · lg 1280 · xl 1640
- 지금 `--kui-t`가 밀도에 따라 5 · 6 · 7을 쓰므로 **위에 남은 Radix 단계는 8(35)과 9(60) 둘뿐**이다. 잎의 48 · 36에 해당하는 Radix 값은 없다

#### Carbon(쓰는 규칙 — 값은 결정 87로 후보에서 뺌)
- 출처: https://carbondesignsystem.com/elements/typography/type-sets/ · 코드 `@carbon/type` `packages/type/src/styles.ts` · `fluid.ts` · `scale.ts`(GitHub carbon-design-system/carbon main — gh로 읽음) · 문턱 `@carbon/layout` sm 20rem(320) · md 42rem(672) · lg 66rem(1056) · xlg 82rem(1312) · max 99rem(1584)
- 「The productive type set uses a base type size of 14px, while the expressive type set uses a base type size of 16px.」 생산(앱)용 제목은 고정, 표현(웹)용은 유동 — 「Web pages need to be able to flex and work at different breakpoints.」
- 표시 글: 「**Do not use these styles inside a container.**」 — 카드 · 판 안에 쓰지 않는 닫힌 쓰임
- 유동 계산(`fluid.ts`): 문턱 사이를 `calc(작은값 + 차 * ((100vw - 문턱) / 폭차))`로 잇는다 — **rem + vw** 꼴. 문서: 「can extrapolate/stretch in between sizes」
- 값(rem → px · 줄은 배수):

| 토큰 | 굵기 | sm 320 | md 672 | lg 1056 | xlg 1312 | max 1584 |
| --- | --- | --- | --- | --- | --- | --- |
| `fluid-display-02`(= display02) | 600 | 42 · 1.19 | 42 | 54 | 60 · 1.16 | 76 · 1.13 |
| `fluid-display-01` | 300 | 42 · 1.19 | 42 | 54 | 60 · 1.17 | 76 · 1.13 |
| `fluid-heading-06`(= expressiveHeading06) | 600 | 32 · 1.25 | 36 · 1.22 | 42 · 1.19 | 48 · 1.17 | 60 |
| `fluid-heading-05` | 400 → 300(md) | 32 · 1.25 | 36 · 1.22 | 42 · 1.19 | 48 · 1.17 | 60 |
| `productive-heading-07`(고정) | 300 | 54 · 1.199 | — | — | — | — |

- 자간은 display-03 · 04에만(−0.64px · −0.96px). display-02 · heading-06은 0

#### Shopify Polaris
- 출처: GitHub Shopify/polaris `polaris-tokens/src/themes/base/text.ts` · `font.ts` · `src/size.ts`(gh로 읽음 — Polaris React 문서는 shopify.dev로 넘어감)
- `heading-3xl` 36 / 48 · 700 · −0.54px · `heading-2xl` 30 / 40 · 700 · −0.3px · `heading-xl` 24 / 32 · 700 · −0.2px. 단계는 고정(text.ts에 문턱 없음)

#### GitHub Primer
- 출처: GitHub primer/primitives `src/tokens/functional/typography/typography.json5` · `src/tokens/base/typography/typography.json5`(DTCG 꼴)
- `text.display` 40px(2.5rem) · 줄 1.375(55) · 500 — 설명 「Hero-style text for brand to product transition pages. **Utilize Title (large) styles on narrow viewports.**」 · 규칙 「Use sparingly for hero sections. Switch to title.large on narrow viewports.」
- `text.title.large` 32px · 1.5(48) · 600 — 「Page headings for user-created objects … Switch to title.medium on narrow viewports.」 · `title.medium` 20 · 1.625 · 600 — 「Default page title」
- 곧 **표시 글은 히어로에만 · 좁은 폭에서는 한 단계 내림**(유동 아님)

#### Atlassian
- 출처: https://atlassian.design/foundations/typography/
- `font.heading.xxlarge` 32 / 36 · `xlarge` 28 / 32 · `large` 24 / 28(모두 Bold). 「XXL and XL are suitable for brand and marketing content.」 문턱 · 유동 없음

#### Material 3(보조 출처 — m3.material.io 본문은 스크립트 쪽)
- 출처: GitHub material-components/material-web `tokens/versions/v0_192/_md-sys-typescale.scss` · material-components-android `docs/theming/Typography.md`
- display large 57 / 64 · −0.25px(−0.015625rem) · display medium 45 / 52 · 0 · display small 36 / 44 · 0 — 모두 400(강조판 500). headline large 32 / 40. 고정 값

#### 접근성 · 토큰 형식
- WCAG 2.2 **1.4.4 Resize Text** 본문: 「Except for captions and images of text, text can be resized without assistive technology up to 200 percent without loss of content or functionality.」 이해 문서 주: 「this criterion applies to each variation of the page that is automatically presented for various screen sizes」 · 「should still be possible to get 200% text enlargement in some way compared to the default 100% zoom」 — https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html
- 실패 기법 **F94** 「Failure of Success Criterion 1.4.4 due to incorrect use of viewport units to resize text」 — 「viewport units applied to text (generally via `font-size` in CSS) prevent most available methods」 · 시험: 브라우저 확대 · 글자 크기 기능으로 200%까지 커지는지 — https://www.w3.org/WAI/WCAG22/Techniques/failures/F94 (`calc` · `clamp` 섞음은 이 쪽에 없음)
- MDN `clamp()`: 「When `clamp()` is used for controlling text size, make sure that the maximum allowed value is a relative length unit that is no less than twice the minimum allowed value … This helps to ensure that text size can scale to at least 200% if the page is zoomed.」 — https://developer.mozilla.org/en-US/docs/Web/CSS/clamp (인용 그대로 — 셈으로 읽으면 「최대 ≤ 최소 × 2」여야 확대로 200%에 닿는다. 문장 방향은 원문을 다시 볼 것 — 확인 못 함)
- 업계 사례 Adrian Roselli 「Responsive Type and Zoom」(2019-12-06 · 2025-10-20 고침) https://adrianroselli.com/2019/12/responsive-type-and-zoom.html — 확대하면 뷰포트(CSS px)가 줄어 vw 몫이 따라 줄고, clamp 예시는 1024 폭 64px가 200% 확대에서 68px(약 6%)에 그침. 「Your text should never get smaller when the user zooms」 · 「be sure that the page text can be zoomed at least 200%」. 당시 파이어폭스 확대 상한 300%
- **1.4.10 Reflow**(320 CSS px에서 두 방향 스크롤 없음) — 큰 고정 글 + `word-break: keep-all`(이 패키지 제목 꼴)은 좁은 칸에서 긴 낱말이 넘칠 수 있다. 패키지 제목은 `overflow-wrap: anywhere`를 함께 쓴다(text.css 63-64). **1.4.12 Text Spacing**(줄 1.5배 · 자간 0.12em · 낱말 0.16em로 바꿔도 잃지 않음) — 표시 글의 촘촘한 줄(1.0–1.2)은 높이를 고정한 상자에 넣지 않으면 걸리지 않는다(추정)
- DTCG 2025.10(https://www.designtokens.org/tr/2025.10/format/): `dimension` 단위는 「`"px"`, `"rem"`」뿐 — **vw · clamp를 값으로 적을 수 없다**. `typography` 합성형은 `fontFamily` · `fontSize`(dimension) · `fontWeight` · `letterSpacing`(dimension) · `lineHeight`(number — 「SHOULD be interpreted as a multiplier of the `fontSize`」). Resolver(https://www.designtokens.org/tr/2025.10/resolver/)는 modifier의 context(예: `size` — small · medium · large가 mobile · tablet · desktop 파일)로 **문턱별 값 묶음**을 고를 수 있으나 문턱 폭 · 유동은 다루지 않는다

#### 정리 — 레퍼런스끼리 같은 것
1. **표시 단계는 1–3개로 적다**(Radix 8 · 9 / Polaris 3xl / Primer display / Atlassian xxl / M3 display 셋 / Carbon display 넷)
2. **쓰는 자리가 닫혀 있다** — Carbon 「inside a container 금지」 · Primer 「hero sections」 · Atlassian 「brand and marketing」
3. **좁은 폭에서 바꾼다면 문턱마다 단계를 내린다**(Radix 반응형 size · Primer 「Switch to … on narrow viewports」). **유동(vw)은 Carbon expressive 하나뿐**이고 그 Carbon은 값 레퍼런스에서 빠졌다
4. 앱용 고정 단계(Polaris · Atlassian · M3)는 문턱이 없다
5. 넓은 폭 히어로 크기는 40–60 사이(Primer 40 · Carbon lg–xlg 54–60 · M3 large 57 · Radix 9 60), 좁은 폭은 32–42

### 3. 후보

공통(셋 모두): ① 표시 단계는 **밀도와 상관없다**(앱 밀도가 촘촘이어도 히어로는 같은 크기 — Carbon expressive · Primer · Polaris 모두 밀도 축 없음. 근거 없음으로 판정 항목 6) ② 굵기는 `--kui-weight-title` 700 ③ 이름은 결정 125대로 「단계 이름」(Radix 단계 번호를 따름 — 이름 꼴은 구현 때) ④ 문턱은 패키지 칸 질의 `@container kui`(뷰포트가 아님 — G1 권고 「문턱은 칸 폭 하나」와 같음 · `.kui-container`가 `kui` 칸 — layout.css 3)

| | 가. Radix 단계 그대로 위로 둘(고정 · 칸 문턱에서 한 단계 내림) | 나. Carbon expressive 유동(rem + vw · 문턱 사이 잇기) | 다. clamp(rem + vw) 유동 — 잎 값을 양 끝으로 |
| --- | --- | --- | --- |
| 단계 수 | 둘(Radix 8 · 9) + 지금 t | 둘(`fluid-display-02` · `fluid-heading-06`) | 둘(히어로 · 큰 절) |
| 히어로 제목 | 칸 < 1024: **35 / 40** · −0.01em → 칸 ≥ 1024: **60 / 60** · −0.025em | 42 → 42(672) → 54(1056) → 60(1312) → 76(1584) · 줄 1.19 → 1.16 → 1.13 · 600 · 자간 0 | `clamp(2.25rem, 1.5882rem + 2.2059vw, 3rem)` = 36(≤ 480) → 48(≥ 1024) · 줄 1.18(잎) · 700 · −0.025em(잎) |
| 큰 절 제목 · 쪽 제목 | 칸 < 1024: 28 / 36(Radix 7) → ≥ 1024: 35 / 40(Radix 8) | 32 → 36 → 42 → 48 → 60 · 줄 1.25 → 1.17 · 600 | `clamp(1.75rem, 1.3088rem + 1.4706vw, 2.25rem)` = 28 → 36 · 줄 1.25 |
| 360 · 800 · 1280에서(셈) | 히어로 35 · 35 · 60 / 절 28 · 28 · 35 | 히어로 42.0 · 46.0 · 59.3(줄 50 · 55 · 71) / 절 32.5 · 38.0 · 47.3 | 히어로 36 · 43.1 · 48 / 절 28 · 32.7 · 36 |
| 넓음 ÷ 좁음 | 히어로 1.71 · 절 1.25 | 히어로 1.41(1280까지) · 1.81(1584) / 절 1.46 | 히어로 1.33 · 절 1.29 |
| 1280 쪽을 200% 확대(뷰포트 640) — 히어로가 처음 크기의 몇 %(셈 · 추정) | 640 칸 → 35 → 70 기기 px = **117%**. 200%(120)는 확대 343%에서 | 640 vw → 42 → 84 = 142%. 300%에서 213% | 640 vw → 39.5 → 79 = 165%. 300%에서 225% |
| 원칙 2(값은 Radix) | **맞음** — Radix 8 · 9 · 7 값 · 자간 · 줄 그대로 | **어긋남** — Carbon 값(결정 87로 뺌). 쓰는 규칙은 남은 Carbon | **근거 약함** — 양 끝은 잎이 쓴 Tailwind `4xl` · `5xl`(HeroUI가 쓰는 척도 — `check:token-values`의 「HeroUI 조각」 갈래가 Tailwind 값을 셈하긴 함) · 기울기는 지어낸 값(근거 없음) |
| DTCG | `dimension` px 그대로 · 문턱별 값은 Resolver `size` modifier 꼴로 적을 수 있음 | vw를 적을 수 없음 — `$extensions` 필요 | vw · clamp를 적을 수 없음 — `$extensions` 필요 |
| 안드로이드 · iOS 변환(결정 125 D14) | 값 둘이 그대로 감 | 유동은 옮길 수 없음(앱은 크기 등급으로 다시 정해야) | 같음 |
| 검사 | 그림 비교 기준이 폭 2개에서 값이 정해짐 · 칸 문턱 하나 | 폭마다 크기가 달라 그림 기준이 폭에 민감(800 · 1280 모두 문턱 사이 값) | 같음 |
| 바뀌는 모양(잎 전 대비) | 좁음 36 → 35 · 넓은 히어로 48 → **60**(25% 큼) · 큰 절 36 → 35 · 줄 1.18 → 1.0(넓음) | 좁은 히어로 36 → 42 · 넓음 48 → 59 · 굵기 700 → 600 | 잎 전과 거의 같음(끝값 그대로 · 800은 잎 36 → 43) |

쓰는 범위(셋 모두에 걸림 — 판정 항목 1):

- (ㄱ) **닫힌 꼴** — 표시 단계는 부품 안에서만 쓴다: G4 히어로 자리의 제목 · G6 배너 표지 글 · `PageHead`에 `size?: "page" | "display"` 열거형(목록 쪽 가운데 h1 — 1-2 표 3). 린트 `no-raw-font-size`가 앱 class의 표시 단계 이름(`text-(length:--kui-<표시>)`)을 막는다(Carbon 「inside a container 금지」 · Primer 「hero sections」)
- (ㄴ) 열린 토큰 — `--kui-t`처럼 아무 글에나(지금 린트가 `--kui-*`를 모두 넘기므로 아무것도 안 하면 이 꼴이 됨)
- (ㄷ) D14 `Heading size`에 단계로 — 아무 제목이나 고름(Radix `Heading size="9"` 꼴)

### 4. 권고

**가(Radix 8 · 9 고정 · `kui` 칸 1024에서 한 단계 내림) + 쓰는 범위 (ㄱ) 닫힌 꼴**을 권고한다.

까닭:
1. 원칙 2 — 값이 Radix 단계 그대로다(크기 · 줄 · 자간이 한 짝 — 「Every step has a corresponding font size, line height and letter spacing value」). 지금 `--kui-t`가 이미 Radix 5–7이라 그 위 8 · 9를 잇는 것은 새 척도가 아니다. 나는 결정 87이 뺀 Carbon 값이고, 다는 양 끝이 잎(Tailwind) 값 · 기울기가 지어낸 값이다
2. 반응형 꼴도 레퍼런스대로다 — Radix `Heading`의 반응형 size는 문턱마다 단계를 바꾸고, Primer는 「Switch to title.large on narrow viewports」라 적는다. 유동(vw)은 Carbon 하나뿐이다
3. DTCG 2025.10 `dimension`이 px · rem만 받는다 — 가만 토큰 파일에 그대로 적히고 결정 125의 안드로이드 · iOS 변환으로 간다
4. F94 · Roselli가 짚은 vw 위험이 없다. 다만 문턱 내림도 확대 때 작은 단계로 바뀌므로 넓음 ÷ 좁음 비가 크면 확대 200%가 늦게 온다(가 1.71 — 343% 확대에서 200%). **이 위험은 판정 페이지에서 확대 그림으로 보이고(판정 항목 3), 구현 때 브라우저 검사(1280 → 확대 200% · 300% · 400%에서 계산된 글 크기 × 배율 ≥ 처음 × 2인 확대가 있는지)로 막는다**
5. 닫힌 꼴은 G1 · G2 권고(자료로 받고 그리기는 틀이)와 한 꼴이고, 레퍼런스 셋(Carbon · Primer · Atlassian)이 표시 글의 자리를 좁힌다. 열린 토큰(ㄴ)은 1-2의 「히어로 = 쪽 제목 = 절 제목」 위계 붕괴를 앱마다 다르게 되풀이하게 한다
6. 함께 고칠 린트 구멍(곁 1 · 2 — 원인 꼴 「숫자+단위가 아닌 글 크기 값」): `text-[clamp(…)]` · `text-[calc(…)]` · 날 요소 `style.fontSize`. 표시 단계가 생기면 잎이 쓸 우회로가 바로 이것이라 같은 판에서 막는다(위반 주입 → 빨강 → 원복 → 초록)

가 안에서 사람이 판정할 것은 아래 「판정 항목」이다. 특히 넓은 폭 히어로가 잎 전 48보다 커지는 것(60)과 Radix 9의 줄 1.0이 한글 두 줄 제목에 맞는지는 그림으로 본다.

### 5. 근거 없음 · 확인 못 함

- **근거 없음**: 표시 단계가 밀도와 상관없어야 하는지(레퍼런스는 밀도 축 자체가 없음 — Radix `--scaling`은 모든 단계에 곱함) · 한글 표시 글 줄 높이(Radix 9 = 1.0 · 잎 1.15–1.18 — 한글용 값을 둔 레퍼런스 없음. M3 57/64 = 1.12 · Carbon 1.13–1.19는 라틴 기준) · 다의 기울기(480 → 1024)
- **근거 없음**: Radix에 잎의 48 · 36에 해당하는 단계가 없다(35 · 60뿐). 48을 지키려면 Radix 밖 값(근거 없음)이 된다
- **확인 못 함**: MDN clamp 접근성 주의 문장의 방향(「no less than twice」 — 원문 재확인 필요) · 브라우저별 확대 상한(크롬 500%는 알려짐 · 파이어폭스 · 사파리 상한은 이번에 확인 못 함 — 사파리가 300%면 가의 343%에 닿지 못함) · 패키지 글 크기가 px라 브라우저 기본 글자 크기 설정을 따르지 않는 것(Roselli 2020-05-20 고침)은 패키지 전체 몫이라 G5 밖
- **확인 못 함(재지 않음 — 셈)**: 3절 표의 360 · 800 · 1280 값과 확대 % 전부 — `.kui-container` 칸 폭 = 뷰포트 − 좌우 여백이라 「칸 ≥ 1024」가 뷰포트 1024–1056 언저리에서 어긋날 수 있음(추정). 1280 · 54% 글 칸(약 600px)에 60px 「필요한 항목을 찾아」가 한 줄에 드는지(추정 — 아슬함)
- **확인 못 함**: Radix 토큰 CSS의 판 번호(unpkg 최신 — 3.2.1과 같은지 · S0-기준은 「3.3.0도 글자 · 간격 · 모서리 토큰이 같다」) · Polaris React 문서 본문(GitHub 소스로 읽음)
- **이 빈틈 밖이지만 걸리는 것**: 패키지 안에 이미 표시 단계 밖 큰 글 둘 — 오류 쪽 숫자 `calc(var(--kui-t) * 4)`(notice.css 464 · 자간 −0.02em) · 사진 표지 글 `10cqw`(photo.css 157 — 칸 비례라 F94와 같은 확대 위험 · **G6과 함께 판정**). G5가 정해지면 이 둘을 표시 단계로 옮길지 같은 판에서 본다. 결정 125의 D14(`Heading` · `Text` · 타이포그래피 토큰)와 단계 이름을 맞춘다

### 판정 항목과 그리는 법

#### 판정 항목(사람 — 하나씩)

| # | 판정할 모양 | 후보 | 권고 |
| - | --- | --- | --- |
| 1 | 표시 단계를 누가 쓰나 | (ㄱ) 히어로 자리 · 배너 표지 글 · `PageHead size="display"`만(닫힌 꼴) / (ㄴ) 아무 글(열린 토큰) / (ㄷ) `Heading size`로 아무 제목 | (ㄱ) — G4/G6과 함께 판정 |
| 2 | 값 · 바뀌는 꼴 | 가 Radix 8 · 9 고정 + 칸 문턱 내림 / 나 Carbon expressive 유동 / 다 clamp 유동(잎 36–48) | 가 |
| 3 | 넓은 폭 히어로 크기(가 안) | 9 = 60 / 60(칸 ≥ 문턱) / 8 = 35 / 40 한 값(내림 없음 · 확대 200% 그대로) | 9 — 단 확대 그림(200% · 300%)을 함께 보고 정함 |
| 4 | 내리는 문턱(가 안) | `kui` 칸 1024(잎 `lg`와 같은 자리) / 768(Radix sm · 잎 `md`) | 1024 |
| 5 | 굵기 | 700(`--kui-weight-title` — Radix bold · Polaris · 잎 W-L3) / 600(Carbon display-02 · Primer title) / 500(D-L1 · Primer display) | 700 |
| 6 | 밀도에 따라 바뀌나 | 바뀌지 않음(한 값) / 밀도마다 한 단계씩 밂(촘촘 7 · 8 → 넉넉 8 · 9) | 바뀌지 않음 — 근거 없음이라 그림으로 |
| 7 | 히어로 줄 높이(넓음 · 한글 두 줄) | Radix 9 그대로 60(1.0) / 한글 여유 68(약 1.13 — 근거 없음) | Radix 그대로 — 두 줄 그림에서 글줄이 닿으면 여유로 |
| 8 | 큰 절 제목 · 쪽 제목(`PageHead size="display"`) 단계 | 28 → 35(Radix 7 → 8 · 문턱 내림) / 35 한 값 / 지금 t 그대로(표시 단계는 히어로만) | 28 → 35 |
| 9 | 자간 | Radix 단계 값(8 −0.01em · 9 −0.025em) / 0(한글 그대로) | Radix 값 |

#### 판정 페이지에서 그릴 방법

견본 앱 판정 쪽 `/gap/[slug]`(검토 모드만 · `app/gap/[slug]/page.tsx`)에 `g5`를 더한다 — `slugs.ts` `GAP_SLUGS`에 `"g5"` · `gap-demo.tsx`에 `G5` 갈래 · `app/gap/[slug]/g5.tsx` · 이음 CSS는 `app/gap/gap.css`에 `.demo-gap-display*`(G1 · G14와 같은 꼴 — 「판정 뒤 토큰 · 부품으로 옮기며 걷는다」 머리 주석). 후보 값은 이음 CSS가 흉내 낸다(패키지 토큰 · 부품은 고치지 않음).

질의: `cand=now|leaf|ga|na|da` · `wide=9|8` · `at=1024|768` · `weight=700|600|500` · `lh=radix|ko` · `density=compact|regular|roomy` · `track=radix|0`

- `now` = 지금(모두 `--kui-t` 20/28) · `leaf` = 옮기기 전 잎(Tailwind 36 → 48 · 28 → 36 · 뷰포트 1024) — 비교 기준 두 장

쪽 짜임(한 장에 세 역할을 위에서 아래로 — 모두 `Shell` > `main` > `Container` 안, 히어로는 G4 탈출과 같은 꼴의 이음 띠 `.demo-gap-band`):

1. **히어로 띠** — h1 두 줄 「필요한 항목을 찾아 / 바로 신청하세요」(잎 `lib/presets/samples/load.ts` 249 그대로) · 보조 글 `--kui-s` 「상세 화면에서 위치와 단위를 선택하면 지금 신청할 수 있는지 먼저 알려 드려요.」 · 단추 줄 `ButtonLink` primary 「항목 목록 보기」 + outline 「내 신청」(잎과 같은 `fullWidth="narrow"`). 글 칸은 넓은 폭에서 54%(G4 탈출 값 그대로 — G4/G6과 함께 판정)
2. **쪽 제목** — 가운데 h1 「항목 목록」 + 설명 한 줄(잎 `w-l3/list.tsx` 50 자리 · 판정 항목 8)
3. **큰 절 제목** — h2 「카테고리별로 찾아보세요」 + `Panel` 하나(본문 글과 크기 차이를 보이려고)
4. 각 글 아래 **잰 값 줄**(`--kui-x` · muted): 쪽이 `getComputedStyle`로 읽은 `font-size / line-height · weight · letter-spacing`을 찍는다 — 그림만 보고도 값이 보이게

이음 CSS가 흉내 낼 값:

| 후보 | 히어로 h1 | 쪽 제목 · 큰 절 제목 | 흉내 방법 |
| --- | --- | --- | --- |
| `now` | 20 / 28 · 700 | 20 / 28 · 700 | 지금 부품 그대로 |
| `leaf` | 36 / 1.18 → `@media (min-width: 1024px)` 48 · 700 · −0.025em | 36 → 48(쪽 제목) · 28 → 36(절) · 1.25 | 뷰포트 미디어(잎 그대로) |
| `ga` | 35 / 40 · −0.01em → `@container kui (min-width: 1024px)`(`at=768`이면 768) 60 / 60 · −0.025em(`wide=8`이면 35 한 값 · `lh=ko`면 60 / 68) | 28 / 36 · −0.0075em → 35 / 40 · −0.01em | 칸 질의 |
| `na` | `calc(2.625rem + 0 * …)` 42(≤ 672) → `@media (min-width: 42rem)` `calc(2.625rem + 0.75 * ((100vw - 42rem) / 24))` → `(min-width: 66rem)` `calc(3.375rem + 0.375 * ((100vw - 66rem) / 16))` → `(min-width: 82rem)` … · 줄 1.19 / 1.16 · 600 | `fluid-heading-06` 같은 식(32 → 36 → 42 → 48) · 줄 1.25 → 1.17 | Carbon `fluid.ts` 식 그대로 |
| `da` | `clamp(2.25rem, 1.5882rem + 2.2059vw, 3rem)` · 줄 1.18 · −0.025em | `clamp(1.75rem, 1.3088rem + 1.4706vw, 2.25rem)` · 줄 1.25 | clamp |

찍을 그림(G1 · G14와 같은 꼴 — 개발 서버 · Playwright):

- 후보 5(`now` · `leaf` · `ga` · `na` · `da`) × 폭 3(360 · 800 · 1280) × 라이트 · 다크 = **30장**
- 확대 그림(판정 항목 3 · 권고 까닭 4): `leaf` · `ga` · `na` · `da` × 「1280을 200% 확대」(뷰포트 640 · `deviceScaleFactor` 2) · 「300% 확대」(뷰포트 427 · 3) = **8장** — 그림마다 「처음(1280 · 1배) 글 크기 × 배율 대비 %」를 잰 값 줄에 함께 찍는다(3절의 117 · 142 · 165%가 셈이 맞는지 여기서 잼)
- `ga` 안 갈래: `wide=8` · `at=768` · `weight=600` · `weight=500` · `lh=ko` · `track=0` · `density=roomy` 각각 × 360 · 1280 × 라이트 = **14장**
- 합 52장(추정 — 판정 HTML은 묶음 1과 같은 꼴로 후보를 나란히)

셈한 값 미리 보기(그림에서 맞는지 볼 것):

| 폭 | `now` 히어로 | `leaf` | `ga`(1024) | `na` | `da` |
| --- | --- | --- | --- | --- | --- |
| 360 | 20 / 28 | 36 / 42.5 | 35 / 40 | 42 / 50 | 36 / 42.5 |
| 800 | 20 / 28 | 36 / 42.5 | 35 / 40 | 46 / 54.7 | 43.1 / 50.8 |
| 1280 | 20 / 28 | 48 / 56.6 | 60 / 60 | 59.3 / 70.5 | 48 / 56.6 |

---

## G6 — `Banner`에 없는 행동 · 표지 글 · 걸친 그림 자리 (조사 · 2026-12-07)

- 원문(`docs/D10-옮기기-빈틈.md` 30줄): 「G6 | `Banner` | 행동 · 표지 글 · 걸친 그림 자리 | 웹 D-L1 배너 · D-L3 ProfilePanel을 앱 부품으로」
- 관련 기록: 웹 탈출 장부 임의 폭 4 가운데 2가 D-L1 배너(`no-arbitrary-width` — 원문 표에서는 G4 칸 「임의 폭 4」에 함께 셈 · 웹 `docs/decisions.md` 47줄 「D-L1 배너 임의 폭 2는 G4 · G6 `Banner`」) · 결함 F5(Rail full 배너 장마다 주 동작 — v0.4.0에서 고침: 스크롤 칸의 보이는 상자와 겹치는 주 동작만 셈) · 묶음 1 G1 절의 D-L3 줄(머리글 「동그란 계정 + 이름」 — 이 절 D-L3 프로필 머리와 같은 모양 물음)
- 읽은 곳: kriedombu-ui `master` ea2d2fb(`components/card/Banner.tsx` · `components/styles/card.css` 159-279 · `layout.css` 495-530 · `button.css` 66-67 · `contract/openapi.yaml` 1159-1175 · `app/(kui)/parts/_usage/card.ts` 166-182 · `_demos/banner.tsx` · `docs/W2-부품판정.json` banner · `components/photo/Rail.tsx` · `Photo.tsx` · `styles/photo.css` 380-392 · `components/card/LinkCard.tsx` · `ProductCard.tsx` · `Panel.tsx` · `SummaryPanel.tsx` · `components/text/Avatar.tsx` · `components/status/Meter.tsx` · `ProgressBar.tsx` · `StatusBadge.tsx`(Tag) · `components/core/scope.tsx` · `app/gap/[slug]/*` · `app/gap/gap.css`) · 웹 보일러플레이트 `master` 3161ad3(읽기만 — `components/presets/d-l1/home.tsx` · `d-l3/profile.tsx` · `d-l3/home.tsx` · `d-l3/list.tsx` · `presets/types.ts` · `presets/parts.tsx` · `app/presets.css` · `docs/decisions.md` 16 · 17 · 25-47)
- 쓰는 말은 G1 절과 같다(**닫힌 꼴** = 자료만 받고 그리기는 부품 · **열린 슬롯** = `ReactNode`를 그 자리에 그대로). 더해 **걸친 그림** = 판(바탕 칠한 상자)의 끝선을 넘어 판 밖으로 비어져 나간 그림 · **표지 글**(eyebrow) = 제목 위 짧은 분류 글

### 1. 잎이 손수 만든 것

탈출은 D-L1 2줄(`kui-allow no-arbitrary-width` — grep으로 셈). D-L3 `ProfilePanel`은 탈출 0 — 「채움 표면(바탕색만)은 린트 대상이 아니고 프리셋 판정 그대로 … 앱 부품으로 남긴다」(웹 `docs/decisions.md` 16줄).

| # | 어디(웹 보일러플레이트) | 탈출 | 잎이 그린 것(실제 마크업) | 왜 패키지 `Banner`로 안 되는가 |
| - | --- | --- | --- | --- |
| 1 | `components/presets/d-l1/home.tsx:61-115` 앱 부품 `Banner`(첫 화면 왼쪽 칸 — 34줄 격자 `lg:grid-cols-[minmax(0,1fr)_17.5rem]`) | 74(상자 88%) · 107(그림 42%) | `div.relative.isolate` > `Rail title="안내" itemSize="full" controls="footer"` > 장마다 글 상자(75줄: 바탕 `linear-gradient(165deg, var(--hero) 35%, var(--hero-deep))` · `md:min-h-[22rem]` · `md:w-[88%]` · `md:pr-[44%]` · `md:[clip-path:polygon(0_0,100%_0,62%_100%,0_100%)]` 비스듬히 자름) → **표지 글**(77-79: 알약 `rounded-[radius*2]` · `bg-(--hero-tag)` · `--kui-x` 600) → **제목**(80-86: `h3` · `--kui-t` · 줄 배열을 한 줄씩) → 글(87-89: `--kui-b` · `--hero-muted` · `max-w-md`) → **행동**(90-100: `ButtonLink` primary · secondary — 장마다 자료 `SlideModel.actions`) + Rail 밖 **걸친 그림**(104-112: `absolute inset-y-0 right-0 w-[42%]` · `hidden md:block` · `aria-hidden` · `pointer-events-none` — 장마다가 아니라 줄 전체에 하나) | ① 행동 자리 없음 — block은 `title` · `description` · `href`뿐이고 `href`면 판 전체가 `<a>`(`AppLink`)라 안에 단추를 둘 수 없음(HTML `a`의 내용 모형 — 아래 2절) ② 표지 글 자리 없음 ③ 그림 자리 없음 · 판 끝을 넘는 배치 없음 ④ 바탕이 `--action` 하나(짙은 판 · 기울기 · 비스듬 자름 없음) ⑤ 제목이 `--kui-s`(잎은 `--kui-t` 여러 줄 — G5) ⑥ 최소 높이 없음(잎 22rem — G4) |
| 2 | 같은 파일 `:118-139` `BannerArt` | — | 옅은 원(`color-mix(accent 12%)` `size-60`) + 표지 셋(`CoverPhoto` = 패키지 `Photo placeholder="tone"` · `-rotate-12 -translate-x-16` / 가운데 `z-10` / `rotate-12 translate-x-16`) | 그림을 겹쳐 기울이는 꾸밈은 잎 구성. 패키지에 들어갈 몫은 「그림 자리」뿐(꾸밈 자체는 근거 없음 — 5절) |
| 3 | `components/presets/d-l3/profile.tsx:65-216` 앱 부품 `ProfilePanel`(오른쪽 칸 — `d-l3/home.tsx:36` · `list.tsx:27` 격자 `lg:grid-cols-[minmax(0,1fr)_18.5rem]` · 쓰는 곳 `home.tsx:100` · `list.tsx:84`) | 0 | 판(14-15: `bg-(--panel)` · `rounded-(--panel-radius)` · `p-6` · 좁으면 `max-w-md` 가운데) 안에: **프로필 머리**(116-135: 동그란 80 머리글자 `bg-accent` + `ring-4 ring-surface` · 이름 `--kui-s` bold · 등급 아이콘 줄 · `ButtonLink fullWidth`) → 「내 현황」 `h2` + 흰 칸(140: `bg-surface p-4`) 안 반원 게이지(18-63 SVG · `aria-hidden` · 숫자는 글로) + 점 붙은 두 줄 → 「곧 끝나는 것」 `h2` + 흰 칸(166: `relative mt-6 min-h-32 bg-surface pl-[6.5rem]`) 안 **위로 걸친 표지**(167: `absolute -top-6 left-4 w-19` `CoverPhoto` 2:3 — 칸 위 끝을 24px 넘음) · 제목 링크 · 메타 · 기한 · 진행 막대(188-200 `aria-hidden`). 손님 꼴(91-113)은 동그란 사람 아이콘 + 글 + 로그인 단추 | 배너가 아니라 **옆칸 판**이다. 패키지로 안 되는 것: ⑦ 큰 동그란 얼굴(`Avatar`는 sm 24 · md 32 · lg 40 · 모서리 8 — 동그라미 아님 · 고리 없음 — G1 계정 꼴과 같은 물음) ⑧ 판 안 판(옅은 판 안 흰 칸 둘 — 카드 안 카드) ⑨ 판 끝을 넘는 그림(`LinkCard horizontal`의 그림 칸은 안쪽 여백 안 96) ⑩ 반원 게이지(패키지 `Meter`는 막대 — G6 밖) ⑪ 옆칸 폭 18.5rem(`Panel` · `DetailPage` 옆칸 256 · 320 · half — G7) |

같은 꼴 훑기에서 함께 본 것:

- **걸친 그림이 두 꼴**: D-L1은 그림이 판 **옆 끝**을 넘고(판 88% · 그림 오른쪽 42% — 넘김 줄 밖에 겹쳐 장 모두에 하나), D-L3은 작은 표지가 칸 **위 끝**을 넘는다(-24px). 묶음 1의 D-L3 동그란 얼굴은 판 안에 있고 넘지 않는다(고리 `ring-4 ring-surface`만 걸친 꼴의 흔적)
- **넘김 줄은 넘치는 그림을 자른다**: `Rail`의 목록은 가로 스크롤 칸이라 장 안에서 칸 밖으로 넘는 그림은 잘린다. 잎이 그림을 Rail 밖 감싸개에 `absolute`로 띄운 까닭(추정 — 잎 주석 「Rail 배너 칸에 이 꼴이 없음」). 패키지가 걸침을 넣는다면 **판 자기 상자 안에서**(판 바탕을 상자보다 좁게 · 그림이 그 끝에 걸침) 해야 장 안에 들어간다
- **행동 바탕 충돌**: 패키지 block 바탕 `--action`(`card.css` 168)과 주 단추 바탕 `--action`(`button.css` 67)이 같은 토큰이다 — 지금 block에 primary 단추를 넣으면 단추가 바탕에 묻힌다(추정 — 재지 않음). 행동 자리를 더하면 바탕 꼴을 함께 정해야 한다
- **F5와 겹침**: 장마다 primary 하나(D-L1 판정 3 — 웹 `docs/decisions.md` 29줄)는 v0.4.0 렌더 검사가 보이는 장만 세므로 그대로 둘 수 있다
- 패키지에 이미 있는 재료: `eyebrow?: ReactNode`(`LinkCard` 32 · `ProductCard` 59 — 제목 위 · `--kui-x` · `--muted`) · `Photo`(`ratio="fill"` · `radius="none"` · `placeholder="tone"` + `seed` + `cover` — 사진 없이 표지 자리) · `Rail itemSize="full"` · `Tag`(꼬리표) · `Person` · `Avatar` · `Meter` · `ProgressBar` · `AsidePanel` · `Panel` · `Scope mode="dark"`(G12 — 앱 프리셋 다크를 안 따름) · 표면 안 판 펼침(`layout.css` 515-518 `.kui-banner .kui-panel` 등)

#### 지금 패키지 꼴

- `Banner`(`components/card/Banner.tsx` · 계약 `openapi.yaml` 1159-1175 · W2 판정 「좋음」 2026-11-30) — 공통 `DomProps`(`id` · `aria-*` · `data-*`)
  - `variant="block"`(기본): `title: ReactNode`(필수) · `description?: ReactNode` · `href?: string`(있으면 판 전체가 앱 링크) · `headingLevel?: 2-6`(기본 2). 모양: 바탕 `--action` · 글 `--action-foreground` · 안쪽 `--kui-card-p` · 모서리 `--kui-card-r` · 사이 `--kui-space-1` · 제목 `--kui-s` strong · 글 `--kui-b` · 링크면 올림에 제목 밑줄 · 초점 고리 · 강제 색 테두리
  - `variant="strip"`: `text: string`(필수 · 한 줄 말줄임) · `shortText?`(부모 640 이하) · `action?: BannerAction { label; href; hint?; isNewTab? }`(링크 하나) · `aria-label`(필수 · `role="note"`) · 높이 `--kui-x-lh + --kui-gut` · 바탕 `--sel` · 제 높이를 `--kui-top-h`에 적음
  - 쓰는 법(`_usage/card.ts` 166-182): 「block — 행사 · 단가표 같은 큰 알림 하나 · strip — 화면 맨 위 한 줄 안내」 · 피할 곳 「본문 안 알림은 Alert」
- `ProfilePanel`: **패키지에 없다**(잎 앱 부품 — 조립 기준선 `research/조립-기준선/기준선.json` 341줄에 「표면 · 사용 2」로 셈). 이웃 부품: `Panel`(`title` · `headingLevel` · `description` · `actions` · `as` · `titleRef`) · `AsidePanel`(`aria-label` · `children` — 오른쪽 열에 판을 세로로) · `Person`(`name` · `src` · `description` · `size`) · `Avatar`(`name` · `src` · `size` sm/md/lg/text · `isAlone`) · `LinkCard`(`media` · `eyebrow` · `orientation`) · `Meter` · `ProgressBar`
- `Rail`(`title` · `headingLevel` · `description` · `action` · `label` · `controls` header/footer/sides · `itemSize` sm/md/lg/full · `hasControls` · `hasDots`) — full은 한 칸 = 줄 폭 · 사이 0 · `scroll-snap-stop: always`(`photo.css` 387-392)

### 2. 레퍼런스

#### 「Banner」라는 이름이 둘로 갈린다
| 쪽 | 출처 | 뜻 |
| --- | --- | --- |
| 알림 | Polaris Banner — https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/feedback-indicators/banner.mdx (Polaris 문서 주소는 https://shopify.dev/docs/api/polaris 로 넘어가 소스로 읽음) | 「Informs merchants about important changes or persistent conditions」 · 주 동작은 하나까지 · **「Not be used for marketing information or upsell」 → 「To inform merchants about a new feature or opportunity, use callout cards」** |
| 알림 | Atlassian Banner — https://atlassian.design/components/banner/usage · Section message — https://atlassian.design/components/section-message/usage | Banner = 「a prominent message at the top of the screen」 · 하나씩 · 닫을 수 없음(사이트 전체). Section message = 「alert users to a particular section of the screen」 · 제목 · 본문 · 행동 링크 · 「For messages with information affecting the whole site, use a banner」 |
| 알림 | Primer Banner — https://primer.style/product/components/banner/ | 「used to highlight important information」 · 꼴 critical · info · success · **upsell** · warning · `title`(이름) · `description` · `Banner.PrimaryAction` · `Banner.SecondaryAction` · `onDismiss` · `layout` compact · 앞 그림(`leadingVisual`)은 info · upsell만 |
| 알림 | GOV.UK Notification banner — https://design-system.service.gov.uk/components/notification-banner/ | 「tell the user about something they need to know about」 · 「not directly related to the page content」 · 「Use notification banners sparingly」 · 한 쪽에 하나 · 제목 `h2` + 링크 |
| 알림 | Carbon Notification — https://carbondesignsystem.com/components/notification/usage/ | Carbon에는 Banner 부품이 **없다** — 「Carbon supports only inline, toast, actionable, and modal notification variants, although some product teams also support banners」(띠 알림을 제품 팀 몫으로 둠) · Callout = 쪽과 함께 뜨는 고정 강조 알림 |
| 홍보 판 | Shopify Dawn Image banner — https://github.com/Shopify/dawn/blob/main/sections/image-banner.liquid (schema) | 블록 heading(1) · text(1 · 글 꼴 `body` · `subtitle` · **`caption-with-letter-spacing`** — 표지 글 꼴) · buttons(1 · 단추 둘 · 둘째는 secondary 선택) · 그림 덮개 불투명도 · 글 자리 아홉 · `stack_images_on_mobile`(기본 켬) · **판 전체가 링크가 아니고 단추만 링크** |
| 홍보 판 | Polaris CalloutCard — https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/layout-and-structure/callout-card.mdx | 「encourage merchants to take an action related to a new feature or opportunity」 · 동작 하나(둘이면 secondary) · 그림(illustration)은 **장식 — 빈 `alt`** · 닫을 수 있게 |
| 홍보 판 | Polaris MediaCard — 같은 폴더 `media-card.mdx` · 소스 `polaris-react/src/components/MediaCard/MediaCard.tsx` | 「introductory or highlight information」 · `children`(그림) · `title` · `description` · `primaryAction`(단추) · `secondaryAction`(평 단추) · `popoverActions` · `portrait`(세로 쌓기) · `size` small/medium · 그림은 판의 한 칸(옆 또는 위) · 「Always pair text with a visual component」 |
| 홍보 판 | Carbon for IBM.com Leadspace · Card · Feature card — 소스 https://github.com/carbon-design-system/carbon-for-ibm-dotcom/tree/main/packages/web-components/src/components (`leadspace/leadspace.ts` · `card/card.ts` · `card/card-eyebrow.ts` · `feature-card/feature-card.ts`) · 목록 https://v10.carbondesignsystem.com/community/component-index/ | Leadspace = 쪽 맨 위 · `title` · `copy` · **`action` 슬롯(CTA)** · `image` 슬롯(배경 그림) · 기울기 · `size` — **표지 글 없음**. Card = **`eyebrow`** · `heading` · `image` · `footer` 슬롯 + `href`(판 전체 링크). 표지 글은 20자까지(IBM Beacon 검사 `maxEyebrowLength = 20` — https://ibm.github.io/beacon-for-ibm-dotcom/audits_carbon-for-ibm-dotcom_card-eyebrow-audit.js.html → content guidance 링크). Feature card = 판 전체가 링크. v10 목록에 「CTA section」(이야기의 요점에서 행동) · 「Callout - with media」(「feature a high value media asset」) |

→ 패키지 `Banner`는 한 이름에 두 뜻을 담았다: strip = 알림 쪽(Atlassian Banner 몫), block = 홍보 판 쪽(「행사 · 단가표」). 레퍼런스 다섯 가운데 넷(Polaris · Atlassian · Primer · GOV.UK)이 Banner를 알림으로 쓰고, Polaris는 홍보를 Banner에서 **금지**한다. 웹 쇼핑 업계(Dawn)는 홍보 판을 「Image banner」라 부른다. **이름 판정이 필요하다**(판정 항목 1).

#### 그림 · 걸침
- Radix Themes Inset — https://www.radix-ui.com/themes/docs/components/inset : 「Applies a negative margin to allow content to bleed into the surrounding container」 · `side`(기본 all) · `clip` border-box/padding-box · Card 안 `side="top"`이면 그림이 판 끝까지. 판 **안** 끝까지 닿는 것이지 판 밖으로 넘는 것이 아니다(패키지 `LinkCard` 세로 · `Photo radius="none"`이 이미 이 꼴)
- Material 3 Carousel(hero) — 보조 https://developer.android.com/develop/ui/compose/components/carousel · https://github.com/material-components/material-components-android/blob/master/docs/components/Carousel.md : Hero = 「Highlights one large image to focus on and provides a peek of what's next」 · 「Carousel items emphasize visuals, but can also contain brief text」 — 그림은 **장마다**. 장 안 행동 안내는 없음. 공식 m3.material.io 본문은 스크립트 페이지라 못 읽음
- 걸친 얼굴 — Tabler Avatar https://docs.tabler.io/ui/components/avatar : `avatar-cover` 「pull an avatar halfway over the element above it and draw a ring in the card background color」(위 띠 그림 + 얼굴이 반쯤 걸침 + 판 바탕색 고리). SAP Fiori Profile header(검색 요약 — 본문 403로 못 읽음): 그림 하나 · 이름 · 직함 · 설명 · 행동 1-5. LinkedIn · GitHub 프로필 머리(덮개 그림 + 걸친 얼굴)는 문서가 없는 제품 화면이라 확인 못 함
- 판 밖으로 넘는 홍보 그림(D-L1 꼴): 디자인 시스템 문서에서 찾지 못함 — 근거 없음

#### 행동이 판 전체 링크와 겹칠 때(접근성)
- HTML `a`의 내용 모형(MDN https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/a): 「no descendant may be interactive content or an `<a>` element」 — 지금 block `href`(판 전체 `<a>`) 안에 단추를 넣으면 규격 위반
- Inclusive Components 「Cards」 https://inclusive-components.design/cards/ : 판을 링크로 감싸면 「all of the card contents form the label of the link」 · 「Some screen readers only read out the first element of a 'block link'」. 대안은 제목 링크의 가짜 요소를 판 전체로 늘림 — 글 고르기가 어려워지고(「the link acts as a mask」), 안쪽 다른 링크는 `position: relative`로 올림 · 「Only add tab stops where beneficial」
- WCAG 2.2 2.5.8 Target Size (Minimum) https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html : 큰 링크 위에 겹친 작은 단추는 24×24 원이 다른 목표와 겹치면 실패 · 「the overlapping area should not be included in the measurement」 — 판 전체 링크 + 안쪽 단추는 단추가 24 이상이어야 함
- 나머지: 그림은 장식이면 빈 `alt`(Polaris CalloutCard) · 걸친 그림은 누름 자리가 아니게(잎 `pointer-events-none`) · 짙은 바탕 글 대비 1.4.3 · 좁은 폭 1.4.10 Reflow(Dawn 쌓기 · Polaris `portrait`) · 넘김 줄 저절로 안 넘김 2.2.2(패키지 Rail이 이미 지킴)

#### 정리 — 레퍼런스끼리 같은 것
1. 홍보 판의 행동은 **자료 둘까지**(primary + secondary) — Polaris CalloutCard · MediaCard · Primer · Dawn. 판 전체 링크와 안쪽 단추를 함께 두는 꼴은 Carbon Card(`href` + footer CTA 화살표 하나)뿐이고, 그 화살표는 같은 링크
2. 표지 글은 Carbon Card `eyebrow`(20자) · Dawn `caption-with-letter-spacing` — **글 꼴**이다. 알약(꼬리표) 꼴은 찾지 못함
3. 그림은 판의 **한 칸**(옆 · 위 — Polaris MediaCard · Dawn split) 또는 **판 끝까지**(Radix Inset · Carbon Leadspace 배경). 판 밖으로 넘는 꼴은 얼굴(Tabler)뿐
4. 좁으면 그림은 위로 **쌓는다**(Dawn 기본 · Polaris portrait)
5. 홍보 판 이름: Polaris CalloutCard · MediaCard / Carbon Leadspace · Callout with media / Dawn Image banner — 「Banner」는 Dawn만

### 3. 후보

공통(셋 모두): 행동과 판 전체 `href`는 **형으로 배타**(`@ts-expect-error` 형 시험 — HTML `a` 내용 모형) · 그림은 기본 장식(`alt=""`)이고 뜻이 있으면 `alt`를 받음 · 걸친 그림은 누름 자리 아님 · 행동이 있으면 바탕은 주 단추와 다른 토큰(지금 `--action` 바탕 + primary 충돌을 풂).

| | 가. `Banner` block에 닫힌 자료 자리 | 나. 새 부품으로 나눔 | 다. 열린 슬롯 |
| --- | --- | --- | --- |
| API | block에 `eyebrow?: string` · `actions?: [BannerAction, BannerAction?]`(앞 = primary · 뒤 = secondary — `BannerAction` 형 다시 씀) · `media?: { src?: string \| null; alt: string; seed?: string; cover?: PhotoCover }`(= `Photo` 자료) + `mediaAt?: "end" \| "top"` · `tone?` 열거형(판정 항목 4). D-L3은 **지금 부품 조립**: `AsidePanel` > `Panel`(머리 `Person`) · `Panel`(「내 현황」) · `LinkCard orientation="horizontal"`(곧 끝나는 것 — 그림 96 안쪽) | block을 새 이름(예: `CalloutCard` — Polaris)으로 옮기고 가의 자료 + `mediaOverlap?: boolean`(판 바탕을 좁히고 그림이 끝에 걸침 — D-L1) · `Banner`는 strip(알림)만 · 새 `ProfileHeader`(`name` · `initial` · `src?` · `description?` · `action?: LinkAction` — 가운데 큰 동그란 얼굴 · Tabler 고리) · `LinkCard`에 `mediaOverlap?: "top"`(D-L3 걸친 표지) | block에 `eyebrow?: ReactNode` · `actions?: ReactNode` · `media?: ReactNode` + `mediaAt` · `mediaOverlap` — 판 기하(바탕 폭 · 걸침 · 좁은 폭 쌓기)는 부품, 안은 잎(Carbon `c4d-card` · Leadspace `action` · `image` 슬롯 · Polaris MediaCard `children` 꼴) |
| 잎 앱 부품 → 패키지 | D-L1 `Banner` → `Rail full` + 패키지 `Banner` 장마다(앱 부품 걷힘). `BannerArt`(겹쳐 기울인 표지 셋)는 그림 하나(`media`)로 바뀜. D-L3 `ProfilePanel` → 패키지 부품 조립(앱 함수는 조립만 남음 · 반원 게이지는 G6 밖 — `Meter`로 바꿀지 따로) | 둘 다 모양 그대로 패키지로(D-L1 걸침 · D-L3 동그란 얼굴 · 위로 걸친 표지) | D-L1 → 패키지 판 + 잎 노드(BannerArt 그대로 넣음). D-L3은 가와 같이 조립(슬롯으로 풀 자리가 아님) |
| 걷히는 탈출 | **D-L1 2**(88% · 42%) — 판 폭 · 그림 칸 폭이 부품 값 | **2** | **2**(기하는 부품) — 단 노드 안 꾸밈(기울기 · `translate`)은 다시 잎 Tailwind |
| 에이전트 조립 흔들림 | 막음 — 손 카드(D-L1 기울기 상자 · D-L3 옅은 판)가 `Banner` · `Panel`로 · 표지 글 · 행동이 자료라 린트 · 렌더 검사가 안을 앎 · 판 안 판은 `AsidePanel` 안 판 여럿으로(SummaryPanel 꼴 · 표면 안 표면 아님) | 막음(가와 같음) — 단 부품이 셋 늘고 「홍보 판 / 알림 띠」 고르기가 하나 늘어남 | **못 막음** — 슬롯 안 손 표면 · 임의 폭이 다시 들어옴(G1 B와 같은 까닭 · GOV.UK 스스로 경고) |
| 바뀌는 모양 | D-L1: 비스듬 자름 · 기울기 바탕 · 표지 셋 겹침 · 판 밖 걸침이 시스템 꼴로(판정 4 · 5) · 알약 표지 → 글(판정 3) · 제목 크기(G5). D-L3: 동그란 80 얼굴 → `Person`(판정 8) · 걸친 표지 → 안쪽 그림(판정 9) | 없음(이름만) | D-L1 판 기하만 |
| 원칙 1 · 2 | 맞음 — 잎은 글 · 주소 · 그림 자료만 / Polaris · Primer · Dawn · Carbon Card | 원칙 1 맞음 · 원칙 2 반 — 판 밖 걸침 · 위로 걸친 표지는 근거 없음, 큰 동그란 얼굴은 Tabler 하나 | 원칙 1 어긋남 |
| 이름 | `Banner` 그대로(판정 항목 1) | 갈라 풂(레퍼런스 뜻과 맞음) · 판 올림에 이름 바뀜(0.x 판이라 부 판 · 두 잎 고침) | 그대로 |

### 4. 권고

**가(`Banner` block에 닫힌 자료) + D-L3은 지금 부품 조립 · 걸침은 넣지 않음**을 권고한다.

까닭:
1. 원칙 1 — 행동 · 표지 글 · 그림이 모두 자료라 잎이 고르는 것은 글 · 주소 · 그림뿐이다. 다는 탈출을 슬롯으로 옮길 뿐이다(G1 B와 같은 판단)
2. 원칙 2 — 홍보 판의 행동 둘(Polaris · Primer · Dawn) · 글 꼴 표지(Carbon Card · Dawn) · 판의 한 칸 그림(Polaris MediaCard · Dawn)은 레퍼런스가 겹친다. **판 밖으로 넘는 그림은 디자인 시스템 근거가 없다**(얼굴의 Tabler뿐) — 넣지 않고 그림 칸 꼴로 바꾸며, 넣을지는 판정 항목 5로 사람이 본다
3. 패키지 선례와 한 꼴 — `LinkCard` · `ProductCard`의 `eyebrow` · `BannerAction` · `Photo` 자료(`seed` · `cover`) · D10 ④ 「행동 자리는 자료」 · G1 권고 A
4. 넘김 줄 안에서 그림이 잘리지 않는다 — 그림이 판 자기 상자 안 칸이라 `Rail full` 장마다 그대로 들어간다(Material hero · Dawn slideshow도 장마다 그림)
5. D-L3 `ProfilePanel`은 배너가 아니라 옆칸 판이다 — `AsidePanel` · `Panel` · `Person` · `LinkCard horizontal`이 이미 있어, G6을 `Banner`로 풀면 오히려 「판 안 배너」라는 새 겹침이 생긴다. 남는 모양 물음(큰 동그란 얼굴)은 G1 계정 꼴과 한 판정으로 묶는다
6. 이름은 그대로 둔다 — W2에서 「좋음」을 받은 이름이고, 웹 쇼핑 업계(Dawn)는 홍보 판을 banner라 부른다. 대신 쓰는 법 「피할 곳」에 「상태 알림은 Alert · 사이트 공지는 strip」을 적어 Polaris 뜻과 헷갈림을 막는다(이름을 가를지는 판정 항목 1)

### 5. 근거 없음 · 확인 못 함

- **근거 없음**: 판 밖으로 넘는 홍보 그림(D-L1 88% 판 + 42% 그림) · 비스듬히 자른 판(`clip-path` 62%) · 겹쳐 기울인 표지 셋 · 칸 위 끝을 넘는 작은 표지(D-L3 -24px) — 디자인 시스템 문서에서 찾지 못함(잎 주석의 근거는 Dribbble 시안 11031094 · 21702579)
- **근거 없음**: 알약 꼴 표지 글(D-L1) — 레퍼런스의 표지 글은 모두 글 꼴
- **근거 없음**: 홍보 판의 짙은 바탕 토큰 — 패키지에 `--hero` 같은 반전 판 토큰이 없고, `Scope mode="dark"`는 앱 프리셋 다크를 따르지 않는다(G12)
- **확인 못 함**: 지금 block 바탕(`--action`)에 primary 단추를 넣었을 때 대비 · 경계가 보이는지 — 같은 토큰이라 묻힐 것으로 봄(추정 — 브라우저로 재지 않음)
- **확인 못 함**: Carbon for IBM.com 쓰는 법 본문(ibm.com/standards/carbon 쪽이 404 — 소스 · v10 목록 · Beacon 검사로 읽음) · Material 3 공식 본문(스크립트 페이지) · SAP Fiori Profile header 본문(403 — 검색 요약만) · Primer 꼴별 지침(upsell 쓰는 곳 — 링크된 쪽 못 읽음) · Polaris 문서 새 주소(GitHub 소스로 읽음 — 그 레포가 유지되는지)
- **확인 못 함**: LinkedIn · GitHub 프로필 머리 · Amazon 프로모 배너 — 쓰는 법 문서가 없는 제품 화면이라 꼴을 적지 않음
- **확인 못 함**: 탈출 수는 파일 grep으로 셈(D-L1 2 · D-L3 0 — 웹 decisions 17 · 47과 같음). 잎에서 `kriedombu-ui check` 탈출 장부를 돌려 보지 않음. 이 2줄은 원문 표에서 G4 「임의 폭 4」에도 들어 있다 — G4/G5와 함께 판정
- **G6 밖이지만 걸린 것**: D-L3 반원 게이지(패키지는 막대 `Meter`뿐) · 옆칸 폭 17.5rem · 18.5rem(G7) · 배너 제목 `--kui-t` 여러 줄(G5) · 배너 최소 높이 22rem(G4) — 후보에 넣지 않고 적기만 함

### 판정 항목과 그리는 법

#### 판정 항목(하나씩 — 원칙 3)

| # | 항목 | 후보 | 권고 |
| - | --- | --- | --- |
| 1 | 이름 | (1) `Banner` 그대로 — block = 홍보 판 · strip = 사이트 공지 (2) block을 `CalloutCard`(Polaris)로 가르고 `Banner`는 strip만 (3) block을 `MediaCard`(Polaris)로 | (1) + 쓰는 법 「피할 곳」 줄 |
| 2 | 행동 수 · 판 전체 링크 | (1) 하나(primary) (2) 둘(primary + secondary) — `href`와 배타 (3) 판 전체 링크(늘린 제목 링크) + 안쪽 단추 하나 | (2) |
| 3 | 표지 글 꼴 | (1) 글(`--kui-x` · 흐린 색 — `LinkCard` eyebrow · Carbon) (2) 꼬리표(`Tag` 알약 — D-L1) (3) 없음 | (1) · 20자 안쪽(Carbon) |
| 4 | 바탕 | (1) `--action`(지금 — 단추와 같은 색이라 행동이 있으면 단추 꼴을 바꿔야 함) (2) 옅은 판(`--sel` · 주 단추가 그대로 보임) (3) 짙은 판(`Scope mode="dark"` — G12 풀린 뒤) | (2)를 행동 있는 판의 바탕으로 · (1)은 행동 없는 판에 남김(추정 — 그림으로 봄) |
| 5 | 그림 자리 | (1) 없음 (2) 끝 칸(판 오른쪽 한 칸 · Polaris MediaCard · Dawn split) (3) 끝 칸 걸침(판 바탕을 좁히고 그림이 끝선을 넘음 — D-L1) (4) 판 끝까지(Radix Inset · `Photo radius="none"`) | (2) |
| 6 | 좁은 폭 그림 | (1) 숨김(D-L1 `hidden md:block`) (2) 위로 쌓음(Dawn 기본 · Polaris portrait) (3) 장식이면 숨김 · 뜻 있으면 쌓음 | (3) |
| 7 | 넘김 줄 안 그림 | (1) 장마다(`Banner` media) (2) 줄 전체에 하나(D-L1 — Rail 옆 자리가 필요) | (1) |
| 8 | 프로필 머리(D-L3) | (1) `Person`(왼쪽 · `Avatar` 40 · 모서리 8) (2) 가운데 큰 동그란 얼굴 80 + 판 바탕 고리(D-L3 · Tabler) — **G1 계정 꼴과 함께** | (1) |
| 9 | 칸 위로 걸친 표지(D-L3 곧 끝나는 것) | (1) 걸침 없음(`LinkCard horizontal` 그림 96 안쪽) (2) 위로 걸침(-24 · D-L3) | (1) |
| 10 | 옆칸 판 묶음(D-L3) | (1) `AsidePanel` 안 `Panel` 여럿(머리 · 내 현황 · 곧 끝나는 것) (2) `Panel` 하나 + 구분선 (3) 옅은 판 안 흰 칸(지금 — 판 안 판) | (1) |
| 11 | 제목 크기 | `--kui-s`(지금) / `--kui-t`(D-L1) / 큰 표시 단계 — **G4/G5와 함께 판정** | — |
| 12 | 판 최소 높이 | 없음 / 22rem(D-L1) — **G4와 함께 판정** | — |

#### 판정 페이지에서 지금 부품으로 그리는 법

자리: G1 · G2 · G14와 같은 견본 앱 판정 쪽 — `app/gap/[slug]/slugs.ts`의 `GAP_SLUGS`에 `"g6"`을 더하고 · `gap-demo.tsx`에 `if (slug === "g6") return <G6 q={q} />` · 새 `app/gap/[slug]/g6.tsx`("use client" · `pick()` 꼴 그대로) · 이음 CSS는 `app/gap/gap.css`에 `.demo-gap-g6-*`로(머리 주석 「판정 뒤 Banner · card.css로 옮기며 걷는다」). 셸 틀은 필요 없다 — `OverviewPage width="full"` 안에 그린다(`NextNavLocation`은 G1처럼 감싸도 됨).

그림 자산: 레포에 사진 파일이 없다(`public/`은 `.gitkeep`만 · 그림은 `app/icon.svg` 하나). 그림은 모두 `Photo src={null} alt="" placeholder="tone" seed="g6-1" cover={{ title: "겨울 기획", sub: "12월" }}`(시드 색 표지 — 잎 `CoverPhoto`와 같은 꼴)로 그린다. 판 끝까지 닿는 꼴은 `Photo ratio="fill" radius="none"`.

질의(모르는 값은 첫 값):

| 질의 | 값 | 그리는 것 |
| --- | --- | --- |
| `act` | `0` · `1` · `2` · `link` | `0`: 행동 없음. `1` · `2`: 판 안 `ButtonGroup` > `ButtonLink variant="primary"`(+ `variant="secondary"`). `link`: 지금 `Banner title description href`(판 전체 링크 — 비교용) |
| `eyebrow` | `text` · `tag` · `none` | `text`: `span.demo-gap-g6-eyebrow`(`.kui-link-card-eyebrow` 값 — `--kui-x` · `--kui-x-lh` · `--muted`). `tag`: `<Tag>신규</Tag>` |
| `tone` | `action` · `soft` · `dark` | 판 `div.demo-gap-g6-banner[data-tone]` — 값은 `.kui-banner`와 같고(`--kui-card-p` · `--kui-card-r` · 사이 `--kui-space-1`) 바탕만 `--action`/`--action-foreground` · `--sel`/`--foreground` · `dark`는 `<Scope mode="dark">`로 감싼 `--surface`(G12 — 이 레포 견본은 패키지 다크 그대로라 그림은 나옴) |
| `media` | `none` · `end` · `overhang` · `bleed` | `end`: 판을 두 열 격자(`.demo-gap-g6-banner[data-media="end"]` — 글 열 + 그림 열 · 그림 `Photo ratio="2:3"`). `overhang`: 판 바탕을 안쪽 상자(`.demo-gap-g6-bg` 폭 88%)로 그리고 그림 열이 그 끝을 넘어 겹침(`position: relative` 안 · 넘김 줄 안에서 잘리지 않는지 함께 봄). `bleed`: 그림 열에 `Photo ratio="fill" radius="none"`, 판 안쪽 여백을 그 쪽만 0(Radix Inset 꼴) |
| `narrow` | `hide` · `stack` | 컨테이너 질의(`container: g6 / inline-size` · 640 아래) — `hide`는 그림 열 `display: none` · `stack`은 그림을 글 위 한 열로 |
| `rail` | `0` · `1` | `1`: `<Rail title="안내" itemSize="full" controls="footer">` 안에 판 셋(장마다 행동 · 그림 — 항목 7 (1)) |
| `art` | `each` · `shared` | `shared`: G6 판 대신 잎 꼴 흉내 — Rail 밖 감싸개 `relative` + 그림 칸 `absolute`(항목 7 (2) · 이 쪽 CSS에만 `kui-allow overrides` 주석) |
| `head` | `person` · `round` | `AsidePanel aria-label="내 현황"` > `Panel`: `person`은 `<Person name="김담당" description="우수 회원" size="text" />` + `ButtonLink fullWidth variant="secondary"`. `round`는 가운데 `span.demo-gap-g6-face` 안 `<Avatar name="김담당" />`(감싸개가 80 · `border-radius: 50%` · `box-shadow: 0 0 0 4px var(--surface)` — `/* kui-allow overrides */` · G14 선례) + 이름 · 등급 · 단추 |
| `overlap` | `0` · `1` | 「곧 끝나는 것」 `<LinkCard orientation="horizontal" href="/gap/g6?at=next" title="…" description="12월 12일까지" media={<Photo … ratio="2:3" />} />` + `ProgressBar size="sm" label="지난 몫" value={60}`. `1`: 감싸개 `.demo-gap-g6-overlap`가 그림 칸(`.kui-link-card-media`)을 `margin-top: calc(-1 * var(--kui-space-6))`로 올림(`kui-allow overrides`) |
| `nest` | `aside` · `one` · `inner` | `aside`: `AsidePanel` 안 `Panel` 셋. `one`: `Panel` 하나 안 `Divider`로 나눔. `inner`: `Panel` 안 흰 칸(`div.demo-gap-g6-inner` — `--surface` 바탕 · `--kui-card-r`) — 지금 잎 꼴(렌더 검사 「표면 안 표면」이 날 것 — 판정용 그림이라 둠) |
| `title` · `minh` | `s` · `t` / `0` · `1` | 제목 글 크기 · 판 최소 높이 22rem — G4/G5 판정과 함께 볼 그림만 |

그림 조합(묶음 1처럼 라이트 · 다크 × 360 · 800 · 1280): 가 권고 `?act=2&eyebrow=text&tone=soft&media=end&narrow=stack&rail=1` · 잎 D-L1 흉내 `?act=2&eyebrow=tag&tone=dark&media=overhang&narrow=hide&rail=1&art=shared` · 지금 패키지 `?act=link&eyebrow=none&tone=action&media=none` · 바탕 충돌 확인 `?act=2&tone=action` · D-L3 권고 `?head=person&overlap=0&nest=aside` · D-L3 흉내 `?head=round&overlap=1&nest=inner`.

---

## G7 — 상세 옆칸의 따라옴(sticky)과 폭 열거형 (조사 · 2026-12-07)

- 원문(`docs/D10-옮기기-빈틈.md` 31줄): 「G7 | `Panel` · `DetailPage` | 따라옴(sticky) · 옆칸 폭이 256 · 320 · half뿐 | 웹 상세 옆칸 416 따라옴 → 320 따라오지 않음」
- 읽은 곳: kriedombu-ui `master` ea2d2fb(`components/templates/DetailPage.tsx` · `components/layout/Grid.tsx` 97-136 · `components/styles/layout.css` 247-314 · `templates.css` 1-35 · `components/card/Panel.tsx` · `SummaryPanel.tsx` · `card.css` 90-125 · `components/layout/page-vars.ts` · `tokens.css` 1-40 · `base.css` 1-12 · `components/lint/assembly.ts` 281-286 · `app/(kui)/parts/_usage/templates.ts` 115-142 · `contract/openapi.yaml` 1726-1727 · `docs/명세/40-카드-사진-배치-차트.md` 242-264 · 469-499 · 545-565 · `docs/명세/05-정한-것.md` 270-297 · 468-480 · `docs/명세/70-화면틀-동작.md` 194-209 · `docs/권고-기록.md` D10 ④ · `app/gap/**`) · 웹 보일러플레이트 `master` 3161ad3(읽기만 · git log/show) · 어드민 811c1ef 사본(읽기만) · 어드민 레포 `fullstack-boilerplate-admin-web` git log(읽기만)
- 이 글의 판단은 **코드 · 커밋 · 캡처 그림을 읽고 한 것**이다. 브라우저로 재지 않았다 — 「추정」은 그대로 추정이다.
- 이 절에서 쓰는 말: **따라옴** = 본문을 내리는 동안 옆칸이 머리글 아래에 붙어 화면에 남는 것(`position: sticky`). **두 열** = 본문과 옆칸이 나란히 서는 폭(패키지는 부모 800 — 화면 폭으로는 832부터, 아래 1-2).

### 1. 잎이 손수 만든 것 · 잃은 것 · 패키지 지금 꼴

#### 1-1. 웹 — 옮기기 전과 지금

견본 항목 상세 하나뿐이다(`app/(site)/(sample)/sample/items/[id]/page.tsx`). 웹에서 오른쪽 옆칸을 따라오게 한 곳은 git 이력 전체에서 이것 하나다(`git log -S "lg:sticky"` → e127508에서 넣고 b8d1c59에서 걷음).

| | 옮기기 전(`b8d1c59^` — 2026-12-05 직전) | 지금(3161ad3) |
| --- | --- | --- |
| 두 열 | `grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:gap-12`(83줄) — **화면 1024(lg)부터** · 옆칸 **최대 416**(`minmax(0,26rem)` — 줄어들 수 있음) · 사이 48 | `DetailPage aside` 기본 `asideWidth` 320(89-113줄) — **부모 800(화면 832)부터** · 옆칸 **고정 320** · 사이 `--kui-sec`(그림에서 24) |
| 옆칸 겉 | `div.self-start rounded-(--card-radius) border border-separator p-5 md:p-6`(99줄) — 테두리 카드 | 겉 없음 — 앱 `CommandPanel`의 날 `<section className="flex flex-col gap-5">`(`components/command/command-panel.tsx` 229-236)가 바로 옆칸에 |
| 따라옴 | `lg:sticky lg:top-[calc(var(--kui-header-h,0px)+2rem)]`(99줄) — 머리글 높이 + **32** 아래에 붙음. 처음은 `lg:top-8`(e127508 · 2026-10-08), 머리글을 붙인 fafc290(2026-10-20 · D55-①)에서 머리글 아래로 내림 | 없음 — 패키지 `DetailPage` 옆칸 자리에 따라옴이 없고, 내용이 `SummaryPanel`이 아니라 `isSticky`도 못 씀 |
| 머리 | 제목 · 분류 · 설명이 **왼쪽 열 안**(옆칸 위 끝이 제목 줄과 나란함) | `header`가 두 열 **위**로 올라감(옆칸이 제목 아래에서 시작) |
| 내용 | 손님: `Alert`(로그인 안내) · 로그인: `RequestPanel` = 앱 `CommandPanel`(단위 고르기 라디오 카드 넷 · 옵션 둘 · 미리 알림 · 「신청하기」 단추) | 같음(105-110줄) |

- 기록: 웹 `docs/decisions.md` 33줄 「상세 옆칸 416 따라옴 → 320」(D10 캡처 비교). 그림: `.captures/next-16.5/pages/sample_items_it-01-1280-light.jpg`(전 — 옆칸 808→1224 = 416 · 본문 56→760 = 704) ↔ `.captures/d11-after/pages/sample_items_it-01-1280-light.jpg`(뒤 — 옆칸 904→1224 = 320 · 본문 824)
- 탈출 수: **0**(`kui-allow` 없음 — 잎이 320 · 따라오지 않음을 받아들임). G14와 같이 「탈출 아님」인 빈틈이다
- 견본 데이터에서는 옛 따라옴이 **눈에 보이지 않았다**(추정): 1280 그림에서 본문 끝(약 570)이 옆칸 끝(약 916)보다 위라 두 열 줄 높이 = 옆칸 높이 → sticky가 움직일 자리가 없음. 따라옴이 보이는 것은 본문이 옆칸보다 긴 실제 상품 · 신청 화면이다. 곧 견본에서 **실제로 잃은 것은 폭(416 → 320)과 카드 겉**이고, 따라옴은 「긴 본문에서 쓰려던 자리」를 잃은 것이다
- 옛 옆칸 높이(1280 그림에서 약 696)는 화면 800에서 머리글 60을 빼면 들어가지만, 검토 막대(48)가 함께 붙어 있었다면 넘친다 — 옛 꼴은 넘칠 때의 처리가 없었다(넘치면 아래 끝이 본문 끝까지 내려가야 보임 — 추정)

#### 1-2. 어드민 — 같은 꼴 없음

- 어드민은 옮기기 전에도 옆칸 **320 · 따라오지 않음**이었다: `git show 251f12c`(2026-12-01) — `lg:grid-cols-[minmax(0,1fr)_320px]` 두 곳 → `Split layout="aside" asideWidth={320}`. `git log -G "(lg|xl|md):sticky|isSticky"`에 옆칸 커밋 없음(셸 상단바 · 옆 막대만)
- 지금(811c1ef 사본): 견본 항목 상세 · 관리자 상세가 `DetailPage` 안에서 `Split aside 320` + `AsidePanel` + `SummaryPanel`(**`isSticky` 없음**)을 손으로 조립 — 까닭은 G3(행동 자리 메뉴 단추 · `kui-allow no-page-skeleton`)이지 G7이 아니다. 내 계정은 `DetailPage aside`(320)

#### 1-3. 패키지 지금 꼴

**폭 선택지 · 쌓기**

| 값 | 어디서 | 두 열이 서는 폭 | 좁을 때 |
| --- | --- | --- | --- |
| `320`(기본) | `Split layout="aside"` → `grid-template-columns: minmax(0, 1fr) 320px`(`layout.css` 262-265) | `@container kui (min-width: 800px)` — 뿌리는 `.kui-grid-box`(`layout.css` 119-123). 쪽 `Container`가 좌우 `--kui-gut` 16을 빼므로 **화면 832부터** | 한 열 · **DOM 순서 = 본문 → 옆칸**(`Split`이 children 순서대로 칸을 그림 — `Grid.tsx` 125-129) |
| `256` | 같은 줄 `[data-aside="256"]`(266-268) | 같음 | 같음 |
| `half` | `Split layout="half"` → `repeat(2, minmax(0,1fr))`(270-273) · 옆칸은 `max-width: var(--kui-form-max)` 448(`templates.css` 30-33) | 부모 760(화면 792) | 같음 |

- 1280에서 본문 폭(쪽 1200 − 거터 32 = 1168, 사이 24): 320 → 824 · 256 → 888 · half → 칸 564씩, 옆칸은 448로 **칸 왼쪽에 붙고 오른쪽 116이 빔**(코드 읽기 — 추정)
- 폭 근거: 명세 40의 94 `Split asideWidth 256 · 320`(479줄) · 70 「두 열(본문 + 옆칸 320): 부모 800부터」(198줄) · 권고 기록 D10 ④ 「옆칸 `256 · 320 · half` — 탈출 7곳이 쓰던 값 그대로(판정 값)」(452줄). **256의 출처 줄은 찾지 못했다**(70 209줄 「어드민 옆 막대 256」 · 221줄 「나머지 기초 6은 256」은 다른 자리의 256) — 「확인 못 함」
- 폭 토큰: `--kui-panel-w` **400**(`ListDetailPage` 오른쪽 패널 — `templates.css` 156) · `--kui-form-max` 448 · `--kui-focus-max` 400. 416은 토큰에 없다

**따라옴 — `Panel`에 없고 `SummaryPanel`에만 있다**

- `Panel`(`Panel.tsx`)에는 따라옴 속성이 없다. 명세 40의 48 Panel 「읽는 판」에도 없다
- 따라옴은 **`SummaryPanel isSticky`** 하나뿐이다(`SummaryPanel.tsx` 22-66 · `card.css` 111-116): `@container kui (min-width: 800px) { .kui-summary[data-sticky] { position: sticky; top: var(--kui-header-h) } }` — 위 틈 **0**. 판이 `innerHeight − --kui-header-h`보다 길면 `data-sticky`를 떼어 따라오지 않음(`observeSize` + resize)
- 결정 기록(인용):
  - 명세 40의 54: 「따라옴: 두 열일 때만 `position: sticky; top: var(--kui-header-h)`(대런 1024 이상). 한 열이면 따라오지 않음」(256줄) · 「시험: … 고정 머리글 아래에 붙음(머리글이 얇아진 뒤에도)」(264줄)
  - 05 정한 것 40 표 15 · 16: 「두 열이 선 폭(부모 800)부터. 판이 화면보다 길면 따라오지 않음」(286줄) · 카드 · 배치 54: 「따라옴은 `@container kui (min-width: 800px)`(Split 뿌리)이고, 판이 (화면 − 머리글)보다 길면 끔」(478줄)
  - 94 Split: 「칸은 줄 높이까지 늘어남」(05 480줄) — `DetailPage` 머리말 「칸은 줄 높이까지 늘어나 안의 판이 따라올(sticky) 자리를 가진다」(24줄) · `templates.css` 25-29(`.kui-split-cell > .kui-page-aside { flex: 1 0 auto }`). **자리는 이미 있고, 따라오는 것을 「요약 판 하나」로만 정해 둔 것**이다
- `Panel`에 따라옴을 두지 않은 까닭을 적은 결정 줄은 찾지 못했다(「확인 못 함」). 위 인용으로 보면 따라옴은 54(요약 · 결제 금액 판)의 동작으로만 정해졌다
- 쓰는 곳: 패키지 견본 화면(`app/(sample)`)의 `DetailPage` 셋 모두 `isSticky`를 쓰지 않는다(상품 상세 `half` · 주문 상세 `SummaryPanel` 따라옴 없음). `isSticky`는 부품 쪽 데모(`app/(kui)/parts/_demos/summary-panel.tsx`)와 쓰는 법(`_usage/card.ts` 151 · 162)에만. 두 잎도 0(grep)

**높이 변수와의 관계(G14와 겹치는 곳)**

- 따라오는 판의 위 = `--kui-header-h`(머리글이 잰 높이 · 큰 것). 위 띠(`Banner strip` · `--kui-top-h`)는 흐름 안이라 빼지 않아도 됨
- 「판이 길다」의 잣대가 `innerHeight − 머리글`뿐이다 — **아래 고정 막대(`--kui-float-h` · StickyBar)를 빼지 않는다**. 막대 꼴 StickyBar는 화면 전체 폭 · z 30이라, 판 아래 끝이 `화면 − 막대`를 넘으면 따라오는 판의 아래(주 단추 자리)를 막대가 덮는다(코드 읽기 — 추정)
- `page-vars.ts` `reveal()`(49-60)은 붙은(sticky · fixed) 요소 안의 초점은 밀지 않는다(`isPinned`). 따라오는 판 안 초점이 화면 밖이면 문서를 밀어도 판이 같이 움직이지 않으니 맞는 처리이고, 그래서 「길면 끔」이 초점 가림을 막는 유일한 장치다
- 처음 그림(서버 렌더)에서는 `tall = false`라 `data-sticky`가 붙은 채 나온다 — 자바스크립트가 돌기 전 · 꺼졌을 때는 긴 판도 따라온다(코드 읽기 — 추정)

#### 1-4. 같은 꼴 훑기(웹 · 어드민)

- **손 두 열의 오른쪽 칸 폭**: 웹에 `DetailPage` · `Split`을 거치지 않은 「본문 + 오른쪽 칸」 손 격자가 다섯 곳 더 있다 — `components/presets/w-l3/detail.tsx:95` 208(`13rem`) · `d-l1/home.tsx:34` 280(`17.5rem`) · `d-l3/home.tsx:36` · `d-l3/list.tsx:27` 296(`18.5rem`) · `d-l3/detail.tsx:26` **336**(`21rem` — `DetailPage` children 안에서 옆칸을 다시 만듦 · 명령 칸 겉은 `rounded bg-(--panel) p-3` 안 `bg-surface p-5`). 화면 1024(lg)부터 두 열 · 따라옴 없음
- 이것들은 탈출 장부에 없다 — 조립 린트 `no-arbitrary-width`가 `w-[…]` · `max-w-[…]` · `min-w-[…]` · `size-[…]`만 본다(`components/lint/assembly.ts` 283). `grid-cols-[…_21rem]`의 날 길이는 잡지 않는다. 손 `sticky` 클래스를 보는 규칙도 없다(`components/lint` grep 0)
- 어드민: 손 두 열 · 손 sticky 모두 셸(상단바 · 옆 막대)뿐(811c1ef `components/shell/shell.tsx` 69 · 116)
- 곧 잎의 오른쪽 칸 폭은 **208 · 280 · 296 · 320 · 336 · 416**으로 흩어져 있었고, 패키지 열거형으로 들어온 것은 320 하나다. 이 가운데 무엇을 G7로 걷을지(프리셋 배치 — G4와 겹칠 수 있음)는 「확인 못 함」

### 2. 레퍼런스

#### 옆칸 폭

| 출처 | 값 | 따라옴 | 좁을 때 |
| --- | --- | --- | --- |
| [Primer React — PageLayout](https://primer.style/product/components/page-layout/) · 소스 [`PageLayout.module.css`](https://github.com/primer/react/blob/main/packages/react/src/PageLayout/PageLayout.module.css) · [`PageLayout.tsx`](https://github.com/primer/react/blob/main/packages/react/src/PageLayout/PageLayout.tsx) | `Pane width` `small` · `medium`(기본) · `large` — 화면 768부터 240 · 256 · 256, **1012부터 256 · 296 · 320**(폭이 단계로 넓어짐) · 사용자 끌기(`resizable`)는 최소 256 · 그 밖은 `{min, default, max}` 객체 | **`sticky` 속성이 칸(Pane)에** 있다(기본 false) · `offsetHeader`(「Pushes a sticky pane down to make room for a sticky header」) · CSS: 768부터만 `position: sticky; top: var(--offset-header); max-height: 100vh` + 칸 `overflow: auto` · 넘치면 `tabIndex=0 role="region"` + 이름이 없으면 경고(소스 664 · 737-750) | 768 아래 sticky 없음 · `position="end"`는 본문 뒤(`order` 3), `start`는 앞 |
| Primer — [SplitPageLayout](https://primer.style/product/components/split-page-layout) · 소스 `SplitPageLayout.tsx` | `width` 기본 `large`(320) | `Pane sticky` **기본 true**(77-78줄) | 같음 |
| [Carbon for IBM Products — SidePanel 크기](https://cdn.jsdelivr.net/npm/@carbon/ibm-products-styles/scss/components/SidePanel/_side-panel-variables.scss) | **xs 16rem(256) · sm 20rem(320)** · md 30rem(480) · lg 40rem(640) · xl 65rem · 2xl 80rem | 옆 패널은 밀어내거나 덮는 패널(페이지 안 옆칸 아님) — 쪽 안 따라옴 규칙은 찾지 못함(근거 없음) | — |
| [Carbon — 2x Grid](https://carbondesignsystem.com/elements/2x-grid/overview/) | lg 1056 · xlg 1312 · max 1584에서 16열 · 거터 32. 「Fixed panels … keep a static width … sit outside the responsive grid」 · 「side panels have a fixed width」 | 문서에 sticky 언급 없음 | — |
| [Shopify Polaris — Layout](https://github.com/Shopify/polaris/blob/main/polaris-react/src/components/Layout/Layout.module.css) · 변수 [`AppProvider/global.css`](https://github.com/Shopify/polaris/blob/main/polaris-react/src/components/AppProvider/global.css) 17-22 | 주 칸 480–662 · **보조 칸 240–320**(`--pg-layout-width-secondary-min/max`) · `oneThird` 바탕 240 · `oneHalf` 450 · 주:보조 = 2:1 | Layout CSS에 sticky 0(grep) | `flex-wrap: wrap` — 보조 칸이 아래로 |
| [Every Layout — Sidebar](https://every-layout.dev/layouts/sidebar/) | `sideWidth`(정한 값 없음 — 내용 폭) · **`contentMin` 50%**(본문이 50% 아래가 되면 쌓임) · `noStretch` | 다루지 않음 | 미디어 질의 없이 본문 50% 문턱에서 쌓임 |
| [Atlassian — navigation-system layout](https://atlassian.design/components/navigation-system/layout/code) | `Panel`(앱 오른쪽 전체 높이 칸) 기본 320(1023 아래) · **400**(1024–1767) · 500(1768+) · 최소 320 · `PanelLayout` 기본 365 | Panel은 셸 칸이라 따로 스크롤(문서 따라옴 아님) | 좁으면 덮개 |
| [Material 3 — canonical layouts(Android 개발 문서)](https://developer.android.com/develop/adaptive-apps/guides/canonical-layouts) | supporting pane: medium 반반 · **expanded 70 : 30** | — | compact는 「below the main content or inside a bottom sheet」 |
| [Radix Themes — Container](https://www.radix-ui.com/themes/docs/components/container) | 1 · 448 / 2 · 688 / 3 · 880 / 4 · 1136 — 옆칸 폭 값은 없음 | 없음 | — |

#### 따라옴 · 접근성

| 출처 | 내용 |
| --- | --- |
| [WCAG 2.2 이해 문서 SC 1.4.10 Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) | 320 CSS px = 1280에서 400% 확대 · 높이 256 = 1024에서 400%. 고정 · 붙은 요소는 「significantly reduce the available space」 · 「It is strongly suggested that at smaller viewport sizes that such components are modified to have static positioning」(권고 기법 C34) |
| [WCAG 기법 C34 — media queries to un-fix sticky headers/footers](https://www.w3.org/WAI/WCAG22/Techniques/css/C34) | 「present content with sticky headers and footers when there is enough space」 — 예시는 **`@media (min-height: 480px)`일 때만 sticky** · 가로 놓인 폰은 static. 시험: 1280×1024에서 확대 · 크기를 줄이며 풀리는지 |
| WCAG 2.2 [SC 2.4.11 Focus Not Obscured (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html) · [F110](https://www.w3.org/WAI/WCAG22/Techniques/failures/F110) | (G14 2절에서 읽음) 붙은 요소가 초점을 **완전히** 가리면 실패. 옆칸은 본문과 다른 열이라 본문 초점을 덮지 않음 — 걸리는 것은 ① 붙은 머리글 아래로 옆칸이 들어가는 것(위 틈) ② 아래 고정 막대가 옆칸 아래 끝을 덮는 것 ③ 옆칸이 화면보다 길어 아래 칸에 초점이 가도 보이지 않는 것 |
| [GOV.UK 기술 블로그 — sticky elements(2018)](https://technology.blog.gov.uk/2018/05/21/sticky-elements-functionality-and-accessibility-testing/) | (G14 2절에서 읽음) 「A safer use would be a sticky element positioned over an empty part of the page, or to have the content scroll in a way that it is never overlapped by the sticky element」 — 제 열에 선 옆칸은 이 「안전한 쓰임」에 든다 |
| [UMD Design System — Sticky columns](https://designsystem.umd.edu/components/sticky-columns) | 「works best when the non-sticky column contains longer content」 — 위 틈 · 좁은 폭 · 긴 칸은 다루지 않음 |
| WAI-ARIA APG | 따라오는 칸 패턴 없음(근거 없음). 옆칸은 `complementary`(aside) 또는 이름 붙은 `region` — 지금 `AsidePanel`(aside) · `SummaryPanel`(aside, Aside 안이면 section)이 이미 그 꼴 |

#### 정리 — 레퍼런스끼리 같은 것

1. **옆칸 폭은 256 · 320 언저리에 모인다** — Primer 256 · 296 · 320 · Carbon xs 256 · sm 320 · Polaris 보조 240–320. 320을 넘는 값은 셸 칸(Atlassian Panel 400)이나 덮는 패널(Carbon md 480)이고, **쪽 안 옆칸으로 416을 주는 곳은 없다**
2. **따라옴은 칸(배치 영역)의 속성이다** — Primer `PageLayout.Pane sticky` · `SplitPageLayout.Pane sticky=true`. 카드 · 판 부품에 따라옴을 두는 레퍼런스는 찾지 못했다(Polaris Card · Carbon Tile · Radix Card 모두 없음 — 근거 없음으로 적음)
3. **좁으면 따라오지 않는다** — Primer 768 아래 · C34 높이 480 아래 · 이 패키지 부모 800 아래
4. **칸이 화면보다 길 때 두 갈래** — Primer는 `max-height: 100vh` + 칸 스크롤 + `tabIndex=0 role=region` 이름(초점으로 스크롤 가능), 이 패키지 05 40-16은 「길면 따라오지 않음」. 둘 다 「잘려서 못 닿는 아래」를 막는다
5. **좁은 폭 쌓기는 본문 → 옆칸**이 기본(Primer `end` · Polaris wrap · M3 「below the main content」). Primer만 `positionWhenNarrow start`로 앞에 둘 수 있다

### 3. 후보

폭과 따라옴은 따로 고른다(조합 가능).

#### 3-1. 옆칸 폭

| | W가. 셋 유지(256 · 320 · half) | W나. 넷째 값 `400`(`--kui-panel-w`) | W다. Primer 꼴 단계(320 → 1024부터 400) |
| --- | --- | --- | --- |
| 무엇 | 지금 그대로. 더 넓은 옆칸은 `half`(최대 448) | `asideWidth: 256 \| 320 \| 400 \| "half"` — 값은 이미 있는 토큰(`ListDetailPage` 오른쪽 패널과 같은 폭) | `asideWidth: "wide"` — 부모 800–1023은 320, 부모 1024부터 400(Primer `large`가 768–1011 256 → 1012+ 320으로 넓어지는 꼴) |
| 1280 본문 | 824(320) | 744 | 744 |
| 1024 본문(부모 992) | 648 | 568 | 568 |
| 두 열 시작(부모 800) 본문 | 456 | **376**(부모의 47% — Every Layout `contentMin` 50%보다 좁음) | 456(320으로 시작) |
| 잎 원래(416)에 가까움 | −96 | −16 | 1024부터 −16 |
| 레퍼런스 | Primer · Carbon · Polaris가 모두 256 · 320 안 | 쪽 안 옆칸 400은 없음 — Atlassian 셸 Panel 400 · 패키지 안 선례(`--kui-panel-w`)뿐 | 단계는 Primer, 값 400은 W나와 같음 |
| 조립 흔들림 | 없음 | 값 하나 늘어남(열거형이라 숫자 폭은 여전히 tsc 오류) | 값 하나(이름형) — 두 열 문턱이 둘이 되어 그림 기준 조각이 늘어남 |

#### 3-2. 따라옴

| | 가. 틀이 옆칸 자리째 따라오게(`DetailPage asideSticky`) | 나. 판마다(`Panel isSticky` — `SummaryPanel` 것을 `Panel`로 넓힘) | 다. 없음 유지(`SummaryPanel isSticky`만) |
| --- | --- | --- | --- |
| API | `DetailPage`에 `asideSticky?: boolean`(기본 false — Primer `PageLayout.Pane`와 같은 기본). 틀이 옆칸 안쪽 감싸개 하나를 따라오게 함 — 옆칸 안의 판이 여럿이어도 한 덩어리 | `PanelProps`에 `isSticky?: boolean` — 어느 `Panel`이든 | 그대로. 잎은 내용을 `SummaryPanel`로 감쌀 때만 따라옴 |
| 규칙(가 · 나 같음) | 두 열일 때만(부모 800 · half는 760) · 위 = `--kui-header-h` + 틈(판정 3) · 옆칸이 (쓸 수 있는 높이 − 머리글 − 틈 − 아래 막대)보다 길면 끔(05 40-16을 그대로 · 아래 막대는 G14 가의 `--kui-screen-h`로 함께) | 같음 | 지금 규칙(위 틈 0 · 아래 막대 안 뺌) |
| 잎 원래 모양(416 따라옴)에 | **따라옴 되찾음** — 앱 `CommandPanel`(app section)을 그대로 넣어도 됨. 카드 겉은 잎이 `Panel as="div"`로 감쌈(옛 겉과 같은 몫) | 되찾음 — 단 `CommandPanel`을 `Panel isSticky`로 감싸야 함 | 못 찾음 — `SummaryPanel`은 `title` 필수 · 제 `h2`를 그려 `CommandPanel`의 `h2`와 제목이 둘 |
| 조립 흔들림(아무 판이나 sticky) | **막음** — 따라오는 자리는 상세 틀의 옆칸 하나. 본문 열 · 목록 · 폼 판은 따라올 길이 없음 | **열림** — 본문 판 · 목록 판도 sticky 가능. 한 옆칸에 판 둘을 따라오게 하면 같은 `top`에 **겹쳐 올라탐**(sticky 형제는 서로를 밀지 않음 — 추정) | 막음(지금처럼) — 대신 따라옴이 필요한 잎은 손 `sticky`로 탈출(린트가 못 잡음 — 1-4) |
| 레퍼런스 | Primer `Pane sticky` · `SplitPageLayout` · GOV.UK 「empty part of the page」 | 판 · 카드에 sticky를 두는 레퍼런스 없음(근거 없음) | 05 40-16 · 54(지금 결정) |
| `SummaryPanel isSticky`와 | 겹침 — 틀 옆칸이 따라오면 안의 `isSticky`는 움직일 자리가 없어 효과 없음(추정). 걷을지 · `Split`을 바로 쓰는 곳(어드민 G3 탈출)용으로 남길지가 설계 판정 | `Panel`로 합쳐짐 | 그대로 |
| 바꿀 곳(추정) | `DetailPage.tsx` · `templates.css`(감싸개 sticky · 문턱) · 긴 판 재기(`SummaryPanel` 것을 공용 훅으로) · 계약 · 쓰는 법 · 매니페스트 · 형 시험 | `Panel.tsx` · `card.css` · 계약 · 쓰는 법 · 매니페스트 | 없음 |

#### 3-3. 높이가 모자랄 때(가 · 나 공통)

| | H가. 따라오지 않음(지금 05 40-16) | H나. 최대 높이 + 제 스크롤(Primer) |
| --- | --- | --- |
| 꼴 | 옆칸이 길면 문서와 함께 흐름 | `max-height: 쓸 수 있는 높이 − 머리글 − 틈 × 2` · `overflow: auto` · 넘칠 때 `tabIndex=0 role="region"` + 이름 |
| 스크롤 | 하나(문서) | 둘(문서 + 옆칸) — 휠 · 터치가 옆칸 끝에서 문서로 넘어감 |
| 초점 | 문서가 밀어 보여 줌(이미 됨) | 칸 안 초점은 칸이 스스로 스크롤 · 칸 자체가 Tab 자리 하나 늘어남 |
| 낮은 화면(C34) | 길면 저절로 풀림. JS 전 · 꺼짐에는 붙은 채 나옴(1-3) → CSS 받침 `@media (min-height: 480px)`(C34 값)을 함께 두면 막힘 | 칸이 낮은 화면에서 아주 작아짐(360 높이 − 머리글 64 − 틈 → 약 260 — 추정) |
| 레퍼런스 | 05 40-16 · GOV.UK | Primer PageLayout |

### 4. 권고

**폭 W가(셋 유지) + 따라옴 가(`DetailPage asideSticky`) + 높이 H가(길면 끔 · C34 받침)** 를 권고한다.

1. **따라옴은 칸의 속성이다.** 레퍼런스 가운데 따라옴을 둔 곳(Primer)은 모두 배치 영역(`Pane`)에 둔다. 이 패키지도 이미 「칸은 줄 높이까지 늘어나 따라올 자리를 가진다」(`DetailPage` 24줄 · 05 94)로 자리를 틀에 만들어 두었고, 빠진 것은 「무엇이 따라오나」를 틀이 정하는 한 줄이다. 나(판마다)는 원칙 1(시스템이 정하고 화면이 따른다)에 어긋나 아무 판이나 sticky가 되고, 한 옆칸 안 판 둘이 겹치는 새 결함 꼴을 연다
2. **잎이 잃은 것을 되찾는다.** 가는 앱 부품(`CommandPanel`)을 감싸지 않고 따라오게 하므로 웹 견본 · 프리셋 명령 칸이 그대로 들어간다. 다는 `SummaryPanel`의 제목 꼴 때문에 웹 명령 칸에 쓸 수 없어, 따라옴이 필요한 잎은 다시 손 `sticky`로 탈출한다(지금 린트가 못 잡는 꼴 — 1-4)
3. **폭은 레퍼런스가 모인 곳에 둔다.** 쪽 안 옆칸은 Primer · Carbon · Polaris 모두 256 · 320 안이고 416을 주는 곳은 없다. 웹 명령 칸은 320에서 넘침 없이 들어간다(그림 `d11-after` — 라디오 카드 설명 한 줄 · 단추 꽉). 넓은 구매 칸은 이미 `half`(최대 448 · 70 화면3 판정)가 있다. 400을 더하면 두 열 시작 폭에서 본문이 부모의 절반 아래로 떨어진다(W나 376 — Every Layout `contentMin` 50%와 어긋남). 다만 「잎 원래 모양에 얼마나 가까운가」는 사람이 그림으로 볼 몫이라 W나 · W다를 판정 그림에 함께 그린다
4. **길면 끄는 지금 결정(05 40-16)을 틀로 올린다.** 한 스크롤을 지키고(제 스크롤 칸은 Tab 자리 · 휠 넘김이 늘어남), 아래 막대를 높이 재기에 넣으면 G14 가(`--kui-screen-h`가 아래 막대를 뺌)와 같은 식 하나로 끝난다. 자바스크립트 전 · 꺼짐에는 C34의 `min-height: 480px` 받침으로 낮은 화면에서 풀리게 한다

구현 때 사람이 정할 것(설계 판정 — 모양 아님):

- `SummaryPanel isSticky`의 거취 — 걷음(따라오는 길을 틀 하나로 · 패키지 견본 화면 · 두 잎 쓰는 곳 0) / `Split`을 바로 쓰는 화면용으로 남김(어드민 G3 탈출이 풀리면 쓰는 곳이 없어짐)
- 긴 판 재기의 잣대 — `innerHeight`(지금) / `--kui-screen-h`(G14 가 뒤 — 아래 막대가 빠진 높이)
- 다시 생기지 않게 막는 검사: ① 조립 린트 `no-arbitrary-width`가 `grid-cols-[…]` · `grid-template-columns`의 날 길이(rem · px)도 잡게(1-4 웹 다섯 곳 — 위반 주입은 `lg:grid-cols-[minmax(0,1fr)_26rem]` 한 줄 → 빨강 → 원복 → 초록) ② 손 `sticky`(`sticky` · `lg:sticky` 클래스 · `position: sticky` 스타일)를 패키지 밖에서 잡는 규칙(탈출 이유 필수) ③ 브라우저 시험: 긴 본문 + `asideSticky`에서 내린 뒤 옆칸 위 = 머리글 아래 + 틈 · 긴 옆칸이면 따라오지 않음 · 막대가 옆칸 주 단추를 덮지 않음 — 주입은 「긴 판 재기를 끔」 → 빨강

### 5. 근거 없음 · 확인 못 함

- **근거 없음**: 판 · 카드 부품에 따라옴을 두는 디자인 시스템(Polaris Card · Carbon Tile · Radix Card · Primer Box 모두 없음 — 후보 나의 근거가 없음). 따라오는 옆칸의 위 틈 값(Primer `offsetHeader`는 앱이 정함 · 잎 32 · 패키지 0 — 레퍼런스에 수가 없음). 416 폭(어느 레퍼런스에도 없음 — 잎 `26rem`의 출처는 커밋 e127508에 적혀 있지 않음). Carbon의 쪽 안 sticky 쓰는 규칙(2x Grid · side panel 문서에 sticky 언급 없음 — 검색으로도 못 찾음). WAI-ARIA APG의 따라오는 칸 패턴
- **확인 못 함**: 256의 결정 출처 줄(명세 40 479줄에 값만 있음) · `Panel`에 따라옴을 두지 않은 까닭을 적은 결정 줄 · M3 공식 지침(m3.material.io)의 supporting pane 고정 폭(dp — 본문을 못 읽음 · Android 개발 문서의 70:30만) · Carbon for IBM Products 사용 지침 본문(「IBMers only」 — 크기 값은 SCSS로 읽음) · Atlassian 쪽 안 옆칸(`Aside`) 부품 유무(지금 문서에는 셸 `Panel`만)
- **확인 못 함(재지 않음 — 추정)**: 옛 잎 따라옴이 견본 데이터에서 보이지 않았다는 것(그림 좌표로 짐작) · 옛 옆칸이 검토 막대와 함께일 때 넘쳤는지(캡처 화면 높이를 모름) · `half` 옆칸이 칸 왼쪽에 붙어 오른쪽이 비는 것 · sticky 형제 둘의 겹침(후보 나) · `SummaryPanel`이 처음 그림에서 길어도 붙은 채 나오는 것 · 머리글이 얇아질 때 긴 판 재기가 다시 도는지(`--kui-header-h`가 바뀌어도 `observeSize`는 판만 봄)
- **확인 못 함**: 1-4 손 두 열 다섯 곳(프리셋 배치)을 G7로 걷을지 G4(배치 부품)로 걷을지 — 원문 G7 「잎에서」 칸은 견본 상세 하나만 적었다
- 원문 밖이지만 걸린 것: 웹 옆칸이 잃은 **카드 겉**(테두리 · 모서리 · 안쪽 여백) — 따라옴 · 폭과 따로, 잎이 `Panel as="div"`로 감싸면 되나 손님 `Alert`를 판 안에 두면 F2(표면 안 표면)에 걸린다. 그리고 옛 꼴은 제목이 왼쪽 열 안이라 옆칸 위 끝이 제목과 나란했는데 지금 틀은 머리가 두 열 위다 — 이것은 D10 ④ 틀 판정(영역 순서) 몫이라 후보에 넣지 않고 적기만 함

### 판정 항목과 그리는 법

#### 사람이 판정할 모양

| # | 항목 | 고를 것 | 권고 |
| --- | --- | --- | --- |
| G7-1 | 옆칸 폭 | 셋 유지(320) / 400 더함 / 단계(320 → 1024부터 400) / 448(`half` 옆칸 폭을 두 열 옆칸으로) — 잎 원래 416을 비교 기준으로 나란히 | 셋 유지 |
| G7-2 | 따라옴 자리 | 가 틀 옆칸 자리째 / 나 판마다 / 다 없음 | 가 |
| G7-3 | 따라올 때 위 틈 | 0(지금 `SummaryPanel`) / 12(`scroll-padding-top`과 같은 줄 — 114) / `--kui-sec`(쪽 위 여백과 같음 · 보통 밀도 32 = 잎 `2rem`) | `--kui-sec`(잎 원래와 같고 새 값이 아님) — 그림으로 판정 |
| G7-4 | 높이가 모자랄 때 | 따라오지 않음 / 최대 높이 + 제 스크롤 | 따라오지 않음 |
| G7-5 | `half`에도 따라옴 | 따라옴(부모 760부터) / 따라오지 않음 | 그림으로 판정(상품 상세 구매 칸 — 70 화면3) |
| G7-6 | 좁은 폭 옆칸 자리 | 본문 아래(지금 · Primer `end` · M3) / 본문 위(Primer `positionWhenNarrow start`) | 본문 아래 |
| G7-7 | 아래 고정 막대와 함께 | 긴 판 재기에서 막대 높이를 뺌(G14 가와 한 식) — 그림은 막대가 주 단추를 덮는 지금 꼴과 뺀 꼴 | 뺌(설계 판정 · G14와 함께) |

#### 판정 페이지에서 지금 부품으로 그리는 법

자리: 묶음 1과 같은 판정 쪽 `/gap/g7`(검토 모드만). `app/gap/[slug]/slugs.ts`의 `GAP_SLUGS`에 `"g7"` · `gap-demo.tsx`에 갈래 하나 · 새 파일 `app/gap/[slug]/g7.tsx` · 이음 CSS는 `app/gap/gap.css`에 `.demo-gap-*`(G14처럼 덮는 줄은 `kui-allow overrides: 판정 쪽 후보 흉내 — 판정 뒤 걷는다` 주석).

부품 조합(모든 후보 같은 뼈대):

- `NextNavLocation` > **`SiteFrame`**(brand · nav · navTitle · footer — 셸은 G7 몫이 아니라 지금 틀 그대로. 머리글이 `--kui-header-h`를 적어야 위 틈이 맞음) > 감싸개 `div.demo-gap-w[data-w]` > **`DetailPage`**(`header={{ title: "견본 항목 01", description, meta: "분류 1", parentLink }}` · `asideWidth`는 `w`가 256 · 320 · half면 그 값, 그 밖은 320을 주고 이음 CSS가 폭을 바꿈)
- 본문(children): `Panel title="위치별 단위"` + 단위 줄 넷(`StatusBadge`) — `long=1`이면 그 아래 `Panel` 열 개(본문이 옆칸보다 길어 따라옴이 보이게)
- 옆칸(aside): `content=command` → `Panel as="div"` 안에 제목 `h2 신청하기` · `RadioGroup`(보기 넷 · 설명 붙음 — 잎 라디오 카드 흉내) · `SegmentedControl`(기한 있음 · 없음) · 안내 `p` · `Button fullWidth 신청하기`(잎 신청 칸 높이 약 700 — 1280 그림) / `content=two` → 위 판 + `ActivityPanel`(판 둘 — 후보 나의 겹침을 보임) / `content=tall` → 보기 여덟(화면보다 긴 옆칸)
- `bar=1` → `StickyBar position="fixed"`(G14 g14.tsx 「견적 요청」 막대 그대로)

질의(모르는 값은 첫 값):

| 질의 | 값 | 흉내 |
| --- | --- | --- |
| `w` | `320` · `256` · `half` · `400` · `448` · `416` · `step` | 앞 셋은 `asideWidth` 그대로. 나머지는 `@container kui (min-width: 800px) { .demo-gap-w[data-w="400"] .kui-split[data-layout="aside"]:not([data-single]) { grid-template-columns: minmax(0, 1fr) var(--kui-panel-w) } }` 꼴(448은 `var(--kui-form-max)` · 416은 `416px` — 잎 원래 비교 기준 · `step`은 800–1023 320 · `@container kui (min-width: 1024px)`부터 400) |
| `follow` | `none` · `frame` · `panel` | `frame`(가): 옆칸 내용 전체를 `div.demo-gap-follow` 하나로 감쌈 · `panel`(나): 옆칸 안 판마다 `div.demo-gap-follow`로 감쌈 · `none`(다): 감싸지 않음. CSS `@container kui (min-width: 800px) { .demo-gap-follow[data-on] { position: sticky; top: calc(var(--kui-header-h) + var(--_gap)) } }`(`half`면 760). `.kui-split-cell > .kui-page-aside`가 이미 줄 높이까지 늘어나므로 감싸개만 붙이면 따라옴(`SummaryPanel`과 같은 자리) |
| `top` | `sec` · `0` · `12` | `.demo-gap-follow[data-top="sec"] { --_gap: var(--kui-sec) }` · `0` · `12px` |
| `tall` | `off` · `scroll` | `off`: 쪽이 감싸개 높이를 재서(`SummaryPanel` 측정과 같은 식에 `--kui-float-h`를 더 뺌) 길면 `data-on`을 뗌 · `scroll`: `max-height: calc(var(--kui-screen-h) - var(--kui-header-h) - 2 * var(--_gap)); overflow: auto` + 넘칠 때 `tabIndex={0} role="region" aria-label="신청 칸"` |
| `narrow` | `end` · `start` | `start`: `@container kui (max-width: 799.98px) { .demo-gap-w[data-narrow="start"] .kui-split > .kui-split-cell:last-child { order: -1 } }` |
| `content` · `long` · `bar` | 위 「부품 조합」 | — |

찍는 폭 · 높이 · 스크롤 위치(라이트 · 다크 — 묶음 1과 같이):

| 화면 | 보는 것 | 스크롤 |
| --- | --- | --- |
| 360×800 | 쌓기 순서(G7-6) · 따라오지 않음 | 0 · 옆칸 머리가 화면 위에 올 때 |
| 800×800 | **아직 한 열**(부모 768 < 800) — 두 열 문턱 | 0 |
| 1024×768 | 두 열 시작 근처 본문 폭(G7-1 — 320 648 · 400 568 · 448 520 · 416 528(잎 원래 · 사이 48이면)) · `step`이 400으로 바뀌는 자리 | 0 · 600 |
| 1280×800 | 따라옴(G7-2 · 3 · 5) — `long=1` | 0 · 600(옆칸이 머리글 아래에 붙음) · 문서 끝(바닥글이 보이며 옆칸이 풀려 올라감) |
| 1280×480 | C34 문턱 · 긴 판(G7-4) — `content=command`가 넘침 | 0 · 400 |
| 1280×800 + `bar=1` · `content=tall` | 막대가 옆칸 주 단추를 덮는지(G7-7) | 600 |

- 1440은 1280과 같은 그림이라 뺀다(쪽 최대 1200 — `--kui-page-max`)
- 판 둘 겹침(후보 나)은 `follow=panel&content=two&long=1` · 1280×800 · 스크롤 600 한 장이면 보인다
- 그림 수(추정): 후보 조합을 판정 항목마다 따로 고르게 나누면 G7-1 7값 × 3폭(800 · 1024 · 1280) · G7-2 3 × 1280 스크롤 3 · G7-3 3 · G7-4 2 × 2높이 · G7-5 2 · G7-6 2 × 360 · G7-7 2 — 라이트 · 다크 곱해 약 100장(묶음 1의 98장과 비슷)
