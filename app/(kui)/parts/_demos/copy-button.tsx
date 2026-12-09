"use client"

import { useState } from "react"
import { CopyButton } from "kriedombu-ui"

import { EN60, KO60, Section } from "./_section"
import { TestOut } from "./_test-out"

export default function CopyButtonDemo() {
  const [done, setDone] = useState(0)
  const [failed, setFailed] = useState(0)
  const [calls, setCalls] = useState(0)
  return (
    <>
      <Section id="basic" title="기본 · 라벨">
        <div className="demo-row">
          <CopyButton
            value="012-345-678901"
            label="계좌 번호 복사"
            data-testid="copy"
            onCopied={() => setDone((n) => n + 1)}
            onFailed={() => setFailed((n) => n + 1)}
          />
          <TestOut data-testid="done">{done}</TestOut>
          <TestOut data-testid="failed">{failed}</TestOut>
          <CopyButton
            value="6012345678"
            accessibleLabel="송장 번호 복사"
            data-testid="named"
          />
        </div>
      </Section>
      <Section id="value" title="함수 · 빈 글 · 시간 · 글">
        <div className="demo-row">
          <CopyButton
            value={() => {
              setCalls((n) => n + 1)
              return `${location.href}?t=${calls + 1}`
            }}
            label="주소 복사"
            data-testid="fn"
          />
          <TestOut data-testid="calls">{calls}</TestOut>
          <CopyButton value="" label="빈 글 복사" data-testid="empty" />
          <CopyButton
            value="a"
            label="짧게 보이기"
            copiedLabel="클립보드에 넣었습니다"
            failedLabel="막혔습니다"
            resetMs={300}
            data-testid="short"
          />
        </div>
      </Section>
      <Section id="size" title="작은 높이(sm — 121 코드 블록 머리 줄)">
        <div className="demo-row">
          <CopyButton value="sm" size="sm" data-testid="sm" />
        </div>
      </Section>
      <Section id="long" title="긴 글">
        <div className="demo-col">
          <div>
            <CopyButton value="a" label={KO60} data-testid="long" />
          </div>
          <div>
            <CopyButton value="a" label={EN60} />
          </div>
          <div style={{ maxWidth: 200 }}>
            <CopyButton value="a" label="복사" failedLabel={KO60} />
          </div>
        </div>
      </Section>
    </>
  )
}
