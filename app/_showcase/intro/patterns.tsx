"use client"

// 패턴과 예제 — 저장소의 예제 페이지(examples/ — 템플릿마다 실제 내용을 넣은 한 페이지)를 그림이 아니라 그 주소 그대로 띄운다.
// 화면이 주인공이 아니라 「셸 템플릿 + 페이지 템플릿 + 컴포넌트」가 어떻게 맞물리는지를 보이는 자리 — 어느 템플릿인지를 먼저 적는다
import { useState } from "react"

import { ButtonLink, Row, SegmentedControl, Tabs, TextLink } from "kriedombu-ui"

export type ExamplePage = {
  slug: string
  template: string
  frame: string
  frameSlug: string
  title: string
  /** 그 템플릿 매니페스트의 「사용할 때」 */
  summary: string
}

const WIDTHS = [
  { value: "wide", label: "넓게" },
  { value: "narrow", label: "좁게 390" },
]

export function Patterns({ pages }: { pages: readonly ExamplePage[] }) {
  const [slug, setSlug] = useState(pages[0].slug)
  const [width, setWidth] = useState("wide")
  const now = pages.find((p) => p.slug === slug) ?? pages[0]
  return (
    <div className="in-pt">
      <Tabs
        label="예제 페이지"
        variant="underline"
        selectedKey={slug}
        onSelectionChange={(k) => setSlug(String(k))}
        items={pages.map((p) => ({
          id: p.slug,
          label: p.title,
          content: null,
        }))}
      />
      <div className="in-pt-head">
        <dl className="in-pt-meta">
          <div>
            <dt>페이지 템플릿</dt>
            <dd>
              <TextLink href={`/templates/${now.slug}`}>
                {now.template}
              </TextLink>
            </dd>
          </div>
          <div>
            <dt>셸 템플릿</dt>
            <dd>
              <TextLink href={`/templates/${now.frameSlug}`}>
                {now.frame}
              </TextLink>
            </dd>
          </div>
          <div className="in-pt-sum">
            <dt>쓰는 때</dt>
            <dd>{now.summary}</dd>
          </div>
        </dl>
        <Row gap="item" align="end">
          <SegmentedControl
            label="너비"
            options={WIDTHS}
            value={width}
            onChange={(v) => v && setWidth(v)}
          />
          <ButtonLink
            href={`/examples/${now.slug}`}
            variant="outline"
            target="_blank"
          >
            새 탭에서 열기
          </ButtonLink>
        </Row>
      </div>
      <div className="in-pt-frame" data-width={width}>
        <iframe
          key={now.slug}
          src={`/examples/${now.slug}`}
          title={`${now.title} — ${now.template} 예제 페이지`}
          loading="lazy"
        />
      </div>
    </div>
  )
}
