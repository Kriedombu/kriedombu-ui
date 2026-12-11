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
| Next (Next 앱만) | 16.5.0 |
| HeroUI (`@heroui/react`, `@heroui/styles`) | 3.2.6 |
| react-aria / react-aria-components | 3.52.1 / 1.21.1 |
| Tailwind CSS, `@tailwindcss/postcss` | 4.3.3 |
| Pretendard (글꼴, `pretendard`) | 1.3.9 |
| 패키지 매니저 | pnpm 11 (이 레포는 11.24.0) |

Node가 다른 버전이면 pnpm은 경고만 냅니다.

## 1. Install

패키지, 피어 의존성 9개(글꼴 `pretendard` 포함), 코드 예가 쓰는 아이콘, Tailwind PostCSS를 함께 설치합니다.

```bash
pnpm add kriedombu-ui@github:Kriedombu/kriedombu-ui#v0.7.0 @heroui/react@3.2.6 @heroui/styles@3.2.6 react@19.2.8 react-dom@19.2.8 react-aria@3.52.1 react-aria-components@1.21.1 tailwindcss@4.3.3 next@16.5.0 lucide-react@1.48.0 pretendard@1.3.9
pnpm add -D @tailwindcss/postcss@4.3.3
```

- **패키지를 받는 곳:** 비공개 GitHub 레포의 버전 태그입니다. 태그 커밋에는 빌드된 패키지 파일만 들어 있습니다. 그 레포를 읽을 수 있는 GitHub 계정이 필요합니다. 권한이 없으면 레포 소유자(Kriedombu)에게 읽기 권한을 요청합니다.
- **tarball로 받을 때:** `kriedombu-ui` 자리에 파일 경로를 적습니다.
- **`next`:** Next 앱에만 필요합니다.
- **`lucide-react`:** 아래 코드 예가 앱에서 직접 부르므로 앱에도 적습니다. pnpm은 앱이 적지 않은 패키지를 앱 코드에서 import하지 못합니다.
- **`pretendard`:** 피어 의존성입니다. 앱이 `next/font/local`로 싣고([5. Root layout](#font-pretendard)), `kriedombu-ui check`가 1.3.9인지 봅니다.
- 버전마다 바뀐 것은 [변경 기록](../CHANGELOG.md)에 있습니다.

**확인:** `pnpm ls kriedombu-ui`에 `0.7.0`이 나옵니다.

## 2. PostCSS

`postcss.config.mjs`:

```js
const config = { plugins: { "@tailwindcss/postcss": {} } }

export default config
```

**확인:** `next dev`가 PostCSS 오류 없이 뜹니다.

## 3. Prevent duplicate installs

`react-aria-components`는 앱에 하나만 있어야 합니다. 둘이면 토스트와 포커스의 Context가 갈립니다.

새로 설치하면 `@heroui/react` 3.2.6 → `@adobe/react-spectrum`의 새 판을 거쳐 더 새 `react-aria-components`가 하나 더 설치됩니다(2026-12-12 확인: `@adobe/react-spectrum` 3.47.8 → `react-aria-components` 1.23.0).
`pnpm-workspace.yaml`에 아래를 적은 뒤, `node_modules`를 지우고 다시 설치합니다.

```yaml
overrides:
  "@adobe/react-spectrum": "3.47.5"
```

하나씩인지는 `npx kriedombu-ui copies`로 확인합니다([명령](./api.md#commands)).

**확인:** `pnpm why react-aria-components`에 1.21.1 한 벌만 나옵니다.

## 4. App CSS

순서는 캐스케이드 레이어 → HeroUI(Tailwind 포함) → 패키지 → 테마입니다.

```css
@import "kriedombu-ui/layers.css";
@import "@heroui/styles";
@import "kriedombu-ui/styles.css";
@import "kriedombu-ui/theme/darren-web.css";
```

`tailwindcss`는 따로 import하지 않습니다. `@heroui/styles`가 이미 import하므로, 두 번 부르면 기본 스타일(preflight)이 한 번 더 들어갑니다(약 4KB).

### Screen height and fixed bars

화면 높이와 문서 끝 여백은 패키지가 정합니다. 앱 CSS에서 `--kui-screen-h`를 덮거나 `body`에 아래 여백을 두지 않습니다.

앱이 직접 만든 막대가 있으면 높이만 알려 줍니다.

| 막대 | 적는 법 | 그러면 |
| --- | --- | --- |
| 화면 아래 고정 막대(검토 막대 등) | `usePageVar("--kui-bottom-h", ref)` | `--kui-screen-h`가 그만큼 줄고(화면 높이 틀과 어드민 옆 막대가 따라옴), 문서 끝 여백이 `html { padding-bottom }` 한 곳에 생깁니다. 포커스, 앵커, 토스트가 막대 위로 비킵니다(WCAG C43) |
| 셸 틀 밖 위, 흐름 속 막대 | `usePageVar("--kui-top-h", ref)` | 셸 틀의 최소 높이가 줄어 짧은 페이지에서도 푸터가 화면 아래 끝에 맞습니다 |

- 막대가 둘이면 높이가 합으로 쌓이고, 패키지 `StickyBar`는 앱 막대 위에 섭니다.
- 맨 위로 버튼이 막대를 비키게 하려면 막대에 `data-float-avoid`를 둡니다.
- `SiteFrame`의 `top` 띠는 틀이 스스로 적습니다.
- `AdminFrame`의 옆 막대도 위 막대가 보이는 동안 그만큼 줄어, 아래 끝의 사용자 메뉴가 첫 화면 안에 있습니다. 옆 막대 끝이나 상단바에 포커스가 가도 문서가 밀리지 않습니다. 앱이 덧댈 것은 없습니다.
- 틀 안(`main` 첫머리 등)에 둔 막대에는 적지 않습니다. 이미 틀 높이에 들어 있어서, 적으면 두 번 빠집니다.

**확인:** `Button` 같은 컴포넌트가 테마 색과 모서리로 그려집니다. 맨 글자로만 보이면 위 import 순서를 다시 봅니다.

## 5. Root layout

Next 루트 레이아웃에 테마, 라우터, 알림, 이탈 확인을 한 번씩 둡니다.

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
- `data-radius`: 앱의 기본 모서리(`base`, `up`)

### Theme

`ThemeScript`와 `ThemeConfigProvider`에는 같은 설정을 줍니다.
그래야 모드 버튼(`ThemeToggle`, `ThemeMenu`, `useTheme`)이 같은 저장 이름을 쓰고, `ThemeSync`가 다른 탭과 기기 설정의 모드를 맞춥니다.

### One per app

| 컴포넌트 | 없으면 |
| --- | --- |
| `Toaster` | `notify`의 알림이 뜨지 않습니다 |
| `LeaveGuard` | `useLeaveGuard`의 이탈 확인 다이얼로그가 뜨지 않습니다. `NextRouter` 안이면 Next 라우터로 옮깁니다 |
| `NavProgress` | `useNavBusy`가 아무것도 보이지 않습니다 |

`NextRouter`는 고스트 클릭도 막습니다. 누름으로 창이 닫히거나 버튼이 사라진 뒤, 같은 더블클릭의 둘째 누름이 그 자리에 새로 온 다른 컨트롤을 누르지 않게 삼킵니다(같은 컨트롤의 더블클릭과 500ms 뒤 누름은 그대로).

`NavProgress`는 지금 주소(`currentKey` — `usePathname`, `useSearchParams`)를 받으므로 클라이언트 컴포넌트에 한 번 둡니다.
`useSearchParams`를 읽는 그 컴포넌트만 `Suspense` 경계로 감쌉니다. 정적으로 미리 그리는 경로에서 경계가 없으면 `next build`가 실패합니다.

### Font: Pretendard

앱이 `next/font/local`로 싣습니다.

- `variable`을 `--kui-font-body`로 주면 패키지 CSS의 body 글꼴이 그 글꼴을 씁니다.
- 상수 이름을 `pretendard`로 둡니다. 렌더 검사가 불러온 글꼴 이름에서 `pretendard`를 찾는데, `next/font/local`은 상수 이름을 글꼴 이름으로 씁니다.
- `preload`는 기본이 참이고, `adjustFontFallback`은 기본이 Arial입니다(글꼴이 오기 전 대체 글꼴의 크기를 맞춰 글이 밀리지 않게 함).
- 가변 글꼴 파일 하나가 약 2MB입니다. 첫 화면 무게가 걸리면 `preload: false`로 두거나, `pretendard`의 dynamic-subset CSS를 import합니다(쓰는 글자 범위만 받음, 미리 받기와 크기 맞춤은 없음).

**확인:** `npx kriedombu-ui check`가 0으로 끝나고(Pretendard 버전 포함), 앱을 띄운 뒤 `npx kriedombu-ui render http://localhost:3000/`가 글꼴까지 통과합니다.

## Next steps

- [컴포넌트 조립](./composition.md)
- [템플릿 선택](./templates.md)
- [내 테마 만들기](./theming.md)
