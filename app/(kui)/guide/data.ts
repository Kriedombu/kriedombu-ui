// 한 페이지 설명(/guide)의 글 — 액션플랜-디자인시스템 D4 「한 페이지 설명(사장님 · 개발자 · 디자이너)」
// 값(토큰 수 · 색)은 여기 적지 않는다 — 페이지가 tokens.json(kriedombu-ui/tokens.json)과 그려진 테마에서 읽는다. 여기는 이름 · 풀이 · 순서뿐
// 이름(토큰 · 색 역할 · 부품 slug)과 코드 토막의 import는 pnpm check:usage가 계약 · 대장과 대조한다
// Node가 바로 읽게(형 지우기) 형만 적고 다른 파일을 부르지 않는다

export type GuideSection = { id: string; title: string }

/** 절 차례 — 위에서부터 ①-⑧ */
export const SECTIONS: readonly GuideSection[] = [
  { id: "what", title: "1. 무엇인가" },
  { id: "tokens", title: "2. 토큰" },
  { id: "theme", title: "3. 테마" },
  { id: "layers", title: "4. 층별 부품" },
  { id: "layout", title: "5. 배치 규칙" },
  { id: "use", title: "6. 쓰는 법" },
  { id: "new-part", title: "7. 새 부품이 필요할 때" },
  { id: "version", title: "8. 판 올리기" },
]

/** 맨 위 「누가 무엇을 보면 되나」 — 사람마다 볼 절 */
export const AUDIENCE: readonly {
  who: string
  what: string
  sections: readonly string[]
}[] = [
  {
    who: "사장님",
    what: "무엇을 만들었고 얼마나 되었는지, 판을 어떻게 올리는지",
    sections: ["what", "layers", "version"],
  },
  {
    who: "개발자",
    what: "설치와 부르는 법, 새 부품을 만드는 순서 — 부품마다의 「쓰는 법」은 부품 목차의 각 페이지 머리",
    sections: ["use", "new-part", "layers"],
  },
  {
    who: "디자이너",
    what: "색 · 글 · 간격 · 모서리 · 밀도 · 움직임 값과 테마, 배치 규칙",
    sections: ["tokens", "theme", "layout"],
  },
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
    title: "1. 설치 — 패키지와 피어 8개(next는 Next 앱만) · Tailwind PostCSS",
    kind: "sh",
    lang: "bash",
    note: "피어는 패키지가 시험한 판 그대로 맞춥니다. 묶음 파일(tgz)로 받을 때는 kriedombu-ui 자리에 파일 경로를 적습니다.",
    code: `pnpm add kriedombu-ui @heroui/react@3.2.6 @heroui/styles@3.2.6 react@19.2.8 react-dom@19.2.8 react-aria@3.52.1 react-aria-components@1.21.1 tailwindcss@4.3.3 next@16.4.5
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
    title: "4. 앱 CSS — 층 → Tailwind → HeroUI → 패키지 → 테마 순서",
    kind: "css",
    lang: "css",
    code: `@import "kriedombu-ui/layers.css";
@import "tailwindcss";
@import "@heroui/styles";
@import "kriedombu-ui/styles.css";
@import "kriedombu-ui/theme/darren-web.css";`,
  },
  {
    id: "root",
    title:
      "5. 뿌리 레이아웃(Next) — html 속성 · ThemeScript · NextRouter 한 번 · 글꼴",
    kind: "js",
    lang: "tsx",
    note: "패키지는 글꼴 이름(Pretendard)만 적습니다 — 글꼴 파일은 앱이 pretendard 패키지의 dynamic-subset CSS 등으로 싣습니다. data-density(compact · regular · roomy) · data-radius(base · up)가 앱의 기본 밀도 · 모서리입니다.",
    code: `import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css"
import "./globals.css"
import { ThemeScript, Toaster } from "kriedombu-ui"
import { NextRouter, RouteAnnouncer } from "kriedombu-ui/next"

const THEME = { storageKey: "my-theme", colors: { light: "#ffffff", dark: "#12140f" } }

<html lang="ko" data-theme="light" data-density="compact" data-radius="up" className="light" suppressHydrationWarning>
  <head>
    <ThemeScript config={THEME} />
  </head>
  <body>
    <NextRouter>
      {children}
      <RouteAnnouncer />
      <Toaster />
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
]

/** ⑦ 새 부품이 필요할 때(결정 104 ③) */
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
