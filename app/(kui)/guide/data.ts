// 한 페이지 설명(/guide)의 글 — 액션플랜-디자인시스템 D4 「한 페이지 설명(사장님 · 개발자 · 디자이너)」 · 맨 위 「누가 무엇을 보면 되나」는 걷음(D4-1 사용자 말)
// 값(토큰 수 · 색)은 여기 적지 않는다 — 페이지가 tokens.json(kriedombu-ui/tokens.json)과 그려진 테마에서 읽는다. 여기는 이름 · 풀이 · 순서뿐
// 이름(토큰 · 색 역할 · 부품 slug)과 코드 토막의 import는 pnpm check:usage가 계약 · 대장과 대조한다
// Node가 바로 읽게(형 지우기) 형만 적고 다른 파일을 부르지 않는다

export type GuideSection = { id: string; title: string }

/** 절 차례 — 위에서부터 ①-⑨ */
export const SECTIONS: readonly GuideSection[] = [
  { id: "what", title: "1. 무엇인가" },
  { id: "tokens", title: "2. 토큰" },
  { id: "theme", title: "3. 테마" },
  { id: "layers", title: "4. 층별 부품" },
  { id: "layout", title: "5. 배치 규칙" },
  { id: "use", title: "6. 쓰는 법" },
  { id: "criteria", title: "7. 정한 기준 · 넓히는 법" },
  { id: "new-part", title: "8. 새 부품을 만드는 자리" },
  { id: "version", title: "9. 판 올리기" },
]

/** ① 원칙 셋 — CLAUDE.md 원칙을 쉬운 말로 */
export const PRINCIPLES: readonly { title: string; text: string }[] = [
  {
    title: "시스템이 정하고 화면이 따릅니다",
    text: "화면이 고르는 것은 색(테마) · 밀도 하나 · 배치뿐입니다. 부품의 높이 · 여백 · 모서리 · 글자는 화면에서 덮지 않습니다.",
  },
  {
    title: "지어내지 않고 레퍼런스에서 가져옵니다",
    text: "값은 Radix Themes, 쓰는 규칙은 Carbon, 동작은 WAI-ARIA APG, 접근성은 WCAG 2.2 AA, 토큰 형식은 DTCG를 따릅니다. 근거가 없을 때만 따로 여쭙니다.",
  },
  {
    title: "부품의 모양은 사람이 하나씩 판정합니다",
    text: "부품 목차에서 한 부품씩 「좋음 / 다시」를 받고, 묶어서 한 번에 넘기지 않습니다.",
  },
]

