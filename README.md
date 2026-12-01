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

피어는 패키지가 시험한 판 그대로 맞춥니다. Node도 시험한 판(24 — package.json engines)으로 적었습니다 — 다른 판은 시험하지 않았고, pnpm은 판이 다르면 경고만 냅니다. lucide-react(그림) · pretendard(글꼴 파일)는 아래 코드 예가 앱에서 직접 부르므로 앱에도 적습니다(pnpm은 앱이 적지 않은 패키지를 앱 코드에서 부르지 못합니다). 패키지는 비공개 GitHub 레포의 판 태그(빌드된 묶음만 든 커밋)에서 받으므로 그 레포를 읽을 수 있는 GitHub 계정이 필요합니다. 판마다 바뀐 것은 CHANGELOG.md에 있습니다. 묶음 파일(tgz)로 받을 때는 kriedombu-ui 자리에 파일 경로를 적습니다.

```bash
pnpm add kriedombu-ui@github:Kriedombu/kriedombu-ui#v0.1.0 @heroui/react@3.2.6 @heroui/styles@3.2.6 react@19.2.8 react-dom@19.2.8 react-aria@3.52.1 react-aria-components@1.21.1 tailwindcss@4.3.3 next@16.4.5 lucide-react@1.48.0 pretendard@1.3.9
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

### 4. 앱 CSS — 층 → HeroUI(Tailwind 포함) → 패키지 → 테마 순서

@heroui/styles가 tailwindcss를 부르므로 따로 부르지 않습니다 — 두 번 부르면 결과 CSS에 기본 스타일(preflight)이 한 벌 더 들어갑니다(약 4KB · 모양은 같음).

```css
@import "kriedombu-ui/layers.css";
@import "@heroui/styles";
@import "kriedombu-ui/styles.css";
@import "kriedombu-ui/theme/darren-web.css";
```

### 5. 뿌리 레이아웃(Next) — html 속성 · ThemeScript · ThemeConfigProvider · NextRouter · Toaster · LeaveGuard 한 번 · 글꼴

패키지는 글꼴 이름(Pretendard)만 적습니다 — 글꼴 파일은 앱이 pretendard 패키지의 dynamic-subset CSS 등으로 싣습니다. data-density(compact · regular · roomy) · data-radius(base · up)가 앱의 기본 밀도 · 모서리입니다. ThemeScript와 ThemeConfigProvider에는 같은 설정을 줍니다 — 모드 단추(ThemeToggle · ThemeMenu · useTheme)가 같은 저장 이름을 쓰고, ThemeSync가 다른 탭 · 기기 설정의 모드를 맞춥니다. Toaster · LeaveGuard는 앱에 하나씩 둡니다 — 없으면 notify의 알림 · useLeaveGuard의 떠날 때 창이 뜨지 않습니다. LeaveGuard는 NextRouter 안이면 navigate 없이 Next 라우터로 옮깁니다. 이동 막대 NavProgress는 지금 주소(currentKey — usePathname · useSearchParams)를 받으므로 클라이언트 컴포넌트에서 한 번 둡니다 — 없으면 useNavBusy가 아무것도 보이지 않습니다.

```tsx
import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css"
import "./globals.css"
import { LeaveGuard, ThemeConfigProvider, ThemeScript, Toaster } from "kriedombu-ui"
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
        <LeaveGuard />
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

### 10. 구역 — Scope(밀도 · 모서리 · 다크 · 테마 이름)

화면 한 구역의 밀도 · 모서리 · 다크 · 테마 이름을 바꿉니다. 안의 부품과 거기서 연 창 · 목록 · 토스트가 같은 값을 물려받습니다 — div에 data-density만 적으면 포털로 뜨는 것이 물려받지 못합니다. useScope는 지금 구역의 값을 읽습니다(앱이 직접 포털을 만들 때).

```tsx
import { Panel, Scope, useScope } from "kriedombu-ui"

<Scope density="roomy">
  <Panel title="안내">{children}</Panel>
</Scope>
const { density } = useScope()
```

### 11. 화면 글 변경 — CopyProvider · mergeCopy

