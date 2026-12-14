import { readFileSync } from "node:fs"
import path from "node:path"
import type { Metadata } from "next"

import { OverviewPage } from "kriedombu-ui"

import EXAMPLES from "@/examples/examples.json"
import { SCREENS } from "../../(sample)/_sample/registry"
import { LAYERS } from "../../(kui)/parts/layers"
import { PARTS } from "../../(kui)/parts/registry"
import { ShowcaseBody, type ExampleCard, type Counts } from "./body"

export const metadata: Metadata = { title: "kriedombu-ui — 디자인 시스템" }

/** 예제 페이지가 쓰는 패키지 컴포넌트 — 그 파일의 import에서 읽는다(손으로 적지 않음). 템플릿 자신 · 배치(Stack · Row · Columns)는 뺀다 */
const LAYOUT = new Set(["Stack", "Row", "Columns"])
function usedParts(slug: string, template: string): string[] {
  const src = readFileSync(
    path.join(process.cwd(), "examples", `${slug}.tsx`),
    "utf8"
  )
  const names = [
    ...src.matchAll(/import\s*\{([^}]*)\}\s*from\s*"kriedombu-ui"/g),
  ]
    .flatMap((m) => m[1].split(","))
    .map((s) => s.trim())
    .filter((s) => s && !s.startsWith("type "))
  return names.filter((n) => n !== template && !LAYOUT.has(n))
}

/** 공개 미리보기 첫 화면(결정 203) — 일반 빌드에서는 / 가 이 페이지(next.config rewrites) · 검토 모드의 / 는 판정 목차 그대로 */
export default function ShowcasePage() {
  const rows = [...PARTS, ...SCREENS]
  const counts: Counts = {
    parts: PARTS.length,
    pageTemplates: EXAMPLES.pages.length,
    frameTemplates: EXAMPLES.frames.length,
    examples: EXAMPLES.pages.length,
    layers: LAYERS.map((l) => ({
      name: l.name,
      en: l.en,
      count: rows.filter((r) => r.layer === l.name).length,
    })),
  }
  const examples: ExampleCard[] = EXAMPLES.pages.map((p) => ({
    slug: p.slug,
    title: p.title,
    template: p.template,
    frame: p.frame,
    parts: usedParts(p.slug, p.template),
  }))
  return (
    <OverviewPage
      width="page"
      hero={{
        eyebrow: "React 디자인 시스템",
        title: "kriedombu-ui",
        text: "디자인 규칙을 정해 두는 데서 끝나지 않고, 코드로 지키게 하는 디자인 시스템입니다. 아래 컴포넌트는 그림이 아니라 패키지 컴포넌트를 그대로 그린 것입니다.",
        primaryAction: { label: "컴포넌트 보기", href: "#gallery" },
        secondaryAction: { label: "가이드", href: "/guide" },
      }}
    >
      <ShowcaseBody counts={counts} examples={examples} />
    </OverviewPage>
  )
}
