# kriedombu-ui

웹과 어드민이 같이 쓰는 디자인 시스템 패키지입니다 — 부품 · 동작 · 토큰(DTCG) · 테마. React 19 · HeroUI 3 · react-aria · Tailwind 4 위에 있습니다.

| 진입점 | 무엇 |
| --- | --- |
| `kriedombu-ui` | 부품 · 화면 동작 · 테마 문맥(서버 · 클라이언트 모두) |
| `kriedombu-ui/next` | Next에 기대는 것 — `NextRouter` · `RouteAnnouncer` · `ScrollTop` · `NextNavLocation` |
| `kriedombu-ui/app` · `kriedombu-ui/app/next` | 앱 공용 — 목록 조건 · 저장 폼 · 재전송 키 · 돌아온 페이지 새로 받기 |
| `kriedombu-ui/theme` | 씨앗 색 하나로 테마를 만드는 함수 · 굳힌 테마 값 |
| `kriedombu-ui/styles.css` · `kriedombu-ui/layers.css` · `kriedombu-ui/theme/*.css` | 패키지 CSS · 층 순서 · 굳힌 테마(darren-web · darren-admin) |
| `kriedombu-ui/tokens.json` | 크기 · 간격 · 모서리 · 움직임 토큰(DTCG 2025.10) |

부품마다의 쓰는 법(언제 · 쓰지 말 것 · 주요 속성 · 코드)과 토큰 · 테마 · 층 설명은 견본 앱의 `/guide`(한 페이지 설명)와 `/parts/<부품>`에 있습니다.

## 설치 · 쓰는 법

### 1. 설치 — 패키지와 피어 8개(next는 Next 앱만) · 코드 예가 부르는 그림 · 글꼴 · Tailwind PostCSS

피어는 패키지가 시험한 판 그대로 맞춥니다. lucide-react(그림) · pretendard(글꼴 파일)는 아래 코드 예가 앱에서 직접 부르므로 앱에도 적습니다(pnpm은 앱이 적지 않은 패키지를 앱 코드에서 부르지 못합니다). 묶음 파일(tgz)로 받을 때는 kriedombu-ui 자리에 파일 경로를 적습니다.

```bash
pnpm add kriedombu-ui @heroui/react@3.2.6 @heroui/styles@3.2.6 react@19.2.8 react-dom@19.2.8 react-aria@3.52.1 react-aria-components@1.21.1 tailwindcss@4.3.3 next@16.4.5 lucide-react@1.48.0 pretendard@1.3.9
pnpm add -D @tailwindcss/postcss@4.3.3
```

### 2. postcss.config.mjs

```js
export default { plugins: { "@tailwindcss/postcss": {} } }
```

### 3. react-aria-components 한 벌만 — pnpm-workspace.yaml

새로 설치하면 @heroui/react 3.2.6 → @adobe/react-spectrum 3.47.7 경로로 react-aria-components 1.22.1이 한 벌 더 들어옵니다(두 벌이면 토스트 · 초점 문맥이 갈립니다). 아래를 적은 뒤 node_modules를 지우고 다시 설치합니다.

```yaml
overrides:
  "@adobe/react-spectrum": "3.47.5"
```

### 4. 앱 CSS — 층 → Tailwind → HeroUI → 패키지 → 테마 순서

```css
@import "kriedombu-ui/layers.css";
@import "tailwindcss";
@import "@heroui/styles";
@import "kriedombu-ui/styles.css";
@import "kriedombu-ui/theme/darren-web.css";
```

### 5. 뿌리 레이아웃(Next) — html 속성 · ThemeScript · ThemeConfigProvider · NextRouter 한 번 · 글꼴

패키지는 글꼴 이름(Pretendard)만 적습니다 — 글꼴 파일은 앱이 pretendard 패키지의 dynamic-subset CSS 등으로 싣습니다. data-density(compact · regular · roomy) · data-radius(base · up)가 앱의 기본 밀도 · 모서리입니다. ThemeScript와 ThemeConfigProvider에는 같은 설정을 줍니다 — 모드 단추(ThemeToggle · ThemeMenu · useTheme)가 같은 저장 이름을 쓰고, ThemeSync가 다른 탭 · 기기 설정의 모드를 맞춥니다.

