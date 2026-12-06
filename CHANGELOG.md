# kriedombu-ui

## 0.4.1

### Patch Changes

- 36507b3: Claude Code 훅(`hook lint` · `hook stop`)이 맥 한글 폴더 아래 앱에서도 돕니다(결정 158).

  - 프로젝트 폴더(`CLAUDE_PROJECT_DIR` · 입력 cwd)와 고친 파일 경로를 디스크 표기로 바꿔 씁니다. 맥은 한글 이름을 NFD(자모 분해)로 두는데 Claude Code는 NFC로 넘겨, `hook stop`의 next build가 React를 두 벌 실어 「reading 'useContext'」로 깨지고 `hook lint`는 표기가 섞이면 조용히 건너뛰었습니다.
  - `check` 인자 · 한 벌 검사(`copies`)의 앱 폴더도 같은 길입니다.
  - next build가 실패하면 전체 출력을 파일(임시 폴더 `kriedombu-ui/next-build-<폴더 해시>.log`)로 남기고 그 경로를 실패 줄에 적습니다.

  API는 바뀌지 않았습니다. Stop 명령에서 `CLAUDE_PROJECT_DIR`을 `process.cwd()`로 바꿔 넘기던 앱 우회는 걷을 수 있습니다(README 15절 설정 그대로).

- 90fbaa9: `hook stop`이 띄우는 빌드에 환경을 넘길 수 있습니다 — package.json `"kriedombu-ui".render.env`(결정 159 · D10 F6).

  - `next dev`가 떠 있지 않으면 훅은 `next build` → `next start`로 이 앱을 띄웁니다. `render.env`(이름 → 글)를 그 둘에 함께 넘깁니다. 예: `{ "NEXT_PUBLIC_REVIEW": "1" }`.
  - 검토 · 시험 빌드에서만 로그인을 여는 앱은 이 자리에 그 환경을 적으면, 준비 모듈(`render.setup`)이 로그인한 뒤 화면을 잽니다. 전에는 일반 빌드라 로그인하지 못해 끝낼 때마다 「재지 못함」으로 막았습니다.
  - 값이 글이 아니거나 이름이 환경 변수 꼴이 아니면 막습니다. 떠 있는 `next dev`는 그 서버 그대로 씁니다.

  API는 더하기만 했습니다.

## 0.4.0

### Minor Changes

- 7023aae: 상위 이동은 맥락마다 하나 · 제목은 늘 내용 시작선(결정 147). 페이지 틀 `header.parentLink`(`PageHead parentLink` — `{ href, label }`)가 제목 위 자기 줄에 상위 화면 링크를 그림(웹 셸 · 폭과 상관없이 같은 꼴 · 인쇄 빠짐). 어드민 셸(상단바 현재 위치)은 넘기지 않고 `SetCrumb parentHref`로 바로 위 칸 주소(온 목록의 조건)를 바꿈. 옛 `header.back` · `PageHead back`은 같은 자리에 그리고 v0.5에서 걷음. 렌더 검사(`kriedombu-ui/testing`) ⑥ 「상위 이동 둘」 — 보이는 현재 위치와 머리 상위 링크가 함께 있으면 위반. `DocumentPage` 앱 바 뒤로는 그대로.
- bb9c5db: 렌더 검사가 로그인 뒤 화면을 잽니다(D10 F4).

  - `kriedombu-ui render <주소…> --setup <모듈>` — 재기 전에 준비 모듈(앱 폴더 기준 경로)의 `export default async (page, { baseURL }) => …`를 한 번 부릅니다. 같은 브라우저 문맥이라 로그인 쿠키 · 저장소가 이어집니다.
  - `hook stop`은 package.json `"kriedombu-ui".render.setup`을 같은 길로 넘깁니다.
  - 준비 모듈이 없거나 실패하면 재지 못함으로 다룹니다(통과로 두지 않음).

  render paths에서 로그인 뒤 화면을 빼 두었던 앱은 준비 모듈을 적고 paths에 되돌릴 수 있습니다.

- bf75b2f: `StatusTabs wrap={false}` — 한 줄 꼴을 더했습니다(D10 F3).

  - 줄을 바꾸지 않고, 넘치면 칩 줄이 제 안에서 가로로 스크롤합니다. 높이가 정해진 막대(검토 막대 · 좁은 머리 줄)에 씁니다.
  - 칩 초점 테두리가 스크롤 칸에 잘리지 않게 둘레를 둡니다(자리는 줄바꿈 꼴과 같음). Tab으로 옮기면 가려진 칩이 보이는 자리로 밀립니다.
  - 기본(`wrap` 생략 · `true`)은 그대로 줄바꿈입니다.

  API는 더하기만 했습니다. 막대에서 줄지 않게 감쌌던 앱 요소(`shrink-0`)는 `wrap={false}`로 바꿀 수 있습니다.

