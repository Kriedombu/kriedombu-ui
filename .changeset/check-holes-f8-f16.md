---
"kriedombu-ui": patch
---

조립 린트의 손 꼴 규칙이 앱 컴포넌트에 넘긴 class를 보고, `hook lint`가 잴 폴더 밖 파일에 조립 검사를 돌리지 않습니다(결함 F8 · F16). 쓰는 앱에서 새로 빨강이 날 수 있습니다 — 메시지가 바꿀 부품을 가리킵니다. 정말 예외인 린트 자리는 그 줄 위에 「kui-allow 규칙: 이유」(탈출 장부 `kriedombu-ui check`).

- 손 꼴 규칙(`no-hand-grid` · `no-hand-surface` · `no-hand-sticky` · `no-hand-meter` · `no-hand-overlap`)이 받는 요소 판정 하나를 씁니다 — 날 요소 · 바깥 패키지 요소에 더해 앱 컴포넌트(`import … from "./parts"` · 같은 파일에서 만든 컴포넌트) · HeroUI 요소에 넘긴 class도 봅니다. 앱 컴포넌트는 받은 class를 제 요소에 그대로 넘기므로 `<RowCards className={cards} />`(`const cards = "grid gap-4 md:grid-cols-2"`)도 손 격자입니다 → `CardGrid` · `Columns`. 전에는 날 요소(`no-hand-grid`) · 날 요소와 바깥 패키지(`no-hand-surface` · `no-hand-meter`)만 봐서 놓쳤습니다. kui 컴포넌트에 넘긴 class는 그대로 `no-restyle` 하나만 잡습니다.
- class를 받는 속성은 `className` · `classNames`와 앱 컴포넌트의 `*ClassName`(`itemClassName` 등)입니다.
- 같은 파일 상수 풀기(const · let 선언의 값 · 템플릿 글 조각 · `cn()` · `clsx()` · `twMerge()` 인자 · 조건 양쪽)는 도우미 하나로 모았고, `no-stat-panel`도 같은 도우미로 상수에 담은 제목(`const label = "등급 — 플러스"` → `<Panel title={label} />`)을 잡습니다.
- 조립 측정기(`measure:assembly`)도 같은 받는 요소로 셉니다 — 앱 컴포넌트 · HeroUI에 붙은 표면 조합은 「1 손 표면」으로, 「1′ 덧칠한 표면」은 kui 컴포넌트에 붙은 것만(두 줄의 합은 같음).
- `hook lint`(PostToolUse): 고친 파일이 잴 폴더(`KUI_CHECK_DIRS` · `package.json "kriedombu-ui".check` · 없으면 있는 `app` · `src` · `components` · `lib` · `hooks`) 밖이면 덮기 검사(`check`)를 돌리지 않습니다 — 시험 스크립트가 DOM을 읽는 `[data-slot=…]` 선택자를 「안쪽 부름」으로 보고 막던 것. 앱의 ESLint는 앱 설정 그대로 돕니다. 잴 폴더 풀이는 `hook stop`과 같은 함수 하나입니다.
