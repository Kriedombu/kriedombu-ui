# Lint and checks

규칙을 어긴 곳을 세 단계에서 잡습니다.

| 도구 | 언제 | 무엇을 보나 |
| --- | --- | --- |
| [컴포지션 린트](#composition-lint) | 코드를 쓸 때 | 소스 코드 — 직접 만든 서피스, 그리드, 하드코딩 색 등 16규칙 |
| [컴포지션 검사](#composition-check) | 커밋 전, 끝낼 때 | 앱 폴더 — 컴포넌트 오버라이드, 테마 블록, 억제 목록 |
| [렌더 검사](#render-check) | 앱을 띄운 뒤 | 그려진 페이지 — 서피스 안 서피스, 잘린 글, 크기 0인 칸 등 |

에이전트가 고칠 때마다, 끝낼 때마다 이 셋을 자동으로 돌리는 방법은 [AI 에이전트](./ai-agents.md#claude-code-hooks)에 있습니다.

컴포지션 검사와 렌더 검사는 앱 폴더에서 이렇게 돌립니다. 둘째 줄은 띄운 앱의 주소들을, 셋째 줄은 로그인 뒤 화면을 검사합니다.

```bash
npx kriedombu-ui check
npx kriedombu-ui render http://localhost:3000/ http://localhost:3000/orders
npx kriedombu-ui render http://localhost:3000/orders --setup scripts/render-login.mjs
```

## Composition lint

앱의 ESLint 9(flat config) 설정 끝에 붙입니다.

```js
import { kuiLint } from "kriedombu-ui/eslint"

const config = [...appConfig, ...kuiLint]

export default config
```

eslint는 앱의 것을 씁니다(패키지의 의존성이 아님).

### 17 rules

| 규칙 | 막는 것 | 대신 쓸 것 |
| --- | --- | --- |
| `no-heroui-import` | HeroUI를 바로 import | kui 컴포넌트 |
| `no-restyle` | kui 컴포넌트에 `className`, `style` | 컴포넌트의 속성 |
| `no-raw-colors` | 하드코딩 색 | 테마 역할 색 |
| `no-arbitrary-width` | 임의 너비(그리드 열 `grid-cols-[…]` 포함) | `CardGrid`, `Columns`, `Split`, 템플릿의 사이드 영역 너비 |
| `no-raw-font-size` | 하드코딩 글 크기, `clamp()`, `calc()`, `style.fontSize`, 하드코딩 줄 높이 `leading-*`, 자간 `tracking-*` | `PageHead`, `SectionHead`, `Prose`, `--kui-t`, `--kui-s`, `--kui-b`, `--kui-x`. 더 큰 디스플레이 스케일은 페이지 템플릿 `header.size`의 `display` |
| `no-hand-surface` | 둥근 radius + 테두리나 그림자 + 여백, 둥근 radius + 패널 바탕 + 여백 | `Panel` |
| `no-suppression` | 억제 주석 | `kui-allow` 주석과 이유 |
| `no-runtime-date-format` | 런타임 ICU 날짜·시각 글 | `dateText`, `timeText` |
| `no-page-skeleton` | 템플릿 밖 페이지 레이아웃: `main`, 페이지 제목 `h1`(`SectionHead level={1}` 포함), 셸, 헤더, 사이드 내비게이션, `Container`, `PageHead` | 템플릿 |
| `no-hand-grid` | 직접 만든 그리드 `grid-cols-N` | `CardGrid`, `Columns` |
| `no-hand-sticky` | 직접 만든 sticky | 사이드 영역 `asideSticky`, 상세 본문 영역 `mainSticky`, 하단 바 `StickyBar` |
| `no-hand-link` | `a`, `next/link`, `AppLink`에 `text-link`, `underline` | `TextLink` |
| `no-hand-date` | 직접 계산한 날짜 글: `getMonth() + 1`, 「`${m}월 ${d}일`」, 하이픈을 점으로 바꿈, 패키지 날짜 글 자르기, ISO 글 조각 이어 붙임 | `dateText`, `dateTimeText`. 차트 축 「10.12」는 `style: "short"` |
| `no-stat-panel` | 내용 없는 `Panel`의 「이름 — 값」 제목 | `StatTiles` |
| `no-hand-meter` | 낮은 둥근 바(`overflow-hidden` + `rounded-full`) 안 자식의 `style` 너비 % | `Meter`, `ProgressBar` |
| `no-hand-overlap` | `absolute` + 음수 위치(`-top-N`, `-translate-y-N`)로 `Photo`를 래퍼 | 패널 안 `Row` 영역 |
| `no-implicit-get` | `method` 없는 네이티브 `form`(기본 GET이라 값이 주소에 포함됨), 비밀번호 필드가 든 `method="get"` 폼 | `action`이 있으면 `method="post"`, 브라우저에서만 보내면 `FormFrame` |

- 직접 만든 패턴 규칙(서피스, 그리드, sticky, 진행 바, 오버랩)은 네이티브 요소뿐 아니라 앱 컴포넌트와 바깥 패키지 요소에 전달한 class(`className`, `itemClassName` 같은 `*ClassName`)도 봅니다.
- 같은 파일의 상수(`const`, 템플릿 글, `cn()`, `clsx()` 인자)를 풀어서 봅니다.
- 메시지마다 대신 쓸 컴포넌트가 나옵니다.

### Bypassing a rule

`eslint-disable` 주석은 효과가 없습니다(`noInlineConfig`).
꼭 억제할 위치는 같은 줄이나 윗줄에 이렇게 적습니다.

```
kui-allow 규칙: 이유
```

이유가 없으면 억제하지 않습니다. `kriedombu-ui check`가 억제한 수를 억제 목록으로 셉니다.

## Composition check

```bash
npx kriedombu-ui check
```

앱 폴더(기본 `app`, `src`, `components`, `lib`, `hooks`)에서 아래를 찾습니다. 걸리면 종료 코드 1입니다.

- **컴포넌트 오버라이드:** 컴포넌트에 전달한 `className`, `style`, HeroUI 클래스, `data-slot` 선택자
- **`<html>`에만 묶인 테마 블록:** 색 역할을 `:root[data-theme="dark"]`, `html.dark`처럼 루트에만 적은 CSS 규칙. [테마](./theming.md)의 `root`로 만들면 됩니다.
- **억제 목록:** `kui-allow`로 억제한 수. `--max-allow n`이면 n건을 넘을 때 1입니다.
- **Pretendard 버전:** 요구 1.3.9

## Render check

띄운 앱의 주소마다 그려진 페이지를 검사합니다. 앱의 Playwright로 엽니다.

```bash
npx kriedombu-ui render http://localhost:3000/ http://localhost:3000/orders
npx kriedombu-ui render http://localhost:3000/orders --setup scripts/render-login.mjs
```

### What it checks

| 검사 | 통과 조건 |
| --- | --- |
| 서피스 안 서피스 | 0 |
| 주요 액션(primary) | 한 영역에 2개까지(열린 다이얼로그는 따로) |
| 서피스 radius | 값 한 가지 |
| 상품 사진 비율 | 한 화면의 세로 상품 카드가 한 가지 |
| 크기 0인 그림 템플릿 | 없음(`Photo`의 너비이나 높이가 1px 아래) |
| 크기 0인 칸 | 없음(`Panel` 등 크기 컨테인먼트 컨테이너의 내용 너비가 1px 아래 — [패널을 내용 너비 래퍼 안에 두지 않습니다](./composition.md#dont-wrap-panels-in-content-width-containers)) |
| 잘린 글 | 없음(잘라 내는 상자에 걸쳐 일부만 보이는 줄) |
| 글꼴 | Pretendard를 로드했고 body의 첫 글꼴 |

- 잘린 글에서 스크롤 영역, 말줄임, 줄 제한 안의 접힘은 뺍니다.
- transform은 자르는 상자의 좌표계에서 측정합니다. 기운 표지 안 글은 잘림이 아닙니다.

### Pages behind login

`--setup`에 setup 모듈을 줍니다. 앱 폴더 기준 경로이고, 형식은 `export default async (page, { baseURL }) => …`입니다.
검사 전에 한 번 호출하고, 같은 브라우저 컨텍스트이라 로그인 쿠키가 이어집니다. 준비가 없거나 실패하면 「재지 못함」으로 1입니다.

### Inside Playwright tests

`kriedombu-ui/testing`의 `checkRender`는 같은 검사를 앱의 Playwright 테스트 안에서 호출합니다. `Page`나 `Frame`을 그대로 전달합니다.

```tsx
import { checkRender } from "kriedombu-ui/testing"

async function expectClean(page: Parameters<typeof checkRender>[0]) {
  const { violations } = await checkRender(page, { maxPrimary: 2 })
  if (violations.length) throw new Error(violations.join("\n"))
}
```

| 옵션 | 뜻 |
| --- | --- |
| `maxPrimary` | 한 영역의 주요 액션 상한(기본 2) |
| `allowNested` | 허락한 겹침(「바깥 › 안쪽」)만 억제 |
| `font: false` | 글꼴 검사를 끔 |

`violations`가 비면 통과입니다. 항목마다 고칠 것과 대신 쓸 것이 있습니다.
