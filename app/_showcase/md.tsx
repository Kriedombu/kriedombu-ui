// 패키지 문서(docs/*.md)를 문서 사이트 페이지로 — 글은 지어내지 않고 문서 그대로, 그리는 것은 패키지 컴포넌트(SectionHead · Prose · CodeBlock · Code · TextLink).
// 한 문서를 여러 페이지에 나눠 싣는다(MD_PAGES). 문서 안 링크(./checks.md#composition-lint)는 그 절을 실은 페이지 주소로 바꾼다.
// 서버에서만(빌드 때 파일을 읽음)
import { readFileSync } from "node:fs"
import path from "node:path"
import { Fragment, type ReactNode } from "react"

import {
  Code,
  CodeBlock,
  Prose,
  ScrollShadow,
  SectionHead,
  Stack,
  TextLink,
  type AnchorNavItem,
} from "kriedombu-ui"

export const REPO = "https://github.com/Kriedombu/kriedombu-ui-readme-preview"

type Item = { text: string; children: Block[] }
export type Block =
  | { t: "h"; level: number; text: string; id: string }
  | { t: "p"; text: string }
  | { t: "list"; ordered: boolean; items: Item[] }
  | { t: "code"; lang: string; code: string }
  | { t: "table"; head: string[]; rows: string[][] }

/** GitHub와 같은 제목 앵커 — 소문자 · 글자 · 숫자 · 한글 · 붙임표만, 빈칸은 붙임표 */
export const slugOf = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9가-힣 _-]/g, "")
    .trim()
    .replace(/ /g, "-")

const cells = (line: string) =>
  line
    .trim()
    .replace(/^\||\|$/g, "")
    .split(/(?<!\\)\|/)
    .map((c) => c.trim().replace(/\\\|/g, "|"))

