"use client"

import { useState } from "react"
import { AppLink, Button, useReducedMotion } from "kriedombu-ui"

import { Section } from "./_section"
import { TestOut } from "./_test-out"

const LINK = { display: "inline-block", minHeight: 24 }

function Motion() {
  const reduced = useReducedMotion()
  const [right, setRight] = useState(false)
  return (
    <div className="demo-col">
      <p>
        움직임 줄이기 <TestOut data-testid="rm">{String(reduced)}</TestOut>
      </p>
      <div style={{ width: 240, height: 24, position: "relative" }}>
        <span
          data-testid="mover"
          aria-hidden="true"
          style={{
            position: "absolute",
            insetInlineStart: 0,
            width: 24,
            height: 24,
            borderRadius: 12,
            background: "var(--foreground)",
            transform: right ? "translateX(216px)" : "none",
            transition: reduced
              ? "none"
              : "transform var(--kui-motion-slow-01) ease",
          }}
        />
      </div>
      <Button
        variant="outline"
        data-testid="move"
        onPress={() => setRight((v) => !v)}
      >
        점 옮기기
      </Button>
    </div>
  )
}

export default function ReducedMotionDemo() {
  return (
    <>
      <Section id="motion" title="동작 줄이기 — 하이드레이션 전은 모션 없음">
        <Motion />
      </Section>
      <Section id="scroll" title="맨 위 — 경로가 바뀔 때만(셸의 ScrollTop)">
        <div style={{ height: 1200 }} aria-hidden="true" />
        <div className="demo-row" data-testid="moves">
          <AppLink
            href="/parts/focus-ring"
            scroll={false}
            style={LINK}
            data-testid="to-other"
          >
            다른 화면(경로가 바뀜)
          </AppLink>
          <AppLink
            href="/parts/reduced-motion?sort=name"
            scroll={false}
            style={LINK}
            data-testid="to-query"
          >
            조건 변경(경로 그대로)
          </AppLink>
          <a href="#scroll-end" style={LINK} data-testid="to-hash">
            해시 이동
          </a>
        </div>
        <div style={{ height: 600 }} aria-hidden="true" />
        <p id="scroll-end">끝</p>
      </Section>
    </>
  )
}
