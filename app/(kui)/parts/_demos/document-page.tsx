"use client"

import { DocumentPage, SplitPane } from "kriedombu-ui"

import { KO60, Section } from "./_section"

function Panes() {
  return (
    <SplitPane
      label="문서와 패널 사이"
      sections={[
        { id: "dp-doc", label: "문서" },
        { id: "dp-talk", label: "대화" },
      ]}
    >
      <article aria-labelledby="dp-doc" style={{ padding: 16 }}>
        <h2 id="dp-doc">문서</h2>
        <p>검토할 문서 본문</p>
      </article>
      <section aria-labelledby="dp-talk" style={{ padding: 16 }}>
        <h2 id="dp-talk">대화</h2>
        <p>댓글 · 점수 영역</p>
      </section>
    </SplitPane>
  )
}

export default function DocumentPageDemo() {
  return (
    <>
      <Section
        id="full"
        title="full — 부모 768부터 화면 높이 템플릿(헤더 행 + 남은 높이)"
        note="헤더 행: 뒤로 · 제목 한 줄(말줄임) · 앞뒤 이동(PrevNext). 본문은 남은 높이를 채움(94 SplitPane)"
      >
        <DocumentPage
          data-testid="doc-full"
          bar={{
            "data-testid": "doc-full-bar",
            back: {
              href: "/parts/document-page?from=list",
              label: "신청서 목록",
            },
            title: "AP-001 이중골 박스 납품 신청서",
            pager: {
              total: 3,
              value: 1,
              prevHref: null,
              nextHref: "/parts/document-page?n=2",
            },
          }}
        >
          <Panes />
        </DocumentPage>
      </Section>
      <Section id="phone" title="phone — 폰 너비 한 열(최대 480 · 가운데)">
        <DocumentPage
          data-testid="doc-phone"
          width="phone"
          bar={{
            back: { href: "/parts/document-page?from=list", label: "목록" },
            title: KO60,
          }}
        >
          <Panes />
        </DocumentPage>
      </Section>
    </>
  )
}
