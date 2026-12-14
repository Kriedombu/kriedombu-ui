import type { Metadata } from "next"
import { existsSync } from "node:fs"
import path from "node:path"
import { notFound } from "next/navigation"
import type { ReactNode } from "react"

import {
  Breadcrumb,
  Code,
  CodeBlock,
  Columns,
  DataTable,
  DetailList,
  Disclosure,
  EmptyState,
  Kbd,
  LinkCard,
  PageHead,
  Panel,
  Prose,
  Row,
  SectionHead,
  Stack,
  Tag,
  TextLink,
} from "kriedombu-ui"

import { DocsPage } from "../../../_showcase/docs"
import {
  apiOf,
  examplesOf,
  specOf,
  type ApiRow,
  type Example,
} from "../../../_showcase/detail"
import { ExScope } from "../../../_showcase/ex-scope"
import { ALL_MANIFESTS, manifestOf } from "../../../_showcase/manifest"
import { PREVIEWS } from "../../../_showcase/pv"
import { Rich } from "../../../_showcase/rich"
import {
  COMPONENTS,
  COMPONENT_GROUPS,
  componentHref,
  firstName,
} from "../../../_showcase/site"

type Props = { params: Promise<{ slug: string }> }

export const dynamicParams = false
export const generateStaticParams = () =>
  COMPONENTS.map((p) => ({ slug: p.slug }))

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const p = COMPONENTS.find((x) => x.slug === slug)
  return { title: p && firstName(p) }
}

/** 상세 절(설계 5-1) — 머리 → 개요 → 예제 → 사용 지침 → API → 접근성 → 이전 · 다음 */
const SECTIONS = [
  { id: "overview", label: "개요" },
  { id: "examples", label: "예제" },
  { id: "guidelines", label: "사용 지침" },
  { id: "api", label: "API" },
  { id: "accessibility", label: "접근성" },
]

/** 다른 컴포넌트 이름 → 그 상세 링크(「쓰지 않을 때」의 ButtonLink · IconButton …) */
const LINKS: [string, string][] = ALL_MANIFESTS.filter((m) => m.part?.slug)
  .map((m) => [m.name, componentHref(m.part!.slug)] as [string, string])
  .sort((a, b) => b[0].length - a[0].length)

function Linked({ text, self }: { text: string; self: string }) {
  const names = LINKS.filter(([n]) => n !== self).map(([n]) => n)
  if (!names.length) return text
  const re = new RegExp(`\\b(${names.join("|")})\\b`)
  return text.split(re).map((t, i) =>
    i % 2 ? (
      <TextLink key={i} href={LINKS.find(([n]) => n === t)![1]}>
        {t}
      </TextLink>
    ) : (
      t
    )
  )
}

/** 예제 상자 — 실제 렌더(설정이 닿게 · ExScope) + 코드(펼치기 · 복사) */
async function ExampleBox({ slug, ex }: { slug: string; ex: Example }) {
  const entry = PREVIEWS[`ex/${slug}/${ex.id}`]
  if (!entry) return null
  const { default: Comp } = await entry.load()
  const lines = ex.code.split("\n").length
  return (
    <div className="sc-ex">
      <ExScope>
        {/* 바탕 칸이 스코프 안 — 고른 테마의 바탕(설계 2-3 「미리보기 상자 안은 사이트 색이 아닙니다」) */}
        <div className="sc-ex-pv">
          <Comp />
        </div>
      </ExScope>
      <div className="sc-ex-code">
        <Disclosure title={`코드 · tsx ${lines}줄`}>
          <CodeBlock lang="tsx">{ex.code}</CodeBlock>
        </Disclosure>
      </div>
    </div>
  )
}

