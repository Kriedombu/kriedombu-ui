# API

- [진입점](#entry-points)
- [명령](#commands)
- [추가 export](#additional-exports)

컴포넌트마다의 속성은 데모 앱의 `/parts/<컴포넌트>`와 [컴포넌트 매니페스트](./ai-agents.md#component-manifest)에 있습니다.

## Entry points

| 진입점 | 무엇 |
| --- | --- |
| `kriedombu-ui` | 컴포넌트, 화면 동작, 테마 Context(서버, 클라이언트 모두) |
| `kriedombu-ui/next` | Next에 기대는 것 — `NextRouter`, `RouteAnnouncer`, `ScrollTop`, `NextNavLocation` |
| `kriedombu-ui/app`, `kriedombu-ui/app/next` | 앱 공용 — 목록 쿼리, 저장 폼, 멱등성 키, 뒤로·앞으로 때 새로고침 |
| `kriedombu-ui/theme` | 시드 색 하나로 테마를 만드는 함수, 프리셋 테마 값 |
| `kriedombu-ui/styles.css` | 패키지 CSS |
| `kriedombu-ui/layers.css` | 캐스케이드 레이어 순서 |
| `kriedombu-ui/theme/*.css` | 프리셋 테마 — `darren-web`(웹 — 사용자가 보는 화면), `darren-admin`(어드민 — 관리자가 보는 화면) |
| `kriedombu-ui/tokens.json` | 크기, 간격, radius, 모션, 디스플레이 스케일 토큰(DTCG 2025.10) |
| `kriedombu-ui/eslint` | 컴포지션 린트 — flat config `kuiLint`, 플러그인 `kuiPlugin` |
| `kriedombu-ui/testing` | 렌더 검사 도우미 `checkRender` |
| `kriedombu-ui/claude-settings.json` | Claude Code 훅 샘플 |

디스플레이 스케일 토큰(`--kui-display-7`, `8`, `9`)은 히어로, 배너, 큰 제목에만 씁니다.

## Commands

### `kriedombu-ui theme`

시드 색 하나로 라이트와 다크 테마 CSS를 표준 출력에 씁니다([테마](./theming.md)).

| 옵션 | 뜻 |
| --- | --- |
| `--seed 색` | 시드 색 |
| `--info 색` | 진행, 안내에 쓸 글 색(파랑 대신) |
| `--ink 색` | solid 버튼을 잉크 색으로 바꾸는 색(action 오버라이드의 짧은 이름) |
| `--override 역할=색` | 역할 색 하나를 바꿈. 모드 하나만이면 `역할.light=색`, `역할.dark=색`. 바꾼 값도 대비 검사를 거침 |
| `--allow 역할=이유` | 검사에 걸린 역할을 이유와 함께 억제(결과 CSS에 남음) |
| `--name 이름` | 이름 테마로 씀(`[data-kui-theme="이름"]` 안에서만 — `Scope`의 `theme`) |
| `--root 선택자` | `<html>`에 맞는 루트 선택자 아래에 씀. `:root`나 `html`로 시작하는 겹 하나. `--name`과 함께 쓰지 않음 |
| `--extra 이름=값` | 역할 밖 앱 값을 같은 블록에 넣음. 모드 하나만이면 `이름.dark=값`. 역할 이름과 `kui-`는 안 됨 |

### Other commands

| 명령 | 무엇 |
| --- | --- |
| `kriedombu-ui copies [앱 폴더]` | Context나 저장소를 나눠 갖는 패키지(kriedombu-ui, HeroUI, React 등)가 앱에 하나씩인지 셉니다. 둘 이상이면 1과 이름, 버전, 위치를 냅니다 |
| `kriedombu-ui check [폴더, 파일…]` | [컴포지션 검사](./checks.md#composition-check). `--max-allow n`이면 억제가 n건을 넘을 때 1 |
| `kriedombu-ui render <주소…>` | [렌더 검사](./checks.md#render-check). `--max-primary n`, `--allow "바깥 › 안쪽"`, `--no-font`, `--font 이름`, `--setup 모듈` |
| `kriedombu-ui hook lint`, `hook stop` | [Claude Code 훅](./ai-agents.md#claude-code-hooks)의 몸. 표준 입력의 JSON을 읽고, 걸리면 종료 코드 2와 표준 오류 |

## Additional exports

문서와 컴포넌트 사용법에 나오지 않지만 앱이 써도 되는 이름입니다. [버전 약속](./support.md#versioning)을 똑같이 지킵니다.

### `kriedombu-ui` — Shell and navigation

| 이름 | 무엇 |
| --- | --- |
| `Shell` | 셸을 감싸는 영역. 셸 바가 이 너비로 가로 메뉴와 드로어를 고릅니다 |
| `NavLocation`, `useNavLocation`, `currentHref` | 지금 주소를 셸에 알림(Next는 `NextNavLocation`), 읽기, 링크 가운데 지금 위치 찾기 |
| `useCrumbLast` | `SetCrumb`이 정한 breadcrumb 마지막 항목의 글 |
| `useNavBusy` | 값이 참인 동안 내비게이션 진행 바가 돎 |

### `kriedombu-ui` — Component parts

| 이름 | 무엇 |
| --- | --- |
| `AlertActions`, `AlertList`, `AlertRejects` | `Alert` 안의 버튼 그룹, 목록, 항목마다 이유와 「제거」 |
| `StatusIcon`, `StatusLine` | 상태 아이콘 한 세트(장식), 빈 때도 한 줄을 비워 두는 상태 글 |
| `CellText`, `CellStack`, `CellEnd` | `DataTable` 셀 — 한 줄 말줄임, 두 줄, 값과 오른쪽 끝 작은 링크 |
| `CountBadgeAnchor` | 아이콘 버튼이나 링크에 겹치는 개수 배지(`CountBadge.Anchor`와 같음) |
| `FieldLinks` | 오류 글 안의 링크 그룹 |
| `HiddenValue` | `EditableSection` 비밀번호 섹션의 보기(가린 글 한 줄) |
| `StableLabel` | 나올 수 있는 글을 겹쳐 너비를 가장 긴 글로 — 글이 바뀌어도 너비가 그대로 |

### `kriedombu-ui` — Hooks

| 이름 | 무엇 |
| --- | --- |
| `useCopy` | 지금 UI 문구 한 세트(`CopyProvider`가 바꾼 것 포함) |
| `useLineCard` | `LineCard` 행 안에서 저장 중인지 |
| `useNotify` | 연 스코프의 밀도, radius, 테마를 물려받는 `notify` |
| `useTimeZone` | `NextRouter`에 준 시간대 |
| `useWidth` | 요소 너비(px). 첫 렌더에서는 0 |

### `kriedombu-ui` — Functions and values

| 이름 | 무엇 |
| --- | --- |
| `anyDirty`, `requestLeave`, `leaveTo` | 바뀐 폼이 있나, 떠나기 전에 묻기, 앱 안 이동(`LeaveGuard`와 같은 저장소) |
| `createThemeScript` | `ThemeScript`가 `<head>`에 넣는 글. CSP에 이 글의 해시를 넣을 때 |
| `dateText`, `dateRangeText`, `dateTimeText`, `timeText` | 날짜와 시각 글 — [아래](#date-and-time-text) |
| `clipText`, `firstGrapheme` | 그래핌 n개까지 + 「…」, 첫 그래핌 |
| `fitQuantity`, `parseAmount`, `formatBytes` | 수량을 단위에 맞춤, 금액 글을 수로, 「1.2MB」 |
| `pageWindow` | `Pagination`이 보일 번호 |
| `BANK_OTHER` | `BankField` 「기타(직접 입력)」의 값 |

#### Date and time text

| 호출 | 결과 |
| --- | --- |
| `dateText(v)` | 「2026.11.25」 |
| `dateText(v, { style: "monthDay", weekday: true })` | 「10월 12일(월)」 |
| `dateText(v, { style: "long" })` | 「2026년 10월 12일」 |
| `dateText(v, { style: "short" })` | 「10.12」 — 차트 축, 툴팁, 글 요약 |
| `dateRangeText(a, b)` | 「2026.11.25 - 2026.11.30」 |
| `dateRangeText(a, b, { style: "short", today })` | 「11.16 - 11.22」 |
| `dateTimeText(v)` | 「2026.12.07 오전 9:05」 |
| `timeText(v)` | 「오전 9:05」 |

- 월일 형식과 짧은 형식은 `today`(기준 날)와 다른 해일 때만 연도를 붙입니다. 짧은 형식은 「2025.12.29」로 냅니다.
- 시각이 든 ISO도 받습니다. `Z`, `+09:00`이 붙은 값은 서울 시각으로 바꿉니다.
- 하이픈 형식(「2026-10-12」)과 24시간 형식은 내지 않습니다.
- 런타임 ICU 없이 계산하므로 서버와 브라우저가 같은 글을 냅니다.

### `kriedombu-ui/app`

| 이름 | 무엇 |
| --- | --- |
| `pageOf`, `pageCountOf`, `keepFor` | 주소의 페이지 번호, 전체 페이지 수, 검색 폼이 함께 보낼 조건 |
| `LIST_ALL`, `RESET_ON_CHANGE`, `SEARCH_DEBOUNCE_MS` | 「전체」 값, 조건이 바뀌면 지우는 것(페이지), 입력이 멈춘 뒤 기다리는 시간 |
| `useSearchField` | 검색 필드 선택 상태(주소의 `field`로 시작) |
| `withFrom`, `listBack`, `FROM_PARAM` | 상세로 갈 주소에 목록 쿼리 포함하기, 돌아올 주소, 그 쿼리 이름 |

### `kriedombu-ui/app/next`

| 이름 | 무엇 |
| --- | --- |
| `ListQueryProvider` | 안의 쿼리 변경이 같은 `isPending`을 봄 |

### `kriedombu-ui/theme`

| 이름 | 무엇 |
| --- | --- |
| `measure` | 역할 한 세트의 대비와 면 구분(패널과 페이지 배경의 색 거리)을 측정해 어색한 곳을 모음(`createTheme`가 쓰는 검사) |
| `darrenWeb`, `darrenAdmin` | 프리셋 테마 값(웹 — 사용자가 보는 화면, 어드민 — 관리자가 보는 화면). CSS는 `kriedombu-ui/theme/*.css` |
| `SEEDS` | 테스트와 데모에 쓰는 시드 15종 |
