// 문서 사이트(쇼케이스 재설계 — 설계 2판 1절)의 사이트맵 — 영역 여섯 · 영역마다 문서 목록. 헤더 주 메뉴 · 문서 사이드바 · 드로어 영역 메뉴가 함께 읽는다.
// 서버에서만 부른다(레지스트리가 데모를 늦게 불러오는 함수를 품고 있어 브라우저 번들에 넣지 않음) — 셸에는 다 만든 값만 넘긴다
import type { SiteFrameSectionNav } from "kriedombu-ui"

import { PARTS, type Part } from "../(kui)/parts/registry"

export type AreaKey =
  | "get-started"
  | "foundations"
  | "components"
  | "patterns"
  | "templates"
  | "guidelines"

/** 헤더 주 메뉴 여섯 — 「개요」는 로고 링크가 맡는다(설계 1-1) */
export const AREAS: readonly { key: AreaKey; href: string; label: string }[] = [
  { key: "get-started", href: "/get-started", label: "시작하기" },
  { key: "foundations", href: "/foundations", label: "파운데이션" },
  { key: "components", href: "/components", label: "컴포넌트" },
  { key: "patterns", href: "/patterns", label: "패턴" },
  { key: "templates", href: "/templates", label: "템플릿" },
  { key: "guidelines", href: "/guidelines", label: "가이드라인" },
]

/** 문서 한 장 — 영역 아래 하위 페이지(경로의 마지막 조각 · 없으면 영역 첫 페이지) */
export type DocPage = { slug: string; label: string }

/** 글 문서 영역의 하위 페이지(설계 1-1) — 내용은 5단계에서 채운다 */
export const DOC_PAGES: Record<
  "get-started" | "foundations" | "patterns" | "guidelines",
  readonly DocPage[]
> = {
  "get-started": [
    { slug: "", label: "소개" },
    { slug: "install", label: "설치" },
    { slug: "theming", label: "테마 적용" },
    { slug: "checks", label: "검사 도구" },
    { slug: "ai-agents", label: "AI 에이전트" },
    { slug: "support", label: "지원 · 버전" },
  ],
  foundations: [
    { slug: "", label: "색" },
    { slug: "typography", label: "타이포그래피" },
    { slug: "spacing", label: "간격" },
    { slug: "radius", label: "Radius" },
    { slug: "density", label: "밀도" },
    { slug: "motion", label: "모션" },
  ],
  patterns: [
    { slug: "", label: "간격은 부모가 쥠" },
    { slug: "card-grid", label: "카드 그리드" },
    { slug: "columns", label: "열 나눔" },
    { slug: "compound", label: "컴파운드 컴포넌트" },
    { slug: "forms", label: "폼" },
    { slug: "lists", label: "목록" },
    { slug: "filters", label: "필터" },
    { slug: "empty-states", label: "빈 상태" },
    { slug: "errors", label: "오류" },
    { slug: "lint", label: "컴포지션 린트" },
  ],
  guidelines: [
    { slug: "", label: "접근성" },
    { slug: "principles", label: "설계 원칙" },
    { slug: "standards", label: "정한 기준" },
    { slug: "writing", label: "문구" },
    { slug: "contributing", label: "기여" },
  ],
}

export const docHref = (area: AreaKey, slug: string) =>
  slug ? `/${area}/${slug}` : `/${area}`

/** 컴포넌트 · 템플릿 행의 첫 이름(「Popover · Menu」 → Popover) */
export const firstName = (p: Part) => p.name.split(" · ")[0].replace(/\*$/, "")

const isTemplate = (p: Part) => p.group === "템플릿"
export const COMPONENTS = PARTS.filter((p) => !isTemplate(p))
export const TEMPLATES = PARTS.filter(isTemplate)

/** 컴포넌트 기능 그룹(레지스트리 순서) */
export const COMPONENT_GROUPS: readonly { name: string; items: Part[] }[] =
  COMPONENTS.reduce<{ name: string; items: Part[] }[]>((gs, p) => {
    const g = gs.find((x) => x.name === p.group)
    if (g) g.items.push(p)
    else gs.push({ name: p.group, items: [p] })
    return gs
  }, [])

export const componentHref = (slug: string) => `/components/${slug}`
export const templateHref = (slug: string) => `/templates/${slug}`

/** 영역마다 문서 메뉴 — 넓으면 문서 사이드바, 좁으면 SiteFrame 드로어(sectionNav) */
export function sectionNavs(): Record<AreaKey, SiteFrameSectionNav> {
  const docs = (area: keyof typeof DOC_PAGES, label: string) => ({
    label,
    groups: [
      {
        items: DOC_PAGES[area].map((d) => ({
          href: docHref(area, d.slug),
          label: d.label,
        })),
      },
    ],
  })
  return {
    "get-started": docs("get-started", "시작하기"),
    foundations: docs("foundations", "파운데이션"),
    components: {
      label: "컴포넌트",
      groups: [
        { items: [{ href: "/components", label: "모든 컴포넌트" }] },
        ...COMPONENT_GROUPS.map((g) => ({
          label: g.name,
          items: g.items.map((p) => ({
            href: componentHref(p.slug),
            label: firstName(p),
          })),
        })),
      ],
    },
    patterns: docs("patterns", "패턴"),
    templates: {
      label: "템플릿",
      groups: [
        {
          items: [
            { href: "/templates", label: "템플릿 선택" },
            ...TEMPLATES.map((p) => ({
              href: templateHref(p.slug),
              label: firstName(p),
            })),
            { href: "/templates#showcase", label: "활용 사례" },
          ],
        },
      ],
    },
    guidelines: docs("guidelines", "가이드라인"),
  }
}
