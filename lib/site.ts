// 견본 앱의 사이트 값은 이 파일 한 곳에만 둔다.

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
  name: "kriedombu-ui 견본",
  description: "웹과 어드민이 같이 쓰는 디자인 시스템의 부품 견본",
  // 프리셋 고르기 — 대장(lib/presets/registry.json)의 id 한 줄. 템플릿 화면(첫 화면 · /kit · /sample · 404)이
  // 그 프리셋의 테마 블록(app/presets.css) · 머리글 · 바닥글 변형(components/presets)으로 그려진다 (backlog 30 · B39)
  preset: "base",
  nav: [{ title: "부품", href: "/" }],
  cta: { label: "부품 보기", href: "/" },
  footer: { company: "크리돔부", links: [] },
}
