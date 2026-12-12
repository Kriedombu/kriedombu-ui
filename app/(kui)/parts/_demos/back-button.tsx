"use client"

import { useState } from "react"
import { BackButton, ReloadButton, RetryButton } from "kriedombu-ui"

import { EN60, KO60, Section } from "./_section"
import { TestOut } from "./_test-out"

const after = (ms: number, fail = false) =>
  new Promise<void>((ok, no) =>
    setTimeout(() => (fail ? no(new Error("again")) : ok()), ms)
  )

export default function BackButtonDemo() {
  const [runs, setRuns] = useState(0)
  const [slow, setSlow] = useState(0)
  const [fails, setFails] = useState(0)
  const [fast, setFast] = useState(0)
  const [thrown, setThrown] = useState(0)
  return (
    <>
      <Section id="back" title="뒤로">
        <div className="demo-row">
          <BackButton
            href="/parts/button?from=list"
            label="상품 목록"
            data-testid="href"
          />
          <BackButton fallbackHref="/parts/button" data-testid="history" />
          <BackButton
            variant="outline"
            fallbackHref="/parts/button"
            data-testid="outline"
          />
          <BackButton
            variant="outline"
            href="/parts/button"
            label="상품 목록"
            data-testid="outline-link"
          />
          <BackButton
            href="/parts/button"
            variant="link"
            label="상품 목록"
            data-testid="link"
          />
          <BackButton
            variant="link"
            fallbackHref="/parts/button"
            label="주문 목록"
            data-testid="link-history"
          />
        </div>
      </Section>
      <Section
        id="retry"
        title="다시 시도"
        note="처리 중에는 글과 화살표가 그대로 있고 화살표만 돎(가운데 스피너로 바꾸지 않음). 화살표 위치는 iconPlacement — 글 앞(start · 기본) · 글 뒤(end)"
      >
        <div className="demo-row">
          <RetryButton
            data-testid="retry"
            onRetry={() => setRuns((n) => n + 1)}
          />
          <TestOut data-testid="runs">{runs}</TestOut>
          <RetryButton
            data-testid="retry-end"
            iconPlacement="end"
            onRetry={() => after(1500)}
          />
          <RetryButton
            data-testid="slow"
            variant="primary"
            onRetry={() => {
              setSlow((n) => n + 1)
              return after(2000)
            }}
          />
          <TestOut data-testid="slow-runs">{slow}</TestOut>
          <RetryButton
            data-testid="fast"
            label="다시 올리기"
            onRetry={() => {
              setFast((n) => n + 1)
              return after(50)
            }}
          />
          <TestOut data-testid="fast-runs">{fast}</TestOut>
          <RetryButton
            data-testid="fails"
            label="다시 불러오기"
            onRetry={() => {
              setFails((n) => n + 1)
              return after(900, true)
            }}
          />
          <TestOut data-testid="fail-runs">{fails}</TestOut>
          <RetryButton
            data-testid="throws"
            label="다시 계산"
            onRetry={() => {
              setThrown((n) => n + 1)
              throw new Error("sync")
            }}
          />
          <TestOut data-testid="throw-runs">{thrown}</TestOut>
        </div>
      </Section>
      <Section
        id="reload"
        title="화면 새로고침"
        note="지금 주소(질의 · 조각 그대로)의 문서를 다시 엶 — 다시 해도 소용없는 실패(모르는 거절 · 예상 밖 응답)에. 글 · 테두리 스타일 · 하는 일은 시스템이 정하고 크기만 고름 — md · sm(결과 창)"
      >
        <div className="demo-row">
          <ReloadButton data-testid="reload" />
          <ReloadButton size="sm" data-testid="reload-sm" />
        </div>
      </Section>
      <Section id="long" title="긴 글">
        <div className="demo-col">
          <div>
            <BackButton href="/parts/button" label={KO60} />
          </div>
          <div>
            <BackButton href="/parts/button" variant="link" label={KO60} />
          </div>
          <div>
            <BackButton href="/parts/button" variant="link" label={EN60} />
          </div>
          <div>
            <RetryButton label={EN60} onRetry={() => {}} />
          </div>
        </div>
      </Section>
    </>
  )
}