### Patch Changes

- d9ae523: 뒤로 단추를 당기지 않습니다(결정 146 · 규칙 4.7).

  - `PageHead` 뒤로 · `DocumentPage` 위 줄 뒤로 — 화살표 잉크를 끝선에 맞추던 시작 쪽 음수 마진을 걷었습니다. 단추 상자가 줄 시작 끝선에서 시작합니다(다른 컨트롤과 같음).
  - 까닭: 판 아래 머리(상세 · 등록 화면)에서 화살표만 판 안 글줄보다 튀어나와 보였습니다. 아래가 판인지 보고 가르려면 `:has()`가 필요해(금지 — 시스템 검사 5) 모두 걷었습니다.

  API는 바뀌지 않았습니다. 잎이 덮을 것은 없습니다.

- `DocumentPage` 앱 바 뒤로를 폭과 상관없이 왼쪽 화살표 아이콘 단추 하나로 바꿨습니다(결정 156 · 판정 T9).

  - 「‹ 목록」 글 링크가 제목과 한 줄 자리를 다퉈 따로 놓인 이동 항목처럼 보였습니다. 이제 `BackButton iconOnly`(화살표 20 · 단추는 밀도 높이 32/40/48 · 제목과 사이 12/16)이고, 이름과 풍선은 상위 화면 이름(`bar.back.label`)입니다.
  - 틀 폭 480 이상에서 「화살표 + 글」로 바꾸던 두 벌과 틀 폭 질의를 걷었습니다.
  - `BackButton iconOnly`의 아이콘이 꺾쇠에서 왼쪽 화살표(`ArrowLeft` 20)로 바뀌었습니다. 글 붙은 뒤로(`PageHead parentLink`)는 꺾쇠 그대로입니다.

  API는 바뀌지 않았습니다. 시험에서 뒤로를 글로 찾던 잎은 이름(역할 link · 상위 화면 이름)으로 찾습니다.

- ae33dc5: 조립 린트 `no-hand-surface`가 테마 그림자와 ring 테두리로 만든 손 카드를 잡습니다(D10 F1).

  - `shadow-surface` · `shadow-field` · `shadow-overlay`(HeroUI 테마 그림자)와 앱이 `@theme`에 더한 그림자 이름을 그림자로 셉니다. 색 역할과 이름이 겹쳐도(`surface`) 그림자입니다(Tailwind 4가 테마 그림자를 먼저 고름). 그림자 색(`shadow-separator` · `shadow-red-500/20` · `shadow-[#000]`)과 `shadow-none`은 세지 않습니다.
  - `ring` · `ring-1` · `inset-ring`을 테두리 폭으로 셉니다. 폭 0(`ring-0` · `border-0`)은 세지 않습니다.
  - 조립 측정기 · `bin check`도 같은 판정을 씁니다. `kui-names.json`에 `shadows`를 더했습니다.

  앱에서 새로 잡히는 손 카드는 `Panel` 등 표면 부품으로 바꿉니다.

- a6e744a: 렌더 검사(`kriedombu-ui/testing` `checkRender` · `bin render` · `hook stop`)가 스크롤 칸이 잘라 낸 주 단추를 세지 않습니다(D10 F5).

  - 한 장씩 보이는 `Rail itemSize="full"` 배너처럼 칸을 모두 DOM에 두는 부품에서, 화면에 보이는 장의 주 단추만 셉니다. 엿보이는 장(일부라도 보임)은 셉니다.
  - 문서를 아래로 내려야 보이는 단추는 그대로 셉니다.

  앱의 알려진 위반 목록에 Rail 배너 때문에 넣은 줄은 걷을 수 있습니다.

