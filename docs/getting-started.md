# Getting started

새 Next 앱에 kriedombu-ui를 붙이는 순서입니다. 아래 다섯 단계가 전부입니다.

1. [설치](#1-install)
2. [PostCSS](#2-postcss)
3. [중복 설치 막기](#3-prevent-duplicate-installs)
4. [앱 CSS](#4-app-css)
5. [루트 레이아웃](#5-root-layout)

## Requirements

피어 의존성은 테스트한 버전 그대로 맞춥니다. 다른 버전은 테스트하지 않았습니다.

| 무엇 | 버전 |
| --- | --- |
| Node | 26 (package.json engines `>=26.13.1 <27`) |
| React, React DOM | 19.2.8 |
| React 형(`@types/react` — TypeScript 앱만) | 19 (`^19`) |
| Next (Next 앱만) | 16.5.0 |
| HeroUI (`@heroui/react`, `@heroui/styles`) | 3.2.6 |
| react-aria / react-aria-components | 3.52.1 / 1.21.1 |
| Tailwind CSS, `@tailwindcss/postcss` | 4.3.3 |
| Pretendard (글꼴, `pretendard`) | 1.3.9 |
| 패키지 매니저 | pnpm 11 (이 레포는 11.24.0) |

Node가 다른 버전이면 pnpm은 경고만 냅니다.

## 1. Install

패키지, 피어 의존성 10개(글꼴 `pretendard` · 형 `@types/react` 포함), 코드 예가 쓰는 아이콘, Tailwind PostCSS를 함께 설치합니다.

```bash
pnpm add kriedombu-ui@github:Kriedombu/kriedombu-ui#v0.14.0 @heroui/react@3.2.6 @heroui/styles@3.2.6 react@19.2.8 react-dom@19.2.8 react-aria@3.52.1 react-aria-components@1.21.1 tailwindcss@4.3.3 next@16.5.0 lucide-react@1.48.0 pretendard@1.3.9
pnpm add -D @tailwindcss/postcss@4.3.3 @types/react@^19
```

- **패키지를 받는 곳:** 비공개 GitHub 레포의 버전 태그입니다. 태그 커밋에는 빌드된 패키지 파일만 들어 있습니다. 그 레포를 읽을 수 있는 GitHub 계정이 필요합니다. 권한이 없으면 레포 소유자(Kriedombu)에게 읽기 권한을 요청합니다.
- **tarball로 받을 때:** `kriedombu-ui` 위치에 파일 경로를 적습니다.
- **`next`:** Next 앱에만 필요합니다.
- **`@types/react`:** TypeScript 앱에만 필요한 선택 피어입니다. 패키지의 형 파일(`.d.ts`)이 앱이 설치한 React 형을 읽게 합니다. 적지 않으면 pnpm 모노레포에서 숨은 공용 위치의 다른 버전을 읽어, 설치 순서에 따라 형 오류가 납니다. 앱이 이미 19 줄을 적었으면 그대로 둡니다.
- **`lucide-react`:** 아래 코드 예가 앱에서 직접 import하므로 앱에도 적습니다. pnpm은 앱이 적지 않은 패키지를 앱 코드에서 import하지 못합니다.
- **`pretendard`:** 피어 의존성입니다. 앱이 `next/font/local`로 로드하고([5. Root layout](#font-pretendard)), `kriedombu-ui check`가 1.3.9인지 봅니다.
- 버전마다 바뀐 것은 [변경 기록](../CHANGELOG.md)에 있습니다.

**확인:** `pnpm ls kriedombu-ui`에 `0.9.1`이 나옵니다.

## 2. PostCSS

`postcss.config.mjs`:

```js
const config = { plugins: { "@tailwindcss/postcss": {} } }

export default config
```

**확인:** `next dev`가 PostCSS 오류 없이 뜹니다.

## 3. Prevent duplicate installs

`react-aria-components`는 앱에 하나만 있어야 합니다. 둘이면 토스트와 포커스의 Context가 갈립니다.

새로 설치하면 `@heroui/react` 3.2.6 → `@adobe/react-spectrum`의 새 버전을 거쳐 더 새 `react-aria-components`가 하나 더 설치됩니다(2026-12-12 확인: `@adobe/react-spectrum` 3.47.8 → `react-aria-components` 1.23.0).
`pnpm-workspace.yaml`에 아래를 적은 뒤, `node_modules`를 지우고 다시 설치합니다.

```yaml
overrides:
  "@adobe/react-spectrum": "3.47.5"
```

하나씩인지는 `npx kriedombu-ui copies`로 확인합니다([명령](./api.md#commands)).

**확인:** `pnpm why react-aria-components`에 1.21.1 하나만 나옵니다.

## 4. App CSS

순서는 캐스케이드 레이어 → HeroUI(Tailwind 포함) → 패키지 → 테마입니다.

```css
@import "kriedombu-ui/layers.css";
@import "@heroui/styles";
@import "kriedombu-ui/styles.css";
@import "kriedombu-ui/theme/darren-web.css";
```

`tailwindcss`는 따로 import하지 않습니다. `@heroui/styles`가 이미 import하므로, 두 번 import하면 기본 스타일(preflight)이 한 번 더 들어갑니다(약 4KB).

### Screen height and fixed bars

화면 높이와 문서 끝 여백은 패키지가 정합니다. 앱 CSS에서 `--kui-screen-h`를 오버라이드하거나 `body`에 아래 여백을 두지 않습니다.

앱이 직접 만든 바가 있으면 높이만 알려 줍니다.

| 바 | 적는 법 | 그러면 |
| --- | --- | --- |
| 화면 아래 고정 바(검토 바 등) | `usePageVar("--kui-bottom-h", ref)` | `--kui-screen-h`가 그만큼 줄고(화면 높이 템플릿과 어드민 사이드바가 따라옴), 문서 끝 여백이 `html { padding-bottom }` 한 곳에 생깁니다. 포커스, 앵커, 토스트가 바 위로 비킵니다(WCAG C43) |
| 셸 템플릿 밖 위, 흐름 속 바 | `usePageVar("--kui-top-h", ref)` | 셸 템플릿의 최소 높이가 줄어 짧은 페이지에서도 푸터가 화면 아래 끝에 맞습니다 |

- 바가 둘이면 높이가 합으로 쌓이고, 패키지 `StickyBar`는 앱 바 위에 섭니다.
- 맨 위로 버튼이 바를 비키게 하려면 바에 `data-float-avoid`를 둡니다.
- `SiteFrame`의 `top` 밴드는 템플릿이 스스로 적습니다.
- `AdminFrame`의 사이드바도 상단 바가 보이는 동안 그만큼 줄어, 아래 끝의 사용자 메뉴가 첫 화면 안에 있습니다. 사이드바 끝이나 상단 바에 포커스가 가도 문서가 밀리지 않습니다. 앱이 덧댈 것은 없습니다.
- 템플릿 안(`main` 첫머리 등)에 둔 바에는 적지 않습니다. 이미 템플릿 높이에 들어 있어서, 적으면 두 번 빠집니다.

**확인:** `Button` 같은 컴포넌트가 테마 색과 radius로 그려집니다. 스타일 없는 텍스트로만 보이면 위 import 순서를 다시 봅니다.

## 5. Root layout

Next 루트 레이아웃에 테마, 라우터, 토스트, 이탈 확인을 한 번씩 둡니다.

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

### `<html>` attributes

- `data-density`: 앱의 기본 밀도(`compact`, `regular`, `roomy`)
- `data-radius`: 앱의 기본 radius(`base`, `up`)

### Theme

`ThemeScript`와 `ThemeConfigProvider`에는 같은 설정을 줍니다.
그래야 모드 버튼(`ThemeToggle`, `ThemeMenu`, `useTheme`)이 같은 storageKey를 쓰고, `ThemeSync`가 다른 탭과 기기 설정의 모드를 맞춥니다.

### One per app

| 컴포넌트 | 없으면 |
| --- | --- |
| `Toaster` | `notify`의 토스트가 뜨지 않습니다 |
| `LeaveGuard` | `useLeaveGuard`의 이탈 확인 다이얼로그가 뜨지 않습니다. `NextRouter` 안이면 Next 라우터로 옮깁니다 |
| `NavProgress` | `useNavBusy`가 아무것도 보이지 않습니다 |

`NextRouter`는 고스트 클릭도 막습니다. 클릭으로 다이얼로그가 닫히거나 버튼이 사라진 뒤, 같은 더블클릭의 두 번째 클릭이 같은 위치에 새로 온 다른 컨트롤을 누르지 않게 삼킵니다(같은 컨트롤의 더블클릭과 500ms 뒤 클릭은 그대로).

`NavProgress`는 지금 주소(`currentKey` — `usePathname`, `useSearchParams`)를 받으므로 클라이언트 컴포넌트에 한 번 둡니다.
`useSearchParams`를 읽는 그 컴포넌트만 `Suspense` 경계로 감쌉니다. 정적으로 미리 그리는 경로에서 경계가 없으면 `next build`가 실패합니다.

### Font: Pretendard

앱이 `next/font/local`로 로드합니다.

- `variable`을 `--kui-font-body`로 주면 패키지 CSS의 body 글꼴이 그 글꼴을 씁니다.
- 상수 이름을 `pretendard`로 둡니다. 렌더 검사가 불러온 글꼴 이름에서 `pretendard`를 찾는데, `next/font/local`은 상수 이름을 글꼴 이름으로 씁니다.
- `preload`는 기본이 참이고, `adjustFontFallback`은 기본이 Arial입니다(글꼴이 오기 전 대체 글꼴의 크기를 맞춰 글이 밀리지 않게 함).
- 가변 글꼴 파일 하나가 약 2MB입니다. 첫 화면 무게가 걸리면 `preload: false`로 두거나, `pretendard`의 dynamic-subset CSS를 import합니다(쓰는 글자 범위만 받음, 미리 받기와 크기 맞춤은 없음).

**확인:** `npx kriedombu-ui check`가 0으로 끝나고(Pretendard 버전 포함), 앱을 띄운 뒤 `npx kriedombu-ui render http://localhost:3000/`가 글꼴까지 통과합니다.

## 6. Error screens

앱 루트에 Next 오류 파일 셋을 둡니다. 패키지에 든 예제 페이지(`node_modules/kriedombu-ui/dist/examples/`)를 그대로 옮깁니다.

| 파일 | 뜨는 때 | 예제 페이지 |
| --- | --- | --- |
| `app/not-found.tsx` | 없는 주소, `notFound()` | `not-found.tsx` |
| `app/error.tsx` | 페이지를 그리다 실패 | `error.tsx` |
| `app/global-error.tsx` | 루트 레이아웃까지 실패 | `global-error.tsx` |

- 셋 모두 `PlainFrame` 안의 `ErrorState variant="page"`입니다. 직접 만들지 않습니다.
- `focusTitle`로 제목에 포커스를 줍니다. 그리다 실패하면 누른 버튼이 사라져 포커스가 body로 떨어지고, 스크린 리더가 아무것도 읽지 않습니다.
- `error.tsx`의 다시 시도는 Next `retry`입니다(그 라우트 세그먼트를 다시 받아 그림). 오류 메시지는 화면에 보이지 않습니다.
- 앱 루트의 `error.tsx`는 루트 레이아웃 아래를 셸 없는 전체 페이지로 바꿉니다. 같은 폴더의 `layout.tsx`는 감싸지 않으므로, 루트 레이아웃에서 난 실패는 `global-error.tsx`가 받습니다.

### `global-error.tsx`

루트 레이아웃을 바꿔 그리므로 루트 레이아웃이 하던 일을 스스로 합니다.

- `<html>`, `<body>`, 전역 CSS, 글꼴, `ThemeScript`, `ThemeConfigProvider`를 둡니다. 섹션 5와 같은 `<html>` 속성, 글꼴, `THEME`을 써야 모드, 밀도, radius, 글꼴이 앱과 같습니다.
- `metadata`를 내보낼 수 없어 `<title>`을 그립니다.
- `NextRouter`가 없어서 「홈으로」는 네이티브 링크입니다. 누르면 페이지를 새로 불러옵니다.

### One panel fails

패널 여럿을 두는 페이지(`OverviewPage`)에서 패널 하나가 실패해도 페이지 전체가 오류 페이지가 되지 않게, 패널 안을 경계로 감쌉니다.
패키지는 경계 컴포넌트를 두지 않습니다. 예제 페이지 `panel-boundary.tsx`(Next `catchError` + `ErrorState variant="block"`)를 쓰는 페이지와 같은 폴더에 옮깁니다. `overview-page.tsx`가 쓰는 모습입니다.

```tsx
import { DataTable, Panel } from "kriedombu-ui"

import PanelBoundary from "./panel-boundary"

async function RecentOrders() {
  const orders = await getRecentOrders()
  return <DataTable label="최근 주문" columns={COLUMNS} rows={orders} />
}

<Panel title="최근 주문" headingLevel={2}>
  <PanelBoundary>
    <RecentOrders />
  </PanelBoundary>
</Panel>
```

- 실패한 패널만 「이 패널을 불러오지 못했습니다」와 다시 시도로 바뀝니다. 페이지 헤더와 다른 패널은 그대로입니다.
- 경계 안에 `Suspense`가 들어 있습니다. 패널 안의 서버 컴포넌트가 실패할 때 `Suspense`가 없으면 화면은 같아도 응답 코드가 500이 됩니다.
- `loading`에는 패널을 불러오는 동안 그릴 것을 줍니다. 1초 안은 아무것도 그리지 않고, 1–4초는 `BusyMark`, 4초를 넘기면 `Skeleton`입니다. 시간은 앱이 측정합니다.
- 오류 제목은 `h3`입니다(패널 제목이 `h2`). 다른 단계면 `level`을 줍니다.

### Where failures show

경계는 그리다 난 실패만 잡습니다. 버튼 처리기(`onPress`)와 비동기 처리의 실패는 잡지 않으므로, 앱이 받아서 아래 위치에 보입니다.

| 실패 | 보이는 위치 | 쓰는 것 |
| --- | --- | --- |
| 페이지를 그리지 못함 | 전체 페이지 오류 | `error.tsx` |
| 패널 하나를 그리지 못함 | 그 패널 안 | `PanelBoundary` |
| 없는 화면, 권한 없음, 조회 실패 | 전체 페이지 오류 또는 패널 안 | `ErrorState`(`page`, `block`) |
| 입력 칸 검사 오류 | 칸 아래, 첫 오류 칸에 포커스 | `FormFrame`, `useSave` |
| 저장 실패, 거절 | 폼 위 얼럿(패널 밖), 친 값은 그대로 | `useSave`의 얼럿, 페이지 템플릿의 `notice` |
| 목록 항목의 명령(승인, 삭제) 실패 | 목록 위 명령 결과 영역, 다시 시도 또는 화면 새로고침 | `CommandResultSlot`, `useCommandResult` |
| 누르면 바로 바뀌는 찜, 스위치 실패 | 앱이 값을 되돌림 | 앱 |

### Error logging

패키지는 오류를 기록하지 않습니다. 앱이 기록 위치를 둡니다.

- 서버: `instrumentation.ts`의 `onRequestError`
- 오류 화면과 패널 에러 바운더리: 예제 페이지의 `useEffect` 안 `console.error` 호출을 앱의 기록 서비스로 바꿉니다
- 그 밖의 브라우저 오류: `instrumentation-client.ts`에서 `window`의 `error`, `unhandledrejection`

**확인:** 없는 주소를 열면 응답 404와 「페이지를 찾을 수 없습니다」가 뜨고 제목에 포커스가 있습니다.

## Next steps

- [컴포넌트 컴포지션](./composition.md)
- [템플릿 선택](./templates.md)
- [내 테마 만들기](./theming.md)
