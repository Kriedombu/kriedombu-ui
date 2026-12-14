import type { Metadata } from "next"

import { PageHead, Prose, SectionHead, Stack, TextLink } from "kriedombu-ui"

import { SCREENS } from "../../(sample)/_sample/registry"
import { Table } from "../../_showcase/doc-kit"
import { DocsPage } from "../../_showcase/docs"
import { Inline, Md, cut, lead, mdFor, tocOf } from "../../_showcase/md"
import { templateHref } from "../../_showcase/site"
import { TEMPLATE_DOCS } from "../../_showcase/templates-data"

export const metadata: Metadata = { title: "템플릿" }

const KINDS = [
  { id: "shell-frames", kind: "셸 템플릿", title: "셸 템플릿" },
  { id: "page-frames", kind: "페이지 템플릿", title: "페이지 템플릿" },
] as const

const SAMPLES = SCREENS.filter((s) => s.group === "샘플 화면")

/** 템플릿 선택 — 셸 3 · 페이지 템플릿 7 · 예제 페이지와 샘플 화면 · 템플릿이 정하는 것 · 활용 사례(#showcase). 글은 docs/templates.md */
export default function TemplatesPage() {
  const decide = mdFor("/templates")
  const toc = [
    ...KINDS.map((k) => ({ id: k.id, label: k.title })),
    { id: "examples", label: "예제 페이지와 샘플 화면" },
    ...tocOf(decide),
    { id: "showcase", label: "활용 사례" },
  ]
  return (
    <DocsPage area="templates" current="/templates" toc={toc}>
      <Stack gap="section">
        <Stack gap="item">
          <PageHead title="템플릿" size="display" />
          <Prose>
            {lead("templates.md").map(
              (b, i) =>
                b.t === "p" && (
                  <p key={i}>
                    <Inline>{b.text}</Inline>
                  </p>
                )
            )}
          </Prose>
        </Stack>
        {KINDS.map((k) => (
          <section key={k.id}>
            <Stack gap="item">
              <SectionHead id={k.id} title={k.title} />
              <Table
                label={k.title}
                head={["템플릿", "사용할 때", "쓰지 않을 때"]}
                rows={TEMPLATE_DOCS.filter((t) => t.kind === k.kind).map(
                  (t) => [
                    <TextLink key="n" href={templateHref(t.slug)}>
                      {t.name}
                    </TextLink>,
                    <Inline key="w">{t.when}</Inline>,
                    <Inline key="a">{t.avoid}</Inline>,
                  ]
                )}
              />
              <Md
                blocks={cut("templates.md", k.id).filter(
                  (b) => b.t !== "h" && b.t !== "table"
                )}
              />
            </Stack>
          </section>
        ))}
        <section>
          <Stack gap="item">
            <SectionHead
              id="examples"
              title="예제 페이지와 샘플 화면"
              description="예제 페이지는 템플릿마다 하나씩 둔 정답 예입니다. 패키지 파일을 복사해 시작합니다."
            />
            <Table
              label="예제 페이지와 샘플 화면"
              head={["템플릿", "예제 페이지", "패키지 파일", "샘플 화면"]}
              rows={TEMPLATE_DOCS.map((t) => [
                <TextLink key="n" href={templateHref(t.slug)}>
                  {t.name}
                </TextLink>,
                <TextLink key="e" href={t.example} isExternal>
                  {t.example}
                </TextLink>,
                <code key="f">{t.file.replace("kriedombu-ui/", "")}</code>,
                <span key="s">
                  {t.samples.map((s, i) => (
                    <span key={s}>
                      {i > 0 && ", "}
                      <TextLink href={s} isExternal>
                        {s}
                      </TextLink>
                    </span>
                  ))}
                </span>,
              ])}
            />
            <Md
              blocks={cut(
                "templates.md",
                "example-pages-and-sample-screens"
              ).filter(
                (b, i, all) =>
                  b.t === "p" && i > all.findIndex((x) => x.t === "table")
              )}
            />
          </Stack>
        </section>
        <Md blocks={decide} />
        <section>
          <Stack gap="item">
            <SectionHead
              id="showcase"
              title="활용 사례"
              description={`템플릿에 데이터를 넣어 구성한 샘플 화면 ${SAMPLES.length}개입니다. 새 탭에서 열립니다.`}
            />
            <Table
              label="샘플 화면"
              head={["화면", "주소"]}
              rows={SAMPLES.map((s) => [
                s.title,
                <TextLink key="p" href={s.path} isExternal>
                  {s.path}
                </TextLink>,
              ])}
            />
          </Stack>
        </section>
      </Stack>
    </DocsPage>
  )
}
