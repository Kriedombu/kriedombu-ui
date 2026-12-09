"use client"

import { useState } from "react"
import { Download, FileText } from "lucide-react"
import { ButtonLink } from "kriedombu-ui"

import { EN60, KO60, Section } from "./_section"
import { TestOut } from "./_test-out"

export default function ButtonLinkDemo() {
  const [starts, setStarts] = useState(0)
  return (
    <>
      <Section id="variants" title="variant">
        <div className="demo-row">
          <ButtonLink href="/parts/button" data-testid="inner">
            주문 보기
          </ButtonLink>
          <ButtonLink href="/parts/button" variant="outline">
            더보기
          </ButtonLink>
          <ButtonLink href="/parts/button" variant="ghost">
            목록으로
          </ButtonLink>
          <ButtonLink href="/parts/button" variant="outline" size="sm">
            수정
          </ButtonLink>
        </div>
      </Section>
      <Section id="newtab" title="새 탭">
        <div className="demo-row">
          <ButtonLink
            href="/parts/button"
            target="_blank"
            variant="outline"
            startIcon={<FileText />}
            data-testid="newtab"
          >
            새 탭에서 열기
          </ButtonLink>
          <ButtonLink
            href="/parts/button"
            target="_blank"
            variant="outline"
            srText="(사업자등록증 · 새 탭)"
            data-testid="newtab-text"
          >
            열기
          </ButtonLink>
        </div>
      </Section>
      <Section id="download" title="내려받기">
        <div className="demo-row">
          <ButtonLink
            href="/icon.svg"
            download={() => `상품-${Date.now()}.svg`}
            onStart={() => setStarts((n) => n + 1)}
            variant="outline"
            startIcon={<Download />}
            describedBy="dl-note"
            data-testid="download"
          >
            상품 내려받기
          </ButtonLink>
          <span id="dl-note">조건에 맞는 상품만 들어 있습니다.</span>
          <TestOut data-testid="starts">{starts}</TestOut>
        </div>
      </Section>
      <Section id="long" title="긴 글">
        <div className="demo-col">
          <div>
            <ButtonLink href="/parts/button">{KO60}</ButtonLink>
          </div>
          <div>
            <ButtonLink href="/parts/button" variant="outline">
              {EN60}
            </ButtonLink>
          </div>
        </div>
      </Section>
    </>
  )
}