부품 안의 글(닫기 · 복사 · 새 탭 안내 등)은 한국어 한 벌이 기본입니다. 바꿀 글만 CopyProvider에 줍니다 — 글에 함수 값이 있어 앱의 클라이언트 파일("use client")에서 감쌉니다. mergeCopy는 기본 글에 바꿀 글을 겹친 한 벌을 돌려줍니다.

```tsx
import { CopyProvider, mergeCopy } from "kriedombu-ui"

const COPY = { copy: { label: "복사하기" } }

<CopyProvider copy={COPY}>{children}</CopyProvider>
const full = mergeCopy(COPY)
```

## 명령(bin)

| 명령 | 무엇 |
| --- | --- |
| `kriedombu-ui theme --seed 색` | 씨앗 색 하나로 라이트 · 다크 테마 CSS를 표준 출력에 씁니다(위 9) |
| `--info 색` · `--ink 색` | 진행 · 안내에 쓸 글 색(파랑 대신) · 채움 단추를 먹색으로 바꾸는 색(action 덮기의 짧은 이름) |
| `--override 역할=색` · `--override 역할.light=색` | 역할 색 하나를 덮습니다(모드 하나만이면 .light · .dark) — 덮은 값도 대비 검사를 거칩니다 |
| `--allow 역할=까닭` | 검사에 걸린 역할을 까닭과 함께 넘깁니다(결과 CSS에 남습니다) |
| `--name 이름` | 이름 테마로 씁니다(`[data-kui-theme="이름"]` 안에서만 — Scope의 theme) |
| `kriedombu-ui copies [앱 폴더]` | 문맥 · 저장소를 나눠 갖는 패키지(kriedombu-ui · HeroUI · React 등 — 목록은 bin/kriedombu-ui.mjs)가 앱에 한 벌씩인지 셉니다. 두 벌이면 1과 이름 · 판 · 자리 |

## 보조 이름 — 내부용이 아닌 도우미

위 설명과 부품마다의 쓰는 법에 나오지 않지만 앱이 써도 되는 이름입니다. 판 올리기(아래)의 약속을 똑같이 지킵니다.

