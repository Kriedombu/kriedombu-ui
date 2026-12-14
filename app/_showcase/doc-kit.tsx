// 문서 페이지(시작하기 · 파운데이션 · 패턴 · 템플릿 · 가이드라인)의 공용 조각 — 서버에서만(빌드 때 파일을 읽음)
import { readFileSync } from "node:fs"
import path from "node:path"
import type { ReactNode } from "react"

import {
  Code,
  CodeBlock,
  Disclosure,
  Prose,
  SectionHead,
  Stack,
  TextLink,
  type AnchorNavItem,
} from "kriedombu-ui"

import { ExScope } from "./ex-scope"
import { ALL_MANIFESTS, manifestOf } from "./manifest"
import { DocTable, Md, tocOf, type Block } from "./md"
import { PREVIEWS } from "./pv"
import {
  COMPONENTS,
  TEMPLATES,
  componentHref,
  firstName,
  templateHref,
} from "./site"

export type DocContent = {
  /** 페이지 제목 아래 한 줄 */
  description?: string
  toc: AnchorNavItem[]
  body: ReactNode
}

/** 페이지의 한 덩어리 — 문서 블록(제목은 문서의 것) 또는 제목 붙은 절 */
export type DocPart =
  | { md: Block[]; after?: Record<string, ReactNode> }
  | { id: string; title: string; description?: string; node: ReactNode }

export function compose(
  parts: readonly DocPart[],
  description?: string
): DocContent {
  return {
    description,
    toc: parts.flatMap((p) =>
      "md" in p ? tocOf(p.md) : [{ id: p.id, label: p.title }]
    ),
    body: (
      <Stack gap="section">
        {parts.map((p, i) =>
          "md" in p ? (
            <Md key={i} blocks={p.md} after={p.after} />
          ) : (
            <section key={p.id}>
              <Stack gap="item">
                <SectionHead
                  id={p.id}
                  title={p.title}
                  description={p.description}
                />
                {p.node}
              </Stack>
            </section>
          )
        )}
      </Stack>
    ),
  }
}

/** 예제 상자 — 실제 렌더(미리보기 설정을 따름) + 아래 코드(있으면) */
export function Ex({
  children,
  code,
  lang = "tsx",
  note,
}: {
  children: ReactNode
  code?: string
  lang?: string
  note?: string
}) {
  return (
    <div className="sc-ex">
      <ExScope>
        <div className="sc-ex-pv">{children}</div>
      </ExScope>
      {note && <p className="sc-ex-note">{note}</p>}
      {code && (
        <div className="sc-ex-code">
          <Disclosure title={`코드 · ${lang} ${code.split("\n").length}줄`}>
            <CodeBlock lang={lang}>{code}</CodeBlock>
          </Disclosure>
        </div>
      )}
    </div>
  )
}

/** 컴포넌트 목록의 미리보기 원본(app/_showcase/pv/card/<slug>)을 예제 상자에 */
export async function Pv({ slug, note }: { slug: string; note?: string }) {
  const entry = PREVIEWS[`card/${slug}`]
  if (!entry) throw new Error(`미리보기 원본 없음: ${slug}`)
  const { default: Comp } = await entry.load()
  return (
    <Ex note={note}>
      <Comp />
    </Ex>
  )
}

/** 컴포넌트 · 템플릿 이름 → 상세 링크(문서 글의 `Button` 같은 이름) */
const ALL_PARTS = [...COMPONENTS, ...TEMPLATES]
export function partHref(slug: string): string {
  return TEMPLATES.some((p) => p.slug === slug)
    ? templateHref(slug)
    : componentHref(slug)
}

/** 이 패턴에 쓰는 컴포넌트 — 이름(상세 링크) · 쓸 때(매니페스트 summary) */
export function PartsTable({
  slugs,
  label,
}: {
  slugs: readonly string[]
  label: string
}) {
  const rows = slugs.map((slug) => {
    const p = ALL_PARTS.find((x) => x.slug === slug)
    if (!p) throw new Error(`레지스트리에 없는 slug: ${slug}`)
    return { p, m: manifestOf(p) }
  })
  return (
    <DocTable
      label={label}
      head={["컴포넌트", "쓸 때", "쓰지 않을 때"]}
      rows={rows.map(({ p, m }) => [
        <TextLink key="n" href={partHref(p.slug)}>
          {firstName(p)}
        </TextLink>,
        m?.summary ?? p.title,
        m?.avoid ?? "—",
      ])}
    />
  )
}

/** 이름으로 매니페스트 한 건 */
export const manifestByName = (name: string) =>
  ALL_MANIFESTS.find((m) => m.name === name)

// ── 토큰(components/tokens/tokens.json — DTCG) ──
type Leaf = {
  $type: string
  $value: { value: number; unit: string } | number[] | number
}
type Tree = { [k: string]: Tree | Leaf }
const T = JSON.parse(
  readFileSync(
    path.join(process.cwd(), "components/tokens/tokens.json"),
    "utf8"
  )
) as Tree
export const DENSITIES = [
  { id: "compact", label: "촘촘" },
  { id: "regular", label: "보통" },
  { id: "roomy", label: "넉넉" },
] as const

/** 토큰 값 텍스트 — 「16px」 · 「150ms」 · 「cubic-bezier(0, 0, 0.2, 1)」 */
export function tokenText(...keys: string[]): string {
  let n: Tree | Leaf = T
  for (const k of keys) {
    n = (n as Tree)[k]
    if (!n) throw new Error(`토큰 없음: ${keys.join(".")}`)
  }
  const v = (n as Leaf).$value
  if (typeof v === "number") return String(v)
  return Array.isArray(v)
    ? `cubic-bezier(${v.join(", ")})`
    : `${v.value}${v.unit ?? ""}`
}
export const tokenNames = (...keys: string[]): string[] => {
  let n: Tree = T
  for (const k of keys) n = n[k] as Tree
  return Object.keys(n).filter((k) => !k.startsWith("$"))
}

/** 간단한 글 표 — 헤더 행 · 행(첫 칸은 행 머리) */
export const Table = DocTable

export const V = ({ children }: { children: string }) => (
  <Code>{`--kui-${children}`}</Code>
)

/** 글 목록(문장 배열 → 목록) */
export function Lines({
  items,
  ordered,
}: {
  items: readonly string[]
  ordered?: boolean
}) {
  const L = ordered ? "ol" : "ul"
  return (
    <Prose>
      <L>
        {items.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </L>
    </Prose>
  )
}
