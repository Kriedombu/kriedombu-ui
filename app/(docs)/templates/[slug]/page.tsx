import type { Metadata } from "next"
import { existsSync, readFileSync } from "node:fs"
import path from "node:path"
import { notFound } from "next/navigation"

import {
  Breadcrumb,
  Code,
  CodeBlock,
  Columns,
  Disclosure,
  PageHead,
  Panel,
  Prose,
  SectionHead,
  Stack,
  Tag,
  TextLink,
} from "kriedombu-ui"

import { apiOf, specOf } from "../../../_showcase/detail"
import { Table } from "../../../_showcase/doc-kit"
import { ExampleFrame } from "../../../_showcase/doc-live"
import { DocsPage } from "../../../_showcase/docs"
import { manifestOf } from "../../../_showcase/manifest"
import { Inline, Md, cut } from "../../../_showcase/md"
import { Rich } from "../../../_showcase/rich"
import { TEMPLATES, firstName, templateHref } from "../../../_showcase/site"
import { TEMPLATE_DOCS } from "../../../_showcase/templates-data"

type Props = { params: Promise<{ slug: string }> }

export const dynamicParams = false
export const generateStaticParams = () =>
  TEMPLATES.map((p) => ({ slug: p.slug }))

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const p = TEMPLATES.find((x) => x.slug === slug)
  return { title: p && firstName(p) }
}

const SECTIONS = [
  { id: "overview", label: "개요" },
  { id: "example", label: "예제 페이지" },
  { id: "samples", label: "샘플 화면" },
  { id: "api", label: "API" },
]

/** 템플릿 상세 — 쓸 때 · 예제 페이지(그 주소를 그대로 띄움) · 예제 파일 · 샘플 화면 · 속성. 글은 docs/templates.md · 매니페스트 */
export default async function TemplatePage({ params }: Props) {
  const { slug } = await params
  const idx = TEMPLATES.findIndex((x) => x.slug === slug)
  if (idx < 0) notFound()
  const p = TEMPLATES[idx]
  const t = TEMPLATE_DOCS[idx]
  const m = manifestOf(p)
  const api = apiOf(m, specOf(p))
  const file = path.join(process.cwd(), "examples", `${p.slug}.tsx`)
  const source = existsSync(file) ? readFileSync(file, "utf8").trimEnd() : null
  const prev = TEMPLATES[idx - 1]
  const next = TEMPLATES[idx + 1]
  // AdminFrame이 받는 것 — 셸 템플릿 표 아래 목록(docs/templates.md)
  const extra =
    t.name === "AdminFrame"
      ? cut("templates.md", "shell-frames").filter(
          (b) =>
            b.t === "list" || (b.t === "p" && b.text.includes("AdminFrame"))
        )
      : []
  return (
    <DocsPage area="templates" current={templateHref(p.slug)} toc={SECTIONS}>
      <Stack gap="section">
        <Stack gap="card">
          <Breadcrumb
            placement="page"
            items={[
              { label: "템플릿", href: "/templates" },
              {
                label: t.kind,
                href: `/templates#${t.kind === "셸 템플릿" ? "shell-frames" : "page-frames"}`,
              },
              { label: t.name },
            ]}
          />
          <PageHead
            title={t.name}
            size="display"
            originalName={{ text: p.title, lang: "ko" }}
            badge={<Tag>{t.kind}</Tag>}
            description={m?.summary}
          />
          {m?.import && <CodeBlock lang="tsx">{m.import}</CodeBlock>}
        </Stack>

        <section>
          <Stack gap="card">
            <SectionHead id="overview" title="개요" />
            <Columns count={2} kind="panel">
              <Panel title="사용할 때" headingLevel={3}>
                <Prose>
                  <p>
                    <Inline>{t.when}</Inline>
                  </p>
                </Prose>
              </Panel>
              <Panel title="쓰지 않을 때" headingLevel={3}>
                <Prose>
                  <p>
                    <Inline>{t.avoid}</Inline>
                  </p>
                </Prose>
              </Panel>
            </Columns>
            {extra.length > 0 && <Md blocks={extra} />}
            <Prose>
              <p>
                영역 이름은 템플릿이 닫았고, 너비와 간격은 열거형만 받습니다.
                액션은 데이터로 받고 버튼은 템플릿이 그립니다(
                <TextLink href="/templates#what-frames-decide">
                  템플릿이 정하는 것
                </TextLink>
                ).
              </p>
            </Prose>
          </Stack>
        </section>

        <section>
          <Stack gap="card">
            <SectionHead
              id="example"
              title="예제 페이지"
              description={
                t.kind === "셸 템플릿"
                  ? "이 셸을 쓰는 첫 페이지 템플릿의 예제 페이지입니다. 그림이 아니라 그 주소를 그대로 띄운 것입니다."
                  : "이 템플릿에 실제 내용을 넣은 한 페이지입니다. 그림이 아니라 그 주소를 그대로 띄운 것입니다."
              }
            />
            <ExampleFrame src={t.example} title={`${t.name} 예제 페이지`} />
            <Prose>
              <p>
                패키지 파일 <Code>{t.file}</Code>을 복사해 시작합니다.
              </p>
            </Prose>
            {source && (
              <Disclosure
                title={`예제 파일 · ${p.slug}.tsx ${source.split("\n").length}줄`}
              >
                <CodeBlock lang="tsx">{source}</CodeBlock>
              </Disclosure>
            )}
          </Stack>
        </section>

        <section>
          <Stack gap="item">
            <SectionHead
              id="samples"
              title="샘플 화면"
              description="이 템플릿으로 구성한 화면입니다. 새 탭에서 열립니다."
            />
            <Prose>
              <ul>
                {t.samples.map((s) => (
                  <li key={s}>
                    <TextLink href={s} isExternal>
                      {s}
                    </TextLink>
                  </li>
                ))}
              </ul>
            </Prose>
          </Stack>
        </section>

        <section>
          <Stack gap="card">
            <SectionHead
              id="api"
              title="API"
              description={`${api.count}개 속성입니다. 설명 출처: 명세 · 매니페스트(원본 JSDoc).`}
            />
            {api.groups.map((g) => (
              <Stack gap="item" key={g.name}>
                <SectionHead level={3} title={g.name} description={g.hint} />
                <Table
                  label={`${t.name} ${g.name} 속성`}
                  head={["이름", "설명", "형"]}
                  rows={g.rows.map((r) => [
                    <span key="n">
                      <Code>{r.name}</Code>
                      {r.required ? " 필수" : ""}
                    </span>,
                    r.desc ? <Rich key="d">{r.desc[0]}</Rich> : "—",
                    <Code key="t">{r.type}</Code>,
                  ])}
                />
              </Stack>
            ))}
          </Stack>
        </section>

        <Prose>
          <p>
            {prev && (
              <>
                이전:{" "}
                <TextLink href={templateHref(prev.slug)}>
                  {firstName(prev)}
                </TextLink>
              </>
            )}
            {prev && next && " · "}
            {next && (
              <>
                다음:{" "}
                <TextLink href={templateHref(next.slug)}>
                  {firstName(next)}
                </TextLink>
              </>
            )}
          </p>
        </Prose>
      </Stack>
    </DocsPage>
  )
}