- 뒤로 가기 뒤에 이동 막대가 15초 남던 결함을 고쳤습니다(결정 154).

  - 그리는 중에도 바꾸고 그리기 밖(사건 · 효과)에서도 바꾸는 부품 상태 14곳을 `useReducer` 위의 같은 꼴로 옮겼습니다: `NavProgress` · `UndoList` · `useInstantSearch` · `ComboBox` · `FilterChips` · `FilterDrawer` · `AddressFields` · `AmountInput` · 날짜 · 시각 구획 칸 · `FormDialog` · `PhotoManager`.
  - 까닭: React의 `useState`는 그리기가 중간에 버려지면 그 그리기가 남긴 값과 견줘 바깥 갱신을 「같은 값」으로 보고 삼킬 수 있습니다(React #14852 · #22445). 주소가 바뀐 바로 뒤에 뒤로 가면 막대가 지워지지 않았습니다(리눅스 firefox · webkit).

  API는 바뀌지 않았습니다. 잎이 덮을 것은 없습니다.

- `StatusTabs` 지금 것을 옅은 강조색으로 바꾸고 칩을 얇게 했습니다(결정 155 · 판정 38).

  - 지금 것: 바탕 `accent-soft` · 테두리 `accent` · 굵기 600(회색 중립을 바꿈). 고른 채 올리면 `accent-soft-hover`.
  - 칩 높이 32 → 24(37 `FilterChips`와 같음 · 밀도와 상관없음 · WCAG 2.5.8 24 이상). 통계 도구 줄의 단위 칩도 24입니다.
  - 강제 색 모드는 그대로(Highlight 2px)입니다.

  API는 바뀌지 않았습니다. 그림 비교 기준을 둔 잎은 다시 찍습니다.

## 0.3.0

### Minor Changes

- ae6ca8c: 뒤로의 자리 · 꼴을 맞춥니다(규칙 4.7 「뒤로 자리」).

  - `BackButton iconOnly` — 글을 숨기고 화살표만 그립니다. 이름(`label`)은 화면 읽기 이름과 풍선으로 남습니다(규칙 3). 앱 바 꼴 위 줄이 좁을 때 씁니다.
  - `DocumentPage` 위 줄 — 뒤로를 작은 글 링크에서 `BackButton`으로 바꿨습니다. 같은 줄 맨 앞 · 틀 폭 480 이상은 화살표 + 글, 좁으면 화살표만입니다. 화살표는 위 줄 시작 끝선에 맞습니다.
  - `PageHead` 뒤로 — 화살표를 본문 시작 끝선에 맞췄습니다(단추 안쪽 여백만큼 시작 쪽 음수 마진 · 누르는 면적 그대로).

  API는 더하기만 했습니다.

- 5ac6694: 조립 비교(D10 ⑥) 전에 찾은 패키지 결함 넷을 고칩니다.

  - 문서 코드 토막: README · 한 페이지 설명의 예시가 앱 린트(eslint-config-next + `kuiLint`)를 그대로 통과합니다 — `postcss.config.mjs`(2절) · `eslint.config.mjs`(12절)는 이름을 붙여 내보내고(익명이면 `import/no-anonymous-default-export` 경고), 7절 예시는 틀 밖 뼈대(SideNavRoot · SideNav) 대신 `NavDrawer` · `NavDrawerRow`를 보입니다. 매니페스트 토막도 next 규칙까지 거칩니다.
  - `NextNavLocation`: 질의(`useSearchParams`)를 제 Suspense 경계 안에서 읽습니다 — 황금 페이지 셸을 정적으로 미리 그리는 새 앱 레이아웃에 옮겨도 `next build`가 통과합니다(앱이 경계를 두지 않음). 질의 붙은 메뉴의 지금 표시는 붙은 뒤에 켜집니다. `BackForwardRefresh`도 제 경계를 둡니다. `useListQuery`는 훅이라 JSDoc에 경계를 적었습니다.
  - `BackForwardRefresh` · `ScrollTop`: popstate를 듣는 순서와 상관없이 뒤로 · 앞으로를 알아챕니다. 부품이 경계 안에서 늦게 붙어 Next 라우터가 먼저 들으면 React가 그 사건 안에서 새 주소를 그려, 전에는 캐시에 없던 앞으로에도 refresh를 한 번 더 불렀고(서버 받기 두 번) `ScrollTop`은 표시가 남아 다음 링크 이동이 맨 위로 가지 않았습니다.
  - `kui/no-runtime-date-format`: 런타임 ICU 날짜 · 시각 길을 닫은 목록으로 봅니다 — `Intl.DateTimeFormat` · `RelativeTimeFormat` · `DurationFormat` · `DisplayNames`(dateTimeField) · `toLocaleDateString` · `toLocaleTimeString` · Date · Temporal의 `toLocaleString`(날짜임이 보일 때만 — 숫자는 그대로) · `DateFormatter` · `useDateFormatter` · 글 없는 `DateSegment`. 앱 린트가 전에 놓치던 꼴을 새로 잡습니다(ESLint 판 규칙처럼 오류가 늘 수 있는 고침은 minor).
  - 표면 겹침 허용 짝은 목록 하나(`NESTING_ALLOWED_PAIRS` — 지금 0)를 렌더 검사(`checkRender`) · 매니페스트 `allowedIn`이 함께 읽습니다. 판 안 빈 화면은 `EmptyState variant="line"`입니다.

  API는 더하거나 고치기만 했습니다.

- a4ee7fd: 조립 검사를 쓰는 앱으로 내보냅니다(D10 ② · 결정 121).

  - `kriedombu-ui/eslint` — flat config `kuiLint`(앱 `eslint.config.mjs` 끝에 `...kuiLint`)와 플러그인 `kuiPlugin`. 규칙 여덟: `no-heroui-import`(HeroUI를 바로 부르지 않음 — 메시지에 대신 쓸 kui 이름) · `no-restyle`(kui 컴포넌트에 className · style) · `no-raw-colors`(테마 역할 밖 색) · `no-arbitrary-width`(임의 폭) · `no-raw-font-size`(날 글 크기 — PageHead · SectionHead · Prose · `--kui-t/s/b/x`) · `no-hand-surface`(손으로 만든 카드 · 칩) · `no-suppression`(억제 주석) · `no-runtime-date-format`(런타임 ICU 날짜 · 시각 글 — dateText · timeText). eslint-disable는 효과가 없고(noInlineConfig), 꼭 넘길 자리는 「kui-allow 규칙: 이유」 하나로 적습니다.
  - `kriedombu-ui/testing` — `checkRender(page, options)`: 그려진 페이지에서 표면 안 표면 0 · 주 동작(primary) 한 자리에 2개까지(열린 대화 창은 따로) · 표면 모서리 값 한 가지 · Pretendard를 불러왔고 body 첫 글꼴인가. Playwright의 Page · Frame을 그대로 받습니다.
  - `kriedombu-ui/claude-settings.json` — Claude Code 훅 샘플(편집 뒤 린트 · 끝낼 때 검사).
  - bin 명령 셋: `kriedombu-ui check [폴더…]`(컴포넌트 덮기 · 탈출 장부 · Pretendard 버전) · `kriedombu-ui render <주소…>` · `kriedombu-ui hook lint | stop`.
  - 피어 의존성에 `pretendard` 1.3.9를 더했습니다 — 앱이 글꼴 파일을 `next/font/local`로 싣습니다(README 5). 이미 적은 앱은 그대로입니다.

  API는 더하기만 했습니다.

- 01e7d44: 89 Photo에 바깥 배치 둘을 열고, 50 ProductCard 배지와 80 NavDrawer 지금 줄의 자리 · 꼴을 고칩니다(D10 ① · 패키지 빈틈 셋).

  - `Photo ratio="fill"` — 비율 없이 부모 칸(폭 · 높이)을 채웁니다. 부모에 높이가 있어야 합니다(격자 칸 · 늘인 flex 칸 · `inset-block: 0` 등 — 높이가 0이면 개발 중 경고). 앱이 비율 틀을 감싸 잘라 쓰지 않아도 됩니다.
  - `Photo radius="none"` — 칸 끝까지 닿는 그림의 모서리를 뺍니다(기본 `photo`는 지금 모양 그대로). 색 · 안쪽 여백 · 자리표시 모양은 열지 않습니다.
  - `ProductCard` — 배지를 사진 위에 겹치는 것은 세로 꼴 `photo`일 때만입니다. `media`와 가로 꼴(`orientation="horizontal"`)은 그림 밖 값 구역의 값 다음 줄에 가로로 놓습니다(그림 위 표지 제목을 가리지 않게). 배지는 지금처럼 링크 밖 · 링크의 설명이고 누름을 받지 않습니다.
  - `NavDrawer` — 지금 줄(`aria-current="page"`)을 81 `SideNav`의 지금 위치와 같은 꼴로 그립니다: 바탕 `nav-active` · 글 · 아이콘 `accent-soft-foreground` · 시작 쪽 2px `accent` 띠 · 굵은 글(앞 꼴 「옅은 칸 + 안쪽 1px 선」은 검색 칸 · 입력 칸과 같아 보였습니다).

  API는 더하기만 했습니다. 세로 `photo` 카드의 배지 · `Photo` 기본 모양은 그대로입니다.

- 6c915b9: 배치 컴포넌트를 「간격은 부모가 쥔다」로 마감합니다(D10 ③).

  - 간격 열거형 하나 `LayoutGap` — `none` 0 · `tight` 8 · `item` --kui-k · `card` --kui-card-p · `section` --kui-sec. `Stack gap`(none · tight를 더함) · `Row gap`(none · card · section을 더함) · `Columns gap`(새 prop — 없으면 kind의 값)이 같은 값을 받습니다. `StackGap`은 `LayoutGap`과 같은 타입으로 남습니다.
  - 접힘 문턱 `CollapseBelow`(480 · 560 · 640 · 760 · 800 — 화면이 아니라 부모 너비) — `Row collapseBelow`(새 prop — 좁으면 세로로 쌓고 꽉 채움 · 없으면 접지 않음) · `Columns collapseBelow`(새 prop — 없으면 kind의 640 · 560 · 760 그대로).
  - 표면 안에 놓인 판(Panel 계열) · 알림 · 빈 화면 · 오류 덩어리는 스스로 평평해집니다(테두리 · 그림자 없음 · 바탕과 여백은 그대로). 새 캐스케이드 레이어 `kriedombu.context`를 `layers.css`에 더했습니다(앱은 그대로 `kriedombu-ui/layers.css`를 맨 앞에 부르면 됩니다).
  - 컴포넌트는 바깥 여백을 내지 않습니다 — `AlertActions` · `AlertList`의 위 사이 8은 이제 `Alert`(부모)가 줍니다. `Alert` 밖에 따로 둔 경우는 위 여백이 없어집니다(배치 컴포넌트 gap으로 주세요).

  API는 더하기만 했습니다.

- f95a229: 에이전트 지식을 계약에서 만들어 패키지에 싣습니다(D10 ⑤).

  - `dist/manifest/` — 컴포넌트마다 매니페스트 `components/<이름>.json`(언제 쓰는지 · 속성 · 컴파일한 코드 토막 셋 · `layer` · `allowedIn` · `mustNotContain` · `replaces`)과 목차 `index.json`(무리 · 층 · 황금 페이지). 꼴은 Storybook 컴포넌트 매니페스트 + react-docgen 속성 꼴 + 조립 필드입니다. 계약 · 조립 필드(린트 · 렌더 검사와 같은 자료)에서 만들며 손으로 고치지 않습니다.
  - `dist/golden/<slug>.tsx` — 템플릿 10마다 황금 페이지(셸 틀은 앱 레이아웃 꼴 · 페이지 틀은 화면 한 장). 패키지 이름으로만 부르므로 앱에 그대로 옮겨 쓸 수 있습니다.
  - `dist/manifest/AGENTS.md` — 앱 루트 AGENTS.md 샘플(읽을 경로와 끝내기 전 검사 명령만). README 16절이 가리킵니다.
  - `Tooltip`: 초점으로 미뤄 둔 열기를 닫힘(초점 떠남 · Esc · 누름)이 지웁니다 — Esc로 닫은 뒤 풍선이 다시 뜨던 결함을 고쳤습니다. 뜨기 전에 누른 Esc도 열기를 지웁니다. 모양 · API는 그대로입니다.

  API는 더하기만 했습니다.

- 2538719: 페이지 틀(템플릿 층)을 더합니다(D10 ④ — 원칙 1 「배치 셋」).

  - 셸 틀 셋 `SiteFrame`(헤더 → 본문 → 푸터) · `AdminFrame`(사이드 내비게이션 → 상단바 → 본문) · `PlainFrame`(본문만). 앱 레이아웃에 하나를 둡니다. `main id="main"`은 틀이 그립니다.
  - 페이지 틀 일곱 `ListPage`(+ `ListPageFilterToggle`) · `DetailPage` · `FormPage` · `OverviewPage` · `ListDetailPage` · `DocumentPage` · `FocusPage`. 영역 이름은 틀이 닫았고 폭은 열거형만(`PageWidth` page · wide · full · 옆칸 256 · 320 · half · 폼 `layout` two · one), 행동 자리(`primaryAction` · `secondaryActions`)는 자료만 받습니다(`LinkAction` · `PressAction` · `SubmitAction` · 보조 자리의 `PrintAction`) — 틀이 kui 버튼을 그립니다. 영역 순서가 곧 랜드마크 · Tab 순서입니다. 불러오는 중은 `loading`, 머리 아래 알림은 `notice`.
  - 폭 토큰 넷 `--kui-focus-max` 400 · `--kui-phone-max` 480 · `--kui-column-max` 560 · `--kui-panel-w` 400(tokens.json에도).
  - 조립 린트 `no-page-skeleton`(`kriedombu-ui/eslint` 규칙 아홉째) — 틀 밖에서 `main` · `Shell` · `StickyHeader` · `SideNav.Root`(`SideNavRoot`) · `Container` · `PageHead`를 그리면 쓸 틀 이름과 템플릿 선택 안내를 메시지로 알립니다. 앱이 이 부품으로 페이지 뼈대를 직접 그렸다면 린트가 빨강이 됩니다 — 틀로 옮기거나 그 자리에 「kui-allow no-page-skeleton: 이유」를 적습니다.
  - 템플릿 선택 안내 — README 「템플릿 선택」 표와 데모 앱 `/guide` 5절(황금 페이지 링크).

  부품 API는 더하기만 했습니다. 린트 규칙 하나가 늘어 기존 앱이 빨강이 될 수 있습니다(위 넷째 줄).

- 21ec826: `kriedombu-ui hook stop`이 그린 쪽을 이 앱의 서버에서만 잽니다 — 떠 있는 이 앱의 `next dev`(`.next/dev/lock`)를 쓰고, 없으면 `next build` 뒤 빈 포트에 `next start`를 띄워 재고 끕니다. 빌드가 실패하면 끝내지 못합니다. `render.baseURL`은 더 쓰지 않습니다(그 주소에 떠 있는 서버가 이 앱인지 알 수 없음). 재지 못한 render는 한 번 막고, `stop_hook_active`면 막지 않습니다.

### Patch Changes

- `Tooltip` — 키보드 초점으로 연 툴팁이 연 뒤에 온 스크롤로 닫히면, 초점이 그대로이고 단추가 화면 안이면 스크롤이 지난 뒤 단추 옆에 다시 엽니다(UC-63-06 「닫혀 버리지 않음」). 전에는 초점이 건 스크롤이 두 그림 틀 안에 끝난다고 보고 열어, 느린 기기에서 스크롤이 늦게 오면 닫힌 채 남았습니다. 마우스로 연 툴팁 · 단추를 화면 밖으로 굴린 경우는 전처럼 닫힙니다.
- 8427be9: 뒤로 · 앞으로 가기 뒤에 남던 표시 둘을 고칩니다 — 둘 다 「주소가 바뀐 그림」이 와야 지우던 표시라, 그 그림이 오지 않는 뒤로 가기에서 남았습니다.

  - `NavProgress`: 링크를 누른 뒤 주소가 바뀌고, 그 그림이 그려지기 전에 뒤로 가면(느린 기계 · 웹킷은 둘이 한 번에 그려짐) 이동 막대가 15초 돌았습니다. 뒤로 · 앞으로 가기(popstate)가 오면 누른 이동을 지웁니다
  - `ScrollTop`: 경로가 바뀌지 않는 뒤로 가기(해시 뒤로 등) 뒤에 다음 링크 이동이 맨 위로 가지 않았습니다. 뒤로 · 앞으로 표시는 그 뒤로 가기가 닿은 경로와 그린 경로가 같을 때만 씁니다

  보이는 꼴과 API는 그대로입니다.

- 6c24ebf: 시험한 Next를 16.5.0으로 올립니다 — 피어 `next`(선택 · `kriedombu-ui/next`만 씀)를 `16.4.5` → `16.5.0`으로 바꿨습니다. 12월 15일 보안 패치가 16.5.x 줄에만 들어갑니다.

  부품 · API · 토큰은 바뀌지 않았습니다. `kriedombu-ui/next`(NextRouter · BackForwardRefresh 등)를 쓰는 앱은 Next를 16.5.0으로 함께 올립니다. 설치 줄(README · `/guide`)의 `next@` 판도 같이 바꿨습니다.

- d55623c: 크기를 재는 부품이 크기 감시(ResizeObserver) 알림을 받은 그 자리가 아니라 다음 그림에서 다시 잽니다. 느린 리눅스 웹킷에서 창을 열 때 「ResizeObserver loop completed with undelivered notifications」 오류가 나던 것을 막습니다.

  - 대상: `ButtonGroup`(쌓기) · `SummaryPanel` · `Disclosure`(좁은 폭 접기) · `LinkCard` · `TextLink` · `Truncate`(잘림 풍선) · `SplitPane` · `Rail` · 차트 폭 · 선택 칸 잘림 · `useWidth` · 쪽 변수(`--kui-header-h` · `--kui-float-h` · `--kui-top-h`) · `StickyBar` · 창 본문 스크롤 표시 · 서랍(폭이 넓어지면 닫힘)
  - 크기가 바뀐 뒤 한 그림(약 16ms) 늦게 따라갑니다. 보이는 꼴과 API는 그대로입니다

- 1460ae6: TimeField의 오전/오후 구획 글을 시스템 문구로 그립니다 — 지금까지는 react-aria가 브라우저의 `Intl`로 만든 글을 그대로 그려, 오전/오후를 「AM · PM」으로 내는 브라우저 빌드(리눅스 웹킷 한 기계에서 확인)에서는 서버 HTML(「오후」)과 첫 그림(「PM」)이 갈려 React 붙이기 오류(#418)가 나고 값이 12시간 어긋났습니다.

  - 오전/오후 구획의 글 · 읽는 글(aria-valuetext)과 시 구획의 읽는 글(「오후 2시」 · 「14시」)을 `copy.time`(`am` · `pm` · 새 `hourUnit`)으로 만듭니다
  - 오전/오후 구획에 친 글자(「오」 — 한글 입력기 조합 포함)를 시스템 글과 먼저 맞춥니다 — 브라우저 글과 상관없이 같은 동작입니다

  보이는 꼴과 API는 그대로입니다. 문구를 덮어 쓰는 앱(`CopyProvider`)은 `time.hourUnit`을 함께 줄 수 있습니다.

  린트 규칙 `kui/no-runtime-date-format`이 글 없이 닫힌 `<DateSegment />`도 잡습니다 — react-aria의 런타임 `Intl` 글을 그대로 그리는 꼴입니다.

## 0.2.1

### Patch Changes

- 680409e: 서버와 브라우저의 ICU 판이 달라도 17 DateField · 26 TimeField · DateRange의 첫 그림이 깨지지 않습니다.

  - 구획 사이 글을 런타임 ICU에 맡기지 않습니다 — 날짜는 점 하나(`2026.11.25`), 시각은 `오전 9:05`. CLDR 49(ICU 79 — Homebrew Node 26 등)가 한국어 숫자 날짜를 `2026/11/25`로 바꿔, 서버 HTML과 브라우저(CLDR 48)의 첫 그림이 갈려 React #418이 나던 결함을 고쳤습니다. 겉모양은 그대로입니다.
  - `timeText`도 ICU 없이 같은 글(`오전 9:05`)을 만듭니다.
  - 테스트한 Node를 26.13.1로 올렸습니다(engines `>=26.13.1 <27`). Node 24는 이 판부터 테스트하지 않습니다 — pnpm은 버전이 다르면 경고만 냅니다.

## 0.2.0

### Minor Changes

- 66d9da1: 89 Photo에 비율 넷과 자리표시 둘을, 49 LinkCard · 50 ProductCard에 그림 자리 · 위 글 · 설명 · 가로 variant를 더합니다(D9 · 결정 115).

  - `Photo` · `AspectRatio` · `Gallery`의 `ratio`에 `2:3` · `3:4` · `4:3` · `16:9`를 더합니다(상품 사진은 지금처럼 `1:1` · `4:5`).
  - `Photo placeholder="tone"` — 사진이 없거나 받지 못하면 시드 색 칸을 그립니다. `seed`(같은 시드는 늘 같은 색 — 없으면 `cover.title` → `alt`)로 색 여섯 가운데 하나를 고르고, `cover={{ title, sub }}`로 표지 글을 얹습니다. 색은 테마 역할 `--placeholder-1` … `--placeholder-6` · `--placeholder-n-foreground`(프리셋 테마 · `createTheme`으로 생성한 테마 모두 같은 값 · 라이트 · 다크)입니다.
  - `Photo placeholder="stripes"` — 줄무늬 이미지 자리입니다(`fallbackText`는 가운데). 기본 `placeholder="icon"`은 지금 모양 그대로입니다.
  - `LinkCard`(card) — `media`(그림 자리 · 세로는 카드 위 끝까지) · `eyebrow`(제목 위 짧은 글) · `orientation="horizontal"`(그림 96 왼쪽 · 글 오른쪽).
  - `ProductCard` — `photo` 대신 `media`(아무 그림 — 둘 가운데 하나 · 세로는 1:1 틀을 채움) · `eyebrow` · `description`(두 줄) · `orientation="horizontal"`(그림 열 96 · 글 열 — 위는 링크 글, 아래는 값 · 버튼 · 두 variant 모두 안쪽 여백 둘레).

  기존 값과 기본 모양은 그대로입니다.

- 4a70e52: 91 Rail에 항목 너비 고르기와 앞뒤 화살표를, 58 Drawer에 위에서 여는 자리를 더합니다(D9 · 결정 115).

  - `Rail itemSize="sm | md | lg | full"` — 항목 너비 160(기본 · 지금과 같음) · 200 · 240, `full`은 한 항목이 리스트 너비 전체인 배너(항목 사이 0 · 한 번에 한 항목씩 멈춤 · 점 수 = 항목 수)입니다.
  - `Rail controls="sides"` — 이전 · 다음 버튼을 리스트 양 끝 위에 겹쳐 둡니다(90 Gallery 화살표와 같은 모양). 끝에 닿은 쪽은 감추고, 키보드 포커스가 닿으면 보입니다. Tab 순서는 이전 → 다음 → 리스트입니다.
  - `Drawer placement="top"` — 헤더에서 내려오는 검색 드로어입니다. 너비 100% · 높이는 내용만큼(85dvh까지) · 아래 radius만 둥글게 합니다. 안에 `autoFocus` 입력 칸이 있으면 그 칸이 처음 포커스를 받습니다. `size`는 쓰지 않습니다.

  기존 값과 기본 모양은 그대로입니다.

## 0.1.1

### Patch Changes

- d2a621d: D8 역반영 뒤에 찾은 결함을 고칩니다.

  - 호출하는 쪽이 넘긴 `data-slot`이 컴포넌트 자체 이름보다 앞섭니다 — 66 CommandResult의 다시 시도 버튼이 `command-retry`, 56 ConfirmDialog의 이름 입력 칸이 `confirm-type`으로 남습니다(전에는 `retry-button` · `field`로 덮였습니다). 모든 컴포넌트가 같은 방식입니다.
  - 29 RadioGroup · 28 Checkbox · 34 Switch의 보기 행 전체가 누르는 영역입니다(전에는 글 너비만). 겉모양은 그대로입니다.
  - 80 StickyHeader가 얇아지거나 되돌아와도 scrollY가 그대로입니다(전에는 브라우저 스크롤 고정이 16쯤 당겼습니다). 겉모양은 그대로입니다.
  - `LeaveGuard`의 `navigate`가 선택 props가 됩니다 — NextRouter 안이면 넘기지 않고 루트 레이아웃에 `<LeaveGuard />` 하나를 둡니다. README 5절 · `/guide`에 루트에 한 번 두는 컴포넌트(Toaster · LeaveGuard · NavProgress)를 적었고, 다이얼로그 없이 `useLeaveGuard`를 쓰면 개발 때 콘솔에 알립니다.
  - 103 `BackForwardRefresh`가 뒤로 · 앞으로 이동 뒤 할 일을 하는 동안(0.6초 창 · 호출한 새로고침이 렌더될 때까지) `<html data-kui-back-refresh>`를 켜고 끝나면 지웁니다(화면에는 보이지 않습니다). 메인 스레드가 밀린 때 해시 링크를 누르면 서버에서 다시 받으며 해시가 지워지던 결함도 고쳤습니다(D8 후속 테스트가 찾음).
  - README의 설명 글을 업계 용어로 바꿨습니다(시드 색 · 프리셋 테마 · 루트 레이아웃 · 캐스케이드 레이어 · 피어 의존성 · 버전 올리기 등 — 결정 112). 코드 예 · 이름 · 동작은 그대로입니다.

## 0.1.0

### Minor Changes

- 첫 판. 웹 · 앱이 같이 쓰는 부품 125쪽(138 판정 · 원자 · 분자 · 유기체 · 템플릿 · 페이지) · 토큰(DTCG) · 테마 둘(대런 웹 · 대런 어드민) · 진입점 `kriedombu-ui` · `/next` · `/app` · `/app/next` · `/theme` · 명령 `kriedombu-ui copies` · `theme`. D1-D6(정리 · W2 판정 · 그림 비교 기준 · 문서 · 독립 검토 · 설치 시험)을 마친 판.