```tsx
import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css"
import "./globals.css"
import { ThemeConfigProvider, ThemeScript, Toaster } from "kriedombu-ui"
import { NextRouter, RouteAnnouncer } from "kriedombu-ui/next"

const THEME = { storageKey: "my-theme", colors: { light: "#ffffff", dark: "#12140f" } }

<html lang="ko" data-theme="light" data-density="compact" data-radius="up" className="light" suppressHydrationWarning>
  <head>
    <ThemeScript config={THEME} />
  </head>
  <body>
    <NextRouter>
      <ThemeConfigProvider config={THEME}>
        {children}
        <RouteAnnouncer />
        <Toaster />
      </ThemeConfigProvider>
    </NextRouter>
  </body>
</html>
```

### 6. 부품 — 라이브러리 kriedombu-ui

```tsx
import { Button, Field, FormFrame } from "kriedombu-ui"

<FormFrame aria-label="거래처" onSubmit={save} actions={<Button type="submit">저장</Button>}>
  <Field label="상호" name="company" isRequired />
</FormFrame>
```

### 7. 붙은 부품은 이름으로 — 서버 컴포넌트에서도

SideNav.Root · SideNav.Trigger · SideNav.RailToggle · NavDrawer.Row처럼 점으로 부르는 꼴은 서버 컴포넌트에서 undefined가 됩니다("use client" 파일의 붙은 값). 같은 부품을 이름으로 내보냅니다 — SideNavRoot · SideNavTrigger · SideNavRailToggle · NavDrawerRow는 서버에서도 이름으로 부르면 됩니다. 옆 메뉴의 줄마다 icon은 필수입니다.

```tsx
import { Home } from "lucide-react"
import { SideNav, SideNavRoot, type SideNavGroup } from "kriedombu-ui"

const NAV: SideNavGroup[] = [{ items: [{ href: "/", label: "대시보드", icon: <Home /> }] }]
<SideNavRoot items={NAV} current={pathname}>
  <SideNav />
  {children}
</SideNavRoot>
```

### 8. 앱 공용 — kriedombu-ui/app · kriedombu-ui/app/next

```tsx
import { useSave } from "kriedombu-ui/app"
import { useListQuery } from "kriedombu-ui/app/next"
```

### 9. 내 테마 — 씨앗 색 하나로 라이트 · 다크 한 벌

```bash
npx kriedombu-ui theme --seed "#2d76c5" > theme.css
```

## 판 올리기

판 번호는 주.부.수(Semantic Versioning)입니다.

| 자리 | 올리는 때 |
| --- | --- |
| 주(앞자리) | 깨는 바꿈 — 속성 이름 · 뜻이 바뀌거나 부품을 없앰 |
| 부(가운데) | 새 부품 · 새 속성 — 쓰던 코드는 그대로 돎 |
| 수(끝자리) | 고침 — 모양 · 동작의 결함을 바로잡음 |

- 첫 단계: 부 판에서 「없앨 예정」으로 표시합니다 — 개발 중 경고와 대신 쓸 부품을 알립니다.
- 둘째 단계: 다음 주 판에서 없앱니다.

## 이 레포에서 개발

견본 앱(부품 목차 `/` · 한 페이지 설명 `/guide`)과 게이트가 함께 있습니다. 규칙은 [CLAUDE.md](CLAUDE.md), 부품 명세는 `docs/명세/`, 결정은 `docs/decisions.md`.

```bash
pnpm install
pnpm dev          # http://localhost:3000 — 부품 목차 · /guide
pnpm gate         # 정적 검사 · 검토 빌드 · 묶음 앱 · 브라우저 시험 · 토큰
```

게이트는 Playwright 브라우저가 필요합니다: `pnpm exec playwright install chromium firefox webkit`
