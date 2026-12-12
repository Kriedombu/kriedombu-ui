// 한 페이지 설명(/guide)의 글 — 액션플랜-디자인시스템 D4 「가이드(사장님 · 개발자 · 디자이너)」 · 맨 위 「누가 무엇을 보면 되나」는 제거(D4-1 사용자 말)
// 값(토큰 수 · 색)은 여기 적지 않는다 — 페이지가 tokens.json(kriedombu-ui/tokens.json)과 그려진 테마에서 읽는다. 여기는 이름 · 설명 · 순서뿐
// 이름(토큰 · 색 역할 · 컴포넌트 slug)과 코드 예의 import는 pnpm check:usage가 계약 · 레지스트리와 대조한다
// Node가 바로 읽게(형 지우기) 형만 적고 다른 파일을 import하지 않는다

export type GuideSection = { id: string; title: string }

/** 섹션 차례 — 위에서부터 ①-⑨ */
export const SECTIONS: readonly GuideSection[] = [
  { id: "what", title: "1. 무엇인가" },
  { id: "tokens", title: "2. 토큰" },
  { id: "theme", title: "3. 테마" },
  { id: "layers", title: "4. 단계별 컴포넌트" },
  { id: "layout", title: "5. 배치 규칙" },
  { id: "use", title: "6. 사용법" },
  { id: "criteria", title: "7. 정한 기준 · 넓히는 법" },
  { id: "new-part", title: "8. 새 컴포넌트를 만드는 위치" },
  { id: "version", title: "9. 버전 올리기" },
]

/** ① 원칙 셋 — CLAUDE.md 원칙을 쉬운 말로 */
export const PRINCIPLES: readonly { title: string; text: string }[] = [
  {
    title: "시스템이 정하고 화면이 따릅니다",
    text: "화면이 고르는 것은 색(테마) · 밀도(density) 하나 · 배치뿐입니다. 컴포넌트의 높이 · 여백 · radius · 글자는 화면에서 오버라이드하지 않습니다.",
  },
  {
    title: "지어내지 않고 레퍼런스에서 가져옵니다",
    text: "값은 Radix Themes, 쓰는 규칙은 Carbon, 동작은 WAI-ARIA APG, 접근성은 WCAG 2.2 AA, 토큰 형식은 DTCG를 따릅니다. 근거가 없을 때만 따로 여쭙니다.",
  },
  {
    title: "컴포넌트의 모양은 사람이 하나씩 판정합니다",
    text: "컴포넌트 목록에서 한 컴포넌트씩 「좋음 / 다시」를 받고, 묶어서 한 번에 넘기지 않습니다.",
  },
]

/** ② 색 역할 — 01-테마 2의 그룹에서 대표만(이름은 계약의 색 역할) */
export const ROLE_GROUPS: readonly {
  title: string
  note: string
  roles: readonly string[]
}[] = [
  {
    title: "배경",
    note: "페이지 · 패널 · 오버레이 · 보조 서피스",
    roles: ["background", "surface", "overlay", "surface-secondary", "panel"],
  },
  {
    title: "글",
    note: "본문 · 보조 · 링크",
    roles: ["foreground", "muted", "field-placeholder", "link"],
  },
  {
    title: "테두리",
    note: "패널 · 구분 · 입력 칸 · 포커스",
    roles: ["border", "separator", "control-line", "field-border", "focus"],
  },
  {
    title: "상태 색",
    note: "hover · selected · pressed",
    roles: ["hover", "row-hover", "sel", "sel-border", "press"],
  },
  {
    title: "강조",
    note: "primary 버튼 · 체크 · 사이드 내비게이션",
    roles: [
      "action",
      "action-foreground",
      "accent",
      "accent-soft",
      "nav-active",
    ],
  },
  {
    title: "시맨틱",
    note: "성공 · 주의 · 위험 · 안내",
    roles: [
      "success",
      "warning",
      "danger",
      "success-soft",
      "warning-soft",
      "danger-soft",
      "info-soft",
      "danger-fill",
    ],
  },
]

/** ② 타이포그래피 스케일 — [크기 토큰, 줄 높이 토큰, 이름] */
export const TYPE_STEPS: readonly {
  size: string
  lh: string
  label: string
}[] = [
  { size: "t", lh: "t-lh", label: "제목" },
  { size: "s", lh: "s-lh", label: "그룹 제목" },
  { size: "b", lh: "b-lh", label: "본문" },
  { size: "x", lh: "x-lh", label: "보조" },
]

/** ② 디스플레이 스케일 — 제목(t)보다 큰 글. 밀도와 상관없는 Radix 단계 고정 값 · 컨테이너 1024 아래에서 한 단계 내림 · 닫힌 패턴 */
export const DISPLAY_NOTE =
  "제목(t)보다 큰 글은 디스플레이 스케일 셋(Radix 7 · 8 · 9)뿐입니다. 밀도와 상관없이 같은 값이고, 컨테이너(Container 안) 너비 1024 아래에서 한 단계 내립니다(뷰포트 비례 크기 없음). 쓰는 곳은 히어로 제목 · 배너 eyebrow · 큰 제목(페이지 템플릿 header.size의 display — PageHead size)뿐이고, 앱은 토큰 · 클래스를 바로 쓰지 않습니다(컴포지션 린트 no-raw-font-size)."
export const DISPLAY_STEPS: readonly { step: string; label: string }[] = [
  { step: "9", label: "히어로 제목(넓은 영역)" },
  { step: "8", label: "히어로 제목(좁은 영역) · 큰 제목(넓은 영역)" },
  { step: "7", label: "큰 제목(좁은 영역)" },
]

/** ② 밀도 셋 — 밀도마다 달라지는 대표 크기 */
export const DENSITY_ROWS: readonly { token: string; label: string }[] = [
  { token: "c-h", label: "버튼 높이" },
  { token: "i-h", label: "입력 칸 높이" },
  { token: "row-h", label: "표 행 높이" },
  { token: "card-p", label: "카드 여백" },
  { token: "k", label: "컴포넌트 사이" },
  { token: "sec", label: "그룹 사이" },
]

export const DENSITY_NAMES: readonly { id: string; label: string }[] = [
  { id: "compact", label: "compact" },
  { id: "regular", label: "regular" },
  { id: "roomy", label: "roomy" },
]

/** ② radius — base(어드민 기본) · up(웹 기본 · 한 단계 둥글게) */
export const RADIUS_ROWS: readonly { token: string; label: string }[] = [
  { token: "c-r", label: "버튼" },
  { token: "i-r", label: "입력 칸" },
  { token: "card-r", label: "카드" },
  { token: "ch-r", label: "칩 · 배지" },
  { token: "dlg-r", label: "다이얼로그" },
]

