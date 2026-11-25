// 사이트 값은 이 파일 한 곳에만 둔다. 파생 레포에서 전부 교체한다 (자리표시 값).

export type NavItem = {
  title: string
  href: string
  /** 아이콘 이름(components/site/nav-icons.tsx) — 아이콘 + 글자 탭 머리글(앱형)만 그린다 */
  icon?: string
  /** 한 칸만 강조색 글자 — 띠형 머리글만 그린다(가장 중요한 메뉴 하나) */
  emphasis?: boolean
}

export type SiteConfig = {
  name: string
  description: string
  /** 프리셋 — lib/presets/registry.json의 id. 테마(색 · 모서리 · 글꼴) + 머리글 · 바닥글 배치가 바뀐다 */
  preset: string
  nav: NavItem[]
  cta: { label: string; href: string }
  /** 머리글 검색(GET 폼) — 결과 화면 주소 · 접근 이름 · 칸 안내. 검색이 없는 사이트는 지우면 머리글에서 빠진다 */
  search?: { action: string; label: string; placeholder: string }
  footer: { company: string; links: NavItem[] }
}

export const siteConfig: SiteConfig = {
  name: "사이트 이름",
  description: "사이트 설명 — 파생 레포에서 교체",
  // 프리셋 고르기 — 대장(lib/presets/registry.json)의 id 한 줄. 템플릿 화면(첫 화면 · /kit · /sample · 404)이
  // 그 프리셋의 테마 블록(app/presets.css) · 머리글 · 바닥글 변형(components/presets)으로 그려진다 (backlog 30 · B39)
  preset: "base",
  // 템플릿의 메뉴 · 검색은 부품 견본(/kit)을 가리킨다 — 레이아웃 게이트가 서랍 메뉴의 링크로 실제 페이지를 옮겨 다니며
  // 닫힘 · 지금 있는 곳을 잰다(없는 페이지는 새로 불러와 잴 수 없다). 잎에서 교체 — 잔재 검사(잎 모드)가 /kit을 막는다
  nav: [
    { title: "부품 견본", href: "/kit" },
    { title: "메뉴", href: "/kit/nav" },
  ],
  cta: { label: "시작하기", href: "/contact" },
  search: {
    action: "/kit/search",
    label: "사이트 검색",
    placeholder: "검색어를 입력하세요",
  },
  footer: {
    company: "회사명",
    links: [
      { title: "이용약관", href: "/terms" },
      { title: "개인정보 처리방침", href: "/privacy" },
    ],
  },
}
