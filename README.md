# kriedombu-ui

**디자인 규칙을 정해 두는 데서 끝나지 않고, 코드로 지키게 하는 React 디자인 시스템입니다.**
Design rules, enforced by code.

웹(손님이 보는 화면)과 어드민이 같이 쓰는 디자인 시스템 패키지입니다 — 컴포넌트 · 페이지 틀 · 토큰(DTCG) · 테마 · 조립 린트 · 렌더 검사. React 19 · HeroUI 3 · react-aria · Tailwind 4 위에 있습니다.

## 설계 원칙

1. **시스템이 정하고 화면이 따릅니다.** 화면이 고르는 것은 색 값 · 밀도(compact · regular · roomy) · 배치 셋뿐입니다. 앱이 컴포넌트에 className · style을 넘겨 모양을 덮으면 조립 린트(`no-restyle`)가 막습니다.
2. **지어내지 않고 레퍼런스에서 고릅니다.** 값은 Radix Themes · 쓰는 규칙은 Carbon · 동작은 WAI-ARIA APG · 접근성은 WCAG 2.2 AA(목표) · 토큰 형식은 DTCG 2025.10을 따릅니다.
3. **규칙은 코드로 지키게 합니다.** 조립 린트 16규칙 · 렌더 검사(그려진 페이지를 잼) · Claude Code 훅이 어긴 곳을 고칠 것과 대신 쓸 컴포넌트와 함께 알립니다.
4. **에이전트가 조립해도 흐트러지지 않게 합니다.** 컴포넌트 매니페스트(사용할 때 · 속성 · 놓일 자리)와 틀마다 정답 예(황금 페이지)를 패키지에 함께 싣습니다.
5. **문서의 코드는 실제로 돕니다.** 이 README와 가이드의 코드 예는 게이트가 컴파일하고 린트합니다. 아래 2 · 4 · 5절의 코드는 새 앱에 그대로 넣어 빌드합니다.

## 시스템 구성

층 이름은 Atomic Design을 따릅니다. 아래 층이 위 층을 받치고, 맨 위의 검사가 앱의 조립을 봅니다.

| 층 | 무엇 | 예 |
| --- | --- | --- |
| 기초 | 토큰(크기 · 간격 · radius · 모션) · 색 역할 · 테마(시드 색 하나로 라이트 · 다크) · 글꼴 Pretendard | `kriedombu-ui/tokens.json` · `kriedombu-ui/theme` |
| 원자 | 더 나누지 않는 컴포넌트 | `Button` · `StatusBadge` · `Photo` |
| 분자 | 원자 몇 개를 묶은 컴포넌트 | `Field` · `SegmentedControl` · `ProductCard` |
| 유기체 | 화면의 한 덩어리 | `DataTable` · `ConfirmDialog` · `SideNav` |
| 템플릿(틀) | 셸 틀 3 · 페이지 틀 7 — 영역 이름이 닫혀 있고 데이터만 받음 | `SiteFrame` · `AdminFrame` · `ListPage` · `DetailPage` |
| 페이지 | 앱이 틀에 데이터를 넣어 만듦 | 데모 앱의 샘플 화면 · 황금 페이지 |
| 검사 | 조립 린트 · 조립 검사 · 렌더 검사 · Claude Code 훅 | `kriedombu-ui/eslint` · `kriedombu-ui check` · `render` |

배치(Stack · Row · Columns · Split · CardGrid)도 컴포넌트입니다 — 간격과 칸 나눔은 부모 컴포넌트가 열거형으로 쥐고, 앱은 margin이나 손 격자를 쓰지 않습니다.

## 규모

2026-12-09에 잰 값입니다.

| 무엇 | 수 |
| --- | --- |
| 진입점 | 12 |
| 내보낸 컴포넌트 · 그 속성 | 204 · 1,964 |
| 훅 · 함수 | 22 · 32 |
| 토큰 · 색 역할 | 87 · 84 |
| 데모 앱 컴포넌트 목록(원자 · 분자 · 유기체 · 템플릿) | 135(41 · 47 · 37 · 10) |
| 틀 · 황금 페이지 | 10(셸 3 · 페이지 7) · 10 |
| 조립 린트 규칙 | 16 |
| 컴포넌트 매니페스트 | 204 |
| 브라우저 컴포넌트 시험 | 엔진마다 2,244건 — chromium · firefox · webkit |
| 그림 비교 조각 | 12,128(테마 4 × 폭 2 × 모서리 2 = 16조합) |
| 게이트 단계 | 49 |

## 요구 환경

피어 의존성은 테스트한 버전 그대로 맞춥니다. 다른 버전은 테스트하지 않았습니다.

| 무엇 | 버전 |
| --- | --- |
| Node | 26(package.json engines `>=26.13.1 <27`) |
| React · React DOM | 19.2.8 |
| Next(Next 앱만) | 16.5.0 |
| HeroUI(@heroui/react · @heroui/styles) | 3.2.6 |
| react-aria · react-aria-components | 3.52.1 · 1.21.1 |
| Tailwind CSS · @tailwindcss/postcss | 4.3.3 |
| 패키지 매니저 | pnpm 11(이 레포는 11.24.0) |

## 빠른 시작

