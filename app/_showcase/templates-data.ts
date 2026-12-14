// 템플릿 문서의 재료 — docs/templates.md의 표 셋(셸 템플릿 · 페이지 템플릿 · 예제 페이지와 샘플 화면)을 템플릿 이름으로 묶는다. 서버에서만
import { cut, type Block } from "./md"
import { TEMPLATES, firstName } from "./site"

const tableOf = (id: string): string[][] => {
  const t = cut("templates.md", id).find((b) => b.t === "table") as
    Extract<Block, { t: "table" }> | undefined
  if (!t) throw new Error(`templates.md #${id}에 표 없음`)
  return t.rows
}
const bare = (t: string) => t.replace(/`/g, "")

export type TemplateDoc = {
  slug: string
  name: string
  title: string
  kind: "셸 템플릿" | "페이지 템플릿"
  when: string
  avoid: string
  /** 예제 페이지 주소(/examples/<slug>) */
  example: string
  /** 패키지에 든 예제 파일 */
  file: string
  /** 이 템플릿으로 구성한 샘플 화면 주소 */
  samples: string[]
}

const pick = [
  ...tableOf("shell-frames").map((r) => [...r, "셸 템플릿"]),
  ...tableOf("page-frames").map((r) => [...r, "페이지 템플릿"]),
]
const examples = tableOf("example-pages-and-sample-screens")

export const TEMPLATE_DOCS: TemplateDoc[] = TEMPLATES.map((p) => {
  const name = firstName(p)
  const row = pick.find((r) => bare(r[0]) === name)
  const ex = examples.find((r) => bare(r[0]) === name)
  if (!row || !ex) throw new Error(`docs/templates.md에 ${name} 행 없음`)
  return {
    slug: p.slug,
    name,
    title: p.title,
    kind: row[3] as TemplateDoc["kind"],
    when: row[1],
    avoid: row[2],
    example: bare(ex[1]),
    file: bare(ex[2]),
    samples: ex[3].split(",").map((s) => bare(s).trim()),
  }
})
