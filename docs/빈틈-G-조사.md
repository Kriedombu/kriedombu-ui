# 빈틈 G 조사 — 레퍼런스 · 후보 · 권고

결정 160(2026-12-07 · 사용자 「모두 승인」)의 ③ 판정 자료다. 빈틈마다 잎이 손수 만든 것 → 레퍼런스 → 후보 2–3 → 권고 → 근거 없음 · 확인 못 함 순서로 적는다. 빈틈 목록의 원문은 `docs/D10-옮기기-빈틈.md`다.

- 묶음 1(셸): G1 `SiteFrame` · G2 `AdminFrame` · G14 아래 고정 막대 — 이 문서
- 묶음 2(페이지 틀 · 배치 G3–G7) · 묶음 3(부품 세부 G8–G12)은 묶음 1 판정 뒤에 이 문서에 잇는다. G13은 결정 155로 풀렸다
- 조사는 에이전트 셋이 읽기만 하며 했다(kriedombu-ui master 7be2713 · 웹 보일러플레이트 `d11-kui-0.4.0` 4b161d9 · 어드민 보일러플레이트 `d11-kui-0.4.0` 3cfaf8b). 브라우저로 재지 않은 것은 「추정」으로 적었다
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