아래 [설치 · 사용법](#설치--사용법)의 1–5절이 새 Next 앱에 붙이는 전부입니다 — 1 설치 줄 · 2 PostCSS · 3 중복 설치 막기 · 4 앱 CSS 네 줄 · 5 루트 레이아웃. 그다음 컴포넌트를 부릅니다.

```tsx
import { Button, Field, FormFrame } from "kriedombu-ui"

<FormFrame aria-label="거래처" onSubmit={save} actions={<Button type="submit">저장</Button>}>
  <Field label="상호" name="company" isRequired />
</FormFrame>
```

화면 하나를 통째로 세울 때는 [템플릿 선택](#템플릿-선택) 표에서 틀을 하나 고르고, 그 틀의 황금 페이지(틀마다 정답 예 — 패키지 `dist/golden/`)에서 시작합니다.

## 진입점

| 진입점 | 무엇 |
| --- | --- |
| `kriedombu-ui` | 컴포넌트 · 화면 동작 · 테마 Context(서버 · 클라이언트 모두) |
| `kriedombu-ui/next` | Next에 기대는 것 — `NextRouter` · `RouteAnnouncer` · `ScrollTop` · `NextNavLocation` |
| `kriedombu-ui/app` · `kriedombu-ui/app/next` | 앱 공용 — 목록 쿼리 · 저장 폼 · 멱등성 키 · 뒤로 · 앞으로 때 새로고침 |
| `kriedombu-ui/theme` | 시드 색 하나로 테마를 만드는 함수 · 프리셋 테마 값 |
| `kriedombu-ui/styles.css` · `kriedombu-ui/layers.css` · `kriedombu-ui/theme/*.css` | 패키지 CSS · 캐스케이드 레이어 순서 · 프리셋 테마(darren-web — 웹 · darren-admin — 어드민) |
| `kriedombu-ui/tokens.json` | 크기 · 간격 · radius · 모션 · 표시 단계(`--kui-display-7` · `8` · `9` — 히어로 · 배너 · 큰 제목만) 토큰(DTCG 2025.10) |
| `kriedombu-ui/eslint` | 조립 린트 — flat config `kuiLint` · 플러그인 `kuiPlugin`(아래 12) |
| `kriedombu-ui/testing` | 렌더 검사 도우미 `checkRender` — Playwright의 Page · Frame을 받음(아래 14) |
| `kriedombu-ui/claude-settings.json` | Claude Code 훅 샘플 — 편집 뒤 린트 · 끝낼 때 검사(아래 15) |

컴포넌트마다의 사용법(언제 · 사용하지 않을 때 · 주요 props · 코드)과 토큰 · 테마 · 층 설명은 데모 앱의 `/guide`(가이드)와 `/parts/<컴포넌트>`(컴포넌트 페이지)에 있습니다. 데모 앱은 아래 [이 레포에서 개발](#이-레포에서-개발)대로 로컬에서 `pnpm dev`로 띄웁니다.

## 이 문서의 낱말

| 낱말 | 업계 용어 | 뜻 |
| --- | --- | --- |
| 틀 | template | 영역 이름이 닫힌 페이지 뼈대 — 셸 틀(앱 전체를 감쌈) · 페이지 틀(화면 하나) |
| 황금 페이지 | golden page | 틀마다 하나씩 둔 정답 예 페이지 — 패키지 `dist/golden/`과 데모 앱 `/golden/<틀>` |
| 판 | panel | 테두리 · 바탕이 있는 표면 하나(`Panel`) |
| 표면 안 표면 | nested surface | 판 안에 또 판(카드 안 카드) — 렌더 검사가 잡음 |
| 칸 | cell · slot | 격자 · 나눔의 한 자리 |
| 꼴 | variant | 같은 컴포넌트의 모양 갈래(`cardVariant` 등) |
| 띠 | band | 화면 폭 끝까지 닿는 가로 영역(머리 띠 · 첫 화면 띠) |
| 탈출 장부 | escape-hatch ledger | 린트를 이유와 함께 넘긴 자리(`kui-allow`)의 목록 · 수 |

## 설치 · 사용법

### 1. 설치 — 패키지와 피어 의존성 9개(next는 Next 앱만) · 코드 예가 import하는 아이콘 · 글꼴 · Tailwind PostCSS

피어 의존성은 패키지가 테스트한 버전 그대로 맞춥니다. Node도 테스트한 버전(26 — package.json engines)으로 적었습니다 — 다른 버전은 테스트하지 않았고, pnpm은 버전이 다르면 경고만 냅니다. lucide-react(아이콘) · pretendard(글꼴 파일 — 패키지의 피어)는 아래 코드 예가 앱에서 직접 부르므로(import · 글꼴 파일 경로) 앱에도 적습니다(pnpm은 앱이 적지 않은 패키지를 앱 코드에서 import하지 못합니다). 패키지는 비공개 GitHub 레포의 버전 태그(빌드된 패키지 파일만 든 커밋)에서 받으므로 그 레포를 읽을 수 있는 GitHub 계정이 필요합니다. 버전마다 바뀐 것은 CHANGELOG.md에 있습니다. 패키지 파일(tarball)로 받을 때는 kriedombu-ui 자리에 파일 경로를 적습니다.

```bash
pnpm add kriedombu-ui@github:Kriedombu/kriedombu-ui#v0.6.1 @heroui/react@3.2.6 @heroui/styles@3.2.6 react@19.2.8 react-dom@19.2.8 react-aria@3.52.1 react-aria-components@1.21.1 tailwindcss@4.3.3 next@16.5.0 lucide-react@1.48.0 pretendard@1.3.9
pnpm add -D @tailwindcss/postcss@4.3.3
```

### 2. postcss.config.mjs

```js
const config = { plugins: { "@tailwindcss/postcss": {} } }

export default config
```

### 3. react-aria-components 하나만(중복 설치 없음) — pnpm-workspace.yaml

새로 설치하면 @heroui/react 3.2.6 → @adobe/react-spectrum 3.47.7 경로로 react-aria-components 1.22.1이 하나 더 설치됩니다(둘이면 토스트 · 포커스 Context가 갈립니다). 아래를 적은 뒤 node_modules를 지우고 다시 설치합니다.

```yaml
overrides:
  "@adobe/react-spectrum": "3.47.5"
```

### 4. 앱 CSS — 캐스케이드 레이어 → HeroUI(Tailwind 포함) → 패키지 → 테마 순서

@heroui/styles가 tailwindcss를 import하므로 따로 import하지 않습니다 — 두 번 import하면 결과 CSS에 기본 스타일(preflight)이 한 번 더 들어갑니다(약 4KB · 모양은 같음).

```css
@import "kriedombu-ui/layers.css";
@import "@heroui/styles";
@import "kriedombu-ui/styles.css";
@import "kriedombu-ui/theme/darren-web.css";
```

화면 높이 · 문서 끝 여백은 패키지가 정합니다 — 앱 CSS에서 `--kui-screen-h`를 덮거나 `body`에 아래 여백을 두지 않습니다. 화면 아래에 고정한 앱 막대(검토 막대 등)는 높이를 `usePageVar("--kui-bottom-h", ref)`로 적기만 합니다. 그러면 `--kui-screen-h`가 그만큼 줄고(화면 높이 틀 · 어드민 옆 막대가 따라옴), 문서 끝 여백은 `html { padding-bottom }` 한 곳에 생기며, 포커스 · 앵커 · 토스트가 막대 위로 비킵니다(WCAG C43). 막대가 둘이면 합으로 쌓이고, 패키지 `StickyBar`는 앱 막대 위에 섭니다. 맨 위로 버튼이 비키게 하려면 막대에 `data-float-avoid`를 둡니다. 셸 틀 밖 위에 흐름 속으로 둔 앱 막대(검토 막대 등 — 내리면 사라짐)는 높이를 `usePageVar("--kui-top-h", ref)`로 적습니다. 그러면 셸 틀(`SiteFrame` · `AdminFrame`)의 최소 높이가 그만큼 줄어 짧은 페이지에서도 푸터가 화면 아래 끝에 맞습니다(`SiteFrame top` 띠는 틀이 스스로 적음). `AdminFrame`의 옆 막대도 이 띠가 보이는 동안 그만큼 줄어, 첫 화면에서 아래 끝의 사용자 메뉴가 화면 안에 있습니다. 옆 막대 아래 끝 · 상단바 안에 포커스가 가도 문서는 밀리지 않습니다(문서 위 · 아래 여백을 틀이 앎) — 앱이 덧댈 것은 없습니다. 틀 안(`main` 첫머리 등)에 둔 막대에는 적지 않습니다 — 틀 높이에 이미 들어 있어 두 번 빠지고 푸터 아래가 막대 높이만큼 빕니다.

### 5. 루트 레이아웃(Next) — html 속성 · ThemeScript · ThemeConfigProvider · NextRouter · Toaster · LeaveGuard 한 번 · 글꼴

글꼴 Pretendard(pretendard 1.3.9 — 패키지의 피어)는 앱이 next/font/local로 싣습니다. variable을 --kui-font-body로 주면 패키지 CSS의 body 글꼴이 그 글꼴을 씁니다 · preload는 기본 참(페이지 head에 글꼴 preload 링크) · adjustFontFallback은 기본 Arial(글꼴이 오기 전 대체 글꼴의 크기를 맞춰 글이 밀리지 않게 함). 가변 글꼴 파일 하나가 약 2MB입니다 — 첫 화면 무게가 걸리면 preload: false로 두거나, next/font/local 대신 pretendard의 dynamic-subset CSS(쓰는 글자 범위만 받음 · 미리 받기 · 크기 맞춤 없음)를 import합니다. 렌더 검사(14)는 불러온 글꼴 이름에서 pretendard를 찾습니다 — next/font/local은 상수 이름을 글꼴 이름으로 쓰므로 상수 이름을 pretendard로 둡니다. data-density(compact · regular · roomy) · data-radius(base · up)가 앱의 기본 밀도 · radius입니다. ThemeScript와 ThemeConfigProvider에는 같은 설정을 줍니다 — 모드 버튼(ThemeToggle · ThemeMenu · useTheme)가 같은 저장 이름을 쓰고, ThemeSync가 다른 탭 · 기기 설정의 모드를 맞춥니다. Toaster · LeaveGuard는 앱에 하나씩 둡니다 — 없으면 notify의 알림 · useLeaveGuard의 이탈 확인 다이얼로그가 뜨지 않습니다. LeaveGuard는 NextRouter 안이면 navigate 없이 Next 라우터로 옮깁니다. NextRouter는 고스트 클릭도 막습니다 — 누름으로 창이 닫히거나 버튼이 사라진 뒤, 같은 더블클릭의 둘째 누름이 그 자리에 새로 온 다른 컨트롤을 누르지 않게 삼킵니다(같은 컨트롤의 더블클릭 · 500ms 뒤 누름은 그대로). 내비게이션 진행 바 NavProgress는 지금 주소(currentKey — usePathname · useSearchParams)를 받으므로 클라이언트 컴포넌트에서 한 번 두고, useSearchParams를 읽는 그 컴포넌트만 Suspense 경계로 감쌉니다(정적으로 미리 그리는 경로에서 경계가 없으면 next build가 실패합니다) — 없으면 useNavBusy가 아무것도 보이지 않습니다.

```tsx
import localFont from "next/font/local"
import "./globals.css"
import { LeaveGuard, ThemeConfigProvider, ThemeScript, Toaster } from "kriedombu-ui"
import { NextRouter, RouteAnnouncer } from "kriedombu-ui/next"

const pretendard = localFont({
  src: "../node_modules/pretendard/dist/web/variable/woff2/PretendardVariable.woff2",
  weight: "45 920",
  variable: "--kui-font-body",
})
const THEME = { storageKey: "my-theme", colors: { light: "#ffffff", dark: "#12140f" } }

<html lang="ko" data-theme="light" data-density="compact" data-radius="up" className={`light ${pretendard.variable}`} suppressHydrationWarning>
  <head>
    <ThemeScript config={THEME} />
  </head>
  <body>
    <NextRouter>
      <ThemeConfigProvider config={THEME}>
        {children}
        <RouteAnnouncer />
        <Toaster />
        <LeaveGuard />
      </ThemeConfigProvider>
    </NextRouter>
  </body>
</html>
```

### 6. 컴포넌트 — 라이브러리 kriedombu-ui

```tsx
import { Button, Field, FormFrame } from "kriedombu-ui"

<FormFrame aria-label="거래처" onSubmit={save} actions={<Button type="submit">저장</Button>}>
  <Field label="상호" name="company" isRequired />
</FormFrame>
```

간격은 부모가 쥡니다 — 컴포넌트는 바깥 여백(margin)을 내지 않으므로 형제 사이는 배치 컴포넌트(Stack · Row · Columns)의 `gap`(none · tight · item · card · section)으로만 주고, 좁아질 때 접는 것은 `collapseBelow`(부모 너비 임계값)로 정합니다. 앱의 미디어 쿼리나 감싼 div의 margin을 쓰지 않습니다. 표면 안에 놓인 판 · 알림은 스스로 평평해집니다(테두리 · 그림자 없음).

판(`Panel`)은 내용 폭에 맞추는 감쌈(`self-start` · `items-start` · `w-fit` · `inline-block`) 안에 두지 않습니다 — 뿌리가 크기 봉쇄 컨테이너(`container-type: inline-size`)라 제 내용으로 폭을 정하지 않아 폭이 0이 되고 글이 한 자씩 세로로 섭니다. 감쌈을 늘이거나(`w-full` · 늘임) Row · Split의 칸에 둡니다. 부모 너비로 접는 다른 컴포넌트(DetailList · 표 · List · 폼 · 카드 그리드 · Banner · Disclosure · FilterBar · Stepper · Pagination 등 — 뿌리가 같은 컨테이너)도 같습니다. render는 이것을 「크기 0인 칸」으로 잡습니다.

상품 카드의 꼴과 그림 비율도 카드 그리드가 쥡니다 — `CardGrid cardVariant`(flush · inset) · `photoRatio`(1:1 기본 · 4:5 · 2:3 · 3:4 · 4:3 · 16:9) 하나를 고르면 안의 `ProductCard`가 모두 따릅니다. 카드에는 적지 않고, 그리드 밖 카드만 `ratio`를 적습니다. 넣은 그림(`media`)의 비율이 틀과 다르면 틀이 이깁니다(개발 중 경고). `photo.ratio`는 `ratio`로 옮겼습니다(제거 예정 — 아직 받지만 새로 쓰지 않습니다). 그림 + 글이 가로로 놓인 줄 카드 목록은 `CardGrid orientation="horizontal"`입니다 — 안의 `ProductCard` · `LinkCard`가 가로 꼴을 따르고(카드에는 적지 않음 · 다르게 적으면 격자가 이김), 최소 칸 256으로 끝까지 채웁니다(페이지 폭 1168에서 네 열 · 좁으면 한 열 · 크기 `size` · 비율 `photoRatio`는 받지 않음). 손 격자 `grid-cols-*`로 줄 카드를 세우지 않습니다. 좁은 폭에서 n번째부터 카드를 감추지 않습니다(`max-sm:[&>li:nth-child(n+5)]:hidden` 같은 것) — 그 폭의 사용자가 항목을 잃습니다(WCAG 1.4.10). 마지막 줄 빈칸은 그대로 두고, 줄을 맞추려면 앱이 카드 개수(자료 — 넷 · 여섯)를 고릅니다.

칸 나눔도 배치 컴포넌트가 쥡니다 — 같은 폭 두세 칸은 `Columns`, 본문 + 옆칸은 `Split`. 「주 + 보조」(대시보드의 차트 + 할 일처럼 2 : 1로 나누던 자리)는 `Split layout="aside"`(옆칸 `asideWidth` 320 · 256 — 부모 800부터 두 칸)이고, 비율 칸(2fr 1fr)은 두지 않습니다. 「좁은 그림 + 글」처럼 옆칸이 시작 쪽이면 `Split layout="aside" asideAt="start"` — 첫째 자식이 시작 칸(320 · 256)이고 부모 800 아래에서는 위로 쌓여 제 폭 그대로 시작선에 맞춥니다(반반 `half`로 그림을 가운데 두지 않음). 왼쪽 필터 칸(`Split layout="filter"` · `ListPage filter`)이 숨는 폭(칸 상자 760 아래)에서 대신 보일 필터 드로어 버튼은 `FilterToggle`(목록 틀 안에서는 같은 것 `ListPageFilterToggle`) 안에 둡니다 — 칸과 같은 잣대로 바뀌어 둘이 함께 보이지 않습니다. 드로어의 놓임은 `FilterDrawer placement="auto"`(화면 768 아래 bottom sheet · 위 오른쪽 드로어) 한 벌로 — 화면 폭 클래스(`md:hidden` · `lg:hidden`)로 버튼이나 드로어 두 벌을 감추지 않습니다.

#### 템플릿 선택

페이지 뼈대(main · 셸 · 헤더 · 사이드 내비게이션 · Container · PageHead)는 틀 밖에서 그리지 않습니다(조립 린트 no-page-skeleton). 셸 틀 하나를 앱 레이아웃에 두고, 화면마다 페이지 틀 하나를 고릅니다. 영역 이름은 틀이 닫았고 폭 · 간격은 열거형만, 행동 자리는 데이터(링크 · 누름 · 제출 · 인쇄 · 이름 붙은 메뉴)만 받습니다 — 틀이 버튼을 그리고, 넘치는 보조 행동은 「더보기」로 접습니다(넓으면 보조 둘까지 보이고 · 부모 너비 480 아래는 모두). 아이콘은 컴포넌트(`icon: Plus` — 글 앞 · 한 줄에서 섞지 않음)로 넘깁니다. 머리 줄을 화면 폭 띠에 얹으려면 `header.band`, 첫 화면 띠(글 + 화면 끝까지 닿는 그림)는 `OverviewPage`의 `hero`입니다 — 띠 바탕 · 여백 · 글 : 그림 비율 · 쌓는 폭은 틀이 정하고, 앱은 띠를 손으로 그리지 않습니다. 제목 위 짧은 분류 글은 `hero.eyebrow`(글만 — 제목 밖 위 흐린 작은 글)이고, 설명(`hero.text`)은 머리 설명보다 한 단계 큰 흐린 글로 제목 아래 24에 섭니다. 내릴 때 옆칸이 따라오게 하려면 `DetailPage` · `FormPage`(두 열)의 `asideSticky`입니다 — 옆칸 자리째 따라오고(두 열일 때만 · 헤더 아래 · 옆칸이 화면보다 길면 풀림), 옆칸 안 판에 sticky를 걸지 않습니다. 상세 본문 칸(사진 칸)은 `mainSticky`로 따로 켭니다 — 같은 위치 · 같은 잣대이고 칸마다 따로 재서, 둘 다 켜면 짧은 칸이 따라옵니다. 상품 상세처럼 제목이 사진 옆(옆칸 맨 위)이면 `DetailPage`의 `headerAt="aside"`입니다 — 같은 `header`를 옆칸 맨 위에 그리고(한 열이면 사진 → 제목 → 구매 칸), 머리 행동은 받지 않습니다. 셸 밖 한 가지 일(`FocusPage`)은 판과 판 안 맨 위 제목 · 설명(`header`)을 틀이 그립니다 — 로고 줄은 `top`, 실패 알림은 판 밖 위 `notice`이고 판 안에 날 h1 · `SectionHead level={1}`을 두지 않습니다. 영역 순서가 곧 화면 읽기 · Tab 순서입니다.

| 틀 | 갈래 | 언제 | 쓰지 않을 때 | 황금 페이지(데모 앱 주소 · 패키지 파일) | 샘플 화면(데모 앱) |
| --- | --- | --- | --- | --- | --- |
| `SiteFrame` | 셸 | 손님이 보는 웹 화면의 셸입니다. 위 띠 → 헤더(로고 · 메뉴 · 검색 · 도구 · 주요 행동 · 계정) → 본문 → 푸터(여러 열 · 로고 줄 · 글 줄) 순서이고, 자리는 데이터로만 받습니다. | 어드민 화면(AdminFrame) · 메뉴 없는 한 가지 일(PlainFrame) | `/golden/list-page` · `kriedombu-ui/dist/golden/site-frame.tsx` | `/screens/products` · `/screens/checkout` |
| `AdminFrame` | 셸 | 어드민 화면의 셸입니다. 사이드 내비게이션(로고 · 메뉴 · 사용자 메뉴) → 상단바 → 본문 순서이고, 좁으면 사이드 내비게이션이 드로어가 됩니다. 사용자 메뉴는 데이터로 받고, 접힘 · 지금 위치는 앱이 넘길 수 있습니다. | 손님이 보는 웹 화면(SiteFrame) | `/golden/detail-page` · `kriedombu-ui/dist/golden/admin-frame.tsx` | `/screens/admin` · `/screens/admin/orders` |
| `PlainFrame` | 셸 | 메뉴 없이 본문만 놓는 셸입니다(로그인 · 알림 · 오류 페이지). | 메뉴로 다른 화면에 가야 하는 화면(SiteFrame · AdminFrame) | `/golden/focus-page` · `kriedombu-ui/dist/golden/plain-frame.tsx` | `/screens/login` · `/screens/notice?kind=404` |
| `ListPage` | 페이지 | 같은 종류의 객체 여럿을 찾고 고릅니다(표 · 카드 그리드 + 필터 칸). | 한 객체를 볼 때(DetailPage) · 목록 옆에서 상세를 함께 볼 때(ListDetailPage) | `/golden/list-page` · `kriedombu-ui/dist/golden/list-page.tsx` | `/screens/products` · `/screens/admin/orders` |
| `DetailPage` | 페이지 | 한 객체를 보고 그 객체에 행동합니다(머리 · 본문 + 옆칸 · 행동 줄). | 값을 입력해 저장할 때(FormPage) | `/golden/detail-page` · `kriedombu-ui/dist/golden/detail-page.tsx` | `/screens/products/p0001` · `/screens/admin/orders/OR-3006` |
| `FormPage` | 페이지 | 값을 입력해 저장 · 주문합니다(두 열 · 한 열 · 가운데). | 읽기 위주인 객체(DetailPage) · 셸 밖 한 가지 일(FocusPage) | `/golden/form-page` · `kriedombu-ui/dist/golden/form-page.tsx` | `/screens/checkout` · `/screens/admin/products/new` |
| `OverviewPage` | 페이지 | 판 여럿을 한 페이지에 놓습니다(대시보드 · 설정 · 보고서). | 한 종류의 목록(ListPage) | `/golden/overview-page` · `kriedombu-ui/dist/golden/overview-page.tsx` | `/screens/admin` · `/screens/admin/settings` · `/screens/admin/reports` |
| `ListDetailPage` | 페이지 | 목록에서 고른 줄의 상세를 옆 칸에서 봅니다(부모 800 아래는 목록만). | 상세가 길어 페이지를 옮겨야 할 때(DetailPage) | `/golden/list-detail-page` · `kriedombu-ui/dist/golden/list-detail-page.tsx` | `/screens/admin/applications` |
| `DocumentPage` | 페이지 | 문서 한 장을 앞뒤로 넘기며 봅니다(검토 · 미리 보기 — 위 줄에 뒤로 · 제목 · 앞뒤 이동). | 행동이 많은 객체(DetailPage) | `/golden/document-page` · `kriedombu-ui/dist/golden/document-page.tsx` | `/screens/admin/review/1` |
| `FocusPage` | 페이지 | 셸 밖에서 한 가지 일만 합니다(로그인 — 가운데 · 둘로 나눔). | 셸 안의 입력(FormPage) | `/golden/focus-page` · `kriedombu-ui/dist/golden/focus-page.tsx` | `/screens/login` |

### 7. 컴파운드 컴포넌트는 이름으로 — 서버 컴포넌트에서도

SideNav.Root · SideNav.Trigger · SideNav.RailToggle · NavDrawer.Row처럼 점 표기는 서버 컴포넌트에서 undefined가 됩니다("use client" 파일에서 함수에 붙인 하위 값). 같은 컴포넌트를 이름으로 내보냅니다 — SideNavRoot · SideNavTrigger · SideNavRailToggle · NavDrawerRow는 서버에서도 이름으로 import하면 됩니다. 사이드 내비게이션(SideNavRoot · SideNav)은 앱이 짜지 않고 셸 틀 AdminFrame의 nav로 넘깁니다 — 줄마다 icon은 필수입니다. 아래 자리의 사용자 메뉴는 `user.items`(묶음 배열 — 링크 `href` · 누름 `onPress`), 접힘은 `defaultIsRail` · `isRail` · `onRailChange`(쿠키 저장은 앱 — 서버 레이아웃이 읽어 `defaultIsRail`로), 지금 위치는 `current`(안 주면 주소로 고름)입니다.

```tsx
import { NavDrawer, NavDrawerRow } from "kriedombu-ui"

<NavDrawer items={menu} current={pathname} title="자재몰">
  <NavDrawerRow href="/cart">장바구니</NavDrawerRow>
</NavDrawer>
```

### 8. 앱 공용 — kriedombu-ui/app · kriedombu-ui/app/next

```tsx
import { useSave } from "kriedombu-ui/app"
import { useListQuery } from "kriedombu-ui/app/next"
```

### 9. 내 테마 — 시드 색 하나로 라이트 · 다크 한 세트

```bash
npx kriedombu-ui theme --seed "#2d76c5" > theme.css
```

페이지마다 프리셋 테마를 고르는 앱은 `<html>`에 맞는 뿌리 선택자를 root로 줍니다. 라이트 · 다크 값이 뿌리와 그 아래 스코프 두 꼴로 나와 `Scope mode`와 거기서 연 다이얼로그 · 목록 · 토스트가 그 테마의 값을 받습니다. 역할 밖 앱 값은 extra로 같은 블록에 넣습니다(글 하나면 두 모드 같은 값). 명령은 `--root 선택자` · `--extra 이름=값`(모드 하나면 `이름.dark=값`)입니다. 테마 블록을 `:root[data-theme="dark"]`처럼 `<html>`에만 묶어 손으로 쓰면 `kriedombu-ui check`가 빨강입니다(13).

```ts
import { createTheme, themeToCss } from "kriedombu-ui/theme"

const css = themeToCss(createTheme({ seed: "#dc284c" }), {
  root: ':root[data-preset="sale"]',
  extra: { hero: { light: "#222f3f", dark: "#1b2433" } },
})
```

### 10. 스코프 — Scope(밀도 · radius · 다크 · 테마 이름)

화면 한 영역(스코프)의 밀도 · radius · 다크 · 테마 이름을 바꿉니다. 안의 컴포넌트와 거기서 연 다이얼로그 · 목록 · 토스트가 같은 값을 물려받습니다 — div에 data-density만 적으면 포털로 뜨는 것이 물려받지 못합니다. useScope는 지금 스코프의 값을 읽습니다(앱이 직접 포털을 만들 때).

mode는 그 앱 테마(프리셋 테마 · 9의 생성 테마 · root로 고른 테마)의 다크 · 라이트 값을 따르고, 겹친 스코프는 가장 가까운 mode를 따릅니다(다크 스코프 안 라이트 스코프는 라이트). 스코프는 바탕을 칠하지 않습니다 — 홍보 판의 짙은 바탕은 스코프가 아니라 반전 판 역할(`--inverse` · `--inverse-foreground` · `--inverse-muted` · `--inverse-link` · `--inverse-focus` — 라이트에서 짙고 다크에서 옅음)이 줍니다.

```tsx
import { Panel, Scope, useScope } from "kriedombu-ui"

<Scope density="roomy">
  <Panel title="안내">{children}</Panel>
</Scope>
const { density } = useScope()
```

### 11. UI 문구 변경 — CopyProvider · mergeCopy

컴포넌트 안의 글(닫기 · 복사 · 새 탭 안내 등)은 한국어 한 세트가 기본입니다. 바꿀 글만 CopyProvider에 줍니다 — 글에 함수 값이 있어 앱의 클라이언트 파일("use client")에서 감쌉니다. mergeCopy는 기본 글에 바꿀 글을 겹친 한 세트를 돌려줍니다.

```tsx
import { CopyProvider, mergeCopy } from "kriedombu-ui"

const COPY = { copy: { label: "복사하기" } }

<CopyProvider copy={COPY}>{children}</CopyProvider>
const full = mergeCopy(COPY)
```

### 12. 조립 린트 — kriedombu-ui/eslint(eslint.config.mjs 끝에)

앱의 ESLint 9(flat config) 설정 끝에 붙입니다 — 컴포넌트를 조립하는 앱의 규칙 열여섯: HeroUI를 바로 import(no-heroui-import) · kui 컴포넌트에 className · style(no-restyle) · 날 색(no-raw-colors — 테마 역할 색만) · 임의 폭(no-arbitrary-width — 격자 열 grid-cols-[…]도) · 날 글 크기(no-raw-font-size — PageHead · SectionHead · Prose · --kui-t · --kui-s · --kui-b · --kui-x · 더 큰 표시 단계는 앱이 부르지 않고 페이지 틀 header.size의 display로 · clamp() · calc() 함수 꼴 · style.fontSize · 날 줄 높이 leading-* · 자간 tracking-*도) · 손으로 만든 표면(no-hand-surface — 둥근 모서리 + 테두리 · 그림자 + 여백 · 둥근 모서리 + 판 바탕 bg-surface · bg-(--panel) + 여백은 Panel) · 억제 주석(no-suppression) · 런타임 ICU 날짜 · 시각 글(no-runtime-date-format — dateText · timeText) · 틀 밖 페이지 뼈대(no-page-skeleton — main · 페이지 제목 h1(SectionHead level 1도) · 셸 · 헤더 · 사이드 내비게이션 · Container · PageHead는 템플릿으로) · 손 격자(no-hand-grid — grid-cols-N은 CardGrid · Columns) · 손 sticky(no-hand-sticky — 옆칸은 asideSticky · 상세 본문 칸은 mainSticky · 아래 막대는 StickyBar) · 손 링크 꼴(no-hand-link — a · next/link · AppLink에 text-link · underline은 TextLink) · 손 셈 날짜 글(no-hand-date — getMonth() + 1 · 「${m}월 ${d}일」 · 하이픈을 점으로 바꿈 · 패키지 날짜 글 자르기 · ISO 글 조각 이어 붙임은 dateText · dateTimeText — 차트 축 「10.12」는 style: "short") · 값을 넣은 판 제목(no-stat-panel — 내용 없는 Panel의 「이름 — 값」 제목은 StatTiles) · 손 진행 막대(no-hand-meter — 낮은 둥근 막대 overflow-hidden + rounded-full 안 자식의 style 폭 %는 Meter · ProgressBar) · 그림을 판 밖에 걸침(no-hand-overlap — absolute + 음수 위치 -top-N · -translate-y-N로 Photo를 감싸면 판 안 Row 칸에). 손 꼴 규칙(표면 · 격자 · sticky · 진행 막대 · 걸침)은 날 요소뿐 아니라 앱 컴포넌트 · 바깥 패키지 요소에 넘긴 class(className · itemClassName 같은 *ClassName)도 보고, 같은 파일 상수(const · 템플릿 글 · cn() · clsx() 인자)를 풀어 봅니다. 메시지마다 대신 쓸 컴포넌트가 있습니다. eslint-disable 주석은 효과가 없습니다(noInlineConfig) — 꼭 넘길 자리는 같은 줄이나 윗줄에 「kui-allow 규칙: 이유」를 적고, kriedombu-ui check가 그 수를 탈출 장부로 셉니다(이유가 없으면 넘기지 않음). eslint는 앱의 것을 씁니다(패키지의 의존성이 아님).

```js
import { kuiLint } from "kriedombu-ui/eslint"

const config = [...appConfig, ...kuiLint]

export default config
```

### 13. 조립 검사 · 렌더 검사 — kriedombu-ui check · render

check는 앱 폴더(기본 app · src · components · lib · hooks)에서 컴포넌트 덮기(컴포넌트에 넘긴 className · style · HeroUI 클래스 · data-slot 선택자)와 `<html>`에만 묶인 테마 블록(색 역할을 `:root[data-theme="dark"]` · `html.dark`처럼 뿌리에만 적은 CSS 규칙 — 같은 목록에 스코프 꼴이 없고, 같은 파일에 같은 값의 스코프 꼴 규칙도 없으면 · 9의 root로 만들면 됨)를 찾고, 탈출 장부와 Pretendard 판(요구 1.3.9)을 보입니다. render는 띄운 앱의 주소마다 그려진 페이지를 잽니다 — 표면 안 표면 0 · 주 동작(primary) 한 자리에 2개까지(열린 대화 창은 따로) · 표면 모서리 값 한 가지 · 한 화면의 상품 사진 비율 한 가지(세로 상품 카드) · 크기 0인 그림 틀 없음(Photo의 폭 · 높이가 1px 아래) · 크기 0인 칸 없음(크기 봉쇄 컨테이너 — Panel 등 — 의 내용 폭이 1px 아래 · 6 참고) · 잘린 글 없음(잘라 내는 상자에 걸쳐 일부만 보이는 줄 — 스크롤 칸 · 말줄임 · 줄 제한 안의 접힘은 뺌 · transform은 자르는 상자의 좌표계에서 잼 — 기운 표지 안 글은 잘림이 아님) · Pretendard를 불러왔고 body의 첫 글꼴인가. 앱의 playwright로 엽니다. 둘 다 걸리면 1입니다. 로그인 뒤 화면은 --setup에 준비 모듈(앱 폴더 기준 경로 · export default async (page, { baseURL }) => …)을 줍니다 — 재기 전에 한 번 부르고, 같은 브라우저 문맥이라 로그인 쿠키가 이어집니다. 준비가 없거나 실패하면 재지 못함으로 1입니다.

```bash
npx kriedombu-ui check
npx kriedombu-ui render http://localhost:3000/ http://localhost:3000/orders
npx kriedombu-ui render http://localhost:3000/orders --setup scripts/render-login.mjs
```

### 14. 렌더 검사 도우미 — kriedombu-ui/testing(Playwright 시험에서)

render와 같은 검사를 앱의 Playwright 시험 안에서 부릅니다 — Page · Frame을 그대로 넘깁니다. violations가 비면 통과이고, 줄마다 고칠 것과 대신 쓸 것이 있습니다. maxPrimary는 한 자리의 주 동작 상한(기본 2) · allowNested는 허락한 겹침(「바깥 › 안쪽」)만 넘김 · font: false는 글꼴 검사를 끕니다.

```tsx
import { checkRender } from "kriedombu-ui/testing"

async function expectClean(page: Parameters<typeof checkRender>[0]) {
  const { violations } = await checkRender(page, { maxPrimary: 2 })
  if (violations.length) throw new Error(violations.join("\n"))
}
```

### 15. Claude Code 훅 — 편집 뒤 린트 · 끝낼 때 검사(.claude/settings.json)

패키지의 kriedombu-ui/claude-settings.json과 같은 글입니다 — 앱의 .claude/settings.json에 옮깁니다. 파일을 고칠 때마다(PostToolUse) 그 파일에 조립 린트를, 잴 폴더(아래 check · 없으면 app · src · components · lib · hooks) 안 파일이면 덮기 검사도 돌리고, 걸리면 종료 2로 메시지를 에이전트에게 돌려줍니다. 끝낼 때(Stop) 앱 전체 check와, package.json의 "kriedombu-ui" 칸(check: 잴 폴더 · render: paths · 로그인 뒤 화면이면 render.setup: 준비 모듈 · 검토 · 시험 빌드에서만 로그인을 열면 render.env: 훅이 띄우는 next build · next start에 넘길 환경 — 예 { "NEXT_PUBLIC_REVIEW": "1" })에 적은 페이지를 render로 잽니다 — 걸리면 끝내지 못하고 고칩니다. 잴 서버는 훅이 이 앱의 것만 씁니다: 이 앱의 next dev가 떠 있으면 그것(.next/dev/lock의 주소), 없으면 next build 뒤 빈 포트에 next start를 띄워 재고 끕니다 — 빌드가 실패해도 끝내지 못합니다. 다른 주소에 떠 있는 서버는 재지 않습니다(옛 render.baseURL은 쓰지 않음). 재지 못하면(playwright 없음 등) 한 번 막고, 그 뒤 다시 끝낼 때는 막지 않습니다. 프로젝트 폴더와 고친 파일의 경로는 훅이 디스크 표기로 바꿔 씁니다 — 맥 한글 폴더(디스크 NFD · Claude Code가 넘기는 NFC)에서도 앱이 따로 맞추지 않고 아래 설정 그대로 씁니다. next build가 실패하면 전체 출력 파일의 경로를 함께 알립니다. render.env로 출력 폴더(distDir)를 바꾸면 Next가 빌드 때 앱 tsconfig.json의 include에 그 폴더의 형 파일을 더합니다 — tsconfig.json이 바뀌지 않게 하려면 그 빌드가 따로 쓸 tsconfig(next.config의 typescript.tsconfigPath)도 같은 환경으로 넘깁니다.

```json
{
  "hooks": {
    "PostToolUse": [
      {
        "matcher": "Edit|Write|MultiEdit",
        "hooks": [
          {
            "type": "command",
            "command": "\"$CLAUDE_PROJECT_DIR\"/node_modules/.bin/kriedombu-ui hook lint",
            "timeout": 60
          }
        ]
      }
    ],
    "Stop": [
      {
        "hooks": [
          {
            "type": "command",
            "command": "\"$CLAUDE_PROJECT_DIR\"/node_modules/.bin/kriedombu-ui hook stop",
            "timeout": 300
          }
        ]
      }
    ]
  }
}
```

`hook stop`은 떠 있는 이 앱의 `next dev`가 없으면 이 앱을 일반 `next build`로 빌드합니다. 출력 폴더는 앱 설정의 기본(`.next`)이라, 검토 · 시험 빌드를 같은 `.next`에 두고 그 빌드를 재는 앱 게이트(시험 로그인 등)는 훅이 돈 뒤 일반 빌드를 재게 됩니다. 검토 빌드는 다른 출력 폴더에 두거나, 앱 게이트가 검토 빌드인지 확인하고 아니면 멈추게 합니다.

### 16. 에이전트 지식 — 컴포넌트 매니페스트 · 황금 페이지 · 앱 AGENTS.md 샘플

패키지에 에이전트가 읽을 자료가 함께 실립니다 — 설치한 판과 늘 같습니다. dist/manifest/index.json은 목차(무리 · 층 · 황금 페이지)이고, dist/manifest/components/<이름>.json은 컴포넌트마다 언제 쓰는지 · 속성(형 · 필수 · 기본) · 컴파일한 코드 토막 셋 · 층(layer) · 놓일 자리(allowedIn) · 안에 두지 않는 것(mustNotContain) · 대신하는 것(replaces)입니다(꼴은 Storybook 컴포넌트 매니페스트 + 조립 필드). 조립 필드는 조립 린트(12) · 렌더 검사(13 · 14)가 읽는 같은 자료입니다. dist/golden/<slug>.tsx는 템플릿 열 개의 황금 페이지입니다(6절 템플릿 선택 표). 앱 AGENTS.md 샘플은 dist/manifest/AGENTS.md입니다 — 읽을 경로와 끝내기 전 검사 명령만 적었으니 앱 루트의 AGENTS.md에 옮깁니다.

## AI 에이전트 지원

에이전트(Claude Code 등)가 이 패키지로 화면을 조립할 때 읽고 · 걸리는 장치입니다. 모두 패키지에 함께 실리고 설치한 판과 같습니다.

| 장치 | 무엇 | 자세히 |
| --- | --- | --- |
| 컴포넌트 매니페스트 | 컴포넌트마다 사용할 때 · 속성 · 컴파일한 코드 예 · 놓일 자리 · 안에 두지 않는 것 · 대신하는 것(`dist/manifest/`) | 16절 |
| 황금 페이지 | 틀마다 정답 예 페이지(`dist/golden/`) | 6절 템플릿 선택 · 16절 |
| 앱 AGENTS.md 샘플 | 읽을 경로와 끝내기 전 검사 명령(`dist/manifest/AGENTS.md`) | 16절 |
| 조립 린트 | 손으로 만든 표면 · 격자 · 날 색 등 16규칙 — 메시지마다 대신 쓸 컴포넌트 | 12절 |
| 조립 검사 · 렌더 검사 | 컴포넌트 덮기 · 그려진 페이지(표면 안 표면 · 잘린 글 · 크기 0인 칸 등) | 13 · 14절 |
| Claude Code 훅 | 고칠 때마다 린트 · 끝낼 때 검사 — 걸리면 에이전트가 끝내지 못하고 고침 | 15절 |

## 접근성 · 브라우저

- **접근성:** WCAG 2.2 AA를 목표로 하고, 컴포넌트를 이렇게 잽니다 — axe 자동 검사 · 키보드 조작 · 포커스 · 확대 · 다크 · 동작 줄이기(prefers-reduced-motion) · 강제 색(forced-colors) · 렌더 검사. 적합성 선언이 아니므로, 이 패키지로 만든 앱도 앱에서 따로 시험해야 합니다.
- **브라우저:** Playwright로 chromium · firefox · webkit 세 엔진에서 시험합니다(chromium은 macOS · firefox · webkit은 Linux). 그 밖의 브라우저 · 버전 지원 범위는 정하지 않았습니다.

## 버전 약속

버전 번호는 주.부.수(Semantic Versioning) 꼴이고, 버전마다 바뀐 것은 [CHANGELOG.md](CHANGELOG.md)에 있습니다. 지금은 0.x입니다 — SemVer는 0.x의 공개 API를 안정됐다고 보지 않으므로, 호환은 SemVer 번호가 아니라 아래 이 프로젝트의 약속이 정합니다.

| 자리 | 0.x 동안(지금) | 1.0부터 |
| --- | --- | --- |
| 주(앞자리) | 올리지 않음 | 호환되지 않는 변경 — 속성 이름 · 뜻이 바뀌거나 컴포넌트를 없앰 |
| 부(가운데) | 새 컴포넌트 · 새 속성 · 호환되지 않는 변경(CHANGELOG에 「호환되지 않는 변경」과 옮기는 법을 적음) | 새 컴포넌트 · 새 속성 — 쓰던 코드는 그대로 돎 |
| 수(끝자리) | 고침 — 모양 · 동작의 결함을 바로잡음 · 쓰던 코드는 그대로 돎 | 같음 |

- 없앨 것은 먼저 「제거 예정(deprecated)」으로 표시하는 것이 기본입니다 — 개발 중 경고와 대신 쓸 것을 알리고, 다음 부 버전(1.0부터는 다음 주 버전)에서 없앱니다. 예: `ProductCard`의 `photo.ratio`는 0.5부터 제거 예정입니다(대신 `ratio`).
- 표시 없이 바로 없앤 경우에는 CHANGELOG에 쓰던 코드를 옮기는 법을 적습니다(예: 0.5의 `SummaryPanel` `isSticky`).

## 명령(bin)

| 명령 | 무엇 |
| --- | --- |
| `kriedombu-ui theme --seed 색` | 시드 색 하나로 라이트 · 다크 테마 CSS를 표준 출력에 씁니다(위 9) |
| `--info 색` · `--ink 색` | 진행 · 안내에 쓸 글 색(파랑 대신) · 채움 버튼을 먹색으로 바꾸는 색(action 오버라이드의 짧은 이름) |
| `--override 역할=색` · `--override 역할.light=색` | 역할 색 하나를 오버라이드합니다(모드 하나만이면 .light · .dark) — 오버라이드한 값도 대비 검사를 거칩니다 |
| `--allow 역할=까닭` | 검사에 걸린 역할을 까닭과 함께 넘깁니다(결과 CSS에 남습니다) |
| `--name 이름` | 이름 테마로 씁니다(`[data-kui-theme="이름"]` 안에서만 — Scope의 theme) |
| `--root 선택자` | `<html>`에 맞는 뿌리 선택자(`:root` · `html`로 시작하는 겹 하나) 아래에 씁니다 — 뿌리와 스코프 두 꼴(위 9). `--name`과 함께 쓰지 않습니다 |
| `--extra 이름=값` · `--extra 이름.dark=값` | 역할 밖 앱 값을 같은 블록에 넣습니다(역할 이름 · `kui-`는 안 됨 — 역할은 `--override`) |
| `kriedombu-ui copies [앱 폴더]` | Context · 저장소를 나눠 갖는 패키지(kriedombu-ui · HeroUI · React 등 — 목록은 bin/kriedombu-ui.mjs)가 앱에 하나씩인지(중복 설치 없음) 셉니다. 둘 이상이면 1과 이름 · 버전 · 자리 |
| `kriedombu-ui check [폴더 · 파일…]` | 컴포넌트 덮기 · `<html>`에만 묶인 테마 블록 · 탈출 장부 · Pretendard 버전(위 13) — 걸리면 1. `--max-allow n`은 탈출이 n건을 넘으면 1 |
| `kriedombu-ui render <주소…>` | 그려진 페이지 검사(위 13 · 14) — `--max-primary n` · `--allow "바깥 › 안쪽"` · `--no-font` · `--font 이름` · `--setup 모듈`(로그인 등 준비) |
| `kriedombu-ui hook lint` · `hook stop` | Claude Code 훅의 몸(위 15) — 표준 입력의 JSON을 읽고, 걸리면 종료 2와 표준 오류 |

## 보조 이름 — 내부용이 아닌 도우미

위 설명과 컴포넌트마다의 사용법에 나오지 않지만 앱이 써도 되는 이름입니다. 버전 올리기(아래)의 약속을 똑같이 지킵니다.

| 진입점 | 이름 | 무엇 |
| --- | --- | --- |
| `kriedombu-ui` | `Shell` | 셸을 감싸는 영역 — 셸 막대가 이 너비로 가로 메뉴 · 드로어를 고릅니다 |
| `kriedombu-ui` | `NavLocation` · `useNavLocation` · `currentHref` | 지금 주소를 셸에 알림(Next는 NextNavLocation) · 읽기 · 링크 가운데 지금 위치 찾기 |
| `kriedombu-ui` | `useCrumbLast` | SetCrumb이 정한 breadcrumb 마지막 항목의 글 |
| `kriedombu-ui` | `useNavBusy` | 값이 참인 동안 내비게이션 진행 바가 돎 |
| `kriedombu-ui` | `AlertActions` · `AlertList` · `AlertRejects` | Alert 안의 버튼 그룹 · 목록 · 줄마다 까닭과 「제거」 |
| `kriedombu-ui` | `StatusIcon` · `StatusLine` | 상태 아이콘 한 세트(장식) · 빈 때도 한 줄을 비워 두는 상태 글 |
| `kriedombu-ui` | `CellText` · `CellStack` · `CellEnd` | DataTable 셀 — 한 줄 말줄임 · 두 줄 · 값과 오른쪽 끝 작은 링크 |
| `kriedombu-ui` | `CountBadgeAnchor` | 아이콘 버튼 · 링크에 겹치는 개수 배지(CountBadge.Anchor와 같음) |
| `kriedombu-ui` | `FieldLinks` | 오류 글 안의 링크 그룹 |
| `kriedombu-ui` | `HiddenValue` | EditableSection 비밀번호 섹션의 보기(가린 글 한 줄) |
| `kriedombu-ui` | `StableLabel` | 나올 수 있는 글을 겹쳐 너비를 가장 긴 글로 — 글이 바뀌어도 너비가 그대로 |
| `kriedombu-ui` | `useCopy` | 지금 UI 문구 한 세트(CopyProvider가 바꾼 것 포함) |
| `kriedombu-ui` | `useLineCard` | LineCard 줄 안에서 저장 중인지 |
| `kriedombu-ui` | `useNotify` | 연 스코프의 밀도 · radius · 테마를 물려받는 notify |
| `kriedombu-ui` | `useTimeZone` | NextRouter에 준 시간대 |
| `kriedombu-ui` | `useWidth` | 요소 너비(px) — 첫 렌더에서는 0 |
| `kriedombu-ui` | `anyDirty` · `requestLeave` · `leaveTo` | 바뀐 폼이 있나 · 떠나기 전에 묻기 · 앱 안 이동(LeaveGuard와 같은 저장소) |
| `kriedombu-ui` | `createThemeScript` | ThemeScript가 머리에 넣는 글 — CSP에 이 글의 해시를 넣을 때 |
| `kriedombu-ui` | `dateText` · `dateRangeText` · `dateTimeText` · `timeText` | 「2026.11.25」 · 「2026.11.25 - 2026.11.30」 · 「2026.12.07 오전 9:05」 · 「오전 9:05」 글 — 꼴은 `{ style: "monthDay" \| "long" \| "short", weekday, today }`로 「10월 12일(월)」 · 「2026년 10월 12일」 · 차트 축 · 툴팁 · 글 요약의 짧은 꼴 「10.12」 · 「11.16 - 11.22」(월일 · 짧은 꼴은 기준 날과 다른 해만 연도 — 짧은 꼴은 「2025.12.29」) · 시각이 든 ISO(`Z` · `+09:00`은 서울 시각)도 받음 · 하이픈 꼴 · 24시간은 내지 않음 |
| `kriedombu-ui` | `clipText` · `firstGrapheme` | 그래핌 n개까지 + 「…」 · 첫 그래핌 |
| `kriedombu-ui` | `fitQuantity` · `parseAmount` · `formatBytes` | 수량을 단위에 맞춤 · 금액 글을 수로 · 「1.2MB」 |
| `kriedombu-ui` | `pageWindow` | Pagination이 보일 번호 |
| `kriedombu-ui` | `BANK_OTHER` | BankField 「기타(직접 입력)」의 값 |
| `kriedombu-ui/app` | `pageOf` · `pageCountOf` · `keepFor` | 주소의 페이지 번호 · 전체 페이지 수 · 검색 폼이 함께 보낼 조건 |
| `kriedombu-ui/app` | `LIST_ALL` · `RESET_ON_CHANGE` · `SEARCH_DEBOUNCE_MS` | 「전체」 값 · 조건이 바뀌면 지우는 것(페이지) · 입력이 멈춘 뒤 기다리는 시간 |
| `kriedombu-ui/app` | `useSearchField` | 검색 필드 선택 상태(주소의 field로 시작) |
| `kriedombu-ui/app` | `withFrom` · `listBack` · `FROM_PARAM` | 상세로 갈 주소에 목록 쿼리 싣기 · 돌아올 주소 · 그 쿼리 이름 |
| `kriedombu-ui/app/next` | `ListQueryProvider` | 안의 쿼리 변경이 같은 isPending을 봄 |
| `kriedombu-ui/theme` | `measure` | 역할 한 세트의 대비 · 면 구분(패널과 페이지 배경의 색 거리)을 재어 어색한 곳을 모음(createTheme가 쓰는 검사) |
| `kriedombu-ui/theme` | `darrenWeb` · `darrenAdmin` | 프리셋 테마 값(웹 · 어드민 — CSS는 kriedombu-ui/theme/*.css) |
| `kriedombu-ui/theme` | `SEEDS` | 테스트와 데모에 쓰는 시드 15종 |

## 이 레포에서 개발

레포(https://github.com/Kriedombu/kriedombu-ui — 비공개)에만 있는 절입니다. 패키지 파일(tarball)에는 데모 앱 · 문서가 들지 않으므로 아래 파일은 레포에서 봅니다. 데모 앱(컴포넌트 목록 `/` · 가이드 `/guide`)과 게이트가 함께 있습니다. 규칙은 [CLAUDE.md](https://github.com/Kriedombu/kriedombu-ui/blob/master/CLAUDE.md), 컴포넌트 명세는 [docs/명세/](https://github.com/Kriedombu/kriedombu-ui/tree/master/docs/명세), 결정은 [docs/decisions.md](https://github.com/Kriedombu/kriedombu-ui/blob/master/docs/decisions.md).

```bash
pnpm install
pnpm dev          # http://localhost:3000 — 컴포넌트 목록 · /guide
pnpm gate         # 정적 검사 · 검토 빌드 · 패키지 앱 · 브라우저 테스트 · 토큰
```

게이트는 Playwright 브라우저가 필요합니다: `pnpm exec playwright install chromium firefox webkit`
