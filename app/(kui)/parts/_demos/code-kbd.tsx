"use client"

import { Code, Kbd } from "kriedombu-ui"

import { EN60, KO60, Section } from "./_section"
import { SrGap } from "./_sr-gap"

export default function CodeKbdDemo() {
  return (
    <>
      <Section id="code" title="코드 글">
        <p data-testid="para">
          주문 번호 <Code data-testid="code">ORD-20261126-001</Code>로
          조회합니다.
        </p>
        <div className="demo-row">
          <Code data-testid="ko">주문 번호 12</Code>
          <Code data-testid="ko-tight" isKorean>
            주문 번호 12
          </Code>
        </div>
      </Section>
      <Section id="kbd" title="키">
        <div className="demo-row">
          <Kbd data-testid="esc">Esc</Kbd>
          <SrGap />
          <Kbd data-testid="cmd">⌘ K</Kbd>
          <SrGap />
          <span data-testid="kbd-line">
            <Kbd>Ctrl</Kbd> + <Kbd>C</Kbd>로 복사합니다
          </span>
        </div>
      </Section>
      <Section id="long" title="긴 코드">
        <Code data-testid="long-en">{EN60}</Code>
        <Code>{KO60}</Code>
      </Section>
    </>
  )
}