function parse(src: string): Block[] {
  const lines = src.replace(/\r/g, "").split("\n")
  const out: Block[] = []
  let i = 0
  const isList = (l: string) => /^(-|\d+\.) /.test(l)
  while (i < lines.length) {
    const l = lines[i]
    if (!l.trim()) {
      i++
      continue
    }
    const fence = l.match(/^```(\w*)/)
    if (fence) {
      const code: string[] = []
      i++
      while (i < lines.length && !lines[i].startsWith("```"))
        code.push(lines[i++])
      i++
      out.push({ t: "code", lang: fence[1] || "text", code: code.join("\n") })
      continue
    }
    const h = l.match(/^(#{1,4}) (.+)$/)
    if (h) {
      const text = h[2].trim()
      out.push({ t: "h", level: h[1].length, text, id: slugOf(text) })
      i++
      continue
    }
    if (
      l.startsWith("|") &&
      /^\|[\s:|-]+\|$/.test(lines[i + 1]?.trim() ?? "")
    ) {
      const head = cells(l)
      const rows: string[][] = []
      i += 2
      while (i < lines.length && lines[i].startsWith("|"))
        rows.push(cells(lines[i++]))
      out.push({ t: "table", head, rows })
      continue
    }
    if (isList(l)) {
      const ordered = /^\d/.test(l)
      const items: Item[] = []
      while (
        i < lines.length &&
        (isList(lines[i]) || /^ {2,}\S/.test(lines[i]))
      ) {
        if (isList(lines[i])) {
          items.push({
            text: lines[i].replace(/^(-|\d+\.) /, ""),
            children: [],
          })
          i++
        } else {
          const sub: string[] = []
          while (i < lines.length && /^ {2,}\S/.test(lines[i]))
            sub.push(lines[i++].replace(/^ {2,3}/, ""))
          items[items.length - 1].children = parse(sub.join("\n"))
        }
      }
      out.push({ t: "list", ordered, items })
      continue
    }
    const para: string[] = []
    while (
      i < lines.length &&
      lines[i].trim() &&
      !/^(#{1,4} |```|\|)/.test(lines[i]) &&
      !isList(lines[i])
    )
      para.push(lines[i++].trim())
    out.push({ t: "p", text: para.join(" ") })
  }
  return out
}

const cache = new Map<string, Block[]>()
export function load(file: string): Block[] {
  let b = cache.get(file)
  if (!b) {
    b = parse(readFileSync(path.join(process.cwd(), "docs", file), "utf8"))
    cache.set(file, b)
  }
  return b
}

/** 제목 id에서 같은 · 더 높은 단계의 다음 제목 앞까지. omit = 빼는 아래 절, shift = 제목 단계를 올림(h3 절을 페이지의 h2로) */
export function cut(
  file: string,
  id: string,
  { omit = [], shift = 0 }: { omit?: readonly string[]; shift?: number } = {}
): Block[] {
  const all = load(file)
  const at = all.findIndex((b) => b.t === "h" && b.id === id)
  if (at < 0) throw new Error(`${file}에 #${id} 없음`)
  const top = (all[at] as { level: number }).level
  const out: Block[] = []
  let skip = 0
  for (let i = at; i < all.length; i++) {
    const b = all[i]
    if (b.t === "h") {
      if (i > at && b.level <= top) break
      if (skip && b.level <= skip) skip = 0
      if (omit.includes(b.id)) skip = b.level
    }
    if (skip) continue
    out.push(b.t === "h" ? { ...b, level: b.level - shift } : b)
  }
  return out
}

/** 첫 h2 앞의 머리 글(h1은 뺌) */
export function lead(file: string): Block[] {
  const all = load(file)
  const end = all.findIndex((b) => b.t === "h" && b.level === 2)
  return all.slice(0, end < 0 ? all.length : end).filter((b) => b.t !== "h")
}

/** 문서를 어느 페이지에 싣나 — [페이지 주소, 문서, 싣는 절(제목 id) | "lead", 빼는 아래 절, 제목 올림] */
type Slice = {
  href: string
  file: string
  id: string
  omit?: readonly string[]
  shift?: number
}
const S = (
  href: string,
  file: string,
  ids: readonly string[],
  extra: { omit?: readonly string[]; shift?: number } = {}
): Slice[] => ids.map((id) => ({ href, file, id, ...extra }))
export const MD_PAGES: readonly Slice[] = [
  ...S("/get-started", "intro.md", [
    "lead",
    "system-overview",
    "scale",
    "glossary",
  ]),
  ...S("/get-started/install", "getting-started.md", [
    "lead",
    "requirements",
    "1-install",
    "2-postcss",
    "3-prevent-duplicate-installs",
    "4-app-css",
    "5-root-layout",
  ]),
  ...S("/get-started/theming", "theming.md", ["create-your-theme", "scope"]),
  ...S("/get-started/checks", "checks.md", [
    "lead",
    "composition-lint",
    "composition-check",
    "render-check",
  ]),
  ...S("/get-started/ai-agents", "ai-agents.md", [
    "lead",
    "component-manifest",
    "example-pages",
    "sample-app-agentsmd",
    "claude-code-hooks",
  ]),
  ...S("/get-started/support", "support.md", ["browsers", "versioning"]),
  ...S("/patterns", "composition.md", [
    "parents-own-spacing",
    "dont-wrap-panels-in-content-width-containers",
  ]),
  ...S("/patterns/card-grid", "composition.md", ["card-grid"]),
  ...S("/patterns/columns", "composition.md", ["column-splits"], {
    omit: ["filter-column-and-filter-drawer"],
  }),
  ...S("/patterns/compound", "composition.md", [
    "use-compound-components-by-name",
  ]),
  ...S("/patterns/forms", "composition.md", ["app-helpers"]),
  ...S(
    "/patterns/filters",
    "composition.md",
    ["filter-column-and-filter-drawer"],
    {
      shift: 1,
    }
  ),
  ...S("/patterns/errors", "getting-started.md", ["6-error-screens"], {
    shift: 1,
  }),
  ...S("/templates", "templates.md", ["what-frames-decide"]),
  ...S("/guidelines", "support.md", ["accessibility"], { shift: 1 }),
  ...S("/guidelines/principles", "intro.md", ["design-principles"], {
    shift: 1,
  }),
  ...S("/guidelines/writing", "theming.md", ["customize-ui-copy"]),
  ...S("/guidelines/contributing", "development.md", [
    "lead",
    "more-references",
  ]),
]

const blocksOf = (s: Slice): Block[] =>
  s.id === "lead" ? lead(s.file) : cut(s.file, s.id, s)

/** 그 페이지에 싣는 문서 블록 — 절 하나만이면 id를 준다 */
export function mdFor(href: string, id?: string): Block[] {
  const slices = MD_PAGES.filter((s) => s.href === href && (!id || s.id === id))
  if (!slices.length)
    throw new Error(`${href}${id ? `#${id}` : ""}에 실을 문서 없음`)
  // 절을 올려 실은 페이지에서 그 절의 제목(이제 h1 자리)은 페이지 제목이 맡는다
  return slices.flatMap(blocksOf).filter((b) => !(b.t === "h" && b.level < 2))
}

/** 문서 · 앵커 → 그 절을 실은 페이지 주소 */
let owners: Map<string, string> | undefined
function ownerOf(file: string, anchor: string): string | undefined {
  if (!owners) {
    owners = new Map()
    for (const s of MD_PAGES) {
      if (!owners.has(s.file)) owners.set(s.file, s.href)
      for (const b of blocksOf(s))
        if (b.t === "h" && !owners.has(`${s.file}#${b.id}`))
          owners.set(
            `${s.file}#${b.id}`,
            b.level < 2 ? s.href : `${s.href}#${b.id}`
          )
    }
  }
  return anchor ? owners.get(`${file}#${anchor}`) : owners.get(file)
}

/** 문서 안 링크 → 사이트 주소. 사이트에 싣지 않은 문서 · 변경 기록은 공개 저장소로 */
export function hrefOf(url: string): { href: string; external: boolean } {
  if (/^https?:/.test(url)) return { href: url, external: true }
  if (url.startsWith("#")) return { href: url, external: false }
  const m = url.match(/^(\.\.?)\/([^#]+)(?:#(.*))?$/)
  if (!m) return { href: url, external: false }
  const [, dots, file, anchor = ""] = m
  if (dots === "..")
    return {
      href: `${REPO}/blob/main/${file}${anchor && `#${anchor}`}`,
      external: true,
    }
  const own = ownerOf(file, anchor) ?? (anchor ? undefined : ownerOf(file, ""))
  if (own) return { href: own, external: false }
  return {
    href: `${REPO}/blob/main/docs/${file}${anchor && `#${anchor}`}`,
    external: true,
  }
}

/** 줄 안 서식 — `코드` · **굵게** · [링크](주소) */
export function Inline({ children }: { children: string }): ReactNode {
  return children
    .split(/(`[^`]+`|\*\*[^*]+\*\*|\[[^\]]+\]\([^)\s]+\))/)
    .map((t, i) => {
      if (i % 2 === 0) return <Fragment key={i}>{t}</Fragment>
      if (t.startsWith("`")) return <Code key={i}>{t.slice(1, -1)}</Code>
      if (t.startsWith("**"))
        return (
          <strong key={i}>
            <Inline>{t.slice(2, -2)}</Inline>
          </strong>
        )
      const [, text, url] = t.match(/^\[([^\]]+)\]\(([^)]+)\)$/)!
      const { href, external } = hrefOf(url)
      return (
        <TextLink key={i} href={href} isExternal={external || undefined}>
          {text.replace(/`/g, "")}
        </TextLink>
      )
    })
}

/** 문서 표 — 좁으면 가로로 스크롤(넘칠 때만 Tab이 서는 영역). 첫 칸은 행 머리 */
export function DocTable({
  label,
  head,
  rows,
}: {
  label: string
  head: readonly ReactNode[]
  rows: readonly (readonly ReactNode[])[]
}) {
  return (
    <ScrollShadow label={label}>
      <table className="sc-table">
        <thead>
          <tr>
            {head.map((h, i) => (
              <th key={i} scope="col">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              {r.map((c, j) =>
                j === 0 ? (
                  <th key={j} scope="row">
                    {c}
                  </th>
                ) : (
                  <td key={j}>{c}</td>
                )
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </ScrollShadow>
  )
}

function Flow({ blocks, label }: { blocks: Block[]; label: string }) {
  return blocks.map((b, i) => {
    if (b.t === "p")
      return (
        <p key={i}>
          <Inline>{b.text}</Inline>
        </p>
      )
    if (b.t === "list") {
      const L = b.ordered ? "ol" : "ul"
      return (
        <L key={i}>
          {b.items.map((it, j) => (
            <li key={j}>
              <Inline>{it.text}</Inline>
              {it.children.length > 0 && (
                <Flow blocks={it.children} label={label} />
              )}
            </li>
          ))}
        </L>
      )
    }
    if (b.t === "table")
      return (
        <DocTable
          key={i}
          label={`${label} 표`}
          head={b.head.map((c, j) => (
            <Inline key={j}>{c}</Inline>
          ))}
          rows={b.rows.map((r) =>
            r.map((c, k) => <Inline key={k}>{c}</Inline>)
          )}
        />
      )
    if (b.t === "code")
      return (
        <pre key={i}>
          <code>{b.code}</code>
        </pre>
      )
    return null
  })
}

/** 블록을 그린다 — 제목 · 코드는 제 컴포넌트, 그 사이 글 · 목록 · 표는 Prose 한 덩어리. after = 그 제목 절 끝에 끼우는 실제 예(제목 id → 노드) */
export function Md({
  blocks,
  after = {},
}: {
  blocks: Block[]
  after?: Record<string, ReactNode>
}) {
  // h2 절마다 section 하나
  const sections: Block[][] = []
  for (const b of blocks) {
    if ((b.t === "h" && b.level === 2) || !sections.length) sections.push([])
    sections[sections.length - 1].push(b)
  }
  return sections.map((sec, si) => {
    const groups: ReactNode[] = []
    let run: Block[] = []
    let label = "문서"
    let open: string | undefined
    const flush = (key: string) => {
      if (!run.length) return
      groups.push(
        <Prose key={key}>
          <Flow blocks={run} label={label} />
        </Prose>
      )
      run = []
    }
    const close = (key: string) => {
      if (open && after[open])
        groups.push(<Fragment key={`${key}-after`}>{after[open]}</Fragment>)
    }
    sec.forEach((b, i) => {
      if (b.t === "h") {
        flush(`p${i}`)
        close(`c${i}`)
        open = b.id
        label = b.text.replace(/`/g, "")
        groups.push(
          <SectionHead
            key={`h${i}`}
            id={b.id}
            level={b.level === 2 ? 2 : 3}
            title={label}
          />
        )
      } else if (b.t === "table") {
        flush(`p${i}`)
        groups.push(<Flow key={`t${i}`} blocks={[b]} label={label} />)
      } else if (b.t === "code") {
        flush(`p${i}`)
        groups.push(
          <CodeBlock key={`c${i}`} lang={b.lang}>
            {b.code}
          </CodeBlock>
        )
      } else run.push(b)
    })
    flush("end")
    close("end")
    return (
      <section key={si}>
        <Stack gap="item">{groups}</Stack>
      </section>
    )
  })
}

/** 페이지 목차 — h2 제목 */
export const tocOf = (blocks: Block[]): AnchorNavItem[] =>
  blocks
    .filter((b) => b.t === "h" && b.level === 2)
    .map((b) => {
      const h = b as { id: string; text: string }
      return { id: h.id, label: h.text.replace(/`/g, "") }
    })
