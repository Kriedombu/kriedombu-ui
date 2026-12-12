"use client"

import { useState } from "react"
import { Button, ScrollShadow } from "kriedombu-ui"

import { Section } from "./_section"

const COLS = ["주문번호", "거래처", "상태", "품목", "수량", "금액", "담당"]
const CELL = {
  padding: "8px 12px",
  borderBottom: "1px solid var(--separator)",
  whiteSpace: "nowrap",
} as const

/** 39 DataTable이 오기 전의 표 조각 — 끝 셀에 링크 */
function Table({
  width,
  pin = false,
  links = false,
  id,
}: {
  width: number
  pin?: boolean
  links?: boolean
  id: string
}) {
  return (
    <table
      style={{
        width,
        borderCollapse: "collapse",
        background: "var(--surface)",
      }}
    >
      <tbody>
        {[1, 2, 3].map((r) => (
          <tr key={r}>
            {COLS.map((c, i) => {
              const last = i === COLS.length - 1
              return (
                <td
                  key={c}
                  style={{
                    ...CELL,
                    ...(last &&
                      pin && {
                        position: "sticky",
                        insetInlineEnd: 0,
                        background: "var(--surface)",
                        boxShadow: "-8px 0 8px -8px rgb(0 0 0 / 0.2)",
                      }),
                  }}
                  data-testid={last && r === 1 ? `${id}-last` : undefined}
                >
                  {links && (i === 0 || last) ? (
                    <a
                      href={`#${id}-${r}-${i}`}
                      data-testid={`${id}-a-${r}-${i}`}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        minHeight: 24,
                      }}
                    >
                      {`${c} ${r}`}
                    </a>
                  ) : (
                    `${c} ${r}`
                  )}
                </td>
              )
            })}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export default function ScrollShadowDemo() {
  const [wide, setWide] = useState(false)
  return (
    <>
      <Section
        id="basic"
        title="표 860 / 영역 668 — 남은 방향만 바램 24 · 키로 스크롤"
      >
        <div style={{ width: "min(668px, 100%)" }}>
          <ScrollShadow label="주문 목록" data-testid="basic">
            <Table width={860} id="basic" />
          </ScrollShadow>
        </div>
      </Section>
      <Section id="resize" title="영역을 넓히면 바램 없음">
        <Button
          variant="outline"
          data-testid="widen"
          onPress={() => setWide((v) => !v)}
        >
          영역 {wide ? "좁게" : "넓게"}
        </Button>
        <div
          style={{ width: wide ? 900 : "min(668px, 100%)", maxWidth: "100%" }}
        >
          <ScrollShadow label="넓어지는 목록" data-testid="resize">
            <Table width={860} id="resize" />
          </ScrollShadow>
        </div>
      </Section>
      <Section id="fit" title="넘치지 않음 — Tab 자리 없음">
        <div style={{ width: "min(668px, 100%)" }}>
          <ScrollShadow label="짧은 목록" data-testid="fit">
            <Table width={300} id="fit" />
          </ScrollShadow>
        </div>
      </Section>
      <Section id="pin" title="오른쪽 끝 열이 붙음(fadeEdge=start)">
        <div style={{ width: "min(668px, 100%)" }}>
          <ScrollShadow label="붙은 열 목록" fadeEdge="start" data-testid="pin">
            <Table width={860} pin id="pin" />
          </ScrollShadow>
        </div>
      </Section>
      <Section id="links" title="이름 없음 · 안에 링크">
        <div style={{ width: "min(668px, 100%)" }}>
          <ScrollShadow data-testid="links">
            <Table width={860} links id="links" />
          </ScrollShadow>
        </div>
      </Section>
      <Section id="narrow" title="부모 360">
        <div style={{ width: "min(360px, 100%)" }}>
          <ScrollShadow label="좁은 목록" data-testid="narrow">
            <Table width={860} id="narrow" />
          </ScrollShadow>
        </div>
      </Section>
      <Section id="vertical" title="세로(높이 160)">
        <div style={{ height: 160, width: "min(360px, 100%)" }}>
          <ScrollShadow
            orientation="vertical"
            label="세로 목록"
            data-testid="vertical"
          >
            <ol style={{ margin: 0 }}>
              {Array.from({ length: 20 }, (_, i) => (
                <li key={i}>공지 {i + 1}</li>
              ))}
            </ol>
          </ScrollShadow>
        </div>
      </Section>
    </>
  )
}