/** ② 모션 — 토큰 이름과 쓰는 곳(값은 tokens.json) */
export const MOTION_ROWS: readonly { token: string; label: string }[] = [
  { token: "motion-fast-01", label: "버튼 배경 · 툴팁" },
  { token: "motion-fast-02", label: "링크 카드 hover 테두리" },
  { token: "motion-moderate-01", label: "펼침 · 스위치" },
  {
    token: "motion-moderate-02",
    label: "헤더 얇아짐 · 사이드 내비게이션 너비",
  },
  { token: "motion-slow-01", label: "게이지 차오름 · 갤러리 슬라이드" },
  { token: "motion-slow-02", label: "차트 들어옴" },
]
export const EASE_ROWS: readonly { token: string; label: string }[] = [
  { token: "ease-out", label: "기본 easing" },
  { token: "ease-out-quad", label: "펼침 높이" },
  { token: "ease-out-css", label: "헤더 · sticky 바" },
  { token: "ease-enter", label: "차트 들어옴" },
]

/** ④ 단계마다 대표 데모 — 컴포넌트 목록 slug(컴포넌트) · 샘플 화면 레지스트리 slug(화면) */
export const LAYER_SAMPLES: Readonly<Record<string, readonly string[]>> = {
  원자: ["button", "status-badge", "photo"],
  분자: ["field", "segmented-control", "product-card"],
  유기체: ["data-table", "confirm-dialog", "side-nav"],
  템플릿: ["list-page", "detail-page", "frame-1b"],
  페이지: ["screen-1", "screen-2"],
}

/** ⑤ 배치 규칙 */
export const LAYOUT_RULES: readonly { title: string; text: string }[] = [
  {
    title: "간격은 부모가 쥡니다",
    text: "컴포넌트는 바깥 여백(margin)을 내지 않습니다. 형제 사이 간격은 배치 컴포넌트(Stack · Row · Columns)의 gap 열거형(none · tight · item · card · section)으로만 주고, 좁아질 때 한 열로 접는 것은 collapseBelow 임계값(화면이 아니라 부모 너비)으로 정합니다 — 앱의 미디어 쿼리나 감싼 div의 margin을 쓰지 않습니다. 서피스 안에 놓인 패널 · 얼럿은 스스로 평평해집니다(테두리 · 그림자 없음 — 겹친 컴포지션은 렌더 검사가 그래도 경고).",
  },
  {
    title: "필드 너비는 셋",
    text: "입력 칸은 부모 너비의 1/1(full · 기본) · 1/2(half) · 1/4(quarter) 가운데 하나를 고릅니다. 폼 그룹은 4열 그리드라 1/2 둘 · 1/4 넷이 한 행에 서고, 부모가 400보다 좁으면 모두 1/1입니다.",
  },
  {
    title: "폼은 한 줄에 필드 하나를 권장",
    text: "위에서 아래로 한 줄로 읽는 폼이 가장 빨리 채워집니다(Baymard Institute 폼 연구 · Carbon 폼 지침). 우편번호와 주소처럼 함께 읽는 짧은 값만 한 줄에 둡니다.",
  },
  {
    title: "오류 글은 도움말 위치",
    text: "오류는 필드 아래 도움말 위치에 나옵니다. 도움말이 있는 필드는 아래가 밀리지 않고, 없는 필드만 한 줄 밀립니다. 필드 사이는 --kui-k 하나로 맞춥니다.",
  },
  {
    title: "카드 variant 둘",
    text: "flush는 사진이 카드 위 끝까지 닿고 둘레가 없는 variant(B2B 목록), inset은 안쪽 여백 둘레가 있는 variant(쇼핑몰)입니다. 카드 그리드(CardGrid cardVariant)가 고르고 카드와 gap이 함께 정해집니다.",
  },
  {
    title: "카드 그림 비율은 그리드 하나",
    text: "상품 카드의 이미지 영역 비율은 카드 그리드(CardGrid photoRatio)가 하나를 고릅니다 — 1:1(기본) · 4:5 · 2:3 · 3:4 · 4:3 · 16:9. 사진 · 이미지 영역 모두 그 이미지 영역이고 카드 너비를 다 씁니다. 그리드 밖 카드만 ProductCard ratio를 적고, 넣은 그림의 비율이 이미지 영역과 다르면 이미지 영역이 이깁니다(개발 중 경고).",
  },
]

/** ⑤ 템플릿 선택(원칙 1 「배치 셋」) — 셸 템플릿 셋 · 페이지 템플릿 일곱.
 *  example · file: 예제 페이지(템플릿마다 실제 내용을 넣은 전체 페이지 · 패키지에 포함된 파일 dist/examples/<slug>.tsx · 데모 앱 주소 /examples/<slug>) — examples/examples.json과 같다(check:usage ⑫)
 *  samples: 그 템플릿으로 구성한 샘플 화면(샘플 화면 레지스트리 경로)
 *  같은 템플릿 이름 · 예제 페이지 · 파일 · 샘플 화면이 패키지 docs/templates.md 표에 같은 값으로 있다 · 이름은 components/templates의 내보낸 템플릿과 같다(check:usage ⑫) */
