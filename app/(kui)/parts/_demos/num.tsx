"use client"

import { CopyProvider, EmptyValue, Num } from "kriedombu-ui"

import { EN60, Section } from "./_section"
import { SrGap } from "./_sr-gap"

const ROWS = [
  ["사과 박스", "1,111"],
  ["배 박스", "2,888"],
  ["귤 박스", "9,000"],
  ["감 박스", "12,345"],
]

export default function NumDemo() {
  return (
    <>
      <Section id="table" title="표의 오른쪽 맞춤 열">
        <div
          className="demo-scroll"
          data-scroll-x=""
          tabIndex={0}
          role="region"
          aria-label="수량 표"
        >
          <table data-testid="table">
            <thead>
              <tr>
                <th style={{ textAlign: "start" }}>품목</th>
                <th style={{ textAlign: "end" }}>수량</th>
              </tr>
            </thead>
            <tbody>
              {ROWS.map(([name, v], i) => (
                <tr key={name}>
                  <td>{name}</td>
                  <td style={{ textAlign: "end" }}>
                    <Num data-testid={`n-${i}`}>{v}</Num>
                  </td>
                </tr>
              ))}
              <tr>
                <td>합계</td>
                <td style={{ textAlign: "end" }}>
                  <Num isStrong data-testid="strong">
                    25,344
                  </Num>
                </td>
              </tr>
              <tr>
                <td>단가</td>
                <td style={{ textAlign: "end" }}>
                  <EmptyValue data-testid="empty" />
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </Section>
      <Section id="values" title="0 · 뜻 있는 빈 값 · 접근 가능한 이름">
        <div className="demo-row">
          <Num data-testid="zero">0</Num>
          <SrGap />
          <span data-testid="na">해당 없음</span>
          <SrGap />
          <EmptyValue data-testid="own" label="입금일 없음" />
          <CopyProvider copy={{ empty: { value: "No value" } }}>
            <EmptyValue data-testid="en" />
          </CopyProvider>
        </div>
      </Section>
      <Section id="long" title="긴 값">
        <Num data-testid="long">{EN60}</Num>
      </Section>
    </>
  )
}