const typeCell = (r: ApiRow) => (
  <Stack gap="tight">
    <Code>{r.type}</Code>
    {r.def && (
      <span className="sc-src">{`기본 ${r.def.replace(/`/g, "")}`}</span>
    )}
  </Stack>
)

const descCell = (r: ApiRow) =>
  r.desc ? (
    <Stack gap="tight">
      <span>
        <Rich>{r.desc[0]}</Rich>
      </span>
      <span className="sc-src">{r.desc[1]}</span>
    </Stack>
  ) : (
    <Stack gap="tight">
      <span className="sc-gap">{`설명 없음 · ${r.prio}`}</span>
      {r.group && (
        <span className="sc-src">
          명세 묶음 줄: <Rich>{r.group}</Rich>
        </span>
      )}
    </Stack>
  )

/** 컴포넌트 상세(설계 5절 · 시안 button.html) — 예제가 아직 없는 컴포넌트는 개요 · 예제 자리에 빈 상태(예제 원본은 다음 단계에서 기능 그룹마다) */
export default async function ComponentPage({ params }: Props) {
  const { slug } = await params
  const idx = COMPONENTS.findIndex((x) => x.slug === slug)
  if (idx < 0) notFound()
  const p = COMPONENTS[idx]
  const m = manifestOf(p)
  const name = firstName(p)
  const sp = specOf(p)
  const api = apiOf(m, sp)
  const exs = examplesOf(p.slug)
  const [overview, ...rest] = exs.length ? exs : [undefined]
  const prev = COMPONENTS[idx - 1]
  const next = COMPONENTS[idx + 1]
  const groupIndex = COMPONENT_GROUPS.findIndex((g) => g.name === p.group)
  // 원본 파일(dist/…/X.d.ts → components/…/X.tsx) — 읽는 폴더를 components로 묶는다(Turbopack이 레포 전체를 서버 출력에 넣지 않게)
  const rel = (m?.path ?? "").replace(/^dist\//, "").replace(/\.d\.ts$/, ".tsx")
  const source = `components/${rel}`
  const hasSource =
    rel !== "" && existsSync(path.join(process.cwd(), "components", rel))
  const variant = sp.meaning.variant?.mean
  const variantNote = (
    m?.props as Record<string, { description?: string }> | undefined
  )?.variant?.description
  const heroui = m?.replaces?.heroui ?? []
  const [readName, ...appTodo] = sp.a11y.split(". ")

  const noExample: ReactNode = (
    <EmptyState
      variant="line"
      title="예제를 준비하고 있습니다"
      description="실제 화면에서 놓는 자리마다 예제를 붙입니다."
    />
  )

  return (
    <DocsPage area="components" current={componentHref(p.slug)} toc={SECTIONS}>
      <Stack gap="section">
        <Stack gap="card">
          <Breadcrumb
            placement="page"
            items={[
              { label: "컴포넌트", href: "/components" },
              { label: p.group, href: `/components#group-${groupIndex}` },
              { label: name },
            ]}
          />
          <PageHead
            title={name}
            size="display"
            originalName={{ text: p.title, lang: "ko" }}
            badge={<Tag>{p.layer}</Tag>}
            description={m?.summary}
          />
          <Row gap="item" isWrap>
            {hasSource && (
              <span className="sc-src">
                원본 <Code>{source}</Code>
              </span>
            )}
            <TextLink href="/get-started/support" variant="sub">
              변경 기록
            </TextLink>
          </Row>
          {m?.import && <CodeBlock lang="tsx">{m.import}</CodeBlock>}
        </Stack>

        <section>
          <Stack gap="item">
            <SectionHead
              id="overview"
              title="개요"
              description={overview?.desc}
            />
            {overview ? <ExampleBox slug={p.slug} ex={overview} /> : noExample}
          </Stack>
        </section>

        <section>
          <Stack gap="card">
            <SectionHead
              id="examples"
              title="예제"
              description={
                rest.length
                  ? "실제 화면에서 놓는 자리마다 하나씩입니다. 코드는 그대로 복사해 쓸 수 있습니다."
                  : undefined
              }
            />
            {rest.length
              ? rest.map(
                  (e) =>
                    e && (
                      <Stack gap="item" key={e.id}>
                        <SectionHead
                          id={`ex-${e.id}`}
                          level={3}
                          title={e.title}
                          description={e.desc}
                        />
                        <ExampleBox slug={p.slug} ex={e} />
                      </Stack>
                    )
                )
              : noExample}
          </Stack>
        </section>

        <section>
          <Stack gap="card">
            <SectionHead id="guidelines" title="사용 지침" />
            <Columns count={2} kind="panel">
              <Panel title="쓸 때" headingLevel={3}>
                <Prose>
                  <p>{m?.summary}</p>
                </Prose>
              </Panel>
              <Panel title="쓰지 않을 때" headingLevel={3}>
                <Prose>
                  <p>
                    {m?.avoid ? <Linked text={m.avoid} self={name} /> : "—"}
                  </p>
                </Prose>
              </Panel>
            </Columns>
            {(variant || variantNote) && (
              <Stack gap="item">
                <SectionHead level={3} title="변형별 쓰임" />
                <Prose>
                  <p>
                    {variant && <Rich>{variant}</Rich>}
                    {variant && variantNote ? " — " : ""}
                    {variantNote && <Rich>{variantNote}</Rich>}
                  </p>
                </Prose>
              </Stack>
            )}
            {heroui.length > 0 && (
              <Stack gap="item">
                <SectionHead level={3} title="대신하는 것" />
                <Prose>
                  <p>
                    {`${heroui.join(" · ")}(HeroUI) — 앱은 HeroUI를 직접 import하지 않습니다(린트 `}
                    <Code>no-heroui-import</Code>
                    {")."}
                  </p>
                </Prose>
              </Stack>
            )}
          </Stack>
        </section>

        <section>
          <Stack gap="card">
            <SectionHead
              id="api"
              title="API"
              description={`${api.count}개 속성을 역할별로 묶었습니다.${
                api.passthrough.length
                  ? ` 그 밖에 ${api.passthrough.join(" · ")}를 그대로 넘깁니다.`
                  : ""
              } 설명 출처: 명세 · 매니페스트(원본 JSDoc).${
                api.blanks
                  ? ` 설명이 없는 ${api.blanks}개는 채울 우선순위를 표시했습니다.`
                  : ""
              }`}
            />
            {api.groups.map((g) => (
              <Stack gap="item" key={g.name}>
                <SectionHead level={3} title={g.name} description={g.hint} />
                <DataTable
                  label={`${name} ${g.name} 속성`}
                  columns={[
                    {
                      id: "col-name",
                      label: "이름",
                      width: "30%",
                      isRowHeader: true,
                      cell: (r: ApiRow) => (
                        <Row gap="tight" isWrap>
                          <Code>{r.name}</Code>
                          {r.required && <Tag>필수</Tag>}
                        </Row>
                      ),
                    },
                    { id: "col-desc", label: "설명", cell: descCell },
                    {
                      id: "col-type",
                      label: "형 · 기본",
                      width: "26%",
                      cell: typeCell,
                    },
                  ]}
                  rows={g.rows}
                  narrow="list"
                  minWidth={560}
                />
              </Stack>
            ))}
          </Stack>
        </section>

        <section>
          <Stack gap="card">
            <SectionHead id="accessibility" title="접근성" />
            {sp.keys.length > 0 && (
              <Stack gap="item">
                <SectionHead
                  level={3}
                  title="키보드"
                  description={
                    sp.keyNote ? <Rich>{sp.keyNote}</Rich> : undefined
                  }
                />
                <DataTable
                  label={`${name} 키보드`}
                  columns={[
                    {
                      id: "col-key",
                      label: "키",
                      width: "30%",
                      isRowHeader: true,
                      cell: (r: { id: string; key: string; does: string }) => (
                        <Row gap="tight" isWrap>
                          {r.key.split(" · ").map((k) => (
                            <Kbd key={k}>{k}</Kbd>
                          ))}
                        </Row>
                      ),
                    },
                    {
                      id: "col-does",
                      label: "하는 일",
                      cell: (r: { does: string }) => <Rich>{r.does}</Rich>,
                    },
                  ]}
                  rows={sp.keys.map(([key, does], i) => ({
                    id: `key-${i}`,
                    key,
                    does,
                  }))}
                  narrow="list"
                  minWidth={560}
                />
              </Stack>
            )}
            <DetailList
              variant="boxed"
              items={[
                {
                  key: "name",
                  label: "읽히는 이름",
                  value: readName ? <Rich>{readName}</Rich> : "확인 필요",
                },
                {
                  key: "focus",
                  label: "포커스",
                  value: sp.focus ? (
                    <Rich>{`${sp.focus} (00-공통 5절)`}</Rich>
                  ) : (
                    "확인 필요"
                  ),
                },
                {
                  key: "app",
                  label: "앱이 할 일",
                  value: appTodo.length ? (
                    <Rich>{appTodo.join(". ")}</Rich>
                  ) : (
                    "확인 필요"
                  ),
                },
                {
                  key: "tests",
                  label: "검사한 것",
                  value: (
                    <Stack gap="tight">
                      {sp.tests && (
                        <span>
                          <Rich>{sp.tests}</Rich>
                        </span>
                      )}
                      <span>
                        스크린 리더: NVDA · VoiceOver 읽은 말 기록 대상(
                        <Code>tests/sr/sr.config.mjs</Code>)
                      </span>
                    </Stack>
                  ),
                },
              ]}
            />
            {sp.file && (
              <span className="sc-src">
                출처: <Code>{`docs/명세/${sp.file}`}</Code>
                {` ${p.no}절`}
              </span>
            )}
          </Stack>
        </section>

        <nav aria-label="이전 · 다음">
          <Columns count={2} kind="panel">
            {prev ? (
              <LinkCard
                href={componentHref(prev.slug)}
                eyebrow="이전"
                title={firstName(prev)}
              />
            ) : (
              <span />
            )}
            {next ? (
              <LinkCard
                href={componentHref(next.slug)}
                eyebrow="다음"
                title={firstName(next)}
              />
            ) : (
              <span />
            )}
          </Columns>
        </nav>
      </Stack>
    </DocsPage>
  )
}