export const TEMPLATE_PICK_NOTE =
  '페이지 레이아웃(main · 셸 · 헤더 · 사이드 내비게이션 · Container · PageHead)는 템플릿 밖에서 그리지 않습니다(컴포지션 린트 no-page-skeleton). 셸 템플릿 하나를 앱 레이아웃에 두고, 화면마다 페이지 템플릿 하나를 고릅니다. 영역 이름은 템플릿이 닫았고 너비 · 간격은 열거형만, 액션 슬롯은 데이터(링크 · press · 제출 · 인쇄 · 이름 붙은 메뉴)만 받습니다 — 템플릿이 버튼을 그리고, 넘치는 보조 액션은 「더보기」로 접습니다(넓으면 보조 둘까지 보이고 · 부모 너비 480 아래는 모두). 아이콘은 컴포넌트(`icon: Plus` — 글 앞 · 한 줄에서 섞지 않음)로 전달합니다. 헤더 행을 화면 너비 밴드에 얹으려면 `header.band`, 첫 화면 밴드(글 + 화면 끝까지 닿는 그림)는 `OverviewPage`의 `hero`입니다 — 밴드 바탕 · 여백 · 글 : 그림 비율 · 쌓는 너비는 템플릿이 정하고, 앱은 밴드를 직접 그리지 않습니다. 제목 위 짧은 분류 글은 `hero.eyebrow`(글만 — 제목 밖 위 흐린 작은 글)이고, 설명(`hero.text`)은 헤더 설명보다 한 단계 큰 보조 텍스트로 제목 아래 24에 섭니다. 내릴 때 사이드 영역을 sticky로 만들려면 `DetailPage` · `FormPage`(두 열)의 `asideSticky`입니다 — 사이드 영역이 통째로 sticky가 되고(두 열일 때만 · 헤더 아래 · 사이드 영역이 화면보다 길면 풀림), 사이드 영역 안 패널에 sticky를 걸지 않습니다. 상세 본문 영역(사진 영역)은 `mainSticky`로 따로 켭니다 — 같은 위치 · 같은 기준이고 영역마다 따로 측정해서, 둘 다 켜면 짧은 영역이 sticky가 됩니다. 상품 상세처럼 제목이 사진 옆(사이드 영역 맨 위)이면 `DetailPage`의 `headerAt="aside"`입니다 — 같은 `header`를 사이드 영역 맨 위에 그리고(한 열이면 사진 → 제목 → 구매 영역), 헤더 액션은 받지 않습니다. 셸 밖 한 가지 일(`FocusPage`)은 패널과 패널 안 맨 위 제목 · 설명(`header`)을 템플릿이 그립니다 — 로고 행은 `top`, 실패 얼럿은 패널 밖 위 `notice`이고 패널 안에 네이티브 h1 · `SectionHead level={1}`을 두지 않습니다. 영역 순서가 곧 화면 읽기 · Tab 순서입니다.'
export const TEMPLATE_PICK: readonly {
  name: string
  kind: "셸" | "페이지"
  when: string
  not: string
  example: string
  file: string
  samples: readonly string[]
}[] = [
  {
    name: "SiteFrame",
    kind: "셸",
    when: "손님이 보는 웹 화면의 셸입니다. 위 밴드 → 헤더(로고 · 메뉴 · 검색 · 도구 · 주요 액션 · 계정) → 본문 → 푸터(여러 열 · 로고 행 · 글 줄) 순서이고, 슬롯은 데이터로만 받습니다.",
    not: "어드민 화면(AdminFrame) · 메뉴 없는 한 가지 일(PlainFrame)",
    example: "/examples/list-page",
    file: "dist/examples/site-frame.tsx",
    samples: ["/screens/products", "/screens/checkout"],
  },
  {
    name: "AdminFrame",
    kind: "셸",
    when: "어드민 화면의 셸입니다. 사이드 내비게이션(로고 · 메뉴 · 사용자 메뉴) → 상단 바 → 본문 순서이고, 좁으면 사이드 내비게이션이 드로어가 됩니다. 사용자 메뉴는 데이터로 받고, 접힘 · 지금 위치는 앱이 넘길 수 있습니다.",
    not: "손님이 보는 웹 화면(SiteFrame)",
    example: "/examples/detail-page",
    file: "dist/examples/admin-frame.tsx",
    samples: ["/screens/admin", "/screens/admin/orders"],
  },
  {
    name: "PlainFrame",
    kind: "셸",
    when: "메뉴 없이 본문만 놓는 셸입니다(로그인 · 알림 · 오류 페이지).",
    not: "메뉴로 다른 화면에 가야 하는 화면(SiteFrame · AdminFrame)",
    example: "/examples/focus-page",
    file: "dist/examples/plain-frame.tsx",
    samples: ["/screens/login", "/screens/notice?kind=404"],
  },
  {
    name: "ListPage",
    kind: "페이지",
    when: "같은 종류의 객체 여럿을 찾고 고릅니다(표 · 카드 그리드 + 필터 영역).",
    not: "한 객체를 볼 때(DetailPage) · 목록 옆에서 상세를 함께 볼 때(ListDetailPage)",
    example: "/examples/list-page",
    file: "dist/examples/list-page.tsx",
    samples: ["/screens/products", "/screens/admin/orders"],
  },
  {
    name: "DetailPage",
    kind: "페이지",
    when: "한 객체를 보고 그 객체에 액션합니다(헤더 · 본문 + 사이드 영역 · 액션 바).",
    not: "값을 입력해 저장할 때(FormPage)",
    example: "/examples/detail-page",
    file: "dist/examples/detail-page.tsx",
    samples: ["/screens/products/p0001", "/screens/admin/orders/OR-3006"],
  },
  {
    name: "FormPage",
    kind: "페이지",
    when: "값을 입력해 저장 · 주문합니다(두 열 · 한 열 · 가운데).",
    not: "읽기 위주인 객체(DetailPage) · 셸 밖 한 가지 일(FocusPage)",
    example: "/examples/form-page",
    file: "dist/examples/form-page.tsx",
    samples: ["/screens/checkout", "/screens/admin/products/new"],
  },
  {
    name: "OverviewPage",
    kind: "페이지",
    when: "패널 여럿을 한 페이지에 놓습니다(대시보드 · 설정 · 보고서).",
    not: "한 종류의 목록(ListPage)",
    example: "/examples/overview-page",
    file: "dist/examples/overview-page.tsx",
    samples: [
      "/screens/admin",
      "/screens/admin/settings",
      "/screens/admin/reports",
    ],
  },
  {
    name: "ListDetailPage",
    kind: "페이지",
    when: "목록에서 고른 행의 상세를 옆 영역에서 봅니다(부모 800 아래는 목록만).",
    not: "상세가 길어 페이지를 옮겨야 할 때(DetailPage)",
    example: "/examples/list-detail-page",
    file: "dist/examples/list-detail-page.tsx",
    samples: ["/screens/admin/applications"],
  },
  {
    name: "DocumentPage",
    kind: "페이지",
    when: "문서 한 장을 앞뒤로 넘기며 봅니다(검토 · 미리 보기 — 헤더 행에 뒤로 · 제목 · 앞뒤 이동).",
    not: "액션이 많은 객체(DetailPage)",
    example: "/examples/document-page",
    file: "dist/examples/document-page.tsx",
    samples: ["/screens/admin/review/1"],
  },
  {
    name: "FocusPage",
    kind: "페이지",
    when: "셸 밖에서 한 가지 일만 합니다(로그인 — 가운데 · 둘로 나눔).",
    not: "셸 안의 입력(FormPage)",
    example: "/examples/focus-page",
    file: "dist/examples/focus-page.tsx",
    samples: ["/screens/login"],
  },
]

