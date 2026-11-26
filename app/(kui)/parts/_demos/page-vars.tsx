"use client"

import { useRef, useState } from "react"
import { Button, Field, useFocusInHeader, usePageVar } from "kriedombu-ui"

import { Section } from "./_section"

/** 붙은 머리글 — 높이를 --kui-header-h에, 안에 초점이 있으면 <html data-focus-in-header> */
function Header({ thin }: { thin: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  usePageVar("--kui-header-h", ref)
  useFocusInHeader(ref)
  return (
    <div
      ref={ref}
      data-testid="header"
      style={{
        position: "sticky",
        top: 0,
        zIndex: 40,
        background: "var(--surface)",
        borderBottom: "1px solid var(--border)",
        padding: thin ? "4px 8px" : "16px 8px",
      }}
    >
      <Field label="머리글 검색" data-testid="header-search" />
    </div>
  )
}

/** 아래에 붙은 막대 — 높이를 --kui-float-h에 */
function Bar({ id, height }: { id: string; height: number }) {
  const ref = useRef<HTMLDivElement>(null)
  usePageVar("--kui-float-h", ref)
  return (
    <div
      ref={ref}
      data-testid={id}
      data-slot="sticky-bar"
      style={{
        position: "fixed",
        insetInline: 0,
        bottom: 0,
        zIndex: 30,
        height,
        background: "var(--surface)",
        borderTop: "1px solid var(--border)",
      }}
    />
  )
}

/** 위 띠 — 높이를 --kui-top-h에(합) */
function Strip({ id }: { id: string }) {
  const ref = useRef<HTMLDivElement>(null)
  usePageVar("--kui-top-h", ref)
  return (
    <div
      ref={ref}
      data-testid={id}
      style={{ height: 28, background: "var(--sel)" }}
    />
  )
}

export default function PageVarsDemo() {
  const [bar, setBar] = useState(false)
  const [two, setTwo] = useState(false)
  const [thin, setThin] = useState(false)
  const [strips, setStrips] = useState(0)
  return (
    <>
      <Header thin={thin} />
      <Section id="controls" title="막대 켜고 끄기">
        <div className="demo-row">
          <Button
            variant="outline"
            data-testid="toggle-bar"
            onPress={() => setBar((v) => !v)}
          >
            아래 막대 {bar ? "끄기" : "켜기"}
          </Button>
          <Button
            variant="outline"
            data-testid="toggle-two"
            onPress={() => setTwo((v) => !v)}
          >
            둘째 막대 {two ? "끄기" : "켜기"}
          </Button>
          <Button
            variant="outline"
            data-testid="toggle-thin"
            onPress={() => setThin((v) => !v)}
          >
            머리글 {thin ? "두껍게" : "얇게"}
          </Button>
          <Button
            variant="outline"
            data-testid="add-strip"
            onPress={() => setStrips((n) => (n + 1) % 3)}
          >
            위 띠 {strips}개
          </Button>
          <a
            href="#far-title"
            data-testid="anchor"
            style={{
              display: "inline-flex",
              alignItems: "center",
              minHeight: 24,
            }}
          >
            아래 제목으로
          </a>
        </div>
        {Array.from({ length: strips }, (_, i) => (
          <Strip key={i} id={`strip-${i}`} />
        ))}
      </Section>
      <Section id="long" title="긴 목록 — Tab으로 끝까지">
        <div className="demo-col">
          {Array.from({ length: 40 }, (_, i) => (
            <div key={i} className="demo-row">
              <Button variant="ghost" data-testid={`item-${i}`}>
                항목 {i + 1}
              </Button>
            </div>
          ))}
        </div>
        <h3 id="far-title" tabIndex={-1} data-testid="far-title">
          아래 제목
        </h3>
        <div style={{ height: 900 }} />
      </Section>
      {bar && <Bar id="bar" height={64} />}
      {two && <Bar id="bar-two" height={40} />}
    </>
  )
}