/** ② 색 역할 — 01-테마 2의 묶음에서 대표만(이름은 계약의 색 역할) */
export const ROLE_GROUPS: readonly {
  title: string
  note: string
  roles: readonly string[]
}[] = [
  {
    title: "바탕",
    note: "페이지 · 판 · 뜨는 판 · 옅은 칸",
    roles: ["background", "surface", "overlay", "surface-secondary", "panel"],
  },
  {
    title: "글",
    note: "본문 · 보조 · 링크",
    roles: ["foreground", "muted", "field-placeholder", "link"],
  },
  {
    title: "선",
    note: "판 · 구분 · 입력 칸 · 초점",
    roles: ["border", "separator", "control-line", "field-border", "focus"],
  },
  {
    title: "상태 회색",
    note: "올림 · 선택 · 누름",
    roles: ["hover", "row-hover", "sel", "sel-border", "press"],
  },
  {
    title: "강조",
    note: "주 단추 · 체크 · 옆 메뉴",
    roles: [
      "action",
      "action-foreground",
      "accent",
      "accent-soft",
      "nav-active",
    ],
  },
  {
    title: "뜻",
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

/** ② 글 단계 — [크기 토큰, 줄 높이 토큰, 이름] */
export const TYPE_STEPS: readonly {
  size: string
  lh: string
  label: string
}[] = [
  { size: "t", lh: "t-lh", label: "제목" },
  { size: "s", lh: "s-lh", label: "묶음 제목" },
  { size: "b", lh: "b-lh", label: "본문" },
  { size: "x", lh: "x-lh", label: "보조" },
]

/** ② 밀도 셋 — 밀도마다 달라지는 대표 크기 */
export const DENSITY_ROWS: readonly { token: string; label: string }[] = [
  { token: "c-h", label: "단추 높이" },
  { token: "i-h", label: "입력 칸 높이" },
  { token: "row-h", label: "표 줄 높이" },
  { token: "card-p", label: "카드 여백" },
  { token: "k", label: "부품 사이" },
  { token: "sec", label: "묶음 사이" },
]

export const DENSITY_NAMES: readonly { id: string; label: string }[] = [
  { id: "compact", label: "촘촘" },
  { id: "regular", label: "보통" },
  { id: "roomy", label: "넉넉" },
]

/** ② 모서리 — base(어드민 기본) · up(웹 기본 · 한 단계 둥글게) */
export const RADIUS_ROWS: readonly { token: string; label: string }[] = [
  { token: "c-r", label: "단추" },
  { token: "i-r", label: "입력 칸" },
  { token: "card-r", label: "카드" },
  { token: "ch-r", label: "칩 · 배지" },
  { token: "dlg-r", label: "창" },
]

/** ② 움직임 — 토큰 이름과 쓰는 곳(값은 tokens.json) */
export const MOTION_ROWS: readonly { token: string; label: string }[] = [
  { token: "motion-fast-01", label: "단추 바탕 · 툴팁" },
  { token: "motion-fast-02", label: "링크 카드 올림 선" },
  { token: "motion-moderate-01", label: "펼침 · 스위치" },
  { token: "motion-moderate-02", label: "머리글 얇아짐 · 옆 메뉴 폭" },
  { token: "motion-slow-01", label: "게이지 차오름 · 갤러리 넘김" },
  { token: "motion-slow-02", label: "차트 들어옴" },
]
export const EASE_ROWS: readonly { token: string; label: string }[] = [
  { token: "ease-out", label: "기본 감속" },
  { token: "ease-out-quad", label: "펼침 높이" },
  { token: "ease-out-css", label: "머리글 · 붙은 막대" },
  { token: "ease-enter", label: "차트 들어옴" },
]

/** ④ 층마다 대표 견본 — 부품 목차 slug(부품) · 견본 화면 대장 slug(화면) */
export const LAYER_SAMPLES: Readonly<Record<string, readonly string[]>> = {
  원자: ["button", "status-badge", "photo"],
  분자: ["field", "segmented-control", "product-card"],
  유기체: ["data-table", "confirm-dialog", "side-nav"],
  템플릿: ["frame-1b", "frame-2a"],
  페이지: ["screen-1", "screen-2"],
}

/** ⑤ 배치 규칙 */
export const LAYOUT_RULES: readonly { title: string; text: string }[] = [
  {
    title: "칸 폭은 셋",
    text: "입력 칸은 부모 폭의 1/1(full · 기본) · 1/2(half) · 1/4(quarter) 가운데 하나를 고릅니다. 폼 묶음은 네 칸 격자라 1/2 둘 · 1/4 넷이 한 줄에 서고, 부모가 400보다 좁으면 모두 1/1입니다.",
  },
  {
    title: "폼은 한 줄에 칸 하나를 권장",
    text: "위에서 아래로 한 줄로 읽는 폼이 가장 빨리 채워집니다(Baymard Institute 폼 연구 · Carbon 폼 지침). 우편번호와 주소처럼 함께 읽는 짧은 값만 한 줄에 둡니다.",
  },
  {
    title: "오류 글은 도움말 자리",
    text: "오류는 칸 아래 도움말 자리에 나옵니다. 도움말이 있는 칸은 아래가 밀리지 않고, 없는 칸만 한 줄 밀립니다. 칸 사이는 --kui-k 하나로 맞춥니다.",
  },
  {
    title: "카드 꼴 둘",
    text: "flush는 사진이 카드 위 끝까지 닿고 둘레가 없는 꼴(B2B 목록), inset은 안쪽 여백 둘레가 있는 꼴(쇼핑몰)입니다. 카드 격자(CardGrid cardVariant)가 고르고 카드와 틈이 함께 정해집니다.",
  },
]

/** ⑥ 설치 · 쓰는 법 — 코드 토막(lang: 보이는 언어 · kind: js는 import를 계약과 대조 · css는 @import 자리를 exports와 대조 · sh · text는 대조 없음).
 *  D6 설치 시험(빈 Next 앱에 묶음을 설치해 빌드 0)에서 찾은 빈 곳 아홉을 담는다. 같은 토막이 패키지 README.md에도 있어야 한다(check:usage) */
export const INSTALL: readonly {
  id: string
  title: string
  kind: "js" | "css" | "sh" | "text"
  /** 코드 블록(121) 왼쪽 위 언어 — README의 같은 토막 울타리(세 역따옴표 + 언어)와 같다(check:usage) */
  lang: "bash" | "js" | "yaml" | "css" | "tsx"
  note?: string
  code: string
}[] = [
  {
    id: "add",
    title:
      "1. 설치 — 패키지와 피어 8개(next는 Next 앱만) · 코드 예가 부르는 그림 · 글꼴 · Tailwind PostCSS",
    kind: "sh",
    lang: "bash",
    note: "피어는 패키지가 시험한 판 그대로 맞춥니다. Node도 시험한 판(24 — package.json engines)으로 적었습니다 — 다른 판은 시험하지 않았고, pnpm은 판이 다르면 경고만 냅니다. lucide-react(그림) · pretendard(글꼴 파일)는 아래 코드 예가 앱에서 직접 부르므로 앱에도 적습니다(pnpm은 앱이 적지 않은 패키지를 앱 코드에서 부르지 못합니다). 패키지는 비공개 GitHub 레포의 판 태그(빌드된 묶음만 든 커밋)에서 받으므로 그 레포를 읽을 수 있는 GitHub 계정이 필요합니다. 판마다 바뀐 것은 CHANGELOG.md에 있습니다. 묶음 파일(tgz)로 받을 때는 kriedombu-ui 자리에 파일 경로를 적습니다.",
    code: `pnpm add kriedombu-ui@github:Kriedombu/kriedombu-ui#v0.1.0 @heroui/react@3.2.6 @heroui/styles@3.2.6 react@19.2.8 react-dom@19.2.8 react-aria@3.52.1 react-aria-components@1.21.1 tailwindcss@4.3.3 next@16.4.5 lucide-react@1.48.0 pretendard@1.3.9
pnpm add -D @tailwindcss/postcss@4.3.3`,
  },
  {
    id: "postcss",
    title: "2. postcss.config.mjs",
    kind: "text",
    lang: "js",
    code: `export default { plugins: { "@tailwindcss/postcss": {} } }`,
  },
  {
    id: "one-copy",
    title: "3. react-aria-components 한 벌만 — pnpm-workspace.yaml",
    kind: "text",
    lang: "yaml",
    note: "새로 설치하면 @heroui/react 3.2.6 → @adobe/react-spectrum 3.47.7 경로로 react-aria-components 1.22.1이 한 벌 더 들어옵니다(두 벌이면 토스트 · 초점 문맥이 갈립니다). 아래를 적은 뒤 node_modules를 지우고 다시 설치합니다.",
    code: `overrides:
  "@adobe/react-spectrum": "3.47.5"`,
  },
  {
    id: "css",
    title: "4. 앱 CSS — 층 → HeroUI(Tailwind 포함) → 패키지 → 테마 순서",
    kind: "css",
    lang: "css",
    note: "@heroui/styles가 tailwindcss를 부르므로 따로 부르지 않습니다 — 두 번 부르면 결과 CSS에 기본 스타일(preflight)이 한 벌 더 들어갑니다(약 4KB · 모양은 같음).",
    code: `@import "kriedombu-ui/layers.css";
@import "@heroui/styles";
@import "kriedombu-ui/styles.css";
@import "kriedombu-ui/theme/darren-web.css";`,
  },
  {
    id: "root",
    title:
      "5. 뿌리 레이아웃(Next) — html 속성 · ThemeScript · ThemeConfigProvider · NextRouter · Toaster · LeaveGuard 한 번 · 글꼴",
    kind: "js",
    lang: "tsx",
    note: "패키지는 글꼴 이름(Pretendard)만 적습니다 — 글꼴 파일은 앱이 pretendard 패키지의 dynamic-subset CSS 등으로 싣습니다. data-density(compact · regular · roomy) · data-radius(base · up)가 앱의 기본 밀도 · 모서리입니다. ThemeScript와 ThemeConfigProvider에는 같은 설정을 줍니다 — 모드 단추(ThemeToggle · ThemeMenu · useTheme)가 같은 저장 이름을 쓰고, ThemeSync가 다른 탭 · 기기 설정의 모드를 맞춥니다. Toaster · LeaveGuard는 앱에 하나씩 둡니다 — 없으면 notify의 알림 · useLeaveGuard의 떠날 때 창이 뜨지 않습니다. LeaveGuard는 NextRouter 안이면 navigate 없이 Next 라우터로 옮깁니다. 이동 막대 NavProgress는 지금 주소(currentKey — usePathname · useSearchParams)를 받으므로 클라이언트 컴포넌트에서 한 번 둡니다 — 없으면 useNavBusy가 아무것도 보이지 않습니다.",
    code: `import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css"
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
</html>`,
  },
  {
    id: "parts",
    title: "6. 부품 — 라이브러리 kriedombu-ui",
    kind: "js",
    lang: "tsx",
    code: `import { Button, Field, FormFrame } from "kriedombu-ui"

<FormFrame aria-label="거래처" onSubmit={save} actions={<Button type="submit">저장</Button>}>
  <Field label="상호" name="company" isRequired />
</FormFrame>`,
  },
  {
    id: "client-only",
    title: "7. 붙은 부품은 이름으로 — 서버 컴포넌트에서도",
    kind: "js",
    lang: "tsx",
    note: 'SideNav.Root · SideNav.Trigger · SideNav.RailToggle · NavDrawer.Row처럼 점으로 부르는 꼴은 서버 컴포넌트에서 undefined가 됩니다("use client" 파일의 붙은 값). 같은 부품을 이름으로 내보냅니다 — SideNavRoot · SideNavTrigger · SideNavRailToggle · NavDrawerRow는 서버에서도 이름으로 부르면 됩니다. 옆 메뉴의 줄마다 icon은 필수입니다.',
    code: `import { Home } from "lucide-react"
import { SideNav, SideNavRoot, type SideNavGroup } from "kriedombu-ui"

const NAV: SideNavGroup[] = [{ items: [{ href: "/", label: "대시보드", icon: <Home /> }] }]
<SideNavRoot items={NAV} current={pathname}>
  <SideNav />
  {children}
</SideNavRoot>`,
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
    title: "9. 내 테마 — 씨앗 색 하나로 라이트 · 다크 한 벌",
    kind: "sh",
    lang: "bash",
    code: `npx kriedombu-ui theme --seed "#2d76c5" > theme.css`,
  },
  {
    id: "scope",
    title: "10. 구역 — Scope(밀도 · 모서리 · 다크 · 테마 이름)",
    kind: "js",
    lang: "tsx",
    note: "화면 한 구역의 밀도 · 모서리 · 다크 · 테마 이름을 바꿉니다. 안의 부품과 거기서 연 창 · 목록 · 토스트가 같은 값을 물려받습니다 — div에 data-density만 적으면 포털로 뜨는 것이 물려받지 못합니다. useScope는 지금 구역의 값을 읽습니다(앱이 직접 포털을 만들 때).",
    code: `import { Panel, Scope, useScope } from "kriedombu-ui"

<Scope density="roomy">
  <Panel title="안내">{children}</Panel>
</Scope>
const { density } = useScope()`,
  },
  {
    id: "copy",
    title: "11. 화면 글 변경 — CopyProvider · mergeCopy",
    kind: "js",
    lang: "tsx",
    note: '부품 안의 글(닫기 · 복사 · 새 탭 안내 등)은 한국어 한 벌이 기본입니다. 바꿀 글만 CopyProvider에 줍니다 — 글에 함수 값이 있어 앱의 클라이언트 파일("use client")에서 감쌉니다. mergeCopy는 기본 글에 바꿀 글을 겹친 한 벌을 돌려줍니다.',
    code: `import { CopyProvider, mergeCopy } from "kriedombu-ui"

const COPY = { copy: { label: "복사하기" } }

<CopyProvider copy={COPY}>{children}</CopyProvider>
const full = mergeCopy(COPY)`,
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
    what: "값(글 단계 · 간격 · 높이 · 모서리)",
    from: "Radix Themes 3.2.1",
    note: "주 레퍼런스 — 글자 · 간격 · 높이가 배율 하나로 함께 움직입니다",
  },
  {
    what: "쓰는 규칙",
    from: "Carbon",
    note: "모양 후보에서는 뺐고 쓰는 규칙만 남겼습니다(단추 위계 · 폼 · 긴 글 굵기 등)",
  },
  {
    what: "동작 · 키보드",
    from: "WAI-ARIA APG",
    note: "HeroUI 3 부품을 감싸고, HeroUI에 없는 것만 react-aria나 HTML로 새로 만듭니다",
  },
  {
    what: "접근성",
    from: "WCAG 2.2 AA",
    note: "글 대비 4.5 · 선과 초점 3 · 눌리는 자리 24 × 24 이상",
  },
  {
    what: "토큰 형식",
    from: "DTCG 2025.10",
    note: "tokens.json 한 파일 — 앞으로의 앱 묶음도 같은 파일을 읽습니다",
  },
]

/** ⑦ 부품을 고른 기준 */
export const PART_PICK: readonly string[] = [
  "대런 웹 256 · 어드민 254 · 사케 100개 화면의 부품을 같은 일끼리 묶어 정규 부품 114로 합쳤습니다. 여러 앱에 사본이 있던 것이 먼저입니다(부품 목록 「합침」).",
  "업무 부품과 검토 도구(웹 75 · 어드민 72 · 사케 8)는 디자인 시스템에 넣지 않고 프로젝트에 남겼습니다.",
  "공개 디자인 시스템 다섯(Radix Themes · Carbon · SEED · Ant Design · HeroUI) 가운데 세 곳 이상에 있는데 우리에게 없던 것은 더했습니다(아이콘 단추 · 스위치 · 글자 수 등). 쓰는 화면이 없으면 만들지 않고 자리만 둡니다(트리 · 오른쪽 누름 메뉴 · 진행 원).",
  "부품마다 Atomic Design 다섯 층 가운데 하나에 둡니다(4절).",
]

/** ⑦ 새 부품이 필요할 때 묻는 순서 — 만드는 자리는 ⑧(결정 104 ③) */
export const PART_QUESTIONS: readonly string[] = [
  "있는 부품 · 속성의 조합으로 되나 — 되면 만들지 않고 그 부품의 쓰는 법에 적습니다.",
  "한 앱의 업무에만 쓰나 — 그러면 프로젝트에 둡니다. 두 앱 이상이 쓰거나 쓸 것이면 디자인 시스템으로 갑니다.",
  "다른 디자인 시스템 셋 이상에 있나 — 업계 대조 다섯 곳에서 이름 · 속성 · 동작을 찾아 그 꼴을 따릅니다. 근거가 없으면 「근거 없음」으로 적고 여쭙니다(원칙 2).",
  "명세를 씁니다 — 하는 일 · 구조 · 속성 · 크기(토큰만) · 상태 · 키보드(APG) · 접근성(WCAG 2.2 AA) · 글 · 시험.",
  "부품 목차에 줄(번호 · 묶음 · 층)을 더하고 견본 · 쓰는 법 · 세 엔진 시험을 만듭니다. 시험은 일부러 어긴 코드에서 빨강이 되는지 확인합니다.",
  "사람이 부품 목차에서 「좋음 / 다시」로 판정합니다(원칙 3).",
  "새 부품 · 새 속성은 부(가운데) 판을 올립니다(9절).",
]

/** ⑦ 팔레트 — 씨앗 색에서 역할 색을 뽑는 규칙(쉬운 말) */
export const PALETTE_RULES: readonly string[] = [
  "씨앗 색 하나로 라이트 · 다크 한 벌을 뽑습니다. 값은 색 이름이 아니라 역할(바탕 · 글 · 선 · 상태 회색 · 강조 · 뜻)마다 나옵니다.",
  "척도: Radix Colors 3.0.0에서 씨앗에 가장 가까운 두 척도를 섞어, 색상을 씨앗에 맞춘 12단계를 만듭니다.",
  "포인트(주 단추): 씨앗의 색상은 그대로 두고 채도는 52까지 · 톤은 26-50으로 맞춥니다. 흰 글자가 4.6 이상 되는 자리입니다 — 너무 쨍한 색은 대런 연두만큼 누그러집니다.",
  "회색: 밝기는 Radix gray, 채도는 씨앗 색으로 살짝 물든 회색입니다. 바탕 · 선 · 상태 회색이 같은 기운을 띱니다.",
  "뜻 색: 성공 · 주의 · 위험은 대비를 맞춘 값을 씁니다. 진행 · 안내는 강조색을 빌리되, 뜻 색과 가까우면 파랑으로 바꿉니다.",
  "대비: 글은 놓이는 바탕에서 4.5 이상(본문 · 보조 · 링크 · 단추 글 · 배지 글), 입력 칸 선 · 오류 칸 선 · 초점 고리는 3 이상입니다. 뽑을 때마다 재고, 걸리면 만들기가 멈춥니다.",
  "문턱(채도 52 · 갈림 2 같은 수)은 씨앗 15종을 보며 만들 때 정한 값입니다 — 외부 근거는 없고, 사람이 그림으로 판정했습니다.",
]

/** ⑦ 넓히는 법 — 새 브랜드 색(코드는 check:usage가 진입점 · 이름을 대조) */
export const PALETTE_NEW_BRAND: {
  steps: readonly string[]
  code: string
  lang: "ts"
} = {
  steps: [
    "씨앗 색 하나로 뽑습니다 — 명령은 6절 9, 코드는 아래(빌드 때 한 번 · 화면에서 계산하지 않습니다).",
    "검사: 대비 · 갈림에 걸리면 createTheme가 멈추고 까닭을 알려 줍니다. 덮은 값(overrides)도 같은 검사를 거치고, 까닭이 있으면 allow에 적어 넘깁니다(결과에 남습니다).",
    "그림 확인: 3절처럼 라이트 · 다크를 나란히 놓고 사람이 봅니다 — 선명한 색의 면적처럼 검사가 재지 못하는 것이 있습니다.",
    "여러 앱이 같이 쓸 대표 테마면 값을 굳혀 패키지에 넣습니다(테마-값.json 꼴) → pnpm themes:build → pnpm check:theme → 부 판.",
  ],
  lang: "ts",
  code: `import { createTheme, themeToCss } from "kriedombu-ui/theme"

const css = themeToCss(createTheme({ seed: "#2d76c5" }), { name: "brand" })`,
}

/** ⑦ 넓히는 법 — 새 역할 색 */
export const PALETTE_NEW_ROLE: { when: string; steps: readonly string[] } = {
  when: "있는 역할로 안 될 때만 더합니다. 같은 뜻이면 이름을 새로 만들지 않습니다. 부품 CSS는 역할 이름만 쓰고 색 값을 적지 않습니다(적으면 검사가 빨강).",
  steps: [
    "명세 01-테마 2절 표에 역할 이름과 뜻을 더합니다.",
    "뽑는 규칙을 정합니다 — 어느 척도 단계에서, 어느 바탕과 대비 몇 이상인지(대비 줄을 함께 더함).",
    "굳힌 테마 넷(웹 · 어드민 × 라이트 · 다크)의 값을 정합니다.",
    "pnpm themes:build · pnpm contract:kui(역할 이름이 모든 테마에 같은지) · pnpm check:theme(고르지 않은 432색 × 두 모드에서 어색한 곳 0)를 돌립니다.",
    "사람이 그림으로 판정한 뒤 부 판을 올립니다.",
  ],
}

/** ⑦ 근거 줄 — [파일, 줄(첫 줄 또는 「첫-끝」), 그 줄에 있어야 하는 낱말] · 절 끝에 작은 글로. check:usage ⑧이 파일 · 줄 · 낱말을 대조 */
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
  { file: "docs/부품-목록.md", line: "4", word: "정규 부품 114" },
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
  { file: "docs/명세/01-테마.md", line: "8", word: "굳힌 테마" },
  { file: "docs/명세/01-테마.md", line: "12-19", word: "상태 회색" },
  { file: "docs/명세/01-테마.md", line: "27", word: "채도 52" },
  { file: "docs/명세/01-테마.md", line: "31", word: "R6" },
  { file: "docs/명세/01-테마.md", line: "40", word: "외부 근거 없음" },
  { file: "docs/명세/01-테마.md", line: "44", word: "overrides" },
  { file: "components/theme/generate.ts", line: "470-491", word: "4.5" },
  { file: "components/theme/create-theme.ts", line: "64-68", word: "allow" },
  { file: "scripts/contract-kui.mjs", line: "454-467", word: "색 역할 이름" },
  { file: "scripts/check-theme.mjs", line: "1-2", word: "432색" },
]

/** ⑧ 새 부품을 만드는 자리(결정 104 ③) */
export const NEW_PART: readonly string[] = [
  "프로젝트를 시작하기 전에 요구사항을 디자인 시스템에서 한 번 훑어 모자란 부품을 찾습니다.",
  "새 디자인 · 부품은 디자인 시스템에서 먼저 만들고 판을 올려 씁니다(명세 → 부품 → 견본 → 시험 → 판정).",
  "급하면 프로젝트에서 먼저 만들되, 반드시 디자인 시스템으로 역반영합니다. 프로젝트의 사본을 원본으로 삼지 않습니다.",
]

/** ⑧ 판 올리기 — 주.부.수(Semantic Versioning 2.0.0) */
export const VERSION_RULES: readonly { part: string; when: string }[] = [
  {
    part: "주(앞자리)",
    when: "깨는 바꿈 — 속성 이름 · 뜻이 바뀌거나 부품을 없앰",
  },
  { part: "부(가운데)", when: "새 부품 · 새 속성 — 쓰던 코드는 그대로 돎" },
  { part: "수(끝자리)", when: "고침 — 모양 · 동작의 결함을 바로잡음" },
]
export const DEPRECATE: readonly string[] = [
  "첫 단계: 부 판에서 「없앨 예정」으로 표시합니다 — 개발 중 경고와 대신 쓸 부품을 알립니다.",
  "둘째 단계: 다음 주 판에서 없앱니다.",
]