/** ⑥ 설치 · 사용법 — 코드 예(lang: 보이는 언어 · kind: js는 import를 계약과 대조 · css는 @import 위치를 exports와 대조 · sh · text는 대조 없음).
 *  D6 설치 테스트(빈 Next 앱에 패키지를 설치해 빌드 0)에서 찾은 빈 곳 아홉을 담는다. 같은 코드 예가 패키지 문서(README · docs/)에도 있어야 한다(check:usage) */
export const INSTALL: readonly {
  id: string
  title: string
  kind: "js" | "css" | "sh" | "text"
  /** 코드 블록(121) 왼쪽 위 언어 — 패키지 문서의 같은 코드 예 울타리(세 역따옴표 + 언어)와 같다(check:usage) */
  lang: "bash" | "js" | "yaml" | "css" | "tsx" | "json"
  note?: string
  code: string
}[] = [
  {
    id: "add",
    title:
      "1. 설치 — 패키지와 피어 의존성 9개(next는 Next 앱만) · 코드 예가 import하는 아이콘 · 글꼴 · Tailwind PostCSS",
    kind: "sh",
    lang: "bash",
    note: "피어 의존성은 패키지가 테스트한 버전 그대로 맞춥니다. Node도 테스트한 버전(26 — package.json engines)으로 적었습니다 — 다른 버전은 테스트하지 않았고, pnpm은 버전이 다르면 경고만 냅니다. lucide-react(아이콘) · pretendard(글꼴 파일 — 패키지의 피어)는 아래 코드 예가 앱에서 직접 쓰므로(import · 글꼴 파일 경로) 앱에도 적습니다(pnpm은 앱이 적지 않은 패키지를 앱 코드에서 import하지 못합니다). 패키지는 비공개 GitHub 레포의 버전 태그(빌드된 패키지 파일만 든 커밋)에서 받으므로 그 레포를 읽을 수 있는 GitHub 계정이 필요합니다. 버전마다 바뀐 것은 CHANGELOG.md에 있습니다. 패키지 파일(tarball)로 받을 때는 kriedombu-ui 대신 파일 경로를 적습니다.",
    code: `pnpm add kriedombu-ui@github:Kriedombu/kriedombu-ui#v0.8.0 @heroui/react@3.2.6 @heroui/styles@3.2.6 react@19.2.8 react-dom@19.2.8 react-aria@3.52.1 react-aria-components@1.21.1 tailwindcss@4.3.3 next@16.5.0 lucide-react@1.48.0 pretendard@1.3.9
pnpm add -D @tailwindcss/postcss@4.3.3`,
  },
  {
    id: "postcss",
    title: "2. postcss.config.mjs",
    kind: "text",
    lang: "js",
    code: `const config = { plugins: { "@tailwindcss/postcss": {} } }

export default config`,
  },
  {
    id: "one-copy",
    title:
      "3. react-aria-components 하나만(중복 설치 없음) — pnpm-workspace.yaml",
    kind: "text",
    lang: "yaml",
    note: "새로 설치하면 @heroui/react 3.2.6 → @adobe/react-spectrum 3.47.7 경로로 react-aria-components 1.22.1이 하나 더 설치됩니다(둘이면 토스트 · 포커스 Context가 갈립니다). 아래를 적은 뒤 node_modules를 지우고 다시 설치합니다.",
    code: `overrides:
  "@adobe/react-spectrum": "3.47.5"`,
  },
  {
    id: "css",
    title:
      "4. 앱 CSS — 캐스케이드 레이어 → HeroUI(Tailwind 포함) → 패키지 → 테마 순서",
    kind: "css",
    lang: "css",
    note: "@heroui/styles가 tailwindcss를 import하므로 따로 import하지 않습니다 — 두 번 import하면 결과 CSS에 기본 스타일(preflight)이 한 번 더 들어갑니다(약 4KB · 모양은 같음).",
    code: `@import "kriedombu-ui/layers.css";
@import "@heroui/styles";
@import "kriedombu-ui/styles.css";
@import "kriedombu-ui/theme/darren-web.css";`,
  },
  {
    id: "root",
    title:
      "5. 루트 레이아웃(Next) — html 속성 · ThemeScript · ThemeConfigProvider · NextRouter · Toaster · LeaveGuard 한 번 · 글꼴",
    kind: "js",
    lang: "tsx",
    note: "글꼴 Pretendard(pretendard 1.3.9 — 패키지의 피어)는 앱이 next/font/local로 로드합니다. variable을 --kui-font-body로 주면 패키지 CSS의 body 글꼴이 그 글꼴을 씁니다 · preload는 기본 참(페이지 head에 글꼴 preload 링크) · adjustFontFallback은 기본 Arial(글꼴이 오기 전 대체 글꼴의 크기를 맞춰 글이 밀리지 않게 함). 가변 글꼴 파일 하나가 약 2MB입니다 — 첫 화면 무게가 걸리면 preload: false로 두거나, next/font/local 대신 pretendard의 dynamic-subset CSS(쓰는 글자 범위만 받음 · 미리 받기 · 크기 맞춤 없음)를 import합니다. 렌더 검사(14)는 불러온 글꼴 이름에서 pretendard를 찾습니다 — next/font/local은 상수 이름을 글꼴 이름으로 쓰므로 상수 이름을 pretendard로 둡니다. data-density(compact · regular · roomy) · data-radius(base · up)가 앱의 기본 밀도 · radius입니다. ThemeScript와 ThemeConfigProvider에는 같은 설정을 줍니다 — 모드 버튼(ThemeToggle · ThemeMenu · useTheme)가 같은 storageKey를 쓰고, ThemeSync가 다른 탭 · 기기 설정의 모드를 맞춥니다. Toaster · LeaveGuard는 앱에 하나씩 둡니다 — 없으면 notify의 토스트 · useLeaveGuard의 이탈 확인 다이얼로그가 뜨지 않습니다. LeaveGuard는 NextRouter 안이면 navigate 없이 Next 라우터로 옮깁니다. 내비게이션 진행 바 NavProgress는 지금 주소(currentKey — usePathname · useSearchParams)를 받으므로 클라이언트 컴포넌트에서 한 번 두고, useSearchParams를 읽는 그 컴포넌트만 Suspense 경계로 감쌉니다(정적으로 미리 그리는 경로에서 경계가 없으면 next build가 실패합니다) — 없으면 useNavBusy가 아무것도 보이지 않습니다.",
    code: `import localFont from "next/font/local"
import "./globals.css"
import { LeaveGuard, ThemeConfigProvider, ThemeScript, Toaster } from "kriedombu-ui"
import { NextRouter, RouteAnnouncer } from "kriedombu-ui/next"

const pretendard = localFont({
  src: "../node_modules/pretendard/dist/web/variable/woff2/PretendardVariable.woff2",
  weight: "45 920",
  variable: "--kui-font-body",
})
const THEME = { storageKey: "my-theme", colors: { light: "#ffffff", dark: "#12140f" } }

<html lang="ko" data-theme="light" data-density="compact" data-radius="up" className={\`light \${pretendard.variable}\`} suppressHydrationWarning>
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
</html>`,
  },
  {
    id: "parts",
    title: "6. 컴포넌트 — 라이브러리 kriedombu-ui",
    kind: "js",
    lang: "tsx",
    code: `import { Button, Field, FormFrame } from "kriedombu-ui"

<FormFrame aria-label="거래처" onSubmit={save} actions={<Button type="submit">저장</Button>}>
  <Field label="상호" name="company" isRequired />
</FormFrame>`,
  },
  {
    id: "client-only",
    title: "7. 컴파운드 컴포넌트는 이름으로 — 서버 컴포넌트에서도",
    kind: "js",
    lang: "tsx",
    note: 'SideNav.Root · SideNav.Trigger · SideNav.RailToggle · NavDrawer.Row처럼 점 표기는 서버 컴포넌트에서 undefined가 됩니다("use client" 파일에서 함수에 붙인 하위 값). 같은 컴포넌트를 이름으로 내보냅니다 — SideNavRoot · SideNavTrigger · SideNavRailToggle · NavDrawerRow는 서버에서도 이름으로 import하면 됩니다. 사이드 내비게이션(SideNavRoot · SideNav)은 앱이 짜지 않고 셸 템플릿 AdminFrame의 nav로 전달합니다 — 항목마다 icon은 필수입니다.',
    code: `import { NavDrawer, NavDrawerRow } from "kriedombu-ui"

<NavDrawer items={menu} current={pathname} title="자재몰">
  <NavDrawerRow href="/cart">장바구니</NavDrawerRow>
</NavDrawer>`,
  },
  {
    id: "app",
    title: "8. 앱 공용 — kriedombu-ui/app · kriedombu-ui/app/next",
    kind: "js",
    lang: "tsx",
    code: `import { useSave } from "kriedombu-ui/app"
import { useListQuery } from "kriedombu-ui/app/next"`,
  },
  {
    id: "theme",
    title: "9. 내 테마 — 시드 색 하나로 라이트 · 다크 한 세트",
    kind: "sh",
    lang: "bash",
    note: "페이지마다 프리셋 테마를 고르는 앱은 --root에 <html>에 맞는 루트 선택자를 줍니다 — 라이트 · 다크 값이 루트와 그 아래 스코프 두 형식으로 나와 Scope mode가 그 테마의 값을 받습니다. 역할 밖 앱 값은 --extra 이름=값. 테마 블록을 <html>에만 묶어 직접 쓰면 kriedombu-ui check가 실패입니다.",
    code: `npx kriedombu-ui theme --seed "#2d76c5" > theme.css`,
  },
  {
    id: "scope",
    title: "10. 스코프 — Scope(밀도 · radius · 다크 · 테마 이름)",
    kind: "js",
    lang: "tsx",
    note: "화면 한 영역(스코프)의 밀도 · radius · 다크 · 테마 이름을 바꿉니다. 안의 컴포넌트와 거기서 연 다이얼로그 · 목록 · 토스트가 같은 값을 물려받습니다 — div에 data-density만 적으면 포털로 뜨는 것이 물려받지 못합니다. useScope는 지금 스코프의 값을 읽습니다(앱이 직접 포털을 만들 때). mode는 그 앱 테마의 다크 · 라이트 값을 따르고 겹친 스코프는 가장 가까운 mode를 따릅니다. 스코프는 바탕을 칠하지 않습니다 — 짙은 패널은 반전 패널 역할(--inverse …)이 줍니다.",
    code: `import { Panel, Scope, useScope } from "kriedombu-ui"

<Scope density="roomy">
  <Panel title="안내">{children}</Panel>
</Scope>
const { density } = useScope()`,
  },
  {
    id: "copy",
    title: "11. UI 문구 변경 — CopyProvider · mergeCopy",
    kind: "js",
    lang: "tsx",
    note: '컴포넌트 안의 글(닫기 · 복사 · 새 탭 안내 등)은 한국어 한 세트가 기본입니다. 바꿀 글만 CopyProvider에 줍니다 — 글에 함수 값이 있어 앱의 클라이언트 파일("use client")에서 감쌉니다. mergeCopy는 기본 글에 바꿀 글을 겹친 한 세트를 돌려줍니다.',
    code: `import { CopyProvider, mergeCopy } from "kriedombu-ui"

const COPY = { copy: { label: "복사하기" } }

<CopyProvider copy={COPY}>{children}</CopyProvider>
const full = mergeCopy(COPY)`,
  },
  {
    id: "lint",
    title: "12. 컴포지션 린트 — kriedombu-ui/eslint(eslint.config.mjs 끝에)",
    kind: "js",
    lang: "js",
    note: '앱의 ESLint 9(flat config) 설정 끝에 붙입니다 — 컴포넌트를 구성하는 앱의 규칙 열일곱: HeroUI를 바로 import(no-heroui-import) · kui 컴포넌트에 className · style(no-restyle) · 하드코딩 색(no-raw-colors — 테마 역할 색만) · 임의 너비(no-arbitrary-width — 그리드 열 grid-cols-[…]도) · 하드코딩 글 크기(no-raw-font-size — PageHead · SectionHead · Prose · --kui-t · --kui-s · --kui-b · --kui-x · 더 큰 디스플레이 스케일은 앱이 직접 쓰지 않고 페이지 템플릿 header.size의 display로 · clamp() · calc() 함수 형식 · style.fontSize · 하드코딩 줄 높이 leading-* · 자간 tracking-*도) · 직접 만든 서피스(no-hand-surface — 둥근 radius + 테두리 · 그림자 + 여백 · 둥근 radius + 패널 바탕 bg-surface · bg-(--panel) + 여백은 Panel) · 억제 주석(no-suppression) · 런타임 ICU 날짜 · 시각 글(no-runtime-date-format — dateText · timeText) · 템플릿 밖 페이지 레이아웃(no-page-skeleton — main · 페이지 제목 h1(SectionHead level 1도) · 셸 · 헤더 · 사이드 내비게이션 · Container · PageHead는 템플릿으로) · 직접 만든 그리드(no-hand-grid — grid-cols-N은 CardGrid · Columns) · 직접 만든 sticky(no-hand-sticky — 사이드 영역은 asideSticky · 상세 본문 영역은 mainSticky · 하단 바는 StickyBar) · 직접 만든 링크 스타일(no-hand-link — a · next/link · AppLink에 text-link · underline은 TextLink) · 직접 계산한 날짜 글(no-hand-date — getMonth() + 1 · 「${m}월 ${d}일」 · 하이픈을 점으로 바꿈은 dateText · dateTimeText) · 값을 넣은 패널 제목(no-stat-panel — 내용 없는 Panel의 「이름 — 값」 제목은 StatTiles) · 직접 만든 진행 바(no-hand-meter — 낮은 둥근 바 overflow-hidden + rounded-full 안 자식의 style 너비 %는 Meter · ProgressBar) · 그림을 패널 밖에 오버랩(no-hand-overlap — absolute + 음수 위치 -top-N · -translate-y-N로 Photo를 감싸면 패널 안 Row 영역에) · 기본 GET 폼(no-implicit-get — method 없는 네이티브 form은 값이 주소에 포함됨 · 비밀번호 필드가 든 GET 폼 — action이 있으면 method="post", 브라우저에서만 보내면 FormFrame). 직접 만든 패턴 규칙(서피스 · 그리드 · sticky · 진행 바 · 오버랩)은 네이티브 요소뿐 아니라 앱 컴포넌트 · 바깥 패키지 요소에 전달한 class(className · itemClassName 같은 *ClassName)도 보고, 같은 파일 상수(const · 템플릿 글 · cn() · clsx() 인자)를 풀어 봅니다. 메시지마다 대신 쓸 컴포넌트가 있습니다. eslint-disable 주석은 효과가 없습니다(noInlineConfig) — 꼭 억제할 위치는 같은 줄이나 윗줄에 「kui-allow 규칙: 이유」를 적고, kriedombu-ui check가 그 수를 억제 목록으로 집계합니다(이유가 없으면 억제하지 않음). eslint는 앱의 것을 씁니다(패키지의 의존성이 아님).',
    code: `import { kuiLint } from "kriedombu-ui/eslint"

const config = [...appConfig, ...kuiLint]

export default config`,
  },
  {
    id: "check",
    title: "13. 컴포지션 검사 · 렌더 검사 — kriedombu-ui check · render",
    kind: "sh",
    lang: "bash",
    note: "check는 앱 폴더(기본 app · src · components · lib · hooks)에서 컴포넌트 오버라이드(컴포넌트에 전달한 className · style · HeroUI 클래스 · data-slot 선택자)를 찾고, 억제 목록과 Pretendard 버전(요구 1.3.9)을 보입니다. render는 띄운 앱의 주소마다 그려진 페이지를 검사합니다 — 서피스 안 서피스 0 · 주요 액션(primary) 한 영역에 2개까지(열린 다이얼로그는 따로) · 서피스 radius 값 한 가지 · 한 화면의 상품 사진 비율 한 가지(세로 상품 카드 — 기초 5) · 크기 0인 이미지 영역 없음(Photo의 너비 · 높이가 1px 아래) · 잘린 글 없음(잘라 내는 상자에 걸쳐 일부만 보이는 줄 — 스크롤 영역 · 말줄임 · 줄 제한 안의 접힘은 뺌) · Pretendard를 로드했고 body의 첫 글꼴인가. 앱의 playwright로 엽니다. 둘 다 걸리면 1입니다. 로그인 뒤 화면은 --setup에 setup 모듈(앱 폴더 기준 경로 · export default async (page, { baseURL }) => …)을 줍니다 — 검사 전에 한 번 호출하고, 같은 브라우저 컨텍스트이라 로그인 쿠키가 이어집니다. 준비가 없거나 실패하면 검사하지 못함으로 1입니다.",
    code: `npx kriedombu-ui check
npx kriedombu-ui render http://localhost:3000/ http://localhost:3000/orders
npx kriedombu-ui render http://localhost:3000/orders --setup scripts/render-login.mjs`,
  },
  {
    id: "testing",
    title: "14. 렌더 검사 도우미 — kriedombu-ui/testing(Playwright 테스트에서)",
    kind: "js",
    lang: "tsx",
    note: "render와 같은 검사를 앱의 Playwright 테스트 안에서 호출합니다 — Page · Frame을 그대로 전달합니다. violations가 비면 통과이고, 항목마다 고칠 것과 대신 쓸 것이 있습니다. maxPrimary는 한 영역의 주요 액션 상한(기본 2) · allowNested는 판정받은 겹침(「바깥 › 안쪽」)만 허용 · font: false는 글꼴 검사를 끕니다.",
    code: `import { checkRender } from "kriedombu-ui/testing"

async function expectClean(page: Parameters<typeof checkRender>[0]) {
  const { violations } = await checkRender(page, { maxPrimary: 2 })
  if (violations.length) throw new Error(violations.join("\\n"))
}`,
  },
  {
    id: "hooks",
    title:
      "15. Claude Code 훅 — 편집 뒤 린트 · 끝낼 때 검사(.claude/settings.json)",
    kind: "text",
    lang: "json",
    note: '패키지의 kriedombu-ui/claude-settings.json과 같은 글입니다 — 앱의 .claude/settings.json에 옮깁니다. 파일을 고칠 때마다(PostToolUse) 그 파일에 컴포지션 린트를, 검사할 폴더(아래 check · 없으면 app · src · components · lib · hooks) 안 파일이면 오버라이드 검사도 돌리고, 걸리면 종료 2로 메시지를 에이전트에게 돌려줍니다. 끝낼 때(Stop) 앱 전체 check와, package.json의 "kriedombu-ui" 필드(check: 검사할 폴더 · render: paths · 로그인 뒤 화면이면 render.setup: setup 모듈)에 적은 페이지를 render로 검사합니다 — 걸리면 끝내지 못하고 고칩니다. 검사할 서버는 훅이 이 앱의 것만 씁니다: 이 앱의 next dev가 떠 있으면 그것(.next/dev/lock의 주소), 없으면 next build 뒤 빈 포트에 next start를 띄워 검사하고 끕니다 — 빌드가 실패해도 끝내지 못합니다. 다른 주소에 떠 있는 서버는 검사하지 않습니다(옛 render.baseURL은 쓰지 않음). 검사하지 못하면(playwright 없음 등) 한 번 막고, 그 뒤 다시 끝낼 때는 막지 않습니다.',
    code: `{
  "hooks": {
    "PostToolUse": [
      {
        "matcher": "Edit|Write|MultiEdit",
        "hooks": [
          {
            "type": "command",
            "command": "\\"$CLAUDE_PROJECT_DIR\\"/node_modules/.bin/kriedombu-ui hook lint",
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
            "command": "\\"$CLAUDE_PROJECT_DIR\\"/node_modules/.bin/kriedombu-ui hook stop",
            "timeout": 300
          }
        ]
      }
    ]
  }
}`,
  },
]

