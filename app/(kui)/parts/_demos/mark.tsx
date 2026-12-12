"use client"

import { useState } from "react"
import { CalendarClock } from "lucide-react"
import { Button, DueText, Mark } from "kriedombu-ui"

import { EN60, KO60, Section } from "./_section"
import { Spaced } from "./_sr-gap"

/** 앱이 서버 시각으로 만든 글 — 컴포넌트는 시계를 보지 않는다 */
const due = (left: number) =>
  left > 0
    ? ({ tone: "later", text: `${left}일 남음` } as const)
    : left === 0
      ? ({ tone: "today", text: "오늘 마감" } as const)
      : ({ tone: "over", text: "기한 지남" } as const)

export default function MarkDemo() {
  const [day, setDay] = useState(0)
  return (
    <>
      <Section id="mark" title="됨 · 안 됨">
        <div className="demo-row">
          <Spaced>
            <Mark isOn data-testid="on" />
            <Mark isOn={false} data-testid="off" />
            <Mark isOn data-testid="own-on">
              서류 확인됨
            </Mark>
            <Mark isOn={false}>결제 안 됨</Mark>
          </Spaced>
        </div>
      </Section>
      <Section id="due" title="남은 날">
        <div className="demo-row">
          <Spaced>
            <DueText text="3일 남음" data-testid="later" />
            <DueText text="오늘 마감" tone="today" data-testid="today" />
            <DueText text="기한 지남" tone="over" data-testid="over" />
            <DueText text="3일 남음" icon={CalendarClock} data-testid="icon" />
            {[0, 1, 99, 100].map((n) => (
              <DueText key={n} text={`${n}일 남음`} data-testid={`n-${n}`} />
            ))}
          </Spaced>
        </div>
      </Section>
      <Section id="table" title="표 셀">
        <div
          className="demo-scroll"
          data-scroll-x=""
          tabIndex={0}
          role="region"
          aria-label="권한 표"
        >
          <table data-testid="table">
            <thead>
              <tr>
                <th style={{ textAlign: "start" }}>권한</th>
                <th style={{ textAlign: "start" }}>일반</th>
                <th style={{ textAlign: "start" }}>입금 기한</th>
              </tr>
            </thead>
            <tbody>
              {[2, 1, 0, -1].map((left, i) => (
                <tr key={left}>
                  <td>권한 {i + 1}</td>
                  <td>
                    <Mark isOn={i % 2 === 0} />
                  </td>
                  <td>
                    <DueText {...due(left - day)} data-testid={`row-${i}`} />
                  </td>
                </tr>
              ))}
              <tr>
                <td>긴 글</td>
                <td>
                  <Mark isOn>{KO60}</Mark>
                </td>
                <td>
                  <DueText text={KO60} data-testid="cell-long" />
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <Button
          variant="outline"
          data-testid="next-day"
          onPress={() => setDay((d) => d + 1)}
        >
          하루 뒤
        </Button>
      </Section>
      <Section id="long" title="긴 글">
        <Mark isOn data-testid="long-mark">
          {KO60}
        </Mark>
        <Mark isOn={false}>{EN60}</Mark>
        <DueText tone="over" text={KO60} data-testid="long-due" />
        <DueText tone="today" text={EN60} icon={CalendarClock} />
      </Section>
    </>
  )
}
