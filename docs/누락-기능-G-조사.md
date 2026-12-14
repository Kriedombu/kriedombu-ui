# 누락 기능 G 조사 — 레퍼런스 · 후보 · 권고

결정 160(2026-12-07 · 사용자 「모두 승인」)의 ③ 판정 자료다. 누락 기능마다 잎이 직접 만든 것 → 레퍼런스 → 후보 2–3 → 권고 → 근거 없음 · 확인 못 함 순서로 적는다. 누락 기능 목록의 원문은 `docs/D10-옮기기-누락-기능.md`다.

- 묶음 1(셸): G1 `SiteFrame` · G2 `AdminFrame` · G14 하단 고정 바 — 이 문서
- 묶음 2(페이지 템플릿 · 배치 G3–G7) — 이 문서 「묶음 2」 섹션(2026-12-07 · 사용자 「다음」) · 묶음 3(컴포넌트 세부 G8–G12) — 이 문서 「묶음 3」 섹션(2026-12-07). G13은 결정 155로 풀렸다
- 조사는 에이전트 셋이 읽기만 하며 했다(kriedombu-ui master 7be2713 · 웹 보일러플레이트 `d11-kui-0.4.0` 4b161d9 · 어드민 보일러플레이트 `d11-kui-0.4.0` 3cfaf8b). 브라우저로 측정하지 않은 것은 「추정」으로 적었다
- 묶음 3 조사는 에이전트 셋이 읽기만 하며 했다(G8 · G10 / G9 · G11 / G12 · kriedombu-ui master 40b1717 · 잎은 묶음 2와 같은 커밋)
- 묶음 2 판정 HTML: 비공개 아티팩트 「누락 기능 G 묶음 2 판정」 https://claude.ai/artifact/AWPQ9t3J1yGLtUSwL7GRvx (2026-12-07 · 판정 항목 47 · 그림 224장). 그림은 데모 앱 판정 페이지 `/gap/g3` – `/gap/g7`(검토 모드만 · bfaad15 · 4856057 · 3d93319 · 0280e59 · db7d2f6)을 개발 서버에서 찍었다
- 묶음 3 판정 HTML: 비공개 아티팩트 「누락 기능 G 묶음 3 판정」 https://claude.ai/artifact/Ki8kaikc8EgtuUUMz2tHgr (2026-12-07 · 판정 항목 31 · 그림 160장). 그림은 데모 앱 판정 페이지 `/gap/g8` – `/gap/g12`(검토 모드만 · a0262d0 · 087ef82 · 0aee039 · 2684b14 · 460b429)을 개발 서버에서 찍었다. 찍기의 「모션 멈춤」 판정에서 스크롤 타임라인 애니메이션(HeroUI ScrollShadow — `animation-timeline: scroll()`이라 늘 running)을 뺐다. G9-3(요일 괄호 앞 띄움)은 근거가 갈려 권고를 두지 않았다
- 묶음 2 · 3 권고만 보기: 비공개 아티팩트 「누락 기능 G 묶음 2 · 3 권고만 보기」 https://claude.ai/artifact/9dSLegT1JCcWTWcNfH5yhK (2026-12-07 · 사용자 「괜찮은걸 고르는거보다, 다 괜찮으니까 봤을때 이상한게 있나 보는게 나아보여」 — 항목 78마다 권고 후보 그림만 · 「이상함」 표시 · 권고가 없는 G6-11 · G6-12 · G7-5 · G9-3만 후보 모두 + 고르기)
- 묶음 2 조사는 에이전트 다섯이 누락 기능 하나씩 읽기만 하며 했다(kriedombu-ui master ea2d2fb · 웹 보일러플레이트 master 3161ad3 · 어드민 보일러플레이트 master 811c1ef — 맥 사본이 낡아 그 커밋을 레포 밖에 풀어 읽음)
- 후보 그림과 판정은 판정 HTML(묶음마다 하나)에 있다. 판정 결과는 `docs/decisions.md`에 적는다
- 묶음 1 판정 HTML: 비공개 아티팩트 「누락 기능 G 묶음 1 판정」 https://claude.ai/artifact/Wst3Vp4SmWyK6KJvLxSb5p (2026-12-07 · 판정 항목 13 · 그림 98장 — 라이트 · 다크 × 360 · 800 · 1280). 그림은 데모 앱 판정 페이지 `/gap/g1` · `/gap/g2` · `/gap/g14`(검토 모드만 · 77552a1)를 개발 서버에서 찍었다
- 구현 · 테스트 · 그림 기준 승인 · 버전 올림 · 잎 억제 제거는 판정 뒤에 한다

## 묶음 1 권고 한눈에

| 누락 기능 | 권고 | 걷히는 잎 억제 | 사람이 판정할 모양 |
| --- | --- | --- | --- |
| G1 `SiteFrame` | A 닫힌 패턴(검색 · 주요 액션 · 계정 · 푸터 로고 · 그룹을 데이터로 받고, 좁은 너비 옮김은 템플릿이 함) + 위 밴드는 `Banner strip` 데이터만 · 검토 바는 템플릿 밖 | 웹 6 확실 · D-L3 모양 판정에 따라 8 | 좁은 너비 검색 형태 · 액션이 보이기 시작하는 너비 · 계정 형태 · 푸터 로고 행과 여러 열 · D-L3 형태 · 위 밴드 슬롯 |
| G2 `AdminFrame` | B 사용자 메뉴는 데이터(`user.items`) · 접힘은 플랫 셋(`defaultIsRail` · `isRail` · `onRailChange`) · `current` 통과 | 어드민 4 → 0 | 로그아웃 위험 색 · 접힌 사이드바 툴팁 · 항목 그룹(구분선) |
| G14 하단 고정 바 | 가 시스템이 스스로 뺌 — 하단 바가 높이를 페이지 변수에 적으면 `--kui-screen-h`가 줄고 문서 끝 여백 · scroll-padding을 `html` 한 곳에서(WCAG C43 · EUI) | 어드민 `globals.css` 덮어쓰기(억제 수에는 안 셈) | 설계 판정 — 변수 이름 · 바 둘이면 합인지 큰 것인지 · 띄움 포함 |

G1의 `account` 형과 G2의 `user` 형은 한 형태로 맞춘다(웹 · 어드민 계정 슬롯을 한 판정으로).


---

---

## G1 — 셸 템플릿 `SiteFrame`에 없는 슬롯 (조사 · 2026-12-07)

- 원문(`docs/D10-옮기기-누락-기능.md` 25줄): 「헤더 검색 · 계정 · 주요 액션 · 드로어 덧줄, 헤더 위 자리(검토 막대), 여러 줄 · 로고 푸터」 — 웹 억제 8(헤더 3 · 바닥 3 · 프리셋 셸 2)
- 읽은 곳: kriedombu-ui `master` 7be2713(`components/templates/SiteFrame.tsx` · `types.ts` · `components/nav/TopNav.tsx` · `Footer.tsx` · `components/styles/templates.css` 223-246 · `nav.css` 577-594 · 941-953 · `components/card/Banner.tsx` · `components/layout/page-vars.ts` · `components/overlay/Menu.tsx` · `app/(kui)/parts/_usage/templates.ts` · `app/(sample)/_sample/web-shell.tsx` · `review-top.tsx` · `docs/권고-기록.md` D10 ④) · 웹 보일러플레이트 `d11-kui-0.4.0` 4b161d9(읽기만)
- 이 문서에서 쓰는 말: **닫힌 패턴** = 템플릿이 데이터(글 · 주소 · 열거형)만 받고 그리기는 템플릿이 하는 것(지금 `tools` · `PageAction`과 같은 패턴). **열린 슬롯** = 템플릿이 `ReactNode`를 받아 그 위치에 그대로 두는 것(지금 `children` · `notice`와 같은 패턴)

### 1. 잎이 직접 만든 것

억제 8줄은 `kui-allow no-page-skeleton`(grep으로 셈 — 문서의 8과 같음).

| # | 어디(웹 보일러플레이트) | 억제 대상 | 잎이 그린 것(실제 마크업) | 왜 `SiteFrame`으로 안 되는가 |
| - | --- | --- | --- | --- |
| 1 | `components/site/site-header.tsx:24` (기본 프리셋 헤더) | `StickyHeader` | 글 로고(`--kui-s` · bold · 그림 없음) → `NavLinks wideFrom={768}` → 빈칸 → `HeaderSearch`(lg↑ 넓은 필드 w-64 · lg↓ 돋보기 버튼 → 위 드로어 `Drawer placement="top"` 안 검색 폼) → `ThemeToggle` 아이콘(md↑) → 주요 액션 `ButtonLink`(계정 「○○ 님/로그인」 또는 CTA · sm↑) → `NavDrawer` 아래 그룹에 액션 `ButtonLink fullWidth` + `ThemeToggle variant="row"` | ① 헤더 검색 슬롯 없음 ② 주요 액션 · 계정 슬롯 없음(`tools`는 아이콘 링크 데이터만) ③ 드로어 아래 덧줄 슬롯 없음(`NavDrawer`의 children을 템플릿이 열지 않음) ④ 모드 버튼이 좁은 너비에서도 아이콘으로 남고 드로어 행으로 옮기지 않음 ⑤ `wideFrom`을 열지 않아 768 임계값을 못 고름(템플릿은 1024 고정) |
| 2 | `components/site/site-footer.tsx:11` (기본 푸터) | `Container` | `div.mt-16` > `Container` > `Footer links` > `<p>© 해 회사</p>` | 슬롯만 보면 `footer.lines` · `links`로 된다. 헤더(1)가 템플릿으로 안 돼 템플릿 전체(헤더 · 본문 · 바닥 한 덩어리)를 못 쓰니 따라 나온 억제. `mt-16`은 잎이 고른 간격 |
| 3 | `components/presets/d-l1/shell.tsx:64` (D-L1 헤더) | `StickyHeader` | 그림 로고(SVG 32 + 이름 `--kui-s` 600) → `NavLinks wideFrom={1024}`(`isEmphasis` 한 칸) → 빈칸 → `SearchForm`(lg↑ w-48 · xl w-64 · **좁으면 돋보기 없이 드로어 안으로**) → 모드 아이콘(lg↑) → 액션 `ButtonLink`(lg↑) → 드로어 아래: 검색 폼 + 액션 + 모드 행 | 1의 ①②③④와 같음. 로고는 `brand.logo`로 되나 글 크기 · 굵기가 템플릿 값(14/20 · 600 — W2 판정 7)과 다름 |
| 4 | `components/presets/d-l1/shell.tsx:97` (D-L1 푸터) | `Container` | `div.mt-24` > `Footer` > [로고(헤더와 같은 `BarLogo`) + `<p>© 해 회사 · 설명</p>`] + 하단 링크 | 푸터 로고 슬롯 없음(`lines`는 글 줄만) · 로고와 글 줄을 한 덩어리로 묶는 슬롯 없음 |
| 5 | `components/presets/d-l3/shell.tsx:91` (D-L3 앱형 헤더) | `StickyHeader` | 글자 로고(첫 낱말 강조색 + 별 SVG + 나머지 · `--kui-t` extrabold) → **로고 바로 뒤** `SearchForm`(md↑ w-72 · lg w-44 · xl w-80) → 빈칸 → **메뉴가 오른쪽**(`NavLinks` 아이콘 + 글 · 1024) → 모드 아이콘(lg↑) → 동그란 계정(40 원 `bg-accent-soft` 사람 아이콘 + 이름 링크 · md↑) → 드로어 아래: 검색 + 계정 + 모드 행 | 1의 ①②③④ + ⑥ 슬롯 순서가 다름(템플릿은 로고 → 메뉴 → 빈칸 → 도구로 고정) ⑦ 계정 모양(동그란 그림 + 이름)을 잎이 Tailwind로 그림 ⑧ 글자 로고(`name`을 쪼개 색을 다르게)는 `brand`(`logo` + 평글 `name`)로 못 그림 |
| 6 | `components/presets/d-l3/shell.tsx:119` (D-L3 푸터) | `Container` | `div.mt-20` > `Footer` > [작은 글자 로고 + `<p>© 해 회사 · 설명</p>`] + 하단 링크 | 4와 같음 + ⑧ |
| 7 | `components/presets/preset-shell.tsx:57` (프리셋 셸) | `Shell` | `div[data-preset]` > `Shell` > `div.flex.min-h-svh.flex-col` > [`before`(검토 바) → `NextNavLocation`(프리셋이 고른 헤더 변형) → `main#main` → 프리셋이 고른 푸터 변형] + `BackToTop` | ⑨ 헤더 위 슬롯 없음 ⑩ 헤더 · 푸터가 프리셋마다 다른 컴포넌트(1–6)라 템플릿 하나로 못 넣음 ⑪ 짧은 화면에서 푸터를 맨 아래로 미는 최소 높이가 템플릿에 없음(확인: `.kui-shell` · `.kui-frame-main` · `.kui-site-*`에 최소 높이 없음 — `AdminFrame` · `FocusPage`만 `calc(var(--kui-screen-h) - var(--kui-top-h))`) |
| 8 | `components/presets/preset-shell.tsx:63` | `main` | 7과 같은 곳의 `<main id="main" tabIndex={-1}>` | 7과 같은 이유(템플릿을 못 써 셸이 main을 그림) |

같은 패턴 훑기에서 함께 본 것:

- **임계값이 둘로 갈림**: 잎은 화면 너비 임계값(Tailwind `sm` · `md` · `lg` · `xl` — 뷰포트)으로 숨기고, 패키지는 `Shell` 컨테이너 너비(컨테이너 질의 768 · 1024 — `nav.css` 577-594)로 숨긴다. 좁은 영역(iframe · 사이드 영역)에서는 메뉴는 드로어인데 검색 · 액션은 넓은 형태로 남는 어긋남이 날 수 있다(추정 — 측정하지 않음)
- **좁은 너비 검색 형태가 잎끼리 다름**: 기본은 돋보기 → 위 드로어, D-L1 · D-L3은 메뉴 드로어 안 폼. 시스템이 하나로 정할 일
- **액션 슬롯 하나**: 세 헤더 모두 `site.account ?? site.cta` — 계정과 CTA가 한 슬롯을 나눠 씀(둘 다 링크 · 메뉴 아님)
- **검토 바**: 이 레포 데모(`app/(sample)/_sample/web-shell.tsx`)은 `{review}`를 `SiteFrame` **밖 앞 형제**로 두고, 바가 제 높이를 `--kui-top-h`에 적는다(`review-top.tsx:9`). 잎 검토 바(`components/review/review-bar-client.tsx` — `<section aria-label="검토 도구">`)는 `--kui-top-h`를 적지 않는다(grep 0). 곧 「헤더 위 슬롯」 홀로는 억제 이유가 아니고, 7 · 8은 ⑩ · ⑪이 함께 풀려야 걷힌다
- 패키지에 이미 있는 재료: 얇은 안내 밴드 `Banner variant="strip"`(`role="note"` · 문서 흐름 안 · 고정 안 함 · `--kui-top-h`를 적음) · `SearchField`(`<form role="search">` · GET `action` · `keep`) · `Menu`(react-aria — 섹션 자료 · `header` 이름 줄) · `Avatar` · `Person` · `NavDrawer.Row` · `ThemeToggle variant="row"`

### 2. 레퍼런스

#### Carbon — UI shell header
- 출처: https://carbondesignsystem.com/components/UI-shell-header/usage/ · 코드 https://github.com/carbon-design-system/carbon/tree/main/packages/react/src/components/UIShell (`HeaderGlobalAction.tsx` 읽음)
- 슬롯: 햄버거(접히는 왼쪽 패널이 있을 때만) · header name · header links(선택) · sub-menu(누르면 열림 · 이름은 링크가 아님) · **header utilities**(검색 · 알림 · 프로필 같은 「universal, system-level functions」만) · switcher. 아이콘은 오른쪽 끝에 사이 없이, 예시 순서 Search → … → Help → Notifications → Account → Switcher
- 패턴: React는 컴포지션형 — `Header` > `HeaderName` · `HeaderNavigation` · `HeaderGlobalBar` > `HeaderGlobalAction`(children = 아이콘 노드 · `aria-label` 필수 · `isActive`) · `HeaderPanel`(오른쪽 패널). 노드를 받는 열린 패턴
- 좁은 너비: 「header links and menus should collapse into a left-panel hamburger menu」 — 왼쪽 패널이 있으면 그 위에 얹음
- 접근성: 「Skip to main」 링크를 헤더 첫 포커스 위치에(WCAG 2.4.1) · 클릭 영역은 헤더 높이 전체. `HeaderGlobalAction`은 `aria-expanded`를 형에 두지 않음(전달하면 펼침) · 랜드마크는 문서에 적지 않음
- 헤더 위 밴드: UI shell 문서에 없음(근거 없음)

#### Shopify Polaris — Frame · TopBar
- 출처(Polaris React 문서는 https://shopify.dev/docs/api/polaris 로 넘어감 — 소스로 읽음): https://github.com/Shopify/polaris/blob/main/polaris-react/src/components/TopBar/TopBar.tsx · `TopBar/components/UserMenu/UserMenu.tsx` · `Frame/Frame.tsx`
- `TopBar` 속성: `userMenu` · `secondaryMenu` · `searchField` · `searchResults` · `contextControl` · `logoSuffix` — 모두 `ReactNode`(열린 슬롯)지만 「static member」(`TopBar.UserMenu` · `TopBar.SearchField` · `TopBar.Menu`)를 넣으라고 적어 **슬롯마다 들어갈 컴포넌트가 정해져 있음**
- `TopBar.UserMenu`는 **데이터**: `name` · `detail` · `initials` · `avatar` · `actions: {items: IconableAction[]}[]`(섹션 그룹) · `message` · `open` · `onToggle` — 활성 버튼만 `customActivator` 노드
- `Frame`: `logo`(데이터 — TopBar · Navigation이 함께 씀) · `topBar` · `navigation`(노드) · `globalRibbon`(**아래에 고정되는 밴드** — 위 밴드 슬롯은 없음) · `skipToContentTarget`. 건너뛰기 링크를 템플릿이 그림 · 본문은 `<main id="AppFrameMain">`
- 좁은 너비: `showNavigationToggle` → 메뉴 버튼(`aria-label`) → 내비가 `role="dialog"` `aria-modal` · 포커스 가둠 · Esc · 뒤판 클릭으로 닫힘

#### GOV.UK Frontend — header · service navigation · phase banner · footer
- header: https://design-system.service.gov.uk/components/header/ — 「should only show the GOV.UK logo and any GOV.UK-wide links and tools」 · 서비스 이름과 메뉴는 헤더에서 뺌(Service navigation으로)
- service navigation: https://design-system.service.gov.uk/components/service-navigation/ — 서비스 이름(`<section aria-label="Service information">`) + `<nav aria-label="Menu">`(지금 위치 `aria-current`) · **열린 슬롯** `slots.start` · `slots.end`(`align: "inline"`이면 메뉴 옆) · `slots.navigationStart` · `slots.navigationEnd` — end에 둘 것은 「language navigation, or authentication and account links」. 스스로 경고: 「You must provide your own styles and JavaScript for the custom HTML code within a slot」 · 「There's a risk that slot contents may look or work differently in a future release」. 좁은 너비는 「Menu」 버튼(`aria-controls` · JS가 돌 때만 보임)
- phase banner: https://design-system.service.gov.uk/components/phase-banner/ — **헤더 안, service navigation 바로 뒤**(Nunjucks `headerEnd` 블록) · 「Phase banners are shown across all pages of a service, so users should understand it as a service-level message」 · 형태는 `p` > 태그(Alpha/Beta) + 글 · 2025-04 「sticky」 안내를 제거(붙이지 않음)
- footer: https://design-system.service.gov.uk/components/footer/ — **데이터(닫힌 패턴)**: `navigation[]`(`title` · `width` `"two-thirds"|"one-third"` · `columns` · `items[{href, text}]`) · `meta{items[], html}` · 저작권 · 라이선스 · 문장(crest) 로고. 메타 링크 글은 표준(Privacy · Accessibility · Cookies · Terms and conditions) · 도움 링크는 페이지마다 같은 위치(WCAG 2.2 **3.2.6 Consistent Help**) · 메타 목록에 숨은 제목 「Support links」 · 열마다 제목(`govuk-heading-m`). v6.0.0에서 래퍼가 `footer` → `div`(랜드마크는 페이지 템플릿 담당)

#### Atlassian — navigation-system
- 출처: https://atlassian.design/components/navigation-system/layout/examples · https://atlassian.design/components/navigation-system/top-nav-items/examples
- 슬롯 순서 고정: `Root` > **`Banner`**(「will always display at the top of the screen」 — 헤더 위 슬롯) → `TopNav`(`TopNavStart` · `TopNavMiddle` · `TopNavEnd`) → `SideNav` → `Main` → `ChatPanel`. 슬롯 안은 노드(열린 슬롯)지만 **슬롯마다 들어갈 컴포넌트가 정해짐**: Start = `SideNavToggleButton` · `AppSwitcher` · `AppLogo`/`CustomLogo`/`CustomTitle` · Middle = `Search`(첫 자식) → `CreateButton`(주요 액션) · End = `Notifications` · `Help` · `Settings` · `Profile` · `EndItem`
- 좁은 너비(**컨테이너 너비** 기준 — 우리 `Shell` 컨테이너 질의와 같은 생각): 「At container widths below 480px, it [Search] displays as an icon button」 · CreateButton은 768 아래 아이콘 버튼 · 「At container widths below 768px, the other end items move into the More menu」 · 로고 이름은 1024 아래 숨김
- 접근성: 「`Root` automatically provides skip-link navigation as the first tab stop」 · 영역마다 건너뛰기 링크를 스스로 등록

#### Primer
- Primer React `PageLayout`(Header · Content · Pane · Footer 영역 — `SiteFrame` 머리말의 근거)은 영역만 주고 헤더 안 슬롯을 정하지 않음
- Primer Brand `SubdomainNavBar`: https://primer.style/brand/components/SubdomainNavBar — 컴포지션형 자식이 정해짐: `SubdomainNavBar.Link` · **`.Search`**(`onSubmit` · `onChange` · `searchResults` — 검색은 다이얼로그로 열림 · 결과는 polite live 영역) · **`.PrimaryAction`** · **`.SecondaryAction`**. 루트 `title` · `titleHref` · `logoHref` · `fixed` · `fullWidth` · `skipToContentTargetId`. 좁은 너비 메뉴는 열리면 「hide the rest of the document from screen readers」(`inert`) · 단축키를 쓰면 「Always provide another visible way to open search」 · 「Render SubdomainNavBar before other focusable page content」(건너뛰기 링크가 첫 위치)

#### Material 3 — top app bar (보조 출처)
- 공식 https://m3.material.io/components/top-app-bar/guidelines 은 본문을 못 읽음(스크립트 페이지). 보조: https://material.io/components/app-bars-top · Jetpack Compose `AppBarRow` https://developer.android.com/reference/kotlin/androidx/compose/material3/AppBarRow.composable
- 앞 = 내비 아이콘 · 가운데 = 제목 · 뒤 = 액션 아이콘. 너비가 줄면 「actions are consolidated into the overflow menu」 · Compose 주석 「3 items max in compact, and 5 items max elsewhere」(AppBarRow 담당)

#### 동작 · 접근성 공통(WAI-ARIA APG · WCAG 2.2)
- 사이트 메뉴는 menu 역할이 아님 — APG disclosure navigation https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/examples/disclosure-navigation/ : 버튼 `aria-expanded` · `aria-controls` · Esc로 닫고 버튼으로 포커스 · 링크는 `aria-current="page"` · 「does not use the WAI-ARIA menu role」
- 계정 메뉴(항목이 동작이면) — APG menu button https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/ : `aria-haspopup` · `aria-expanded` · Enter/Space/↓로 열고 첫 항목에 포커스 · Esc로 닫고 버튼으로. 항목이 링크 하나면 그냥 링크
- 드로어(좁은 너비 메뉴 · 검색) — APG dialog(modal) https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/ : 포커스 가둠 · Esc · 연 버튼으로 포커스(패키지 `Drawer`가 이미 함)
- 랜드마크: 헤더 = banner 하나 · 메뉴 nav(이름) · 검색 `role="search"` · 푸터 = contentinfo(main · article · aside · nav · section 밖) — https://www.w3.org/WAI/ARIA/apg/practices/landmark-regions/
- WCAG 2.2: 2.4.1 Bypass Blocks(건너뛰기 링크 또는 랜드마크) · **2.4.11 Focus Not Obscured (Minimum)**(붙은 헤더가 포커스를 가리지 않게 — 위 밴드를 붙은 헤더 안에 넣으면 붙은 높이가 커짐) · 3.2.3 Consistent Navigation · 3.2.6 Consistent Help · 1.4.10 Reflow(320) · 2.5.8 Target Size (Minimum)(24×24) — https://www.w3.org/TR/WCAG22/

#### 정리 — 레퍼런스끼리 같은 것
1. 헤더 슬롯 순서는 **시스템이 고정**한다(Carbon · Atlassian · Primer Brand · Material 모두). 잎이 순서를 바꾸는 패턴은 없음
2. 검색 · 주요 액션 · 계정은 **이름 붙은 슬롯**이다(Polaris `searchField` · `userMenu` / Atlassian `Search` · `CreateButton` · `Profile` / Primer `.Search` · `.PrimaryAction` / Carbon utilities)
3. 계정은 **데이터**로 받는 쪽이 많다(Polaris UserMenu — 이름 · 이니셜 · 그림 · 동작 섹션)
4. 좁은 너비에서 **템플릿이 스스로 옮긴다**(Carbon 햄버거 · Atlassian More 메뉴 · 검색 아이콘 · Material overflow) — 앱이 드로어 안을 다시 그리지 않음
5. 헤더 위 밴드: Atlassian `Banner`(위 고정 슬롯) · GOV.UK phase banner(헤더 안 끝 · 붙이지 않음). Polaris는 아래(`globalRibbon`). Carbon은 없음
6. 푸터는 **데이터**(GOV.UK `navigation` 열 · `meta` · 저작권 · 로고)
7. 노드를 받는 열린 슬롯(GOV.UK `slots.*`)은 레퍼런스 스스로 「모양 · 동작은 네 몫 · 다음 판에서 깨질 수 있음」이라 적음

### 3. 후보

공통으로 넣는 것(셋 모두): 셸 최소 높이 `calc(var(--kui-screen-h) - var(--kui-top-h))`(⑪ — `AdminFrame` · `FocusPage`와 같은 식) · `navWideFrom?: 768 | 1024`(⑤ — `NavLinks` · `NavDrawer`가 이미 받는 열거형).

| | A. 닫힌 패턴(데이터) | B. 열린 슬롯(노드) | C. 닫힌 패턴 + 헤더 형태 열거형 |
| --- | --- | --- | --- |
| API | `header.search?: { action; label; placeholder?; name? }` · `header.action?: { label; href }`(`LinkAction` — primary 하나) · `header.account?: { name; href?; initial?; avatar?; menu?: MenuSection[] }`(menu가 있으면 메뉴 버튼, 없으면 링크 — G2 `AdminFrame` 사용자 메뉴와 같은 형) · 드로어 아래 그룹은 **템플릿이 만든다**(좁은 너비에서 숨긴 액션 · 계정 · 모드 행 · `drawer.extra` 없음) · `top?: { text; shortText?; action?; label }`(= `Banner variant="strip"` 데이터) · `footer: { lines; links?; logo?: true(=brand 다시 씀); groups?: { title; links }[] }` | `header.end?: ReactNode` · `drawer.extra?: ReactNode` · `top?: ReactNode` · `footer.body?: ReactNode`(GOV.UK `slots.*` · Polaris `topBar` 패턴) | A 전부 + `header.layout?: "nav-start" \| "nav-end"`(D-L3 메뉴 오른쪽) · `header.account.display?: "button" \| "avatar"`(D-L3 동그란 계정) · `brand.wordmark?`(D-L3 글자 로고) — 프리셋 변형을 시스템 열거형으로 |
| 좁은 너비 | 템플릿이 정함: 메뉴 · 액션 · 계정 · 모드는 `navWideFrom` 아래 드로어 행으로, 검색은 아이콘 버튼 → 위 드로어(Atlassian · Primer · Carbon 패턴) — 임계값은 `Shell` 컨테이너 너비 하나 | 잎이 정함(지금처럼 뷰포트 임계값 · 드로어 안도 잎이 다시 그림) | A와 같음 |
| 원칙 1(시스템이 정함) | 맞음 — 잎은 글 · 주소 · 켬/끔만 | **어긋남** — 잎이 액션 · 계정 · 푸터 모양을 그림 | 맞음(열거형 값마다 사용자 판정) · 단 「화면이 고르는 것은 색 · 밀도 · 배치 셋뿐」에 헤더 형태 선택이 하나 늘어남 |
| 원칙 2(레퍼런스) | Polaris UserMenu · GOV.UK footer · Atlassian 슬롯 고정 · Primer `.Search` `.PrimaryAction` | GOV.UK `slots.*`(레퍼런스 스스로 경고) | D-L3 형태(메뉴 오른쪽 · 동그란 계정)은 Dribbble 시안 근거 — 디자인 시스템 레퍼런스에서는 찾지 못함(근거 없음) |
| 검사 | 린트 · 렌더 검사 · 스크린샷 비교가 안을 앎 · 형 테스트(`@ts-expect-error`)로 잘못된 조합을 막음 · 지금 `tools` · `PageAction`(D10 ④ 「액션 자리는 자료」)과 같은 패턴 | 슬롯 안은 린트 밖(직접 만든 서피스 · 임의 너비가 다시 들어옴) · `no-page-skeleton`이 걷혀도 같은 억제가 다른 규칙으로 옮겨 갈 수 있음 | A와 같음 + 열거형 값마다 그림 기준 조각이 늘어남 |
| 걷히는 웹 억제 | **6 확실**(기본 1 · 2 · D-L1 3 · 4 · 프리셋 셸 7 · 8) + D-L3 5 · 6은 D-L3 모양(메뉴 왼쪽으로 · 계정 형태 · 글자 로고)을 시스템 형태로 바꾸는 판정이 나면 **8** | **8**(모양 그대로) | **8**(D-L3 형태를 열거형으로 받을 때) |
| 바뀌는 모양 | 로고 글이 템플릿 값(14/20 · 600)으로 · 좁은 너비 검색이 하나로 · 푸터 위 여백 `mt-16/20/24`이 템플릿 값으로 · 액션이 보이기 시작하는 너비가 `navWideFrom`으로 | 없음 | A와 같음(D-L3 빼고) |
| G2와 묶임 | `account` 형을 `AdminFrame` 사용자 메뉴(G2 「내 계정 · 로그아웃」)와 함께 씀 | 따로 | A와 같음 |

`top` 슬롯의 두 가지(A · C 안):
- (가) 닫힌 패턴 — `Banner variant="strip"` 데이터만. 사이트 공지 · 체험 안내(GOV.UK phase banner · Atlassian Banner와 같은 역할). 검토 바는 **화면 디자인이 아닌 개발 도구**라 이 레포 데모처럼 `SiteFrame` 밖 앞 형제로 두고 제 높이를 `--kui-top-h`에 적는다(`app/(sample)/_sample/web-shell.tsx` · `review-top.tsx` 패턴) — 억제 없음(`no-page-skeleton`이 짚는 이름을 쓰지 않음)
- (나) 열린 패턴 — `top?: ReactNode`(`PageHeadSlots.notice`와 같은 선례). 검토 바도 들어가나 안의 모양을 시스템이 모름

### 4. 권고

**A(닫힌 패턴) + `top` (가)** 를 권고한다.

이유:
1. 원칙 1 — 잎이 고르는 것이 글 · 주소 · 켬/끔뿐이다. B는 지금 억제를 「합법 슬롯」으로 바꿀 뿐 잎이 모양을 그리는 일은 그대로다
2. 원칙 2 — 레퍼런스 일곱 가운데 헤더 슬롯 순서 · 좁은 너비 옮김을 앱에 맡기는 곳이 없고, 열린 슬롯을 주는 GOV.UK도 「네 몫 · 깨질 수 있음」이라 적는다. 계정은 Polaris UserMenu처럼 데이터, 푸터는 GOV.UK footer처럼 데이터가 선례다
3. 이 패키지 선례와 같은 패턴 — `tools`(아이콘 링크 데이터) · D10 ④ 판정 「액션 자리는 요소가 아니라 자료」 · `NavLinks wideFrom` 열거형 · `Banner strip` · `Menu` 섹션 데이터 · `Person`
4. 좁은 너비 임계값이 `Shell` 컨테이너 너비 하나로 모인다(Atlassian 「container widths」와 같음) — 지금 잎의 뷰포트 임계값 어긋남이 없어진다
5. 드로어 덧줄을 템플릿이 만들면 같은 액션을 두 번 적는 일(헤더 + 드로어 `fullWidth`)이 사라진다 — 세 잎 모두 드로어 안이 「헤더에서 숨긴 것」과 정확히 같았다
6. `account` 형을 G2와 함께 정하면 웹 · 어드민 계정 슬롯이 한 판정으로 끝난다

사람이 판정할 것(모양 — 원칙 3 · 하나씩):
- 좁은 너비 검색 형태 — 아이콘 버튼 → 위 드로어(기본 프리셋 · Atlassian · Primer · Carbon) / 메뉴 드로어 안(D-L1 · D-L3)
- 주요 액션이 헤더에 보이기 시작하는 너비 — `navWideFrom`과 같게 / 더 좁은 너비부터(기본 프리셋은 640부터 보임) / Atlassian처럼 좁으면 아이콘만(아이콘이 필요)
- 계정 형태 — 글 링크 · 버튼 · 동그란 이니셜(D-L3) 가운데 시스템 하나(Polaris는 이니셜 + 이름)
- 푸터 로고 행 · `groups`(여러 열) 모양
- D-L3 메뉴 오른쪽 · 글자 로고를 시스템 형태로 바꿀지(바꾸면 억제 8 모두 걷힘 · 남기면 C의 열거형이 필요 — 그때는 D-L3 5 · 6 두 행만 C로)
- `top` 밴드 슬롯 — 붙은 헤더 밖 위(권고 · 2.4.11 · GOV.UK가 sticky 안내를 제거) / 헤더 안 끝(GOV.UK phase banner 위치)

### 5. 근거 없음 · 확인 못 함

- **근거 없음**: 짧은 화면에서 푸터를 맨 아래로 미는 셸 최소 높이 — 레퍼런스 문서에서 찾지 못함. 이 패키지 안 선례(`AdminFrame` · `FocusPage`)뿐
- **근거 없음**: D-L3의 「메뉴 오른쪽」 · 「동그란 계정 + 이름」 · 글자 로고 — 디자인 시스템 레퍼런스에서 같은 패턴을 찾지 못함(잎 주석의 근거는 Dribbble 시안)
- **확인 못 함**: 원문 「여러 줄 · 로고 푸터」의 「여러 줄」이 글 줄 여럿(`footer.lines` — 이미 있음)인지, 여러 열 링크 그룹(GOV.UK `navigation` 열)인지. 잎 주석은 「로고 · 여러 줄 덩어리」라 앞의 뜻에 가깝다(추정). 후보 A는 둘 다 담음(`logo` + `lines` · `groups`)
- **확인 못 함**: 원칙 1의 「배치 셋」에 헤더 슬롯 순서가 드는지
- **확인 못 함**: Material 3 공식 지침 본문(스크립트 페이지라 못 읽음 — 보조 출처만) · Carbon React UI shell 코드 문서(storybook — `HeaderGlobalAction.tsx` 소스만 읽음) · Polaris React 문서(새 주소로 넘어감 — GitHub 소스로 읽음 · 그 레포가 유지되는지 확인 못 함) · GOV.UK footer의 저작권 · 라이선스 옵션 이름
- **확인 못 함**: 억제 수는 파일 grep으로 셈(8 — 문서와 같음). 잎에서 `kriedombu-ui check` 억제 목록을 돌려 보지 않음
- **추정**: 잎의 뷰포트 임계값 ↔ 패키지 컨테이너 임계값 어긋남이 실제 화면에서 깨지는지는 측정하지 않음
- 원문 밖이지만 걸린 것: 레퍼런스 다섯(Carbon · Polaris · Atlassian · Primer Brand · GOV.UK 페이지 템플릿)이 모두 건너뛰기 링크를 템플릿이 그린다. 이 패키지는 없다(`docs/권고-기록.md` D10 ④ 「건너뛰기 링크 — 해당 없음 · 새 모양 사람 판정 필요」). G1 범위 밖이라 후보에 넣지 않고 적기만 함

---

## 누락 기능 G2 — 셸 템플릿 `AdminFrame`에 없는 슬롯(조사)

- 조사일: 2026-12-07 · 읽기만(어떤 레포도 고치지 않음 · git은 show · log · ls-tree만)
- 원문(`docs/D10-옮기기-누락-기능.md:26`): 「사용자 메뉴(내 계정 · 로그아웃) · 접힘 기억(`defaultIsRail` · `onRailChange`) · 지금 위치(`current`)」 — 어드민 억제 4(셸)
- 읽은 것
  - 패키지: `components/templates/AdminFrame.tsx` · `types.ts` · `index.ts` · `components/nav/SideNav.tsx`(1–130 · 440–627) · `components/nav/current.ts` · `components/overlay/Menu.tsx`(형) · `components/styles/nav.css:829-852`(`.kui-side-foot`) · `components/styles/templates.css:249-293` · `app/(kui)/parts/_usage/templates.ts`(admin-frame) · `app/(sample)/_sample/admin-shell.tsx` · `docs/규칙.md:375-381` · `docs/명세/60-이동-글.md:177-196` · `docs/컴포넌트-기록.md:100` · `docs/유즈케이스.md:1712`
  - 잎(어드민 보일러플레이트 `origin/d11-kui-0.4.0` 3cfaf8b): `components/shell/shell.tsx` · `components/shell/user-menu.tsx` · `lib/nav.ts` · `lib/admin.ts` · `app/(admin)/layout.tsx` · `docs/decisions.md` D43 · `docs/platform-notes.md:258-267` · 앱 경로 목록(`git ls-tree`)

### 잎이 직접 만든 것

억제 넷은 모두 같은 이유 한 줄(`kui-allow no-page-skeleton: AdminFrame에 사용자 메뉴 · 접힘 기억 · current 자리가 없음(패키지 누락 기능 — 결정 D43)`)이고, 페이지 레이아웃 네 영역을 템플릿 밖에서 짰기 때문에 붙었다. 셋 중 **하나라도** 템플릿에 없으면 템플릿 전체를 못 쓰므로 억제 넷은 한 덩어리다(슬롯 하나를 더해도 넷이 그대로 남음).

| 억제 | 줄(shell.tsx) | 마크업 | 
| --- | --- | --- |
| 1 | 98 → 99 | `<Shell>` |
| 2 | 100 → 101–114 | `<SideNavRoot items current defaultIsRail onRailChange logo brand footer={<UserMenu/>}>` |
| 3 | 117 → 115–119 | `div.flex.min-h-(--kui-screen-h).bg-(--page)` › `div.sticky.top-0.h-(--kui-screen-h)` › `<SideNav />` (= 패키지 `.kui-admin-frame` · `.kui-admin-side`와 같은 값) |
| 4 | 122 → 120–130 | `div.flex-1.flex-col` › `<TopBar/>`(직접 짠 header — 패키지 `TopBar`와 같은 SideNav.Trigger · RailToggle · Breadcrumb bar · ThemeMenu · `usePageVar("--kui-header-h")`) › `<main id="main" tabIndex={-1}>` + `<ScrollTop/>` |

슬롯마다 — 무엇 · 왜 `AdminFrame`으로 안 되는지:

| 슬롯 | 잎이 한 것 | `AdminFrame`(v0.4.1)이 하는 것 | 안 되는 이유 |
| --- | --- | --- | --- |
| **사용자 메뉴** | `user-menu.tsx` — 패키지 `Menu`(label 「사용자 메뉴」 · `placement="top start"`) + 여는 버튼 `Button variant="ghost" fullWidth aria-label="사용자 메뉴: 이름 이메일"`(보이는 글을 품음 — WCAG 2.5.3) 안에 `Person size="sm"`. 항목은 `lib/admin.ts USER_MENU` — 「내 계정」(href `/me`) · 「로그아웃」(href 없음 · `tone: "danger"`). `onAction("logout")` → `DELETE /api/session` 뒤 `window.location.assign("/login")`(페이지 전체를 새로 로드해 남은 상태를 버림 · 실패해도 로그인 페이지로) | `user?: { name; description? }` → 사이드바 아래 슬롯에 `Person`만 그림(눌리지 않음) | 템플릿의 `footer`가 닫혀 있어 메뉴를 넣을 길이 없음 → 옮기면 **로그아웃이 화면에서 사라짐**(D43 「옮기면 로그아웃이 사라짐」) |
| **접힘 기억** | 레이아웃(서버)이 `(await cookies()).get("adminnav")?.value === "rail"`로 읽어 `initialRail`로 전달 → `defaultIsRail={initialRail}`. 바꿀 때 `onRailChange` → `document.cookie = "adminnav=rail\|open; path=/; max-age=31536000; samesite=lax"`(한 해). 서버가 처음부터 그 너비로 그려 깜박임 없음 | `SideNavRoot`에 `defaultIsRail` · `isRail` · `onRailChange`를 전달하지 않음 → 늘 펼침(256)으로 시작 · 바뀐 것을 앱이 알 수 없음 | 템플릿이 받지 않음. 컴포넌트 명세는 「앱이 쿠키에 적어 첫 렌더부터 맞춘다」(`명세/60:186` · 컴포넌트-기록 81 「쿠키 저장은 앱」)인데 템플릿이 그 길을 막음 |
| **지금 위치(`current`)** | `lib/nav.ts currentHref(pathname)` — 역할로 숨긴 것까지 모든 링크 중 가장 구체적인 하나 · `exact: true` 링크(`/items/new`)는 정확히 같을 때만 | `current`를 전달하지 않음 → `useCurrent`가 `NavLocation`(앱이 `NextNavLocation`으로 래퍼)에서 고름: 보이는 링크 중 경로가 가장 긴 접두 일치(「/」는 정확히 같을 때만 · 쿼리 붙은 링크 지원) | 명시로 전달할 슬롯이 없음. 다만 **지금 앱 경로 10개(`/` · `/items` · `/items/new` · `/items/[id]` · `/admins` · `/admins/new` · `/admins/[id]` · `/audit` · `/forbidden` · `/me`)에서는 패키지 자동 고르기와 잎 계산의 결과가 같다**(내 직접 계산 — 테스트로 검사하지 않음). `exact`가 차이를 내는 것은 `/items/new/…` 아래 경로뿐인데 그런 경로가 없음. 숨긴 링크 주소로 들어오면 잎은 메뉴에 없는 href를 돌려주고 패키지는 null — 둘 다 칠해지는 항목 0 |
| (참고) 상단 바 지금 위치 | `TopBar`에서 `crumbsFor(usePathname(), useCrumbLast())` | `crumbs` 속성 + `Breadcrumb placement="bar"`가 `SetCrumb`을 스스로 반영(`Breadcrumb.tsx:99`) | 누락 기능 아님 — 잎이 `crumbsFor(pathname)`만 전달하면 됨 |
| (참고) `ScrollTop` · `BackToTop` · 검토 바 | main 안 `ScrollTop` · 셸 밖 `BackToTop` · `ReviewBar` | `children`이 main 안 · 템플릿 밖은 앱 담당(데모 `admin-shell.tsx`도 children으로 `ScrollTop`) | 누락 기능 아님 |

부수 관찰
- 패키지 `copy.userMenu`(「사용자 메뉴」 · `copy/ko.ts:577`)는 있는데 컴포넌트 안에서 쓰는 곳이 0 — 사용자 메뉴 컴포넌트를 만들 때 쓰려던 글로 보임(추정).
- 컴포넌트 명세 81은 이미 「아래 자리(사용자 메뉴 — 앱)」 · 원본 `어드민 components/shell/user-menu.tsx:25-74`를 근거로 적었고, `규칙.md:381`은 「계정 메뉴는 아이콘을 누르면 펼치는 `Menu`(마이페이지 첫 줄 · 화면 모드 · 로그아웃) — 항목과 순서는 앱(판정 모음 1-B.4 · 1-B.11)」. 즉 **모양 · 동작은 이미 정해져 있고 템플릿만 그 슬롯을 열지 않은 것**이다.
- `유즈케이스.md:1712` UC-62-12: 「로그아웃 항목이 실패 — 메뉴는 닫힌 채, 실패는 앱이 토스트로 알림(컴포넌트가 알리지 않음)」.

### 레퍼런스

#### IBM Carbon — UI Shell
- 링크: [UI shell header usage](https://carbondesignsystem.com/components/UI-shell-header/usage/) · [UI shell left panel usage](https://carbondesignsystem.com/components/UI-shell-left-panel/usage/) · [React `SideNav.tsx` 원본](https://raw.githubusercontent.com/carbon-design-system/carbon/main/packages/react/src/components/UIShell/SideNav.tsx)
- 사용자 슬롯: 헤더 오른쪽 유틸리티는 「universal, system-level functions such as profile, search, notifications」에 쓰고, 계정 아이콘은 오른쪽에서 둘째(전환기 switcher가 맨 오른쪽). 로그아웃 위치는 문서에 없음(계정 아이콘 안으로 추정).
- 접힘: `SideNav`는 `expanded`(주면 제어) · `defaultExpanded`(비제어 첫 값) · `onToggle` · `isRail` · `isPersistent`(lg 위에서 늘 보임). **저장은 없음** — 원본에 localStorage 등 없음, 다시 마운트되면 처음 값.
- 지금 위치: left panel 사용법 페이지에는 적혀 있지 않음(확인 못 함 — 코드의 `isActive`/`aria-current` 확인 안 함).

#### Atlassian — navigation-system
- 링크: [Layout code(props)](https://atlassian.design/components/navigation-system/layout/code) · [layout examples.mdx(7.2.1)](https://cdn.jsdelivr.net/npm/@atlaskit/navigation-system@7.2.1/constellation/layout/examples.mdx)
- 접힘: `Root`의 `defaultSideNavCollapsed` — 「Whether the side nav should be collapsed by default on desktop screens」. 저장은 앱: 「you should continuously update your persisted state using the `onCollapse` and `onExpand` callbacks」. SSR에서는 사이드바와 접기 버튼의 첫 값이 하이드레이션 전에 같아야 한다(그래서 `SideNav` · `SideNavToggleButton`의 `defaultCollapsed`를 제거하고 **루트 하나**로 옮김 — 우리 `SideNavRoot`가 한 상태를 나누는 것과 같은 패턴). 저장 수단(쿠키 · localStorage)은 정하지 않음. 너비는 `defaultWidth` + `onResizeEnd`로 같은 패턴.
- 사용자 슬롯: `TopNavEnd`(오른쪽 끝) — 프로필 항목은 이 문서에 없음(확인 못 함).
- 슬롯 순서: `Root`가 감싸고 영역은 모두 `Root`의 바로 아래 자식(지금 `AdminFrame` 주석의 근거와 같음).

#### Shopify Polaris — Frame · TopBar.UserMenu · Navigation
- 링크: [TopBar README(9.14.0)](https://unpkg.com/@shopify/polaris@9.14.0/src/components/TopBar/README.md) · [Navigation README(9.14.0)](https://unpkg.com/@shopify/polaris@9.14.0/src/components/Navigation/README.md) · [TopBar 옮기기 안내](https://shopify.dev/docs/apps/build/app-home/migrate-from-polaris-react/top-bar)
- 사용자 메뉴는 **데이터로 받는다**: `TopBar.UserMenu` — `name` · `detail` · `initials` · `avatar` · `actions: { items: IconableAction[] }[]`(그룹 배열 → 패널 안 ActionList) · `open` · `onToggle` · `message`. 로그아웃용 따로 된 속성은 없고 `actions`의 한 항목(예시가 문서에 없어 추정).
- 지금 위치: `Navigation location="/"`(앱이 지금 주소를 전달) + 항목마다 `url` · `selected`(명시) · `exactMatch`(「respond to an exactly matching location」) · `matchPaths` · `excludePaths`. 자동 계산 규칙 자체는 문서에 없음.
- 지금 Polaris 웹 컴포넌트에서는 앱이 Shopify 어드민 안에 들어가 상단 바 · 계정 메뉴를 어드민이 가짐(옮기기 안내) — 독립 어드민에는 React 버전 패턴이 참고가 됨.

#### shadcn/ui — Sidebar(업계 사례 · 쿠키로 서버가 아는 패턴)
- 링크: [Sidebar 문서](https://ui.shadcn.com/docs/components/sidebar) · [`sidebar.tsx` 원본](https://raw.githubusercontent.com/shadcn-ui/ui/main/apps/v4/registry/new-york-v4/ui/sidebar.tsx)
- `SidebarProvider` `defaultOpen` · `open` · `onOpenChange` + **컴포넌트가 쿠키를 스스로 씀**: `SIDEBAR_COOKIE_NAME = "sidebar_state"` · `max-age = 60*60*24*7`(7일) · `document.cookie = \`${name}=${open}; path=/; max-age=…\``. 앱 레이아웃이 그 쿠키를 서버에서 읽어 `defaultOpen`으로 전달하는 패턴(문서 페이지 예시는 이번에 읽은 버전에서 확인 못 함 — 원본의 쓰기만 확인).
- 지금 위치: `SidebarMenuButton isActive`(앱이 명시 → `data-active`) — 자동 아님.
- 사용자 메뉴: `SidebarFooter` 안에 사용자 버튼(문서 예시는 버튼만, 드롭다운은 헤더 예시에서 `DropdownMenu` 트리거로 `SidebarMenuButton`).

#### Ant Design Pro — ProLayout(검색 요약으로만 · 원문 확인 못 함)
- 링크: [pro-layout API 미러(검색 결과)](https://jsdocs.io/package/@ant-design/pro-layout) · [ProComponents Layout](https://procomponents.ant.design/en-US/components/layout)
- 검색 요약: `collapsed` · `onCollapse(collapsed)` · `location: { pathname? }`(메뉴 선택의 지금 위치를 앱이 전달) · `avatarProps: { src, title, render(props, dom) }`(아바타를 드롭다운으로 감싸 로그아웃) · `actionsRender`. 공식 페이지는 이번에 410 · 301로 열지 못함 → **확인 못 함**.

#### Primer — NavList
- 링크: [NavList](https://primer.style/product/components/nav-list/)
- 「Set `aria-current` to `"page"` to indicate that the item represents the current page」 — 앱이 항목마다 명시. 라우터 연결 안내는 없음.

#### 표준 — 지금 위치 · 메뉴 버튼
- `aria-current` — [MDN](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-current) · [WAI-ARIA 1.2 §aria-current](https://www.w3.org/TR/wai-aria-1.2/#aria-current): 「indicates that this element represents the current item within a container or set of related elements」 · `page` = 「the current page within a set of pages」 · 「Only mark one element in a set of elements as current」(MDN). 우리 SideNav는 이미 링크에 `aria-current="page"` 하나 · 접힌 그룹 버튼에 `"true"`(명세 60:192).
- 메뉴 버튼 — [APG Menu Button](https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/) · [APG Menu and Menubar](https://www.w3.org/WAI/ARIA/apg/patterns/menubar/): 여는 요소 `button` + `aria-haspopup="menu"` · `aria-expanded` · (선택) `aria-controls`; Enter/Space는 열고 첫 항목, ↓(선택) 첫 항목, ↑(선택) 끝 항목; 항목은 `menuitem` 등; Esc는 「Close the menu … and return focus to the element or context」. APG 예시에 **링크로 된 항목(Navigation Menu Button)** 과 **동작 항목(Action Menu Button)** 이 둘 다 있어, 「내 계정」(링크) + 「로그아웃」(동작)을 한 메뉴에 두는 것이 이 패턴 안. 우리 `Menu`(react-aria)가 이 패턴을 이미 구현.
- 접근 가능한 이름 — WCAG 2.2 SC 2.5.3 Label in Name: 잎은 `aria-label="사용자 메뉴: 이름 이메일"`로 보이는 글을 품게 함(템플릿으로 옮겨도 유지할 것).
- 서버가 쿠키를 읽는 법 — [Next.js `cookies`](https://nextjs.org/docs/app/api-reference/functions/cookies): 서버 컴포넌트(레이아웃)에서 **읽기만** 됨(「Setting cookies is not supported during Server Component rendering」 — 쓰기는 Server Function · Route Handler 또는 브라우저 `document.cookie`). 레이아웃에서 읽으면 그 경로는 동적 그리기(어드민 레이아웃은 이미 `getMe`로 동적).

#### 정리 — 레퍼런스가 겹치는 곳
| 물음 | 레퍼런스 | 겹치는 답 |
| --- | --- | --- |
| 접힘 API 패턴 | Carbon `defaultExpanded/expanded/onToggle` · Atlassian `defaultSideNavCollapsed` + `onCollapse/onExpand` · shadcn `defaultOpen/open/onOpenChange` · ProLayout `collapsed/onCollapse` | **플랫 셋(비제어 첫 값 · 제어 값 · 바뀜 콜백)** — 객체로 묶은 곳 없음. 루트 하나가 가짐(Atlassian) |
| 접힘 저장 | Carbon 없음 · Atlassian 앱 담당(콜백으로) · shadcn 컴포넌트가 쿠키 씀(7일) | 다수는 **앱 담당**, 업계 하나(shadcn)는 컴포넌트가 쿠키. 서버가 첫 렌더를 맞추려면 쿠키(localStorage는 서버가 못 읽음 → 첫 렌더 뒤 바뀜 — 또는 ThemeScript 같은 앞선 스크립트가 필요) |
| 사용자 메뉴 | Polaris `UserMenu { name, detail, avatar, actions[] }` · ProLayout `avatarProps` · Carbon 헤더 유틸리티 · shadcn 앱 컴포지션 | 이름 · 설명 · 그림 + **항목 데이터 배열**(Polaris) 또는 감싸는 render(ProLayout) |
| 지금 위치 | Polaris `location` + 항목 `exactMatch/matchPaths/excludePaths` · ProLayout `location.pathname` · Primer · shadcn 항목마다 명시 | 앱이 **지금 주소를 전달하고** 컴포넌트가 고름(Polaris · ProLayout) + 예외 규칙(`exactMatch`) |

### 후보

공통: 셋 모두 `AdminFrame`이 `SideNavRoot`에 이미 있는 속성을 이어 주는 것이라 SideNav 컴포넌트 자체는 안 바뀜(후보 B의 `exact`만 예외). 억제 수는 셋 다 열려야 0 — 하나라도 빠지면 4 그대로.

| | A. 얇은 통과 + 노드 슬롯 | B. 데이터형 사용자 메뉴 + 플랫 접힘 셋 + `current` (권고) | C. B + 패키지가 쿠키를 가짐 |
| --- | --- | --- | --- |
| 사용자 메뉴 | `account?: ReactNode`(→ `SideNavRoot footer`) — 앱이 `Menu` · `Button` · `Person`을 구성해 넣음 | `user?: { name; description?; avatar?; label?: string(접근 가능한 이름 덧말); items?: readonly UserMenuItem[] }` — `items`가 있으면 템플릿이 `Menu`(label `copy.userMenu` · `placement="top start"`) + 여는 버튼(`Button ghost fullWidth` + `Person sm` · 접근 가능한 이름 「사용자 메뉴: 이름 설명」)를 그림, 없으면 지금처럼 `Person`만. `UserMenuItem = { id?; label; href } \| { id?; label; onPress; tone?: "danger" }`(types.ts의 `LinkAction` · `PressAction`과 같은 판별 유니언 패턴) | B와 같음 |
| 접힘 기억 | `defaultIsRail` · `isRail` · `onRailChange` 통과 | 같음(이름은 SideNav와 같게 — 레퍼런스 넷 모두 플랫 셋) | `rail?: { cookie: string }` → 템플릿이 `document.cookie`를 씀 + `kriedombu-ui/next`에 서버 읽기 도우미(예: `railFrom(await cookies(), name)`) — 앱은 이름만 정함 |
| 지금 위치 | `current?: string \| null` 통과 | `current?: string \| null` 통과(안 주면 지금처럼 `NavLocation` 자동) + (선택) `SideNavLink.exact?: boolean`(Polaris `exactMatch`) | B와 같음 |
| 원칙 1(시스템이 정하고 화면이 따름) | **어긋남** — 템플릿의 다른 슬롯은 모두 데이터(`types.ts` 머리 「액션 자리는 버튼 자료만」 · SiteFrame `tools`도 데이터)인데 여기만 노드라 앱이 아무 요소나 넣을 수 있음(사람 슬롯 모양이 잎마다 갈림) | **맞음** — 모양 · 동작(Menu 패턴 · 접힌 사이드바에서 얼굴만 · 접근 가능한 이름)은 템플릿이, 항목과 순서만 앱(`규칙.md:381`과 같음) | 맞음 + 저장 패턴까지 시스템이 정함 |
| 근거 | 노드 슬롯: Atlassian `TopNavEnd` · shadcn 컴포지션 | 데이터: Polaris `UserMenu.actions` · 플랫 셋: Carbon · Atlassian · shadcn · ProLayout · `current`: Polaris · ProLayout `location` · 메뉴 패턴: APG Menu Button | 컴포넌트가 쿠키를 씀: shadcn 하나뿐(Carbon 없음 · Atlassian은 앱 담당). 이름 · 수명(잎 1년 · shadcn 7일) · SameSite는 **근거 없음** |
| 걷히는 어드민 억제 | 4 → 0 | 4 → 0 | 4 → 0 |
| 잎이 할 일 | `UserMenu` 파일 유지 · 쿠키 읽기/쓰기 유지 | `UserMenu` 파일 지움(항목 데이터 + `onPress: signOut`) · 쿠키 읽기(레이아웃)/쓰기(`onRailChange`) 유지 · `currentHref`는 전달하거나 지움(지금 경로에서 결과 같음) | 쿠키 쓰기 지움 · 읽기는 도우미 |
| 장점 | 가장 작음 · 어떤 사용자 메뉴도 넣음 | 원칙 1 · 기존 `user` 속성을 넓히는 방식이라 깨지는 변경 없음(`items` 선택) · 패키지 `copy.userMenu` 쓰는 곳이 생김 · 접근 가능한 이름 · 실패 처리(UC-62-12: 닫힌 뒤 앱이 토스트)가 템플릿에 고정 | 잎마다 쿠키 코드가 사라짐 |
| 단점 | 원칙 1 · 「요소는 받지 않음」 템플릿 관례와 어긋남 · 접근 가능한 이름 · 접힘 표시(얼굴만)를 앱이 매번 맞춰야 함 | 항목이 닫힌 데이터라 체크 · 라디오 항목(화면 모드)은 못 넣음 — 화면 모드는 상단 바 `ThemeMenu`가 이미 가져 문제 안 됨(추정) · 그룹(구분선)이 필요하면 `items`를 그룹 배열로 넓혀야 함(Polaris 패턴) | 패키지가 쿠키 이름 · 수명 · 저장 정책을 정하는데 근거가 하나(shadcn)뿐 · 명세 81 「쿠키 저장은 앱」을 뒤집음 · 다른 앱 템플릿(Next 아닌 곳)에 서버 도우미가 안 맞음 |

### 권고

**B** — 사용자 메뉴는 데이터(`user.items`), 접힘은 SideNav와 같은 이름의 플랫 셋(`defaultIsRail` · `isRail` · `onRailChange`), 지금 위치는 `current` 통과(기본은 지금처럼 자동).

이유
1. 원칙 1 · 템플릿 관례: 템플릿은 「영역 이름 · 너비 · 액션은 닫힌 열거형과 자료로만」(`types.ts:1`) 받는다. A의 노드 슬롯은 이 관례를 깨는 유일한 슬롯이 된다. B는 모양 · 동작을 템플릿이 갖고 항목 · 순서만 앱에 남겨 `규칙.md:381`(「항목과 순서는 앱」) · 명세 81(「아래 자리(사용자 메뉴)」)과 그대로 맞는다.
2. 레퍼런스: 사용자 메뉴를 데이터 배열로 받는 것은 Polaris `TopBar.UserMenu`(`name` · `detail` · `avatar` · `actions[]`)와 같은 패턴이고, 동작은 APG Menu Button(링크 항목 + 동작 항목)을 우리 `Menu`가 이미 따른다. 접힘은 Carbon · Atlassian · shadcn · ProLayout 넷 모두 플랫 셋이라 `rail={{ default, onChange }}` 같은 객체는 근거가 없다 — 이미 있는 `SideNavRoot` 이름을 그대로 쓰면 새 이름도 0.
3. 저장은 앱(B) — Carbon(저장 없음) · Atlassian(「continuously update your persisted state using the onCollapse and onExpand callbacks」)이 앱 담당이고, 우리 명세 81도 「쿠키 저장은 앱」. 컴포넌트가 쿠키를 쓰는 근거는 shadcn 하나뿐이고 이름 · 수명 값은 근거 없음 → C는 고르지 않는다. 대신 사용법(`_usage/templates.ts` admin-frame)에 **서버에서 쿠키를 읽어 `defaultIsRail`로 · `onRailChange`에서 `document.cookie`로**(Next `cookies()`는 서버 컴포넌트에서 읽기만 — 공식 문서) 코드 예를 포함하는 것으로 첫 렌더 깜박임을 막는 길을 보인다.
4. `current`: 지금 어드민 경로에서는 자동 결과가 잎 계산과 같아(위 표) 기능 누락 기능은 아니지만, 템플릿이 `SideNavRoot`의 공개 속성을 가리는 것은 막을 이유가 없고 Polaris · ProLayout도 앱이 위치를 전달하는 길을 둔다. `exact`(Polaris `exactMatch`)는 지금 차이를 내는 경로가 없어 **이번 누락 기능에 꼭 필요하지 않음** — 넣을지는 판정에 맡김.
5. 억제 4 → 0, 깨지는 변경 0(`user`의 `items` · 접힘 셋 · `current` 모두 선택 속성). 잎의 `user-menu.tsx`는 데이터 한 줄로 바뀌고, 로그아웃 실패 처리(페이지 새로 불러오기)는 `onPress` 안에 앱이 그대로 둔다(UC-62-12 「컴포넌트가 알리지 않음」).

B를 고를 때 사람이 판정할 것(모양 — 원칙 3 「컴포넌트의 모양은 사용자가 하나씩 판정」)
- 로그아웃 항목의 `tone: "danger"`(잎이 고른 것 — 근거 없음. Polaris 예시에서 로그아웃은 보통 항목 형태로 보이나 문서 예시가 없어 확인 못 함)
- 접힌 사이드바(56)에서 여는 버튼에 다른 항목처럼 기다림 0 툴팁을 붙일지(지금 잎은 툴팁 없음 · 접근 가능한 이름은 aria-label로 있음)
- 항목 그룹(구분선) — 「내 계정」 / 「로그아웃」을 나눌지(Polaris는 그룹 배열)
- 사용자 슬롯 위치는 이미 판정됨(사이드바 아래 — 어드민 13 · W2 판정 11). Carbon · Polaris · Atlassian은 헤더 오른쪽에 두지만 바꾸자는 것이 아님

### 근거 없음 · 확인 못 함

- **근거 없음**: 접힘 쿠키 이름 · 수명 · SameSite 값(잎 1년 · shadcn 7일 — 표준 근거 없음) · 로그아웃 항목의 위험 색 · `rail` 객체 패턴(레퍼런스에 없음).
- **확인 못 함**
  - Ant Design Pro ProLayout 공식 문서(procomponents · pro.ant.design 410 · 301) — 검색 요약만.
  - Carbon React의 `SideNavLink isActive` · `HeaderGlobalAction` · `HeaderPanel` 속성 원본, Carbon 문서의 로그아웃 위치.
  - Atlassian navigation-system의 사용자 프로필 슬롯(`TopNavEnd` 안 항목 컴포넌트).
  - shadcn 문서의 「서버에서 쿠키 읽어 `defaultOpen`」 예시(원본 코드의 쓰기만 봄).
  - WAI-ARIA 1.2 원문의 aria-current 섹션(페이지가 길어 MDN으로 대신 인용).
  - 「지금 어드민 경로 10개에서 자동 결과 = 잎 계산」은 직접 계산 — 테스트로 검사하지 않음.
  - 접힌 사이드바에서 `Menu` 패널 위치(`top start`)가 56 너비 사이드바 옆으로 잘 뜨는지 · 좁은 너비 드로어(Drawer) 안에서 `Menu`가 겹쳐 뜨는지 — 잎에서는 같은 조합이 돌고 있으나 패키지 테스트로 검사하지 않음.

---

## G14 — 하단 고정 바가 「쓸 수 있는 화면 높이」를 줄이는 공식 자리

- 프로젝트: `/Users/clarko/Documents/외주/kriedombu-ui` (master 7be2713 · v0.4.1) — 읽기만 함
- 잎: `/Users/clarko/Documents/외주/fullstack-boilerplate-admin-web` `origin/d11-kui-0.4.0` — 읽기만 함
- 원문(`docs/D10-옮기기-누락-기능.md` 38줄): 「쓸 수 있는 화면 높이를 줄이는 공식 자리(`--kui-float-h`는 템플릿 최소 높이를 바꾸지 않음) — 패키지 StickyBar 짧은 쪽 헛 스크롤은 확인 필요(추정)」 · 잎에서: 「어드민 globals.css에서 `--kui-screen-h`에서 막대 높이를 뺌」
- 이 글의 모든 판단은 **코드를 읽고 한 것**이다. 브라우저로 측정하지 않았다 — 「추정」 표시가 붙은 것은 그대로 추정이다.

용어: **헛 스크롤**은 내용이 화면보다 짧은데도 문서가 몇십 px 스크롤되는 것(빈 공간만 올라옴)을 말한다.

---

### 1. 지금 형태와 문제

#### 1-1. 변수 셋이 하는 일

| 변수 | 정의 · 적는 곳 | 읽는 곳 |
| --- | --- | --- |
| `--kui-screen-h` | `components/styles/tokens.css` 42 · 46 — `100vh`, dvh를 알면 `100dvh`. **아무도 바꾸지 않는 고정값** | 템플릿 최소 높이 · 높이: `templates.css` 73(`.kui-focus-grid` min) · 152(`.kui-list-detail-grid` 800부터 height) · 190(`.kui-doc-frame[data-width=full]` 768부터 height) · 252(`.kui-admin-frame` min) · 260(`.kui-admin-side` height) · `notice.css` 444(`.kui-error[data-variant=page]` min) |
| `--kui-top-h` | 기본 0 · `usePageVar("--kui-top-h")`가 **합**으로 적음 — 지금 적는 이는 `Banner`(55 위 밴드) 하나(`components/card/Banner.tsx` 54) | 위 템플릿 최소 높이에서 모두 뺌 — **위쪽에는 「쓸 수 있는 높이를 줄이는 공식 자리」가 이미 있다** |
| `--kui-float-h` | 기본 0 · `StickyBar`가 `<html>`(sticky면 스크롤 컨테이너)에 직접 적음(`StickyBar.tsx` 132 — 바 offsetHeight + 계산된 `bottom`, 곧 띄움 `--_gap` + 가상 키보드 올림 `--_lift`). `usePageVar("--kui-float-h")`(큰 값)로도 적을 수 있음 | `base.css` 5-8 `html { scroll-padding-bottom: max(float-h, btt-reach) + 12px }` · `notice.css` 15 토스트 영역. **템플릿 높이 식에는 하나도 없다** |

곧 아래쪽은 「포커스 · 앵커 · 토스트가 가리지 않게」(WCAG 2.4.11)만 있고, 「템플릿이 차지할 높이를 줄인다」는 자리가 없다. 위쪽(`--kui-top-h`)과 짝이 맞지 않는다.

#### 1-2. 헛 스크롤이 생기는 기제(일반)

고정(`position: fixed`) 하단 바는 흐름에서 빠지므로, 마지막 내용이 바 뒤에 숨지 않게 하려면 **문서 끝에 바 높이 h만큼 공간을 더해야** 한다(어드민은 `body { padding-bottom: 40px }`, 패키지 StickyBar는 스페이서 div `sticky-bar-space`). 그런데 템플릿이 `min-height: 100dvh`(화면 높이 전체)를 잡고 그 **바깥**에 h가 더해지면:

```
문서 높이 = max(템플릿 최소 높이, 내용) + h
짧은 페이지:  = 100dvh + h  → 화면보다 h만큼 길다 → h px 헛 스크롤
```

바 공간을 두 번 센 것이다(템플릿이 이미 화면 끝까지 채웠는데 그 뒤에 바 공간을 또 붙임). 어드민 잎에서 실제로 난 것: 검토 바(앱 것 · `components/review/review-bar-client.tsx` — `fixed bottom-0 h-10`)가 있는 로그인 `PlainFrame > FocusPage` — `.kui-focus-grid` min = 화면 + body 아래 여백 40 → 40px 헛 스크롤(어드민 `docs/decisions.md` 238줄 위반 보고 10 · 캡처 대조에서 360 너비 800 → 840).

어드민이 한 것(`app/globals.css` 9-31): `:root:has([data-review-bar]) { --review-h: 40px; --kui-screen-h: calc(100dvh - var(--review-h)) }` + `body { padding-bottom: var(--review-h) }`. 화면 높이 **한 곳**에서 빼니 FocusPage · 셸 · 오류 페이지 · 목록-상세 · 문서 템플릿 · 사이드바가 모두 따라온다. 패키지 규칙 「앱은 읽기만 합니다」(`docs/규칙.md` 578 — `--kui-screen-h`도 목록에 있음)와 어긋나는 덮어쓰기지만 `kui-allow` 억제로는 세지 않는다(CSS 변수라 컴포지션 린트가 보지 않음 — 「G14 억제 아님」).

헛 스크롤 검사(어드민 `scripts/check-layout.mjs`, 커밋 a71e38a → 26727d2): 「내용 끝 + 막대 > 화면」은 템플릿 아래 여백의 정상 스크롤을 잡았고, 「min-height가 정하는 모든 요소」는 긴 페이지 버튼 · 필드까지 잡아서, 마지막 버전은 `--kui-screen-h`를 페이지 안에서 잠깐 100px 늘려 **최소 높이가 따라 변하는 요소(화면 높이에 묶인 것)**만 골라 「위치 + 최소 높이 + 막대 > 화면」이면 실패로 본다. 이 검사가 원인 패턴을 정확히 짚는다 — **화면 높이에 묶인 최소 높이 + 그 밖에서 더한 바 공간**.

#### 1-3. 패키지 StickyBar에서도 생기는가(코드 근거 · 추정)

StickyBar `position="fixed"`(기본)는 바 **바로 앞 형제**로 스페이서 div(`data-slot="sticky-bar-space"`, `height = offsetHeight`)를 그린다(`StickyBar.tsx` 263-269). 그래서 결과는 **앱이 StickyBar를 어디에 두느냐**로 갈린다.

| 놓인 위치 | 결과(추정) | 이유 |
| --- | --- | --- |
| `AdminFrame`의 `main` 안(일반 목록 · 상세 · 폼) | 헛 스크롤 없음 | 스페이서 div가 `.kui-admin-frame`(min = 화면 − 위 밴드) **안**이라 최소 높이에 포함됨 |
| `PlainFrame > FocusPage` 옆(템플릿 밖 형제) · 오류 페이지 옆 | **h px 헛 스크롤** | `.kui-focus-grid` · `.kui-error[page]` min = 화면 높이, 스페이서 div는 그 밖 → 1-2의 식 그대로 |
| `FocusPage` 영역 안 | 없음 | 스페이서 div가 최소 높이 영역 안 |
| `ListDetailPage`(부모 800부터) · `DocumentPage full`(768부터) 아래 | **h px 헛 스크롤 + 영역 아래 h가 바에 가림** | 이 둘은 min이 아니라 **고정 `height`**(화면 − 위 밴드 − 헤더) — 스페이서 div가 붙으면 문서가 h 길어지고, 영역마다 따로 스크롤하는 목록 · 패널의 아래 끝은 문서를 h 내려야 바 위로 나옴(두 겹 스크롤) |
| `SiteFrame`(웹 셸) 어디든 | 없음 | 웹 셸 `.kui-shell`에는 최소 높이가 없다(`nav.css` 3-6) — 대신 짧은 페이지에서 푸터가 화면 중간에 뜸(이 누락 기능과 별개) |
| `position="sticky"` | 없음 | 바가 흐름 안 · 스페이서 div를 그리지 않음 |

곁에서 본 것(모두 추정 · 측정하지 않음):

1. **어드민 사이드바 바닥 가림** — `.kui-admin-side`는 `height: var(--kui-screen-h)`로 위에 붙고 z-index가 없다. StickyBar 바 variant(`data-look="bar"`)은 `inset-inline: 0` · z 30이라 화면 전체 너비로 사이드바 아래 h를 덮는다 → 사이드바 바닥의 사람 영역(`.kui-side-foot`)가 가린다. 사이드바는 문서가 아니라 제 영역 스크롤이라 `html`의 scroll-padding이 닿지 않음 → WCAG 2.4.11 위험. 어드민이 `--kui-screen-h`에서 뺀 이유 중 「사이드바」가 이것(`review-bar-client.tsx` 7줄 주석).
2. **저장 바 variant의 공간 부족** — `data-look="save"`는 바닥에서 `--_gap`(8 + safe-area) 떠 있는데 스페이서 div는 `offsetHeight`만 → 문서 끝의 마지막 내용 아래 gap px가 바에 걸림(`--kui-float-h`에는 gap이 들어가 scroll-padding은 맞음).
3. **적는 길이 둘** — StickyBar는 `usePageVar` 장부를 거치지 않고 `html.style`에 직접 쓰고, 제거할 때 `removeProperty`로 지운다. 같은 페이지에서 `usePageVar("--kui-float-h")`를 쓰는 다른 바가 있으면 서로 덮거나 지운다(「큰 값」 규칙 · 둘이면 경고가 StickyBar에는 걸리지 않음).
4. **하단 바 둘 겹침** — 어드민 검토 모드에서 StickyBar(저장 바)를 쓰면 검토 바(bottom 0 · z 30)와 저장 바(bottom gap · z 30)가 같은 위치에 겹친다. 지금 어드민은 StickyBar를 쓰지 않는다(`git grep StickyBar` 0) — 확인 필요.

---

### 2. 레퍼런스

| 출처 | 바와 화면 높이 · 문서 끝 여백을 어떻게 다루나 |
| --- | --- |
| [WCAG 2.2 이해 문서 SC 2.4.11 Focus Not Obscured (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html) | 하단 고정 바(sticky footer)를 가림의 대표 출처로 듦. 포커스 요소가 **완전히** 가리면 실패(일부 가림은 허용). 통과 길: 모달로 만들거나 scroll padding으로 바가 다른 내용과 겹치지 않게 |
| [WCAG 기법 C43 — Using CSS scroll-padding to un-obscure content](https://www.w3.org/WAI/WCAG22/Techniques/css/C43) | 예시가 `html { padding-bottom: var(--height-dialog); scroll-padding-bottom: calc(var(--height-dialog) + var(--breathing-room)) }` — **문서 끝 여백과 스크롤 여백을 한 요소(`html`)에 같은 높이 변수로 함께** 건다. 좁은 화면에서는 바를 `position: relative`로 풀기(→ [C34](https://www.w3.org/WAI/WCAG22/Techniques/css/C34)) |
| [WCAG 실패 F110 — sticky footer or header completely hiding focused elements](https://www.w3.org/WAI/WCAG22/Techniques/failures/F110) | 테스트 절차: Tab · Shift+Tab으로 모든 칸을 돌며 포커스가 완전히 가리는지 본다. 「Any "sticky" content that moves with the viewport can potentially obscure other elements」 |
| [Elastic EUI — EuiBottomBar](https://eui.elastic.co/docs/components/containers/bottom-bar/) | `position` fixed · sticky · static. fixed일 때 `affordForDisplacement`(기본 true) — **`<body>`에 바 높이만큼 padding-bottom을 컴포넌트가 스스로** 걸고, 다른 고정 요소가 쓰도록 CSS 변수 `--euiBottomBarOffset`을 적고(크기 바뀌면 갱신 · 닫히면 지움). 앱이 계산하지 않는다 |
| [Jetpack Compose Material 3 — Scaffold](https://developer.android.com/develop/ui/compose/components/scaffold) | 템플릿이 `topBar` · `bottomBar` 슬롯을 갖고, 내용에 `PaddingValues`(innerPadding)를 전달해 바 높이만큼 안쪽을 줄인다 — **템플릿이 바 슬롯을 알고 내용 높이를 줄이는** 패턴 |
| [Material — App bars: bottom](https://material.io/components/app-bars-bottom) · [Android HideBottomViewOnScrollBehavior](https://developer.android.com/reference/com/google/android/material/behavior/HideBottomViewOnScrollBehavior) | 내리면 숨는 동작은 선택. 화면 읽기 프로그램(Touch Exploration)이 켜지면 숨기기를 끄고 「Ensure that the content is not obscured … by adding padding to the content」 — 바 높이만큼 내용에 여백. (M3 웹 문서는 이번에 본문을 읽지 못함 — 「확인 못 함」) |
| [Carbon v10 — Create flows(커뮤니티 패턴)](https://v10.carbondesignsystem.com/community/patterns/create-flows) | 넓은 tearsheet: 「The button footer is sticky and has a dividing line on top. The form content appears from underneath the sticky footer.」 전체 페이지 흐름은 「bottom sticky footer」(64 → 80px 버튼). 바는 **템플릿 안의 아래 영역**(템플릿 높이 안에서 내용 영역만 스크롤) — 문서 끝 여백 규칙은 따로 적혀 있지 않음 |
| [Shopify Polaris — Page actions(지원 끝)](https://polaris-react.shopify.com/components/deprecated/page-actions) · [Contextual save bar(지원 끝)](https://polaris-react.shopify.com/components/deprecated/contextual-save-bar) · [App Home 옮기기 안내](https://shopify.dev/docs/apps/build/app-home/migrate-from-polaris-react/page-actions) | 페이지 아래 액션(Save · Delete)은 **흐름 안**(고정 아님) 버튼 그룹. 저장 바는 `Frame` 안에서만(「must be wrapped in the frame component」) — 셸이 슬롯을 쥠. 지금은 App Bridge 저장 바로 옮김 |
| [GOV.UK 기술 블로그 — sticky elements: functionality and accessibility testing (2018)](https://technology.blog.gov.uk/2018/05/21/sticky-elements-functionality-and-accessibility-testing/) | 붙는 헤더를 **넣지 않기로** 함 — Shift+Tab에서 포커스가 가림 · 기기마다 불안정 · 확대 때 잘림. 「A safer use would be a sticky element positioned over an empty part of the page, or to have the content scroll in a way that it is never overlapped by the sticky element.」 댓글: 확대 때 높이가 작으면 세로 미디어 질의로 풀기(작성자 동의) |
| [web.dev — The large, small, and dynamic viewport units](https://web.dev/blog/viewport-units) | `svh` = 브라우저 UI가 펼쳐진 작은 화면 · `lvh` = 접힌 큰 화면 · `dvh` = 그때그때(둘 사이 · 갱신은 늦춰짐). 화면 키보드는 기본으로 이 단위에 들지 않음 |
| [MDN — env()](https://developer.mozilla.org/en-US/docs/Web/CSS/env) | 아래 sticky 바 예시 `padding: 1em 1em calc(1em + env(safe-area-inset-bottom))` — 패키지 `.kui-sticky`가 이미 같은 패턴 |
| [Atlassian — navigation-system layout](https://atlassian.design/components/navigation-system/layout) | 하단 고정 바 컴포넌트는 없음. 사이드바 바닥(SideNavFooter)을 제 영역 안 아래에 둠 — 「근거 없음」(하단 바에 대해) |

요약: 레퍼런스는 두 가지다. ① **컴포넌트 · 문서 쪽이 높이를 스스로 안다**(C43 html padding + scroll-padding · EUI body padding + 변수) ② **템플릿이 바 슬롯을 쥔다**(Compose Scaffold · Polaris Frame · Carbon 템플릿 안 아래 영역). 「앱이 변수를 고쳐 버틴다」는 레퍼런스는 찾지 못했다.

---

### 3. 후보

| | 가. 시스템이 스스로 뺌(C43 · EUI 패턴) | 나. 셸 템플릿의 `bottomBar` 슬롯(Scaffold · Frame 패턴) | 다. 변수만 공식화(지금 어드민 패턴을 문서로) |
| --- | --- | --- | --- |
| 무엇 | 하단 고정 바가 「쉬는 높이」(바 높이 + 띄움, 가상 키보드 올림 뺌)를 페이지 변수에 적으면 — ① `--kui-screen-h`가 그만큼 줄고(`calc(100dvh - 그 변수)`) ② 문서 끝 여백은 `html { padding-bottom: 그 변수 }` 한 곳에서(C43 예시 그대로) ③ StickyBar 스페이서 div는 제거. 앱의 바는 이미 공개된 `usePageVar`로 같은 변수에 적기만 함 | `AdminFrame` · `SiteFrame` · `PlainFrame`이 `bottomBar` 슬롯을 받아 템플릿 안 아래 영역(sticky)으로 그림. 템플릿 높이 = 화면, 바는 그 안이라 두 번 셀 일이 없음 | README에 「하단 고정 바를 앱이 그리면 `--kui-screen-h`에서 그 높이를 빼고 body에 여백」을 공식 방법으로 적음 |
| 패키지 StickyBar 헛 스크롤 | 풀림 — 어디에 두든 문서 = max(화면 − h, 내용) + h | 바를 템플릿 슬롯으로 옮긴 쪽만 풀림. `position="fixed"`를 템플릿 밖에서 쓰면 그대로 | 안 풀림(패키지 바는 앱이 뺄 높이를 모름 — 앱이 또 직접 계산) |
| 어드민 사이드바 바닥 가림 | 풀림(사이드바 높이도 `--kui-screen-h`) | 풀림(바가 본문 영역 안 · 사이드바 밖) — 단, 바 너비가 본문 영역으로 줄어 형태가 바뀜 | 앱이 뺄 때만 |
| 어드민 globals.css 우회 | **걷힘** — 검토 바에 `usePageVar(이름, ref)` 한 줄 · `:has()` 두 블록 · `--review-h` · body 여백 지움 | 걷힘 — 검토 바를 `AdminFrame bottomBar`로 전달. 단 로그인(`PlainFrame`)도 슬롯이 있어야 하고, 검토 바는 지금 템플릿 밖 루트 레이아웃에 있어 옮겨야 함(확인 필요) | 남음(공식이 되었을 뿐 — 규칙 578 「앱은 읽기만」과 충돌) |
| 원칙 1 「시스템이 정하고 화면이 따른다」 | 맞음 — 바는 「나 여기 있다」만 적고, 템플릿 높이 · 문서 끝 · 포커스 여백은 패키지가 계산 | 맞음 — 템플릿이 정함 | 어긋남 — 화면(앱)이 시스템 변수를 계산 |
| 바꿀 곳(추정) | `tokens.css` 2줄 · `base.css` 1줄 · `StickyBar.tsx` 스페이서 div 제거 + 쉬는 높이 따로 적기 · `page-vars.ts` 이름 하나(또는 `--kui-float-h` 뜻 나눔) · README 4절 · 데모(`/parts/page-vars`) | 템플릿 셋 API · 템플릿 CSS · `check:layers` · 매니페스트 · 예제 페이지 · StickyBar를 화면에서 템플릿으로 끌어올리는 길(포털이나 컨텍스트) — 큰 판 | README 한 섹션 |
| 위험 · 빈 곳 | ① `--kui-float-h`에는 가상 키보드 올림(`--_lift`)이 들어 있어 그대로 빼면 입력 중 템플릿 높이가 출렁임 → 쉬는 높이를 따로 적어야 함(추정) ② 여백을 `html`로 옮기면 지금 `body` 여백을 쓰는 앱(어드민)이 두 번 셈 — 옮길 때 함께 제거 ③ 바 둘(검토 + 저장)일 때 합인지 큰 것인지 — 지금 규칙은 「큰 것」 | StickyBar는 「한 화면이 정하는 것」(담기 바 · 바뀌면 뜨는 저장 바)인데 템플릿은 레이아웃 층 — 화면이 템플릿 슬롯에 꽂아야 해 컴포지션이 어려워짐. Next App Router에서 layout이 템플릿을 쥐면 page가 slot을 채우는 길이 따로 필요 | 문제를 그대로 두고 이름만 붙임 |
| 레퍼런스 | C43 · EUI `affordForDisplacement` · M3 「adding padding to the content」 · 이 패키지의 `--kui-top-h`(위 밴드) 선례와 대칭 | Compose Scaffold · Polaris Frame · Carbon 템플릿 안 아래 영역 | 없음 |

---

### 4. 권고 — 가

**가(시스템이 스스로 뺌)**를 권한다.

1. **같은 패턴이 이미 위쪽에 있다.** `Banner`가 `--kui-top-h`를 적고 템플릿 다섯 곳이 모두 그것을 뺀다. 아래쪽 바도 같은 장부(`usePageVar`)로 적게 하면 새 개념 없이 대칭이 된다 — 「템플릿 최소 높이를 바꾸지 않는 `--kui-float-h`」라는 누락 기능 문장이 그대로 닫힌다.
2. **원인 패턴을 한 곳에서 고친다.** 헛 스크롤의 원인은 「화면 높이에 묶인 최소 높이 + 그 밖에서 더한 바 공간」(어드민 검사가 짚은 패턴)다. `--kui-screen-h` 정의와 문서 끝 여백을 같은 변수로 묶으면 `max(화면 − h, 내용) + h ≤ 화면`(짧은 페이지) · `내용 + h`(긴 페이지)가 **놓인 위치와 상관없이** 성립한다. 목록-상세 · 문서 템플릿의 고정 `height`와 사이드바 높이도 같은 식을 쓰므로 함께 맞는다.
3. **레퍼런스가 이 패턴이다.** WCAG C43 예시가 `html`에 padding-bottom과 scroll-padding-bottom을 같은 바 높이 변수로 함께 걸고, EUI가 컴포넌트가 스스로 body 여백 + 변수를 건다. 패키지에는 scroll-padding 반쪽만 있고 여백 반쪽이 컴포넌트마다(스페이서 div · 앱 body) 흩어져 있다.
4. **어드민 우회가 걷힌다.** 검토 바가 `usePageVar` 한 줄로 높이를 알리면 `globals.css`의 `:has()` 두 블록 · `--review-h` · body 여백이 모두 빠진다(규칙 578 「앱은 읽기만」 회복). 나(템플릿 슬롯)는 StickyBar가 화면 층 컴포넌트이라 컴포지션을 무겁게 하고 `fixed` 밖 사용을 남기며, 다(문서만)는 원칙 1에 어긋나고 패키지 막대를 고치지 못한다.

구현 때 사람이 정할 것(모양 판정 아님 · 설계 판정):

- 변수 이름 — `--kui-float-h`의 뜻을 「쉬는 높이」로 바꾸고 가상 키보드 올림은 scroll-padding 쪽만 따로 더할지, 새 이름(예: 위 `--kui-top-h`와 짝인 아래 이름)을 둘지. 레퍼런스에 이름 근거는 없음
- 바 둘(검토 + 저장)이 함께일 때 — 쌓아 올려 합으로 셀지(`--kui-top-h`처럼), 지금 규칙대로 큰 것만 셀지. 합이면 두 바의 `bottom`도 쌓아야 함
- 저장 바 variant의 띄움(`--_gap`)까지 높이에 넣는 것(1-3 곁 2를 같이 고침)
- 다시 생기지 않게 막는 검사: 어드민 `check-layout.mjs`의 「`--kui-screen-h`를 잠깐 늘려 따라 변하는 요소만 고르기」 패턴을 패키지 브라우저 검사(`check:layout`)로 올리고, 위반 주입은 「변수 식에서 하단 바 높이를 뺌」 → 실패(짧은 페이지 FocusPage · 목록-상세 800+ · 오류 페이지 + StickyBar) → 원복 → 통과

---

### 5. 근거 없음 · 확인 못 함

- **근거 없음**: WAI-ARIA APG에는 하단 고정 바 패턴이 없다(동작 근거 없음). Radix Themes에도 하단 바 컴포넌트 · 높이 값이 없다(그림자 값은 이미 「만든 쪽」이라고 적혀 있음 — `overlay.css` 266). 변수 이름 · 바 둘의 합/큰 것 규칙은 레퍼런스에서 찾지 못함 — 사람 결정
- **확인 못 함(측정하지 않음 — 추정)**: 1-3 표의 결과 전부(특히 `PlainFrame > FocusPage` 옆 · 목록-상세 800+ 아래의 h px 헛 스크롤) · 사이드바 바닥 가림 · 저장 바 gap 부족 · StickyBar와 `usePageVar` 적기 충돌. 브라우저로 측정하려면 데모 `/parts/sticky-bar`에 FocusPage · ListDetailPage 아래 사례가 있어야 함(지금 없음 — 데모는 컴포넌트 페이지 안)
- **확인 못 함**: M3 웹 가이드(m3.material.io)의 bottom app bar · toolbar 본문(자바스크립트 페이지라 읽지 못함 — 옛 material.io와 Android API 문서로 대신함) · Polaris 저장 바의 화면 위치(읽은 README에 없음) · Carbon 현재 버전(v11) 전체 페이지 하단 바 규칙(v10 커뮤니티 패턴만 읽음) · GOV.UK Design System에 아래 고정 컴포넌트가 있는지(블로그만 읽음)
- **확인 필요**: 어드민 검토 바가 템플릿 밖(루트 레이아웃)에 있는지 — 후보 나의 비용에 걸림 · 어드민에서 검토 모드 + StickyBar 저장 바가 한 화면에 함께 나는 경우가 있는지
- **이 누락 기능 밖이지만 걸리는 것**: WCAG 1.4.10 · 확대 400%에서 고정 하단 바가 화면 대부분을 차지하는 문제(GOV.UK 댓글 · C34 「좁거나 낮으면 고정을 푼다」) — 패키지는 높이가 낮을 때 바를 푸는 규칙이 없음(측정하지 않음)

---

## 묶음 2 권고 한눈에

| 누락 기능 | 권고 | 걷히는 잎 억제 | 사람이 판정할 모양 |
| --- | --- | --- | --- |
| G3 페이지 템플릿 액션 · 헤더 | A 닫힌 패턴 — 액션 데이터에 아이콘 · 위험 · 꺼짐 · 연 버튼 전달을 더하고 보조 슬롯에 `MenuAction` 종류 · 넘치는 액션은 템플릿이 「더보기」로 접음 · 배지 아이콘 · 헤더 설명과 meta 줄은 시스템 끊기 값(`meta` · description은 글 그대로) | 어드민 2 + 목록 「등록」 「초대」 아이콘 복원 · 웹 0 | 아이콘 위치 · 아이콘 줄 액션 · 메뉴 버튼 형태 · 헤더 위험 액션 · 보이는 액션 수와 넘침 · 더보기 버튼 · meta 긴 글 · 상태 배지 아이콘 |
| G4 전체 너비 밴드 · 히어로 | 가 페이지 템플릿에 닫힌 슬롯 — `OverviewPage.hero`(글 · 액션 · 그림 데이터) + 헤더를 받는 템플릿의 `header.band`(색 밴드 헤더) · 번짐은 이 둘뿐 | 웹 5(`no-page-skeleton` 3 · 임의 너비 2) · d-l1 임의 너비 2는 G6에서 다룸 | 슬롯 형태 · 글:그림 비율 · 좁은 너비 이미지 영역 · 나란히 시작 너비 · 밴드 바탕 · 히어로 여백 · 밴드 헤더 여백 · 아주 넓은 화면 그림 |
| G5 표시 글 크기 | 가 Radix 8 · 9(35/40 · 60/60) 고정 · `kui` 컨테이너 1024 아래에서 한 단계 내림 · 쓰는 곳은 히어로 · 배너 eyebrow · `PageHead size="display"`로 닫음 | 억제 아님 — 잎 히어로 위계(히어로 = 페이지 제목 = 섹션 제목 20px)를 되찾음 | 누가 쓰나 · 값과 바뀌는 형태 · 넓은 너비 크기 · 내리는 임계값 · 굵기 · 밀도 따라 바뀜 · 줄 높이 · 큰 섹션 제목 단계 · 자간 |
| G6 `Banner` | 가 block variant에 닫힌 데이터(`eyebrow` · `actions` 둘까지 · `media`) · 액션과 패널 전체 `href`는 형으로 함께 못 씀 · D-L3 `ProfilePanel`은 지금 컴포넌트 컴포지션 · 패널 밖 오버랩 그림은 넣지 않음 | 웹 d-l1 임의 너비 2(G4와 함께) · D-L3 앱 컴포넌트 → 패키지 컴포지션 | 이름 · 액션 수와 패널 링크 · eyebrow · 바탕 · 이미지 영역 · 좁은 너비 그림 · 넘김 줄 안 그림 · 프로필 헤더 · 걸친 표지 · 사이드 영역 패널 그룹 · 제목 크기 · 패널 최소 높이 |
| G7 사이드 영역 sticky · 너비 | 너비는 256 · 320 · half 셋 유지 · sticky는 `DetailPage asideSticky`(사이드 영역 슬롯째) · 사이드 영역이 화면보다 길면 끔(05 40-16을 템플릿으로) · 높이 측정할 때 하단 바를 뺌(G14 가와 한 식) · 낮은 화면 CSS 받침(C34) | 억제 아님 — 웹 상세 명령 영역 sticky를 되찾음 | 사이드 영역 너비 · sticky 위치 · 위 틈 · 높이가 모자랄 때 · half sticky · 좁은 너비 사이드 영역 위치 · 하단 바와 함께 |

G4 · G5 · G6은 히어로 · 배너 · eyebrow가 겹쳐 함께 판정한다(G4 히어로 글 크기 = G5 · G6 제목 크기 = G5 · d-l1 임의 너비 2 = G6). G7 높이 측정은 G14 판정을 따른다.

조사에서 드러난 린트 구멍 — 잎이 억제 목록에 잡히지 않고 같은 일을 할 수 있는 길. 원인 패턴 「컴포지션 린트가 보는 패턴 밖의 같은 일」로 묶어 구현 버전에서 함께 막는다(위반 주입 → 실패 → 원복 → 통과 · 아직 린트를 돌려 검사하지 않음 — 확인 필요):

1. 네이티브 `<h1>`을 `no-page-skeleton`이 짚지 않음 — 웹 직접 만든 h1 10곳(G3 조사 · 이유는 G1 C · G4)
2. 하드코딩 글 크기 — `text-[clamp(…)]` · `text-[calc(…)]` 통과(판정 함수 정규식만 node로 확인) · 네이티브 요소 `style.fontSize`를 막지 않음(코드 읽기)(G5)
3. 하드코딩 열 너비 — `no-arbitrary-width`가 `grid-cols-[…]`를 보지 않음(웹 프리셋 다섯 곳 208 · 280 · 296 · 296 · 336) · 직접 쓴 `sticky`를 잡는 규칙 없음(G7)

G6 조사에서 함께 드러난 것: `Banner` block 바탕(`card.css:168`)과 primary 버튼 바탕(`button.css:67`)이 같은 `--action` — 액션 슬롯만 더하면 버튼이 바탕에 묻힘 — 판정 그림(`/gap/g6?tone=action`)에서 primary 버튼 판이 바탕과 하나가 되어 글만 남는 것을 확인했다(2026-12-07). 판정 항목 G6-4 「바탕」으로 함께 정한다.


---

## G3 — 페이지 템플릿의 액션 슬롯 · 헤더 (조사 · 2026-12-07)

- 원문(`docs/D10-옮기기-누락-기능.md` 27줄): 「G3 | 페이지 템플릿 액션 자리 · 머리 | 액션이 자료만 받음(메뉴 버튼 · 아이콘 없음) · `header.meta` · description이 글만 받음 | 어드민 억제 2(상세 머리) · 목록 「등록」 「초대」 아이콘 빠짐」
- 읽은 곳: kriedombu-ui `master` ea2d2fb(`components/templates/types.ts` · `page-head.tsx` · `DetailPage.tsx` · `ListPage.tsx` · `components/text/PageHead.tsx` · `components/styles/text.css` 20-104 · `templates.css` 4-18 · `components/button/Button.tsx` · `IconButton.tsx` · `components/overlay/Menu.tsx` · `ConfirmDialog.tsx` · `components/table/RowMenu.tsx` · `components/status/StatusBadge.tsx` · `app/(kui)/parts/_usage/templates.ts` 80-143 · `tests/types/templates.tsx` · `docs/규칙.md` 3절 · 4.9 · `docs/권고-기록.md` 451 · `app/gap/[slug]/*`) · 어드민 보일러플레이트 811c1ef 사본(읽기만) · 웹 보일러플레이트 master 3161ad3(읽기만) · 아이콘이 빠지기 전 형태는 어드민 원 레포의 태그 `v0.4`(옮기기 전)를 `git show`로만 봄
- 말: **닫힌 패턴** · **열린 슬롯**은 G1 섹션과 같은 뜻

### 1. 잎이 직접 만든 것

억제 2줄은 `kui-allow no-page-skeleton`(grep으로 셈 — 원문의 2와 같음). 아이콘이 빠진 둘은 억제가 아니라 템플릿으로 옮기며 **모양을 잃은 것**이다.

| # | 어디(어드민 811c1ef) | 잎이 원한 것(실제 마크업) | 왜 템플릿으로 안 되는가 |
| - | --- | --- | --- |
| 1 | `app/(admin)/(sample)/items/_components/item-detail.tsx:229` (항목 상세 헤더 · 바깥은 페이지의 `DetailPage` — 헤더 없이) | `PageHead` `title` · `badge={<ItemStatusBadge/>}`(tone만) · `meta="#id · 날짜 등록"`(글) · `actions=<ButtonGroup>` [① `Menu label="상태 변경" placement="bottom end"` + 트리거 `Button variant="outline" isPending={busy} endIcon={<ChevronDown/>}` · 그룹 `selectionMode: "single"`(지금 상태에 체크) ② `ConfirmDialog` 트리거 `Button variant="ghost" tone="danger"` 「삭제」 · `error={refusal}`] | ⓐ 액션 데이터에 **메뉴가 없음**(`types.ts:35-60` — `LinkAction` · `PressAction` · `SubmitAction` · `PrintAction`뿐) ⓑ **위험 색이 없음**(데이터에 `tone` 없음 — `page-head.tsx:20-55`가 보조는 늘 `outline`) ⓒ 주요 액션이 없는 경우(보조만)은 되지만 `ghost` variant는 못 고름 |
| 2 | `app/(admin)/admins/_components/admin-detail.tsx:136` (관리자 상세 헤더 · 페이지 `admins/[id]/page.tsx:37-47`에 이유 주석) | `PageHead` `badge={<AdminStatusBadge/>}`(초대 대기는 **`MailPlus` 아이콘** — `components/platform/admin-status.tsx:19-21`) · `meta={<Wrap>{email} · #{id}</Wrap>}`(긴 이메일이 좁은 너비에서 넘지 않게) · `actions=<ButtonGroup>` [① `Menu label="역할 변경"` + 트리거 `Button variant="outline" isDisabled endIcon={<ChevronDown/>}` · 그룹 single ② `Button variant="outline" tone={disabled ? undefined : "danger"}` 「비활성화 / 다시 활성화」 — `onPress={(e) => ask(…, e.target)}`로 **연 버튼**를 기억해 다이얼로그가 닫히면 포커스를 돌려줌] · 자기 계정이면 액션 없음 | ⓐ · ⓑ에 더해 ⓓ `PressAction.onPress`가 `() => void`(`types.ts:43`)라 **연 버튼을 전달하지 않음**(Menu · RowMenu의 `onAction(id, opener)`와 다름) ⓔ `isDisabled` 없음 ⓕ `header.badge`가 `{ tone; label }`만(`types.ts:28`) — 배지 아이콘을 못 줌 ⓖ `header.meta`가 `string`(`types.ts:26`)이고 `.kui-page-sub`에 끊기 값이 없음(`text.css:76-81` — 제목 `.kui-page-title`은 `overflow-wrap: anywhere`가 있음 `:59-60`) |
| 3 | `app/(admin)/(sample)/items/page.tsx:79` (항목 목록) | `primaryAction={{ label: "등록", href }}` — 옮기기 전 `v0.4`에서는 `ButtonLink startIcon={<Plus aria-hidden />}` 「등록」 | ⓗ 액션 데이터에 **아이콘이 없음**. 억제로 두지 않고 아이콘을 뺐다(어드민 `docs/decisions.md` D43 「목록 머리 버튼 아이콘 없음」) |
| 4 | `app/(admin)/admins/page.tsx:84` (관리자 목록) | 같음 — `v0.4`는 `startIcon={<UserPlus aria-hidden />}` 「초대」 | ⓗ |

- 대시보드 `app/(admin)/page.tsx:32` 「항목 등록」은 옮기기 전에도 아이콘이 없었다(`v0.4:app/(admin)/page.tsx:33`) — 누락 기능 아님
- 등록 · 초대 폼(`item-form.tsx:178` · `invite-form.tsx:120`)은 `FormPage` 데이터(`취소` 링크 + 제출)로 됨 — 누락 기능 아님
- **description이 글만 받는 것**: 어드민 description 5곳(항목 · 관리자 · 기록 · 내 계정 · 목록)과 웹 템플릿 `header` 7곳이 모두 글이다. 글 아닌 것을 넣으려다 막힌 위치를 **찾지 못함**(아래 「같은 패턴 훑기」의 웹 D-L1 상세 하나 빼고 — 그것도 헤더가 아니라 그림 옆 영역)

#### 패키지 지금 형태(ea2d2fb)

- 템플릿 형: `PageHeadSlots = { header?: PageHeader; primaryAction?: PageAction; secondaryActions?: readonly SecondaryAction[]; notice?: ReactNode; loading? }`(`components/templates/types.ts:63-71`) — 헤더를 받는 템플릿은 `ListPage` · `DetailPage` · `OverviewPage` · `FormPage`(`ListDetailPage`는 `HeadSlot`에 액션 없음 — `ListDetailPage.tsx:46`)
- `PageHeader = { title: string; isHidden?; description?: string; meta?: string; badge?: { tone: StatusTone; label: string }; parentLink?; back?(제거할 것) }`(`types.ts:19-33`)
- 액션: `PageAction = LinkAction | PressAction | SubmitAction`(주 — 하나) · `SecondaryAction = PageAction | PrintAction`(보조 — 배열). 모두 `label` + 종류 하나 + `DomProps`. `PressAction`만 `isPending`. 아이콘 · tone · isDisabled · 메뉴 없음(`types.ts:35-60`). 잘못 섞으면 tsc 오류(`tests/types/templates.tsx:40-57` — 요소를 넣기 · 둘 섞기 · 인쇄를 주 슬롯에 · 주 슬롯에 배열)
- 그리기: `actionOf`가 인쇄 → `PrintButton` · href → `ButtonLink` · submit → `Button type="submit"` · 그 밖 → `Button onPress`(`page-head.tsx:20-55`). 보조가 있으면 `ButtonGroup isPending={주요 액션 처리 중}`(보조 왼쪽 · 주 오른쪽 — 규칙 12)(`:58-74`). 헤더는 `PageHead`(`:77-108`)
- 정작 안쪽 `PageHead`(`components/text/PageHead.tsx:14-34`)는 `overline` · `badge` · `description` · `meta` · `actions`를 **모두 `ReactNode`**로 받는다 — 템플릿이 데이터로 좁힌 것이 D10 ④ 판정(`docs/권고-기록.md:451` 「액션 자리는 요소가 아니라 자료 … JSX 요소는 형이 모두 JSX.Element라 받는 컴포넌트를 형으로 가를 수 없음」 · `docs/규칙.md:457`)
- 좁은 너비: 부모(`@container kui`) 480 아래에서 액션 영역이 행 전체 · **같은 너비 열 한 행**(`text.css:93-104`). 넘치는 액션을 접는 규칙은 없다 — 액션 수 임계값도 없다
- 사용법 문서: `app/(kui)/parts/_usage/templates.ts:84-110`(목록 — `header` 「제목 · 설명 · 건수(meta) — 글 자료」 · `primaryAction` 「주요 액션 버튼 하나 — 링크 · 누름 · 제출 가운데 하나의 자료」) · `:116-143`(상세 — `secondaryActions` 「보조 액션 자료 — 테두리 버튼 · 인쇄」)
- 패키지에 이미 있는 재료: `Menu`(섹션 데이터 · `selectionMode: "single"`(menuitemradio) · 항목 `icon` · `tone: "danger"` · 섹션 사이 선(`overlay-base.css:71`) · `onAction(id, opener)` — 메뉴가 다 닫힌 뒤) · **`RowMenu`**(⋯ 버튼 + 데이터 항목 `{ id; label; href?; isDanger?; isDisabled? }` — 「넘치는 액션을 데이터로 받는 메뉴」 선례 · `components/table/RowMenu.tsx:13-33`) · `Button` · `ButtonLink`(`startIcon` · `endIcon` · `tone: "danger"`) · `IconButton`(이름 필수 · 툴팁) · `StatusBadge icon?: IconType`(컴포넌트를 받아 템플릿이 12로 그림 — `StatusBadge.tsx:7-17`) · `Wrap`(`.kui-wrap` = `overflow-wrap: anywhere` + `word-break: keep-all`) · `ConfirmDialog`(`isOpen` · `onOpenChange`로 다룰 수 있음 — 어드민 상세가 이미 이렇게 씀)

#### 같은 패턴 훑기 — 웹(3161ad3)

- 웹은 **G3 억제가 0**이다(억제 15는 G1 8 · G4 3 · 임의 너비 4). 템플릿 `primaryAction` · `secondaryActions`를 쓰는 곳도 0
- 대신 **직접 그린 h1이 10곳**(`sr-only` 뺌) — `no-page-skeleton`은 `PageHead` 이름을 짚고 네이티브 `<h1>`은 짚지 않아 억제 목록에 안 잡힌다:
  - 목록 헤더 셋(`components/presets/d-l1/list.tsx:27` · `d-l3/list.tsx:29` · `w-l3/list.tsx:50`) · 내 것 둘(`d-l1/me.tsx:22` · `d-l3/me.tsx:25`) — `title` + 설명 한 줄로 `header`가 그대로 받는 내용이다. 직접 그린 이유는 프리셋마다 다른 **제목 무게(medium · bold) · 가운데 맞춤(w-l3)** — G3이 아니라 G1 C안(프리셋 형태 열거형)과 같은 종류
  - 상세 셋(`d-l1/detail.tsx:45` · `d-l3/detail.tsx:41` · `w-l3/detail.tsx:80`)과 첫 화면 둘(`app/(site)/page.tsx:23` · `w-l3/home.tsx:46`) — 그림 옆 영역 · 히어로 안의 제목이라 G4(전체 너비 밴드 · 히어로) 종류. 이 가운데 헤더 형태로 읽을 만한 것은 제목 위 작은 글(eyebrow — `d-l3/detail.tsx:38` · `w-l3/detail.tsx:86`)과 D-L1 상세의 「`<span className="text-link">{분류}</span> · 부제」(`d-l1/detail.tsx:48-50` — 설명 안 색 글)뿐이다. `PageHead`에는 `overline`이 있으나 `PageHeader` 데이터에 열려 있지 않다
- 템플릿 데모(잎으로 파생할 때 지우는 것) 둘: `app/(site)/(sample)/sample/page.tsx:66-68` — `ListPage` 헤더 바로 아래 본문에 `<p><TextLink href="/sample/me">내 신청</TextLink></p>`(보조 액션을 글 링크로 — `secondaryActions`는 outline 버튼이라 고르지 않은 것으로 보임 · 추정) · `app/(site)/(sample)/kit/_parts/kit-page.tsx:29-37` — 헤더 **아래** 본문에 `Breadcrumb` + 직접 쓴 회색 글 「출처: …」(`meta`로 받을 수 있는 글)

### 2. 레퍼런스

#### Carbon
- Button usage https://carbondesignsystem.com/components/button/usage/ — 「Each page should have only one primary button.」 · **「Any more than three actions should be grouped meaningfully using menu buttons.」** · 아이콘: 「Icons should always appear to the right of the label.」 · 「We recommend showing an icon for each button in a button group or showing no icons for consistency.」 · 「Danger buttons cannot be used in an icon only form.」
- Menu buttons usage https://carbondesignsystem.com/components/menu-buttons/usage/ — 「These buttons are ideal for page headers, where multiple, distinct actions may impact the page content」 · menu button은 「all actions in the menu list share the same level of importance」 · 트리거: 「The icon used within the menu button should always be a caret.」 · 「consider labeling the menu button as 'Actions'」 · overflow menu는 「when additional options are available … and there is a space constraint」(작은 범위 — 표 행 · 카드)
- Overflow menu(검색 결과 요약 — 본문은 404로 못 읽음): 위험 동작은 구분선 아래 맨 끝
- IBM Products `PageHeader`(Carbon 위 확장 · 타입 https://cdn.jsdelivr.net/npm/@carbon/ibm-products@2.88.0/es/components/PageHeader/PageHeader.d.ts): **`pageActions`는 데이터**(`ButtonProps[]` — `kind` · `renderIcon` · `label`) + 「When there is insufficient space to display all of the page actions inline a dropdown button menu is shown」(`pageActionsOverflowLabel` — 글 버튼) · `actionBarItems`(아이콘만 버튼 데이터 · 넘치면 overflow 메뉴) · **`tags`는 데이터**(`Tag[]` — 넘치면 메뉴 · 10개 넘으면 「모두 보기」 다이얼로그) · `subtitle?: ReactNode` · 「Or a single object — content … must be capable of restricting itself to the space provided」(노드를 받는 길은 「크기를 스스로 지켜라」는 조건이 붙음)
- Carbon 코어 page header usage 주소(`/components/page-header/usage/`)는 404 — 확인 못 함

#### Shopify Polaris — Page
- 소스(React · GitHub — 문서 사이트는 웹 컴포넌트로 넘어감): https://github.com/Shopify/polaris/blob/main/polaris-react/src/components/Page/components/Header/Header.tsx · `Title/Title.tsx` · `src/types.ts` · 문서 https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/layout-and-structure/page.mdx
- 액션은 **데이터가 기본**: `primaryAction?: PrimaryAction | ReactNode`(`DestructableAction` · `DisableableAction` · `LoadableAction` · **`IconableAction`** · `TooltipAction`) · `secondaryActions?: MenuActionDescriptor[] | ReactNode`(= `ComplexAction` — `icon` · `destructive` · `disabled` · `loading` · `outline` · `plain`) · **`actionGroups?: MenuGroupDescriptor[]`**(이름 붙은 메뉴 버튼 — `title` · `icon` · `actions[]`). 아이콘은 `IconSource`(컴포넌트 — 요소가 아님). 노드도 받지만 예시 「With custom primary action」은 따로 둔 종류
- 넘침: 넓을 때는 너비를 측정해 남는 보조를 「More actions」 메뉴로(`ActionMenu/components/Actions/Actions.tsx` — `visibleActions` · `hiddenActions`), 좁을 때(`isNavigationCollapsed`)는 **보조 · 그룹을 모두 메뉴 하나로**(`rollup` — 「these groups will be further rolled up into a single action for smaller displays so that actions do not wrap or overflow the page bounds」)
- 헤더: `subtitle?: string`(글만) · `titleMetadata?: ReactNode`(예시가 `<Badge tone="attention">` — 「brief, important and non-interactive status information about an entire page」) · `additionalMetadata?: ReactNode | string`
- 웹 컴포넌트 `s-page` https://shopify.dev/docs/api/app-home/polaris-web-components/layout-and-structure/page — 슬롯이지만 받는 컴포넌트를 못 박음: `primary-action` 「Only accepts a single button component with a variant of primary」 · `secondary-actions` 「Only accepts button group and button components」 · 「Include no more than one primary action and 3 secondary actions per page.」

#### Atlassian — PageHeader
- https://atlassian.design/components/page-header/examples · /usage — `actions`(노드 — 예시는 `ButtonGroup` 안 「Edit page」(주) · 「Share」 · 「…」 버튼) · `bottomBar`(제목 아래 — 거르기 · 검색) · `breadcrumbs`. 「contains buttons that modify the page and its content」 · 「Use one page header per page」. 액션 수 · 넘침 · 아이콘 규칙은 문서에 없음

#### Primer — PageHeader
- https://primer.style/product/components/page-header/ · /guidelines/ · 스토리 https://github.com/primer/react/blob/main/packages/react/src/PageHeader/PageHeader.features.stories.tsx
- 모두 **컴포지션형(열린 슬롯)**: `TitleArea` > `LeadingVisual` · `Title` · `TrailingVisual` · `LeadingAction` · `TrailingAction` · `Actions` · `Description` · `Navigation` · `ContextArea`(`ParentLink` · `ContextBar` · `ContextAreaActions`). 슬롯마다 `hidden={{ narrow | regular | wide }}`
- 「Trailing visual and trailing text can display auxiliary information … can denote status, privacy details」(모든 너비에서 보임) · Trailing action은 좁으면 「an item in an overflow button」으로 · Description 예시는 「작성자 링크 · 5 days ago · 14 commits · updated today」(메타 줄을 노드로)
- `Actions` 예시: 아이콘 버튼 셋 + primary 버튼 `trailingVisual={TriangleDownIcon}`(메뉴 버튼 꺾쇠) · 좁은 너비는 앱이 `Hidden`으로 글을 줄임(「New webhook」 → 「New」) — 넘침 규칙은 앱 담당

#### GOV.UK
- Headings https://design-system.service.gov.uk/styles/headings/ — caption: 「Sometimes you may need to make it clear that a page is part of a larger section or group.」 · 제목 위 · 「If the caption should be considered part of the page heading, you can also nest the caption within the `<h1>`」. 글만
- 페이지 헤더에 액션 버튼 슬롯이 없다 — 액션은 본문 안(Button · Summary list 행 액션)

#### Material 3 — top app bar(보조 출처)
- https://m3.material.io/components/top-app-bar/guidelines 은 본문을 못 읽음 · m2 페이지도 비어 옴. 검색 요약으로만: 많이 쓰는 액션을 앞(왼쪽)에, 나머지는 overflow 메뉴(맨 오른쪽), 너비가 줄면 오른쪽부터 overflow로. Compose `AppBarRow` 주석 「3 items max in compact, and 5 items max elsewhere」(G1 섹션에서 읽음)

#### 동작 · 접근성(WAI-ARIA APG · WCAG 2.2)
- Menu Button https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/ — 버튼 `aria-haspopup="menu"` · `aria-expanded` · Enter/Space(선택: ↓)로 열고 첫 항목에 포커스 · ↑는 마지막 항목 · 「often styled as a typical push button with a downward pointing arrow or triangle」. 하나 고르는 그룹은 `menuitemradio` + `aria-checked`(패키지 `Menu`가 이미 함). 이 패키지 `Menu`는 react-aria라 위 동작을 가짐
- 액션이 메뉴 안으로 접혀도 이름이 남아야 함 — 아이콘만 버튼은 이름 + 툴팁(규칙 3) · 위험 동작은 색만으로 알리지 않음(규칙 31 · WCAG 1.4.1) · 터치 영역 24×24(2.5.8 · 규칙 32) · 1.4.10 Reflow(320 — 넘치는 액션을 한 행 같은 너비 열에 넣으면 글이 줄어듦)

#### 정리 — 레퍼런스끼리 같은 것
1. 액션은 **데이터로 받는 쪽이 셋**(Polaris React · IBM Products · 이 패키지 지금), **노드 쪽이 둘**(Primer · Atlassian). Polaris 웹 컴포넌트는 슬롯이지만 받는 컴포넌트 · 종류를 못 박는다
2. 데이터 패턴에서 액션은 **아이콘(컴포넌트) · 위험 · 꺼짐 · 처리 중**을 받는다(Polaris `ComplexAction` · Carbon `ButtonProps` `renderIcon` · `kind`)
3. 메뉴는 **이름 붙은 그룹 데이터**로(Polaris `actionGroups` — 이름 + 항목 · Carbon menu button 「page headers에 맞음」 · 꺾쇠는 늘)
4. 넘치는 액션은 **템플릿이 접는다**(Polaris 너비 측정 + 좁으면 모두 · IBM Products dropdown · Material overflow · Primer trailing action) · 수 임계값은 Carbon 「셋 넘으면 메뉴로」 · Polaris 「주 하나 + 보조 셋까지」
5. 상태 표시(titleMetadata · TrailingVisual · tags)는 노드 셋(Polaris · Primer · Carbon subtitle) · 데이터 하나(IBM Products tags). 그러나 들어가는 것은 모두 **배지 · 태그**다(Polaris 「non-interactive status」)
6. 부제 · 설명은 **글**(Polaris `subtitle: string` · GOV.UK caption) 또는 노드(Primer · Carbon `subtitle`) — 갈림
7. 아이콘 위치: Carbon은 **늘 오른쪽**, Polaris · Primer · Material은 앞(왼쪽)

### 3. 후보

공통으로 넣는 것(셋 모두): `.kui-page-sub`(설명 · meta 줄)에 `.kui-wrap`과 같은 끊기 값(`overflow-wrap: anywhere` · `word-break: keep-all` — 제목이 이미 가진 값) — 관리자 상세 `meta`의 `Wrap` 이유가 시스템 쪽에서 풀리고 `meta`는 글로 남는다.

| | A. 닫힌 패턴(데이터를 넓힘) | B. 열린 슬롯(노드) | C. 섞음 — 액션은 A · 헤더 글줄은 노드 |
| --- | --- | --- | --- |
| API | 모든 액션 데이터에 `icon?: IconType`(컴포넌트 — 템플릿이 16 · `aria-hidden`으로 그림 · `StatusBadge icon`과 같은 형) · 보조 데이터에 `tone?: "danger"` · `isDisabled?` · `PressAction.onPress: (opener: HTMLElement \| null) => void`(지금 `() => void`도 그대로 들어감) · **새 종류 `MenuAction = { label; menu: readonly MenuSection[]; onAction: (id, opener) => void; icon?; isDisabled?; isPending? }`**(보조 슬롯만 — 템플릿이 `Button outline` + 꺾쇠 `ChevronDown` 끝 + `Menu`) · 넘침은 **템플릿이 접음**(「더보기」 메뉴 — 보조 데이터를 `Menu` 항목으로 바꿔 그림 · `MenuAction`은 이름 붙은 섹션으로 · 위험은 맨 아래 섹션) · `header.badge.icon?: IconType` | `actions?: ReactNode`(템플릿이 받은 노드를 액션 슬롯에 그대로 — Primer `Actions` · Atlassian `actions`) · `header.meta?: ReactNode` · `header.description?: ReactNode` · `header.badge?: ReactNode` | A의 액션 + `header.meta` · `description`만 `ReactNode`(Polaris `titleMetadata` · `additionalMetadata` · Primer `Description` 패턴) |
| 메뉴 버튼 · 아이콘 | 됨(데이터) | 됨(잎이 그림) | 됨(데이터) |
| 넘침 | 템플릿이 정함(판정 5 · 6) | 잎이 정함 — 지금처럼 같은 너비 열에 끼워 넣거나 잎마다 다르게 | 템플릿이 정함 |
| 원칙 1(시스템이 정함) | 맞음 — 잎은 글 · 주소 · 아이콘 이름 · 켬/끔 | **어긋남** — 버튼 스타일 · 위험 스타일 · 메뉴 꺾쇠 · 넘침을 잎이 그림 | 액션은 맞음 · 헤더 글줄은 잎이 그림 |
| 원칙 2(레퍼런스) | Polaris `ComplexAction` · `actionGroups` · rollup · IBM Products `pageActions` · Carbon 「셋 넘으면 메뉴」 · 패키지 `RowMenu` 선례 | Primer · Atlassian | Polaris(액션 데이터 + 메타 노드)와 같은 패턴 |
| D10 ④ 판정과 | 그대로 잇는다(「액션 자리는 자료」 · `tests/types/templates.tsx` 17에 막힐 쓰임을 더함 — 메뉴를 주 슬롯에 · 인쇄에 아이콘 · 제출을 넘침 메뉴로) | **뒤집는다**(권고-기록 451의 「고르지 않은 것 — ReactNode를 받고 렌더 검사로 거름」을 고름) | 헤더 부분만 뒤집는다 |
| 불안정(카드 안 카드 · 직접 만든 배지 · 직접 만든 칩) | 헤더 · 액션에 노드가 들어갈 길이 없음 — 형으로 막힘 | 잎 코드는 린트(`no-hand-surface` 등)가 보지만 **kui 컴포넌트끼리 잘못 조합한 것**(헤더 안 `Panel` · 액션 슬롯에 `Card` · 아이콘만 버튼 그룹)은 린트에 안 걸림 — 렌더 검사 · 측정기에 기댐(추정 — 검사하지 않음) | 액션은 막힘 · `meta`에 직접 만든 배지 · 직접 만든 링크가 다시 들어올 수 있음 |
| 걷히는 어드민 억제 | **2**(항목 · 관리자 상세 헤더 → `DetailPage` 데이터) · 아이콘 2(「등록」 `Plus` · 「초대」 `UserPlus`) 복원 | **2** · 아이콘 2 | **2** · 아이콘 2 |
| 바뀌는 모양 | 항목 「삭제」 `ghost` → 판정 4의 스타일 · 좁은 너비 행이 판정 5 · 6의 형태 · 관리자 배지 아이콘 그대로(`badge.icon`) | 없음 | A와 같음 |
| 웹 | 직접 만든 h1 10은 이 누락 기능으로 걷히지 않음(1절 — G1 C · G4 종류) | 같음 | 같음 |

데이터 패턴(A · C)의 세부 — 사람이 아니라 설계로 정할 것:
- 「삭제 → 확인 다이얼로그」는 `PressAction` + `onPress(opener)` + 다루는 `ConfirmDialog`(`isOpen` · `onOpenChange`)로 — 관리자 상세가 이미 이 패턴이다. `confirm` 데이터를 템플릿이 받는 길은 다이얼로그의 글 · 오류 · 처리 중까지 데이터로 열어야 해 크다(근거 없음 — 레퍼런스 넷 모두 확인 다이얼로그를 헤더 데이터에 두지 않음)
- 제출(`SubmitAction`)은 메뉴로 접지 않는다(메뉴 항목은 폼 제출 버튼이 아님) — `FormPage`의 [취소][저장]은 늘 보임
- 접힌 액션의 처리 중은 「더보기」 버튼이 `isPending`(지금 `ButtonGroup isPending`이 그룹 전체를 잠그는 것과 같은 패턴)

### 4. 권고

**A(닫힌 패턴) + 공통(`.kui-page-sub` 끊기)** 를 권고한다.

이유:
1. 원칙 1 — 잎이 고르는 것이 글 · 주소 · 아이콘 이름 · 위험 켬뿐이다. 두 억제가 원한 것(메뉴 버튼 · 위험 글 · 꺼짐 · 연 버튼 · 배지 아이콘 · 긴 글 끊기)이 **모두 데이터로 적힌다** — 노드를 열 이유가 남지 않는다
2. 원칙 2 — Polaris React가 같은 일(아이콘 · 위험 · 꺼짐 · 처리 중 · 이름 붙은 메뉴 그룹 · 넘침 접기)을 데이터로 한다. IBM Products `pageActions`도 데이터 + 템플릿이 접음. 노드 쪽(Primer · Atlassian)은 넘침 규칙을 앱에 맡긴다
3. D10 ④ 판정(「액션 자리는 요소가 아니라 자료 — 형으로 막는다」)을 뒤집지 않고 넓힌다. 이 패키지의 `RowMenu`(⋯ + 데이터 항목) · `Menu` 섹션 데이터 · `SiteFrameTool`과 같은 패턴이고, G1 A · G2 B(계정 메뉴를 데이터로)와도 같은 결이다
4. `meta`를 노드로 열 증거가 없다 — 유일한 이유(긴 이메일)는 시스템 값 하나로 풀리고, 제목이 이미 그 값을 가진다. description도 글 아닌 것을 원한 잎이 없다(1절)
5. 넘침을 템플릿이 정해야 480 아래 「같은 너비 열 한 행」(`text.css:93-104`)에 보조 셋이 끼어 글이 줄어드는 일(1.4.10 — 추정 · 측정하지 않음)을 시스템 한 곳에서 막는다

### 5. 근거 없음 · 확인 못 함

- **근거 없음**: 넘침 「더보기」의 임계값 수(보조 몇 개부터 접는지) — Carbon 「three actions」 · Polaris 웹 컴포넌트 「3 secondary」 · Material 「compact 3 · 그 밖 5」가 서로 다르다. 패키지 안 선례 없음 → 판정 5
- **근거 없음**: 「더보기」 버튼을 글로 할지 ⋯ 아이콘으로 할지 — 페이지 헤더 레퍼런스(Polaris 「More actions」 · IBM Products 글 버튼)는 글, 표 행 · 카드(Carbon overflow · 이 패키지 `RowMenu`)는 ⋯. 페이지 헤더에서 ⋯를 쓴 것은 Primer 스토리 · Atlassian 예시(문서 규칙 아님)뿐
- **근거 없음**: 확인 다이얼로그를 헤더 데이터로 받는 패턴(`confirm`) — 찾지 못함. 후보에 넣지 않았다
- **확인 못 함**: Carbon 코어 page header usage(404) · Carbon overflow menu usage 본문(404 — 검색 요약만) · Material 3 top app bar 본문(스크립트 페이지 · m2 빈 응답 — 검색 요약만) · Atlassian 문서에 액션 수 · 넘침 규칙이 다른 페이지에 있는지 · Polaris React 레포가 유지되는지(G1 섹션과 같음)
- **확인 못 함**: 억제 수는 사본 grep으로 셈(2 — 원문과 같음). 잎에서 `kriedombu-ui check` 억제 목록을 돌려 보지 않음
- **추정**: 관리자 상세의 긴 이메일이 `Wrap` 없이 실제로 넘치는지 · 480 아래 액션 셋이 같은 너비 열에서 글이 잘리는지 — 브라우저로 측정하지 않음
- **추정**: 웹 `sample/page.tsx`의 「내 신청」을 글 링크로 둔 것이 outline 버튼을 피한 것인지(주석 없음)
- 원문 밖이지만 걸린 것: `no-page-skeleton`이 네이티브 `<h1>`을 짚지 않아 웹의 직접 만든 헤더 10곳이 억제 목록에 없다(1절). G3 범위 밖이라 후보에 넣지 않고 적기만 한다

### 판정 항목과 그리는 법

#### 판정 항목(원칙 3 — 하나씩)

| # | 판정 항목 | 후보 | 권고 |
| - | --- | --- | --- |
| 1 | 액션 버튼의 아이콘 위치 | 가 글 앞(Polaris · Primer · Material · 옮기기 전 어드민 `startIcon`) / 나 글 뒤(Carbon 「always appear to the right」) | **가** — 잎이 쓰던 형태 · 레퍼런스 셋. 메뉴 버튼 꺾쇠는 아이콘과 따로 늘 글 뒤(Carbon · APG) |
| 2 | 아이콘을 줄 수 있는 액션 | 가 주요 액션만(형으로 막음) / 나 어느 액션이든 · 한 버튼 그룹에서 섞지 않음(Carbon 「each button … or no icons」 — 개발 경고 · 렌더 검사) / 다 어느 액션이든 · 규칙 없음(Polaris) | **나** — Polaris · Carbon 모두 보조에도 아이콘을 줌 · 섞임만 시스템이 막음 |
| 3 | 이름 붙은 메뉴 버튼 형태 | 가 outline 버튼 + 글 + 꺾쇠(잎 지금 · Carbon menu button · APG) / 나 글 없는 ⋯ 버튼 | **가** — 메뉴 이름(「상태 변경」)이 보여야 함 |
| 4 | 헤더의 위험 액션(삭제 · 비활성화) 스타일 | 가 테두리 + 위험 글(관리자 「비활성화」 지금 · Polaris destructive 보조) / 나 글 버튼(`ghost`) + 위험 글(항목 「삭제」 지금) / 다 늘 「더보기」 맨 아래 섹션(구분선 뒤 · Carbon overflow) | **가** — 보조는 모두 테두리라는 지금 템플릿 규칙과 같은 패턴 · 넘치면 다의 위치로 |
| 5 | 보이는 액션 수와 넘침 | 가 다 보임 · 480 아래 같은 너비 열 한 행(지금) / 나 주 1 + 보조 2까지 보이고 나머지 「더보기」(Carbon 셋) / 다 나 + 부모 480 아래에서는 보조를 모두 「더보기」 하나로 · 주는 남김(Polaris rollup) | **다** |
| 6 | 「더보기」 버튼 형태 | 가 글 「더보기」 + 꺾쇠(Polaris 「More actions」 · IBM Products) / 나 ⋯ 아이콘 버튼 + 툴팁(`RowMenu` 선례 · Primer 스토리) | **가** — 페이지 헤더 레퍼런스 쪽 · 아이콘만 버튼을 늘리지 않음(규칙 3). 근거 없음 항목이라 사람이 판정 |
| 7 | 헤더 `meta` 긴 글 | 가 시스템이 끊음(`.kui-page-sub`에 `kui-wrap` 값 · 글 그대로) / 나 한 줄로 자르고 툴팁(`Truncate`) / 다 `meta`를 노드로 열어 잎이 `Wrap` | **가** — 번호 · 이메일을 숨기지 않음(규칙 26 「자르지 않음」 쪽) |
| 8 | 헤더 상태 배지의 아이콘 | 가 `badge.icon`을 받음(`StatusBadge icon` 그대로 — 관리자 「초대 대기」 편지) / 나 tone 기본 아이콘만 | **가** — 배지 컴포넌트가 이미 받는 값 · 옮기며 모양을 잃지 않음 |

B(열린 슬롯)는 그림으로는 A와 같다(잎이 같은 컴포넌트를 직접 놓은 형태) — 갈리는 것은 API · 검사라 판정 페이지에서 따로 그리지 않고, 후보 고르기는 판정 HTML의 글 항목으로 둔다.

#### 판정 페이지에서 지금 컴포넌트로 그릴 방법

위치: `app/gap/[slug]/g3.tsx`(새) · `slugs.ts`의 `GAP_SLUGS`에 `"g3"` · `gap-demo.tsx`에 `if (slug === "g3") return <G3 q={q} />` · 좁은 너비 바꿈 흉내는 `app/gap/gap.css`(`/* kui-allow overrides: 판정 쪽 후보 흉내 — 판정 뒤 템플릿에 넣으며 제거한다 */`). 검토 모드만(지금 `page.tsx`가 막음).

- **셸**: `NextNavLocation` > `Scope theme="admin" radius="base"` > `AdminFrame brand={{ name: "데모 관리" }} nav={…} user={{ name, description }} crumbs={[{ label: "홈", href }, { label: "항목" }]}`(g2와 달리 `AdminFrame`을 그대로 씀 — 사용자 메뉴는 이 판정과 무관)
- **헤더 그리기**: 잎 억제와 같은 패턴 — 템플릿은 헤더 없이(`ListPage width="full"` / `DetailPage width="full"`, `aside` 없이) 두고 첫 자식으로 `PageHead`(`title` · `description` · `meta` · `badge` · `actions`가 모두 `ReactNode`라 후보 형태를 그대로 놓을 수 있음). 템플릿 헤더와 본문 사이는 둘 다 `--kui-sec`(`templates.css:7` · `:16`)라 같다고 봄(추정 — 측정하지 않음). 본문은 `Split layout="aside" asideWidth={320}` 안 `Panel` 둘(잎 상세와 같은 줄)
- **비교용 「지금」**: `?cand=now` — `ListPage header={…} primaryAction={{ label: "등록", href }}` · `DetailPage header={{ title, badge: { tone, label }, meta }} secondaryActions={[{ label: "비활성화", onPress }]}`(지금 템플릿이 그리는 그대로)

질의(`?k=v` — 모르는 값은 첫 값):

| 질의 | 값 | 그리는 것(컴포넌트 · props) |
| --- | --- | --- |
| `screen` | `list` · `detail` | list: 제목 「항목」 · 설명 한 줄 · 주요 액션 「등록」. detail: 제목 「김담당」 · 배지 · meta · 보조 줄 |
| `cand` | `a` · `now` | a는 아래 질의대로 · now는 지금 템플릿 데이터 |
| `icon` (판정 1) | `start` · `end` · `none` | 「등록」 `ButtonLink href={HERE("?at=new")} startIcon={<Plus aria-hidden />}` / `endIcon={<Plus aria-hidden />}` / 아이콘 없음. detail의 주요 액션 「초대 다시 보내기」에도 `MailPlus`로 같은 위치 |
| `iconOn` (판정 2) | `primary` · `all` | primary: 주요 액션에만 아이콘. all: 보조 `Button variant="outline" startIcon={<Copy aria-hidden />}` 「복제」 · `startIcon={<Printer aria-hidden />}` 등 버튼 그룹 전체에 |
| `menu` (판정 3) | `label` · `dots` | label: `Menu label="상태 변경" placement="bottom end" defaultOpen={q.open === "menu"} trigger={<Button variant="outline" endIcon={<ChevronDown aria-hidden />}>상태 변경</Button>} sections={[{ id: "status", selectionMode: "single", items: STATUSES.map(s => ({ id: s, label: s, isSelected: s === "진행" })) }]}`. dots: 같은 `Menu`에 `trigger={<IconButton label="상태 변경" icon={<Ellipsis />} variant="outline" />}` |
| `danger` (판정 4) | `outline` · `ghost` · `menu` | outline: `Button variant="outline" tone="danger"` 「삭제」. ghost: `Button variant="ghost" tone="danger"`. menu: 「더보기」 `Menu`의 마지막 섹션 `{ id: "danger", items: [{ id: "delete", label: "삭제", tone: "danger" }] }`(섹션 사이 선은 `overlay-base.css:71`) |
| `over` (판정 5) | `all` · `count` · `narrow` | all: `ButtonGroup` 안에 보조 넷(「복제」 · 「인쇄」(`PrintButton`) · 상태 변경 메뉴 · 「삭제」) + 주 하나를 다. count: 보조 둘만 버튼 · 나머지는 「더보기」 `Menu` 항목. narrow: count + `gap.css`의 `@container kui (max-width: 480px)`에서 `.demo-gap-wide-only`(보조 버튼들)를 숨기고 `.demo-gap-narrow-only`(보조 모두를 담은 「더보기」)를 보임 — 주요 액션은 늘 보임 |
| `more` (판정 6) | `text` · `dots` | text: `Menu label="더보기" trigger={<Button variant="outline" endIcon={<ChevronDown aria-hidden />}>더보기</Button>}`. dots: `trigger={<IconButton label="더보기" icon={<Ellipsis />} variant="outline" />}`(`RowMenu`의 `ghost` `xs`가 아니라 헤더 크기 `md`) |
| `meta` (판정 7) | `wrap` · `cut` · `plain` | detail `meta`: wrap은 `<Wrap>{EMAIL} · #A-1001</Wrap>`(공통안 `.kui-page-sub` 끊기와 같은 값의 흉내) · cut은 `<Truncate>`로 한 줄 자름 · plain은 글 그대로(지금 — 넘침을 보임). `long=1`이면 `EMAIL`을 공백 없는 긴 주소(예: 64자)로 |
| `badge` (판정 8) | `icon` · `tone` | `PageHead badge={<StatusBadge tone="info" icon={MailPlus}>초대 대기</StatusBadge>}` / `icon` 없이(tone 기본) |
| `open` | `menu` · `more` | 그림용 — 해당 `Menu`에 `defaultOpen` |

- 그림: 지금 판정 HTML과 같이 라이트 · 다크 × 360 · 800 · 1280. 480 임계값(판정 5 다)은 800 · 1280에서는 버튼 그룹 · 360에서는 「더보기」 하나로 보여야 한다
- 확인할 것: `ButtonGroup` 안에 `Menu`를 둔 패턴은 잎이 이미 쓰는 조합(`item-detail.tsx:235-276`)이라 그대로 됨 · `PrintButton`이 `ButtonGroup` 안에서 테두리 스타일인지는 데모 `/parts/print-button`에서 먼저 볼 것(확인 못 함)

---

## G4 — 페이지 템플릿 · 배치 컴포넌트에 없는 「화면 너비 전체 밴드 · 히어로」 슬롯 (조사 · 2026-12-07)

- 원문(`docs/D10-옮기기-누락-기능.md` 28줄): 「G4 | 페이지 템플릿 · 배치 컴포넌트 | 화면 너비 전체 밴드 · 히어로 자리, 「글 + 화면 끝까지 닿는 그림」 비율 | 웹 억제 3(w-l3) · 임의 너비 4」
- 억제 세는 기준(같은 문서 8줄): 「웹 15 = G1 8 · G4 3(w-l3 전체 너비 밴드 `no-page-skeleton`) · 임의 너비 4(`no-arbitrary-width` — d-l1 배너 2 · w-l3 히어로 2)」
- 읽은 곳: kriedombu-ui `master` ea2d2fb(`components/templates/OverviewPage.tsx` · `DetailPage.tsx` · `SiteFrame.tsx` · `types.ts` · `components/layout/Container.tsx` · `Grid.tsx` · `components/photo/Photo.tsx` · `AspectRatio.tsx` · `components/lint/rules.ts` · `assembly.ts` · `assembly-fields.ts` · `components/styles/layout.css` · `templates.css` · `tokens.css` · `eslint.config.mjs` · `app/gap/[slug]/*` · `app/gap/gap.css` · `docs/권고-기록.md`) · 웹 보일러플레이트 master 3161ad3(읽기만) · 어드민 811c1ef 사본(G4 억제 0 — grep으로 확인)
- 말: 「닫힌 패턴」 · 「열린 슬롯」은 G1 섹션의 뜻 그대로. **번짐(bleed)** = 페이지 너비(Container) 안의 내용이 좌우 여백을 넘어 화면 끝까지 닿는 것(Atlassian `Bleed` · Radix `Inset`의 말). **반쪽 번짐** = 한쪽(끝 쪽)만 화면 끝까지 닿는 것

### 1. 잎이 직접 만든 것

`kui-allow` grep 결과 — 문서의 G4 3 · 임의 너비 4와 같다.

| # | 어디(웹 보일러플레이트) | 억제 | 잎이 그린 것(실제 마크업) | 원한 것 | 왜 패키지로 안 되는가 |
| - | --- | --- | --- | --- | --- |
| 1 | `components/presets/w-l3/home.tsx:39` (W-L3 첫 화면 — 주소 `/presets/w-l3`) | `no-page-skeleton` — `Container` | `section.relative.overflow-hidden.bg-(--band)`(전체 너비) > `Container` > `div.min-h-[24rem] lg:min-h-[26rem] py-12 flex items-center` > 글 영역(h1 줄 나눔 · `p` · 버튼 둘 `ButtonLink primary/outline fullWidth="narrow"`) | 전체 너비 색 밴드 안에서 글은 아래 `OverviewPage` 본문과 같은 왼쪽 선에 맞춤 | `SiteFrame`의 `main`은 너비를 묶지 않아(`templates.css:241-243` — `min-width:0`뿐) 밴드 자체는 억제 없이 그려진다. **글을 페이지 너비에 맞추려면 `Container`가 필요한데** `Container`는 `allowedIn: ["@templates"]`(`assembly-fields.ts:56` · `196`)라 템플릿 밖에서 쓰면 `no-page-skeleton`(`rules.ts:697-737`). 페이지 템플릿은 늘 `Container`로 감싸고(`OverviewPage.tsx:31` · `DetailPage.tsx:43`) 위아래 `--sec`를 넣어(`templates.css:4-10`) 밴드를 템플릿 안에서 화면 끝까지 낼 길이 없다 |
| 2 | `w-l3/home.tsx:43` | `no-arbitrary-width` — `lg:w-[54%]` | 1의 글 영역(`max-w-xl` → lg에서 54% · `pr-10`) | 「글 + 끝까지 닿는 그림」의 글 쪽 몫 | `no-arbitrary-width`(`rules.ts:355-363` · `assembly.ts:280-286`)가 `w-[…]` 하드코딩 값을 막고, 대신 쓸 것(`WIDTH_REPLACES` — `assembly.ts:119-120`)에 비대칭 나눔이 없다. `Split layout="half"`는 50:50 · 부모 760부터(`Grid.tsx:98`)이고 **`Container` 안**이라 그림이 화면 끝에 닿지 못한다 |
| 3 | `w-l3/home.tsx:78` | `no-arbitrary-width` — `w-[42%]` | `div[aria-hidden].absolute.inset-y-0.right-0.hidden.w-[42%].lg:block` > `Photo src={null} ratio="fill" radius="none" placeholder="stripes"` | 그림이 `section`(= 화면) 오른쪽 끝까지 · 밴드 높이 전체 · radius 없음 · 좁은 너비(lg 아래)에서는 숨김 | 그림 쪽 재료(`ratio="fill"` · `radius="none"` — `Photo.tsx:7-9` · `33-36`, D10 ①)는 이미 패키지에 있다. 빠진 것은 **이미지 영역을 화면 끝에 붙이는 배치**뿐 |
| 4 | `w-l3/detail.tsx:41` (W-L3 상세 — 불러오는 중 · 오류) | `no-page-skeleton` — `Container` | `div.bg-(--band)` > `Container` > `div.min-h-[12rem] items-end py-10` > `p`(뒤로 글) → 아래 `DetailPage`(헤더 없음) | 상태가 바뀌어도 밴드 헤더 영역을 그대로 둠(높이 불안정 없음) | 1과 같음 — 밴드 안 페이지 너비 맞춤에 `Container`가 필요 |
| 5 | `w-l3/detail.tsx:62` (W-L3 상세) | `no-page-skeleton` — `Container` | `section.bg-(--band)` > `Container` > `div.min-h-[16rem] lg:min-h-[18rem] py-10 lg:py-12` > 칩 행(`li` 넷 — 아이콘 + 글 · `bg-surface` 필) → `h1`(`--kui-t`) → `p`(헤더 · 부제) → 아래 `DetailPage`(헤더 없음) | **페이지 헤더(`PageHead`)를 전체 너비 색 밴드에 얹음**(잎 주석 「사용자 판정 W-L3 색 밴드 머리」) | 1과 같음. `DetailPage`의 헤더 슬롯(`HeadSlot`)는 `Container` 안이라 밴드를 깔 수 없다 |

같은 패턴 훑기에서 함께 본 것:

- **밴드 색이 앱 변수다**: `--band`는 잎 `app/presets.css`가 프리셋마다 정한 하드코딩 색(w-l3 라이트 `#eef4ff` · 다크 `#19202b` — 859 · 948줄). 패키지 테마 역할에 「밴드」는 없다(역할 목록 `components/lint/kui-names.json` 207줄 — `surface-secondary` · `accent-soft` 등). `bg-(--band)`는 `--kui-` 밖 변수라 지금 `no-raw-colors`가 짚지 않는다(추정 — 규칙 몸을 다 읽지는 않음)
- **글 크기**: 히어로 `h1`이 `--kui-t`(20 · 24 · 28)다. 잎 원본(2.25–3rem)이 t로 줄어든 것 — **G5와 함께 판정**
- **d-l1 임의 너비 2**(`d-l1/home.tsx:74` 사선 상자 88% · `:107` 오버랩 그림 42%)는 `Rail itemSize="full"` 항목 **안**의 모양이라 화면 끝까지 닿는 번짐이 아니다 — **G6과 함께 판정**. G4 후보로는 걷히지 않는다
- **상세 밴드의 칩 행**(`detail.tsx:65-78`)은 직접 그린 필(`rounded-[calc(var(--radius)*2)] bg-surface px-4`)인데 테두리가 없어 `no-hand-surface`에 안 걸린다(규칙 설명 「둥근 radius + 테두리(그림자) + 안쪽 여백」 — `rules.ts:375-381`). `PageHeader`에는 칩 행 슬롯이 없다(`badge` 하나 · `meta` 글 — `types.ts:19-33`). G4 범위 밖이라 적기만 한다
- **높이 값**: 히어로 `min-h-[24rem]`/`26rem` · 상세 `12rem`/`16rem`/`18rem` · `py-10`/`py-12`는 잎이 고른 값이다(`no-arbitrary-width`는 높이를 보지 않아 억제로 안 셈)
- **이 레포 안 선례**: `docs/권고-기록.md` 90줄 「토큰 「첫 화면 칸(hero)」 대비 3쌍 — 이 패키지에 그 칸이 없어 대상 없음」. 예제 페이지(`examples/` 10)에도 첫 화면 · 밴드 템플릿이 없다. 데모 앱에서 전체 너비 밴드 패턴을 쓰는 곳은 없다(`components/` · `app/`에 `bleed` grep 0)
- 어드민: G4 억제 0(811c1ef 사본 `kui-allow` 6줄은 모두 G2 · G3)

### 2. 레퍼런스

#### CSS 번짐 기법 — 이름 붙은 그리드 줄
- Josh W. Comeau 「Full-Bleed Layout Using CSS Grid」 https://www.joshwcomeau.com/css/full-bleed/ — 세 열 `grid-template-columns: 1fr min(42rem, 100%) 1fr` · 자식은 모두 `grid-column: 2` · 번질 것만 `.full-bleed { width: 100%; grid-column: 1 / -1 }`. 좁은 너비 여백은 (가) 가운데 열에서 빼고 `gap` 또는 (나) 래퍼 `padding-inline` + 번질 것에 음수 `margin-inline`(글쓴이는 나를 고름). 아주 넓은 화면에서는 래퍼에 최대 너비를 다시 걸라고 적음
- Ryan Mulligan 「Layout Breakouts with CSS Grid」 https://ryanmulligan.dev/blog/layout-breakouts/ — 이름 줄 `[full-start] … [feature-start] … [popout-start] … [content-start] … [content-end] … [full-end]` · `--gap: clamp(1rem, 6vw, 3rem)` · `.content > * { grid-column: content }` · `.full { grid-column: full }`. **번짐 단계를 닫힌 이름(content · popout · feature · full)으로 고른다**
- Kevin Powell CodePen https://codepen.io/kevinpowell/pen/ByjJLRb — `[full-width-start] minmax(var(--padding), 1fr) [extra-wide-start] … [content-start] …` · **한쪽만 번지는 `.full-width-left-only { grid-column: full-width-start / content-end }`**(반쪽 번짐 선례). 검색 요약 · 펜으로만 확인 — 영상 원문은 확인 못 함
- MDN 「Layout using named grid lines」 https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_grid_layout/Layout_using_named_grid_lines — 이름 붙은 영역이 `*-start` · `*-end` 줄을 스스로 만든다
- 이 패키지에 대어 보면: `SiteFrame`의 `main`은 이미 화면 너비이라 `100vw`(세로 스크롤바 너비만큼 넘침) 없이 그리드 줄만으로 번짐이 된다(추정 — 측정하지 않음)

#### Every Layout
- Cover https://every-layout.dev/layouts/cover/ · Frame https://every-layout.dev/layouts/frame/ — **본문이 유료라 못 읽음**(확인 못 함). 이 패키지가 이미 인용한 것은 Switcher(`Container.tsx:44` — 부모 너비 임계값)
- 같은 패턴의 공개 구현: Bedrock Layout `Cover` https://cdn.jsdelivr.net/npm/@bedrock-layout/cover@4.0.1/README.md — 「cover a predefined height on the screen and vertically center one child」 · `minHeight` 기본 100% · `variant: "default" | "stretch-content"`

#### Radix Themes — Section · Container · Inset
- Section https://www.radix-ui.com/themes/docs/components/section — 「Denotes a section of page content」 · `size` 1–4(기본 3). 값(소스 https://raw.githubusercontent.com/radix-ui/themes/main/packages/radix-ui-themes/src/components/section.css): 위아래 1 = `--space-5`(24) · 2 = `--space-7`(40) · 3 = `--space-9`(64) · 4 = `80px × scaling`. **이 패키지 `--kui-space-1…9`(4–64 — `tokens.css:19-27`)가 Radix 단계와 같아 1–3은 그대로 쓸 수 있다.** Section은 배경 · 너비를 갖지 않음(너비는 Container 담당)
- Container https://www.radix-ui.com/themes/docs/components/container — 「Constrains the maximum width of page content」 · size 1 448 · 2 688 · 3 880 · 4 1136(기본). 이 패키지는 page 1200 · wide 880 · text 688 · form 448(`tokens.css:7-10`) — Radix 4만 다름. 좌우 여백은 Container가 넣지 않음(이 패키지는 `--kui-gut`을 넣음 — `layout.css:10`)
- Inset https://www.radix-ui.com/themes/docs/components/inset — 「Applies a negative margin to allow content to bleed into the surrounding container」 · `side` · `clip`. 카드 끝까지 닿는 그림 예. 이 패키지 `Photo radius="none"`이 이미 이 근거를 적음(`Photo.tsx:9`)

#### Carbon — 2x Grid · Lead space
- 2x Grid 개요 https://carbondesignsystem.com/elements/2x-grid/overview/ — 비율 「1:1, 2:1, 2:3, 3:2, 4:3, 16:9」 · 「When sizing boxes, constrain dimensions to one of the aspect ratios shown below whenever possible」 · 바깥 여백은 단계 안에서 고정(sm 0 · md–xlg 16 · max 24 · max 1584)
- 2x Grid 사용법 https://carbondesignsystem.com/elements/2x-grid/usage/ — 「the container, not the type, hangs 16px into the gutter」 · 「type never hangs into the gutter」 — **그릇 · 그림은 번질 수 있고 글은 늘 그리드 열에 선다.** max(1584) 위에서 editorial · product는 최대 너비를 지킴
- Carbon for IBM.com 제작 안내(검색 요약 — https://github.imc.re/carbon-design-system/carbon-for-ibm-dotcom-website/wiki/Carbon-for-IBM.com-Production-guidelines): 「16:9, 4:3, 3:2, 2:1, 1:1」 · Lead space 「tall-with-image」 스토리가 있음. **Lead space 공식 사용법(글 열 수 · 그림 비율 · 좁은 너비 순서)은 404 · 접근 막힘으로 확인 못 함**

#### Primer Brand — Hero · River · Section
- Hero https://primer.style/brand/components/Hero · React https://primer.style/brand/components/Hero/react — 「spans the full width of the viewport」 · 컴포지션 자식이 정해짐(`Hero.Label` · `.Heading`(기본 `h1` — 「changing the heading level … may impact accessibility」) · `.Description` · `.ButtonGroup`(둘까지 — 첫째 primary · 둘째 secondary) · `.Image`). `align: "start" | "center"`(기본 start — 「an image can sit on the right」) · `Hero.Image position: "block-end" | "inline-end" | "inline-start"`(기본 **block-end** = 글 아래). 설명 글 대비 4.5:1 · 배경 그림 위에는 muted 금지
- River https://primer.style/brand/components/River · React https://primer.style/brand/components/River/react — 글 + 그림 나란히. **`imageTextRatio: "50:50" | "60:40"`(기본 50:50 — 「Use 60:40 only when the visual needs more space or emphasis」)** · `align: "start" | "end" | "center"` · `River.Visual fillMedia`(기본 true) · `rounded`(기본 true) · `padding="none"`이면 radius도 없앰
- Section https://primer.style/brand/components/Section/react — `paddingBlockStart/End: "none" | "condensed" | "normal" | "spacious"` · `backgroundColor: "default" | "subtle" | 값` · `fullWidth` · `rounded`. 「Use different backgrounds and paddings to visually differentiate different sections」 — **전체 너비 밴드 = 닫힌 여백 단계 + 닫힌 바탕 이름**

#### Shopify Polaris — MediaCard
- 소스 https://raw.githubusercontent.com/Shopify/polaris/main/polaris-react/src/components/MediaCard/MediaCard.module.css — 기본(medium) 그림 `flex-basis: 40%` · 글 60% · `size="small"` 그림 33% · 글 67% · `portrait`(세로) · `md-down`에서 세로로 쌓음. 「Use when vertical screen space is not limited or when the video card is the page's primary content」(검색 요약). 카드 안 나눔이라 화면 끝 번짐은 없음

#### Atlassian · GOV.UK · Material 3
- Atlassian `Bleed` https://atlassian.design/components/primitives/bleed/examples — 「A bleed controls negative whitespace in layouts」 · `inline` · `block` · `all`에 **간격 토큰만**(`space.050` …) — 부모 여백만큼 번짐. 화면 끝까지 번지는 패턴이나 첫 화면 컴포넌트는 찾지 못함(grid 문서는 스크립트 페이지라 못 읽음)
- GOV.UK 디자인 시스템 — 컴포넌트 37 https://design-system.service.gov.uk/components/ · 패턴 30 https://design-system.service.gov.uk/patterns/ 에 hero · masthead · 전체 너비 밴드가 **없다**(가장 가까운 것은 「Panel」 확인 상자 · 「Phase banner」)
- Material 3 — carousel 지침 https://m3.material.io/components/carousel/guidelines 은 본문을 못 읽음. 보조 https://developer.android.com/develop/ui/compose/components/carousel : Hero 「Highlights one large image … and provides a peek of what's next」 · Full-screen 「Shows one edge-to-edge large item at a time」 — 슬라이드 컴포넌트의 담당(이 패키지 `Rail`)이라 G4 슬롯과는 다름

#### 접근성 공통(WCAG 2.2)
- 1.4.10 Reflow https://www.w3.org/WAI/WCAG22/Understanding/reflow.html — 320에서 두 방향 스크롤 없이. 「the sections of content stack vertically」(글 · 사진 나란히 → 한 열로 쌓는 예) — 좁은 너비에서 쌓거나 숨겨도 통과
- 1.4.3 대비 4.5:1 — 밴드 바탕 위 글 · 링크(이 레포 선례: `--link`가 `accent-soft` 위 4.39라 헤더 패널 링크를 `tone="inherit"` — `권고-기록.md` 299줄)
- 1.1.1 — 장식 그림은 `alt=""`(잎은 이미지 영역에 `aria-hidden`)
- 랜드마크: 히어로는 `section aria-labelledby=h1` — h1은 페이지에 하나(Primer Hero 기본 h1)

#### 정리 — 레퍼런스끼리 같은 것
1. 번짐은 **닫힌 이름 단계**로 고른다(Mulligan content · popout · feature · full / Atlassian Bleed 간격 토큰 / Primer Section `fullWidth`). 아무 너비 값을 받는 곳은 없다
2. **글은 페이지 열에, 그릇 · 그림만 번진다**(Carbon 「type never hangs」 · Comeau 가운데 열 · Powell left-only)
3. 글 : 그림 비율은 **열거형 두셋**(Primer 50:50 · 60:40 / Polaris 60:40 · 67:33). 비율 토큰도 닫힌 목록(Carbon 1:1 · 2:1 · 2:3 · 3:2 · 4:3 · 16:9)
4. 밴드 = **닫힌 여백 단계 + 닫힌 바탕 이름**(Primer Section · Radix Section size)
5. 첫 화면 컴포넌트는 **컴포지션 슬롯이 정해진 패턴**(Primer Hero — Label · Heading h1 · Description · ButtonGroup 둘 · Image)
6. 좁은 너비 이미지 위치: Primer Hero 기본은 글 아래(block-end) · WCAG Reflow 예도 한 열로 쌓음. **좁은 너비에서 그림을 숨기는 규칙은 레퍼런스에서 찾지 못함**(잎 판정뿐)

### 3. 후보

공통(셋 모두): 밴드 바탕은 테마 역할 이름 열거형(앱 하드코딩 색 `--band`를 제거) · 위아래 여백은 Radix Section 단계(`--kui-space-7` · `--kui-space-9`) · 그림은 `Photo ratio="fill" radius="none"` 그대로 · 나란히 → 쌓기 임계값은 밴드 영역 너비(컨테이너 질의 — 기존 `CollapseBelow` 값).

| | 가. 페이지 템플릿에 닫힌 슬롯(데이터) | 나. 배치 컴포넌트 `Band`(열린) | 다. `Container` 번짐 패턴 |
| --- | --- | --- | --- |
| API | `OverviewPage`에 `hero?: { title: string \| readonly string[]; text?: string; actions?: readonly PageAction[](둘까지 — primary · outline); media?: { src: string \| null; alt: string }; tone?: BandTone }` — `header`와 둘 중 하나(형 테스트 `@ts-expect-error`) · 헤더를 받는 템플릿 넷(List · Detail · Form · Overview)의 `header`에 `band?: BandTone`(헤더 행을 전체 너비 밴드에) | `Band`(`tone` · `space: 7 \| 9` · `children: ReactNode`) — 안에서 스스로 `Container`를 연다 · 덧꼴 `Band.Split`(`ratio` 열거형 · `media` 데이터 — 그림은 끝 쪽으로 반쪽 번짐). 놓이는 곳은 셸 템플릿 `main` 바로 아래(`allowedIn: ["@frame"]` · `mustNotContain: ["@page"]`) | `Container`를 이름 줄 그리드(`full` · `content`)로 바꾸고 페이지 템플릿 `children` 안에서 `<Bleed>`(전체) · `<Bleed side="end">`(반쪽)로 화면 끝까지 |
| 그리기 | 템플릿이 밴드 · 페이지 너비 맞춤 · 글 영역 · 이미지 영역 · 쌓기를 모두 그림. 템플릿 루트가 `Container` 하나에서 [밴드 + `Container`]로 바뀜(밴드는 템플릿 맨 위 — 위 `--sec` 틈 없음) | 앱이 `Band`를 템플릿 앞 · 사이에 둠. 밴드 안 글은 앱이 그림(`PageHead` 등 컴포넌트) | 앱이 템플릿 본문 안에서 아무 자식을 번지게 함. 템플릿 위 `--sec`(`templates.css:9`) 때문에 맨 위 밴드는 헤더와 틈이 생김 → 첫 자식이면 위로도 번지는 규칙이 더 필요 |
| 원칙 1(시스템이 정함) | 맞음 — 잎은 글 · 주소 · 그림 주소 · 열거형만 | 반쯤 — 밴드 · 비율은 시스템, **밴드 안 내용은 앱** | 어긋남 — 번질 위치 · 횟수를 앱이 정함 |
| 원칙 2(레퍼런스) | Primer Hero(슬롯 정해진 컴포지션) · Primer Section 닫힌 단계 · Carbon 「type never hangs」 · D10 ④ 「액션 자리는 자료」 | Primer Section(노드를 받는 밴드) · Mulligan 이름 단계 | Comeau · Mulligan · Powell(번짐 클래스) · Atlassian Bleed · Radix Inset |
| 컴포지션 불안정(아무 데서나 전체 너비 · 임의 너비) | **막음** — 번짐은 템플릿 슬롯 둘에만. `no-page-skeleton` · `no-arbitrary-width`는 지금 그대로 엄격 | 반쯤 — 위치는 `main` 바로 아래로 묶을 수 있으나(매니페스트 `allowedIn`) 몇 번이든 · 안은 아무 내용(직접 만든 서피스 · 임의 너비가 밴드 안으로 다시 들어올 수 있음) | 못 막음 — 모든 페이지 템플릿 안 아무 깊이에서 번짐 |
| 걷히는 웹 억제 | **5** — `no-page-skeleton` 3(home 39 · detail 41 · 62) + 임의 너비 2(home 43 · 78) | `Band.Split`까지 넣으면 **5** · `Band`만이면 3 | `Bleed side="end"` + 나눔 열거형까지면 5 · 번짐만이면 3 |
| 바뀌는 모양 | 밴드 색이 앱 `--band` → 테마 역할 · 높이 · 위아래 여백이 잎 값(`min-h-[24rem]` · `py-12` …) → Radix 단계 · 글 : 그림이 54:42 → 열거형 · 히어로 글 크기는 G5 판정을 따름 | 가와 같음(밴드 안 글은 잎 모양 그대로) | 가와 같음 + 맨 위 틈 |
| 검사 | 형 테스트(`hero` ↔ `header` 둘 중 하나 · 액션 셋 이상) · 렌더 검사가 밴드 안을 앎 · 그림 기준 조각(비율 × 쌓기) | 매니페스트 `allowedIn` · 밴드 안은 지금 린트 그대로 | 번짐 횟수 · 깊이를 측정하는 새 렌더 검사가 필요(근거 없음) |

### 4. 권고

**가(페이지 템플릿에 닫힌 슬롯)** 를 권고한다 — `OverviewPage.hero`(첫 화면) + 헤더를 받는 템플릿의 `header.band`(밴드 헤더).

이유:
1. 원칙 1 — 잎이 고르는 것이 글 · 주소 · 열거형뿐이다. 나 · 다는 억제를 「합법 자리」로 옮길 뿐 밴드 안 모양 · 번질 위치를 앱이 정한다
2. 원칙 2 — 레퍼런스 모두가 번짐을 닫힌 이름 단계로 고르고(정리 1), 글은 페이지 열에 둔다(정리 2). 첫 화면을 컴포넌트로 주는 유일한 곳(Primer Hero)이 슬롯 정해진 컴포지션이다(정리 5)
3. 이 패키지 선례와 같은 패턴 — D10 ④ 「템플릿은 영역 이름을 닫고, 크기는 열거형만」(`types.ts:1-3`) · 「액션 자리는 자료」(`PageAction`) · G1 권고 A(닫힌 패턴). 히어로 액션은 `PageAction`을 그대로 다시 쓴다
4. 에이전트 컴포지션 불안정 — 번짐이 템플릿 슬롯 둘에만 있어 `no-page-skeleton` · `no-arbitrary-width`를 하나도 늦추지 않는다. 나 · 다는 「전체 너비」을 열린 컴포지션으로 내줘 같은 억제가 다른 모양으로 돌아올 길을 남긴다
5. 억제 5를 제거한다(d-l1 2는 G6에서 다룸)
6. 그림 재료(`Photo ratio="fill" radius="none"`)와 여백 단계(`--kui-space-7` · `9` = Radix Section 2 · 3)가 이미 있어 새 값을 지어내지 않는다

구현 때 걸리는 것(판정 뒤):
- 템플릿 루트 형태가 바뀜 — 지금 `Container`가 루트이고 `domProps(rest)`는 안쪽 `div.kui-page`에 붙는다(`OverviewPage.tsx:31-32`). 밴드를 템플릿 맨 위에 두려면 루트를 [밴드 + `Container`] 둘로 — `data-slot` 위치 · 그림 기준 조각이 바뀜
- `hero.title`이 페이지의 h1 — `header`와 함께 받지 않는다(h1 하나)
- 반쪽 번짐은 이름 줄 그리드(`[full-start] minmax(var(--kui-gut),1fr) [content-start] … [media-start] … [content-end] minmax(var(--kui-gut),1fr) [full-end]` — 이미지 영역 `media-start / full-end`)로. `main`이 이미 화면 너비이라 `100vw`를 쓰지 않는다

### 5. 근거 없음 · 확인 못 함

- **근거 없음**: 좁은 너비에서 그림을 **숨기는** 분기 — 레퍼런스(Primer Hero block-end · WCAG Reflow 예)는 쌓는다. 숨김은 잎 W-L3 판정뿐
- **근거 없음**: 히어로 최소 높이를 화면 높이 비율로(잎 원본 주석 「화면 높이의 2/3」 — `w-l3/home.tsx:2`). 공개 구현은 Bedrock Cover 기본 100% · 다른 값은 찾지 못함
- **근거 없음**: 밴드 색 역할 — 레퍼런스는 「subtle」(Primer Section) 같은 이름만 주고 우리 역할(`surface-secondary` · `accent-soft`) 중 어느 것인지는 판정에 맡김
- **확인 못 함**: Every Layout Cover · Frame · Center 본문(유료) · Carbon for IBM.com Lead space 사용법(404 · 막힘) · Material 3 · Atlassian grid 지침 본문(스크립트 페이지) · Kevin Powell 영상 원문(펜 · 검색 요약만)
- **확인 못 함**: Polaris MediaCard `md-down`의 픽셀 값 · Primer River 좁은 너비 쌓는 순서(문서에 없음)
- **확인 못 함**: 억제 수는 파일 grep으로 셈(3 · 4 — 문서와 같음). 잎에서 `kriedombu-ui check` 억제 목록을 돌려 보지 않음
- **추정**: `bg-(--band)`가 `no-raw-colors`에 안 걸리는 것(규칙 몸 일부만 읽음) · 아주 넓은 화면(1920)에서 잎 히어로 글 끝(약 1007)과 그림 시작(약 1114)이 겹치지 않는 것(계산만 — 측정하지 않음)
- 원문 밖이지만 걸린 것: 상세 밴드의 칩 행(직접 만든 필 · `PageHeader`에 슬롯 없음)은 G4 밖 — 어느 누락 기능(G8–G12 컴포넌트 세부?)에 드는지 확인 못 함

### 판정 항목과 그리는 법

#### 판정 항목(모양 — 원칙 3 · 하나씩)

| # | 항목 | 후보 | 권고 |
| - | --- | --- | --- |
| 1 | 슬롯 형태(설계) | 가 템플릿의 닫힌 슬롯 · 나 배치 컴포넌트 `Band` · 다 `Container` 번짐 | 가(4절) — 그림으로는 가 · 나가 같아 보이고 다만 맨 위 틈이 보임 |
| 2 | 글 : 그림 비율(넓은 너비) | 50:50(Primer River · Hero 기본) · **60:40**(Polaris MediaCard 기본 — 잎 54:42(+틈 4)에 가장 가까움) · 40:60(Primer 「visual needs more emphasis」) | 60:40 — 잎이 판정받은 모양과 가장 가깝고 레퍼런스 값 |
| 3 | 좁은 너비 이미지 위치 | 숨김(잎 W-L3 · 근거 없음) · 글 아래 쌓음(Primer Hero block-end · WCAG Reflow 예 — 16:9) · 글 위 쌓음 | 글 아래(16:9). 숨김을 고르면 「장식 그림(`alt=""`)만 숨김」으로 좁힘 |
| 4 | 나란히 시작 너비(밴드 영역 너비) | 760(`Split half` 기존 임계값) · 1024(잎 `lg` · 셸 메뉴 임계값) | 760 — 새 수 없음 · 컨테이너 너비 기준(G1 권고 4와 같은 생각) |
| 5 | 밴드 바탕 역할 | `surface-secondary`(중립 — `FocusPage` 옆 패널 선례 `templates.css:95`) · `accent-soft`(/guide 헤더 패널 선례 · 잎 `--band`가 강조 옅은 색) · 밴드 없음(페이지 바탕) | `accent-soft` — 잎 색과 가장 가깝고 선례 있음. 안의 링크는 `tone="inherit"`(4.39 — 대비 다시 측정) |
| 6 | 히어로 위아래 여백 · 높이 | Radix Section 2(`--kui-space-7` 40) · Radix Section 3(`--kui-space-9` 64) · 화면 높이 2/3(잎 원본 · 근거 없음) | Section 3(64) — 내용 높이 + 64, 최소 높이 없음 |
| 7 | 밴드 헤더(상세 · 목록) 위아래 여백 | 템플릿 값 `--sec`(24 · 32 · 40 — 밴드 밖 본문과 같음) · Radix Section 2(40) | `--sec` — 템플릿 안 간격 하나로 |
| 8 | 아주 넓은 화면(1584 위)의 그림 | 화면 끝까지(잎과 같음 · Comeau 기본) · 밴드 전체를 1584에서 멈춤(Carbon max · Comeau 「add a max-width」) | 화면 끝까지 — G4의 뜻(끝까지 닿는 그림) |
| — | 히어로 글 크기 | G5와 함께 판정 | — |
| — | d-l1 사선 상자 · 오버랩 그림 | G6과 함께 판정 | — |

#### 판정 페이지에서 지금 컴포넌트로 그리는 법

위치: G1 · G14와 같은 판정 페이지(검토 모드만 · `app/gap/` — `eslint.config.mjs:129-136`의 컴포지션 린트 밖이라 `Container`를 그대로 씀).

- `app/gap/[slug]/slugs.ts:2` — `GAP_SLUGS`에 `"g4"` · `app/gap/[slug]/gap-demo.tsx` — `if (slug === "g4") return <G4 q={q} />` · 새 파일 `app/gap/[slug]/g4.tsx`(`"use client"` · 머리 주석에 질의 목록)
- 셸: **진짜 `SiteFrame`**(G1과 달리 셸을 직접 펴지 않음 — `main`이 이미 화면 폭임을 그대로 보임) · `NextNavLocation`으로 래퍼 · `nav`는 `HERE()` 주소 셋 · `footer.lines` 둘
- 그림: 데모 자산이 없다(`public/`은 `.gitkeep`뿐 · `app/icon.svg`만) → `Photo src={null} alt="" ratio="fill" radius="none" placeholder="stripes"`(잎과 같음). `?media=tone`이면 `placeholder="tone" seed="데모"`(색 칸 — 다크 그림 대조용). 좁은 너비 쌓기에서는 `Photo ratio="16:9" radius="none"`
- 질의(G1 `pick` 패턴 — 모르는 값은 첫째):
  - `scene=home|detail` — 첫 화면(히어로 + 아래 `OverviewPage width="page"` 패널 셋) / 상세(밴드 헤더 + 아래 `DetailPage` 패널 둘 · `aside` 패널 하나)
  - `way=slot|band|bleed` — 판정 1. `slot` · `band`는 같은 그림(밴드를 템플릿 앞 형제로) · `bleed`는 밴드를 `OverviewPage` `children` 첫 자식으로 넣고 `.demo-gap-bleed`로 번지게 해 위 `--sec` 틈을 보임
  - `ratio=60|50|40` — 판정 2(글 비율 %)
  - `narrow=below|hide|above` — 판정 3
  - `from=760|1024` — 판정 4
  - `tone=accent|subtle|none` — 판정 5(`accent-soft` · `surface-secondary` · 바탕 없음)
  - `pad=9|7|screen` — 판정 6(64 · 40 · `calc(var(--kui-screen-h) * 2 / 3)` 최소 높이)
  - `headpad=sec|7` — 판정 7(scene=detail)
  - `guide=1` — 페이지 열 왼쪽 선(아래 본문 `Container` 안쪽 선)에 1px 세로 점선 — 히어로 글 시작이 본문과 같은 선인지 보는 표시
  - `state=ready|loading` — scene=detail에서 `DetailPage loading` · 밴드 헤더는 `header.isHidden`이 아닌 `parentLink`만(잎 detail.tsx:40-49 패턴)
- 히어로 조합(`scene=home`): `<section className="demo-gap-hero" data-tone data-ratio data-from data-narrow data-pad aria-label="첫 화면">`(`PageHead`의 `domProps`는 루트에 붙어 h1에 id를 줄 수 없으므로 `aria-labelledby` 대신 이름 — 템플릿에 넣을 때는 h1 id로) > `<div className="demo-gap-hero-text">` > `PageHead title="데모 상점 새 상품" level={1}`(글 크기는 t 그대로 · G5) + `description` + `ButtonGroup`(`ButtonLink` primary 「상품 보기」 · outline 「견적 요청」 — `fullWidth="narrow"`) · 형제 `<div className="demo-gap-hero-media">` > `Photo`
- 밴드 헤더 조합(`scene=detail`): `<section className="demo-gap-band" data-tone data-pad>` > `Container` > `PageHead`(`parentLink={{ href: HERE("?scene=detail"), label: "상품 목록" }}` · `title` · `description` · `meta` · `badge={<StatusBadge …/>}`) → 아래 `DetailPage`(header 없음 · `aside`에 `Panel`)
- `app/gap/gap.css`에 더할 이음(값은 모두 토큰 · 이름 줄 그리드 — 판정 뒤 템플릿 CSS로 옮기며 제거한다):
  - `.demo-gap-band` · `.demo-gap-hero`: `background: var(--accent-soft)` · `[data-tone="subtle"]` → `var(--surface-secondary)` · `[data-tone="none"]` → `transparent` · `padding-block: var(--kui-space-9)` · `[data-pad="7"]` → `var(--kui-space-7)` · `[data-pad="screen"]` → `min-height: calc(var(--kui-screen-h) * 2 / 3)` · `.demo-gap-band[data-pad="sec"]` → `var(--kui-sec)`
  - `.demo-gap-hero`: `container: demo-gap-hero / inline-size` · `display: grid` · `--c: min(var(--kui-page-max), 100%) - 2 * var(--kui-gut)`(페이지 열 너비) · `grid-template-columns: [full-start] minmax(var(--kui-gut), 1fr) [content-start] minmax(0, calc((var(--c)) * var(--t))) [media-start] minmax(0, calc((var(--c)) * (1 - var(--t)))) [content-end] minmax(var(--kui-gut), 1fr) [full-end]` · `--t: 0.6`(`[data-ratio="50"]` 0.5 · `[data-ratio="40"]` 0.4). 글 영역 `grid-column: content-start / media-start` · `padding-inline-end: var(--kui-gut)` · 이미지 영역 `grid-column: media-start / full-end` · `margin-block: calc(var(--kui-space-9) * -1)`(밴드 위아래 끝까지 — `check:overrides` · `check:outer-margin`이 이 판정 CSS를 보면 `kui-allow` 이유 줄)
  - 쌓기: `@container demo-gap-hero (width < 760px)`(`[data-from="1024"]`이면 1024 — 컨테이너 질의는 data 값으로 못 갈라 두 규칙 · `:where([data-from="760"])` 그룹) → `grid-template-columns: [full-start] var(--kui-gut) [content-start] 1fr [content-end] var(--kui-gut) [full-end]` · 이미지 영역 `grid-column: full-start / full-end` · `narrow=hide` → `display: none` · `above` → `order: -1` · 그림 비율은 `Photo ratio`를 좁은 너비 버전(16:9)으로 바꿀 수 없어 이미지 영역에 `aspect-ratio: 16 / 9`를 주고 `Photo ratio="fill"` 그대로
  - `.demo-gap-bleed`(way=bleed): `margin-inline: calc(50% - 50cqi)`는 `Container`가 `container: kui`를 열어 `cqi`가 페이지 너비가 됨 → 판정 페이지에서는 `margin-inline: calc((100% - 100vw) / 2)`로 흉내(세로 스크롤바 너비만큼 넘칠 수 있음 — 판정 그림에서 가로 넘침이 보이면 그것도 다의 흠으로 적음)
  - `.demo-gap-guide`(guide=1): 아래 `OverviewPage`의 `Container` 안쪽 왼쪽 선과 같은 `left` — `position: absolute; inset-block: 0; inset-inline-start: max(var(--kui-gut), (100% - var(--kui-page-max)) / 2 + var(--kui-gut)); border-inline-start: 1px dashed var(--muted)` · 밴드 · 본문을 감싼 `div`에 `position: relative`
- 찍을 그림(묶음 1과 같은 구성): 라이트 · 다크 × 360 · 800 · 1280. 항목마다 기본(`scene=home&ratio=60&narrow=below&from=760&tone=accent&pad=9`)에서 그 질의 하나만 바꾼 화면 — 판정 2 셋 · 3 셋(360) · 4 둘(800) · 5 셋 · 6 셋 · 7 둘(detail) · 8은 1920 한 장 더(아주 넓은 화면 — 묶음 1에 없는 너비) · 판정 1은 `way=bleed` 한 화면
- 이 판정 페이지는 그림을 찍지 않았다 — 위 모양은 모두 **추정**(브라우저로 측정하지 않음)

---

## G5 — 글 크기 토큰에 `--kui-t`보다 큰 디스플레이 스케일이 없음 (조사 · 2026-12-07)

- 원문(`docs/D10-옮기기-누락-기능.md` 29줄): 「G5 | 글 크기 토큰 | `--kui-t`보다 큰 디스플레이 스케일 | 웹 히어로 2.25–3rem 글이 t로 줄어듦」
- 읽은 곳: kriedombu-ui `master` ea2d2fb(`components/tokens/source.mjs` · `components/tokens/tokens.json` · `components/styles/tokens.css` 50-160 · `text.css` · `card.css` · `notice.css` 464 · `photo.css` 133-166 · `components/text/PageHead.tsx` · `components/lint/assembly.ts` 287-296 · `components/lint/rules.ts` 176-190 · 364-373 · `docs/decisions.md` 86 · 87 · 131 · `docs/S0-기준.md` · `docs/규칙.md` 578 · 590 · 863 · `docs/권고-기록.md` 297 · 418 · `app/gap/**`) · 웹 보일러플레이트 `master` 3161ad3(읽기만 — 옮기기 커밋 98f27d2 · 그 앞 135f760 · `docs/decisions.md` 14)
- 이웃 누락 기능: 히어로 밴드 슬롯(G4) · 배너 eyebrow(G6)과 겹치는 곳은 「G4/G6과 함께 판정」으로만 적는다
- 이 글의 값은 코드 · 공식 문서를 읽고 계산한 것이다. 브라우저로 측정하지 않았다 — 계산한 값은 「계산」, 측정하지 않은 판단은 「추정」으로 적는다

### 1. 잎이 직접 만든 것 · 잃은 것

#### 1-1. 패키지의 지금 타이포그래피 스케일(모두 밀도별 · px)

원본 `components/tokens/source.mjs` 16-23(DTCG `dimension` px — `tokens.json` `density.<밀도>.t`):

| 토큰 | 촘촘(기본) | 보통 | 넉넉 | Radix 단계(값이 같은 것) | 굵기를 쓰는 곳 |
| --- | --- | --- | --- | --- | --- |
| `--kui-t` / `-lh` | 20 / 28 | 24 / 30 | 28 / 36 | 5 · 6 · 7 | 페이지 제목 `.kui-page-title`(text.css 61 · `--kui-weight-title` 700) · `Prose h2`(401) · 큰 값(`Price lg` 166 · `StatTiles` card.css 568) |
| `--kui-s` / `-lh` | 16 / 24 | 18 / 26 | 20 / 28 | 3 · 4 · 5 | 섹션 제목 `.kui-section-title`(text.css 121 · 600) · `Banner` 제목(card.css 175) |
| `--kui-b` / `-lh` | 14 / 20 | 16 / 24 | 16 / 24 | 2 · 3 · 3 | 본문 |
| `--kui-x` / `-lh` | 12 / 16 | 14 / 20 | 14 / 20 | 1 · 2 · 2 | 보조 |

- 굵기는 밀도와 상관없는 셋: `--kui-weight-title` 700 · `-strong` 600 · `-control` 500(tokens.css 15-17). **자간 토큰은 없다** — `letter-spacing`은 패키지에 두 곳뿐(`notice.css` 467 오류 페이지 숫자 −0.02em · `input.css` 1169 0)
- **반응형 글 크기는 없다** — `font-size`에 `clamp()` · `vw` · 미디어 · 컨테이너 질의를 쓴 곳 0(git grep). 너비에 따라 바뀌는 것은 밀도(앱이 고름)뿐. 예외 둘: `photo.css` 157 · 166 플레이스홀더 글 `10cqw` · `7cqw`(컨테이너 너비 비례 — G6과 함께 판정) · `notice.css` 464 오류 페이지 숫자 `calc(var(--kui-t) * 4)`(80/96/112 · 줄 1)
- 제목 컴포넌트: `PageHead`는 `level`(h1–h6)만 받고 「크기는 그대로」(`PageHead.tsx` 16-17) — 늘 `--kui-t`. `SectionHead`는 늘 `--kui-s`. 크기를 고르는 `Heading` · `Text` 컴포넌트는 아직 없다(D14에서 다룸 — 아래 결정 125)
- 린트 `no-raw-font-size`(`components/lint/rules.ts` 364-373 · 판정 `assembly.ts` 288-296): `text-xs` … `text-9xl` · `text-[13px]` · `text-[1.1rem]` · `text-(length:--앱변수)`를 막고 `text-(length:--kui-*)`는 통과시킨다(권고-기록 418 「D10 ② 글 크기 규칙」)

정해진 근거(결정 기록 인용):

- `docs/decisions.md` 87 — 「S0 주 레퍼런스 Radix Themes 3.2.1 · Carbon은 후보에서 뺌(쓰는 규칙은 남김)」(사용자 「근데 carbon은 진짜 못생겼다 빼자.」 · 「radix 좋다」)
- `docs/decisions.md` 86 — 「S0 토큰 미리보기 승인 — 추정 짝 1-6은 지금 값 그대로」 · `docs/S0-기준.md` 4절 「크기 단계는 Radix 그대로, 역할 28개 × 밀도 3. 짝을 정한 것은 「추정」으로 적음」
- `docs/decisions.md` 131(= 결정 125 · `docs/규칙.md` 863) — 「D10 ②에 날 글자 크기 class 금지(→ `Text`) … D14에 타이포그래피 토큰(글꼴 · 크기 · 줄 높이 · 밀도별)을 `tokens.json`에 … `Text` · `Heading` 컴포넌트(크기는 단계 이름만 — Radix Themes · 모양은 원칙 3대로 하나씩)」
- `docs/권고-기록.md` 297(D4 소개 페이지 시안) — 「큰 제목은 넉넉 밀도의 t 28 — 더 큰 제목 토큰은 없음」: 이 누락 기능이 이 레포 안에서도 이미 한 번 걸렸다

#### 1-2. 잎이 잃은 것(웹 보일러플레이트 · 커밋 98f27d2 「날 글 크기 → 밀도 토큰」)

잎 결정(`docs/decisions.md` 14): 「`text-xl` 이상 · 1.35rem 이상 → `--kui-t`. 반응형 크기 덧(`md:text-4xl` 등)은 제거 — 밀도 토큰 넷 위의 디스플레이 스케일이 패키지에 없다(누락 기능 목록)」. 잎 앱 밀도는 `data-density="compact"`(`app/layout.tsx` 75) → 지금 값은 모두 **20 / 28**이다. 값은 Tailwind 4.3.3 theme(`4xl` 2.25rem · `5xl` 3rem · `tracking-tight` −0.025em · `leading-tight` 1.25 · `leading-snug` 1.375).

| # | 위치(옮기기 전 135f760 → 지금 master) | 전: 크기(좁음 → 넓음) · 줄 · 굵기 · 자간 | 지금 | 줄어든 비율(넓은 너비) |
| - | --- | --- | --- | --- |
| 1 | W-L3 첫 화면 히어로 h1 `w-l3/home.tsx:47` → `:48` | 36 → 48(`lg` 뷰포트 1024) · 1.18 · 700 · −0.025em | 20 · 1.18 · 700 · −0.025em | 48 → 20(42%) |
| 2 | W-L3 상세 밴드 h1 `w-l3/detail.tsx:83` → `:82` | 36 → 48(`lg:text-5xl`) · 1.15 · 700 · −0.025em | 20 · 1.15 | 42% |
| 3 | W-L3 목록 페이지 h1(가운데) `w-l3/list.tsx:62` → `:50` | 36 → 48 · 1.25 · 700 · −0.025em | 20 · 1.25 | 42% |
| 4 | W-L3 큰 섹션 제목 h2 `w-l3/home.tsx:105` → `:107` · `w-l3/detail.tsx:186` → `:197` | 28 → 36 · 1.25 · 700 · −0.025em | 20 · 1.25 | 56% |
| 5 | W-L3 섹션 제목 h2 `w-l3/home.tsx:145` → `:149` | 28 · 1.25 · 700 · −0.025em | 20 | 71% |
| 6 | D-L1 상세 h1 `d-l1/detail.tsx:45`(그대로 45) · 목록 · 내 페이지 h1 `d-l1/list.tsx:27` · `d-l1/me.tsx` | 28 → 32(`md`) · 1.375 · **500** · −0.025em / 32 · 1.25 · 500 | 20 | 63% |
| 7 | D-L3 상세 h1 `d-l3/detail.tsx:44` → `:41` | 25.6 → 30.4(`md`) · 1.375 · 700 | 20 | 66% |
| 8 | D-L1 배너 제목 `d-l1/home.tsx:82` → `:80` | 23.2 → 27.2 · 1.375 · 500 | 20 | **G6과 함께 판정** |
| 9 | 히어로 보조 글 `w-l3/home.tsx:56` → `:57` | `text-lg` 18 · 1.625 | `--kui-s` 16 · 1.625 | 89% |

- 사라진 것은 크기만이 아니다: ① **너비에 따른 두 단계**(36 → 48 · 28 → 36 — 모두 뷰포트 임계값 `lg` 1024 · `md` 768) ② 히어로 · 페이지 제목 · 큰 섹션 제목이 **서로 다른 크기**였던 위계 — 지금은 h1 · h2가 모두 20이라 히어로 제목 = 페이지 제목 = 섹션 제목이다(1 · 3 · 4 · 5) ③ 자간 −0.025em과 줄 1.15–1.25는 잎이 class로 남겨 두었다(20px 글에 1.15 줄 = 23px — 패키지 `-lh` 28보다 촘촘). 남은 `leading-[1.18]` · `tracking-tight`는 린트가 보지 않는 하드코딩 값이다(곁 2)
- 히어로 글 영역은 G4 억제 그대로(`w-l3/home.tsx` 39-44 — 「전체 너비 색 밴드 첫 화면」 · 「히어로 글 칸 54%」) — **G4와 함께 판정**
- 굵기 500(D-L1)은 프리셋이 고른 것이다. 원칙 1 「화면이 고르는 것은 색 값 · 밀도 하나 · 배치 셋뿐」에 따르면 굵기는 시스템 담당(판정 항목 5)

곁에서 본 것(같은 패턴 훑기):

1. **린트 구멍 — 함수 형식 글 크기**: `rawFontSizeOf`의 정규식을 node로 따로 돌려 보니 `text-[clamp(2rem,5vw,3rem)]` · `text-[calc(var(--kui-t)*2)]` · `text-[length:calc(…)]`가 **걸리지 않는다**(숫자 + 단위만 봄). ESLint 규칙 자체는 돌려 보지 않았다(추정). 디스플레이 스케일이 없으면 잎이 다음에 고를 길이 이것이다
2. **린트 구멍 — 네이티브 요소 style · 줄 · 자간**: `no-raw-font-size`는 class만 본다(`tokenRule`에 style 검사 인자 없음 — 색은 `inlineColors`가 있음). `style={{ fontSize: "3rem" }}` · `leading-[1.18]` · `tracking-tight`는 막지 않는다(추정 — 규칙 코드 읽음)
3. **`text-(length:--kui-*)`는 무엇이든 통과시킨다** — 디스플레이 스케일 토큰이 생기면 아무 글에나 쓸 수 있다. 닫힌 패턴으로 두려면 린트가 새 토큰 이름을 따로 막아야 한다(4절)

### 2. 레퍼런스

#### Radix Themes(값 — 주 레퍼런스)
- 출처: https://www.radix-ui.com/themes/docs/theme/typography · 토큰 CSS https://unpkg.com/@radix-ui/themes/tokens/base.css(버전 번호는 페이지에 없음 — 이 레포 기준은 3.2.1) · `Heading` https://www.radix-ui.com/themes/docs/components/heading · 임계값 https://www.radix-ui.com/themes/docs/theme/breakpoints
- 단계 9개 — 「Every step has a corresponding font size, line height and letter spacing value」:

| 단계 | 크기 | 줄(본문) | 줄(제목 `--heading-line-height-n`) | 자간 |
| --- | --- | --- | --- | --- |
| 5 | 20 | 28 | 26 | −0.005em |
| 6 | 24 | 30 | 30 | −0.00625em |
| 7 | 28 | 36 | 36 | −0.0075em |
| **8** | **35** | **40** | **40** | **−0.01em** |
| **9** | **60** | **60** | **60** | **−0.025em** |

- 굵기 light 300 · regular 400 · medium 500 · bold 700. 모든 값에 `* var(--scaling)`(90–110%) — **글 크기에 미디어 질의 없음**(토큰 CSS)
- `Heading` `size`는 `Responsive<"1"…"9">` · 기본 `"6"` — 반응형은 **임계값마다 단계를 바꾸는 패턴**(`size={{ initial: "3", md: "5", xl: "7" }}` — 유동이 아님). 임계값은 뷰포트 initial 0 · xs 520 · sm 768 · md 1024 · lg 1280 · xl 1640
- 지금 `--kui-t`가 밀도에 따라 5 · 6 · 7을 쓰므로 **위에 남은 Radix 단계는 8(35)과 9(60) 둘뿐**이다. 잎의 48 · 36에 해당하는 Radix 값은 없다

#### Carbon(쓰는 규칙 — 값은 결정 87로 후보에서 뺌)
- 출처: https://carbondesignsystem.com/elements/typography/type-sets/ · 코드 `@carbon/type` `packages/type/src/styles.ts` · `fluid.ts` · `scale.ts`(GitHub carbon-design-system/carbon main — gh로 읽음) · 임계값 `@carbon/layout` sm 20rem(320) · md 42rem(672) · lg 66rem(1056) · xlg 82rem(1312) · max 99rem(1584)
- 「The productive type set uses a base type size of 14px, while the expressive type set uses a base type size of 16px.」 생산(앱)용 제목은 고정, 표현(웹)용은 유동 — 「Web pages need to be able to flex and work at different breakpoints.」
- 표시 글: 「**Do not use these styles inside a container.**」 — 카드 · 패널 안에 쓰지 않는 닫힌 쓰임
- 유동 계산(`fluid.ts`): 임계값 사이를 `calc(작은값 + 차 * ((100vw - 임계값) / 폭차))`로 잇는다 — **rem + vw** 형식. 문서: 「can extrapolate/stretch in between sizes」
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
- `heading-3xl` 36 / 48 · 700 · −0.54px · `heading-2xl` 30 / 40 · 700 · −0.3px · `heading-xl` 24 / 32 · 700 · −0.2px. 단계는 고정(text.ts에 임계값 없음)

#### GitHub Primer
- 출처: GitHub primer/primitives `src/tokens/functional/typography/typography.json5` · `src/tokens/base/typography/typography.json5`(DTCG 형식)
- `text.display` 40px(2.5rem) · 줄 1.375(55) · 500 — 설명 「Hero-style text for brand to product transition pages. **Utilize Title (large) styles on narrow viewports.**」 · 규칙 「Use sparingly for hero sections. Switch to title.large on narrow viewports.」
- `text.title.large` 32px · 1.5(48) · 600 — 「Page headings for user-created objects … Switch to title.medium on narrow viewports.」 · `title.medium` 20 · 1.625 · 600 — 「Default page title」
- 곧 **표시 글은 히어로에만 · 좁은 너비에서는 한 단계 내림**(유동 아님)

#### Atlassian
- 출처: https://atlassian.design/foundations/typography/
- `font.heading.xxlarge` 32 / 36 · `xlarge` 28 / 32 · `large` 24 / 28(모두 Bold). 「XXL and XL are suitable for brand and marketing content.」 임계값 · 유동 없음

#### Material 3(보조 출처 — m3.material.io 본문은 스크립트 페이지)
- 출처: GitHub material-components/material-web `tokens/versions/v0_192/_md-sys-typescale.scss` · material-components-android `docs/theming/Typography.md`
- display large 57 / 64 · −0.25px(−0.015625rem) · display medium 45 / 52 · 0 · display small 36 / 44 · 0 — 모두 400(강조판 500). headline large 32 / 40. 고정 값

#### 접근성 · 토큰 형식
- WCAG 2.2 **1.4.4 Resize Text** 본문: 「Except for captions and images of text, text can be resized without assistive technology up to 200 percent without loss of content or functionality.」 이해 문서 주: 「this criterion applies to each variation of the page that is automatically presented for various screen sizes」 · 「should still be possible to get 200% text enlargement in some way compared to the default 100% zoom」 — https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html
- 실패 기법 **F94** 「Failure of Success Criterion 1.4.4 due to incorrect use of viewport units to resize text」 — 「viewport units applied to text (generally via `font-size` in CSS) prevent most available methods」 · 테스트: 브라우저 확대 · 글자 크기 기능으로 200%까지 커지는지 — https://www.w3.org/WAI/WCAG22/Techniques/failures/F94 (`calc` · `clamp` 섞음은 이 페이지에 없음)
- MDN `clamp()`: 「When `clamp()` is used for controlling text size, make sure that the maximum allowed value is a relative length unit that is no less than twice the minimum allowed value … This helps to ensure that text size can scale to at least 200% if the page is zoomed.」 — https://developer.mozilla.org/en-US/docs/Web/CSS/clamp (인용 그대로 — 계산으로 읽으면 「최대 ≤ 최소 × 2」여야 확대로 200%에 닿는다. 문장 방향은 원문을 다시 볼 것 — 확인 못 함)
- 업계 사례 Adrian Roselli 「Responsive Type and Zoom」(2019-12-06 · 2025-10-20 고침) https://adrianroselli.com/2019/12/responsive-type-and-zoom.html — 확대하면 뷰포트(CSS px)가 줄어 vw 몫이 따라 줄고, clamp 예시는 1024 너비 64px가 200% 확대에서 68px(약 6%)에 그침. 「Your text should never get smaller when the user zooms」 · 「be sure that the page text can be zoomed at least 200%」. 당시 파이어폭스 확대 상한 300%
- **1.4.10 Reflow**(320 CSS px에서 두 방향 스크롤 없음) — 큰 고정 글 + `word-break: keep-all`(이 패키지 제목 스타일)은 좁은 영역에서 긴 낱말이 넘칠 수 있다. 패키지 제목은 `overflow-wrap: anywhere`를 함께 쓴다(text.css 63-64). **1.4.12 Text Spacing**(줄 1.5배 · 자간 0.12em · 낱말 0.16em로 바꿔도 잃지 않음) — 표시 글의 촘촘한 줄(1.0–1.2)은 높이를 고정한 상자에 넣지 않으면 걸리지 않는다(추정)
- DTCG 2025.10(https://www.designtokens.org/tr/2025.10/format/): `dimension` 단위는 「`"px"`, `"rem"`」뿐 — **vw · clamp를 값으로 적을 수 없다**. `typography` 합성형은 `fontFamily` · `fontSize`(dimension) · `fontWeight` · `letterSpacing`(dimension) · `lineHeight`(number — 「SHOULD be interpreted as a multiplier of the `fontSize`」). Resolver(https://www.designtokens.org/tr/2025.10/resolver/)는 modifier의 context(예: `size` — small · medium · large가 mobile · tablet · desktop 파일)로 **임계값별 값 세트**을 고를 수 있으나 임계값 너비 · 유동은 다루지 않는다

#### 정리 — 레퍼런스끼리 같은 것
1. **디스플레이 스케일은 1–3개로 적다**(Radix 8 · 9 / Polaris 3xl / Primer display / Atlassian xxl / M3 display 셋 / Carbon display 넷)
2. **쓰는 위치가 닫혀 있다** — Carbon 「inside a container 금지」 · Primer 「hero sections」 · Atlassian 「brand and marketing」
3. **좁은 너비에서 바꾼다면 임계값마다 단계를 내린다**(Radix 반응형 size · Primer 「Switch to … on narrow viewports」). **유동(vw)은 Carbon expressive 하나뿐**이고 그 Carbon은 값 레퍼런스에서 빠졌다
4. 앱용 고정 단계(Polaris · Atlassian · M3)는 임계값이 없다
5. 넓은 너비 히어로 크기는 40–60 사이(Primer 40 · Carbon lg–xlg 54–60 · M3 large 57 · Radix 9 60), 좁은 너비는 32–42

### 3. 후보

공통(셋 모두): ① 디스플레이 스케일은 **밀도와 상관없다**(앱 밀도가 촘촘이어도 히어로는 같은 크기 — Carbon expressive · Primer · Polaris 모두 밀도 축 없음. 근거 없음으로 판정 항목 6) ② 굵기는 `--kui-weight-title` 700 ③ 이름은 결정 125대로 「단계 이름」(Radix 단계 번호를 따름 — 이름 형식은 구현 때) ④ 임계값은 패키지 컨테이너 질의 `@container kui`(뷰포트가 아님 — G1 권고 「임계값은 컨테이너 너비 하나」와 같음 · `.kui-container`가 `kui` 컨테이너 — layout.css 3)

| | 가. Radix 단계 그대로 위로 둘(고정 · 컨테이너 임계값에서 한 단계 내림) | 나. Carbon expressive 유동(rem + vw · 임계값 사이 잇기) | 다. clamp(rem + vw) 유동 — 잎 값을 양 끝으로 |
| --- | --- | --- | --- |
| 단계 수 | 둘(Radix 8 · 9) + 지금 t | 둘(`fluid-display-02` · `fluid-heading-06`) | 둘(히어로 · 큰 섹션) |
| 히어로 제목 | 컨테이너 < 1024: **35 / 40** · −0.01em → 컨테이너 ≥ 1024: **60 / 60** · −0.025em | 42 → 42(672) → 54(1056) → 60(1312) → 76(1584) · 줄 1.19 → 1.16 → 1.13 · 600 · 자간 0 | `clamp(2.25rem, 1.5882rem + 2.2059vw, 3rem)` = 36(≤ 480) → 48(≥ 1024) · 줄 1.18(잎) · 700 · −0.025em(잎) |
| 큰 섹션 제목 · 페이지 제목 | 컨테이너 < 1024: 28 / 36(Radix 7) → ≥ 1024: 35 / 40(Radix 8) | 32 → 36 → 42 → 48 → 60 · 줄 1.25 → 1.17 · 600 | `clamp(1.75rem, 1.3088rem + 1.4706vw, 2.25rem)` = 28 → 36 · 줄 1.25 |
| 360 · 800 · 1280에서(계산) | 히어로 35 · 35 · 60 / 섹션 28 · 28 · 35 | 히어로 42.0 · 46.0 · 59.3(줄 50 · 55 · 71) / 섹션 32.5 · 38.0 · 47.3 | 히어로 36 · 43.1 · 48 / 섹션 28 · 32.7 · 36 |
| 넓음 ÷ 좁음 | 히어로 1.71 · 섹션 1.25 | 히어로 1.41(1280까지) · 1.81(1584) / 섹션 1.46 | 히어로 1.33 · 섹션 1.29 |
| 1280 페이지를 200% 확대(뷰포트 640) — 히어로가 처음 크기의 몇 %(계산 · 추정) | 640 컨테이너 → 35 → 70 기기 px = **117%**. 200%(120)는 확대 343%에서 | 640 vw → 42 → 84 = 142%. 300%에서 213% | 640 vw → 39.5 → 79 = 165%. 300%에서 225% |
| 원칙 2(값은 Radix) | **맞음** — Radix 8 · 9 · 7 값 · 자간 · 줄 그대로 | **어긋남** — Carbon 값(결정 87로 뺌). 쓰는 규칙은 남은 Carbon | **근거 약함** — 양 끝은 잎이 쓴 Tailwind `4xl` · `5xl`(HeroUI가 쓰는 스케일 — `check:token-values`의 「HeroUI 조각」 종류가 Tailwind 값을 계산하긴 함) · 기울기는 지어낸 값(근거 없음) |
| DTCG | `dimension` px 그대로 · 임계값별 값은 Resolver `size` modifier 형식으로 적을 수 있음 | vw를 적을 수 없음 — `$extensions` 필요 | vw · clamp를 적을 수 없음 — `$extensions` 필요 |
| 안드로이드 · iOS 변환(결정 125 D14) | 값 둘이 그대로 감 | 유동은 옮길 수 없음(앱은 크기 등급으로 다시 정해야) | 같음 |
| 검사 | 스크린샷 비교 기준이 너비 2개에서 값이 정해짐 · 컨테이너 임계값 하나 | 너비마다 크기가 달라 그림 기준이 너비에 민감(800 · 1280 모두 임계값 사이 값) | 같음 |
| 바뀌는 모양(잎 전 대비) | 좁음 36 → 35 · 넓은 히어로 48 → **60**(25% 큼) · 큰 섹션 36 → 35 · 줄 1.18 → 1.0(넓음) | 좁은 히어로 36 → 42 · 넓음 48 → 59 · 굵기 700 → 600 | 잎 전과 거의 같음(끝값 그대로 · 800은 잎 36 → 43) |

쓰는 범위(셋 모두에 걸림 — 판정 항목 1):

- (ㄱ) **닫힌 패턴** — 디스플레이 스케일은 컴포넌트 안에서만 쓴다: G4 히어로 슬롯의 제목 · G6 배너 eyebrow · `PageHead`에 `size?: "page" | "display"` 열거형(목록 페이지 가운데 h1 — 1-2 표 3). 린트 `no-raw-font-size`가 앱 class의 디스플레이 스케일 이름(`text-(length:--kui-<표시>)`)을 막는다(Carbon 「inside a container 금지」 · Primer 「hero sections」)
- (ㄴ) 열린 토큰 — `--kui-t`처럼 아무 글에나(지금 린트가 `--kui-*`를 모두 통과시키므로 아무것도 안 하면 이 패턴이 됨)
- (ㄷ) D14 `Heading size`에 단계로 — 아무 제목이나 고름(Radix `Heading size="9"` 패턴)

### 4. 권고

**가(Radix 8 · 9 고정 · `kui` 컨테이너 1024에서 한 단계 내림) + 쓰는 범위 (ㄱ) 닫힌 패턴**을 권고한다.

이유:
1. 원칙 2 — 값이 Radix 단계 그대로다(크기 · 줄 · 자간이 한 짝 — 「Every step has a corresponding font size, line height and letter spacing value」). 지금 `--kui-t`가 이미 Radix 5–7이라 그 위 8 · 9를 잇는 것은 새 스케일이 아니다. 나는 결정 87이 뺀 Carbon 값이고, 다는 양 끝이 잎(Tailwind) 값 · 기울기가 지어낸 값이다
2. 반응형 패턴도 레퍼런스대로다 — Radix `Heading`의 반응형 size는 임계값마다 단계를 바꾸고, Primer는 「Switch to title.large on narrow viewports」라 적는다. 유동(vw)은 Carbon 하나뿐이다
3. DTCG 2025.10 `dimension`이 px · rem만 받는다 — 가만 토큰 파일에 그대로 적히고 결정 125의 안드로이드 · iOS 변환으로 간다
4. F94 · Roselli가 짚은 vw 위험이 없다. 다만 임계값 내림도 확대 때 작은 단계로 바뀌므로 넓음 ÷ 좁음 비가 크면 확대 200%가 늦게 온다(가 1.71 — 343% 확대에서 200%). **이 위험은 판정 페이지에서 확대 그림으로 보이고(판정 항목 3), 구현 때 브라우저 검사(1280 → 확대 200% · 300% · 400%에서 계산된 글 크기 × 배율 ≥ 처음 × 2인 확대가 있는지)로 막는다**
5. 닫힌 패턴은 G1 · G2 권고(데이터로 받고 그리기는 템플릿이)와 같은 패턴이고, 레퍼런스 셋(Carbon · Primer · Atlassian)이 표시 글의 위치를 좁힌다. 열린 토큰(ㄴ)은 1-2의 「히어로 = 페이지 제목 = 섹션 제목」 위계 붕괴를 앱마다 다르게 되풀이하게 한다
6. 함께 고칠 린트 구멍(곁 1 · 2 — 원인 패턴 「숫자+단위가 아닌 글 크기 값」): `text-[clamp(…)]` · `text-[calc(…)]` · 네이티브 요소 `style.fontSize`. 디스플레이 스케일이 생기면 잎이 쓸 우회로가 바로 이것이라 같은 버전에서 막는다(위반 주입 → 실패 → 원복 → 통과)

가 안에서 사람이 판정할 것은 아래 「판정 항목」이다. 특히 넓은 너비 히어로가 잎 전 48보다 커지는 것(60)과 Radix 9의 줄 1.0이 한글 두 줄 제목에 맞는지는 그림으로 본다.

### 5. 근거 없음 · 확인 못 함

- **근거 없음**: 디스플레이 스케일이 밀도와 상관없어야 하는지(레퍼런스는 밀도 축 자체가 없음 — Radix `--scaling`은 모든 단계에 곱함) · 한글 표시 글 줄 높이(Radix 9 = 1.0 · 잎 1.15–1.18 — 한글용 값을 둔 레퍼런스 없음. M3 57/64 = 1.12 · Carbon 1.13–1.19는 라틴 기준) · 다의 기울기(480 → 1024)
- **근거 없음**: Radix에 잎의 48 · 36에 해당하는 단계가 없다(35 · 60뿐). 48을 지키려면 Radix 밖 값(근거 없음)이 된다
- **확인 못 함**: MDN clamp 접근성 주의 문장의 방향(「no less than twice」 — 원문 재확인 필요) · 브라우저별 확대 상한(크롬 500%는 알려짐 · 파이어폭스 · 사파리 상한은 이번에 확인 못 함 — 사파리가 300%면 가의 343%에 닿지 못함) · 패키지 글 크기가 px라 브라우저 기본 글자 크기 설정을 따르지 않는 것(Roselli 2020-05-20 고침)은 패키지 전체 문제라 G5 밖
- **확인 못 함(측정하지 않음 — 계산)**: 3절 표의 360 · 800 · 1280 값과 확대 % 전부 — `.kui-container` 컨테이너 너비 = 뷰포트 − 좌우 여백이라 「컨테이너 ≥ 1024」가 뷰포트 1024–1056 언저리에서 어긋날 수 있음(추정). 1280 · 54% 글 영역(약 600px)에 60px 「필요한 항목을 찾아」가 한 줄에 드는지(추정 — 아슬함)
- **확인 못 함**: Radix 토큰 CSS의 버전 번호(unpkg 최신 — 3.2.1과 같은지 · S0-기준은 「3.3.0도 글자 · 간격 · radius 토큰이 같다」) · Polaris React 문서 본문(GitHub 소스로 읽음)
- **이 누락 기능 밖이지만 걸리는 것**: 패키지 안에 이미 디스플레이 스케일 밖 큰 글 둘 — 오류 페이지 숫자 `calc(var(--kui-t) * 4)`(notice.css 464 · 자간 −0.02em) · 사진 플레이스홀더 글 `10cqw`(photo.css 157 — 컨테이너 비례라 F94와 같은 확대 위험 · **G6과 함께 판정**). G5가 정해지면 이 둘을 디스플레이 스케일로 옮길지 같은 버전에서 본다. 결정 125의 D14(`Heading` · `Text` · 타이포그래피 토큰)와 단계 이름을 맞춘다

### 판정 항목과 그리는 법

#### 판정 항목(사람 — 하나씩)

| # | 판정할 모양 | 후보 | 권고 |
| - | --- | --- | --- |
| 1 | 디스플레이 스케일을 누가 쓰나 | (ㄱ) 히어로 슬롯 · 배너 eyebrow · `PageHead size="display"`만(닫힌 패턴) / (ㄴ) 아무 글(열린 토큰) / (ㄷ) `Heading size`로 아무 제목 | (ㄱ) — G4/G6과 함께 판정 |
| 2 | 값 · 바뀌는 형태 | 가 Radix 8 · 9 고정 + 컨테이너 임계값 내림 / 나 Carbon expressive 유동 / 다 clamp 유동(잎 36–48) | 가 |
| 3 | 넓은 너비 히어로 크기(가 안) | 9 = 60 / 60(컨테이너 ≥ 임계값) / 8 = 35 / 40 한 값(내림 없음 · 확대 200% 그대로) | 9 — 단 확대 그림(200% · 300%)을 함께 보고 정함 |
| 4 | 내리는 임계값(가 안) | `kui` 컨테이너 1024(잎 `lg`와 같은 위치) / 768(Radix sm · 잎 `md`) | 1024 |
| 5 | 굵기 | 700(`--kui-weight-title` — Radix bold · Polaris · 잎 W-L3) / 600(Carbon display-02 · Primer title) / 500(D-L1 · Primer display) | 700 |
| 6 | 밀도에 따라 바뀌나 | 바뀌지 않음(한 값) / 밀도마다 한 단계씩 밂(촘촘 7 · 8 → 넉넉 8 · 9) | 바뀌지 않음 — 근거 없음이라 그림으로 |
| 7 | 히어로 줄 높이(넓음 · 한글 두 줄) | Radix 9 그대로 60(1.0) / 한글 여유 68(약 1.13 — 근거 없음) | Radix 그대로 — 두 줄 그림에서 글줄이 닿으면 여유로 |
| 8 | 큰 섹션 제목 · 페이지 제목(`PageHead size="display"`) 단계 | 28 → 35(Radix 7 → 8 · 임계값 내림) / 35 한 값 / 지금 t 그대로(디스플레이 스케일은 히어로만) | 28 → 35 |
| 9 | 자간 | Radix 단계 값(8 −0.01em · 9 −0.025em) / 0(한글 그대로) | Radix 값 |

#### 판정 페이지에서 그릴 방법

데모 앱 판정 페이지 `/gap/[slug]`(검토 모드만 · `app/gap/[slug]/page.tsx`)에 `g5`를 더한다 — `slugs.ts` `GAP_SLUGS`에 `"g5"` · `gap-demo.tsx`에 `G5` 분기 · `app/gap/[slug]/g5.tsx` · 이음 CSS는 `app/gap/gap.css`에 `.demo-gap-display*`(G1 · G14와 같은 패턴 — 「판정 뒤 토큰 · 컴포넌트로 옮기며 제거한다」 머리 주석). 후보 값은 이음 CSS가 흉내 낸다(패키지 토큰 · 컴포넌트는 고치지 않음).

질의: `cand=now|leaf|ga|na|da` · `wide=9|8` · `at=1024|768` · `weight=700|600|500` · `lh=radix|ko` · `density=compact|regular|roomy` · `track=radix|0`

- `now` = 지금(모두 `--kui-t` 20/28) · `leaf` = 옮기기 전 잎(Tailwind 36 → 48 · 28 → 36 · 뷰포트 1024) — 비교 기준 두 장

페이지 짜임(한 페이지에 세 역할을 위에서 아래로 — 모두 `Shell` > `main` > `Container` 안, 히어로는 G4 억제와 같은 패턴의 이음 밴드 `.demo-gap-band`):

1. **히어로 밴드** — h1 두 줄 「필요한 항목을 찾아 / 바로 신청하세요」(잎 `lib/presets/samples/load.ts` 249 그대로) · 보조 글 `--kui-s` 「상세 화면에서 위치와 단위를 선택하면 지금 신청할 수 있는지 먼저 알려 드려요.」 · 버튼 그룹 `ButtonLink` primary 「항목 목록 보기」 + outline 「내 신청」(잎과 같은 `fullWidth="narrow"`). 글 영역은 넓은 너비에서 54%(G4 억제 값 그대로 — G4/G6과 함께 판정)
2. **페이지 제목** — 가운데 h1 「항목 목록」 + 설명 한 줄(잎 `w-l3/list.tsx` 50 위치 · 판정 항목 8)
3. **큰 섹션 제목** — h2 「카테고리별로 찾아보세요」 + `Panel` 하나(본문 글과 크기 차이를 보이려고)
4. 각 글 아래 **측정값 줄**(`--kui-x` · muted): 페이지가 `getComputedStyle`로 읽은 `font-size / line-height · weight · letter-spacing`을 찍는다 — 그림만 보고도 값이 보이게

이음 CSS가 흉내 낼 값:

| 후보 | 히어로 h1 | 페이지 제목 · 큰 섹션 제목 | 흉내 방법 |
| --- | --- | --- | --- |
| `now` | 20 / 28 · 700 | 20 / 28 · 700 | 지금 컴포넌트 그대로 |
| `leaf` | 36 / 1.18 → `@media (min-width: 1024px)` 48 · 700 · −0.025em | 36 → 48(페이지 제목) · 28 → 36(섹션) · 1.25 | 뷰포트 미디어(잎 그대로) |
| `ga` | 35 / 40 · −0.01em → `@container kui (min-width: 1024px)`(`at=768`이면 768) 60 / 60 · −0.025em(`wide=8`이면 35 한 값 · `lh=ko`면 60 / 68) | 28 / 36 · −0.0075em → 35 / 40 · −0.01em | 컨테이너 질의 |
| `na` | `calc(2.625rem + 0 * …)` 42(≤ 672) → `@media (min-width: 42rem)` `calc(2.625rem + 0.75 * ((100vw - 42rem) / 24))` → `(min-width: 66rem)` `calc(3.375rem + 0.375 * ((100vw - 66rem) / 16))` → `(min-width: 82rem)` … · 줄 1.19 / 1.16 · 600 | `fluid-heading-06` 같은 식(32 → 36 → 42 → 48) · 줄 1.25 → 1.17 | Carbon `fluid.ts` 식 그대로 |
| `da` | `clamp(2.25rem, 1.5882rem + 2.2059vw, 3rem)` · 줄 1.18 · −0.025em | `clamp(1.75rem, 1.3088rem + 1.4706vw, 2.25rem)` · 줄 1.25 | clamp |

찍을 그림(G1 · G14와 같은 패턴 — 개발 서버 · Playwright):

- 후보 5(`now` · `leaf` · `ga` · `na` · `da`) × 너비 3(360 · 800 · 1280) × 라이트 · 다크 = **30장**
- 확대 그림(판정 항목 3 · 권고 이유 4): `leaf` · `ga` · `na` · `da` × 「1280을 200% 확대」(뷰포트 640 · `deviceScaleFactor` 2) · 「300% 확대」(뷰포트 427 · 3) = **8장** — 그림마다 「처음(1280 · 1배) 글 크기 × 배율 대비 %」를 측정값 줄에 함께 찍는다(3절의 117 · 142 · 165%가 계산이 맞는지 여기서 측정)
- `ga` 안 종류: `wide=8` · `at=768` · `weight=600` · `weight=500` · `lh=ko` · `track=0` · `density=roomy` 각각 × 360 · 1280 × 라이트 = **14장**
- 합 52장(추정 — 판정 HTML은 묶음 1과 같은 형식으로 후보를 나란히)

계산한 값 미리 보기(그림에서 맞는지 볼 것):

| 너비 | `now` 히어로 | `leaf` | `ga`(1024) | `na` | `da` |
| --- | --- | --- | --- | --- | --- |
| 360 | 20 / 28 | 36 / 42.5 | 35 / 40 | 42 / 50 | 36 / 42.5 |
| 800 | 20 / 28 | 36 / 42.5 | 35 / 40 | 46 / 54.7 | 43.1 / 50.8 |
| 1280 | 20 / 28 | 48 / 56.6 | 60 / 60 | 59.3 / 70.5 | 48 / 56.6 |

---

## G6 — `Banner`에 없는 액션 · eyebrow · 오버랩 그림 슬롯 (조사 · 2026-12-07)

- 원문(`docs/D10-옮기기-누락-기능.md` 30줄): 「G6 | `Banner` | 액션 · 표지 글 · 걸친 그림 자리 | 웹 D-L1 배너 · D-L3 ProfilePanel을 앱 컴포넌트로」
- 관련 기록: 웹 억제 목록 임의 너비 4 가운데 2가 D-L1 배너(`no-arbitrary-width` — 원문 표에서는 G4 셀 「임의 너비 4」에 함께 셈 · 웹 `docs/decisions.md` 47줄 「D-L1 배너 임의 너비 2는 G4 · G6 `Banner`」) · 결함 F5(Rail full 배너 장마다 주요 액션 — v0.4.0에서 고침: 스크롤 영역의 보이는 상자와 겹치는 주요 액션만 셈) · 묶음 1 G1 섹션의 D-L3 행(헤더 「동그란 계정 + 이름」 — 이 섹션 D-L3 프로필 헤더와 같은 모양 물음)
- 읽은 곳: kriedombu-ui `master` ea2d2fb(`components/card/Banner.tsx` · `components/styles/card.css` 159-279 · `layout.css` 495-530 · `button.css` 66-67 · `contract/openapi.yaml` 1159-1175 · `app/(kui)/parts/_usage/card.ts` 166-182 · `_demos/banner.tsx` · `docs/W2-컴포넌트판정.json` banner · `components/photo/Rail.tsx` · `Photo.tsx` · `styles/photo.css` 380-392 · `components/card/LinkCard.tsx` · `ProductCard.tsx` · `Panel.tsx` · `SummaryPanel.tsx` · `components/text/Avatar.tsx` · `components/status/Meter.tsx` · `ProgressBar.tsx` · `StatusBadge.tsx`(Tag) · `components/core/scope.tsx` · `app/gap/[slug]/*` · `app/gap/gap.css`) · 웹 보일러플레이트 `master` 3161ad3(읽기만 — `components/presets/d-l1/home.tsx` · `d-l3/profile.tsx` · `d-l3/home.tsx` · `d-l3/list.tsx` · `presets/types.ts` · `presets/parts.tsx` · `app/presets.css` · `docs/decisions.md` 16 · 17 · 25-47)
- 쓰는 말은 G1 섹션과 같다(**닫힌 패턴** = 데이터만 받고 그리기는 컴포넌트 · **열린 슬롯** = `ReactNode`를 그 위치에 그대로). 더해 **오버랩 그림** = 패널(바탕 칠한 상자)의 끝선을 넘어 패널 밖으로 비어져 나간 그림 · **eyebrow** = 제목 위 짧은 분류 글

### 1. 잎이 직접 만든 것

억제는 D-L1 2줄(`kui-allow no-arbitrary-width` — grep으로 셈). D-L3 `ProfilePanel`은 억제 0 — 「채움 서피스(배경색만)는 린트 대상이 아니고 프리셋 판정 그대로 … 앱 컴포넌트로 남긴다」(웹 `docs/decisions.md` 16줄).

| # | 어디(웹 보일러플레이트) | 억제 | 잎이 그린 것(실제 마크업) | 왜 패키지 `Banner`로 안 되는가 |
| - | --- | --- | --- | --- |
| 1 | `components/presets/d-l1/home.tsx:61-115` 앱 컴포넌트 `Banner`(첫 화면 왼쪽 패널 — 34줄 그리드 `lg:grid-cols-[minmax(0,1fr)_17.5rem]`) | 74(상자 88%) · 107(그림 42%) | `div.relative.isolate` > `Rail title="안내" itemSize="full" controls="footer"` > 장마다 글 상자(75줄: 바탕 `linear-gradient(165deg, var(--hero) 35%, var(--hero-deep))` · `md:min-h-[22rem]` · `md:w-[88%]` · `md:pr-[44%]` · `md:[clip-path:polygon(0_0,100%_0,62%_100%,0_100%)]` 비스듬히 자름) → **eyebrow**(77-79: 필 `rounded-[radius*2]` · `bg-(--hero-tag)` · `--kui-x` 600) → **제목**(80-86: `h3` · `--kui-t` · 줄 배열을 한 줄씩) → 글(87-89: `--kui-b` · `--hero-muted` · `max-w-md`) → **액션**(90-100: `ButtonLink` primary · secondary — 장마다 데이터 `SlideModel.actions`) + Rail 밖 **오버랩 그림**(104-112: `absolute inset-y-0 right-0 w-[42%]` · `hidden md:block` · `aria-hidden` · `pointer-events-none` — 장마다가 아니라 행 전체에 하나) | ① 액션 슬롯 없음 — block은 `title` · `description` · `href`뿐이고 `href`면 패널 전체가 `<a>`(`AppLink`)라 안에 버튼을 둘 수 없음(HTML `a`의 내용 모형 — 아래 2절) ② eyebrow 슬롯 없음 ③ 이미지 슬롯 없음 · 패널 끝을 넘는 배치 없음 ④ 바탕이 `--action` 하나(짙은 패널 · 기울기 · 비스듬 자름 없음) ⑤ 제목이 `--kui-s`(잎은 `--kui-t` 여러 줄 — G5) ⑥ 최소 높이 없음(잎 22rem — G4) |
| 2 | 같은 파일 `:118-139` `BannerArt` | — | 옅은 원(`color-mix(accent 12%)` `size-60`) + 표지 셋(`CoverPhoto` = 패키지 `Photo placeholder="tone"` · `-rotate-12 -translate-x-16` / 가운데 `z-10` / `rotate-12 translate-x-16`) | 그림을 겹쳐 기울이는 꾸밈은 잎 구성. 패키지에 들어갈 것은 「이미지 슬롯」뿐(꾸밈 자체는 근거 없음 — 5절) |
| 3 | `components/presets/d-l3/profile.tsx:65-216` 앱 컴포넌트 `ProfilePanel`(오른쪽 패널 — `d-l3/home.tsx:36` · `list.tsx:27` 그리드 `lg:grid-cols-[minmax(0,1fr)_18.5rem]` · 쓰는 곳 `home.tsx:100` · `list.tsx:84`) | 0 | 패널(14-15: `bg-(--panel)` · `rounded-(--panel-radius)` · `p-6` · 좁으면 `max-w-md` 가운데) 안에: **프로필 헤더**(116-135: 동그란 80 이니셜 `bg-accent` + `ring-4 ring-surface` · 이름 `--kui-s` bold · 등급 아이콘 줄 · `ButtonLink fullWidth`) → 「내 현황」 `h2` + 흰 영역(140: `bg-surface p-4`) 안 반원 게이지(18-63 SVG · `aria-hidden` · 숫자는 글로) + 점 붙은 두 줄 → 「곧 끝나는 것」 `h2` + 흰 영역(166: `relative mt-6 min-h-32 bg-surface pl-[6.5rem]`) 안 **위로 오버랩된 표지**(167: `absolute -top-6 left-4 w-19` `CoverPhoto` 2:3 — 영역 위 끝을 24px 넘음) · 제목 링크 · 메타 · 기한 · 진행 바(188-200 `aria-hidden`). 손님 형태(91-113)은 동그란 사람 아이콘 + 글 + 로그인 버튼 | 배너가 아니라 **사이드 영역 패널**이다. 패키지로 안 되는 것: ⑦ 큰 동그란 얼굴(`Avatar`는 sm 24 · md 32 · lg 40 · radius 8 — 동그라미 아님 · 고리 없음 — G1 계정 형태와 같은 물음) ⑧ 패널 안 패널(옅은 패널 안 흰 영역 둘 — 카드 안 카드) ⑨ 패널 끝을 넘는 그림(`LinkCard horizontal`의 이미지 영역은 안쪽 여백 안 96) ⑩ 반원 게이지(패키지 `Meter`는 바 — G6 밖) ⑪ 사이드 영역 너비 18.5rem(`Panel` · `DetailPage` 사이드 영역 256 · 320 · half — G7) |

같은 패턴 훑기에서 함께 본 것:

- **오버랩 그림이 두 패턴**: D-L1은 그림이 패널 **옆 끝**을 넘고(패널 88% · 그림 오른쪽 42% — 캐러셀 밖에 겹쳐 장 모두에 하나), D-L3은 작은 표지가 영역 **위 끝**을 넘는다(-24px). 묶음 1의 D-L3 동그란 얼굴은 패널 안에 있고 넘지 않는다(고리 `ring-4 ring-surface`만 오버랩 패턴의 흔적)
- **캐러셀은 넘치는 그림을 자른다**: `Rail`의 목록은 가로 스크롤 영역이라 장 안에서 영역 밖으로 넘는 그림은 잘린다. 잎이 그림을 Rail 밖 래퍼에 `absolute`로 띄운 이유(추정 — 잎 주석 「Rail 배너 칸에 이 꼴이 없음」). 패키지가 오버랩을 넣는다면 **패널 자기 상자 안에서**(패널 바탕을 상자보다 좁게 · 그림이 그 끝에 오버랩) 해야 장 안에 들어간다
- **액션 바탕 충돌**: 패키지 block 바탕 `--action`(`card.css` 168)과 primary 버튼 바탕 `--action`(`button.css` 67)이 같은 토큰이다 — 지금 block에 primary 버튼을 넣으면 버튼이 바탕에 묻힌다(추정 — 측정하지 않음). 액션 슬롯을 더하면 바탕 스타일을 함께 정해야 한다
- **F5와 겹침**: 장마다 primary 하나(D-L1 판정 3 — 웹 `docs/decisions.md` 29줄)는 v0.4.0 렌더 검사가 보이는 장만 세므로 그대로 둘 수 있다
- 패키지에 이미 있는 재료: `eyebrow?: ReactNode`(`LinkCard` 32 · `ProductCard` 59 — 제목 위 · `--kui-x` · `--muted`) · `Photo`(`ratio="fill"` · `radius="none"` · `placeholder="tone"` + `seed` + `cover` — 사진 없이 플레이스홀더) · `Rail itemSize="full"` · `Tag`(태그) · `Person` · `Avatar` · `Meter` · `ProgressBar` · `AsidePanel` · `Panel` · `Scope mode="dark"`(G12 — 앱 프리셋 다크를 안 따름) · 서피스 안 패널 펼침(`layout.css` 515-518 `.kui-banner .kui-panel` 등)

#### 지금 패키지 형태

- `Banner`(`components/card/Banner.tsx` · 계약 `openapi.yaml` 1159-1175 · W2 판정 「좋음」 2026-11-30) — 공통 `DomProps`(`id` · `aria-*` · `data-*`)
  - `variant="block"`(기본): `title: ReactNode`(필수) · `description?: ReactNode` · `href?: string`(있으면 패널 전체가 앱 링크) · `headingLevel?: 2-6`(기본 2). 모양: 바탕 `--action` · 글 `--action-foreground` · 안쪽 `--kui-card-p` · radius `--kui-card-r` · 사이 `--kui-space-1` · 제목 `--kui-s` strong · 글 `--kui-b` · 링크면 올림에 제목 밑줄 · 포커스 링 · 강제 색상 테두리
  - `variant="strip"`: `text: string`(필수 · 한 줄 말줄임) · `shortText?`(부모 640 이하) · `action?: BannerAction { label; href; hint?; isNewTab? }`(링크 하나) · `aria-label`(필수 · `role="note"`) · 높이 `--kui-x-lh + --kui-gut` · 바탕 `--sel` · 제 높이를 `--kui-top-h`에 적음
  - 사용법(`_usage/card.ts` 166-182): 「block — 행사 · 단가표 같은 큰 알림 하나 · strip — 화면 맨 위 한 줄 안내」 · 피할 곳 「본문 안 알림은 Alert」
- `ProfilePanel`: **패키지에 없다**(잎 앱 컴포넌트 — 컴포지션 기준선 `research/컴포지션-기준선/기준선.json` 341줄에 「서피스 · 사용 2」로 셈). 이웃 컴포넌트: `Panel`(`title` · `headingLevel` · `description` · `actions` · `as` · `titleRef`) · `AsidePanel`(`aria-label` · `children` — 오른쪽 열에 패널을 세로로) · `Person`(`name` · `src` · `description` · `size`) · `Avatar`(`name` · `src` · `size` sm/md/lg/text · `isAlone`) · `LinkCard`(`media` · `eyebrow` · `orientation`) · `Meter` · `ProgressBar`
- `Rail`(`title` · `headingLevel` · `description` · `action` · `label` · `controls` header/footer/sides · `itemSize` sm/md/lg/full · `hasControls` · `hasDots`) — full은 한 항목 = 캐러셀 너비 · 사이 0 · `scroll-snap-stop: always`(`photo.css` 387-392)

### 2. 레퍼런스

#### 「Banner」라는 이름이 둘로 갈린다
| 쪽 | 출처 | 뜻 |
| --- | --- | --- |
| 알림 | Polaris Banner — https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/feedback-indicators/banner.mdx (Polaris 문서 주소는 https://shopify.dev/docs/api/polaris 로 넘어가 소스로 읽음) | 「Informs merchants about important changes or persistent conditions」 · 주요 액션은 하나까지 · **「Not be used for marketing information or upsell」 → 「To inform merchants about a new feature or opportunity, use callout cards」** |
| 알림 | Atlassian Banner — https://atlassian.design/components/banner/usage · Section message — https://atlassian.design/components/section-message/usage | Banner = 「a prominent message at the top of the screen」 · 하나씩 · 닫을 수 없음(사이트 전체). Section message = 「alert users to a particular section of the screen」 · 제목 · 본문 · 액션 링크 · 「For messages with information affecting the whole site, use a banner」 |
| 알림 | Primer Banner — https://primer.style/product/components/banner/ | 「used to highlight important information」 · variant critical · info · success · **upsell** · warning · `title`(이름) · `description` · `Banner.PrimaryAction` · `Banner.SecondaryAction` · `onDismiss` · `layout` compact · 앞 그림(`leadingVisual`)은 info · upsell만 |
| 알림 | GOV.UK Notification banner — https://design-system.service.gov.uk/components/notification-banner/ | 「tell the user about something they need to know about」 · 「not directly related to the page content」 · 「Use notification banners sparingly」 · 한 페이지에 하나 · 제목 `h2` + 링크 |
| 알림 | Carbon Notification — https://carbondesignsystem.com/components/notification/usage/ | Carbon에는 Banner 컴포넌트가 **없다** — 「Carbon supports only inline, toast, actionable, and modal notification variants, although some product teams also support banners」(밴드 알림을 제품 팀 담당으로 둠) · Callout = 페이지와 함께 뜨는 고정 강조 알림 |
| 홍보 패널 | Shopify Dawn Image banner — https://github.com/Shopify/dawn/blob/main/sections/image-banner.liquid (schema) | 블록 heading(1) · text(1 · 글 스타일 `body` · `subtitle` · **`caption-with-letter-spacing`** — eyebrow 스타일) · buttons(1 · 버튼 둘 · 둘째는 secondary 선택) · 그림 덮개 불투명도 · 글 위치 아홉 · `stack_images_on_mobile`(기본 켬) · **패널 전체가 링크가 아니고 버튼만 링크** |
| 홍보 패널 | Polaris CalloutCard — https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/layout-and-structure/callout-card.mdx | 「encourage merchants to take an action related to a new feature or opportunity」 · 동작 하나(둘이면 secondary) · 그림(illustration)은 **장식 — 빈 `alt`** · 닫을 수 있게 |
| 홍보 패널 | Polaris MediaCard — 같은 폴더 `media-card.mdx` · 소스 `polaris-react/src/components/MediaCard/MediaCard.tsx` | 「introductory or highlight information」 · `children`(그림) · `title` · `description` · `primaryAction`(버튼) · `secondaryAction`(평 버튼) · `popoverActions` · `portrait`(세로 쌓기) · `size` small/medium · 그림은 패널의 한 영역(옆 또는 위) · 「Always pair text with a visual component」 |
| 홍보 패널 | Carbon for IBM.com Leadspace · Card · Feature card — 소스 https://github.com/carbon-design-system/carbon-for-ibm-dotcom/tree/main/packages/web-components/src/components (`leadspace/leadspace.ts` · `card/card.ts` · `card/card-eyebrow.ts` · `feature-card/feature-card.ts`) · 목록 https://v10.carbondesignsystem.com/community/component-index/ | Leadspace = 페이지 맨 위 · `title` · `copy` · **`action` 슬롯(CTA)** · `image` 슬롯(배경 그림) · 기울기 · `size` — **eyebrow 없음**. Card = **`eyebrow`** · `heading` · `image` · `footer` 슬롯 + `href`(패널 전체 링크). eyebrow는 20자까지(IBM Beacon 검사 `maxEyebrowLength = 20` — https://ibm.github.io/beacon-for-ibm-dotcom/audits_carbon-for-ibm-dotcom_card-eyebrow-audit.js.html → content guidance 링크). Feature card = 패널 전체가 링크. v10 목록에 「CTA section」(이야기의 요점에서 액션) · 「Callout - with media」(「feature a high value media asset」) |

→ 패키지 `Banner`는 한 이름에 두 뜻을 담았다: strip = 알림 쪽(Atlassian Banner 역할), block = 홍보 패널 쪽(「행사 · 단가표」). 레퍼런스 다섯 가운데 넷(Polaris · Atlassian · Primer · GOV.UK)이 Banner를 알림으로 쓰고, Polaris는 홍보를 Banner에서 **금지**한다. 웹 쇼핑 업계(Dawn)는 홍보 패널을 「Image banner」라 부른다. **이름 판정이 필요하다**(판정 항목 1).

#### 그림 · 오버랩
- Radix Themes Inset — https://www.radix-ui.com/themes/docs/components/inset : 「Applies a negative margin to allow content to bleed into the surrounding container」 · `side`(기본 all) · `clip` border-box/padding-box · Card 안 `side="top"`이면 그림이 패널 끝까지. 패널 **안** 끝까지 닿는 것이지 패널 밖으로 넘는 것이 아니다(패키지 `LinkCard` 세로 · `Photo radius="none"`이 이미 이 패턴)
- Material 3 Carousel(hero) — 보조 https://developer.android.com/develop/ui/compose/components/carousel · https://github.com/material-components/material-components-android/blob/master/docs/components/Carousel.md : Hero = 「Highlights one large image to focus on and provides a peek of what's next」 · 「Carousel items emphasize visuals, but can also contain brief text」 — 그림은 **장마다**. 장 안 액션 안내는 없음. 공식 m3.material.io 본문은 스크립트 페이지라 못 읽음
- 걸친 얼굴 — Tabler Avatar https://docs.tabler.io/ui/components/avatar : `avatar-cover` 「pull an avatar halfway over the element above it and draw a ring in the card background color」(위 밴드 그림 + 얼굴이 반쯤 오버랩 + 패널 배경색 고리). SAP Fiori Profile header(검색 요약 — 본문 403로 못 읽음): 그림 하나 · 이름 · 직함 · 설명 · 액션 1-5. LinkedIn · GitHub 프로필 헤더(덮개 그림 + 오버랩 얼굴)는 문서가 없는 제품 화면이라 확인 못 함
- 패널 밖으로 넘는 홍보 그림(D-L1 패턴): 디자인 시스템 문서에서 찾지 못함 — 근거 없음

#### 액션이 패널 전체 링크와 겹칠 때(접근성)
- HTML `a`의 내용 모형(MDN https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/a): 「no descendant may be interactive content or an `<a>` element」 — 지금 block `href`(패널 전체 `<a>`) 안에 버튼을 넣으면 규격 위반
- Inclusive Components 「Cards」 https://inclusive-components.design/cards/ : 패널을 링크로 감싸면 「all of the card contents form the label of the link」 · 「Some screen readers only read out the first element of a 'block link'」. 대안은 제목 링크의 가짜 요소를 패널 전체로 늘림 — 글 고르기가 어려워지고(「the link acts as a mask」), 안쪽 다른 링크는 `position: relative`로 올림 · 「Only add tab stops where beneficial」
- WCAG 2.2 2.5.8 Target Size (Minimum) https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html : 큰 링크 위에 겹친 작은 버튼은 24×24 원이 다른 목표와 겹치면 실패 · 「the overlapping area should not be included in the measurement」 — 패널 전체 링크 + 안쪽 버튼은 버튼이 24 이상이어야 함
- 나머지: 그림은 장식이면 빈 `alt`(Polaris CalloutCard) · 오버랩 그림은 클릭 영역이 아니게(잎 `pointer-events-none`) · 짙은 바탕 글 대비 1.4.3 · 좁은 너비 1.4.10 Reflow(Dawn 쌓기 · Polaris `portrait`) · 캐러셀 저절로 안 넘김 2.2.2(패키지 Rail이 이미 지킴)

#### 정리 — 레퍼런스끼리 같은 것
1. 홍보 패널의 액션은 **데이터 둘까지**(primary + secondary) — Polaris CalloutCard · MediaCard · Primer · Dawn. 패널 전체 링크와 안쪽 버튼을 함께 두는 패턴은 Carbon Card(`href` + footer CTA 화살표 하나)뿐이고, 그 화살표는 같은 링크
2. eyebrow는 Carbon Card `eyebrow`(20자) · Dawn `caption-with-letter-spacing` — **글 형태**다. 필(태그) 형태는 찾지 못함
3. 그림은 패널의 **한 영역**(옆 · 위 — Polaris MediaCard · Dawn split) 또는 **패널 끝까지**(Radix Inset · Carbon Leadspace 배경). 패널 밖으로 넘는 패턴은 얼굴(Tabler)뿐
4. 좁으면 그림은 위로 **쌓는다**(Dawn 기본 · Polaris portrait)
5. 홍보 패널 이름: Polaris CalloutCard · MediaCard / Carbon Leadspace · Callout with media / Dawn Image banner — 「Banner」는 Dawn만

### 3. 후보

공통(셋 모두): 액션과 패널 전체 `href`는 **형으로 배타**(`@ts-expect-error` 형 테스트 — HTML `a` 내용 모형) · 그림은 기본 장식(`alt=""`)이고 뜻이 있으면 `alt`를 받음 · 오버랩 그림은 클릭 영역 아님 · 액션이 있으면 바탕은 primary 버튼과 다른 토큰(지금 `--action` 바탕 + primary 충돌을 풂).

| | 가. `Banner` block에 닫힌 데이터 슬롯 | 나. 새 컴포넌트로 나눔 | 다. 열린 슬롯 |
| --- | --- | --- | --- |
| API | block에 `eyebrow?: string` · `actions?: [BannerAction, BannerAction?]`(앞 = primary · 뒤 = secondary — `BannerAction` 형 다시 씀) · `media?: { src?: string \| null; alt: string; seed?: string; cover?: PhotoCover }`(= `Photo` 데이터) + `mediaAt?: "end" \| "top"` · `tone?` 열거형(판정 항목 4). D-L3은 **지금 컴포넌트 컴포지션**: `AsidePanel` > `Panel`(헤더 `Person`) · `Panel`(「내 현황」) · `LinkCard orientation="horizontal"`(곧 끝나는 것 — 그림 96 안쪽) | block을 새 이름(예: `CalloutCard` — Polaris)으로 옮기고 가의 데이터 + `mediaOverlap?: boolean`(패널 바탕을 좁히고 그림이 끝에 오버랩 — D-L1) · `Banner`는 strip(알림)만 · 새 `ProfileHeader`(`name` · `initial` · `src?` · `description?` · `action?: LinkAction` — 가운데 큰 동그란 얼굴 · Tabler 고리) · `LinkCard`에 `mediaOverlap?: "top"`(D-L3 오버랩 표지) | block에 `eyebrow?: ReactNode` · `actions?: ReactNode` · `media?: ReactNode` + `mediaAt` · `mediaOverlap` — 패널 기하(바탕 너비 · 오버랩 · 좁은 너비 쌓기)는 컴포넌트, 안은 잎(Carbon `c4d-card` · Leadspace `action` · `image` 슬롯 · Polaris MediaCard `children` 패턴) |
| 잎 앱 컴포넌트 → 패키지 | D-L1 `Banner` → `Rail full` + 패키지 `Banner` 장마다(앱 컴포넌트 걷힘). `BannerArt`(겹쳐 기울인 표지 셋)는 그림 하나(`media`)로 바뀜. D-L3 `ProfilePanel` → 패키지 컴포넌트 컴포지션(앱 함수는 컴포지션만 남음 · 반원 게이지는 G6 밖 — `Meter`로 바꿀지 따로) | 둘 다 모양 그대로 패키지로(D-L1 오버랩 · D-L3 동그란 얼굴 · 위로 오버랩된 표지) | D-L1 → 패키지 패널 + 잎 노드(BannerArt 그대로 넣음). D-L3은 가와 같이 컴포지션(슬롯으로 풀 자리가 아님) |
| 걷히는 억제 | **D-L1 2**(88% · 42%) — 패널 너비 · 이미지 영역 너비가 컴포넌트 값 | **2** | **2**(기하는 컴포넌트) — 단 노드 안 꾸밈(기울기 · `translate`)은 다시 잎 Tailwind |
| 에이전트 컴포지션 불안정 | 막음 — 직접 만든 카드(D-L1 기울기 상자 · D-L3 옅은 패널)가 `Banner` · `Panel`로 · eyebrow · 액션이 데이터라 린트 · 렌더 검사가 안을 앎 · 패널 안 패널은 `AsidePanel` 안 패널 여럿으로(SummaryPanel 패턴 · 서피스 안 서피스 아님) | 막음(가와 같음) — 단 컴포넌트가 셋 늘고 「홍보 패널 / 알림 밴드」 고르기가 하나 늘어남 | **못 막음** — 슬롯 안 직접 만든 서피스 · 임의 너비가 다시 들어옴(G1 B와 같은 이유 · GOV.UK 스스로 경고) |
| 바뀌는 모양 | D-L1: 비스듬 자름 · 기울기 바탕 · 표지 셋 겹침 · 패널 밖 오버랩이 시스템 패턴으로(판정 4 · 5) · 필 eyebrow → 글(판정 3) · 제목 크기(G5). D-L3: 동그란 80 얼굴 → `Person`(판정 8) · 오버랩 표지 → 안쪽 그림(판정 9) | 없음(이름만) | D-L1 패널 기하만 |
| 원칙 1 · 2 | 맞음 — 잎은 글 · 주소 · 그림 데이터만 / Polaris · Primer · Dawn · Carbon Card | 원칙 1 맞음 · 원칙 2 반 — 패널 밖 오버랩 · 위로 오버랩된 표지는 근거 없음, 큰 동그란 얼굴은 Tabler 하나 | 원칙 1 어긋남 |
| 이름 | `Banner` 그대로(판정 항목 1) | 갈라 풂(레퍼런스 뜻과 맞음) · 버전 올림에 이름 바뀜(0.x 버전이라 마이너 버전 · 두 잎 고침) | 그대로 |

### 4. 권고

**가(`Banner` block에 닫힌 데이터) + D-L3은 지금 컴포넌트 컴포지션 · 오버랩은 넣지 않음**을 권고한다.

이유:
1. 원칙 1 — 액션 · eyebrow · 그림이 모두 데이터라 잎이 고르는 것은 글 · 주소 · 그림뿐이다. 다는 억제를 슬롯으로 옮길 뿐이다(G1 B와 같은 판단)
2. 원칙 2 — 홍보 패널의 액션 둘(Polaris · Primer · Dawn) · 글 형태 eyebrow(Carbon Card · Dawn) · 패널의 한 영역 그림(Polaris MediaCard · Dawn)은 레퍼런스가 겹친다. **패널 밖으로 넘는 그림은 디자인 시스템 근거가 없다**(얼굴의 Tabler뿐) — 넣지 않고 이미지 영역 형태로 바꾸며, 넣을지는 판정 항목 5로 사람이 본다
3. 패키지 선례와 같은 패턴 — `LinkCard` · `ProductCard`의 `eyebrow` · `BannerAction` · `Photo` 데이터(`seed` · `cover`) · D10 ④ 「액션 자리는 자료」 · G1 권고 A
4. 캐러셀 안에서 그림이 잘리지 않는다 — 그림이 패널 자기 상자 안 영역이라 `Rail full` 장마다 그대로 들어간다(Material hero · Dawn slideshow도 장마다 그림)
5. D-L3 `ProfilePanel`은 배너가 아니라 사이드 영역 패널이다 — `AsidePanel` · `Panel` · `Person` · `LinkCard horizontal`이 이미 있어, G6을 `Banner`로 풀면 오히려 「패널 안 배너」라는 새 겹침이 생긴다. 남는 모양 물음(큰 동그란 얼굴)은 G1 계정 형태와 한 판정으로 묶는다
6. 이름은 그대로 둔다 — W2에서 「좋음」을 받은 이름이고, 웹 쇼핑 업계(Dawn)는 홍보 패널을 banner라 부른다. 대신 사용법 「피할 곳」에 「상태 알림은 Alert · 사이트 공지는 strip」을 적어 Polaris 뜻과 헷갈림을 막는다(이름을 가를지는 판정 항목 1)

### 5. 근거 없음 · 확인 못 함

- **근거 없음**: 패널 밖으로 넘는 홍보 그림(D-L1 88% 패널 + 42% 그림) · 비스듬히 자른 패널(`clip-path` 62%) · 겹쳐 기울인 표지 셋 · 영역 위 끝을 넘는 작은 표지(D-L3 -24px) — 디자인 시스템 문서에서 찾지 못함(잎 주석의 근거는 Dribbble 시안 11031094 · 21702579)
- **근거 없음**: 필 형태 eyebrow(D-L1) — 레퍼런스의 eyebrow는 모두 글 형태
- **근거 없음**: 홍보 패널의 짙은 바탕 토큰 — 패키지에 `--hero` 같은 반전 패널 토큰이 없고, `Scope mode="dark"`는 앱 프리셋 다크를 따르지 않는다(G12)
- **확인 못 함**: 지금 block 바탕(`--action`)에 primary 버튼을 넣었을 때 대비 · 경계가 보이는지 — 같은 토큰이라 묻힐 것으로 봄(추정 — 브라우저로 측정하지 않음)
- **확인 못 함**: Carbon for IBM.com 사용법 본문(ibm.com/standards/carbon 페이지가 404 — 소스 · v10 목록 · Beacon 검사로 읽음) · Material 3 공식 본문(스크립트 페이지) · SAP Fiori Profile header 본문(403 — 검색 요약만) · Primer variant별 지침(upsell 쓰는 곳 — 링크된 페이지 못 읽음) · Polaris 문서 새 주소(GitHub 소스로 읽음 — 그 레포가 유지되는지)
- **확인 못 함**: LinkedIn · GitHub 프로필 헤더 · Amazon 프로모 배너 — 사용법 문서가 없는 제품 화면이라 형태를 적지 않음
- **확인 못 함**: 억제 수는 파일 grep으로 셈(D-L1 2 · D-L3 0 — 웹 decisions 17 · 47과 같음). 잎에서 `kriedombu-ui check` 억제 목록을 돌려 보지 않음. 이 2줄은 원문 표에서 G4 「임의 너비 4」에도 들어 있다 — G4/G5와 함께 판정
- **G6 밖이지만 걸린 것**: D-L3 반원 게이지(패키지는 바 `Meter`뿐) · 사이드 영역 너비 17.5rem · 18.5rem(G7) · 배너 제목 `--kui-t` 여러 줄(G5) · 배너 최소 높이 22rem(G4) — 후보에 넣지 않고 적기만 함

### 판정 항목과 그리는 법

#### 판정 항목(하나씩 — 원칙 3)

| # | 항목 | 후보 | 권고 |
| - | --- | --- | --- |
| 1 | 이름 | (1) `Banner` 그대로 — block = 홍보 패널 · strip = 사이트 공지 (2) block을 `CalloutCard`(Polaris)로 가르고 `Banner`는 strip만 (3) block을 `MediaCard`(Polaris)로 | (1) + 사용법 「피할 곳」 줄 |
| 2 | 액션 수 · 패널 전체 링크 | (1) 하나(primary) (2) 둘(primary + secondary) — `href`와 배타 (3) 패널 전체 링크(늘린 제목 링크) + 안쪽 버튼 하나 | (2) |
| 3 | eyebrow 형태 | (1) 글(`--kui-x` · 보조 텍스트 색 — `LinkCard` eyebrow · Carbon) (2) 태그(`Tag` 필 — D-L1) (3) 없음 | (1) · 20자 안쪽(Carbon) |
| 4 | 바탕 | (1) `--action`(지금 — 버튼과 같은 색이라 액션이 있으면 버튼 스타일을 바꿔야 함) (2) 옅은 패널(`--sel` · primary 버튼이 그대로 보임) (3) 짙은 패널(`Scope mode="dark"` — G12 풀린 뒤) | (2)를 액션 있는 패널의 바탕으로 · (1)은 액션 없는 패널에 남김(추정 — 그림으로 봄) |
| 5 | 이미지 영역 | (1) 없음 (2) 끝 영역(패널 오른쪽 한 영역 · Polaris MediaCard · Dawn split) (3) 끝 영역 오버랩(패널 바탕을 좁히고 그림이 끝선을 넘음 — D-L1) (4) 패널 끝까지(Radix Inset · `Photo radius="none"`) | (2) |
| 6 | 좁은 너비 그림 | (1) 숨김(D-L1 `hidden md:block`) (2) 위로 쌓음(Dawn 기본 · Polaris portrait) (3) 장식이면 숨김 · 뜻 있으면 쌓음 | (3) |
| 7 | 캐러셀 안 그림 | (1) 장마다(`Banner` media) (2) 캐러셀 전체에 하나(D-L1 — Rail 옆 영역이 필요) | (1) |
| 8 | 프로필 헤더(D-L3) | (1) `Person`(왼쪽 · `Avatar` 40 · radius 8) (2) 가운데 큰 동그란 얼굴 80 + 패널 바탕 고리(D-L3 · Tabler) — **G1 계정 형태와 함께** | (1) |
| 9 | 영역 위로 오버랩된 표지(D-L3 곧 끝나는 것) | (1) 오버랩 없음(`LinkCard horizontal` 그림 96 안쪽) (2) 위로 오버랩(-24 · D-L3) | (1) |
| 10 | 사이드 영역 패널 그룹(D-L3) | (1) `AsidePanel` 안 `Panel` 여럿(헤더 · 내 현황 · 곧 끝나는 것) (2) `Panel` 하나 + 구분선 (3) 옅은 패널 안 흰 영역(지금 — 패널 안 패널) | (1) |
| 11 | 제목 크기 | `--kui-s`(지금) / `--kui-t`(D-L1) / 큰 디스플레이 스케일 — **G4/G5와 함께 판정** | — |
| 12 | 패널 최소 높이 | 없음 / 22rem(D-L1) — **G4와 함께 판정** | — |

#### 판정 페이지에서 지금 컴포넌트로 그리는 법

위치: G1 · G2 · G14와 같은 데모 앱 판정 페이지 — `app/gap/[slug]/slugs.ts`의 `GAP_SLUGS`에 `"g6"`을 더하고 · `gap-demo.tsx`에 `if (slug === "g6") return <G6 q={q} />` · 새 `app/gap/[slug]/g6.tsx`("use client" · `pick()` 패턴 그대로) · 이음 CSS는 `app/gap/gap.css`에 `.demo-gap-g6-*`로(머리 주석 「판정 뒤 Banner · card.css로 옮기며 제거한다」). 셸 템플릿은 필요 없다 — `OverviewPage width="full"` 안에 그린다(`NextNavLocation`은 G1처럼 감싸도 됨).

그림 자산: 레포에 사진 파일이 없다(`public/`은 `.gitkeep`만 · 그림은 `app/icon.svg` 하나). 그림은 모두 `Photo src={null} alt="" placeholder="tone" seed="g6-1" cover={{ title: "겨울 기획", sub: "12월" }}`(시드 색 표지 — 잎 `CoverPhoto`와 같은 패턴)로 그린다. 패널 끝까지 닿는 형태는 `Photo ratio="fill" radius="none"`.

질의(모르는 값은 첫 값):

| 질의 | 값 | 그리는 것 |
| --- | --- | --- |
| `act` | `0` · `1` · `2` · `link` | `0`: 액션 없음. `1` · `2`: 패널 안 `ButtonGroup` > `ButtonLink variant="primary"`(+ `variant="secondary"`). `link`: 지금 `Banner title description href`(패널 전체 링크 — 비교용) |
| `eyebrow` | `text` · `tag` · `none` | `text`: `span.demo-gap-g6-eyebrow`(`.kui-link-card-eyebrow` 값 — `--kui-x` · `--kui-x-lh` · `--muted`). `tag`: `<Tag>신규</Tag>` |
| `tone` | `action` · `soft` · `dark` | 패널 `div.demo-gap-g6-banner[data-tone]` — 값은 `.kui-banner`와 같고(`--kui-card-p` · `--kui-card-r` · 사이 `--kui-space-1`) 바탕만 `--action`/`--action-foreground` · `--sel`/`--foreground` · `dark`는 `<Scope mode="dark">`로 감싼 `--surface`(G12 — 이 레포 데모는 패키지 다크 그대로라 그림은 나옴) |
| `media` | `none` · `end` · `overhang` · `bleed` | `end`: 패널을 두 열 그리드(`.demo-gap-g6-banner[data-media="end"]` — 글 열 + 그림 열 · 그림 `Photo ratio="2:3"`). `overhang`: 패널 바탕을 안쪽 상자(`.demo-gap-g6-bg` 너비 88%)로 그리고 그림 열이 그 끝을 넘어 겹침(`position: relative` 안 · 캐러셀 안에서 잘리지 않는지 함께 봄). `bleed`: 그림 열에 `Photo ratio="fill" radius="none"`, 패널 안쪽 여백을 그 쪽만 0(Radix Inset 패턴) |
| `narrow` | `hide` · `stack` | 컨테이너 질의(`container: g6 / inline-size` · 640 아래) — `hide`는 그림 열 `display: none` · `stack`은 그림을 글 위 한 열로 |
| `rail` | `0` · `1` | `1`: `<Rail title="안내" itemSize="full" controls="footer">` 안에 패널 셋(장마다 액션 · 그림 — 항목 7 (1)) |
| `art` | `each` · `shared` | `shared`: G6 패널 대신 잎 형태 흉내 — Rail 밖 래퍼 `relative` + 이미지 영역 `absolute`(항목 7 (2) · 이 페이지 CSS에만 `kui-allow overrides` 주석) |
| `head` | `person` · `round` | `AsidePanel aria-label="내 현황"` > `Panel`: `person`은 `<Person name="김담당" description="우수 회원" size="text" />` + `ButtonLink fullWidth variant="secondary"`. `round`는 가운데 `span.demo-gap-g6-face` 안 `<Avatar name="김담당" />`(래퍼가 80 · `border-radius: 50%` · `box-shadow: 0 0 0 4px var(--surface)` — `/* kui-allow overrides */` · G14 선례) + 이름 · 등급 · 버튼 |
| `overlap` | `0` · `1` | 「곧 끝나는 것」 `<LinkCard orientation="horizontal" href="/gap/g6?at=next" title="…" description="12월 12일까지" media={<Photo … ratio="2:3" />} />` + `ProgressBar size="sm" label="지난 몫" value={60}`. `1`: 래퍼 `.demo-gap-g6-overlap`가 이미지 영역(`.kui-link-card-media`)을 `margin-top: calc(-1 * var(--kui-space-6))`로 올림(`kui-allow overrides`) |
| `nest` | `aside` · `one` · `inner` | `aside`: `AsidePanel` 안 `Panel` 셋. `one`: `Panel` 하나 안 `Divider`로 나눔. `inner`: `Panel` 안 흰 영역(`div.demo-gap-g6-inner` — `--surface` 바탕 · `--kui-card-r`) — 지금 잎 형태(렌더 검사 「서피스 안 서피스」이 날 것 — 판정용 그림이라 둠) |
| `title` · `minh` | `s` · `t` / `0` · `1` | 제목 글 크기 · 패널 최소 높이 22rem — G4/G5 판정과 함께 볼 그림만 |

그림 조합(묶음 1처럼 라이트 · 다크 × 360 · 800 · 1280): 가 권고 `?act=2&eyebrow=text&tone=soft&media=end&narrow=stack&rail=1` · 잎 D-L1 흉내 `?act=2&eyebrow=tag&tone=dark&media=overhang&narrow=hide&rail=1&art=shared` · 지금 패키지 `?act=link&eyebrow=none&tone=action&media=none` · 바탕 충돌 확인 `?act=2&tone=action` · D-L3 권고 `?head=person&overlap=0&nest=aside` · D-L3 흉내 `?head=round&overlap=1&nest=inner`.

---

## G7 — 상세 사이드 영역의 sticky와 너비 열거형 (조사 · 2026-12-07)

- 원문(`docs/D10-옮기기-누락-기능.md` 31줄): 「G7 | `Panel` · `DetailPage` | 따라옴(sticky) · 사이드 영역 너비가 256 · 320 · half뿐 | 웹 상세 사이드 영역 416 따라옴 → 320 따라오지 않음」
- 읽은 곳: kriedombu-ui `master` ea2d2fb(`components/templates/DetailPage.tsx` · `components/layout/Grid.tsx` 97-136 · `components/styles/layout.css` 247-314 · `templates.css` 1-35 · `components/card/Panel.tsx` · `SummaryPanel.tsx` · `card.css` 90-125 · `components/layout/page-vars.ts` · `tokens.css` 1-40 · `base.css` 1-12 · `components/lint/assembly.ts` 281-286 · `app/(kui)/parts/_usage/templates.ts` 115-142 · `contract/openapi.yaml` 1726-1727 · `docs/명세/40-카드-사진-배치-차트.md` 242-264 · 469-499 · 545-565 · `docs/명세/05-정한-것.md` 270-297 · 468-480 · `docs/명세/70-화면-템플릿-동작.md` 194-209 · `docs/권고-기록.md` D10 ④ · `app/gap/**`) · 웹 보일러플레이트 `master` 3161ad3(읽기만 · git log/show) · 어드민 811c1ef 사본(읽기만) · 어드민 레포 `fullstack-boilerplate-admin-web` git log(읽기만)
- 이 글의 판단은 **코드 · 커밋 · 캡처 그림을 읽고 한 것**이다. 브라우저로 측정하지 않았다 — 「추정」은 그대로 추정이다.
- 이 섹션에서 쓰는 말: **sticky** = 본문을 내리는 동안 사이드 영역이 헤더 아래에 붙어 화면에 남는 것(`position: sticky`). **두 열** = 본문과 사이드 영역이 나란히 서는 너비(패키지는 부모 800 — 화면 너비로는 832부터, 아래 1-2).

### 1. 잎이 직접 만든 것 · 잃은 것 · 패키지 지금 형태

#### 1-1. 웹 — 옮기기 전과 지금

데모 항목 상세 하나뿐이다(`app/(site)/(sample)/sample/items/[id]/page.tsx`). 웹에서 오른쪽 사이드 영역을 sticky로 한 곳은 git 이력 전체에서 이것 하나다(`git log -S "lg:sticky"` → e127508에서 넣고 b8d1c59에서 제거).

| | 옮기기 전(`b8d1c59^` — 2026-12-05 직전) | 지금(3161ad3) |
| --- | --- | --- |
| 두 열 | `grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:gap-12`(83줄) — **화면 1024(lg)부터** · 사이드 영역 **최대 416**(`minmax(0,26rem)` — 줄어들 수 있음) · 사이 48 | `DetailPage aside` 기본 `asideWidth` 320(89-113줄) — **부모 800(화면 832)부터** · 사이드 영역 **고정 320** · 사이 `--kui-sec`(그림에서 24) |
| 사이드 영역 겉 | `div.self-start rounded-(--card-radius) border border-separator p-5 md:p-6`(99줄) — 테두리 카드 | 겉 없음 — 앱 `CommandPanel`의 네이티브 `<section className="flex flex-col gap-5">`(`components/command/command-panel.tsx` 229-236)가 바로 사이드 영역에 |
| sticky | `lg:sticky lg:top-[calc(var(--kui-header-h,0px)+2rem)]`(99줄) — 헤더 높이 + **32** 아래에 붙음. 처음은 `lg:top-8`(e127508 · 2026-10-08), 헤더를 붙인 fafc290(2026-10-20 · D55-①)에서 헤더 아래로 내림 | 없음 — 패키지 `DetailPage` 사이드 영역 슬롯에 sticky가 없고, 내용이 `SummaryPanel`이 아니라 `isSticky`도 못 씀 |
| 헤더 | 제목 · 분류 · 설명이 **왼쪽 열 안**(사이드 영역 위 끝이 제목 줄과 나란함) | `header`가 두 열 **위**로 올라감(사이드 영역이 제목 아래에서 시작) |
| 내용 | 손님: `Alert`(로그인 안내) · 로그인: `RequestPanel` = 앱 `CommandPanel`(단위 고르기 라디오 카드 넷 · 옵션 둘 · 미리 알림 · 「신청하기」 버튼) | 같음(105-110줄) |

- 기록: 웹 `docs/decisions.md` 33줄 「상세 사이드 영역 416 따라옴 → 320」(D10 캡처 비교). 그림: `.captures/next-16.5/pages/sample_items_it-01-1280-light.jpg`(전 — 사이드 영역 808→1224 = 416 · 본문 56→760 = 704) ↔ `.captures/d11-after/pages/sample_items_it-01-1280-light.jpg`(뒤 — 사이드 영역 904→1224 = 320 · 본문 824)
- 억제 수: **0**(`kui-allow` 없음 — 잎이 320 · sticky 아님을 받아들임). G14와 같이 「억제 아님」인 누락 기능이다
- 데모 데이터에서는 옛 sticky가 **눈에 보이지 않았다**(추정): 1280 그림에서 본문 끝(약 570)이 사이드 영역 끝(약 916)보다 위라 두 열 행 높이 = 사이드 영역 높이 → sticky가 움직일 공간이 없음. sticky가 보이는 것은 본문이 사이드 영역보다 긴 실제 상품 · 신청 화면이다. 곧 데모에서 **실제로 잃은 것은 너비(416 → 320)와 카드 겉**이고, sticky는 「긴 본문에서 쓰려던 자리」를 잃은 것이다
- 옛 사이드 영역 높이(1280 그림에서 약 696)는 화면 800에서 헤더 60을 빼면 들어가지만, 검토 바(48)가 함께 붙어 있었다면 넘친다 — 옛 형태는 넘칠 때의 처리가 없었다(넘치면 아래 끝이 본문 끝까지 내려가야 보임 — 추정)

#### 1-2. 어드민 — 같은 패턴 없음

- 어드민은 옮기기 전에도 사이드 영역 **320 · sticky 아님**이었다: `git show 251f12c`(2026-12-01) — `lg:grid-cols-[minmax(0,1fr)_320px]` 두 곳 → `Split layout="aside" asideWidth={320}`. `git log -G "(lg|xl|md):sticky|isSticky"`에 사이드 영역 커밋 없음(셸 상단 바 · 사이드바만)
- 지금(811c1ef 사본): 데모 항목 상세 · 관리자 상세가 `DetailPage` 안에서 `Split aside 320` + `AsidePanel` + `SummaryPanel`(**`isSticky` 없음**)을 직접 컴포지션 — 이유는 G3(액션 슬롯 메뉴 버튼 · `kui-allow no-page-skeleton`)이지 G7이 아니다. 내 계정은 `DetailPage aside`(320)

#### 1-3. 패키지 지금 형태

**너비 선택지 · 쌓기**

| 값 | 어디서 | 두 열이 서는 너비 | 좁을 때 |
| --- | --- | --- | --- |
| `320`(기본) | `Split layout="aside"` → `grid-template-columns: minmax(0, 1fr) 320px`(`layout.css` 262-265) | `@container kui (min-width: 800px)` — 루트는 `.kui-grid-box`(`layout.css` 119-123). 페이지 `Container`가 좌우 `--kui-gut` 16을 빼므로 **화면 832부터** | 한 열 · **DOM 순서 = 본문 → 사이드 영역**(`Split`이 children 순서대로 셀을 그림 — `Grid.tsx` 125-129) |
| `256` | 같은 줄 `[data-aside="256"]`(266-268) | 같음 | 같음 |
| `half` | `Split layout="half"` → `repeat(2, minmax(0,1fr))`(270-273) · 사이드 영역은 `max-width: var(--kui-form-max)` 448(`templates.css` 30-33) | 부모 760(화면 792) | 같음 |

- 1280에서 본문 너비(페이지 1200 − 거터 32 = 1168, 사이 24): 320 → 824 · 256 → 888 · half → 열 564씩, 사이드 영역은 448로 **열 왼쪽에 붙고 오른쪽 116이 빔**(코드 읽기 — 추정)
- 너비 근거: 명세 40의 94 `Split asideWidth 256 · 320`(479줄) · 70 「두 열(본문 + 사이드 영역 320): 부모 800부터」(198줄) · 권고 기록 D10 ④ 「사이드 영역 `256 · 320 · half` — 억제 7곳이 쓰던 값 그대로(판정 값)」(452줄). **256의 출처 줄은 찾지 못했다**(70 209줄 「어드민 사이드바 256」 · 221줄 「나머지 기초 6은 256」은 다른 위치의 256) — 「확인 못 함」
- 너비 토큰: `--kui-panel-w` **400**(`ListDetailPage` 오른쪽 패널 — `templates.css` 156) · `--kui-form-max` 448 · `--kui-focus-max` 400. 416은 토큰에 없다

**sticky — `Panel`에 없고 `SummaryPanel`에만 있다**

- `Panel`(`Panel.tsx`)에는 sticky 속성이 없다. 명세 40의 48 Panel 「읽는 판」에도 없다
- sticky는 **`SummaryPanel isSticky`** 하나뿐이다(`SummaryPanel.tsx` 22-66 · `card.css` 111-116): `@container kui (min-width: 800px) { .kui-summary[data-sticky] { position: sticky; top: var(--kui-header-h) } }` — 위 틈 **0**. 패널이 `innerHeight − --kui-header-h`보다 길면 `data-sticky`를 떼어 sticky를 끔(`observeSize` + resize)
- 결정 기록(인용):
  - 명세 40의 54: 「따라옴: 두 열일 때만 `position: sticky; top: var(--kui-header-h)`(대런 1024 이상). 한 열이면 따라오지 않음」(256줄) · 「테스트: … 고정 헤더 아래에 붙음(헤더가 얇아진 뒤에도)」(264줄)
  - 05 정한 것 40 표 15 · 16: 「두 열이 선 너비(부모 800)부터. 판이 화면보다 길면 따라오지 않음」(286줄) · 카드 · 배치 54: 「따라옴은 `@container kui (min-width: 800px)`(Split 루트)이고, 판이 (화면 − 헤더)보다 길면 끔」(478줄)
  - 94 Split: 「칸은 줄 높이까지 늘어남」(05 480줄) — `DetailPage` 머리말 「칸은 줄 높이까지 늘어나 안의 판이 따라올(sticky) 자리를 가진다」(24줄) · `templates.css` 25-29(`.kui-split-cell > .kui-page-aside { flex: 1 0 auto }`). **공간은 이미 있고, sticky 대상을 「요약 패널 하나」로만 정해 둔 것**이다
- `Panel`에 sticky를 두지 않은 이유를 적은 결정 줄은 찾지 못했다(「확인 못 함」). 위 인용으로 보면 sticky는 54(요약 · 결제 금액 패널)의 동작으로만 정해졌다
- 쓰는 곳: 패키지 샘플 화면(`app/(sample)`)의 `DetailPage` 셋 모두 `isSticky`를 쓰지 않는다(상품 상세 `half` · 주문 상세 `SummaryPanel` sticky 없음). `isSticky`는 컴포넌트 페이지 데모(`app/(kui)/parts/_demos/summary-panel.tsx`)와 사용법(`_usage/card.ts` 151 · 162)에만. 두 잎도 0(grep)

**높이 변수와의 관계(G14와 겹치는 곳)**

- sticky 패널의 위 = `--kui-header-h`(헤더가 측정한 높이 · 큰 것). 위 밴드(`Banner strip` · `--kui-top-h`)는 흐름 안이라 빼지 않아도 됨
- 「패널이 길다」의 기준이 `innerHeight − 헤더`뿐이다 — **하단 고정 바(`--kui-float-h` · StickyBar)를 빼지 않는다**. 바 variant StickyBar는 화면 전체 너비 · z 30이라, 패널 아래 끝이 `화면 − 바`를 넘으면 sticky 패널의 아래(primary 버튼 위치)를 바가 덮는다(코드 읽기 — 추정)
- `page-vars.ts` `reveal()`(49-60)은 붙은(sticky · fixed) 요소 안의 포커스는 밀지 않는다(`isPinned`). sticky 패널 안 포커스가 화면 밖이면 문서를 밀어도 패널이 같이 움직이지 않으니 맞는 처리이고, 그래서 「길면 끔」이 포커스 가림을 막는 유일한 장치다
- 처음 그림(서버 렌더)에서는 `tall = false`라 `data-sticky`가 붙은 채 나온다 — 자바스크립트가 돌기 전 · 꺼졌을 때는 긴 패널도 sticky로 붙는다(코드 읽기 — 추정)

#### 1-4. 같은 패턴 훑기(웹 · 어드민)

- **직접 만든 두 열의 오른쪽 패널 너비**: 웹에 `DetailPage` · `Split`을 거치지 않은 「본문 + 오른쪽 패널」 직접 만든 그리드가 다섯 곳 더 있다 — `components/presets/w-l3/detail.tsx:95` 208(`13rem`) · `d-l1/home.tsx:34` 280(`17.5rem`) · `d-l3/home.tsx:36` · `d-l3/list.tsx:27` 296(`18.5rem`) · `d-l3/detail.tsx:26` **336**(`21rem` — `DetailPage` children 안에서 사이드 영역을 다시 만듦 · 명령 영역 겉은 `rounded bg-(--panel) p-3` 안 `bg-surface p-5`). 화면 1024(lg)부터 두 열 · sticky 없음
- 이것들은 억제 목록에 없다 — 컴포지션 린트 `no-arbitrary-width`가 `w-[…]` · `max-w-[…]` · `min-w-[…]` · `size-[…]`만 본다(`components/lint/assembly.ts` 283). `grid-cols-[…_21rem]`의 하드코딩 길이는 잡지 않는다. 직접 쓴 `sticky` 클래스를 보는 규칙도 없다(`components/lint` grep 0)
- 어드민: 직접 만든 두 열 · 직접 만든 sticky 모두 셸(상단 바 · 사이드바)뿐(811c1ef `components/shell/shell.tsx` 69 · 116)
- 곧 잎의 오른쪽 패널 너비는 **208 · 280 · 296 · 320 · 336 · 416**으로 흩어져 있었고, 패키지 열거형으로 들어온 것은 320 하나다. 이 가운데 무엇을 G7로 제거할지(프리셋 배치 — G4와 겹칠 수 있음)는 「확인 못 함」

### 2. 레퍼런스

#### 사이드 영역 너비

| 출처 | 값 | sticky | 좁을 때 |
| --- | --- | --- | --- |
| [Primer React — PageLayout](https://primer.style/product/components/page-layout/) · 소스 [`PageLayout.module.css`](https://github.com/primer/react/blob/main/packages/react/src/PageLayout/PageLayout.module.css) · [`PageLayout.tsx`](https://github.com/primer/react/blob/main/packages/react/src/PageLayout/PageLayout.tsx) | `Pane width` `small` · `medium`(기본) · `large` — 화면 768부터 240 · 256 · 256, **1012부터 256 · 296 · 320**(너비가 단계로 넓어짐) · 사용자 끌기(`resizable`)는 최소 256 · 그 밖은 `{min, default, max}` 객체 | **`sticky` 속성이 영역(Pane)에** 있다(기본 false) · `offsetHeader`(「Pushes a sticky pane down to make room for a sticky header」) · CSS: 768부터만 `position: sticky; top: var(--offset-header); max-height: 100vh` + 영역 `overflow: auto` · 넘치면 `tabIndex=0 role="region"` + 이름이 없으면 경고(소스 664 · 737-750) | 768 아래 sticky 없음 · `position="end"`는 본문 뒤(`order` 3), `start`는 앞 |
| Primer — [SplitPageLayout](https://primer.style/product/components/split-page-layout) · 소스 `SplitPageLayout.tsx` | `width` 기본 `large`(320) | `Pane sticky` **기본 true**(77-78줄) | 같음 |
| [Carbon for IBM Products — SidePanel 크기](https://cdn.jsdelivr.net/npm/@carbon/ibm-products-styles/scss/components/SidePanel/_side-panel-variables.scss) | **xs 16rem(256) · sm 20rem(320)** · md 30rem(480) · lg 40rem(640) · xl 65rem · 2xl 80rem | 옆 패널은 밀어내거나 덮는 패널(페이지 안 사이드 영역 아님) — 페이지 안 sticky 규칙은 찾지 못함(근거 없음) | — |
| [Carbon — 2x Grid](https://carbondesignsystem.com/elements/2x-grid/overview/) | lg 1056 · xlg 1312 · max 1584에서 16열 · 거터 32. 「Fixed panels … keep a static width … sit outside the responsive grid」 · 「side panels have a fixed width」 | 문서에 sticky 언급 없음 | — |
| [Shopify Polaris — Layout](https://github.com/Shopify/polaris/blob/main/polaris-react/src/components/Layout/Layout.module.css) · 변수 [`AppProvider/global.css`](https://github.com/Shopify/polaris/blob/main/polaris-react/src/components/AppProvider/global.css) 17-22 | 주 열 480–662 · **보조 열 240–320**(`--pg-layout-width-secondary-min/max`) · `oneThird` 바탕 240 · `oneHalf` 450 · 주:보조 = 2:1 | Layout CSS에 sticky 0(grep) | `flex-wrap: wrap` — 보조 열이 아래로 |
| [Every Layout — Sidebar](https://every-layout.dev/layouts/sidebar/) | `sideWidth`(정한 값 없음 — 내용 너비) · **`contentMin` 50%**(본문이 50% 아래가 되면 쌓임) · `noStretch` | 다루지 않음 | 미디어 질의 없이 본문 50% 임계값에서 쌓임 |
| [Atlassian — navigation-system layout](https://atlassian.design/components/navigation-system/layout/code) | `Panel`(앱 오른쪽 전체 높이 영역) 기본 320(1023 아래) · **400**(1024–1767) · 500(1768+) · 최소 320 · `PanelLayout` 기본 365 | Panel은 셸 영역이라 따로 스크롤(문서 sticky 아님) | 좁으면 덮개 |
| [Material 3 — canonical layouts(Android 개발 문서)](https://developer.android.com/develop/adaptive-apps/guides/canonical-layouts) | supporting pane: medium 반반 · **expanded 70 : 30** | — | compact는 「below the main content or inside a bottom sheet」 |
| [Radix Themes — Container](https://www.radix-ui.com/themes/docs/components/container) | 1 · 448 / 2 · 688 / 3 · 880 / 4 · 1136 — 사이드 영역 너비 값은 없음 | 없음 | — |

#### sticky · 접근성

| 출처 | 내용 |
| --- | --- |
| [WCAG 2.2 이해 문서 SC 1.4.10 Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) | 320 CSS px = 1280에서 400% 확대 · 높이 256 = 1024에서 400%. 고정 · 붙은 요소는 「significantly reduce the available space」 · 「It is strongly suggested that at smaller viewport sizes that such components are modified to have static positioning」(권고 기법 C34) |
| [WCAG 기법 C34 — media queries to un-fix sticky headers/footers](https://www.w3.org/WAI/WCAG22/Techniques/css/C34) | 「present content with sticky headers and footers when there is enough space」 — 예시는 **`@media (min-height: 480px)`일 때만 sticky** · 가로 놓인 폰은 static. 테스트: 1280×1024에서 확대 · 크기를 줄이며 풀리는지 |
| WCAG 2.2 [SC 2.4.11 Focus Not Obscured (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html) · [F110](https://www.w3.org/WAI/WCAG22/Techniques/failures/F110) | (G14 2절에서 읽음) 붙은 요소가 포커스를 **완전히** 가리면 실패. 사이드 영역은 본문과 다른 열이라 본문 포커스를 덮지 않음 — 걸리는 것은 ① 붙은 헤더 아래로 사이드 영역이 들어가는 것(위 틈) ② 하단 고정 바가 사이드 영역 아래 끝을 덮는 것 ③ 사이드 영역이 화면보다 길어 아래 부분에 포커스가 가도 보이지 않는 것 |
| [GOV.UK 기술 블로그 — sticky elements(2018)](https://technology.blog.gov.uk/2018/05/21/sticky-elements-functionality-and-accessibility-testing/) | (G14 2절에서 읽음) 「A safer use would be a sticky element positioned over an empty part of the page, or to have the content scroll in a way that it is never overlapped by the sticky element」 — 제 열에 선 사이드 영역은 이 「안전한 쓰임」에 든다 |
| [UMD Design System — Sticky columns](https://designsystem.umd.edu/components/sticky-columns) | 「works best when the non-sticky column contains longer content」 — 위 틈 · 좁은 너비 · 긴 열은 다루지 않음 |
| WAI-ARIA APG | sticky 열 패턴 없음(근거 없음). 사이드 영역은 `complementary`(aside) 또는 이름 붙은 `region` — 지금 `AsidePanel`(aside) · `SummaryPanel`(aside, Aside 안이면 section)이 이미 그 패턴 |

#### 정리 — 레퍼런스끼리 같은 것

1. **사이드 영역 너비는 256 · 320 언저리에 모인다** — Primer 256 · 296 · 320 · Carbon xs 256 · sm 320 · Polaris 보조 240–320. 320을 넘는 값은 셸 영역(Atlassian Panel 400)이나 덮는 패널(Carbon md 480)이고, **페이지 안 사이드 영역으로 416을 주는 곳은 없다**
2. **sticky는 열(배치 영역)의 속성이다** — Primer `PageLayout.Pane sticky` · `SplitPageLayout.Pane sticky=true`. 카드 · 패널 컴포넌트에 sticky를 두는 레퍼런스는 찾지 못했다(Polaris Card · Carbon Tile · Radix Card 모두 없음 — 근거 없음으로 적음)
3. **좁으면 sticky가 아니다** — Primer 768 아래 · C34 높이 480 아래 · 이 패키지 부모 800 아래
4. **열이 화면보다 길 때 두 가지** — Primer는 `max-height: 100vh` + 열 스크롤 + `tabIndex=0 role=region` 이름(포커스로 스크롤 가능), 이 패키지 05 40-16은 「길면 따라오지 않음」. 둘 다 「잘려서 못 닿는 아래」를 막는다
5. **좁은 너비 쌓기는 본문 → 사이드 영역**이 기본(Primer `end` · Polaris wrap · M3 「below the main content」). Primer만 `positionWhenNarrow start`로 앞에 둘 수 있다

### 3. 후보

너비와 sticky는 따로 고른다(조합 가능).

#### 3-1. 사이드 영역 너비

| | W가. 셋 유지(256 · 320 · half) | W나. 넷째 값 `400`(`--kui-panel-w`) | W다. Primer 패턴 단계(320 → 1024부터 400) |
| --- | --- | --- | --- |
| 무엇 | 지금 그대로. 더 넓은 사이드 영역은 `half`(최대 448) | `asideWidth: 256 \| 320 \| 400 \| "half"` — 값은 이미 있는 토큰(`ListDetailPage` 오른쪽 패널과 같은 너비) | `asideWidth: "wide"` — 부모 800–1023은 320, 부모 1024부터 400(Primer `large`가 768–1011 256 → 1012+ 320으로 넓어지는 패턴) |
| 1280 본문 | 824(320) | 744 | 744 |
| 1024 본문(부모 992) | 648 | 568 | 568 |
| 두 열 시작(부모 800) 본문 | 456 | **376**(부모의 47% — Every Layout `contentMin` 50%보다 좁음) | 456(320으로 시작) |
| 잎 원래(416)에 가까움 | −96 | −16 | 1024부터 −16 |
| 레퍼런스 | Primer · Carbon · Polaris가 모두 256 · 320 안 | 페이지 안 사이드 영역 400은 없음 — Atlassian 셸 Panel 400 · 패키지 안 선례(`--kui-panel-w`)뿐 | 단계는 Primer, 값 400은 W나와 같음 |
| 컴포지션 불안정 | 없음 | 값 하나 늘어남(열거형이라 숫자 너비는 여전히 tsc 오류) | 값 하나(이름형) — 두 열 임계값이 둘이 되어 그림 기준 조각이 늘어남 |

#### 3-2. sticky

| | 가. 템플릿이 사이드 영역 슬롯째 sticky로(`DetailPage asideSticky`) | 나. 패널마다(`Panel isSticky` — `SummaryPanel` 것을 `Panel`로 넓힘) | 다. 없음 유지(`SummaryPanel isSticky`만) |
| --- | --- | --- | --- |
| API | `DetailPage`에 `asideSticky?: boolean`(기본 false — Primer `PageLayout.Pane`와 같은 기본). 템플릿이 사이드 영역 안쪽 래퍼 하나를 sticky로 함 — 사이드 영역 안의 패널이 여럿이어도 한 덩어리 | `PanelProps`에 `isSticky?: boolean` — 어느 `Panel`이든 | 그대로. 잎은 내용을 `SummaryPanel`로 감쌀 때만 sticky |
| 규칙(가 · 나 같음) | 두 열일 때만(부모 800 · half는 760) · 위 = `--kui-header-h` + 틈(판정 3) · 사이드 영역이 (쓸 수 있는 높이 − 헤더 − 틈 − 하단 바)보다 길면 끔(05 40-16을 그대로 · 하단 바는 G14 가의 `--kui-screen-h`로 함께) | 같음 | 지금 규칙(위 틈 0 · 하단 바 안 뺌) |
| 잎 원래 모양(416 sticky)에 | **sticky 되찾음** — 앱 `CommandPanel`(app section)을 그대로 넣어도 됨. 카드 겉은 잎이 `Panel as="div"`로 래퍼(옛 겉과 같은 역할) | 되찾음 — 단 `CommandPanel`을 `Panel isSticky`로 감싸야 함 | 못 찾음 — `SummaryPanel`은 `title` 필수 · 제 `h2`를 그려 `CommandPanel`의 `h2`와 제목이 둘 |
| 컴포지션 불안정(아무 패널이나 sticky) | **막음** — sticky 위치는 상세 템플릿의 사이드 영역 하나. 본문 열 · 목록 · 폼 패널은 sticky가 될 길이 없음 | **열림** — 본문 패널 · 목록 패널도 sticky 가능. 한 사이드 영역에 패널 둘을 sticky로 하면 같은 `top`에 **겹쳐 올라탐**(sticky 형제는 서로를 밀지 않음 — 추정) | 막음(지금처럼) — 대신 sticky가 필요한 잎은 직접 쓴 `sticky`로 억제(린트가 못 잡음 — 1-4) |
| 레퍼런스 | Primer `Pane sticky` · `SplitPageLayout` · GOV.UK 「empty part of the page」 | 패널 · 카드에 sticky를 두는 레퍼런스 없음(근거 없음) | 05 40-16 · 54(지금 결정) |
| `SummaryPanel isSticky`와 | 겹침 — 템플릿 사이드 영역이 sticky면 안의 `isSticky`는 움직일 공간이 없어 효과 없음(추정). 제거할지 · `Split`을 바로 쓰는 곳(어드민 G3 억제)용으로 남길지가 설계 판정 | `Panel`로 합쳐짐 | 그대로 |
| 바꿀 곳(추정) | `DetailPage.tsx` · `templates.css`(래퍼 sticky · 임계값) · 긴 패널 측정(`SummaryPanel` 것을 공용 훅으로) · 계약 · 사용법 · 매니페스트 · 형 테스트 | `Panel.tsx` · `card.css` · 계약 · 사용법 · 매니페스트 | 없음 |

#### 3-3. 높이가 모자랄 때(가 · 나 공통)

| | H가. sticky 끔(지금 05 40-16) | H나. 최대 높이 + 제 스크롤(Primer) |
| --- | --- | --- |
| 형태 | 사이드 영역이 길면 문서와 함께 흐름 | `max-height: 쓸 수 있는 높이 − 헤더 − 틈 × 2` · `overflow: auto` · 넘칠 때 `tabIndex=0 role="region"` + 이름 |
| 스크롤 | 하나(문서) | 둘(문서 + 사이드 영역) — 휠 · 터치가 사이드 영역 끝에서 문서로 넘어감 |
| 포커스 | 문서가 밀어 보여 줌(이미 됨) | 영역 안 포커스는 영역이 스스로 스크롤 · 영역 자체가 Tab 자리 하나 늘어남 |
| 낮은 화면(C34) | 길면 저절로 풀림. JS 전 · 꺼짐에는 붙은 채 나옴(1-3) → CSS 받침 `@media (min-height: 480px)`(C34 값)을 함께 두면 막힘 | 영역이 낮은 화면에서 아주 작아짐(360 높이 − 헤더 64 − 틈 → 약 260 — 추정) |
| 레퍼런스 | 05 40-16 · GOV.UK | Primer PageLayout |

### 4. 권고

**너비 W가(셋 유지) + sticky 가(`DetailPage asideSticky`) + 높이 H가(길면 끔 · C34 받침)** 를 권고한다.

1. **sticky는 열의 속성이다.** 레퍼런스 가운데 sticky를 둔 곳(Primer)은 모두 배치 영역(`Pane`)에 둔다. 이 패키지도 이미 「칸은 줄 높이까지 늘어나 따라올 자리를 가진다」(`DetailPage` 24줄 · 05 94)로 공간을 템플릿에 만들어 두었고, 빠진 것은 「무엇이 sticky인가」를 템플릿이 정하는 한 줄이다. 나(패널마다)는 원칙 1(시스템이 정하고 화면이 따른다)에 어긋나 아무 패널이나 sticky가 되고, 한 사이드 영역 안 패널 둘이 겹치는 새 결함 패턴을 연다
2. **잎이 잃은 것을 되찾는다.** 가는 앱 컴포넌트(`CommandPanel`)를 감싸지 않고 sticky로 하므로 웹 데모 · 프리셋 명령 영역이 그대로 들어간다. 다는 `SummaryPanel`의 제목 형태 때문에 웹 명령 영역에 쓸 수 없어, sticky가 필요한 잎은 다시 직접 쓴 `sticky`로 우회한다(지금 린트가 못 잡는 패턴 — 1-4)
3. **너비는 레퍼런스가 모인 곳에 둔다.** 페이지 안 사이드 영역은 Primer · Carbon · Polaris 모두 256 · 320 안이고 416을 주는 곳은 없다. 웹 명령 영역은 320에서 넘침 없이 들어간다(그림 `d11-after` — 라디오 카드 설명 한 줄 · 버튼 꽉). 넓은 구매 영역은 이미 `half`(최대 448 · 70 화면3 판정)가 있다. 400을 더하면 두 열 시작 너비에서 본문이 부모의 절반 아래로 떨어진다(W나 376 — Every Layout `contentMin` 50%와 어긋남). 다만 「잎 원래 모양에 얼마나 가까운가」는 사람이 그림으로 볼 일이라 W나 · W다를 판정 그림에 함께 그린다
4. **길면 끄는 지금 결정(05 40-16)을 템플릿으로 올린다.** 한 스크롤을 지키고(제 스크롤 영역은 Tab 자리 · 휠 스크롤이 늘어남), 하단 바를 높이 측정에 넣으면 G14 가(`--kui-screen-h`가 하단 바를 뺌)와 같은 식 하나로 끝난다. 자바스크립트 전 · 꺼짐에는 C34의 `min-height: 480px` 받침으로 낮은 화면에서 풀리게 한다

구현 때 사람이 정할 것(설계 판정 — 모양 아님):

- `SummaryPanel isSticky`의 거취 — 제거(sticky 길을 템플릿 하나로 · 패키지 샘플 화면 · 두 잎 쓰는 곳 0) / `Split`을 바로 쓰는 화면용으로 남김(어드민 G3 억제가 풀리면 쓰는 곳이 없어짐)
- 긴 패널 측정의 기준 — `innerHeight`(지금) / `--kui-screen-h`(G14 가 뒤 — 하단 바가 빠진 높이)
- 다시 생기지 않게 막는 검사: ① 컴포지션 린트 `no-arbitrary-width`가 `grid-cols-[…]` · `grid-template-columns`의 하드코딩 길이(rem · px)도 잡게(1-4 웹 다섯 곳 — 위반 주입은 `lg:grid-cols-[minmax(0,1fr)_26rem]` 한 줄 → 실패 → 원복 → 통과) ② 직접 쓴 `sticky`(`sticky` · `lg:sticky` 클래스 · `position: sticky` 스타일)를 패키지 밖에서 잡는 규칙(억제 이유 필수) ③ 브라우저 테스트: 긴 본문 + `asideSticky`에서 내린 뒤 사이드 영역 위 = 헤더 아래 + 틈 · 긴 사이드 영역이면 sticky 아님 · 바가 사이드 영역 primary 버튼을 덮지 않음 — 주입은 「긴 패널 측정을 끔」 → 실패

### 5. 근거 없음 · 확인 못 함

- **근거 없음**: 패널 · 카드 컴포넌트에 sticky를 두는 디자인 시스템(Polaris Card · Carbon Tile · Radix Card · Primer Box 모두 없음 — 후보 나의 근거가 없음). sticky 사이드 영역의 위 틈 값(Primer `offsetHeader`는 앱이 정함 · 잎 32 · 패키지 0 — 레퍼런스에 수가 없음). 416 너비(어느 레퍼런스에도 없음 — 잎 `26rem`의 출처는 커밋 e127508에 적혀 있지 않음). Carbon의 페이지 안 sticky 쓰는 규칙(2x Grid · side panel 문서에 sticky 언급 없음 — 검색으로도 못 찾음). WAI-ARIA APG의 sticky 열 패턴
- **확인 못 함**: 256의 결정 출처 줄(명세 40 479줄에 값만 있음) · `Panel`에 sticky를 두지 않은 이유를 적은 결정 줄 · M3 공식 지침(m3.material.io)의 supporting pane 고정 너비(dp — 본문을 못 읽음 · Android 개발 문서의 70:30만) · Carbon for IBM Products 사용 지침 본문(「IBMers only」 — 크기 값은 SCSS로 읽음) · Atlassian 페이지 안 사이드 영역(`Aside`) 컴포넌트 유무(지금 문서에는 셸 `Panel`만)
- **확인 못 함(측정하지 않음 — 추정)**: 옛 잎 sticky가 데모 데이터에서 보이지 않았다는 것(그림 좌표로 짐작) · 옛 사이드 영역이 검토 바와 함께일 때 넘쳤는지(캡처 화면 높이를 모름) · `half` 사이드 영역이 열 왼쪽에 붙어 오른쪽이 비는 것 · sticky 형제 둘의 겹침(후보 나) · `SummaryPanel`이 처음 그림에서 길어도 붙은 채 나오는 것 · 헤더가 얇아질 때 긴 패널 측정이 다시 도는지(`--kui-header-h`가 바뀌어도 `observeSize`는 패널만 봄)
- **확인 못 함**: 1-4 직접 만든 두 열 다섯 곳(프리셋 배치)을 G7로 제거할지 G4(배치 컴포넌트)로 제거할지 — 원문 G7 「잎에서」 셀은 데모 상세 하나만 적었다
- 원문 밖이지만 걸린 것: 웹 사이드 영역이 잃은 **카드 겉**(테두리 · radius · 안쪽 여백) — sticky · 너비와 따로, 잎이 `Panel as="div"`로 감싸면 되나 손님 `Alert`를 패널 안에 두면 F2(서피스 안 서피스)에 걸린다. 그리고 옛 형태는 제목이 왼쪽 열 안이라 사이드 영역 위 끝이 제목과 나란했는데 지금 템플릿은 헤더가 두 열 위다 — 이것은 D10 ④ 템플릿 판정(영역 순서)에서 다룰 일이라 후보에 넣지 않고 적기만 함

### 판정 항목과 그리는 법

#### 사람이 판정할 모양

| # | 항목 | 고를 것 | 권고 |
| --- | --- | --- | --- |
| G7-1 | 사이드 영역 너비 | 셋 유지(320) / 400 더함 / 단계(320 → 1024부터 400) / 448(`half` 사이드 영역 너비를 두 열 사이드 영역으로) — 잎 원래 416을 비교 기준으로 나란히 | 셋 유지 |
| G7-2 | sticky 위치 | 가 템플릿 사이드 영역 슬롯째 / 나 패널마다 / 다 없음 | 가 |
| G7-3 | 따라올 때 위 틈 | 0(지금 `SummaryPanel`) / 12(`scroll-padding-top`과 같은 줄 — 114) / `--kui-sec`(페이지 위 여백과 같음 · 보통 밀도 32 = 잎 `2rem`) | `--kui-sec`(잎 원래와 같고 새 값이 아님) — 그림으로 판정 |
| G7-4 | 높이가 모자랄 때 | sticky 끔 / 최대 높이 + 제 스크롤 | sticky 끔 |
| G7-5 | `half`에도 sticky | sticky(부모 760부터) / sticky 아님 | 그림으로 판정(상품 상세 구매 영역 — 70 화면3) |
| G7-6 | 좁은 너비 사이드 영역 위치 | 본문 아래(지금 · Primer `end` · M3) / 본문 위(Primer `positionWhenNarrow start`) | 본문 아래 |
| G7-7 | 하단 고정 바와 함께 | 긴 패널 측정에서 바 높이를 뺌(G14 가와 한 식) — 그림은 바가 primary 버튼을 덮는 지금 형태와 뺀 형태 | 뺌(설계 판정 · G14와 함께) |

#### 판정 페이지에서 지금 컴포넌트로 그리는 법

위치: 묶음 1과 같은 판정 페이지 `/gap/g7`(검토 모드만). `app/gap/[slug]/slugs.ts`의 `GAP_SLUGS`에 `"g7"` · `gap-demo.tsx`에 분기 하나 · 새 파일 `app/gap/[slug]/g7.tsx` · 이음 CSS는 `app/gap/gap.css`에 `.demo-gap-*`(G14처럼 오버라이드하는 줄은 `kui-allow overrides: 판정 쪽 후보 흉내 — 판정 뒤 제거한다` 주석).

컴포넌트 조합(모든 후보 같은 레이아웃):

- `NextNavLocation` > **`SiteFrame`**(brand · nav · navTitle · footer — 셸은 G7 범위가 아니라 지금 템플릿 그대로. 헤더가 `--kui-header-h`를 적어야 위 틈이 맞음) > 래퍼 `div.demo-gap-w[data-w]` > **`DetailPage`**(`header={{ title: "데모 항목 01", description, meta: "분류 1", parentLink }}` · `asideWidth`는 `w`가 256 · 320 · half면 그 값, 그 밖은 320을 주고 이음 CSS가 너비를 바꿈)
- 본문(children): `Panel title="위치별 단위"` + 단위 행 넷(`StatusBadge`) — `long=1`이면 그 아래 `Panel` 열 개(본문이 사이드 영역보다 길어 sticky가 보이게)
- 사이드 영역(aside): `content=command` → `Panel as="div"` 안에 제목 `h2 신청하기` · `RadioGroup`(보기 넷 · 설명 붙음 — 잎 라디오 카드 흉내) · `SegmentedControl`(기한 있음 · 없음) · 안내 `p` · `Button fullWidth 신청하기`(잎 신청 영역 높이 약 700 — 1280 그림) / `content=two` → 위 패널 + `ActivityPanel`(패널 둘 — 후보 나의 겹침을 보임) / `content=tall` → 보기 여덟(화면보다 긴 사이드 영역)
- `bar=1` → `StickyBar position="fixed"`(G14 g14.tsx 「견적 요청」 바 그대로)

질의(모르는 값은 첫 값):

| 질의 | 값 | 흉내 |
| --- | --- | --- |
| `w` | `320` · `256` · `half` · `400` · `448` · `416` · `step` | 앞 셋은 `asideWidth` 그대로. 나머지는 `@container kui (min-width: 800px) { .demo-gap-w[data-w="400"] .kui-split[data-layout="aside"]:not([data-single]) { grid-template-columns: minmax(0, 1fr) var(--kui-panel-w) } }` 형식(448은 `var(--kui-form-max)` · 416은 `416px` — 잎 원래 비교 기준 · `step`은 800–1023 320 · `@container kui (min-width: 1024px)`부터 400) |
| `follow` | `none` · `frame` · `panel` | `frame`(가): 사이드 영역 내용 전체를 `div.demo-gap-follow` 하나로 래퍼 · `panel`(나): 사이드 영역 안 패널마다 `div.demo-gap-follow`로 래퍼 · `none`(다): 감싸지 않음. CSS `@container kui (min-width: 800px) { .demo-gap-follow[data-on] { position: sticky; top: calc(var(--kui-header-h) + var(--_gap)) } }`(`half`면 760). `.kui-split-cell > .kui-page-aside`가 이미 행 높이까지 늘어나므로 래퍼만 붙이면 sticky(`SummaryPanel`과 같은 위치) |
| `top` | `sec` · `0` · `12` | `.demo-gap-follow[data-top="sec"] { --_gap: var(--kui-sec) }` · `0` · `12px` |
| `tall` | `off` · `scroll` | `off`: 페이지가 래퍼 높이를 측정해(`SummaryPanel` 측정과 같은 식에 `--kui-float-h`를 더 뺌) 길면 `data-on`을 뗌 · `scroll`: `max-height: calc(var(--kui-screen-h) - var(--kui-header-h) - 2 * var(--_gap)); overflow: auto` + 넘칠 때 `tabIndex={0} role="region" aria-label="신청 칸"` |
| `narrow` | `end` · `start` | `start`: `@container kui (max-width: 799.98px) { .demo-gap-w[data-narrow="start"] .kui-split > .kui-split-cell:last-child { order: -1 } }` |
| `content` · `long` · `bar` | 위 「컴포넌트 조합」 | — |

찍는 너비 · 높이 · 스크롤 위치(라이트 · 다크 — 묶음 1과 같이):

| 화면 | 보는 것 | 스크롤 |
| --- | --- | --- |
| 360×800 | 쌓기 순서(G7-6) · sticky 아님 | 0 · 사이드 영역 헤더가 화면 위에 올 때 |
| 800×800 | **아직 한 열**(부모 768 < 800) — 두 열 임계값 | 0 |
| 1024×768 | 두 열 시작 근처 본문 너비(G7-1 — 320 648 · 400 568 · 448 520 · 416 528(잎 원래 · 사이 48이면)) · `step`이 400으로 바뀌는 위치 | 0 · 600 |
| 1280×800 | sticky(G7-2 · 3 · 5) — `long=1` | 0 · 600(사이드 영역이 헤더 아래에 붙음) · 문서 끝(푸터가 보이며 사이드 영역이 풀려 올라감) |
| 1280×480 | C34 임계값 · 긴 패널(G7-4) — `content=command`가 넘침 | 0 · 400 |
| 1280×800 + `bar=1` · `content=tall` | 바가 사이드 영역 primary 버튼을 덮는지(G7-7) | 600 |

- 1440은 1280과 같은 그림이라 뺀다(페이지 최대 1200 — `--kui-page-max`)
- 패널 둘 겹침(후보 나)은 `follow=panel&content=two&long=1` · 1280×800 · 스크롤 600 한 장이면 보인다
- 그림 수(추정): 후보 조합을 판정 항목마다 따로 고르게 나누면 G7-1 7값 × 3너비(800 · 1024 · 1280) · G7-2 3 × 1280 스크롤 3 · G7-3 3 · G7-4 2 × 2높이 · G7-5 2 · G7-6 2 × 360 · G7-7 2 — 라이트 · 다크 곱해 약 100장(묶음 1의 98장과 비슷)

---

## 묶음 3 권고 한눈에

| 누락 기능 | 권고 | 걷히는 잎 억제 · 잎에 미치는 것 | 사람이 판정할 모양 |
| --- | --- | --- | --- |
| G8 `StatTiles` 글 값 | 가 닫힌 패턴 — `StatTile.value`를 `number \| string \| null`로 넓히고 글 값에는 단위 · 「전체의 n%」를 형으로 막음 · 크기는 숫자와 같은 `--kui-t` · 긴 글은 줄바꿈(Ant Design Statistic) | 억제 0(잃은 모양) — 웹이 등급 타일을 숫자 행 밖 `Panel`로 뺀 3곳이 숫자 행 안으로 돌아옴 | 글 값 형태 · 글 값 크기 · 긴 글 값 · 단위와 몫 · 웹 등급 위치 |
| G9 `dateText` | 가 형식 열거형 — `dateText(value, { style: "numeric" \| "monthDay" \| "long", weekday?, today? })` + `dateTimeText` · ICU 없이 계산 · 요일 낱말은 문구 파일 · 기본은 지금 「2026.10.12」 | 억제 0 — 웹 직접 계산 두 함수(13곳) · 어드민 `lib/format.ts` 날짜 둘이 패키지로 | 형식 수 · 요일 · 괄호 앞 띄움 · 연도 · 위치마다 형식 · `<time>` 래퍼 · 어드민 숫자 형식 · 날짜+시각 |
| G10 `ProductCard` 그림 비율 | 가 그리드가 하나를 정함 — `CardGrid photoRatio`(기본 1:1 · 여섯) · 그리드 밖 카드는 카드 `ratio` · 세로 이미지 영역은 사진 · media 모두 그 비율(Shopify Dawn · 결정 116 기본 1:1 유지) | 억제 0(잃은 모양) — 웹 프리셋 2:3 표지 · 데모 16:9가 1:1 이미지 영역에 들어간 것을 되찾음 | 비율 정하는 위치 · 열 비율 · 기본 비율 · 세로로 긴 셀 · 안 그림과 이미지 영역이 다를 때 · 가로 형태 |
| G11 문서째 다시 열기 | 나 동작 버튼 — `CommandResult`에 `reload: true` · `ReloadButton` 공개(`window.location.reload()`) · 근거 Carbon 「Do not use links for actions」 · APG | 억제 0 — 웹 네이티브 `<a>` 둘 · 직접 만든 링크 클래스가 걷힘(모양은 글 링크 → 테두리 작은 버튼) | 요소 · 누르면 하는 일(동작) · 위치 · 글 · 버튼 스타일 · 「다시 시도」와 함께 |
| G12 `Scope mode="dark"` | 가 — `themeToCss`가 앱이 고른 루트 선택자를 받아 라이트 · 다크 값을 `<html>`과 스코프 두 형식으로 `kriedombu.theme` 레이어에 냄 + `<html>`에만 묶은 테마 블록을 잡는 잎 검사(Radix · Primer · Atlassian · Polaris 패턴) | 억제 0 — 웹 `build-themes.mjs` 직접 쓴 선택자 · `check-tokens.mjs` 맞댐이 바뀜 · 어드민은 문제 없음(계산) | 스코프 모드가 따를 값 · 앱 테마 거는 길 · 겹친 스코프 가까움 · 스코프 바탕 칠 · 짙은 패널 바탕(G6-4와 함께) · 막는 검사 |

원문과 실물이 다른 것(조사로 드러남 — 원문 줄은 그대로 두고 여기 적는다):

- G9 원문 「웹 「2026.10.12」 꼴로」 — 웹은 바꾸지 않고 「10월 12일 (월)」을 직접 계산으로 지켰다. 그 계산이 두 곳(`kit.ts` 169-177은 괄호 앞 띄움 · `format.ts` 15-19는 붙임)이고 어드민도 「2026-10-21 09:00」을 직접 계산한다(D11 사용자 결정) — 지금 화면의 날짜 · 시각 형식이 다섯
- G12 원문 「패키지 기본 다크가 나옴」 — 이 레포 데모에서만 맞고, 웹에서는 HeroUI 기본 다크 35개와 페이지 모드 값 53개가 섞인다(페이지가 라이트이면 고른 칸 글 대비 1.11 · 올린 칸 1.20 — 계산 · 측정하지 않음)

조사에서 드러난 결함 · 구멍(구현 버전에서 원인 패턴으로 묶어 고친다 — 측정하지 않은 것은 확인 필요):

1. `dateText`가 시각이 든 ISO를 넣으면 빈 글을 냄(node로 확인)
2. 이름 테마에서 다크 페이지 안의 `Scope mode="light"`가 다크로 나옴(계산 — G12와 원인 패턴이 같음)
3. 잎의 `<a href={usePathname()}>` 「새로고침」이 질의 · 조각을 버려 다른 주소로 감(코드 읽기 — G11)
4. 린트 구멍: 직접 계산한 날짜 · 네이티브 `<a>`에 직접 만든 링크 스타일 · 직접 만든 카드 그리드(`grid-cols-N` — 웹 프리셋 6곳) · `Panel` 제목에 값을 넣은 숫자 타일 · 「상품 사진은 한 화면에서 비율 하나」(기초 5) 검사 없음


---

## G8 · G10 조사 요약

| 누락 기능 | 권고 | 걷히는 잎 억제 | 사람이 판정할 모양 |
| --- | --- | --- | --- |
| G8 `StatTiles` 글 값 | 가 닫힌 패턴 — `StatTile.value`를 `number \| string \| null`로 넓힘. 글 값에는 단위 · 「전체의 n%」를 붙이지 않음(형으로 막음) · 숫자와 같은 값 영역(`--kui-t` 700) · 본문색 · 줄바꿈(자르지 않음) | 억제 아님 — 웹이 등급 타일을 숫자 행 밖 `Panel`로 뺀 것(3곳)을 숫자 행 안 한 타일로 되돌림 | 글 값을 받는 형태 · 글 값 크기 · 긴 글 값 · 단위와 몫 · 웹 등급 위치 |
| G10 `ProductCard` 그림 비율 | 가 그리드가 하나를 정함 — `CardGrid photoRatio`(기본 1:1 · `PhotoRatio` 여섯) + 그리드 밖 카드는 카드 `ratio`(`variant` · `cardVariant`와 같은 짝) · 세로 이미지 영역(`photo` · `media` 모두)이 그 비율 · 가로 형태는 지금 그대로 | 억제 아님 — 웹 프리셋 2:3 표지가 1:1 이미지 영역에 들어간 것 · 데모 16:9가 말없이 1:1이 된 것을 되찾음 | 비율을 정하는 위치 · 열 비율 · 기본 비율 · 세로로 긴 이미지 영역 · 안 그림과 이미지 영역이 다를 때 · 가로 형태 |

G8 · G10 모두 잎 억제(`kui-allow`)는 0이다. 둘 다 옮기면서 **모양을 잃은 것**이다(G3 「등록」 「초대」 아이콘과 같은 종류).

조사에서 드러난 구멍(아직 린트를 돌려 검사하지 않음 — 확인 필요):

1. 기초 5 「상품 사진 비율은 한 화면에서 하나」(`docs/기초-나머지.md:11`)를 지키는 검사가 없다. `components/testing` · `components/lint`에서 비율을 보는 줄을 찾지 못했다(grep). 세로 `media`가 늘 1:1이라 지금은 저절로 지켜질 뿐이다
2. 웹 프리셋 카드 그리드 6곳이 `CardGrid`가 아니라 직접 만든 그리드 `ul.grid grid-cols-N`이다(`d-l1/list.tsx:63` · `d-l1/detail.tsx:80` · `d-l3/list.tsx:67` · `d-l3/detail.tsx:104` · 데모 `kit/card` · `save-share`). 임의 값이 아니라서 `no-arbitrary-width`에 걸리지 않는다. G7 구멍 3(`grid-cols-[…]`)과 같은 원인 패턴 「배치 컴포넌트 대신 직접 만든 그리드」다
3. `Panel`의 `title`에 값을 넣어 숫자 타일처럼 쓴 것(웹 등급)은 린트 · 렌더 검사 어디에도 걸리지 않는다(추정 — 검사하지 않음)

---

## G8 — `StatTiles`에 글 값(등급) 슬롯이 없음 (조사 · 2026-12-07)

- 원문(`docs/D10-옮기기-누락-기능.md` 32줄): 「G8 | `StatTiles` | 글 값(등급) | 웹 Panel로 나눔」
- 읽은 곳: kriedombu-ui `master` 40b1717(`components/card/StatTiles.tsx` · `components/styles/card.css` 468-610 · `components/copy/ko.ts` 19 · 323-326 · `contract/openapi.yaml` 3365-3374 · `app/(kui)/parts/_usage/card.ts` 106-121 · `components/manifest/components/StatTiles.json` · `components/lint/assembly-fields.ts` 48 · 69 · `components/table/DetailList.tsx` · `docs/명세/40-카드-사진-배치-차트.md` 177-206 · `docs/decisions.md` 61 · `app/(kui)/parts/_demos/stat-tiles.tsx`). 웹 보일러플레이트 `master` 3161ad3(읽기만 — 옮기기 전 형태는 `git show b8d1c59^` · `98f27d2^`). 어드민 811c1ef 사본(읽기만)
- 이 글은 **코드 · 커밋을 읽고 한 판단**이다. 브라우저로 측정하지 않았다
- 쓰는 말: **글 값** = 숫자가 아닌 값(등급 「플러스」 · 상태 「정상」). **닫힌 패턴** · **열린 슬롯**은 G1 섹션과 같은 뜻

### 1. 잎이 직접 만든 것 · 잃은 것

억제는 0이다(`kui-allow` 없음 — grep으로 셈). 웹이 숫자 타일 행에서 등급 타일을 빼 행 밖 `Panel`로 옮겼다. 모양을 잃은 것이다.

| # | 어디(웹 3161ad3) | 옮기기 전(커밋) | 지금 | 잃은 것 |
| - | --- | --- | --- | --- |
| 1 | `app/(site)/(sample)/sample/me/page.tsx:193-232` `Summary` | `b8d1c59^` 같은 파일 198-243: 직접 만든 타일 셋 `dl.grid sm:grid-cols-3`. 진행 중 · 종료 임박은 값이 `text-2xl font-bold tabular-nums`이고 **등급 타일은 값 「{이름} · {등급}」을 `text-lg font-bold`**(한 단계 작게 · 고정폭 숫자 없음)로 그림. 보조 글은 「기한 없음 · 제한 단위까지 신청할 수 있어요」 | `StatTiles` 둘(197-219) + 그 아래 `Panel title="등급 — 이름 · 플러스" headingLevel={2} description=…`(222-230). 주석 221 「등급은 글 값이라 StatTiles(숫자 값만) 자리가 없다 — 판(Panel)으로(누락 기능 목록)」 | 한 행 셋 → 타일 둘 + 패널 하나. 등급이 **제목**(h2 · `--kui-s`)이 되어 숫자 타일과 위계가 달라짐 · 이름 「등급」과 값이 제목 한 줄로 붙음 |
| 2 | `components/presets/parts.tsx:307-333` `StatCards`(쓰는 곳 `d-l1/me.tsx:35` · `d-l3/me.tsx:64`) | `98f27d2^` `parts.tsx:336` `StatCards`: 직접 만든 타일 넷 `dl.grid grid-cols-2 lg:grid-cols-4`. **넷 모두 값이 `text-2xl font-bold tabular-nums`** — 등급도 같은 크기(형 `stats.value: string` — `types.ts` 옛 248) · 데이터는 `load.ts`에서 등급을 넷째 타일로(옛 727-735) | `StatTiles` 셋 + `tier &&` `Panel title="등급 — 플러스" description=…`(`types.ts:251-254`에 `tier`를 따로 · `load.ts:730-740`) | 넷째 타일이 패널로 빠짐 · D-L3 주석(`d-l3/me.tsx:3` 「흰 요약 숫자 칸 넷」)과 어긋남. D-L3는 헤더(`person.badge` = 등급 — `load.ts:699`)에도 등급이 있어 **같은 글이 두 번** 나옴 |

- 옮기기 전 형태가 둘이었다. 데모는 **글 값을 한 단계 작게**, 프리셋은 **숫자와 같은 크기**로 그렸다. 어느 쪽도 판정을 받은 기록은 없다(웹 `docs/decisions.md` · 시안 대장에서 찾지 못함)
- 웹이 바꾼 커밋: `98f27d2`(2026-12-05 「프리셋 화면 — … 판을 패키지로」) · `b8d1c59`(같은 날 「샘플 화면 — … StatTiles · Panel …」)
- 어드민(811c1ef): `app/(admin)/page.tsx:74` `StatTiles label="상태별 건수"` — 넷 모두 숫자 · `href` · `tone`. 글 값 타일은 없다. 금액은 `TrendCard` 안 `DetailList`(`_dashboard/trend-card.tsx:81-88`)로, 명세 52 「매출 칸은 48 + 값 텍스트 + 44」(40:205)대로다 — 같은 패턴 없음

### 2. 패키지 지금 형태

- 형(`components/card/StatTiles.tsx:13-33`): `StatTile = { id; label: string; value: number | null(null이면 「—」); unit?: string(기본 「건」 — ko.ts 324); hint?: ReactNode; href?: string; tone?: StatusTone }` · `StatTilesProps = { label: string; tiles: readonly StatTile[]; total?: number; formatValue?: (n: number) => string(기본 쉼표) }`. 계약은 `openapi.yaml:3365-3374`와 같다
- 그리기(`:46-81`): 이름(링크 형태는 `StatusBadge tone icon={null}` · 읽기 형태는 `span.kui-stat-label`) → 사이 빈칸 → `span.kui-stat-value`(`formatValue(값)` + `span.kui-stat-unit`) → `hint` → `total`이 있으면 「전체의 n%」(`:47-50`)
- 두 형태(`:83-123`): 링크 타일이 없으면 읽기 형태 `ul.kui-stat-read > li > PanelFrame(.kui-panel.kui-stat-panel)` · 하나라도 있으면 한 패널 `ul.kui-stat-tiles > li.kui-stat-cell > a|div.kui-stat-link`
- 모양(`card.css`): 값 `--kui-t` · `--kui-weight-title` · `tabular-nums` · `overflow-wrap: anywhere`(565-573). 단위 · 보조 글 `--kui-x` · `muted`(574-589). 읽기 형태 그리드 `auto-fill minmax(min(100%, 240px), 1fr)` · 사이 16(590-597). 링크 형태 열은 1 → 부모 560부터 2 → 900부터 4(468-492)
- 사용법(`_usage/card.ts:106-121` · 매니페스트 같음): when 「건수 · 금액을 크게 보일 때」 · avoid 「추이는 Bars · 이름과 값 여럿은 DetailList」. 명세 52(40:177-206) 「하는 일: 건수 · 금액을 크게 보입니다」
- 컴포지션 린트: `StatTiles`는 직접 만든 「통계 타일」을 바꾸는 컴포넌트이다(`assembly-fields.ts:69`). 직접 만든 통계 타일은 `no-hand-surface`가 잡는다. 그래서 글 값이 있는 잎에 남는 길은 「Panel로 뺌」(웹이 한 것) · 「숫자로 바꿔 넣음」 · 「`formatValue`로 숫자를 글로 바꿈(형은 지나감)」이다. 셋째는 단위가 붙는다(아래 그리는 법에서 흉내로 씀)
- 이미 있는 재료: `DetailList`(`components/table/DetailList.tsx:11-35` — `value?: ReactNode` · `note` · `variant` auto · boxed · lined · bare · columns · `columns` 2-4) · `StatusBadge` · `Panel`

### 3. 레퍼런스

#### 숫자 타일에 글 값을 받는가

| 출처 | 값 슬롯의 형 | 글 값 |
| --- | --- | --- |
| Ant Design Statistic — https://ant.design/components/statistic | `value: string \| number` · `prefix` · `suffix: ReactNode` · `formatter: (value) => ReactNode` · `precision` · `groupSeparator` | 형은 글을 받는다. 글에 `precision` · 구분 기호를 어떻게 거는지는 문서에 없다 · 글 값 예시 없음 · 단위는 「Add unit through `prefix` and `suffix`」 |
| Chakra UI Stat — https://chakra-ui.com/docs/components/stat | `Stat.ValueText`는 아무 자식(열린 슬롯) · 숫자는 그 안에 `FormatNumber` | 단위 예시 「3 hr 20 min」(`ValueUnit`). 「Use the `FormatNumber` component within `Stat.ValueText` to format the value」 — 숫자 서식은 숫자일 때만 |
| Cloudscape — KeyValuePairs `interfaces.ts`(https://github.com/cloudscape-design/components/blob/main/src/key-value-pairs/interfaces.ts) · Box `interfaces.ts` | KeyValuePairs `value: React.ReactNode` · `columns` · Box `variant="awsui-value-large"` = 「"Display large light" typography」 | 큰 값은 글 스타일 하나(Box)로 값 종류를 가리지 않음. 대시보드 지침 본문은 스크립트 페이지라 못 읽음 |
| Radix Themes Data List — https://www.radix-ui.com/themes/docs/components/data-list | Root · Item · Label · Value | 「Displays metadata as a list of key-value pairs.」 · 예시 첫 행 Status 값이 **배지**(jade soft 「Authorized」) — 글 · 상태 값은 이름-값 목록 쪽 |
| Red Hat Statistic — https://ux.redhat.com/elements/statistic/guidelines/ | title · data · body · icon · CTA | 「Data text is the number or percent that represents data.」 · data 7자 1줄 · 「a large icon can replace data text」는 「an edge case」 · 「By default, a statistic is always center aligned」 |
| SAP Fiori iOS KPI — https://www.sap.com/design-system/fiori-design-ios/v25-8/components/kpis/usage | — | 본문 403 · 검색 요약만: 「A numeric value is mandatory for a KPI」(확인 못 함) |
| Carbon — https://carbondesignsystem.com/data-visualization/dashboards/ | 숫자 타일 컴포넌트 없음 | 「The most important data should have the highest contrast and occupy the largest area.」 — 값 종류 규칙 없음 |
| Shopify Polaris Text — https://github.com/Shopify/polaris/blob/main/polaris-react/src/components/Text/Text.tsx | `numeric?: boolean` 「Use a numeric font variant with monospace appearance」 | 고정폭 숫자는 **숫자일 때 켜는 것**(기본 꺼짐) |

#### 정렬 · 고정폭 숫자 · 화면 읽기

- 고정폭 숫자(`tabular-nums`)는 숫자 글자의 너비만 바꾼다. 한글 글 값에는 효과가 없을 것이다(CSS `font-variant-numeric` 정의 — 이번에 원문을 읽지 않음 · 추정). Polaris가 `numeric`을 따로 켜는 것과 같은 뜻이다. 패키지 `.kui-stat-value`는 늘 켜져 있고, 글 값이 와도 해가 없다(추정)
- 정렬: 패키지 타일은 모두 시작 맞춤이다(`card.css` 540-551 `align-items: flex-start`). 숫자와 글이 섞여도 시작선은 같다. Red Hat의 가운데 맞춤은 홍보 통계(마케팅 쪽)라 대시보드 타일에 옮기지 않는다
- 화면 읽기: 지금 타일의 읽는 이름은 「이름 + 값 + 단위 + 보조 글」(명세 52 접근성)이다. 글 값이면 단위가 없어야 「등급 플러스」로 읽힌다. 지금 `unit`을 빼면 기본 「건」이 붙는다(`StatTiles.tsx:64`) — 글 값을 숫자 형으로 흉내 내면 「플러스건」으로 읽힌다(추정 — 화면 읽기로 검사하지 않음)
- 색: 글 값이 상태(「정상」 · 「위험」)여도 색만으로 알리지 않는다(규칙 31 · WCAG 1.4.1). 이름 배지(링크 형태)에 이미 tone이 있다

#### 정리 — 레퍼런스끼리 같은 것

1. 값 슬롯이 글을 받는 쪽이 넷이다 — Ant(`string | number`) · Chakra · Cloudscape(노드) · Radix Data List(노드). 숫자만이라고 적은 쪽은 둘이다 — Red Hat(「number or percent」) · SAP(검색 요약)
2. 글을 받는 쪽 가운데 **닫힌 형**(글자만)은 Ant 하나다. 나머지는 노드(열린 슬롯)다
3. 숫자 서식(구분 기호 · 고정폭)은 숫자일 때만 건다 — Chakra `FormatNumber` · Polaris `numeric`
4. 상태 같은 글 값을 **배지**로 그린 예는 Radix Data List(이름-값 목록) 하나다. 숫자 타일 안에서 배지 값을 쓴 예는 찾지 못했다
5. 글 값의 크기를 숫자와 달리 하라는 규칙은 찾지 못했다. Ant · Chakra · Cloudscape 모두 같은 값 슬롯 · 같은 글 스타일이다

### 4. 후보

공통(셋 모두): 사용법 when에 「건수 · 금액 · 짧은 상태 글」. 글 값 타일은 `total` 비율 · `formatValue`를 걸지 않는다.

| | 가. 닫힌 패턴 — `value`가 글도 받음 | 나. 받지 않음 — 글 값은 `DetailList` | 다. 열린 슬롯 — `value: ReactNode` |
| --- | --- | --- | --- |
| API | `StatTile`을 종류 둘로: `{ value: number \| null; unit?: string }` \| `{ value: string; unit?: never }`(글 값에 단위를 주면 tsc 오류). 글 값은 `formatValue` · `total` 비율을 건너뜀 · 빈 글은 「—」(DetailList와 같은 규칙) · 글 값은 `tabular-nums`를 끔(설계 — 그림은 같음 · 추정) | 지금 그대로. 사용법 avoid에 「글 값(등급 · 상태)은 DetailList — 숫자 행 아래 boxed 한 줄」 | `value: ReactNode`(Chakra `ValueText` · Cloudscape 패턴) · `formatValue`는 숫자일 때만 |
| 웹 등급 | 숫자 행 안 한 타일로 — `{ id: "tier", label: "등급", value: "플러스", hint: "기한 없음 · 제한 단위까지" }`(옮기기 전 프리셋 형태) | `Panel` → `DetailList variant="boxed" items={[{ label: "등급", value: "플러스", note }]}` — 행 밖 그대로 | 가와 같거나 잎이 `<StatusBadge>`를 넣음 |
| 원칙 1 | 맞음 — 잎은 글만 전달 · 크기 · 색 · 위치는 컴포넌트 | 맞음 — 다만 「숫자 넷 중 하나가 글」인 행을 그릴 길이 없음 | **어긋남** — 값 슬롯에 배지 · 링크 · 패널이 들어올 수 있음 |
| 원칙 2 | Ant Statistic(`string \| number` 닫힌 형) | Red Hat · SAP(숫자만) · Radix Data List(글 · 상태는 이름-값 목록) | Chakra · Cloudscape |
| 에이전트 컴포지션 불안정 | 막음 — 형이 글 · 숫자만. 「Panel로 빼기」 · 「`formatValue`로 숫자를 글로」를 할 이유가 없어짐 | 반쯤 — 글 값을 어디 둘지 사용법이 정하지만, 지금 웹처럼 Panel `title`에 값을 넣는 길은 남음(린트에 안 걸림 — 위 구멍 3) | 못 막음 — 값 슬롯 안 직접 만든 배지 · 직접 지정한 글 크기가 다시 들어옴(G1 B · G6 다와 같은 이유) |
| 바뀌는 모양 | 글 값 크기 · 긴 글(판정 2 · 3) | 웹 데모 · 프리셋 모두 「숫자 행 + 목록 한 줄」 형태 | 잎마다 |
| 걷히는 것 | 억제 0 · 웹 `Panel` 3곳(`sample/me` 1 · `StatCards` 1이 프리셋 둘에서 씀)과 `MeModel.tier` 따로 두기가 걷힘 | 억제 0 · `Panel` → `DetailList` 바꿈만 | 가와 같음 |

### 5. 권고

**가(닫힌 패턴 — `value: number | string | null`, 글 값엔 단위 · 비율 없음)** 를 권고한다.

이유:
1. 원칙 1 — 웹이 원한 것은 「숫자 타일 행 안의 짧은 글 한 타일」이다. 옮기기 전 프리셋이 그 형태였다(넷 같은 크기). 글을 받는 닫힌 형이면 잎이 고르는 것은 글뿐이다
2. 원칙 2 — Ant Statistic이 같은 형(`string | number`)을 닫힌 채로 받는다. 숫자 서식을 숫자에만 거는 것은 Chakra · Polaris와 같다
3. 나(DetailList)는 레퍼런스에 맞다(Radix Data List). 그러나 숫자 셋과 등급 하나가 한 행인 화면을 그리지 못한다. 웹이 Panel로 뺀 것과 같은 「행 밖 패널」이 남는다
4. 다(노드)는 값 슬롯을 연다. G1 · G3 · G6 권고와 같은 이유로 고르지 않는다
5. 글 값 크기는 숫자와 같게 권한다(판정 2). 같은 값 슬롯 · 같은 글 스타일은 Ant · Chakra · Cloudscape와 같다. 한 행에서 값의 윗선 · 아랫선도 맞는다. 옮기기 전 데모의 「한 단계 작게」는 판정을 받지 않은 직접 정한 값이었다

### 6. 근거 없음 · 확인 못 함

- **근거 없음**: 글 값의 길이 임계값. Red Hat 「data 7자」는 숫자 · 백분율의 수다. 패키지는 「짧은 글(낱말 하나 둘)」을 사용법에 적는 데서 그친다(판정 3)
- **근거 없음**: 숫자 타일 안에서 배지 값(판정 2 다). 찾은 배지 값은 Radix Data List(이름-값 목록)뿐이다
- **확인 못 함**: SAP Fiori KPI 본문(403 — 검색 요약만) · Cloudscape 대시보드 · KeyValuePairs 사용법 본문(스크립트 페이지 — 형만 GitHub로 읽음) · Material 3 · Atlassian · Primer · Tremor에 숫자 타일 컴포넌트가 있는지는 찾아보지 않았다
- **확인 못 함**: 글 값을 `formatValue`로 흉내 냈을 때 화면 읽기가 「플러스건」 또는 「플러스」로 읽는지 — 검사하지 않음(추정)
- **추정**: `tabular-nums`가 한글 글 값의 너비를 바꾸지 않는다는 것 — 원문을 이번에 읽지 않음
- G8 밖이지만 걸린 것: D-L3 내 것 화면은 옅은 패널(`d-l3/me.tsx:42` `bg-(--panel)`) 안에 `StatTiles` 읽기 형태(패널 여럿)을 둔다 — 패널 안 패널(G6 판정 10과 같은 물음). 등급이 헤더 배지와 패널에 두 번 나온다(1절 2) — 가로 고치면 헤더 배지를 둘지 잎이 정한다

### 판정 항목과 그리는 법

#### 판정 항목(원칙 3 — 하나씩)

| # | 항목 | 후보 | 권고 |
| - | --- | --- | --- |
| 1 | 글 값을 받는 형태 | (1) 타일 안 글 값(가 — `value: string`) (2) 받지 않음 · 글 값은 숫자 행 아래 `DetailList` boxed(나) (3) 지금 — 숫자 행 아래 `Panel` 제목(웹 지금) (4) 값 슬롯 노드(다) | (1) |
| 2 | 글 값 크기 | (1) 숫자와 같은 `--kui-t` 700(옮기기 전 프리셋 · Ant · Chakra) (2) 한 단계 작게 `--kui-s` 700(옮기기 전 데모) (3) 배지(`StatusBadge` — Radix Data List 예) | (1) |
| 3 | 긴 글 값 | (1) 줄바꿈(지금 `overflow-wrap: anywhere` · 자르지 않음 — 규칙 26 쪽) (2) 두 줄까지 · 넘치면 말줄임 + 툴팁(`Truncate`) | (1) + 사용법 「짧은 글」 |
| 4 | 글 값의 단위 · 비율 | (1) 붙이지 않음 · 형으로 막음 (2) `unit`을 받음(「플러스 등급」 꼬리 글) | (1) — 꼬리 글은 `hint` |
| 5 | 웹 등급 위치 | (1) 숫자 행 안 넷째 타일(옮기기 전 프리셋) (2) 숫자 행 아래 한 리스트 (3) 지금 패널 | (1) — 1에서 (1)을 고르면 따라옴 |

글 값 색은 판정에 올리지 않는다 — 본문색으로 둔다(규칙 31 · 이름 배지에 이미 tone).

#### 판정 페이지에서 지금 컴포넌트로 그리는 법

위치: `app/gap/[slug]/slugs.ts`의 `GAP_SLUGS`에 `"g8"` · `gap-demo.tsx`의 `DEMOS`에 `g8: G8` · 새 `app/gap/[slug]/g8.tsx`("use client" · g6의 `pick()` · `LOOKS` 패턴 그대로) · 새 `app/gap/g8.css`(머리 주석 「누락 기능 G8 판정 쪽 이음 — 판정 뒤 StatTiles · card.css로 옮기며 제거한다」 · g8.tsx에서 `import "../g8.css"`). 셸은 `PlainFrame` > `OverviewPage width="full" header={{ title: "G8 StatTiles 글 값", description }}`(g6과 같음). 검토 모드만(`page.tsx`가 막음).

**글 값 타일 흉내** — 진짜 `StatTiles`를 쓰고 `formatValue`로 숫자 슬롯을 글로 바꾼다(지금 형 안에서 됨):

```
const TEXT = -1
const tiles = [
  { id: "active", label: "진행 중", value: 2, unit: "/ 3개", hint: "1개 더 신청할 수 있어요" },
  { id: "soon", label: "종료 임박", value: 1, unit: "개", hint: "내일 종료되는 신청" },
  { id: "past", label: "지난 신청", value: 7, unit: "개", hint: "종료 · 취소 · 만료" },
  { id: "tier", label: "등급", value: TEXT, unit: "", hint: "기한 없음 · 제한 단위까지" },
]
<StatTiles label="내 현황 요약" tiles={tiles} formatValue={(n) => (n === TEXT ? tierText : n.toLocaleString("ko-KR"))} />
```

- `unit: ""`이면 `span.kui-stat-unit`이 빈 채 남고 앞 여백 4가 생긴다(눈에 안 보임 — 추정). `total`은 전달하지 않는다(글 타일에 「전체의 -3%」가 붙음)
- 래퍼 `div.demo-gap-g8-tiles[data-size][data-cut]`이 판정 2 · 3을 건다. 글 타일이 마지막 타일이라 `li:last-child`로 고른다(`:has()`는 쓰지 않음)

질의(모르는 값은 첫 값 = 권고):

| 질의 | 값 | 그리는 것 |
| --- | --- | --- |
| `look` | `rec` · `now` · `preset` · `sample` | 한 번에 서는 형태. `now` = `take=panel&n=3`(웹 지금 — `Stack gap="card"` > `StatTiles`(셋) + `Panel title="등급 — 김담당 · 플러스" headingLevel={2} description="기한 없음 · 제한 단위까지 신청할 수 있어요"` — 웹 `parts.tsx:317-331` 그대로) · `preset` = `take=tile&size=t&n=4`(옮기기 전 프리셋) · `sample` = `take=tile&size=s&n=3`(옮기기 전 데모) |
| `take` (판정 1) | `tile` · `list` · `panel` · `badge` | `tile`: 위 흉내. `list`: 숫자 타일 셋 `StatTiles` + `DetailList variant="boxed" items={[{ label: "등급", value: "플러스", note: "기한 없음 · 제한 단위까지" }]}`. `panel`: `look=now`와 같음. `badge`: 아래 「배지 행」 |
| `size` (판정 2) | `t` · `s` | `s`: `.demo-gap-g8-tiles[data-size="s"] li:last-child .kui-stat-value { font-size: var(--kui-s); line-height: var(--kui-s-lh) }` — 윗줄에 `/* kui-allow overrides: 판정 쪽 후보 흉내(G8 판정 2 (2)) — 글 값 칸이 없어 한 칸만 작게 · 판정 뒤 제거한다 */` |
| `long` (판정 3) | `0` · `1` | `1`: 글 값을 「플러스 등급 · 기한 없음 · 제한 단위까지 신청 가능」으로 |
| `cut` (판정 3) | `0` · `1` | `1`: `.demo-gap-g8-tiles[data-cut] li:last-child .kui-stat-value { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow: hidden }`(같은 `kui-allow` 주석). 툴팁은 그리지 않음(판정은 잘린 모양만) |
| `unit` (판정 4) | `none` · `tail` | `tail`: 글 타일 `unit: "등급"`(지금 형태 그대로 붙음 — 「플러스 등급」) |
| `form` | `read` · `link` | `link`: 타일마다 `href: "/gap/g8?at=<id>"` · `tone`(진행 중 `info` · 종료 임박 `warning` · 지난 `neutral` · 등급 `success`) — 한 패널 형태. 이름이 배지라 글 값과 함께 보는 그림 |
| `n` | `4` · `3` | 숫자 타일 수(3이면 진행 중 · 종료 임박 + 등급) |

**배지 행(`take=badge`)** — 값 슬롯에 노드를 넣을 수 없어 읽기 형태를 이음 CSS로 흉내 낸다. `ul.demo-gap-g8-read`(값은 `.kui-stat-read`와 같음 — `grid-template-columns: repeat(auto-fill, minmax(min(100%, 240px), 1fr))` · 사이 `--kui-space-4` · 목록 꾸밈 없음) > `li` > `Panel aria-label={label}` > `div.demo-gap-g8-cell`(`flex` 세로 · 사이 `--kui-space-1`) 안에 `span.demo-gap-g8-label`(`--kui-x` · `--kui-x-lh`) · 값 `span.demo-gap-g8-value`(`--kui-t` · `--kui-t-lh` · `--kui-weight-title` · `tabular-nums`) 또는 `<StatusBadge tone="success" icon={null}>플러스</StatusBadge>` · 보조 `span.demo-gap-g8-note`(`--kui-x` · `muted`). 숫자 타일도 같은 흉내로 그려 한 행이 같은 형태가 되게 한다(진짜 `StatTiles`와 픽셀이 같지 않을 수 있음 — 추정).

그림 조합(묶음 1 · 2처럼 라이트 · 다크 × 360 · 800 · 1280): 권고 `?look=rec` · 웹 지금 `?look=now` · 옮기기 전 둘 `?look=preset` · `?look=sample` · 목록 `?take=list` · 배지 `?take=badge` · 긴 글 `?long=1` · `?long=1&cut=1` · 꼬리 단위 `?unit=tail` · 링크 형태 `?form=link` · `?form=link&look=now`.

---

## G10 — `ProductCard` 그림 비율이 1:1 · 4:5 밖을 받지 않음 (조사 · 2026-12-07)

- 원문(`docs/D10-옮기기-누락-기능.md` 34줄): 「G10 | `ProductCard` | photo 비율 1:1 · 4:5 밖 | 웹 1:1」
- 관련 결정: `docs/decisions.md:121` 결정 115(D9 — 카드 이미지 영역 · Photo 비율 넷) · `:122` 결정 116(D9 모양 판정 — 「50 ProductCard는 고친 뒤 좋음 — 세로 그림 자리 1:1 템플릿(넣은 그림이 2:3이어도 · 비율 넷 비교를 본 뒤 그대로 · 필요하면 나중에 바꿈)」 · 사용자 「그냥 그대로하자. 필요하면 나중에 비율 바꾸지 뭐.」) · `docs/권고-기록.md:378`(D9 ② 「50 ProductPhoto는 1:1 · 4:5 그대로 — 기초 5 「상품 사진 비율 둘 · 한 화면에서 하나」는 상품에 남기고 표지 · 안내 · 배너 자리에 넷」) · `docs/기초-나머지.md:11`(기초 5 「비율 둘(1:1 · 4:5) … 사케 문제 5의 「비율이 섞인다」를 막고」 — 판정 「제안대로」) · 원본 데이터 `research/w0/foundation.json` 358-427
- 읽은 곳: kriedombu-ui `master` 40b1717(`components/card/ProductCard.tsx` · `card-variant.tsx` · `components/photo/AspectRatio.tsx` · `Photo.tsx` · `components/styles/card.css` 617-660 · 770-860 · `photo.css` 1-40 · `layout.css` 165-174 · `components/layout/Grid.tsx` 1-41 · `contract/openapi.yaml` 2877-2896 · `app/(kui)/parts/_usage/card.ts` 51-82 · `app/(kui)/parts/_demos/product-card.tsx` · `docs/명세/40-카드-사진-배치-차트.md` 41-45 · 114-146 · 324-344). 웹 3161ad3(읽기만 · 옮기기 전은 `git show 3d2f0e1^` · `b8d1c59^`) · 웹 `docs/역반영-검수-D9.md`. 어드민 811c1ef 사본
- 쓰는 말: **세로 이미지 영역** = 세로 형태 카드의 이미지 영역(`.kui-product-media` · 사진 종류는 `Photo`의 이미지 영역). **안 그림** = `media`로 전달한 그림(제 `ratio`가 있음)

### 1. 잎이 직접 만든 것 · 잃은 것

억제 0이다(grep). 웹은 1:1을 받아들였고, 그 탓에 모양을 잃은 곳이 둘이다.

| # | 어디(웹 3161ad3) | 옮기기 전 | 지금 | 잃은 것 |
| - | --- | --- | --- | --- |
| 1 | 프리셋 표지 카드 — `components/presets/d-l1/tile.tsx:21-41` `CardTile` · `d-l3/tile.tsx:20-38` `CoverTile`(둘 다 `media={<CoverPhoto cover={…} />}` — `parts.tsx:41-58`, 기본 `ratio = "2:3"`). 쓰는 곳 D-L1 `home.tsx:247` · `list.tsx:66` · `detail.tsx:83` · D-L3 `home.tsx:64` · `:92` · `list.tsx:70` · `detail.tsx:107` | `3d2f0e1^`(D9 앞): D-L1은 2:3 표지를 카드 너비의 64% 가운데(`classNames.media: "mb-4 w-[64%]"` · 글 가운데 맞춤) · D-L3은 2:3 표지를 셀 너비 전체 + 오른쪽 위 배지. 근거는 도서관 잎 「표지 줄」 · 「4열 그리드」(파일 머리 주석) | 2:3 표지가 세로 이미지 영역 1:1(`card.css:794-800`)을 채움 — 시드 색 표지 영역이 정사각이 됨 | 책 표지 형태(세로로 긴 표지)이 정사각으로. 웹 D9 검수 「프리셋 카드 — ProductCard(1:1 이미지 영역 …)」(`docs/역반영-검수-D9.md:77`) |
| 2 | 데모 — `app/(site)/(sample)/kit/card/page.tsx:28-42` · `kit/save-share/page.tsx:59-64` | D9에서 처음 생김 | `media={<Photo … ratio="16:9" placeholder="stripes" />}` — 안 그림은 16:9인데 이미지 영역이 1:1로 바꿈. 섹션 설명이 「그림(1:1 템플릿)」(`kit/card/page.tsx:23`) | 16:9가 **말없이** 1:1이 됨(형 · 경고 없음) |
| 3 | 데모 목록 — `app/(site)/(sample)/sample/page.tsx:127` `photo={{ ratio: "1:1" }}` | `b8d1c59^` 123-152: 그림 없는 직접 만든 카드 | 사진 종류 1:1 자리 표시자(아이콘) | 잃은 것 없음 — 옮기며 이미지 영역이 생김 |

- 원문 「웹 1:1」이 위 셋 가운데 어느 곳을 가리키는지는 적혀 있지 않다(웹 `docs/decisions.md` · 커밋 글에 G10 줄 없음 — 확인 못 함). 셋 모두 적었다
- 가로 형태(`w-l3/card.tsx:21` `orientation="horizontal"` · 그림 열 96)은 안 그림 비율을 그대로 둔다(`card.css` 가로 규칙에 `aspect-ratio` 없음) — 잃은 것 없음
- 웹 D9 검수 53줄: 「1:1 이미지 영역으로 카드가 길어져 첫 카드 아래 끝이 1280 × 900 화면 밖」 — 1:1도 이미 카드를 길게 만든다(테스트 고침 기록)
- 어드민(811c1ef): `ProductCard` · `Photo` · `AspectRatio`를 쓰지 않는다 — 같은 패턴 없음

### 2. 패키지 지금 형태

- `ProductPhoto.ratio?: "1:1" | "4:5"`(`ProductCard.tsx:28-29` 「1:1 · 4:5 — 한 화면에서 하나만」) — 사진 종류는 이 값을 `Photo ratio`에 그대로 전달한다(`:124-133`). 계약 `openapi.yaml:2884` `photo: ProductPhoto`(종류 1) · `:2896` `media: ReactNode`(종류 2)
- `media` 종류(`:134-138`): `div.kui-product-media`에 넣고, 세로 형태면 그 이미지 영역이 **1:1 고정**이다 — `.kui-product[data-orientation="vertical"] .kui-product-media { aspect-ratio: 1 }` · 안 이미지 영역은 `height: 100%; aspect-ratio: auto`로 이미지 영역을 채움(`card.css:794-800` · 주석 「넣은 그림의 비율(2:3 표지 등)이 카드 길이를 정하지 않는다(D9 판정 「카드 전체 길이 대비 그림 영역이 많이 길어보여」)」)
- 공개 비율 형: `PhotoRatio = "1:1" | "4:5" | "2:3" | "3:4" | "4:3" | "16:9"`(`AspectRatio.tsx:7` · 주석 「상품 사진은 1:1 · 4:5 가운데 하나 … 나머지 넷은 표지 · 안내 · 배너 그림 자리」). `Photo`는 여기에 `"fill"`(`Photo.tsx:34`)
- 그리드: `CardGrid { size: sm | md | lg; cardVariant: flush | inset }`(`Grid.tsx:13-41`) — `cardVariant`는 컨텍스트(`ProductCardVariantScope`)로 카드에 내려가고, 카드가 다른 `variant`를 적으면 개발 경고(`ProductCard.tsx:96-104`). **「그리드가 정하고 카드는 따른다」의 선례**다. 그리드 셀은 subgrid 두 행(링크 영역 · 값 영역 — `layout.css:165-174` · `card.css:657-661`)이라 같은 행 카드의 값 행이 맞는다
- 사용법(`_usage/card.ts:51-82`): `photo` 「사진 — { src, ratio, fit } 값」 · 예시 `photo={{ src, ratio: "1:1" }}`. 비율을 고르는 안내는 없다
- 명세 40 「라. 사진」(41-45): 「상품 사진의 비율은 1:1 · 4:5 가운데 하나이고 한 화면에서 하나만 씁니다」 · 50 열린 것(146) 「세로 그림 자리 1:1 · 가로 두 열로 고친 뒤(비율은 필요하면 나중에)」
- 비교 — `LinkCard`의 `media`는 템플릿이 없다(`card.css:351-375` — 안 그림 비율 그대로). 같은 「이미지 영역」인데 두 카드가 다르게 군다

### 3. 레퍼런스

#### 비율 열거형

| 출처 | 비율 | 기본 |
| --- | --- | --- |
| Carbon AspectRatio — https://github.com/carbon-design-system/carbon/blob/main/packages/react/src/components/AspectRatio/AspectRatio.tsx | `'1x1' \| '2x3' \| '3x2' \| '3x4' \| '4x3' \| '1x2' \| '2x1' \| '9x16' \| '16x9'` 「This will determine what aspect ratio your content will be displayed in.」 | `'1x1'` |
| Carbon 2x Grid — https://carbondesignsystem.com/elements/2x-grid/overview/ | 「1:1, 2:1, 2:3, 3:2, 4:3, 16:9」 · 「When sizing boxes, constrain dimensions to one of the aspect ratios shown below whenever possible.」 · 「Doing so will heighten the perception of unity between products.」 | — |
| Radix AspectRatio — https://www.radix-ui.com/primitives/docs/components/aspect-ratio (Themes는 이것을 물려받음 — https://www.radix-ui.com/themes/docs/components/aspect-ratio) | `ratio: number`(아무 값) · 비율 토큰 없음 | `1` |
| Shopify Dawn 카드 — https://github.com/Shopify/dawn/blob/main/snippets/card-product.liquid | `media_aspect_ratio` 「Allowed values are `adapt`, `portrait`, and `square`. Defaults to `square`.」 — square 1 · portrait 0.8(4:5) · adapt = `card_product.featured_media.aspect_ratio`(그림 제 비율) · 그림 없으면 1 | square |
| 앞 조사(`research/w0/foundation.json` 382-384 · 372-375) | Dawn 「square 100% · portrait 125%(4:5) · landscape 66.6%(3:2)」 · Spectrum 2 카드 3/2 · 모음 카드 1:1 | — |
| Polaris Thumbnail — https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/images-and-icons/thumbnail.mdx | 정사각 크기만(24 · 40 · 60 · 80) · 큰 크기는 「Avoid this size in lists of like items.」 · 정사각 아닌 그림을 어떻게 하는지는 없음 | — |

#### 한 행(그리드)에서 비율이 섞일 때

- Dawn은 비율을 **카드가 아니라 섹션(그리드) 설정 하나**로 받는다 — `main-collection-product-grid.liquid` schema `image_ratio`(「Image ratio」: 「Adapt to image」 · 「Portrait」 · 「Square」 · 기본 `adapt`) → 카드마다 `media_aspect_ratio: section.settings.image_ratio`로 같은 값. 단 기본 `adapt`는 카드마다 그림 제 비율이라 **섞인다**(https://github.com/Shopify/dawn/blob/main/sections/main-collection-product-grid.liquid · `locales/en.default.schema.json`)
- Shopify 도움말 — https://help.shopify.com/en/manual/products/product-media/product-media-types : 「For square product images, a size of 2048 x 2048 px usually displays best.」 · 「To make your images display to be the same size, you need to use a consistent aspect ratio」. https://help.shopify.com/en/manual/online-store/images/theme-images : 고정 이미지 영역이면 다른 비율은 잘림(요약)
- Carbon 2x Grid 「perception of unity」(위) — 상자를 비율 목록 안으로 묶으라는 말이다. 섞임 금지를 직접 적지는 않는다
- 패키지 기초 5 「한 화면에서 하나」 — 위 셋과 같은 쪽

#### 커머스 업계 비율

- 1:1 — Dawn 카드 기본 square · Shopify 도움말 정사각 권장 · Spectrum 모음 카드 · Polaris Thumbnail
- 4:5 — Dawn portrait(0.8)
- 3:4 · 2:3 — Carbon 열거형에 있음. 「패션은 3:4 · 2:3」 같은 업계 관행은 디자인 시스템 문서에서 찾지 못했다(근거 없음). 웹의 2:3은 책 표지(도서관 시안) 이유이다
- 4:3 · 16:9 — Carbon · 2x Grid · 패키지 표지 · 안내 · 배너 영역(결정 115)

#### 정리 — 레퍼런스끼리 같은 것

1. 비율은 **열거형**이다(Carbon 9 · Dawn 3 · 패키지 6). Radix만 아무 수다
2. 상품 카드의 기본은 **1:1**이다(Dawn · Shopify · Carbon 기본 · Spectrum 모음)
3. 비율은 **그리드(섹션) 하나가 정한다** — Dawn 섹션 설정 · 패키지 `cardVariant` 선례. 카드마다 다른 비율은 Dawn `adapt`(그림 제 비율)뿐이다
4. 같은 크기로 보이려면 비율이 같아야 한다(Shopify · Carbon 「unity」 · 기초 5)

### 4. 후보

공통(셋 모두): 가로 형태는 지금 그대로(그림 열 96 · 안 그림 비율). 사진 채우기(`fit` 기본 `contain`)는 바꾸지 않는다.

| | 가. 그리드가 하나를 정함(닫힌 패턴) | 나. 카드마다 고름(열거형만 넓힘) | 다. 그림 제 비율(Dawn adapt) |
| --- | --- | --- | --- |
| API | `CardGrid photoRatio?: PhotoRatio`(기본 `"1:1"` — `cardVariant`처럼 컨텍스트로 내려감) + 그리드 밖 카드는 `ProductCard ratio?: PhotoRatio`(그리드 안에서 다르게 적으면 개발 경고 — `variant`와 같은 규칙). `photo.ratio`는 제거(또는 `ratio`의 옛 이름으로 경고). 세로 이미지 영역은 사진 · `media` 모두 그 비율. 안 그림의 제 비율이 다르면 이미지 영역이 이기고 개발 경고(안 이미지 영역의 `data-ratio`를 개발 중에만 읽음 — 추정 · 설계로 정함) | `photo.ratio: PhotoRatio` · 새 `mediaRatio?: PhotoRatio`(기본 1:1). 섞임은 사용법 글로만 막음 | 세로 `media` 이미지 영역의 1:1을 제거 — 안 그림 비율 그대로(`LinkCard`와 같게) · 사진 종류는 `photo.ratio: PhotoRatio` |
| 한 행 섞임 | **형으로 막힘**(그리드 하나 = 비율 하나) — 기초 5를 구조로 지킴 | 막히지 않음(사용법 · 사람 검토) | 늘 섞일 수 있음 — 같은 행 카드의 글이 다른 높이에서 시작(subgrid는 링크 영역째만 맞춤 · 추정) |
| 원칙 1 | 맞음 — 잎은 그리드에 비율 하나만 고름 | 반 — 카드마다 고르는 길이 열림 | 어긋남 — 그림이 모양을 정함 |
| 원칙 2 | Dawn 섹션 설정 · Shopify 「consistent aspect ratio」 · Carbon 열거형 · 패키지 `cardVariant` | Carbon 열거형 | Dawn `adapt` |
| 에이전트 컴포지션 불안정 | 막음 — 지금 「안 그림 16:9가 말없이 1:1」(1절 2)이 경고로 보임 · 비율은 그리드 속성 하나 | 줄어듦 — 비율은 열리나 카드마다 다르게 적는 실수는 그대로 | 늚 — 안 그림마다 비율이 다르면 행이 들쭉날쭉 |
| 웹 영향 | 프리셋 표지 카드 → 그리드(또는 카드) `ratio="2:3"`. 프리셋 그리드 6곳이 직접 만든 `ul.grid`라 카드 `ratio`를 쓰거나 `CardGrid`로 옮김(위 구멍 2) · 데모 16:9는 `CardGrid photoRatio="16:9"` 또는 1:1 그대로 · 데모 목록 1:1 그대로 | 카드마다 `mediaRatio="2:3"` | 고칠 것 없음(안 그림 비율이 그대로 나옴) |
| D9 판정(결정 116)과 | 기본 1:1을 지킴 — 2:3은 잎이 고를 때만 | 같음 | 1:1 판정을 **뒤집음** |

### 5. 권고

**가(그리드가 하나를 정함 — `CardGrid photoRatio` + 그리드 밖 카드 `ratio` · 기본 1:1)** 를 권고한다.

이유:
1. 기초 5 「한 화면에서 하나」(판정 「제안대로」)를 글이 아니라 형으로 지킨다. 지금은 `media` 템플릿이 늘 1:1이라 저절로 지켜질 뿐이고, 검사는 없다(위 구멍 1)
2. 원칙 2 — Dawn이 비율을 섹션 설정 하나로 받고, Shopify가 「consistent aspect ratio」를 권한다. 패키지 안에는 `cardVariant`가 같은 「그리드가 정하고 카드는 따른다」 패턴이다
3. D9 판정(결정 116 — 세로 그림 자리 1:1 · 「필요하면 나중에 비율 바꾸지 뭐」)을 뒤집지 않는다. 기본은 1:1 그대로이고, 웹 프리셋처럼 표지가 필요한 화면만 2:3을 고른다
4. 열거형은 이미 공개된 `PhotoRatio` 여섯을 다시 쓴다. 새 형을 만들지 않는다(권고-기록 378에서 「형을 둘로 나눔」을 고르지 않은 것과 같은 결)
5. 지금 「안 그림 비율이 말없이 무시됨」(1절 2)이 개발 경고로 드러난다. 에이전트가 `ratio="16:9"`를 적고 1:1을 받는 일이 사라진다

### 6. 근거 없음 · 확인 못 함

- **근거 없음**: 「패션 3:4 · 2:3」 같은 커머스 업계 비율 관행 — 디자인 시스템 문서에서 찾지 못함. 웹 2:3의 이유는 책 표지 시안(도서관 잎)이다
- **근거 없음**: 세로로 긴 비율에서 그림을 카드 너비보다 좁게 가운데 두는 형태(옮기기 전 D-L1 64%) — 레퍼런스에 없음(판정 4 (2))
- **근거 없음**: 상품 카드에 가로 비율(4:3 · 16:9)을 쓰는 것 — Carbon 열거형에는 있으나 상품 카드 레퍼런스(Dawn · Shopify)는 1:1 · 4:5 · 그림 제 비율뿐이다. 웹 데모 16:9는 데모 줄무늬 자리 표시자다
- **확인 못 함**: Carbon AspectRatio 사용법 본문(`/components/aspect-ratio/usage/` 404 — 형은 GitHub 소스로 · 지침은 2x Grid 페이지로 읽음) · Material 3 이미지 비율 지침(찾아보지 않음 — 앞 묶음에서 m3 본문은 스크립트 페이지) · Polaris에 상품 카드 비율 규칙이 있는지(Thumbnail만 읽음)
- **확인 못 함**: 원문 「웹 1:1」이 1절 셋 가운데 어디인지
- **추정**: 다(adapt)에서 같은 행 카드의 글 시작 높이가 달라진다는 것 — subgrid가 링크 영역째로만 행을 맞춰서(`layout.css:165-174` · `card.css:657-661`)라고 읽었을 뿐 측정하지 않음. 판정 그림 `?at=adapt`로 본다
- **추정**: 안 그림 비율과 템플릿 비율이 다를 때 개발 경고를 낼 수 있다는 것(안 `.kui-aspect[data-ratio]`를 개발 중에 읽음) — 설계로 정할 것
- G10 밖이지만 걸린 것: 세로 비율 + `fit="contain"`(기본)이면 실제 사진에 빈 밴드가 생길 수 있다(기초 5 「채우기 방식 = 근거 없음」) — 후보에 넣지 않음

### 판정 항목과 그리는 법

#### 판정 항목(원칙 3 — 하나씩)

| # | 항목 | 후보 | 권고 |
| - | --- | --- | --- |
| 1 | 비율을 정하는 위치 | (1) 그리드 하나(`CardGrid photoRatio` + 그리드 밖 카드 `ratio` — 가 · Dawn 섹션 설정) (2) 카드마다(나) (3) 그림 제 비율(다 · Dawn adapt) | (1) |
| 2 | 열 비율 | (1) `PhotoRatio` 여섯(1:1 · 4:5 · 2:3 · 3:4 · 4:3 · 16:9) (2) 세로 넷(1:1 · 4:5 · 3:4 · 2:3 — 상품 · 표지) (3) 지금 둘 + 2:3 | (1) — 이미 공개된 형 하나 |
| 3 | 기본 비율 | (1) 1:1(지금 · Dawn · Shopify) (2) 4:5 | (1) |
| 4 | 세로로 긴 비율(2:3 · 3:4)의 이미지 영역 | (1) 카드 너비를 다 씀(카드가 길어짐 — D9 「길어 보임」과 같은 물음) (2) 가운데 좁게 64%(옮기기 전 D-L1) (3) 1:1 이미지 영역에 담음(지금) | (1) — 길면 그리드 `size`로 카드 너비를 줄임. D9 판정과 겹쳐 그림으로 봄 |
| 5 | 안 그림 비율이 이미지 영역과 다를 때 | (1) 이미지 영역이 이김 · 개발 경고 (2) 안 그림이 이김(이미지 영역 비율 제거) | (1) |
| 6 | 가로 형태 그림 열 | (1) 안 그림 비율 그대로(지금) (2) 그리드 비율을 따름 | (1) |

#### 판정 페이지에서 지금 컴포넌트로 그리는 법

위치: `GAP_SLUGS`에 `"g10"` · `DEMOS`에 `g10: G10` · 새 `app/gap/[slug]/g10.tsx`("use client" · `pick()` · `LOOKS`) · 새 `app/gap/g10.css`(머리 주석 「누락 기능 G10 판정 쪽 이음 — 판정 뒤 ProductCard · CardGrid · card.css로 옮기며 제거한다」). 셸은 `PlainFrame` > `OverviewPage width="full" header={{ title: "G10 ProductCard 그림 비율", description }}`.

그림 자산이 없다(`public/`은 `.gitkeep`만 — G6 섹션). 그림은 모두 `Photo src={null} alt="" placeholder="tone" seed={`g10-${i}`} cover={{ title, sub }}`(웹 `CoverPhoto`와 같은 패턴) · 데모 16:9 흉내는 `placeholder="stripes"`.

카드: `CardGrid size={size} cardVariant={card}` 안에 `ProductCard` 여덟 — `href={HERE(`?at=item-${i}`)}` · `name` · `headingLevel={2}` · `media={<Photo … ratio={안 그림 비율} />}` · `eyebrow`(분류 글) · `description`(한 줄) · `badges={<StatusBadge tone="success">신청 가능</StatusBadge>}`(짝수 카드만) · `price={<Price value="12,000원" note="묶음" />}`. 사진 종류 비교는 `photo={{ ratio: "1:1" | "4:5" }}`(지금 형 안 — 오버라이드 없이 그대로 됨).

**이미지 영역 비율 흉내** — 카드는 `data-*`를 전달한다(계약 passthrough). 카드마다 `data-demo-ratio={이미지 영역 비율}`를 달고 이음 CSS가 세로 이미지 영역만 바꾼다:

```
/* kui-allow overrides: 판정 쪽 후보 흉내(G10 판정 1-5) — 세로 media 이미지 영역이 1:1뿐이라 비율 후보를 그림으로 보이려고 이미지 영역 비율을 바꾼다 · 판정 뒤 제거한다 */
.kui-product[data-demo-ratio="4:5"][data-orientation="vertical"] .kui-product-media { aspect-ratio: 4 / 5; }
/* … 2:3 · 3:4 · 4:3 · 16:9 같은 꼴 — 1:1은 지금 값이라 줄 없음 */
```

- 다(adapt) 흉내: `.demo-gap-g10[data-at="adapt"] .kui-product-media { aspect-ratio: auto }` + `.demo-gap-g10[data-at="adapt"] .kui-product-media > .kui-aspect { height: auto }` + 안 그림 `data-ratio`마다 `… > .kui-aspect[data-ratio="2:3"] { aspect-ratio: 2 / 3 }`(card.css 797-800이 안 템플릿을 `aspect-ratio: auto`로 두어 복원해야 함 · 같은 `kui-allow` 주석)
- 판정 4 (2) 흉내: `.demo-gap-g10[data-fit="center"] .kui-product-media { width: 64%; margin-inline: auto; margin-block-start: var(--kui-card-p) }`(flush 위 radius는 그대로라 모양이 조금 다를 수 있음 — 추정)

질의(모르는 값은 첫 값 = 권고):

| 질의 | 값 | 그리는 것 |
| --- | --- | --- |
| `look` | `rec` · `now` · `dl1` · `dl3` · `kit` | 한 번에 서는 형태. `now` = 안 그림 2:3 · 템플릿 1:1(오버라이드 없음 — 웹 프리셋 지금) · `dl1` = `r=2:3&fit=center`(옮기기 전 D-L1) · `dl3` = `r=2:3`(옮기기 전 D-L3 — 셀 너비 전체) · `kit` = 안 그림 16:9 줄무늬 · 템플릿 1:1(웹 데모 지금) |
| `at` (판정 1) | `grid` · `card` · `adapt` | `grid`: 여덟 모두 같은 `data-demo-ratio`. `card`: 카드마다 `["1:1", "2:3", "4:3", "3:4"]`를 돌려 섞임(나를 골랐을 때 같은 행 모양). `adapt`: 템플릿을 제거하고 안 그림 비율을 카드마다 섞음 |
| `r` (판정 2 · 3) | `1:1` · `4:5` · `2:3` · `3:4` · `4:3` · `16:9` | 템플릿 비율(`at=grid`) · 안 그림도 같은 비율 |
| `inner` (판정 5) | `same` · `16:9` | `16:9`: 안 그림은 16:9 줄무늬 · 템플릿은 `r` — 템플릿이 이긴 모양. `at=adapt`와 함께면 안 그림이 이긴 모양 |
| `fit` (판정 4) | `full` · `center` · `square` | `full`: 카드 너비 전체. `center`: 위 64% 흉내. `square`: 템플릿 1:1 그대로(오버라이드 줄을 빼고 안 그림만 `r`) |
| `size` | `md` · `sm` · `lg` | `CardGrid size` — 판정 4 (1)에서 카드 길이를 그리드 크기로 줄이는 모양 |
| `card` | `flush` · `inset` | `CardGrid cardVariant` |
| `photo` | `0` · `1` | `1`: 사진 종류 `photo={{ ratio: r === "4:5" ? "4:5" : "1:1" }}`(지금 형이 받는 둘 — 아이콘 자리 표시자) |
| `row` (판정 6) | `0` · `1` | `1`: 그리드 아래 가로 형태 둘 `ProductCard orientation="horizontal" media={<Photo … ratio="2:3" />}`(+ `data-demo-ratio`를 주어도 가로 규칙엔 줄이 없어 그대로임을 보임) |

그림 조합(라이트 · 다크 × 360 · 800 · 1280): 권고 `?look=rec`(1:1) · 표지 그리드 `?r=2:3` · `?r=2:3&size=sm` · `?r=3:4` · `?r=4:5` · 웹 지금 `?look=now` · 옮기기 전 `?look=dl1` · `?look=dl3` · 데모 `?look=kit` · `?r=16:9&inner=16:9` · 섞임 `?at=card` · adapt `?at=adapt` · 이미지 영역이 이김 `?r=2:3&inner=16:9` · 사진 종류 `?photo=1&r=4:5` · 가로 형태 `?row=1`.

---

## G9 — 날짜 글 `dateText`에 없는 「10월 12일 (월)」 형식 (조사 · 2026-12-07)

- 원문(`docs/D10-옮기기-누락-기능.md` 33줄): 「G9 | `dateText` | 「10월 12일 (월)」 꼴 | 웹 「2026.10.12」 꼴로」
- 읽은 곳: kriedombu-ui `master` 40b1717(`components/input/date-text.ts` · `DateField.tsx` · `DateRange.tsx` · `segment-field.tsx` · `components/lint/rules.ts` 448-513 · `assembly.ts:147` · `components/copy/ko.ts` 133-164 · `components/status/DueText.tsx` · `components/table/Timeline.tsx` · `table-types.ts` · `contract/openapi.yaml` 3885-3895 · 3986-3989 · `README.md:283` · `docs/규칙.md` 102 · 633 · 1112 · `docs/decisions.md` 126 · 127(결정 121) · 커밋 680409e · `lib/mock/seed.ts`) · 웹 보일러플레이트 master 3161ad3(읽기만 · 커밋 879329e · 375f9a6 · 953443c) · 어드민 811c1ef 사본(읽기만)
- 말: **숫자 형식** = 「2026.10.12」(지금 `dateText`) · **월일 형식** = 「10월 12일」 · **요일 붙은 월일 형식** = 「10월 12일 (월)」 · **직접 계산** = 잎이 `Intl` 없이 `getUTCMonth()` 같은 계산으로 날짜 글을 만드는 것(컴포지션 린트 `no-runtime-date-format`이 짚지 않는 길)

### 1. 잎이 직접 만든 것 · 잃은 것

**원문 「잎에서」 셀과 실물이 어긋난다.** 웹은 「2026.10.12」로 바꾸지 않았다. 옛 `Intl.DateTimeFormat` 결과와 같은 「10월 12일 (월)」을 직접 계산으로 지켰다(웹 `docs/decisions.md:19` 「날짜 글 「10월 12일 (월)」은 런타임 ICU 대신 셈으로(`lib/sample/kit.ts`) — 패키지 `dateText`는 「2026.10.12」 꼴만(누락 기능 목록). 옛 Intl 결과와 같은 글인지 두 날짜로 대조.」). 억제(`kui-allow`)는 0이다 — 직접 계산은 린트에 걸리지 않아 억제 목록에 잡히지 않는다.

| # | 어디 | 잎이 만든 것 | 쓰는 위치 | 왜 패키지로 안 되는가 |
| - | --- | --- | --- | --- |
| 1 | 웹 `lib/sample/kit.ts:169-177` `formatSampleDate`(879329e — 옛 형식은 `new Intl.DateTimeFormat("ko-KR", { month: "long", day: "numeric", weekday: "short", timeZone: "Asia/Seoul" })`) | 「10월 12일 (월)」 — 요일 괄호 앞 **띄움** · 글자 「일월화수목금토」를 잎 배열로 | 컴포넌트 데모 상세 정의 목록 `kit/card/[id]/page.tsx:63`(`<dd>`) · 표 열 `kit/table/page.tsx:40` · 자리표시 카드 `sub` `kit/placeholder/page.tsx:71` · 목록 항목 meta 「날짜 · 장소」 `kit/_parts/sample-bits.tsx:40` | `dateText`가 숫자 형식 하나(`date-text.ts:21-23`) · 런타임 ICU는 결정 121로 막힘 |
| 2 | 웹 `lib/sample/screens/format.ts:15-19` `formatDate`(953443c · 2026-10-08 — 패키지 이전부터) | 「10월 15일(목)」 — 괄호 앞 **붙임** · UTC 계산 | 내 신청 목록 meta `sample/me/page.tsx:252` · `:256` 「…에 끝나요」 · 신청 영역 안내 문장 `request-panel.tsx:105` · `:168` · `:199` · 취소 결과 `cancel-request.tsx:48` · 프리셋 데모 `lib/presets/samples/load.ts:142` · `:632` · `:636` | 1과 같음 |
| 3 | 웹 `format.ts:21-27` `dueLabel` | 「오늘까지」 · 「내일까지」 · 「3일 남음」 · 「2일 지남」(상대 형식) | 프리셋 데모 `load.ts` | 패키지 `DueText`(74)는 글을 받기만 한다(`DueText.tsx:1` 「글은 앱이 서버 시각 하나로 만든다 … 컴포넌트는 시계를 보지 않는다」) — G9 밖 · 적기만 함 |

같은 패턴 훑기 — 어드민(811c1ef):

| # | 어디 | 잎이 만든 것 | 쓰는 위치 |
| - | --- | --- | --- |
| 4 | `lib/format.ts:1-35` `formatDate` · `formatDateTime` | 「2026-10-21」(**하이픈**) · 「2026-10-21 09:00」(24시간 · 서울 +9시간 고정 계산) | 표 열 `items-list.tsx:79` · `recent-table.tsx:44` · `audit-list.tsx:44`(시각) · `admins-list.tsx:69`(마지막 로그인 시각) · 상세 헤더 meta `item-detail.tsx:233` 「#id · 날짜 등록」 · 정의 목록 `admin-detail.tsx:229` · `:232` · `item-detail.tsx:326` · 활동 `item-detail.tsx:337` · `admin-detail.tsx:259` · 할 일 설명 `todo-list.tsx:32` |

- 어드민은 **사용자 결정으로 숫자 형식을 하이픈으로 정했다**(어드민 `docs/decisions.md:19` D11 「날짜 표기 하나(`2026-10-21` · `2026-10-21 09:00` — `lib/format.ts`)」 · 2026-10-21 — 패키지 이전) · 옮길 때 그대로 둠(D43 ② 「**날짜 꼴은 그대로**(2026-10-21 09:00 — 사용자 결정 2026-10-21) · `Intl.DateTimeFormat` 대신 서울 +9시간 고정 셈 … `dateText`(2026.10.21)로 바꾸지 않음」). 원문 G9에는 없지만 같은 원인(패키지 날짜 글 형식이 모자람)의 같은 결과다
- 패키지 데모 앱도 직접 계산을 한다: `lib/mock/seed.ts:17` `dateText`(패키지 것과 같은 계산을 따로) · `:78` · `:84` 「2026.11.25 09:10」(24시간 — 패키지 `timeText`는 「오전 9:10」 12시간 형식 · `date-text.ts:48-58`) → 데모 주문 상세 활동 `order-detail.tsx:237` · 검토 헤더 meta `review-frame.tsx:281`
- 그래서 **지금 화면에 나오는 날짜 형식이 다섯**이다: 패키지 「2026.10.12」 · 웹 「10월 12일 (월)」 · 웹 「10월 15일(목)」 · 어드민 「2026-10-21」 · 시각은 패키지 12시간 「오전 9:05」 ↔ 어드민 · 데모 24시간 「09:00」

### 2. 패키지 지금 형태(40b1717)

- `components/input/date-text.ts`
  - `readDate(iso)`(12-19) — `@internationalized/date` `parseDate`. **날짜만 있는 ISO만 읽는다** — 시각이 든 값은 null → `dateText`가 빈 글(node로 확인: `parseDate("2026-10-12T09:00:00Z")` → 「Invalid ISO 8601 date string … Use parseAbsolute() instead.」). 어드민의 `lastLoginAt` · 활동 시각 같은 값은 넣을 수 없다
  - `dateText(iso)`(21-23) — 「2026-11-25」 → 「2026.11.25」(하이픈을 점으로 바꿀 뿐 · 형식 인자 없음)
  - `dateRangeText(from, to)`(25-33) — 「2026.11.25 - 2026.11.30」
  - `timeText(text)`(48-58) — 「HH:MM」 → 「오전 9:05」. 주석: 「런타임 ICU(Intl.DateTimeFormat)에 맡기지 않는다 — ICU · CLDR 판마다 글이 달라질 수 있고(CLDR 49의 한국어 날짜 「/」처럼) 서버와 브라우저의 판이 다르면 서버 HTML과 첫 렌더가 갈린다. 낱말은 문구(copy/ko.ts time.am · pm)」
  - 날짜 + 시각을 한 글로 내는 것은 없다 · 시간대를 받는 것도 없다(`AriaRouter timeZone` · `useTimeZone`은 있음 — `aria-router.tsx:26-56`)
- 규칙 27(`docs/규칙.md:102`): 「날짜 표기 | **2026.11.25**, 기간 **2026.11.25 - 2026.11.30** | 제안은 YYYY-MM-DD → 여쭘-2(3A)가 바꿈 | `dateText` · `dateRangeText` · `DateField` · `DateRange`. 값(저장 · 주소)은 ISO 그대로」 · 4.13(633): 「범위는 하이픈 「10 - 20」, 물결을 쓰지 않습니다. 날짜는 2026.11.25, 기간은 2026.11.25 - 2026.11.30(여쭘-2)」. **요일 · 월일 형식 · 상대 형식 · 연도 생략 규칙은 없다**(규칙 · 05 정한 것 · 권고 기록 grep 0)
- 결정 121(`docs/decisions.md:127`): 「런타임 ICU에 날짜 · 시각 글을 맡기는 호출을 막는 린트(…)를 D10 ②의 공유 ESLint 설정에 넣어 앱(보일러플레이트)에도 검」. 그 앞 줄(`docs/decisions.md:126` · 2026-12-03): 「유지 줄기 `v0.1.x`(00a6750 = v0.1.1에서) — 날짜 · 시각 구획 글 ICU 독립(680409e)을 0.1 줄에 옮긴 v0.1.2(release 3f821c4 · v0.1.x abb95a6)」. 680409e 커밋 글: 「원인: CLDR 49가 한국어 숫자 날짜 꼴을 y. M. d. → y/M/d로 바꿈. Homebrew node는 시스템 ICU 79에 링크돼 서버는 2026/11/25, 브라우저(CLDR 48)는 2026. 11. 25. → judgement copy · pack 각 45/1,266 빨강.」
- 린트: `no-runtime-date-format` — 닫은 목록 `RUNTIME_DATE_PATHS` 11가지(`rules.ts:448-513` — Intl.DateTimeFormat · RelativeTimeFormat · DurationFormat · DisplayNames dateTimeField · toLocaleDateString · toLocaleTimeString · Date · Temporal의 toLocaleString · DateFormatter · useDateFormatter · 글 없는 DateSegment). 메시지가 대신 쓸 것으로 `DATE_REPLACES = "dateText · dateRangeText · timeText(kriedombu-ui)"`(`assembly.ts:147`)를 가리키는데 **그 셋으로 「10월 12일 (월)」을 만들 수 없다** — 잎이 직접 계산으로 가는 이유
- 문구(`copy/ko.ts`): `date`(133-149 — 달력 · 범위 안내 · 「오늘」) · `time`(150-164 — 「오전」 · 「오후」 · 「시」). 요일 · 월 · 일 낱말은 없다
- 계약(`contract/openapi.yaml:3889-3895` · `3986-3989`): `dateText: (iso: string | null | undefined) => string` · `dateRangeText` · `timeText` — 형식 인자 없음. README 283줄: 「`dateText` · `dateRangeText` · `timeText` | 「2026.11.25」 · 「2026.11.25 - 2026.11.30」 · 「오전 9:05」 글」
- 날짜를 담는 컴포넌트: `Timeline`만 `<time dateTime>`을 그린다(`Timeline.tsx:15` `at: { dateTime: string; text: string }` · `:84`). 표 열(`Column.cell` — `table-types.ts:13`) · 정의 목록 · 헤더 `meta` · 카드는 날짜를 그냥 글로 받는다. `Column.isNowrap` 설명이 「짧은 값(번호 · 날짜 · 수단)」(`table-types.ts:19-20`)
- 입력 칸: `DateField` · `DateRange`는 세그먼트 글을 「2026.11.25」 형식으로 그린다(`segment-field.tsx` literalText — 680409e) — 정적 날짜 글과 입력 칸의 형식이 지금은 같다

### 3. 레퍼런스

#### 국립국어원 — 한글 맞춤법 부록 「문장 부호」(2017 고시 · https://korean.go.kr/kornorms/regltn/regltnView.do?regltn_code=0001&regltn_no=287 — 부록을 직접 읽음)
- 마침표 (2): 「아라비아 숫자만으로 연월일을 표시할 때 쓴다.」 예 「1919. 3. 1.」 · 「10. 1.~10. 12.」. 해설: 「‘일’을 나타내는 마침표는 생략해서는 안 된다.」 — **표준 숫자 형식은 「2026. 10. 12.」**(띄어 쓰고 끝 마침표). 패키지 「2026.10.12」는 이와 다르다 — 규칙 27이 사람 판정(여쭘-2 3A)으로 고른 것이라 이 누락 기능에서 다시 열지 않고 적기만 한다
- 소괄호 (1): 「주석이나 보충적인 내용을 덧붙일 때 쓴다.」 예 「**2014. 12. 19.(금)**」 — 요일은 괄호로 · 괄호 앞 **붙임**
- 물결표: 「기간이나 거리 또는 범위를 나타낼 때 쓴다.」 예 「9월 15일~9월 25일」 · 붙임 「물결표 대신 붙임표를 쓸 수 있다.」 예 「9월 15일-9월 25일」 — 패키지 「 - 」(앞뒤 띄움 · 물결 없음 — 4.13)은 이 붙임의 형식을 띄어 쓴 것

#### Unicode CLDR · ECMA-402 `Intl.DateTimeFormat`(이 기계에서 node로 찍음 — 결정 121 때문에 런타임에서 쓰지 않고 형식의 출처로만)
| 선택 | ICU 73.2 · CLDR 43.1(node 20.11) | ICU 79.1 · CLDR 49.0(node 24.22 · 26.13) |
| --- | --- | --- |
| `{ month: "long", day: "numeric", weekday: "short" }` | 10월 12일 (월) | 10월 12일 (월) |
| `{ year, month: "long", day, weekday: "short" }` | 2026년 10월 12일 (월) | 2026년 10월 12일 (월) |
| `dateStyle: "full"` | 2026년 10월 12일 월요일 | 같음 |
| `dateStyle: "long"` | 2026년 10월 12일 | 같음 |
| `{ month: "short", day: "numeric" }` | 10월 12일 | 같음 |
| `{ year, month: "numeric", day: "numeric" }` | 2026. 10. 12. | **2026/10/12** |
| `dateStyle: "medium"` | 2026. 10. 12. | 2026. 10. 12. |
| `{ month: "numeric", day, weekday: "short" }` | 10. 12. (월) | 같음 |
- `formatToParts`(요일 붙은 월일): `10월` · ` ` · `12` · `일 (` · `월` · `)` — **CLDR 한국어 형식은 괄호 앞 띄움**(국립국어원 예와 다름)
- 글로 된 형식(월 · 일 · 요일)은 CLDR 43 → 49 사이 바뀌지 않았고 숫자 형식만 바뀌었다 — 패키지가 형식 글을 굳혀 계산으로 내면(지금 `timeText`처럼) ICU 버전과 무관하다
- `Intl.RelativeTimeFormat("ko", { numeric: "auto" })`: 「어제」 · 「오늘」 · 「내일」 · 「3일 전」 · 「2시간 전」(같은 기계)

#### Carbon — Date picker usage(https://carbondesignsystem.com/components/date-picker/usage/)
- 「The date format can be displayed differently depending on your location.」 · **「Localizing static dates in the same UI is also recommended if you choose to localize your date entries.」** — 입력 칸과 정적 날짜 글은 같은 형식으로
- 요일: 「Use a calendar picker when the user needs to know a date's relation to other days such as the day of the week it falls on or its proximity to today.」 — 요일이 필요한 때를 「다른 날과의 관계」로 짚음
- Carbon 글쓰기(https://carbondesignsystem.com/guidelines/content/writing-style/)에는 날짜 형식 규칙이 없고 IBM Style에 맡긴다 — 확인 못 함

#### Shopify Polaris — Grammar and mechanics(https://shopify.dev/docs/apps/design/content/grammar-and-mechanics · 옛 polaris.shopify.com 주소는 옮겨짐)
- 「Use the month's full name. If there isn't enough space, then use three-letter abbreviations.」 · **「Don't write dates with numerals only.」**(Don't 「12/11/24」)
- 「Use consistent timestamp formats by following these examples.」 — Less than 1 min 「Just now」 · 1–60 min 「13 minutes ago」 · Today 「10:30 am」 · Yesterday 「Yesterday at 10:30 am」 · In the last 7 days 「Friday at 10:30 am」 · 7 days to 1 year 「Aug 14 at 10:30 am」 · More than 1 year 「Aug 14, 2016」 — **1년 안은 연도 생략 · 7일 안은 요일**
- 「For all translations, the `Intl.DateTimeFormat` JavaScript object localizes the time format automatically.」(런타임 ICU — 이 패키지는 결정 121로 고르지 않음)

#### Atlassian — Date and time(https://atlassian.design/foundations/content/date-time)
- 「The full date format is weekday, month, day, year.」 · 「A long date format is month, day, year」 · 「The medium date format is abbreviated month, day, year. Only use this format when space is limited.」
- 상대: 「the easiest way to describe something that happened very recently is using the 'ago' format.」 · 7일을 넘으면 날짜 도장 · 「You should always provide a way for people to see the actual timestamp, usually via a tooltip.」
- 한 화면 형식 섞임 · 목록 vs 상세 규칙은 문서에 없음

#### Primer — RelativeTime guidelines(https://primer.style/product/components/relative-time/guidelines)
- 「Use precise dates for future relevant dates.」 · 「Don't use relative dates for future specific dates.」 · 「Use precise dates when the user needs to know the exact time of past dates.」
- 임계값: 지난 한 달 안은 「X days ago」 · 지난 달들은 「on D MMM」(연도 없음) · 지난 해들은 긴 형식(연도 있음) — **같은 해면 연도 생략**(규칙 문장은 없고 예로만 — 확인한 범위)

#### GitLab Pajamas — Date and time(https://design.gitlab.com/content/date-and-time)
- 기본은 절대 형식(「display date and time information in the absolute format」) · 줄인 날짜는 「use a tooltip to show the full date, time, and timezone.」

#### GOV.UK — A to Z style guide 「Dates」(https://guidance.publishing.service.gov.uk/writing-to-gov-uk-standards/style-guides/a-to-z-style-guide/)
- 「do not use ordinal numbers for the day」 · 「4 June 2017」 · 「use ‘to’ in date ranges and not hyphens, en rules or em dashes」 · 요일은 여는 시각 예(「Monday to Friday, 9am to 5pm」)에만

#### 정리 — 레퍼런스끼리 같은 것
1. 숫자만 쓴 날짜를 피하라는 쪽(Polaris 「Don't write dates with numerals only」 · GOV.UK 글 달 이름 · Atlassian 달 이름)이 다수. 한국어 표준(국립국어원)은 숫자 형식을 인정한다 — 한국어 달 이름은 숫자라 「10월」이 곧 글 형식
2. 형식은 **길이 단계로 닫는다**(Atlassian full · long · medium · CLDR dateStyle · Polaris 시간 표) — 화면이 아무 형식이나 짓지 않는다
3. 요일은 **가까운 날(7일 안) · 일정 · 다른 날과의 관계**에서 붙는다(Polaris 「Friday at …」 · Carbon 달력 · GOV.UK 여는 시각)
4. 연도는 **같은 해면 뺀다**(Polaris 1년 안 · Primer 지난 달들) — 기준 「오늘」이 필요
5. 입력 칸과 정적 날짜는 **같은 형식**(Carbon)
6. 줄인 형식 · 상대 형식에는 **온 날짜를 볼 길**(Atlassian · GitLab 툴팁 · Primer). 기계가 읽는 값은 HTML `<time datetime>`(패키지 `Timeline`이 이미 함)
7. 목록 vs 상세 규칙을 따로 둔 레퍼런스는 찾지 못함

### 4. 후보

공통(셋 모두): 형식 글은 **런타임 ICU 없이 계산**으로(결정 121 그대로 · `timeText`와 같은 길) · 요일 낱말은 문구(`copy/ko.ts` `date.weekdays`) · 받는 값은 ISO 날짜 · 시각이 든 ISO(시각이 들면 `useTimeZone`의 시간대 — 기본 Asia/Seoul — 로 날짜를 계산. 서울은 1988년 뒤 서머타임이 없어 +9 고정 계산 = IANA Asia/Seoul — 어드민 `lib/format.ts:5`의 근거를 옮김).

| | 가. 형식 열거형(함수 하나 · 길이 단계) | 나. 한 형식 유지(지금) | 다. 가 + 날짜 컴포넌트 `DateText`(`<time>`) + 위치 규칙을 템플릿에 |
| --- | --- | --- | --- |
| API | `dateText(value, { style?: "numeric" \| "monthDay" \| "long"; weekday?: boolean; today?: string })` — numeric 「2026.10.12」(기본 · 지금과 같음) · monthDay 「10월 12일」 · long 「2026년 10월 12일」 · `weekday`면 「 (월)」 · `today`를 주면 monthDay가 다른 해일 때 연도를 붙임 + `dateTimeText(value, { hour12? })` 「2026.10.12 09:05」 · `dateRangeText`도 같은 style | `dateText` 그대로(숫자 형식만) · 시각 든 값만 읽게 고침 | 가의 함수 + `<DateText value style weekday />`(`<time dateTime={ISO}>` + 줄인 형식이면 온 날짜 툴팁 — `Truncate` 툴팁과 같은 길) · `Column`에 `type: "date"`(표 날짜 열은 numeric 고정 · isNowrap) |
| 잎이 고르는 것 | 형식 이름 셋 중 하나 + 요일 켬 | 없음 | 문장 안은 함수 · 혼자 선 날짜는 컴포넌트 · 표는 고르지 않음 |
| 웹 영향 | 직접 계산 둘(`formatSampleDate` · `formatDate`) → `dateText(iso, { style: "monthDay", weekday: true })` · 괄호 띄움이 판정 3의 형식으로 하나가 됨(지금 둘이 다름) | 웹 직접 계산 두 함수를 호출하는 13곳이 「2026.10.12」로 — 요일을 잃음 · 문장 「2026.10.15까지 이용해요」 | 가 + 데모 표 열은 numeric으로 바뀜(판정 5 가면) |
| 어드민 영향 | `lib/format.ts` 날짜 둘 → `dateText` · `dateTimeText` — 하이픈 → 점(판정 7) | 날짜 → 점 · 시각 든 값은 여전히 직접 계산 | 가 + 표 열 `type: "date"` |
| 원칙 1 | 맞음 — 형식이 닫힘(셋) · 글자 · 띄움 · 괄호 · 연도 규칙은 시스템 | 맞음(가장 닫힘) — 그러나 요일이 필요한 위치를 잎이 다시 직접 계산으로 만듦(지금 그대로) | 가장 맞음 — 위치마다 형식까지 시스템 |
| 원칙 2 | Atlassian full · long · medium · CLDR dateStyle · Polaris 시간 표 | 국립국어원 숫자 형식(점 · 띄움은 다름) | 가 + HTML `<time>`(Timeline 선례) · Primer · GitLab 툴팁 |
| 에이전트 컴포지션 불안정 | 형식 이름을 형으로 막음 · 린트 메시지(`DATE_REPLACES`)가 가리키는 것으로 「10월 12일 (월)」을 만들 수 있게 됨 → 직접 계산 동기가 사라짐 | 직접 계산 동기가 남음 — 린트가 직접 계산을 못 막음(아래 구멍) | 표 · 혼자 선 날짜에서 형식을 고를 곳이 없어짐 · 대신 API가 커짐(컴포넌트 하나 · 열 형 하나) |
| 버전 | minor(인자 더함 · 기본 형식 그대로) | patch | minor |

조사에서 드러난 린트 구멍 — 원인 패턴 「컴포지션 린트가 보는 패턴 밖의 같은 일」(G3 · G5 · G7 묶음과 같은 종류): 직접 계산 날짜(`getUTCMonth() + 1` · `` `${m}월 ${d}일` `` · `.replaceAll("-", ".")`)는 `no-runtime-date-format`이 짚지 않는다(닫은 목록이 ICU 길만 — `rules.ts:448-513`). 웹 둘 · 어드민 하나 · 이 레포 데모 `lib/mock/seed.ts:17`이 그 길이다. 막을지는 구현 버전에서 함께 본다(정규식 짐작이라 헛 실패가 날 수 있음 — 위반 주입으로 검사하지 않음 · 추정).

### 5. 권고

**가(형식 열거형)** 를 권고한다. 다의 `<time>` 컴포넌트는 판정 6으로 따로 묻는다.

이유:
1. 원칙 1 — 형식을 셋으로 닫고 글자 · 띄움 · 괄호 · 연도 규칙을 시스템이 쥔다. 지금은 「형식 하나」라 시스템이 오히려 **다섯 형식의 직접 계산**을 낳았다(1절) — 나는 그 원인을 그대로 둔다
2. 원칙 2 — 길이 단계로 닫는 것은 Atlassian(full · long · medium) · CLDR dateStyle · Polaris 시간 표가 같다. 요일 붙은 월일 형식은 CLDR 한국어 형식 그대로이고 CLDR 43 → 49에서 바뀌지 않았다(3절 표) — 계산으로 굳혀도 ICU 버전과 갈리지 않는다
3. 결정 121을 뒤집지 않는다 — `timeText`(문구 + 계산)와 같은 길이고, 린트 메시지가 가리키는 `dateText`가 잎이 원한 형식을 낸다 → 에이전트가 직접 계산으로 갈 이유가 없어진다
4. 기본 형식이 그대로(numeric)라 이미 `dateText`를 쓰는 곳(`DateField` · `DateRange` 제한 글 · 데모 앱)과 규칙 27이 바뀌지 않는다. Carbon 「입력과 정적 날짜는 같은 형식」도 기본 형식에서 지켜진다
5. 다(`Column type: "date"`로 위치마다 형식을 강제)는 목록 vs 상세 규칙의 레퍼런스가 없다(3절 정리 7) — 위치 규칙은 사용법 문서로 먼저 두고(판정 5), 컴포넌트 강제는 근거가 생길 때

### 6. 근거 없음 · 확인 못 함

- **근거 없음**: 목록 · 표 · meta와 상세 본문에서 형식을 달리하는 규칙 — 레퍼런스 다섯 모두 없음(판정 5는 사람이 고름)
- **근거 없음**: 요일 괄호 앞 띄움 — 국립국어원 예(붙임 「2014. 12. 19.(금)」)와 CLDR(띄움 「10월 12일 (월)」)이 다르고, 잎도 둘 다 씀(판정 3)
- **근거 없음**: 어드민 하이픈 형식(D11 사용자 결정 · 2026-10-21)과 패키지 점 형식(규칙 27 · 여쭘-2) 가운데 어느 쪽 — 둘 다 사람 판정이다. 원칙 1로는 시스템 쪽(점)이지만 어드민 판정을 다시 여는 일이라 판정 7로 올림
- **근거 없음**: 시각의 12 · 24시간 — 패키지 `timeText`는 12시간(05 15 판정) · 어드민 · 데모 앱 활동은 24시간 · Polaris는 12시간(영어). 한국어 레퍼런스 찾지 못함(판정 8)
- 범위 밖(적기만 함): 상대 형식(「3일 남음」 · 「2시간 전」) — 웹 `dueLabel` 직접 계산 · `DueText`는 글만 받음 · `Intl.RelativeTimeFormat`은 결정 121로 막힘. G9 원문에 없다
- 범위 밖(적기만 함): 국립국어원 숫자 형식(「2026. 10. 12.」)과 규칙 27(「2026.10.12」)의 차이 — 사람 판정(여쭘-2 3A)으로 정한 것
- **확인 못 함**: Carbon의 날짜 표시 규칙 본문(IBM Style 페이지 — 읽지 않음) · Polaris 「dates」가 옛 문서 사이트에서 따로 있었는지(옮겨진 페이지만 읽음) · Primer 연도 생략의 규칙 문장(예로만 봄)
- **확인 못 함**: 「10월 12일 (월)」과 「2026.10.12」의 실제 너비 차이 · 표 열(`isNowrap`)에서 360 너비 리스트가 넘치는지 — 브라우저로 측정하지 않음(추정: 한글 넷이 들어 비슷하거나 조금 넓음)
- **확인 못 함**: 잎에서 `kriedombu-ui check` 억제 목록을 돌려 보지 않음 — 직접 계산은 억제가 아니라 0으로 셈(grep)

### 판정 항목과 그리는 법

#### 판정 항목(원칙 3 — 하나씩)

| # | 판정 항목 | 후보 | 권고 |
| - | --- | --- | --- |
| 1 | 날짜 형식 수 | 가 숫자 하나(지금 — 후보 나) / 나 숫자 + 월일 둘 / 다 숫자 + 월일 + 연월일 긴 형식 셋(Atlassian full · long · medium) | **다** — 「2026년 10월 12일 (월)」은 안내 문장 · 완료 화면에서 다른 해일 때 필요(판정 4와 함께) |
| 2 | 월일 형식의 요일 | 가 쓰는 쪽이 켬(`weekday`) / 나 월일 형식은 늘 요일 / 다 요일 없음 | **가** — 요일은 일정 · 가까운 날에서만(Polaris 7일 · Carbon 달력) |
| 3 | 요일 괄호 앞 띄움 | 가 띄움 「10월 12일 (월)」(CLDR · 웹 kit) / 나 붙임 「10월 12일(월)」(국립국어원 소괄호 예 · 웹 신청 화면) | **근거 없음 — 사람이 판정**(권고를 두지 않음 · 그림으로 견줌) |
| 4 | 연도 | 가 `today`를 주면 다른 해일 때만 연도(Polaris · Primer) / 나 월일 형식은 늘 연도 없음 · 쓰는 쪽이 긴 형식을 고름 / 다 늘 연도 | **가** — 컴포넌트는 시계를 보지 않고(`DueText` 관례) 기준 날은 앱이 줌 |
| 5 | 위치마다 형식 | 가 표 · 목록 항목 · 카드 · 헤더 meta · 입력 칸 옆 = 숫자 · 안내 문장 · 상세 일정(종료일 · 마감) = 월일(사용법 문서 규칙) / 나 위치 규칙 없음(앱이 고름) / 다 가를 컴포넌트가 강제(`Column type: "date"` 등) | **가** — 근거 없음 항목이라 사람이 판정 |
| 6 | 혼자 선 날짜를 `<time dateTime>`으로 | 가 `DateText` 컴포넌트(줄인 형식은 온 날짜 툴팁) / 나 함수 글만(지금 · `Timeline`만 `<time>`) | **나** — 레퍼런스 툴팁은 상대 형식 · 줄인 형식에 대한 것이고 이번 형식은 줄이지 않음. 근거가 약해 사람이 판정 |
| 7 | 어드민 숫자 형식 | 가 점으로 맞춤(규칙 27 — 어드민 D11을 다시 엶) / 나 하이픈 형식을 열거형에 더함 | **가** — 원칙 1(시스템이 정함). 어드민 D11은 패키지 이전 결정이라 사람이 다시 판정 |
| 8 | 날짜 + 시각 형식 | 가 「2026.10.12 09:05」 24시간(어드민 · 데모 앱 지금) / 나 「2026.10.12 오전 9:05」(`timeText` 형식) | **근거 없음 — 사람이 판정**. 권고를 둔다면 나(05 15 판정 · 시스템 시각 형식 하나) |

#### 판정 페이지에서 지금 컴포넌트로 그릴 방법

위치: `app/gap/[slug]/g9.tsx`(새) · `slugs.ts` `GAP_SLUGS`에 `"g9"` · `gap-demo.tsx` `DEMOS`에 `g9: G9` · 이음 CSS는 필요 없을 것으로 봄(형식은 글만 바뀜 — 필요하면 `app/gap/g9.css`). 검토 모드만(`page.tsx` 그대로).

- **형식 흉내**: `g9.tsx` 안에 판정 페이지 도우미 `fmt(iso, o)` — 계산으로만(앱 린트 `no-runtime-date-format` 때문에 `Intl` 금지 · 웹 `kit.ts:173-177`과 같은 계산) · 요일 글자 「일월화수목금토」. 기준 날 `TODAY = "2026-12-07"`(고정 — 그림이 날마다 바뀌지 않게)
- **데모 날짜**: 2026-10-12(월) · 2026-10-15(목) · 2026-12-29(화) · **2027-01-04(월 — 다른 해)** · 2025-11-20(목 — 지난해) · 시각 든 값 `2026-12-07T00:05:00Z`(서울 09:05)
- **셸**: `screen`에 따라 — 표는 `NextNavLocation` > `Scope theme="admin" radius="base"` > `AdminFrame`(g3과 같은 패턴) · 카드 · 상세는 `SiteFrame`(g1의 셸 패턴 — 웹 위치)

질의(`?k=v` — 모르는 값은 첫 값 = 권고):

| 질의 | 값 | 그리는 것(컴포넌트 · props) |
| --- | --- | --- |
| `screen` | `table` · `cards` · `detail` | table: `ListPage width="full" header={{ title: "신청", meta: "전체 5건" }}` > `DataTable narrow="list"` 열 [이름(`isRowHeader`) · 상태 `StatusBadge` · 신청일(`isNowrap` · 날짜) · 마지막 로그인(`isNowrap` · 날짜 + 시각)] 다섯 행. cards: `ListPage` > `CardGrid` > `ProductCard` 넷(`media`에 `Photo src={null}` · `name` · `description={`${날짜} · 강남점`}` — 웹 `sample-bits.tsx:40` 형식). detail: `DetailPage header={{ title: "요가 기초반", meta: `#A-1001 · ${날짜} 신청` }} aside={<Panel title="신청 정보"><DetailList items={[신청일 · 기간(시작 - 끝) · 마감]} /></Panel>}` + 본문 `Panel` > `Prose` 「${날짜}까지 이용합니다. 마감 전까지 취소할 수 있습니다.」 + `Timeline items` 둘(`at: { dateTime, text: 날짜 + 시각 }`) |
| `form` (판정 1 · 2 · 3) | `num` · `md` · `mdw` · `mdwt` · `long` · `std` | 월일 위치에 넣는 형식: num 「2026.10.12」(지금) · md 「10월 12일」 · mdw 「10월 12일 (월)」(띄움) · mdwt 「10월 12일(월)」(붙임) · long 「2026년 10월 12일 (월)」 · std 「2026. 10. 12.(월)」(국립국어원 — 비교용) |
| `where` (판정 5) | `split` · `same` | split: 표 열 · 카드 줄 · 헤더 meta는 num, 정의 목록 · 안내 문장 · 기간은 `form`. same: 모든 위치 `form` |
| `year` (판정 4) | `other` · `always` · `never` | md · mdw · mdwt에 연도: other는 `TODAY`와 다른 해(2027-01-04 · 2025-11-20 행)에만 「2027년 1월 4일 (월)」 · always 늘 · never 없음 — 해 넘는 행이 어떻게 읽히는지 견줌 |
| `admin` (판정 7) | `dot` · `dash` | table의 num 형식: 「2026.10.12」 / 「2026-10-12」(어드민 지금) |
| `time` (판정 8) | `h12` · `h24` | 마지막 로그인 열 · Timeline: 「2026.12.07 오전 9:05」 / 「2026.12.07 09:05」 |
| `tag` (판정 6) | `text` · `time` | time이면 혼자 선 날짜(정의 목록 값 · 카드 줄)를 `<time dateTime="2026-10-12">`로 래퍼 — 그림은 같고 접근성 트리만 다름(그림 판정 아님 · 글 항목) |

- 그림: 지금 판정 HTML과 같이 라이트 · 다크 × 360 · 800 · 1280. 360에서 `DataTable narrow="list"`가 리스트로 바뀐 뒤 날짜 열이 「이름: 값」 줄로 어떻게 읽히는지 · 카드 줄이 두 줄로 넘는지를 본다
- 한 화면 섞임 그림: `screen=detail&where=split&form=mdw`(meta는 숫자 · 사이드 영역은 월일 요일)와 `where=same`을 나란히
- 확인할 것: `ProductCard`의 `media` · `description` 슬롯 이름과 `CardGrid` 사용법은 `/parts/product-card` 데모를 먼저 볼 것(확인 못 함) · `DetailList` 항목 형(`label` · `value` — `DetailList.tsx:12-14`)

---

## G11 — `TextLink`에 없는 「문서째 다시 열기」 (조사 · 2026-12-07)

- 원문(`docs/D10-옮기기-누락-기능.md` 35줄): 「G11 | `TextLink` | 문서째 다시 열기 | 웹 「새로고침」을 `<a>`로」
- 읽은 곳: kriedombu-ui `master` 40b1717(`components/nav/TextLink.tsx` · `components/behavior/aria-router.tsx` · `components/button/ButtonLink.tsx` · `LinkRoot.tsx` · `Button.tsx:14-15` · `RetryButton.tsx` · `components/notice/CommandResult.tsx` · `ErrorState.tsx` · `components/next/next-router.tsx` · `back-forward-refresh.tsx` · `use-list-query.tsx:115` · `components/copy/ko.ts` 31-37 · 503 · 510-515 · `app/(kui)/parts/_demos/command-result.tsx` 66-84 · `alert.tsx` 128-140 · `components/lint/rules.ts` · `assembly-fields.ts:86`) · Next 16.5.0 문서 `node_modules/next/dist/docs/`(`file-conventions/error.md` · `functions/use-router.md` · `functions/refresh.md` · `components/link.md` · `config/next-config-js/deploymentId.md` · `getting-started/linking-and-navigating.md`) · 웹 보일러플레이트 master 3161ad3(읽기만 · 커밋 b82930a · b8d1c59 · `docs/backlog.md` 311-333) · 어드민 811c1ef 사본(읽기만)
- 말: **문서째 다시 열기(hard reload)** = 브라우저가 문서를 새로 받아 JS 번들 · 클라이언트 상태를 모두 새로 시작하는 것 · **앱 안 이동(soft navigation)** = Next `Link` · `router.*`가 서버 화면 조각(RSC)만 받아 바꾸는 것 · **다시 읽기** = `router.refresh()`(같은 주소의 서버 화면만 새로 받음 — 클라이언트 상태 유지)

### 1. 잎이 직접 만든 것 · 잃은 것

억제는 0이다 — 네이티브 `<a>`에 직접 쓴 클래스를 붙인 것은 컴포지션 린트가 짚지 않아 억제 목록에 잡히지 않는다(아래 「린트 구멍」).

| # | 어디(웹 3161ad3) | 잎이 그린 것 | 원한 것 | 왜 패키지로 안 되는가 |
| - | --- | --- | --- | --- |
| 1 | `lib/sample/screens/request-panel.tsx:42-43` · `:130-145` (데모 신청 영역 — 명령 결과의 「다음 할 일」) | `<a href={here} className="font-semibold text-link underline underline-offset-4">새로고침</a>` · `here = usePathname()`(`:74`) · 주석 「「새로고침」은 문서째 다시 연다(<a>) — kriedombu-ui TextLink는 앱 안 이동(Next Link)만이라 글 링크 꼴을 여기서 쓴다(누락 기능 목록)」 | 모르는 거절 code · 예상 밖 응답일 때 화면을 문서째 다시 엶 | `TextLink`는 안쪽 주소면 늘 앱의 링크 컴포넌트(Next `Link`)로 그린다(`aria-router.tsx:58-78` `AppLink` — 네이티브 `<a>`는 바깥 · 새 탭 · 내려받기 · 라우터 없을 때만). 문서째 갈 길(prop)이 없다 |
| 2 | `lib/sample/screens/cancel-request.tsx:34` · `:73` · `:85-91` (데모 신청 취소 결과) | 같은 패턴(클래스를 줄에 바로) | 같음 | 같음 |

- 처음 만든 커밋 b82930a(backlog 41 · 「거절 응답의 detail이 비면 code별 계약 문구로, 모르는 code는 「예상 밖 응답」 + 문서째 새로 고침」): 「모르는 코드면 예상 밖 응답의 문구 + 「화면 새로 고침」(그 화면 주소를 <a>로 — 문서째 다시)」. 글은 그 뒤 「새로고침」으로 바뀜(312e870 용어 정리)
- 패키지로 옮긴 커밋 b8d1c59: 「신청 칸 안내 → Alert + AlertActions · 「새로고침」은 문서째 다시 여는 <a>로 남김(TextLink는 앱 안 이동만 — 누락 기능 목록)」 — 같은 파일의 다른 링크(「내 신청 보기」 등)는 `TextLink isStandalone`으로 옮김
- **왜 문서째인가**: 잎 문서에 이유 문장은 없다. 같은 묶음 backlog 40(`docs/backlog.md:319-325`)은 반대로 「연결 오류 · 401 때는 `router.refresh()`를 하지 않는다」 — 이유 「끊긴 채 다시 읽으면 Next가 문서째 이동으로 넘겨 브라우저 오류 화면이 된다」(`request-panel.tsx:6-7`). 모르는 code는 「앱의 계약이 서버보다 낡았다」는 신호라 JS 번들까지 새로 받게 한 것으로 읽힌다(**추정**). Next 16에서는 `deploymentId`를 두면 버전이 갈린 것을 스스로 알고 문서째 이동으로 바꾼다(`deploymentId.md:34` — 3절)
- **결함 하나(코드 읽기)**: `here = usePathname()`은 **질의 · 조각을 버린다**. 데모 상세(`/sample/items/it-01?…`)에서 「새로고침」을 누르면 질의가 떨어진 주소로 간다 — 「다시 열기」가 아니라 「다른 주소로 이동」이 된다. 같은 주소로 가는 링크면 HTML 표준이 기록을 바꿔 끼우지만(3절 HTML), 질의가 다르면 기록이 하나 쌓인다(추정 — 브라우저로 측정하지 않음)
- 같은 패턴 훑기 — 웹 `app/(site)/(sample)/sample/page.tsx:75-90`: 목록 불러오기 실패 「다시 시도」 · 빈 목록 「새로고침」을 `ButtonLink href="/sample"`로 둠 → 앱 안 이동(문서째 아님) · 질의 버림. 패키지 `ErrorState onRetry`가 있으나 서버 화면이라 쓰지 않은 것으로 보임(추정)
- 같은 패턴 훑기 — 어드민 811c1ef: 네이티브 `<a>` · `location.reload` 0(grep). `app/error.tsx:1-32`는 Next 16 `retry`를 `ErrorState onRetry`에 전달(주석 「「다시 시도」는 Next 16의 retry()(경계 안을 다시 불러 그린다 — 문서 error.md: reset보다 retry를 권한다)」). `app/global-error.tsx:4` 「링크 라우터가 없어 「홈으로」는 쪽을 새로 불러온다」 — 라우터 맥락이 없으면 `ButtonLink`가 네이티브 `<a>`가 되는 길(`aria-router.tsx:65`)을 이미 쓴다. G11 누락 기능 없음

### 2. 패키지 지금 형태(40b1717)

- `TextLink`(`components/nav/TextLink.tsx`): props `href` · `children` · `variant`(text · cell · sub) · `tone`(link · inherit) · `isExternal`(새 탭 + 아이콘 + 숨은 글) · `isStandalone`(높이 24) · `scroll` · `replace` · `onClick`(23-38). 그리기는 `AppLink`(65-92). 머리 주석: 「안쪽 주소는 앱의 링크 컴포넌트(101 AppLink), 바깥 · 새 탭 · tel · mailto는 <a>」(4)
- `AppLink`(`components/behavior/aria-router.tsx:58-78`): `plain = !Link || !isInner(href) || download !== undefined || (target && target !== "_self")`면 `<a>`, 아니면 앱의 `Link`. 문서째 다시 열 길은 없다. `ButtonLink` → `LinkRoot` → `AppLink`(같음)
- Next 어댑터(`components/next/next-router.tsx:4` · `:37`): `AriaRouter link={Link}`(next/link) — 이것을 둔 앱에서 안쪽 주소는 모두 앱 안 이동
- 「새로고침」을 이미 버튼으로 그리는 선례(데모 앱):
  - `CommandResult` 형(`CommandResult.tsx`): 「`action?: ReactNode` — 다음에 할 일(예: 「화면 새로고침」)」 · 「`retry?: () => void | Promise<unknown>` — 있으면 다시 시도」 → `retry`는 시스템이 `RetryButton`으로 그리고(`:136-142`) `action`은 앱 노드를 그대로 끼움(`:143`)
  - 데모 `app/(kui)/parts/_demos/command-result.tsx:66-84` 「옛 화면」 — `action: <Button variant="outline" data-testid="refresh" onPress=…>{copy.command.refresh}</Button>` 「화면 새로고침」
  - 데모 `alert.tsx:128-140` — `AlertActions` 안 `<Button variant="outline" data-testid="reload">{copy.alert.reload}</Button>` 「새로고침」
  - 곧 **패키지 데모는 「새로고침」을 outline 버튼(동작)으로, 잎은 글 링크(이동)로** 그렸다. 누르면 실제로 무엇을 하는지(데모는 숫자만 올림)는 패키지가 정하지 않았다
- 문구(`copy/ko.ts`): `alert.reload` 「새로고침」(503) · `command.refresh` 「화면 새로고침」(514) · `retry.label` 「다시 시도」(31-37) · `command.retry` 「다시 시도」(510)
- 다시 읽기 · 다시 시도 쪽 재료: `RetryButton`(쉬는 시간 · 처리 중) · `ErrorState onRetry`(`ErrorState.tsx:19-20` · `:86-94` — page는 primary 버튼) · `BackForwardRefresh`(뒤로 돌아온 화면을 `router.refresh()` 한 번 · `back-forward-refresh.tsx:92-96`) · `useListQuery().refresh`(`use-list-query.tsx:115` `router.refresh()`) · `useSave({ refresh })`(`use-save.ts:43-44`)
- `Button variant`에 `"text"`가 있다(`Button.tsx:14-15`) — 글 링크처럼 보이는 버튼 스타일(`ButtonLink`는 `text`를 뺌 · `ButtonLink.tsx:17`)
- 린트: `TextLink`는 HeroUI `Link`를 대신한다는 것만(`assembly-fields.ts:86`). 네이티브 `<a>`에 `text-link` 색 · 밑줄을 직접 붙인 것을 짚는 규칙이 없다(`rules.ts` · `assembly.ts` grep — 위반 주입으로 검사하지 않음)

### 3. 레퍼런스

#### Next 16.5.0 문서(이 레포 `node_modules/next/dist/docs/`)
- `router.refresh()`(`app/api-reference/functions/use-router.md:66-72`): 「Refresh the current route. Making a new request to the server, re-fetching data requests, and re-rendering Server Components. The client will merge the updated React Server Component payload without losing unaffected client-side React (e.g. `useState`) or browser state (e.g. scroll position).」 — 문서째가 아님 · JS 번들은 그대로
- `refresh`(`functions/refresh.md`): 「`refresh` can **only** be called from Server Actions. Use `router.refresh()` in Client Components.」(이 패키지는 Server Actions를 쓰지 않음 — CLAUDE.md 「스택과 관례」)
- error 경계(`file-conventions/error.md:117-157`): `retry` — 「the function will try to re-fetch and re-render the error boundary's children. If successful, the fallback error component is replaced with the result of the re-render.」 · `reset` — 「In most cases, you should use `retry()` instead.」(v16.3.0에서 `retry` 안정 · 331줄). 두 길 모두 **문서째가 아님**
- 앱 안 이동(`getting-started/linking-and-navigating.md:155`): 「Traditionally, navigation to a server-rendered page triggers a full page load. This clears state, resets scroll position, and blocks interactivity.」
- `Link`(`components/link.md`): `reloadDocument` 같은 문서째 prop은 **없다**. 미리 받기를 아예 끄려면 「consider using an `<a>` tag」(344줄) — 문서째 이동은 네이티브 `<a>`가 Next의 길
- 버전 갈림(`config/next-config-js/deploymentId.md:34`): 「When the client detects a mismatch between its deployment ID and the server's (via the response header), it triggers a hard navigation (full page reload) instead of a client-side navigation.」 — 「클라이언트가 낡음」은 앱 설정으로 Next가 스스로 문서째 바꾼다(`guides/self-hosting.md:193` 같은 글)

#### React Router — `Link reloadDocument`(https://reactrouter.com/api/components/Link)
- 「Will use document navigation instead of client side routing when the link is clicked: the browser will handle the transition normally (as if it were an `<a href>`).」 예 `<Link to="/logout" reloadDocument />` — **다른 주소로 문서째 가는 링크**(로그아웃)의 업계 이름. 지금 주소를 다시 여는 데 쓰라는 예는 없다

#### MDN — `Location.reload()`(https://developer.mozilla.org/en-US/docs/Web/API/Location/reload)
- 「The `reload()` method of the `Location` interface reloads the current URL, like the Refresh button.」 — 지금 주소(질의 · 조각 포함)를 그대로 · 브라우저 「새로고침」 버튼과 같은 일

#### HTML 표준 — 같은 주소로 가는 링크(WHATWG navigate · 검색 요약과 브라우저 버그 글로만 봄)
- 「If url equals navigable's active document's URL, and initiatorOriginSnapshot is same origin with navigable's active document's origin, then set historyHandling to "replace".」(https://bugs.webkit.org/show_bug.cgi?id=306802 가 인용 · Firefox https://bugzilla.mozilla.org/show_bug.cgi?id=1998121 고침) — 지금 주소와 **똑같은** `<a href>`는 기록을 쌓지 않고 바꿔 끼운다. 질의가 빠진 주소는 같은 주소가 아니다

#### WAI-ARIA APG
- Button(https://www.w3.org/WAI/ARIA/apg/patterns/button/): 「The types of actions performed by buttons are distinctly different from the function of a link」 · 「Nevertheless, elements occasionally have the visual style of a link but perform the action of a button.」 → button 역할을 주되 **「However, a better solution is to adjust the visual design so it matches the function and ARIA role.」**
- Link(https://www.w3.org/WAI/ARIA/apg/patterns/link/): 「A link widget provides an interactive reference to a resource.」 · 「Authors are strongly encouraged to use a native host language link element」

#### Carbon — Link usage(https://carbondesignsystem.com/components/link/usage/)
- 링크는 「navigate users to another location, such as a different site, resource, or section within the same page.」 · **「Do not use links for actions that will change data or manipulate how it is displayed, change a state, or trigger an action. Instead, use buttons to guide users to specific actions.」** · 「Buttons are used to initialize an action.」

#### GOV.UK — Problem with the service pages(https://design-system.service.gov.uk/patterns/problem-with-the-service-pages/)
- 본문은 「Try again later.」 한 줄 · 이미 넣은 답이 어떻게 되었는지 · 연락처 · 다른 서비스 링크. **다시 시도 · 새로고침 버튼나 링크를 두라는 말이 없다**(피할 것: 「jargon like 500 or bad request」 · 「red text to warn people」)

#### Atlassian — Error messages(https://atlassian.design/foundations/content/designing-messages/error-messages)
- 「just say that something's gone wrong and offer a solution for what people can do.」 · 「Limit your CTA to 1 or 2 words.」 — 새로고침을 버튼으로 할지 링크로 할지는 문서에 없음

#### 정리 — 레퍼런스끼리 같은 것
1. 「새로고침」은 지금 화면을 다시 받는 **동작**이다 — Carbon(상태를 바꾸거나 동작을 일으키면 버튼) · APG(모양을 역할에 맞춤) · MDN(브라우저 새로고침 버튼과 같은 일)
2. 문서째 **다른 주소로 가는 것**은 링크다 — React Router `reloadDocument`(로그아웃) · Next 「`<a>` tag」
3. 오류 경계의 「다시 시도」는 문서째가 아니라 경계 안만 다시 받는다(Next 16 `retry`) — 어드민이 이미 이 길
4. 「클라이언트가 낡았다」는 Next가 버전 번호로 스스로 문서째 바꾼다(`deploymentId`) — 화면의 버튼이 할 일이 아니다
5. 오류 화면에 새로고침 액션을 두라는 규칙은 레퍼런스에 없다(GOV.UK · Atlassian) — 두는지는 앱 흐름(backlog 41)이 정함

### 4. 후보

| | 가. 링크에 문서째 prop(`TextLink` · `ButtonLink` `reloadDocument`) | 나. 동작 — 시스템이 그리는 「화면 새로고침」 버튼(`location.reload()`) | 다. 다시 읽기로 바꿈(`router.refresh()`) |
| --- | --- | --- | --- |
| API | `reloadDocument?: boolean` — `AppLink`가 네이티브 `<a>`로(React Router와 같은 이름). 잎은 `<TextLink href={지금 주소} reloadDocument isStandalone>새로고침</TextLink>` | `CommandResult`에 `reload?: true`(`retry`와 나란히 — 시스템이 `Button variant="outline" size="sm"` 「화면 새로고침」을 그리고 누르면 `window.location.reload()`) + 같은 버튼을 `Alert` · `EmptyState` 위치에 쓰도록 `ReloadButton` 공개(`RetryButton` 옆) | `CommandResult.reload` 같은 위치 · 누르면 `router.refresh()`(Next 어댑터가 전달) |
| 지금 주소 | 잎이 적음 — `usePathname()`처럼 질의를 버리는 실수가 그대로 가능 | 브라우저가 지금 주소 그대로(질의 · 조각 · 기록 그대로) | 지금 주소 그대로 |
| 클라이언트 상태 · JS 번들 | 새로 | 새로 | **그대로** — 잎이 문서째를 고른 이유(낡은 클라이언트 — 추정)를 풀지 못함 · 끊긴 채면 Next가 문서째로 넘겨 브라우저 오류 화면(backlog 40) |
| JS 없이 | 됨 | 안 됨 — 단 이 위치는 명령 결과(JS가 그린 글)라 JS가 늘 있음 | 안 됨 |
| 원칙 1 | 잎이 주소 · 글 · 형태(글 링크 · 버튼 링크)을 고름 | 맞음 — 잎은 켬/끔만 · 글 · 형태 · 하는 일은 시스템 | 맞음(위치는 나와 같음) |
| 원칙 2 | React Router `reloadDocument` — 그러나 그 예는 **다른 주소**(로그아웃) | Carbon 「actions → buttons」 · APG 「모양을 역할에 맞춤」 · MDN reload · 패키지 데모(`command-result` · `alert` 데모가 이미 outline 버튼) | Next `router.refresh()` |
| 에이전트 컴포지션 불안정 | 「새로고침」을 링크 · 버튼 · 글 링크 어느 것으로도 그릴 수 있음 — 불안정이 남음 | 데이터 하나(`reload: true`)라 형태가 하나 · 네이티브 `<a>` 직접 쓴 클래스를 쓸 이유가 없어짐 | 나와 같음 |
| 웹 영향 | 네이티브 `<a>` 2 → `TextLink reloadDocument`(모양 거의 그대로 · 굵은 글 스타일은 바뀜) | 네이티브 `<a>` 2 → `reload: true` · **글 링크 → 테두리 작은 버튼**로 모양이 바뀜 · 직접 쓴 클래스 문자열 걷힘 | 나와 같은 모양 · 하는 일이 문서째 → 다시 읽기로 바뀜 |
| 어드민 영향 | 없음 | 없음 | 없음 |
| 버전 | minor | minor | minor |

같이 드러난 린트 구멍(원인 패턴 「컴포지션 린트가 보는 패턴 밖의 같은 일」): 네이티브 `<a>`에 `text-link` · `underline`을 직접 붙여 `TextLink`를 흉내 낸 것은 어느 규칙에도 걸리지 않는다(`no-restyle`은 kui 컴포넌트에만 · `no-raw-colors`는 테마 역할 색 `text-link`를 허용 — 코드 읽기 · 위반 주입으로 검사하지 않음). 막을지는 구현 버전에서 G3 · G5 · G7 · G9 구멍과 함께 본다.

### 5. 권고

**나(동작 버튼 — `CommandResult.reload` + `ReloadButton`, 누르면 `window.location.reload()`)** 를 권고한다.

이유:
1. 원칙 2 — 「새로고침」은 지금 화면을 다시 받는 동작이다. Carbon(「Do not use links for actions … trigger an action」)과 APG(「adjust the visual design so it matches the function and ARIA role」)가 같은 쪽이고, 패키지 데모가 이미 「화면 새로고침」 · 「새로고침」을 outline 버튼으로 그린다(2절) — 잎만 글 링크였다
2. 원칙 1 — `CommandResult`는 이미 `retry`를 데이터로 받아 시스템이 버튼을 그린다. `reload`를 그 옆에 두면 잎은 켬/끔만 고르고 글 · 형태 · 하는 일은 시스템이 정한다. 형 주석(「다음에 할 일(예: 「화면 새로고침」)」)이 바라던 위치를 채운다
3. `location.reload()`는 지금 주소를 그대로 다시 연다 — 잎의 `usePathname()` 결함(질의가 떨어짐)이 생길 길이 없다. 가는 잎이 주소를 적어 같은 실수를 되풀이할 수 있다
4. 잎이 문서째를 고른 이유(JS 번들까지 새로 — 추정)를 지킨다. 다(`router.refresh()`)는 그 이유를 버리고, 끊긴 채면 브라우저 오류 화면이 된다는 잎의 실측(backlog 40)과도 부딪힌다
5. 가(`reloadDocument`)의 레퍼런스 예는 **다른 주소**(로그아웃)로 문서째 가는 링크다 — 그런 쓰임은 잎에 없다(근거 없음 — 아래). 필요가 생기면 그때 따로 판정한다
6. 오류 경계는 그대로 Next 16 `retry` + `ErrorState onRetry`(어드민 선례) — 이 누락 기능에서 바꾸지 않는다

### 6. 근거 없음 · 확인 못 함

- **근거 없음**: 잎에서 「다른 주소로 문서째 가는 링크」(로그아웃 · 다른 루트 레이아웃 · 라우트 핸들러가 낸 HTML)가 필요한 위치 — 웹 · 어드민에서 찾지 못함. 그래서 `reloadDocument`는 권고하지 않았다
- **근거 없음**: 잎이 「모르는 code」에서 문서째를 고른 이유 — 잎 문서 · 커밋 글에 이유 문장이 없다(낡은 클라이언트 · 버전 갈림은 추정). 사람이 「다시 읽기면 충분」으로 보면 다가 된다(판정 2)
- **근거 없음**: 「화면 새로고침」과 「새로고침」 가운데 글 — 문구 둘이 다 있다(`command.refresh` · `alert.reload`). Atlassian 「CTA 1-2 words」는 둘 다 맞음(판정 4)
- **확인 못 함**: 같은 주소 `<a>`가 기록을 바꿔 끼운다는 HTML 표준 문장은 브라우저 버그 글의 인용으로만 봄(표준 본문은 읽지 않음) · 질의가 떨어진 「새로고침」이 실제로 기록을 쌓는지는 브라우저로 측정하지 않음(추정)
- **확인 못 함**: Next `Link`로 지금 주소와 같은 곳을 누르면 서버 화면을 다시 받는지(앱 안 이동의 같은 주소 처리) — 문서에서 찾지 못함 · 측정하지 않음. 웹 `sample/page.tsx`의 `ButtonLink href="/sample"` 「다시 시도」 · 「새로고침」이 무엇을 하는지가 여기에 걸린다
- **확인 못 함**: 잎 앱에 `deploymentId`가 켜져 있는지(웹 `next.config` 읽지 않음)
- **확인 못 함**: Polaris · Primer의 「새로고침」 형태 — 문서를 찾지 못함
- 범위 밖(적기만 함): 웹 `sample/page.tsx:75-90`의 「다시 시도」 · 「새로고침」 `ButtonLink`(앱 안 이동 · 질의 버림) — 서버 화면의 다시 시도 패턴은 G11 원문 밖

### 판정 항목과 그리는 법

#### 판정 항목(원칙 3 — 하나씩)

| # | 판정 항목 | 후보 | 권고 |
| - | --- | --- | --- |
| 1 | 「새로고침」 요소 | 가 버튼(`button` — 동작) / 나 링크(`<a href=지금 주소>` — 문서 이동) / 다 글 링크처럼 보이는 버튼(`Button variant="text"`) | **가** — Carbon · APG · 패키지 데모 |
| 2 | 누르면 하는 일 | 가 문서째 다시(`location.reload()` — JS 번들 · 클라이언트 상태 새로) / 나 다시 읽기(`router.refresh()` — 서버 화면만) | **가** — 잎이 고른 일을 지킴 · 끊긴 채 다시 읽기의 브라우저 오류 화면(backlog 40)을 피함 |
| 3 | 위치 | 가 `CommandResult` 데이터 `reload: true`(`retry` 옆) + 공개 `ReloadButton` / 나 `ReloadButton`만(잎이 `action`에 넣음) / 다 `TextLink` · `ButtonLink` `reloadDocument` | **가** — 그 잎 두 곳이 모두 명령 결과의 다음 할 일 |
| 4 | 글 | 가 「화면 새로고침」(`command.refresh`) / 나 「새로고침」(`alert.reload` · 잎 지금) | **근거 없음 — 사람이 판정**. 권고를 둔다면 가(명령 결과 위치의 기존 문구 · 브라우저 새로고침과 구별됨) |
| 5 | 버튼 스타일 | 가 테두리 `sm`(`RetryButton`과 같은 위치 · 같은 크기) / 나 글 버튼(`text`) | **가** — `AlertActions` · `CommandResult` 안 버튼 그룹과 같은 스타일 |
| 6 | 「다시 시도」와 함께일 때 | 가 다시 시도 → 새로고침 차례(둘 다 테두리) / 나 하나만(모르는 code는 새로고침만 · 다시 할 수 있는 실패는 다시 시도만 — 잎 지금 흐름) | **나** — 잎 흐름(backlog 39 · 41)이 이미 둘을 가름. 형으로 함께 못 쓰게 할지는 설계에서 정함 |

#### 판정 페이지에서 지금 컴포넌트로 그릴 방법

모양 판정은 1 · 4 · 5뿐이고 그림이 작다. 하는 일(판정 2)은 **그림 없음** — 모양이 같고 누른 뒤 문서가 다시 열렸는지 · 주소가 그대로인지가 갈림이라 그림으로 견줄 수 없다. 대신 같은 페이지에서 눌러 보며 판정하도록 동작 표시를 둔다.

위치: `app/gap/[slug]/g11.tsx`(새) · `slugs.ts`에 `"g11"` · `gap-demo.tsx` `DEMOS`에 `g11: G11` · CSS 없음. 검토 모드만.

- **셸**: `SiteFrame`(웹 위치 — g1 패턴) > `DetailPage width="full" header={{ title: "요가 기초반" }}` > 사이드 영역 `Panel title="신청하기"` 안 `CommandResultProvider initial={…}` + `CommandResultSlot` — 결과는 미리 채움(`initial` — `CommandResult.tsx` 「미리 채움 — 저절로 읽히지 않는다」)
- **결과 글**: `{ kind: "error", title: "신청할 수 없어요", text: "예상하지 못한 응답을 받았습니다. 화면을 새로 연 뒤 다시 시도해 주십시오.", action: … }`(웹 `request-panel.tsx:130-145`과 같은 종류)
- **주소**: 페이지를 `?as=button&k=1#apply`처럼 질의 · 조각을 붙여 연다 — 질의가 떨어지는지 보이게

질의(`?k=v` — 모르는 값은 첫 값 = 권고):

| 질의 | 값 | 그리는 것(컴포넌트 · props) |
| --- | --- | --- |
| `as` (판정 1 · 5) | `button` · `text` · `link` | button: `action: <Button variant="outline" size="sm" onPress={act}>{글}</Button>`. text: `<Button variant="text" size="sm" onPress={act}>`. link: `<TextLink href={here} isStandalone>`(잎 지금 형태의 흉내 — 패키지 컴포넌트이라 직접 쓴 클래스 없이) |
| `label` (판정 4) | `screen` · `plain` | `copy.command.refresh` 「화면 새로고침」 / `copy.alert.reload` 「새로고침」 |
| `do` (판정 2 — 그림 없음) | `reload` · `refresh` · `anchor` | reload: `act = () => window.location.reload()`. refresh: `useRouter().refresh()`. anchor: `as=link`일 때 `here = usePathname()`(잎 결함 재현 — 질의가 떨어짐) |
| `with` (판정 6) | `alone` · `retry` | retry면 결과 데이터에 `retry: () => slow(200)`도 넣어 `RetryButton`과 나란히 |

- 동작 표시(`do` 판정용 · 그림에서 뺌): 결과 패널 아래 `<output data-testid="opened">` — 하이드레이션 후(`useEffect`) `performance.timeOrigin`(문서를 연 시각 — 숫자 그대로 · 날짜 글로 바꾸지 않음 · `no-runtime-date-format`) · `location.pathname + location.search + location.hash` · `history.length`를 적음. 누른 뒤 timeOrigin이 바뀌면 문서째 · 질의가 남았는지 · 기록 수가 늘었는지를 사람이 본다(Playwright로도 측정할 수 있음 — 판정 뒤 테스트 재료)
- 그림: `as` × `label` 여섯 · 라이트 · 다크 × 360 · 800 · 1280. 360에서 「화면 새로고침」이 결과 패널 안에서 줄을 넘는지 본다
- 확인할 것: `CommandResultProvider initial`에 `action` 노드를 넣은 형태가 서버에서 그려지는지(페이지가 `"use client"` 안이라 됨 — 추정) · `Button variant="text"`의 `sm` 크기가 `AlertActions` 안에서 지원되는지(`/parts/button` 데모 먼저 — 확인 못 함)

---

## G12 — `Scope mode="dark"`가 앱 프리셋 다크를 따르지 않음 (조사 · 2026-12-07)

- 원문(`docs/D10-옮기기-누락-기능.md` 36줄): 「G12 | `Scope mode="dark"` | 앱 프리셋 다크(`:root[data-theme=dark]`)를 따르지 않음 | 웹 그대로」
- 관련 기록: 그룹 2 G6 조사 — 「패키지에 이미 있는 재료 … `Scope mode="dark"`(G12 — 앱 프리셋 다크를 안 따름)」(`docs/누락-기능-G-조사.md` 1038) · 「**근거 없음**: 홍보 판의 짙은 바탕 토큰 — 패키지에 `--hero` 같은 반전 판 토큰이 없고, `Scope mode="dark"`는 앱 프리셋 다크를 따르지 않는다(G12)」(1115) · 판정 항목 G6-4 「바탕」 (3) 짙은 패널(`Scope mode="dark"` — G12 풀린 뒤)(1131) · G6 판정 페이지 `tone=dark` 「이 레포 데모는 패키지 다크 그대로라 그림은 나옴」(1153 · `app/gap/[slug]/g6.tsx` 245 · `app/gap/g6.css` 31-33)
- 읽은 곳: kriedombu-ui `master` 40b1717(`components/core/scope.tsx` · `components/styles/base.css` · `layers.css` · `tokens.css` · `button.css` 407-427 · `components/styles.css` · `components/theme/create-theme.ts` · `darren.ts` · `components/themes/darren-web.css` · `app/_themes/named.css` · `seeds.css` · `app/globals.css` · `app/layout.tsx` · `README.md` 4 · 9 · 10절 · `docs/명세/01-테마.md` · `05-정한-것.md` · `docs/규칙.md` · `components/manifest/components/Scope.json` · `app/(kui)/parts/_demos/*`의 `Scope mode="dark"` 넷 · `node_modules/@heroui/styles` 3.2.6 `dist/themes/default/variables.css` · `app/gap/**`) · 웹 보일러플레이트 `master` 3161ad3(읽기만 — `app/globals.css` · `app/layout.tsx` · `app/presets.css` · `scripts/build-themes.mjs` · `scripts/check-tokens.mjs` · `lib/presets/themes.json` · `components/presets/d-l1/*` · `docs/*`) · 어드민 보일러플레이트 811c1ef 사본(`app/globals.css` · `app/theme.css` · `scripts/check-tokens.mjs`)
- 이 글의 값은 CSS를 읽고 계산한 것이다. 브라우저로 측정하지 않았다 — 계산한 값은 「계산」, 측정하지 않은 판단은 「추정」으로 적는다
- 쓰는 말: **루트에 묶인 선택자** = `:root[data-theme="dark"]`처럼 `<html>`에만 맞는 선택자 · **스코프 형식 선택자** = `[data-theme="dark"]`처럼 어느 요소에나 맞는 선택자 · **반전 패널**(inverse surface) = 페이지 모드와 반대 밝기로 칠하는 패널(모드 전환이 아니라 토큰 한 짝)

### 1. 잎이 직접 만든 것 · 어긋나는 것 · 패키지 지금 형태

#### 1-1. 패키지 지금 형태

| 무엇 | 어디 | 하는 일 |
| --- | --- | --- |
| `Scope` 속성 | `components/core/scope.tsx` 10-17 · 50-65 | `density` · `radius` · `mode`(`"light" \| "dark"` — 주석 「구역만 다크로 감쌀 때」) · `theme`(이름). 부모 컨텍스트와 합친 값(`{ ...parent, ...own }`)을 `div.kui-scope`에 `data-density` · `data-radius` · `data-theme`(= mode) · `data-kui-theme`(= theme)로 적음(31-36). 포털 루트는 `useScopeAttrs()`로 같은 속성을 받음(43-45) |
| 스코프 상자 | `components/styles/base.css` 37-41(`@layer kriedombu.base`) | `.kui-scope { display: contents; color: var(--foreground) }` — 영역 · 바탕 없음, 글색만 제 테마 것(명세 05 499 「구역(Scope)이 제 테마의 글색을 줌」) |
| 모드 값을 거는 선택자 | `components/theme/create-theme.ts` 108-112 `themeToCss` | 이름 없는 테마: 라이트 `:root, [data-theme="light"]` · 다크 `[data-theme="dark"]` — **스코프 형식**. 이름 테마: 라이트 `[data-kui-theme="x"]`, `…[data-theme="light"]`, `[data-kui-theme="x"] [data-theme="light"]` · 다크 `[data-theme="dark"][data-kui-theme="x"]`, `[data-theme="dark"] [data-kui-theme="x"]`, `[data-kui-theme="x"] [data-theme="dark"]`. 모두 `@layer kriedombu.theme` 안 · 인쇄는 라이트 |
| 캐스케이드 레이어 순서 | `components/styles/layers.css` 2-3 | `theme, base, components, kriedombu, utilities` · 안쪽 `kriedombu.base, .tokens, .theme, .components, .context` — 패키지 테마(`kriedombu.theme`)가 HeroUI 테마(`theme` 레이어)보다 뒤라 이김. 레이어 밖 규칙은 모두를 이김 |
| 프리셋 테마 · 생성 테마 | `components/themes/darren-web.css` 2-5 · 87 · `README.md` 4절(47-56 — 앱 CSS 넷째 줄 `@import "kriedombu-ui/theme/darren-web.css"`) · 9절(140-144 — `npx kriedombu-ui theme --seed … > theme.css`) | 둘 다 `themeToCss` 형식 — 다크가 스코프 형식이라 **패키지가 만든 테마를 쓰는 앱에서는 `Scope mode="dark"`가 그 앱 테마의 다크를 그대로 받는다**(계산) |
| 패키지 스타일 진입점 | `components/styles.css` 1-19 | 컴포넌트 CSS만 · 테마 파일은 import하지 않음 — 테마는 앱이 넷째 줄로 고름 |
| 규칙 · 명세 | `docs/명세/01-테마.md` 46 「다크는 `data-theme="dark"`」 · `docs/규칙.md` 30 · 55 · 567(「한 구역만 밀도 · radius · 다크 — `<Scope density radius mode>`」) · `README.md` 10절 146-157 · 명세 05 366(32 「구역 다크를 받음(50-1)」) · 496(97 「구역 다크는 바탕을 칠하지 않아」) | **테마 블록을 어떤 선택자로 써야 하는지는 어디에도 없다** — 「`:root[data-theme="dark"]`처럼 루트에 묶으면 스코프가 못 받는다」는 규칙 · 검사 없음 |
| 쓰는 곳(데모) | `app/(kui)/parts/_demos/confirm-dialog.tsx` 507 · `menu.tsx` 286 · `tooltip.tsx` 147 · `toast.tsx` 253(`theme="admin" mode="dark"`) · `app/gap/[slug]/g6.tsx` 245 | 포털(다이얼로그 · 메뉴 · 툴팁 · 토스트)이 스코프 다크를 물려받는지 테스트하는 위치. 데모 앱 `app/globals.css` 7-9가 `darren-web.css` · `named.css` · `seeds.css`(모두 `themeToCss` 형식)를 import하므로 이 레포에서는 G12가 안 보인다 |
| 매니페스트 | `components/manifest/components/Scope.json` | 「구역 — 안의 컴포넌트와 거기서 연 창이 이 값을 쓴다」 · 금지 · 주의 없음 — 에이전트가 직접 만든 테마 앱에서 `mode="dark"`를 써도 알 길이 없다 |

곁: 모드 그림 표시(`button.css` 411-427 `.kui-mode-icon`)는 `:root[data-theme…]`에 묶여 있다 — 페이지 모드를 보이는 버튼이라 루트에 묶인 것이 맞다(G12와 무관).

#### 1-2. 잎(웹)이 직접 만든 것

웹은 패키지 테마 파일을 import하지 않고, `createTheme`(값)만 빌려 **선택자 · 레이어를 직접 정한 테마 파일**을 만든다.

| 어디(웹 3161ad3) | 무엇 |
| --- | --- |
| `app/globals.css` 4-6 · 8-9 | ① 레이어 ② HeroUI ③ 패키지 CSS — 넷째 줄(패키지 테마)이 없다. 「색 — 테마 블록 … 은 app/presets.css」 |
| `app/layout.tsx` 7 · 72-79 | `import "./presets.css"` · `<html data-theme="light" class="light">`(첫 렌더 스크립트가 모드를 고침) |
| `scripts/build-themes.mjs` 6-8 · 30-39 · 46-49 | 선택자를 직접: 기본 라이트 `:root, .light, [data-theme="light"]` · 기본 다크 **`:root[data-theme="dark"]`** · 프리셋 라이트 `:root:has([data-preset="<id>"])` · 프리셋 다크 **`:root[data-theme="dark"]:has([data-preset="<id>"])`**. 주석 7-8: 「PresetShell의 래퍼(data-preset)가 문서에 있으면 <html>에 걸려 포털(드로어 · 창 · 알림)까지 같은 값 … **층 밖(층 없는 규칙)이라 패키지 테마 층 · HeroUI 기본보다 앞선다**」. 블록은 제 `block()`(46-49)으로 씀 — `themeToCss`를 호출하지 않음 |
| `app/presets.css` 5-8 · 103 · 292-297 · 392 | 만든 결과(레이어 없음). 기본 시드 #1f5ed9 · d-l1 시드 #dc284c · d-l3 #3f51b5 · w-l3 #1266fc |
| `lib/presets/themes.json` 74-97 · 185-208 | 역할 밖 값(extra) — `--hero` · `--hero-deep` · `--hero-foreground` · `--hero-muted` · `--hero-tag*`. d-l1은 **두 모드 모두 `--hero: #222f3f`**(고정 짙은 패널), 기본은 라이트 `oklch(0.3 0.03 262)` · 다크 `#1b2433` |
| `components/presets/d-l1/home.tsx` 74-87 · 191 · `shell.tsx` 47-48 | 짙은 패널(D-L1 배너)은 `Scope mode="dark"`가 아니라 `bg-[linear-gradient(…var(--hero)…var(--hero-deep))]` · `text-(--hero-foreground)` · `--hero-muted` · `--hero-tag`로 직접 칠함. 원문 「웹 그대로」가 이것 — **웹에는 `<Scope`가 한 곳도 없다**(`git grep "<Scope"` 0) |
| `scripts/check-tokens.mjs` 43-55 · 134-147 | 잎 토큰 검사가 위 선택자 글을 그대로 찾고, 모드는 `<html data-theme>`만 바꿔 측정한다 — 스코프 다크는 측정하지 않음 |

어드민(811c1ef)은 다르다: `app/globals.css` 4-7이 `./theme.css`를 import하고, `app/theme.css` 1-7 · 89는 `npx kriedombu-ui theme --seed "#276dcc"` 출력 그대로(`@layer kriedombu.theme` · 다크 `[data-theme="dark"]`). 그래서 **어드민에서는 `Scope mode="dark"`가 어드민 테마 다크를 따른다**(계산 — 어드민도 `<Scope`를 쓰지는 않음). 누락 기능은 **잎이 테마 파일을 직접 만든 선택자로 만들었을 때만** 난다.

#### 1-3. 어긋나는 기제(계산 — 브라우저로 측정하지 않음)

웹에서 페이지가 어떤 모드든 `<Scope mode="dark">`는 `div.kui-scope[data-theme="dark"]`를 그린다. 이 div 자신에 걸리는 규칙:

| 규칙 | 레이어 | div에 맞나 | 이유 |
| --- | --- | --- | --- |
| 잎 `:root[data-theme="dark"]` · `:root[data-theme="dark"]:has(…)` | 레이어 밖 | **안 맞음** | `:root`는 `<html>`뿐 |
| 잎 `:root, .light, [data-theme="light"]` | 레이어 밖 | 안 맞음 | div는 dark |
| 패키지 `[data-theme="dark"]` | `kriedombu.theme` | — | 웹은 패키지 테마 파일을 import하지 않음 |
| HeroUI `.dark, [data-theme="dark"]` (`variables.css` 193-196) | `theme`(`@layer base` 안) | **맞음** | 스코프 형식 |

그래서 div의 사용자 정의 속성은 **둘로 갈린다**(잎 기본 다크 블록 `presets.css` 103-193의 속성 88개를 HeroUI 다크 블록 속성 68개와 맞대어 계산):

- **35개는 HeroUI 기본 다크 값**: `--background` · `--foreground`(snow) · `--surface` · `--surface-secondary` · `--surface-tertiary` · `--overlay` · `--default` · `--default-soft` · `--border` · `--separator` · `--muted` · `--link`(= `var(--foreground)`) · `--focus`(= `var(--accent)`) · `--field-background` · `--accent-soft`(= accent 12%) · `--danger*` · `--warning*` · `--success-soft*` · `--segment` · `--backdrop` · `--overlay-shadow` …
- **53개는 `<html>`에서 물려받은 값** — 페이지가 라이트면 **잎 라이트 값**: `--page` · `--panel` · `--band` · `--sel` · `--press` · `--hover` · `--lite` · `--action` · `--accent` · `--nav-*` · `--control-line` · `--control-bg` · `--field-border` · `--success` · `--info-*` · `--placeholder-*` · `--hero*` …

곧 원문의 「패키지 기본 다크가 나온다」는 **이 레포 데모에서만** 맞다(데모는 `darren-web.css`가 `kriedombu.theme` 레이어에서 div에 맞으므로 대런 다크 — 앱 프리셋이 아니라 패키지 프리셋 테마). **웹에서는 HeroUI 기본 다크 35 + 페이지 모드 값 53이 섞인다.**

페이지 라이트 · 스코프 다크에서 생길 것(계산):

| 짝 | 값 | 대비(계산) | 컴포넌트 |
| --- | --- | --- | --- |
| 글 `--foreground` ↔ 고른 칸 `--sel` | snow(oklch 0.991) ↔ 잎 라이트 `#eef0f4` | **1.11** | 고른 칩 · 페이지 번호 · 세그먼트 · 표 고른 행(`choice.css` 669 · 820 · `button.css` 304) |
| 글 ↔ 올린 칸 `--hover` | snow ↔ `#e6e8ec` | **1.20** | 버튼 · 행 올림(`button.css` · `table.css` · `nav.css` …) |
| 링크 `--link` ↔ 글 | 둘 다 snow | 색으로 안 갈림 | `TextLink` — 잎 링크 색(다크 `#93b6ff`)이 사라짐 |
| 포커스 `--focus`(= 잎 라이트 accent `#1f5ed9`) ↔ 패널 `--surface`(HeroUI oklch 0.21) | — | 3.09 | 포커스 링 — 겨우 3 |
| primary 버튼 `--action` ↔ `--action-foreground` | 잎 라이트 `#3e62ba` ↔ `#fff` | 5.74 | primary 버튼은 라이트 그대로(다크 스코프 안에서 라이트 버튼) |

페이지 다크 · 스코프 다크에서는 53개가 잎 다크 값이라 덜 깨지지만, 35개가 HeroUI 아연색(색상 286)으로 바뀐다 — 잎 기본 다크 패널 `#1c2025`(남빛) · d-l1 다크 패널 `#241b1c`(붉은 기운) 대신 `oklch(0.21 0.006 286)`, 링크 `#93b6ff` 대신 snow, `--accent-soft` `#1c273d` 대신 accent 12% 섞음. 스코프가 페이지와 다른 패널 색으로 떠 보인다(추정).

같은 원인으로 **`Scope mode="light"`도 따르지 않는다**: div는 잎 기본 라이트 `[data-theme="light"]`(레이어 밖)에 맞으므로, d-l1 페이지 안의 라이트 스코프는 d-l1 라이트(`:root:has(…)` — html만)가 아니라 **기본 프리셋 라이트**(시드 #1f5ed9)가 된다(계산). 포털도 같다 — 스코프 다크에서 연 다이얼로그 · 메뉴의 루트는 `useScopeAttrs`로 `data-theme="dark"`를 받아 위 섞임을 그대로 받는다(계산).

**원인 패턴**: 「테마 블록이 모드 표시를 `<html>`에서만 읽는다(루트에 묶인 선택자)」 — 스코프 · 포털이 제 `data-theme`를 적어도 그 값을 받을 규칙이 없다. 패키지 생성기(`themeToCss`)는 스코프 형식이라 이 패턴이 아니고, 잎이 생성기를 우회해 제 선택자를 쓴 위치에서만 난다. 다시 생기지 않게 막는 검사가 패키지 · 잎 어디에도 없다.

#### 1-4. 같은 패턴 훑기에서 나온 곁 결함(계산 · 패키지)

이름 테마(`themeToCss({ name })` — 데모 `named.css` · 토스트 데모 `Scope theme="admin"`)에서 **다크 페이지 안의 `Scope mode="light"`가 다크로 나온다**(계산):

- 스코프 div는 합친 값으로 `data-kui-theme="web" data-theme="light"`를 적는다
- 라이트 `[data-kui-theme="web"][data-theme="light"]`(특이성 0,2,0)과 다크 `[data-theme="dark"] [data-kui-theme="web"]`(0,2,0 — `<html data-theme="dark">`가 조상)이 **둘 다 맞고** 같은 레이어 · 같은 특이성이라 뒤에 적힌 다크가 이긴다(`create-theme.ts` 112 — 라이트 블록 다음 다크 블록)
- 원인 패턴: 「모드 선택자가 가장 가까운 모드 표시가 아니라 조상 아무 모드 표시를 본다」 — MDN `@scope` 「scoping proximity」 예시와 같은 패턴(2절). 이름 없는 테마는 다크가 compound(`[data-theme="dark"]` 요소 자신)라 이 결함이 없다
- 테스트 없음: `tests/parts/*`의 스코프 테스트는 `{ theme, mode: "dark" }`(라이트 페이지 안 다크 스코프)뿐 — 다크 페이지 안 라이트 스코프는 검사하지 않음(확인 못 함 — 브라우저로 측정하지 않음)

### 2. 레퍼런스

| 출처 | 겹친 모드 스코프가 앱 테마를 따르는가 · 반전 패널을 어떻게 주는가 |
| --- | --- |
| [Radix Themes — Theme](https://www.radix-ui.com/themes/docs/components/theme) · [소스 theme.tsx](https://github.com/radix-ui/themes/blob/main/packages/radix-ui-themes/src/components/theme.tsx) · [tokens/color.css](https://github.com/radix-ui/themes/blob/main/packages/radix-ui-themes/src/styles/tokens/color.css) · [colors/blue.css](https://github.com/radix-ui/themes/blob/main/packages/radix-ui-themes/src/styles/tokens/colors/blue.css) | 문서: 「Configuration is inherited from the parent.」 소스: 겹친 Theme은 `accentColor = context?.accentColor ?? …` · `grayColor = context?.resolvedGrayColor ?? …` · `radius` · `scaling`을 부모 컨텍스트에서 받고, **제 요소에 `data-accent-color` · `data-gray-color`와 `dark` 클래스를 다시 적는다**. 색 단계 선택자는 `:root, .light, .light-theme` / `.dark, .dark-theme`(루트에 묶이지 않음), 강조 매핑은 `[data-accent-color='blue'] { --accent-1: var(--blue-1) … }` — 그래서 겹친 다크 스코프는 **바깥과 같은 강조 · 회색 이름의 다크 단계 값**이 된다. 명시한 모드의 겹친 Theme은 바탕을 칠함(`hasBackground = … isRoot \|\| isExplicitAppearance`) |
| [Primer React ThemeProvider 소스](https://github.com/primer/react/blob/main/packages/react/src/internal/hooks/useThemeProvider.ts) · [ThemeProviderBase](https://github.com/primer/react/blob/main/packages/react/src/internal/components/ThemeProviderBase.tsx) · [Primer Primitives 시작하기](https://primer.style/foundations/primitives/getting-started) · [dark-dimmed.css(unpkg @primer/primitives 10.5.0)](https://unpkg.com/@primer/primitives@10.5.0/dist/css/functional/themes/dark-dimmed.css) | 겹친 ThemeProvider: `nightScheme = props.nightScheme ?? parentValue.nightScheme ?? 기본` — **사용자가 고른 다크 테마(예: dark_dimmed)를 부모에서 받고** 제 div에 `data-color-mode` · `data-light-theme` · `data-dark-theme`를 다시 적는다. 테마 CSS 선택자는 `[data-color-mode="dark"][data-dark-theme="dark_dimmed"]`(한 요소 위 compound — 루트에 묶이지 않음) |
| [Atlassian — Use tokens in code](https://atlassian.design/foundations/tokens/use-tokens-in-code) · [@atlaskit/tokens 20.15.0 atlassian-dark 산출물](https://unpkg.com/@atlaskit/tokens@20.15.0/dist/esm/artifacts/themes/atlassian-dark.js) · [CHANGELOG](https://unpkg.com/@atlaskit/tokens@20.15.0/CHANGELOG.md) | `setGlobalTheme`이 `<html data-theme="light:light dark:dark …" data-color-mode>`를 적음. 테마 CSS는 `html[data-color-mode="dark"][data-theme~="dark:dark"]`(루트) **와 함께** `[data-subtree-theme][data-color-mode=…][data-theme~=…]`(스코프) 두 형식으로 나온다 — 루트에 묶인 선택자에 스코프 형식을 덧붙여 스코프 테마를 연 사례. 변경 기록: 「subtree providers scope it to their own element, so nested or sibling providers … keep their own values」 |
| [Carbon — Color overview](https://carbondesignsystem.com/elements/color/overview/) · [@carbon/themes README](https://unpkg.com/@carbon/themes@11.77.0/README.md) · [Color tokens](https://carbondesignsystem.com/elements/color/tokens/) | 두 길을 함께 둠: ① 인라인 테마 — 「Inline theming can be done by using the mixin」(`.my-dark-theme { @include theme.theme(themes.$g90) }`) · 「Other times high contrast moments can be achieved through applying inline theming」 — 스코프에 **다른 이름 테마 한 세트(g90 · g100)**를 통째로 건다(앱이 테마를 넓혔으면 그 스코프 테마도 넓혀야 — 「Themes can also be extended with your own custom tokens」). ② 반전 토큰 — 「Some high contrast moments are baked into the themes by using the inverse tokens, like the tooltip component」: `$background-inverse`(white 테마 Gray 80) · `$text-inverse` · `$link-inverse` · `$icon-inverse` · `$focus-inverse` · `$border-inverse` · `$support-*-inverse` · `$layer-selected-inverse`. 레이어(layer) 토큰은 「In the dark themes, layers become one step lighter with each added layer」 — 패널 겹침용이지 반전 패널이 아님 |
| [Material 3 — ColorScheme(Compose)](https://developer.android.com/reference/kotlin/androidx/compose/material3/ColorScheme) | 반전은 토큰: `inverseSurface` 「A color that contrasts sharply with surface. Useful for surfaces that sit on top of other surfaces with surface color」 · `inverseOnSurface` · `inversePrimary` 「Color to be used as a "primary" color in places where the inverse color scheme is needed, such as the button on a SnackBar」. 두 모드에서 같은 톤을 지키는 역할은 따로 `primaryFixed` 등 「maintains the same tone in light and dark themes」(잎 `--hero` 고정 짙은 패널과 같은 뜻 — 단 M3 fixed는 강조색 슬롯이지 패널 바탕이 아님) |
| [Shopify Polaris tokens(unpkg @shopify/polaris-tokens 9.4.2 styles.css)](https://unpkg.com/@shopify/polaris-tokens@9.4.2/dist/css/styles.css) | 테마 선택자는 `:root, .p-theme-light` · `.p-theme-dark-experimental`(클래스 — 스코프에 걸 수 있음). 반전 토큰 `--p-color-bg-inverse` · `--p-color-bg-surface-inverse` · `--p-color-bg-fill-inverse(-hover · -active)` · `--p-color-text-inverse(-secondary)` · `--p-color-text-link-inverse` · `--p-color-icon-inverse` · `--p-color-border-inverse*` |
| [MDN — light-dark()](https://developer.mozilla.org/en-US/docs/Web/CSS/color_value/light-dark) | 「returns the first value if the used color scheme is light … and the second value if the used color scheme is dark」 · 「the color-scheme property enables overriding a user's color scheme for document sections」 · Baseline 「available across browsers since May 2024」. 역할을 `--x: light-dark(라이트, 다크)` 한 블록으로 적으면 스코프의 `color-scheme: dark`만으로 다크 값이 쓰인다(사용자 정의 속성은 글 그대로 물려받아 쓰는 위치에서 풀림 — 추정 · 측정하지 않음) |
| [MDN — @scope](https://developer.mozilla.org/en-US/docs/Web/CSS/@scope) | 「scoping proximity … the style that has the smallest number of hops up the DOM tree hierarchy to the scope root is applied」 — 예시가 바로 라이트 · 다크 카드 겹침(겹친 라이트 안 글이 뒤에 적힌 `.dark-theme p`에 져서 흰 글이 되는 문제). 「Baseline 2026 · Newly available · Since March 2026」 · 「Scoping proximity … is itself overridden by … layers, and specificity」 — 1-4 결함의 표준 해법(단 새것) |

요약: 겹친 모드 스코프를 두는 시스템(Radix · Primer · Atlassian · Polaris)은 모두 **① 모드 선택자가 루트에 묶이지 않고 ② 스코프가 바깥 테마의 이름(강조 이름 · 다크 테마 이름 · 테마 목록)을 제 요소에 다시 적는다** — 그래서 스코프 다크 = 그 앱이 고른 다크다. Carbon 인라인 테마는 스코프에 이름 테마 한 세트를 거는 패턴이라 앱 맞춤 값은 앱이 그 테마에도 넣어야 한다. 반전 패널은 모드 전환과 별개로 **토큰**(Carbon inverse · M3 inverseSurface · Polaris bg-inverse)으로 준다. 「스코프 다크는 앱 테마와 상관없이 기본 다크」인 레퍼런스는 찾지 못했다.

### 3. 후보

| | 가. 스코프가 앱 테마를 따르게 — 테마 CSS 출처를 생성기 하나로 | 나. 반전 패널 토큰을 따로(스코프는 지금대로) | 다. 지금 유지 + 사용법에 금지 |
| --- | --- | --- | --- |
| 무엇 | `themeToCss`에 앱이 고른 **루트 선택자**를 받는 인자(예: `{ root: ':root:has([data-preset="d-l1"])' }` — 선택자 글은 앱이 줌, 패키지 코드에 `:has`는 없음)를 더해, 라이트는 `루트 · 루트[data-theme="light"] · 루트 [data-theme="light"]`, 다크는 `루트[data-theme="dark"] · 루트 [data-theme="dark"]`로 — **루트와 그 아래 스코프 둘 다**에 내고 `kriedombu.theme` 레이어에 둔다(Atlassian html + subtree 두 형식 · Radix · Primer 스코프 형식). 잎 `build-themes.mjs`는 제 `block()` · 선택자 표를 제거하고 이것을 호출한다. 역할 밖 값(`--hero` · `--badge` …)도 같은 블록에 넣는 인자(`extra`) — 잎이 지금 붙이는 그대로. 다시 생기지 않게: 잎 검사(`kriedombu-ui check`)가 테마 역할 이름(lint-data 역할 67)을 루트에 묶인 선택자(`:root[data-theme…]` · `html[data-theme…]`)에만 적은 블록을 잡음 · 패키지 테스트 「스코프 다크 안 역할 값 = 그 앱 테마 다크 블록 값」(라이트 페이지 · 다크 페이지 · 프리셋 페이지) | 생성기가 역할 한 짝을 더 냄: `--inverse`(패널) · `--inverse-foreground` · `--inverse-muted` · `--inverse-link` · `--inverse-focus` · `--inverse-action`(+ 글)(Carbon `$background-inverse` · `$text-inverse` · `$link-inverse` · `$focus-inverse` · M3 `inverseSurface` · `inverseOnSurface` · `inversePrimary`) — 모드마다 뒤집힘(라이트 페이지에선 짙고 다크 페이지에선 밝음). 짙은 패널은 `Banner tone="inverse"`처럼 **컴포넌트 variant**로만 쓰고 안 컴포넌트는 반전 variant를 따로 그림. `Scope mode`는 그대로 | README 10절 · 매니페스트 `Scope`에 「`mode`는 패키지 생성 테마(`themeToCss` · 프리셋 테마)에서만 — 테마 블록을 `:root[data-theme…]`에 묶은 앱에서는 쓰지 않는다」 + 같은 잎 검사로 막음 |
| 웹에서 `Scope mode="dark"` | 잎 다크(기본 · 프리셋마다) 그대로 — 섞임 사라짐(계산) | 그대로 섞임(스코프를 안 쓰면 됨) | 쓰면 검사 실패 |
| `Scope mode="light"`(1-3) | 따름 — 프리셋 라이트 | 그대로 기본 프리셋 | 금지 |
| 1-4 이름 테마 가까움 결함 | 같은 버전에서 고침(4절 판정 항목 3) | 남음(따로 고쳐야) | 남음 |
| 짙은 패널(G6-4 (3) · 잎 `--hero`) | 스코프 다크 + 패널 `--surface` — 페이지가 라이트면 짙은 패널, **페이지가 다크면 패널이 페이지 다크 패널과 같아 짙은 패널 노릇을 못 함**(추정) | 반전 패널 — 다크 페이지에선 밝은 패널(Carbon · M3 패턴) | 잎 `--hero` 그대로(앱 토큰) |
| 잎 바꿀 곳(추정) | 웹 `scripts/build-themes.mjs` 30-49(→ `themeToCss(…, { root, extra })`) · `app/presets.css` 다시 만듦(레이어 안으로) · `scripts/check-tokens.mjs` 43-55(선택자 글 대조) · 어드민 `app/theme.css`는 이름 없는 기본 출력이 바뀌면 다시 뽑기(`check-tokens.mjs` 2b가 실패 → 다시 뽑기)(확인 필요) | 웹 d-l1 `--hero*` → `--inverse*` 옮길지는 G6 판정에서 정함 | 문서만 |
| 패키지 바꿀 곳(추정) | `create-theme.ts` `themeToCss`(인자 · 선택자) · bin `theme` CLI 인자 · README 9절 · `01-테마.md` 4 · 검사(잎 check · 패키지 테스트) | `generate.ts` 역할 · `measure` 대비 짝(inverse 글 ↔ inverse 패널 4.5 · 포커스 3) · `darren-values.json` · 프리셋 테마 넷 · 컴포넌트 variant | README · 매니페스트 |
| 에이전트 컴포지션 불안정 | 줄어듦 — 「쓰면 맞는다」(기억할 규칙 없음) | 그대로(스코프 쓰는 위치는 여전히 함정) — 짙은 패널 위치만 닫힘 | 규칙 하나를 기억해야 함 · 잎마다 다름(어드민은 되고 웹은 안 됨) |
| 원칙 | 1 · 2(Radix · Primer · Atlassian · Polaris 스코프 형식) | 2(Carbon · M3 · Polaris inverse) — 단 G12 자체는 안 풂 | 1에 어긋남(화면이 시스템 기능을 피해 감) |

### 4. 권고

**가(스코프가 앱 테마를 따르게 — `themeToCss`에 루트 선택자 인자 · 루트와 스코프 두 형식 · `kriedombu.theme` 레이어 · 루트에 묶인 직접 만든 블록을 잡는 잎 검사)**를 권고한다. 짙은 패널을 반전 토큰(나)으로 줄지는 G6-4 「바탕」과 한 판정에서 정한다.

이유:
1. **원인이 패키지 컴포넌트가 아니라 테마 파일의 선택자다.** 생성기(`themeToCss`)는 이미 스코프 형식이고 어드민 · 데모는 그래서 따른다. 웹만 `:root:has([data-preset])`로 프리셋을 고르려고 생성기를 우회했다 — 생성기가 그 루트 선택자를 받으면 우회할 이유가 없어진다. 원인 패턴 하나(루트에 묶인 테마 블록)를 생성기 한 곳 + 검사 하나로 막는다
2. **레퍼런스 넷이 이 패턴이다** — Radix(스코프가 강조 · 회색 이름을 다시 적고 `.dark`는 루트에 안 묶임) · Primer(겹친 스코프가 부모의 `nightScheme`을 받아 `data-dark-theme`를 다시 적음) · Atlassian(`html[…]`에 `[data-subtree-theme][…]` 형식을 덧붙임) · Polaris(테마가 클래스). 「스코프 다크 = 앱이 고른 다크」가 업계 기본값이다
3. **나는 G12를 풀지 않는다.** 반전 토큰은 짙은 패널 위치 하나를 닫을 뿐, 다이얼로그 · 메뉴 · 토스트를 스코프 다크로 여는 지금 쓰임(데모 넷)과 `Scope mode="light"`는 그대로 섞인다. 다는 어드민은 되고 웹은 안 되는 「잎마다 다른 규칙」을 에이전트가 기억하게 만든다
4. **섞인 결과가 접근성 결함이다**(계산): 라이트 페이지 다크 스코프에서 고른 칸 글 1.11 · 올린 칸 글 1.20(WCAG 1.4.3 4.5 미달) · 링크가 본문 색. 잎 토큰 검사는 `<html>` 모드만 검사하므로 지금은 잡히지 않는다
5. 1-4의 이름 테마 가까움 결함(다크 페이지 안 라이트 스코프)도 같은 원인 패턴(「가장 가까운 모드 표시를 보지 않음」)이라 같은 버전에서 고친다

구현 때 사람이 정할 것(설계 판정): 아래 판정 항목 2 · 3 · 6.

### 5. 근거 없음 · 확인 못 함

- **근거 없음**: 반전 패널 토큰의 값(나) — Carbon은 white 테마 Gray 80 · M3는 중립 톤에서 뽑으나, 패키지 시드 생성 규칙(R1-R13)에 반전 단계 규칙이 없다. 판정 페이지 흉내는 「다른 모드의 패널 · 글 값을 빌림」이고 이것도 근거 없음
- **근거 없음**: 「고정 짙은 패널」(두 모드 같은 짙음 — 잎 d-l1 `--hero: #222f3f`). M3 fixed 역할은 강조색 슬롯 뜻이라 패널 바탕 근거로 쓰지 못함
- **확인 못 함(측정하지 않음 — 계산)**: 1-3 표의 대비 · 35/53 갈림 · 프리셋 페이지 라이트 스코프가 기본 프리셋이 되는 것 · 포털 섞임 · 1-4 이름 테마 결함 전부. 웹에는 `<Scope`가 없어 웹 화면으로 측정할 곳이 없다 — 판정 페이지(아래)가 잎 패턴을 흉내 내 처음 측정한다. oklch → 휘도는 무채색 근사(L³)로 계산
- **확인 못 함**: 사용자 정의 속성 안 `light-dark()`가 쓰는 위치(스코프)의 `color-scheme`으로 풀리는지(명세 읽기로 추정 — 판정 항목 2 (3)에 걸림) · `@scope` 가까움이 `@layer` 안에서 생성 CSS로 쓸 만한지(Baseline 2026-03 — 구형 브라우저 받침 범위 확인 필요)
- **확인 못 함**: Radix 문서 본문의 겹친 `appearance` 설명(문서 페이지엔 「Configuration is inherited from the parent」뿐 — 소스로 읽음) · Primer 문서의 겹친 스코프 설명(소스로 읽음) · Carbon 현재 버전 React `Theme`/`Layer` 컴포넌트 문서(테마 코드 쪽에 예시가 안 읽힘 — README · 색 개요로 대신) · Atlassian 스코프 테마(`data-subtree-theme`)를 쓰는 공개 API 이름(산출물 · 변경 기록만 읽음)
- **확인 필요**: 가에서 이름 없는 기본 출력이 바뀌는지(지금 다크 `[data-theme="dark"]`는 이미 스코프 형식 — 루트 인자를 줄 때만 출력이 바뀌게 하면 어드민 · 프리셋 테마는 그대로일 것, 추정) · 웹 `check:overrides` · `kriedombu-ui check`가 레이어 안으로 옮긴 프리셋 블록을 오버라이드로 세는지
- **이 누락 기능 밖이지만 걸리는 것**: 스코프가 바탕을 칠하지 않는 것(명세 05 97 — 투명한 컴포넌트의 대비는 페이지 모드로 측정)은 Radix(명시한 모드면 칠함)와 다르다 — 판정 항목 4. 웹 D-L1 `--hero*`(앱 토큰 · 렌더 검사 · 린트 밖)는 G6 판정이 정하면 따라 옮긴다

### 판정 항목과 그리는 법

#### 판정 항목(하나씩 — 원칙 3)

| # | 항목 | 후보 | 권고 |
| - | --- | --- | --- |
| 1 | 스코프 모드가 따를 값 | (1) 그 앱 테마의 다크 · 라이트(가 — Radix · Primer · Atlassian) (2) 패키지 기본(지금 — 직접 만든 테마 앱에선 HeroUI 다크 35 + 페이지 값 53 섞임) (3) 직접 만든 테마 앱에선 쓰지 않음(다) | (1) |
| 2 | 앱 테마를 거는 길(설계) | (1) `themeToCss`에 루트 선택자 인자 — 루트 · 스코프 두 형식(Atlassian 형식 · 잎은 `:has` 선택을 그대로 전달) (2) 프리셋을 이름 테마(`data-kui-theme="d-l1"`)로 — 패키지가 `<html>`에 이름을 거는 길이 새로 필요(지금 `Scope theme`은 감싼 div · 포털에만 · 루트 `Toaster`는 못 받음) (3) 역할을 `light-dark()` 한 블록으로(스코프는 `color-scheme`만 — MDN · 추정) | (1) |
| 3 | 겹친 스코프의 가까움(1-4 — 다크 페이지 안 이름 테마 라이트 스코프) | (1) 조상 형식 다크 선택자에 `:not([data-theme="light"])` 거름(라이트도 짝으로) (2) `@scope` 가까움(MDN 예시 그대로 · Baseline 2026-03) (3) 그대로 + 문서 | (1) — 구형 브라우저까지 · 생성기 한 곳 |
| 4 | 스코프가 바탕을 칠하나 | (1) 칠하지 않음(지금 — `display: contents` · 패널이 칠함) (2) 모드를 명시한 스코프는 페이지 바탕(`--page`)을 칠함(Radix `hasBackground`) — 래퍼가 상자가 되어 영역을 차지 | (1) |
| 5 | 짙은 패널(홍보 · 배너) 바탕 — **G6-4와 함께** | (1) 스코프 다크 + 패널 `--surface`(가 뒤) (2) 반전 패널 토큰 `--inverse*`(모드마다 뒤집힘 — Carbon · M3 · Polaris) (3) 고정 짙은 패널(두 모드 같은 짙음 — 잎 `--hero` · 근거 없음) | G6-4가 옅은 패널을 고르면 이 항목은 닫힘. 짙은 패널을 고르면 (2) — 다크 페이지에서 (1)은 패널이 페이지와 붙음(그림으로 봄) |
| 6 | 다시 생기지 않게 막는 검사(설계) | (1) 잎 `kriedombu-ui check`가 루트에 묶인 테마 블록(역할 이름을 `:root[data-theme…]` · `html[data-theme…]`에만 적음)을 실패로 + 패키지 테스트 「스코프 안 역할 값 = 앱 테마 블록 값」 (2) 경고만 (3) 문서만 | (1) — 위반 주입: 웹 형식 선택자로 만든 테마 → 실패 → 원복 → 통과 |

#### 판정 페이지에서 지금 컴포넌트로 그리는 법

위치: 그룹 1 · 2와 같은 데모 앱 판정 페이지 — `app/gap/[slug]/slugs.ts` `GAP_SLUGS`에 `"g12"` · `gap-demo.tsx` `DEMOS`에 `g12: G12` · 새 `app/gap/[slug]/g12.tsx`("use client" · `pick()` 패턴 · 머리 주석에 질의 목록) · 이음 CSS `app/gap/g12.css`(머리 주석 「판정 뒤 `themeToCss` · 테마 파일로 옮기며 제거한다」). 셸은 `PlainFrame` > `OverviewPage width="full" header={{ title: "G12 구역 다크", description: 후보 이름 }}`(g6.tsx 476-480 패턴). `:has()`는 쓰지 않는다(`check:has`가 `app/`도 봄) — html 표시는 g14.tsx 35-64처럼 `useEffect`로 `document.documentElement`에 클래스 · 속성을 붙이고 떠날 때 지운다.

**가짜 앱 프리셋** — 패키지 기본(대런 녹색)과 색이 달라야 차이가 보인다. 값은 지어내지 않고 **웹 보일러플레이트 3161ad3 `app/presets.css` d-l1 블록(시드 #dc284c — 붉은 강조 · 붉은 기운 다크 패널)을 선택자만 바꿔** `g12.css`에 옮긴다(머리 주석에 출처 줄 번호 297-391 · 392-482). 잎과 같은 **레이어 밖** 규칙으로 둔다 — 그래야 잎 기제(레이어 밖 · 루트에 묶임)가 그대로 재현된다:

```
/* 가짜 앱 프리셋(잎 d-l1 값 그대로) — html에 demo-gap-g12-app이 붙은 동안만 */
html.demo-gap-g12-app { color-scheme: light; …d-l1 라이트 역할 + extra… }
html.demo-gap-g12-app[data-theme="dark"] { color-scheme: dark; …d-l1 다크… }   ← 잎 꼴(루트에 묶임)
/* 가 흉내 — 같은 값을 구역 꼴로도 */
html.demo-gap-g12-app[data-g12="ga"] [data-theme="dark"] { …d-l1 다크… }
html.demo-gap-g12-app[data-g12="ga"] [data-theme="light"] { …d-l1 라이트… }
/* leaf 흉내 — 웹 실제 섞임: HeroUI 3.2.6 다크 35(variables.css 199-260 값 그대로) + 나머지 53 inherit */
html.demo-gap-g12-app[data-g12="leaf"] [data-theme="dark"] { --surface: oklch(0.2103 0.0059 285.89); … --sel: inherit; --hover: inherit; --action: inherit; … }
/* 정답 칸 — 늘 앱 다크(비교 기준) */
html.demo-gap-g12-app .demo-gap-g12-truth { color-scheme: dark; …d-l1 다크… }
```

(`now`는 데모에서 스코프 div에 `darren-web.css` 다크가 맞으므로 「패키지 기본 다크」가 나온다 — 원문 그대로의 형태. `leaf`는 웹에서 실제로 날 섞임. 데모의 대런 레이어를 끌 수 없어 HeroUI 값을 레이어 밖 리터럴로 옮겨 흉내 낸다.)

질의(모르는 값은 첫 값 = 권고):

| 질의 | 값 | 그리는 것 |
| --- | --- | --- |
| `cand` | `ga` · `now` · `leaf` · `na` · `fixed` | html `data-g12` 값. `ga`: 스코프가 앱 다크(가). `now`: 스코프에 패키지 기본 다크(지금 데모). `leaf`: 웹 섞임 흉내. `na`: `Scope` 없이 반전 패널 `div.demo-gap-g12-inverse`(바탕 = 앱의 **다른 모드** `--surface` · 글 = 다른 모드 `--foreground` · 링크 = 다른 모드 `--link` — `g12.css`가 `--demo-inv*` 변수로 라이트 페이지엔 d-l1 다크 값, 다크 페이지엔 d-l1 라이트 값을 둠 · 근거 없음 흉내). `fixed`: 잎 `--hero` 패턴(두 모드 `#222f3f` · 글 `#fff` — themes.json d-l1 extra 그대로) |
| `app` | `d-l1` · `none` | `none`이면 html 클래스를 붙이지 않음 — 패키지 테마(대런)만, 지금도 스코프가 맞는 기준 이미지 |
| `nest` | `0` · `1` | `1`: 다크 스코프 안에 `Scope mode="light"` 작은 패널 하나(1-3 · 항목 1의 라이트 스코프) |
| `named` | `0` · `1` | `1`: 전체를 `Scope theme="web"`(데모 `named.css`)으로 래퍼 — 다크 페이지에서 `nest=1`과 함께 1-4 결함을 그림 |
| `fix` | `none` · `not` · `scope` | 항목 3 흉내 — `not`: `g12.css`가 `html[data-g12-fix="not"] [data-kui-theme="web"][data-theme="light"]`(레이어 밖)에 `named.css` 3-86 웹 라이트 값을 옮겨 이김. `scope`: 같은 값을 `@scope ([data-kui-theme="web"][data-theme="light"])` 안 `:scope`로(이 페이지 CSS만 — 판정용) |
| `bg` | `none` · `paint` | 항목 4 — `paint`: 스코프 안을 `div.demo-gap-g12-zone`(바탕 `--page` · 안쪽 `--kui-card-p` · radius `--kui-card-r`)으로 래퍼(Radix `hasBackground` 흉내 · `/* kui-allow overrides */` 주석 — G14 선례) |
| `portal` | `0` · `1` | `1`: 스코프 안 `Menu` 버튼 · `Tooltip` — 찍을 때 눌러 펼친 그림(포털 루트가 `useScopeAttrs`로 받은 값) |

페이지 짜임(넓으면 세 열 · 640 아래 한 열 — `Columns` 또는 이음 그리드 `.demo-gap-g12-cols`):

1. **정답 열** `div.demo-gap-g12-truth`(`data-theme="dark"`) — 「앱 프리셋 다크(d-l1)」 — 늘 앱 다크 값
2. **스코프** `<Scope mode="dark">`(`cand=na` · `fixed`면 해당 패널) — 후보마다 바뀌는 열
3. **페이지 그대로**(스코프 없음) — 지금 페이지 모드의 앱 값

세 열에 같은 데모(`Specimen`)를 넣는다: `Panel title="구역 안 판"` > 본문 글 한 줄 · `TextLink`(「배송 안내 보기」) · `ButtonGroup`(`ButtonLink` primary 「주문하기」 + secondary 「장바구니」) · `SegmentedControl`(셋 중 하나 고름 — `--sel`) · `Field`(입력 칸 · 자리 표시자 글 — `--field-border`) · `StatusBadge` 성공 · `ProgressBar`. 각 열 아래 **측정값 줄**(`--kui-x` · muted — G5 형식): 열 안 탐침 `span`에 `color: var(--x)`를 걸어 `getComputedStyle().color`로 읽은 `--surface` · `--foreground` · `--sel` · `--hover` · `--action` · `--link` · `--focus` · `--accent` 값과 대비 셋(글 ↔ `--sel` · 글 ↔ `--hover` · 링크 ↔ 패널 — WCAG 휘도 식을 페이지 안 함수로) — 그림만으로 1-3 표의 계산(1.11 · 1.20)이 맞는지 본다.

찍을 그림(G1 · G14와 같은 형식 — 개발 서버 · Playwright · 페이지 모드는 `<html data-theme>`):

- 후보 5(`ga` · `now` · `leaf` · `na` · `fixed`) × 페이지 라이트 · 다크 × 너비 360 · 1280 = **20장**
- 기준 `app=none&cand=now` × 라이트 · 다크 × 1280 = **2장**(패키지 테마만이면 지금도 맞음)
- 라이트 스코프 `nest=1` × `ga` · `leaf` × 다크 페이지 × 1280 = **2장**(1-3 — 프리셋 페이지 라이트 스코프가 기본 프리셋)
- 가까움 `named=1&nest=1` × `fix=none` · `not` · `scope` × 다크 페이지 × 1280 = **3장**(1-4)
- 바탕 `bg=paint` × `ga` × 라이트 · 다크 × 1280 = **2장**
- 포털 `portal=1` × `ga` · `now` · `leaf` × 라이트 페이지 × 1280(메뉴 펼침) = **3장**
- 합 **32장**(추정 — 판정 HTML은 그룹 2와 같은 형식으로 후보를 나란히, 정답 열과 스코프 열이 한 그림에 함께 들어감)

그림 조합(한 줄 주소): 가 권고 `/gap/g12?cand=ga` · 지금 데모 `?cand=now` · 웹 실제 `?cand=leaf` · 반전 토큰 `?cand=na` · 잎 짙은 패널 `?cand=fixed` · 기준 `?app=none&cand=now` · 1-4 `?cand=ga&named=1&nest=1&fix=none`.