/**
 * ⑦ 정한 기준 · 넓히는 법(D4 사용자 말 2026-12-01 「컴포넌트나 팔레트를 설정한 기준, 확장하는 기준이 없는거 같아.
 *    필요한 컴포넌트를 만들거나 팔레트를 확장할 경우 어떤 방식으로 정할지 소개하는 섹션이 있으면 좋겠어.」)
 * 글은 지어내지 않고 CRITERIA_REFS의 문서 · 코드 줄에서 옮겨 쉬운 말로 — pnpm check:usage ⑧이 그 줄에 근거 낱말이 있는지 본다
 */
export const PART_SOURCES: readonly {
  what: string
  from: string
  note: string
}[] = [
  {
    what: "값(타이포그래피 스케일 · 간격 · 높이 · radius)",
    from: "Radix Themes 3.2.1",
    note: "주 레퍼런스 — 글자 · 간격 · 높이가 배율 하나로 함께 움직입니다",
  },
  {
    what: "쓰는 규칙",
    from: "Carbon",
    note: "모양 후보에서는 뺐고 쓰는 규칙만 남겼습니다(버튼 위계 · 폼 · 긴 글 굵기 등)",
  },
  {
    what: "동작 · 키보드",
    from: "WAI-ARIA APG",
    note: "HeroUI 3 컴포넌트를 감싸고, HeroUI에 없는 것만 react-aria나 HTML로 새로 만듭니다",
  },
  {
    what: "접근성",
    from: "WCAG 2.2 AA",
    note: "글 대비 4.5 · 테두리와 포커스 3 · 터치 영역 24 × 24 이상",
  },
  {
    what: "토큰 형식",
    from: "DTCG 2025.10",
    note: "tokens.json 한 파일 — 앞으로의 앱 패키지도 같은 파일을 읽습니다",
  },
]

