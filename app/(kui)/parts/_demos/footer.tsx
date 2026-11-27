"use client"

import { BackToTop, Footer } from "kriedombu-ui"

import { KO60, Section } from "./_section"

const LINKS = [
  { href: "#doc-terms", label: "이용 약관" },
  { href: "#doc-privacy", label: "개인정보 처리 방침" },
  { href: "#doc-biz", label: "사업자 정보 확인" },
  { href: "#doc-help", label: "고객센터" },
]

export default function FooterDemo() {
  return (
    <>
      <Section id="no-links" title="링크 없는 바닥글">
        <Footer data-testid="bare">
          <strong data-slot="demo-brand">나란상사</strong>
        </Footer>
      </Section>
      <div style={{ minHeight: 2000 }} data-testid="filler">
        <p>본문 — 바닥글이 맨 아래에 옵니다.</p>
      </div>
      <Footer data-testid="footer" links={LINKS}>
        <strong data-slot="demo-brand">나란상사</strong>
        <dl
          data-testid="biz"
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "0 12px",
            margin: 0,
            fontSize: "var(--kui-x)",
            color: "var(--muted)",
          }}
        >
          <dt>대표</dt>
          <dd style={{ margin: 0 }}>홍길동</dd>
          <dt>통신판매업</dt>
          <dd style={{ margin: 0 }}>2026-0000</dd>
          <dt>주소</dt>
          <dd style={{ margin: 0 }}>{KO60}</dd>
        </dl>
      </Footer>
      <BackToTop />
    </>
  )
}