| 진입점 | 이름 | 무엇 |
| --- | --- | --- |
| `kriedombu-ui` | `Shell` | 셸을 감싸는 칸 — 셸 막대가 이 폭으로 가로 메뉴 · 서랍을 고릅니다 |
| `kriedombu-ui` | `NavLocation` · `useNavLocation` · `currentHref` | 지금 주소를 셸에 알림(Next는 NextNavLocation) · 읽기 · 링크 가운데 지금 위치 찾기 |
| `kriedombu-ui` | `useCrumbLast` | SetCrumb이 정한 경로 표시 마지막 칸의 글 |
| `kriedombu-ui` | `useNavBusy` | 값이 참인 동안 이동 막대가 돎 |
| `kriedombu-ui` | `AlertActions` · `AlertList` · `AlertRejects` | Alert 안의 단추 줄 · 목록 · 줄마다 까닭과 「제거」 |
| `kriedombu-ui` | `StatusIcon` · `StatusLine` | 상태 아이콘 한 벌(장식) · 빈 때도 한 줄을 비워 두는 상태 글 |
| `kriedombu-ui` | `CellText` · `CellStack` · `CellEnd` | DataTable 칸 — 한 줄 말줄임 · 두 줄 · 값과 오른쪽 끝 작은 링크 |
| `kriedombu-ui` | `CountBadgeAnchor` | 아이콘 단추 · 링크에 겹치는 개수 배지(CountBadge.Anchor와 같음) |
| `kriedombu-ui` | `FieldLinks` | 오류 글 안의 링크 묶음 |
| `kriedombu-ui` | `HiddenValue` | EditableSection 비밀번호 구역의 보기(가린 글 한 줄) |
| `kriedombu-ui` | `StableLabel` | 나올 수 있는 글을 겹쳐 폭을 가장 긴 글로 — 글이 바뀌어도 폭이 그대로 |
| `kriedombu-ui` | `useCopy` | 지금 화면 글 한 벌(CopyProvider가 바꾼 것 포함) |
| `kriedombu-ui` | `useLineCard` | LineCard 줄 안에서 저장 중인지 |
| `kriedombu-ui` | `useNotify` | 연 구역의 밀도 · 모서리 · 테마를 물려받는 notify |
| `kriedombu-ui` | `useTimeZone` | NextRouter에 준 시간대 |
| `kriedombu-ui` | `useWidth` | 요소 폭(px) — 첫 그림에서는 0 |
| `kriedombu-ui` | `anyDirty` · `requestLeave` · `leaveTo` | 바뀐 폼이 있나 · 떠나기 전에 묻기 · 앱 안 이동(LeaveGuard와 같은 저장소) |
| `kriedombu-ui` | `createThemeScript` | ThemeScript가 머리에 넣는 글 — CSP에 이 글의 해시를 넣을 때 |
| `kriedombu-ui` | `dateText` · `dateRangeText` · `timeText` | 「2026.11.25」 · 「2026.11.25 - 2026.11.30」 · 「오전 9:05」 글 |
| `kriedombu-ui` | `clipText` · `firstGrapheme` | 그림 글자 n개까지 + 「…」 · 첫 그림 글자 |
| `kriedombu-ui` | `fitQuantity` · `parseAmount` · `formatBytes` | 수량을 단위에 맞춤 · 금액 글을 수로 · 「1.2MB」 |
| `kriedombu-ui` | `pageWindow` | Pagination이 보일 번호 |
| `kriedombu-ui` | `BANK_OTHER` | BankField 「기타(직접 입력)」의 값 |
| `kriedombu-ui/app` | `pageOf` · `pageCountOf` · `keepFor` | 주소의 페이지 번호 · 전체 페이지 수 · 검색 폼이 함께 보낼 조건 |
| `kriedombu-ui/app` | `LIST_ALL` · `RESET_ON_CHANGE` · `SEARCH_DEBOUNCE_MS` | 「전체」 값 · 조건이 바뀌면 지우는 것(페이지) · 입력이 멈춘 뒤 기다리는 시간 |
| `kriedombu-ui/app` | `useSearchField` | 검색 칸 선택 상태(주소의 field로 시작) |
| `kriedombu-ui/app` | `withFrom` · `listBack` · `FROM_PARAM` | 상세로 갈 주소에 목록 조건 싣기 · 돌아올 주소 · 그 쿼리 이름 |
| `kriedombu-ui/app/next` | `ListQueryProvider` | 안의 조건 바꾸기가 같은 isPending을 봄 |
| `kriedombu-ui/theme` | `measure` | 역할 한 벌의 대비 · 갈림을 재어 어색한 곳을 모음(createTheme가 쓰는 검사) |
| `kriedombu-ui/theme` | `darrenWeb` · `darrenAdmin` | 굳힌 테마 값(웹 · 어드민 — CSS는 kriedombu-ui/theme/*.css) |
| `kriedombu-ui/theme` | `SEEDS` | 시험과 견본에 쓰는 씨앗 15종 |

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

레포(https://github.com/Kriedombu/kriedombu-ui — 비공개)에만 있는 절입니다. 묶음(tgz)에는 견본 앱 · 문서가 들지 않으므로 아래 파일은 레포에서 봅니다. 견본 앱(부품 목차 `/` · 한 페이지 설명 `/guide`)과 게이트가 함께 있습니다. 규칙은 [CLAUDE.md](https://github.com/Kriedombu/kriedombu-ui/blob/master/CLAUDE.md), 부품 명세는 [docs/명세/](https://github.com/Kriedombu/kriedombu-ui/tree/master/docs/명세), 결정은 [docs/decisions.md](https://github.com/Kriedombu/kriedombu-ui/blob/master/docs/decisions.md).

```bash
pnpm install
pnpm dev          # http://localhost:3000 — 부품 목차 · /guide
pnpm gate         # 정적 검사 · 검토 빌드 · 묶음 앱 · 브라우저 시험 · 토큰
```

게이트는 Playwright 브라우저가 필요합니다: `pnpm exec playwright install chromium firefox webkit`