/** ⑦ 컴포넌트를 고른 기준 */
export const PART_PICK: readonly string[] = [
  "대런 웹 256 · 어드민 254 · 사케 100개 화면의 컴포넌트를 같은 일끼리 묶어 정규 컴포넌트 114로 합쳤습니다. 여러 앱에 사본이 있던 것이 먼저입니다(docs/컴포넌트-목록.md의 「합침」).",
  "업무 컴포넌트와 검토 도구(웹 75 · 어드민 72 · 사케 8)는 디자인 시스템에 넣지 않고 프로젝트에 남겼습니다.",
  "공개 디자인 시스템 다섯(Radix Themes · Carbon · SEED · Ant Design · HeroUI) 가운데 세 곳 이상에 있는데 우리에게 없던 것은 더했습니다(아이콘 버튼 · 스위치 · 글자 수 등). 쓰는 화면이 없으면 만들지 않고 자리만 둡니다(트리 · 오른쪽 클릭 메뉴 · 진행 원).",
  "컴포넌트마다 Atomic Design 다섯 단계 중 하나에 둡니다(4절).",
]

/** ⑦ 새 컴포넌트가 필요할 때 묻는 순서 — 만드는 위치는 ⑧ */
export const PART_QUESTIONS: readonly string[] = [
  "있는 컴포넌트 · 속성의 조합으로 되나 — 되면 만들지 않고 그 컴포넌트의 사용법에 적습니다.",
  "한 앱의 업무에만 쓰나 — 그러면 프로젝트에 둡니다. 두 앱 이상이 쓰거나 쓸 것이면 디자인 시스템으로 갑니다.",
  "다른 디자인 시스템 셋 이상에 있나 — 업계 대조 다섯 곳에서 이름 · 속성 · 동작을 찾아 그 패턴을 따릅니다. 근거가 없으면 「근거 없음」으로 적고 여쭙니다(원칙 2).",
  "명세를 씁니다 — 하는 일 · 구조 · 속성 · 크기(토큰만) · 상태 · 키보드(APG) · 접근성(WCAG 2.2 AA) · 글 · 테스트.",
  "컴포넌트 목록에 행(번호 · 그룹 · 단계)을 더하고 데모 · 사용법 · 세 엔진 테스트를 만듭니다. 테스트는 일부러 어긴 코드에서 실패하는지 확인합니다.",
  "사람이 컴포넌트 목록에서 「좋음 / 다시」로 판정합니다(원칙 3).",
  "새 컴포넌트 · 새 속성은 부(가운데) 버전을 올립니다(9절).",
]

