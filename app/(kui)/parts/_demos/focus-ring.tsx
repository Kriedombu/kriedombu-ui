"use client"

import { useRef, useState } from "react"
import {
  Button,
  Checkbox,
  Field,
  ScrollShadow,
  SegmentedControl,
  useFocusInHeader,
  usePageVar,
} from "kriedombu-ui"

import { Section } from "./_section"

const LINK = { display: "inline-flex", alignItems: "center", minHeight: 24 }

/** 붙은 헤더 두 높이 — 높이를 --kui-header-h에 적고 안에 포커스가 있으면 <html data-focus-in-header> */
function Header({ thick }: { thick: boolean }) {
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
        padding: thick ? "24px 8px" : "4px 8px",
      }}
    >
      <Field label="헤더 검색" data-testid="header-search" />
    </div>
  )
}

/** 아래에 sticky 바 — 높이를 --kui-float-h에 */
function Bar() {
  const ref = useRef<HTMLDivElement>(null)
  usePageVar("--kui-float-h", ref)
  return (
    <div
      ref={ref}
      data-testid="bar"
      style={{
        position: "fixed",
        insetInline: 0,
        bottom: 0,
        zIndex: 30,
        height: 56,
        background: "var(--surface)",
        borderTop: "1px solid var(--border)",
      }}
    />
  )
}

const PERIOD = [
  { value: "w", label: "1주" },
  { value: "m", label: "1개월" },
]

export default function FocusRingDemo() {
  const [thick, setThick] = useState(false)
  const [period, setPeriod] = useState<string | null>("w")
  return (
    <>
      <Header thick={thick} />
      <Section id="kinds" title="포커스 링 하나 — 컴포넌트마다 띄움만 다름">
        <div className="demo-row">
          <Button data-testid="button">버튼</Button>
          <Checkbox data-testid="check">메일 받기</Checkbox>
          <SegmentedControl
            data-testid="segment"
            aria-label="기간"
            options={PERIOD}
            value={period}
            onChange={setPeriod}
          />
          <Button
            variant="outline"
            data-testid="toggle-thick"
            onPress={() => setThick((v) => !v)}
          >
            헤더 {thick ? "얇게" : "두껍게"}
          </Button>
        </div>
        <div style={{ maxWidth: 320 }}>
          <Field label="받는 분" data-testid="field" />
        </div>
        <div style={{ maxWidth: 240 }}>
          <ScrollShadow label="넘치는 줄" data-testid="scroll">
            <div style={{ width: 640, padding: 8 }}>
              가로로 긴 줄 — 키로 넘깁니다. 이중골 택배 박스 · 원두 1kg · 종이컵
              · 커피 필터 · 보냉 가방
            </div>
          </ScrollShadow>
        </div>
        <div className="demo-row">
          <button
            type="button"
            data-slot="demo-utility"
            data-testid="utility"
            className="focus-visible:outline-4"
            style={{ minHeight: 24, padding: "0 8px" }}
          >
            앱 utilities가 이김
          </button>
          <a href="#sec-far" style={LINK} data-testid="anchor">
            아래 섹션으로
          </a>
        </div>
      </Section>
      <Section id="long" title="긴 목록 — Tab · Shift+Tab">
        <div className="demo-col">
          {Array.from({ length: 30 }, (_, i) => (
            <div key={i} className="demo-row">
              <Button variant="ghost" data-testid={`item-${i}`}>
                항목 {i + 1}
              </Button>
            </div>
          ))}
        </div>
        <h3 id="sec-far" tabIndex={-1} data-testid="sec-far">
          아래 섹션
        </h3>
        <div style={{ height: 900 }} aria-hidden="true" />
        <div style={{ maxWidth: 320 }}>
          <Field label="끝의 필드" data-testid="last-field" />
        </div>
      </Section>
      <Bar />
    </>
  )
}
