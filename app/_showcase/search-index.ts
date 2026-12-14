// 문서 검색 색인 — 빌드 때 한 번 만든다(컴포넌트 · 템플릿 · 글 문서의 페이지와 절). 서버에서만
import { DOC_CONTENT } from "./doc-area"
import { manifestsOf } from "./manifest"
import {
  AREAS,
  COMPONENTS,
  DOC_PAGES,
  TEMPLATES,
  componentHref,
  docHref,
  firstName,
  templateHref,
} from "./site"
import { TEMPLATE_DOCS } from "./templates-data"

export type SearchKind =
  "컴포넌트" | "템플릿" | "시작하기" | "파운데이션" | "패턴" | "가이드라인"
export type SearchEntry = {
  kind: SearchKind
  title: string
  /** 한글 이름(컴포넌트 · 템플릿) */
  sub?: string
  /** 상위 분류 경로(「컴포넌트 › 버튼」) */
  path: string
  desc?: string
  href: string
  /** 별칭 — 한 행에 묶인 다른 이름 · 대신하는 HeroUI 이름 · 업계 이름 */
  alias: string[]
}

/** 업계에서 부르는 다른 이름 → 컴포넌트 slug(쇼케이스 데이터 — 패키지 매니페스트 필드로 올리지 않음) */
const INDUSTRY: Record<string, readonly string[]> = {
  "confirm-dialog": ["Modal", "Dialog", "AlertDialog", "모달"],
  "form-dialog": ["Modal", "Dialog", "모달"],
  switch: ["Toggle", "토글"],
  "status-badge": ["Chip", "Badge", "Tag", "칩", "배지"],
  menu: ["Dropdown", "DropdownMenu", "드롭다운"],
  select: ["Dropdown", "Listbox", "드롭다운"],
  toast: ["Snackbar", "Notification", "스낵바"],
  disclosure: ["Accordion", "Collapse", "아코디언"],
  "data-table": ["Table", "Grid", "표"],
  field: ["Input", "TextField", "TextInput", "입력"],
  "side-nav": ["Sidebar", "사이드바"],
  "top-nav": ["Navbar", "Header", "내비게이션 바"],
  "busy-mark": ["Spinner", "Loader", "스피너"],
  skeleton: ["Placeholder", "Shimmer"],
  drawer: ["Sheet", "SidePanel", "시트"],
  "segmented-control": ["ButtonGroup", "ToggleGroup"],
  meter: ["Gauge", "게이지"],
  progress: ["ProgressBar", "Loading"],
  tooltip: ["Hint", "툴팁"],
  "combo-box": ["Autocomplete", "자동 완성"],
}

const AREA_LABEL = Object.fromEntries(AREAS.map((a) => [a.key, a.label]))

let cache: SearchEntry[] | undefined
export function searchIndex(): SearchEntry[] {
  if (cache) return cache
  const out: SearchEntry[] = []
  for (const p of COMPONENTS) {
    const ms = manifestsOf(p)
    const names = p.name.split(" · ").map((n) => n.replace(/\*$/, ""))
    out.push({
      kind: "컴포넌트",
      title: firstName(p),
      sub: p.title,
      path: `컴포넌트 › ${p.group}`,
      desc: ms.find((m) => m.name === firstName(p))?.summary ?? ms[0]?.summary,
      href: componentHref(p.slug),
      alias: [
        ...new Set([
          ...names.slice(1),
          ...ms.flatMap((m) => m.replaces?.heroui ?? []),
          ...(INDUSTRY[p.slug] ?? []),
        ]),
      ].filter((a) => a !== firstName(p)),
    })
  }
  for (const [i, p] of TEMPLATES.entries()) {
    const t = TEMPLATE_DOCS[i]
    out.push({
      kind: "템플릿",
      title: t.name,
      sub: p.title,
      path: `템플릿 › ${t.kind}`,
      desc: t.when.replace(/`/g, ""),
      href: templateHref(p.slug),
      alias: p.name
        .split(" · ")
        .slice(1)
        .map((n) => n.replace(/\*$/, "")),
    })
  }
  for (const area of Object.keys(DOC_PAGES) as (keyof typeof DOC_PAGES)[]) {
    const kind = AREA_LABEL[area] as SearchKind
    for (const d of DOC_PAGES[area]) {
      const content = DOC_CONTENT[area][d.slug]?.()
      if (!content) continue
      const href = docHref(area, d.slug)
      out.push({
        kind,
        title: d.label,
        path: kind,
        desc: content.description,
        href,
        alias: [],
      })
      for (const s of content.toc)
        out.push({
          kind,
          title: s.label,
          path: `${kind} › ${d.label}`,
          href: `${href}#${s.id}`,
          alias: [],
        })
    }
  }
  cache = out
  return out
}