/** ⑦ 팔레트 — 시드 색에서 역할 색을 뽑는 규칙(쉬운 말) */
export const PALETTE_RULES: readonly string[] = [
  "시드 색 하나로 라이트 · 다크 한 세트를 생성합니다. 값은 색 이름이 아니라 역할(배경 · 글 · 테두리 · 상태 색 · 강조 · 시맨틱)마다 나옵니다.",
  "스케일: Radix Colors 3.0.0에서 시드에 가장 가까운 두 스케일을 섞어, 색상을 시드에 맞춘 12단계를 만듭니다.",
  "포인트(primary 버튼): 시드의 색상은 그대로 두고 채도는 52까지 · 톤은 26-50으로 맞춥니다. 흰 글자가 4.6 이상 되는 자리입니다 — 너무 쨍한 색은 대런 연두만큼 누그러집니다.",
  "회색: 밝기는 Radix gray, 채도는 시드 색으로 살짝 물든 회색입니다. 배경 · 테두리 · 상태 색이 같은 기운을 띱니다.",
  "시맨틱 색: 성공 · 주의 · 위험은 대비를 맞춘 값을 씁니다. 진행 · 안내는 강조색을 빌리되, 시맨틱 색과 가까우면 파랑으로 바꿉니다.",
  "대비: 글은 놓이는 배경에서 4.5 이상(본문 · 보조 · 링크 · 버튼 글 · 배지 글), 입력 칸 테두리 · 오류 칸 테두리 · 포커스 링은 3 이상입니다. 생성할 때마다 측정하고, 걸리면 만들기가 멈춥니다.",
  "임계값(채도 52 · 면 구분(패널과 페이지 배경의 색 거리) 2 같은 수)은 시드 15종을 보며 만들 때 정한 값입니다 — 외부 근거는 없고, 사람이 스크린샷을 보고 판정했습니다.",
]

