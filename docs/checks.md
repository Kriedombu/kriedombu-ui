# Lint and checks

규칙을 어긴 곳을 세 단계에서 잡습니다.

| 도구 | 언제 | 무엇을 보나 |
| --- | --- | --- |
| [조립 린트](#composition-lint) | 코드를 쓸 때 | 소스 코드 — 손으로 만든 표면, 격자, 날 색 등 16규칙 |
| [조립 검사](#composition-check) | 커밋 전, 끝낼 때 | 앱 폴더 — 컴포넌트 덮기, 테마 블록, 탈출 장부 |
| [렌더 검사](#render-check) | 앱을 띄운 뒤 | 그려진 페이지 — 표면 안 표면, 잘린 글, 크기 0인 칸 등 |

에이전트가 고칠 때마다, 끝낼 때마다 이 셋을 자동으로 돌리는 방법은 [AI 에이전트](./ai-agents.md#claude-code-hooks)에 있습니다.

조립 검사와 렌더 검사는 앱 폴더에서 이렇게 돌립니다. 둘째 줄은 띄운 앱의 주소들을, 셋째 줄은 로그인 뒤 화면을 잽니다.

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
| `no-raw-colors` | 날 색 | 테마 역할 색 |
| `no-arbitrary-width` | 임의 폭(격자 열 `grid-cols-[…]` 포함) | `CardGrid`, `Columns`, `Split`, 틀의 옆칸 폭 |
| `no-raw-font-size` | 날 글 크기, `clamp()`, `calc()`, `style.fontSize`, 날 줄 높이 `leading-*`, 자간 `tracking-*` | `PageHead`, `SectionHead`, `Prose`, `--kui-t`, `--kui-s`, `--kui-b`, `--kui-x`. 더 큰 표시 단계는 페이지 틀 `header.size`의 `display` |
| `no-hand-surface` | 둥근 모서리 + 테두리나 그림자 + 여백, 둥근 모서리 + 판 바탕 + 여백 | `Panel` |
| `no-suppression` | 억제 주석 | `kui-allow` 주석과 이유 |
| `no-runtime-date-format` | 런타임 ICU 날짜·시각 글 | `dateText`, `timeText` |
| `no-page-skeleton` | 틀 밖 페이지 뼈대: `main`, 페이지 제목 `h1`(`SectionHead level={1}` 포함), 셸, 헤더, 사이드 내비게이션, `Container`, `PageHead` | 템플릿 |
| `no-hand-grid` | 손 격자 `grid-cols-N` | `CardGrid`, `Columns` |
| `no-hand-sticky` | 손 sticky | 옆칸 `asideSticky`, 상세 본문 칸 `mainSticky`, 아래 막대 `StickyBar` |
| `no-hand-link` | `a`, `next/link`, `AppLink`에 `text-link`, `underline` | `TextLink` |
| `no-hand-date` | 손으로 셈한 날짜 글: `getMonth() + 1`, 「`${m}월 ${d}일`」, 하이픈을 점으로 바꿈, 패키지 날짜 글 자르기, ISO 글 조각 이어 붙임 | `dateText`, `dateTimeText`. 차트 축 「10.12」는 `style: "short"` |
| `no-stat-panel` | 내용 없는 `Panel`의 「이름 — 값」 제목 | `StatTiles` |
| `no-hand-meter` | 낮은 둥근 막대(`overflow-hidden` + `rounded-full`) 안 자식의 `style` 폭 % | `Meter`, `ProgressBar` |
| `no-hand-overlap` | `absolute` + 음수 위치(`-top-N`, `-translate-y-N`)로 `Photo`를 감쌈 | 판 안 `Row` 칸 |
| `no-implicit-get` | `method` 없는 날 `form`(기본 GET이라 값이 주소에 실림), 비밀번호 칸이 든 `method="get"` 폼 | `action`이 있으면 `method="post"`, 브라우저에서만 보내면 `FormFrame` |

- 손 꼴 규칙(표면, 격자, sticky, 진행 막대, 걸침)은 날 요소뿐 아니라 앱 컴포넌트와 바깥 패키지 요소에 넘긴 class(`className`, `itemClassName` 같은 `*ClassName`)도 봅니다.
- 같은 파일의 상수(`const`, 템플릿 글, `cn()`, `clsx()` 인자)를 풀어서 봅니다.
- 메시지마다 대신 쓸 컴포넌트가 나옵니다.

### Bypassing a rule

`eslint-disable` 주석은 효과가 없습니다(`noInlineConfig`).
꼭 넘길 자리는 같은 줄이나 윗줄에 이렇게 적습니다.

```
kui-allow 규칙: 이유
```

이유가 없으면 넘기지 않습니다. `kriedombu-ui check`가 넘긴 수를 탈출 장부로 셉니다.

## Composition check

```bash
npx kriedombu-ui check
```

앱 폴더(기본 `app`, `src`, `components`, `lib`, `hooks`)에서 아래를 찾습니다. 걸리면 종료 코드 1입니다.

- **컴포넌트 덮기:** 컴포넌트에 넘긴 `className`, `style`, HeroUI 클래스, `data-slot` 선택자
- **`<html>`에만 묶인 테마 블록:** 색 역할을 `:root[data-theme="dark"]`, `html.dark`처럼 뿌리에만 적은 CSS 규칙. [테마](./theming.md)의 `root`로 만들면 됩니다.
- **탈출 장부:** `kui-allow`로 넘긴 수. `--max-allow n`이면 n건을 넘을 때 1입니다.
- **Pretendard 버전:** 요구 1.3.9

## Render check

띄운 앱의 주소마다 그려진 페이지를 잽니다. 앱의 Playwright로 엽니다.

```bash
npx kriedombu-ui render http://localhost:3000/ http://localhost:3000/orders
npx kriedombu-ui render http://localhost:3000/orders --setup scripts/render-login.mjs
```

### What it checks

| 검사 | 통과 조건 |
| --- | --- |
| 표면 안 표면 | 0 |
| 주 동작(primary) | 한 자리에 2개까지(열린 대화 창은 따로) |
| 표면 모서리 | 값 한 가지 |
| 상품 사진 비율 | 한 화면의 세로 상품 카드가 한 가지 |
| 크기 0인 그림 틀 | 없음(`Photo`의 폭이나 높이가 1px 아래) |
| 크기 0인 칸 | 없음(`Panel` 등 크기 봉쇄 컨테이너의 내용 폭이 1px 아래 — [판을 내용 폭 감쌈 안에 두지 않습니다](./composition.md#dont-wrap-panels-in-content-width-containers)) |
| 잘린 글 | 없음(잘라 내는 상자에 걸쳐 일부만 보이는 줄) |
| 글꼴 | Pretendard를 불러왔고 body의 첫 글꼴 |

- 잘린 글에서 스크롤 칸, 말줄임, 줄 제한 안의 접힘은 뺍니다.
- transform은 자르는 상자의 좌표계에서 잽니다. 기운 표지 안 글은 잘림이 아닙니다.

### Pages behind login

`--setup`에 준비 모듈을 줍니다. 앱 폴더 기준 경로이고, 꼴은 `export default async (page, { baseURL }) => …`입니다.
재기 전에 한 번 부르고, 같은 브라우저 문맥이라 로그인 쿠키가 이어집니다. 준비가 없거나 실패하면 「재지 못함」으로 1입니다.

### Inside Playwright tests

`kriedombu-ui/testing`의 `checkRender`는 같은 검사를 앱의 Playwright 시험 안에서 부릅니다. `Page`나 `Frame`을 그대로 넘깁니다.

```tsx
import { checkRender } from "kriedombu-ui/testing"

async function expectClean(page: Parameters<typeof checkRender>[0]) {
  const { violations } = await checkRender(page, { maxPrimary: 2 })
  if (violations.length) throw new Error(violations.join("\n"))
}
```

| 옵션 | 뜻 |
| --- | --- |
| `maxPrimary` | 한 자리의 주 동작 상한(기본 2) |
| `allowNested` | 허락한 겹침(「바깥 › 안쪽」)만 넘김 |
| `font: false` | 글꼴 검사를 끔 |

`violations`가 비면 통과입니다. 줄마다 고칠 것과 대신 쓸 것이 있습니다.