/** ⑦ 넓히는 법 — 새 브랜드 색(코드는 check:usage가 진입점 · 이름을 대조) */
export const PALETTE_NEW_BRAND: {
  steps: readonly string[]
  code: string
  lang: "ts"
} = {
  steps: [
    "시드 색 하나로 생성합니다 — 명령은 6절 9, 코드는 아래(빌드 때 한 번 · 화면에서 계산하지 않습니다).",
    "검사: 대비 · 면 구분에 걸리면 createTheme가 멈추고 이유를 알려 줍니다. 오버라이드한 값(overrides)도 같은 검사를 거치고, 이유가 있으면 allow에 적어 넘깁니다(결과에 남습니다).",
    "화면 확인: 3절처럼 라이트 · 다크를 나란히 놓고 사람이 봅니다 — 선명한 색의 면적처럼 검사가 측정하지 못하는 것이 있습니다.",
    "여러 앱이 같이 쓸 대표 테마면 값을 프리셋으로 패키지에 넣습니다(테마-값.json 형식) → pnpm themes:build → pnpm check:theme → 마이너 버전.",
  ],
  lang: "ts",
  code: `import { createTheme, themeToCss } from "kriedombu-ui/theme"

const css = themeToCss(createTheme({ seed: "#2d76c5" }), { name: "brand" })`,
}

/** ⑦ 넓히는 법 — 새 역할 색 */
export const PALETTE_NEW_ROLE: { when: string; steps: readonly string[] } = {
  when: "있는 역할로 안 될 때만 더합니다. 같은 뜻이면 이름을 새로 만들지 않습니다. 컴포넌트 CSS는 역할 이름만 쓰고 색 값을 적지 않습니다(적으면 검사가 실패).",
  steps: [
    "명세 01-테마 2절 표에 역할 이름과 뜻을 더합니다.",
    "생성 규칙을 정합니다 — 어느 스케일 단계에서, 어느 배경과 대비 몇 이상인지(대비 행을 함께 더함).",
    "프리셋 테마 넷(웹 · 어드민 × 라이트 · 다크)의 값을 정합니다.",
    "pnpm themes:build · pnpm contract:kui(역할 이름이 모든 테마에 같은지) · pnpm check:theme(고르지 않은 432색 × 두 모드에서 어색한 곳 0)를 돌립니다.",
    "사람이 스크린샷을 보고 판정한 뒤 마이너 버전을 올립니다.",
  ],
}

/** ⑦ 근거 줄 — [파일, 줄(첫 줄 또는 「첫-끝」), 그 줄에 있어야 하는 낱말] · 섹션 끝에 작은 글로. check:usage ⑧이 파일 · 줄 · 낱말을 대조 */
export const CRITERIA_REFS: readonly {
  file: string
  line: string
  word: string
}[] = [
  { file: "CLAUDE.md", line: "31", word: "Radix Themes" },
  { file: "docs/S0-기준.md", line: "35", word: "Radix Themes 3.2.1" },
  { file: "docs/S0-기준.md", line: "41", word: "DTCG 2025.10" },
  { file: "docs/decisions.md", line: "87", word: "쓰는 규칙은 남김" },
  { file: "docs/명세/00-공통.md", line: "9", word: "WAI-ARIA APG" },
  { file: "docs/명세/00-공통.md", line: "23", word: "24 × 24" },
  {
    file: "docs/컴포넌트-목록.md",
    line: "4",
    word: "정규 컴포넌트(컴포넌트) 114",
  },
  { file: "docs/업계-대조.md", line: "3", word: "Ant Design" },
  { file: "docs/업계-대조.md", line: "7", word: "세 곳 이상" },
  { file: "docs/업계-대조.md", line: "11-18", word: "스위치" },
  { file: "scripts/contract-kui.mjs", line: "497-500", word: "ContextMenu" },
  { file: "app/(kui)/parts/layers.ts", line: "1", word: "Atomic Design" },
  { file: "docs/decisions.md", line: "110", word: "역반영" },
  { file: "docs/팔레트.md", line: "56-58", word: "Radix Colors 3.0.0" },
  { file: "docs/팔레트.md", line: "81", word: "대런만큼" },
  { file: "docs/명세/01-테마.md", line: "3", word: "판정 승인" },
  { file: "docs/명세/01-테마.md", line: "7", word: "createTheme" },
  { file: "docs/명세/01-테마.md", line: "8", word: "프리셋 테마" },
  { file: "docs/명세/01-테마.md", line: "12-19", word: "상태 색" },
  { file: "docs/명세/01-테마.md", line: "28", word: "채도 52" },
  { file: "docs/명세/01-테마.md", line: "32", word: "R6" },
  { file: "docs/명세/01-테마.md", line: "41", word: "외부 근거 없음" },
  { file: "docs/명세/01-테마.md", line: "45", word: "overrides" },
  { file: "components/theme/generate.ts", line: "492-517", word: "4.5" },
  { file: "components/theme/create-theme.ts", line: "84-88", word: "allow" },
  { file: "scripts/contract-kui.mjs", line: "454-467", word: "색 역할 이름" },
  { file: "scripts/check-theme.mjs", line: "1-2", word: "432색" },
]

/** ⑧ 새 컴포넌트를 만드는 위치 */
export const NEW_PART: readonly string[] = [
  "프로젝트를 시작하기 전에 요구사항을 디자인 시스템에서 한 번 훑어 모자란 컴포넌트를 찾습니다.",
  "새 디자인 · 컴포넌트는 디자인 시스템에서 먼저 만들고 버전을 올려 씁니다(명세 → 컴포넌트 → 데모 → 테스트 → 판정).",
  "급하면 프로젝트에서 먼저 만들되, 반드시 디자인 시스템으로 역반영합니다. 프로젝트의 사본을 원본으로 삼지 않습니다.",
]

/** ⑧ 버전 올리기 — 메이저.마이너.패치(Semantic Versioning 2.0.0) */
export const VERSION_RULES: readonly { part: string; when: string }[] = [
  {
    part: "주(앞자리)",
    when: "호환되지 않는 변경 — 속성 이름 · 뜻이 바뀌거나 컴포넌트를 없앰",
  },
  { part: "부(가운데)", when: "새 컴포넌트 · 새 속성 — 쓰던 코드는 그대로 돎" },
  { part: "수(끝자리)", when: "고침 — 모양 · 동작의 결함을 바로잡음" },
]
export const DEPRECATE: readonly string[] = [
  "첫 단계: 마이너 버전에서 「제거 예정(deprecated)」으로 표시합니다 — 개발 중 경고와 대신 쓸 컴포넌트를 알립니다.",
  "둘째 단계: 다음 메이저 버전에서 없앱니다.",
]
