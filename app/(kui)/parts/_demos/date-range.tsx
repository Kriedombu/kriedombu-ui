"use client"

import { useState } from "react"
import {
  Button,
  DateRange,
  dateRangeText,
  type DateRangeValue,
} from "kriedombu-ui"
import { focusFirstError } from "kriedombu-ui/app"

import { KO60, Section } from "./_section"
import { TestOut } from "./_test-out"

const DAY = { from: "2026-11-01", to: "2026-11-25" }
const STATES = [
  ["plain", {}],
  ["warning", { warningMessage: "공휴일이 들어 있습니다." }],
  ["readonly", { isReadOnly: true }],
  ["disabled", { isDisabled: true, description: "쓸 수 없습니다." }],
  ["pending", { isPending: true }],
] as const

export default function DateRangeDemo() {
  const [v, setV] = useState<DateRangeValue>({ from: "", to: "" })
  const [error, setError] = useState("")
  const [applied, setApplied] = useState<string[]>([])
  const [keys, setKeys] = useState(0)
  return (
    <>
      <Section id="basic" title="기간">
        <form
          noValidate
          className="demo-col"
          style={{ maxWidth: 448 }}
          data-testid="form"
          onSubmit={(e) => {
            e.preventDefault()
            const form = e.currentTarget
            setError(
              v.from && v.to && v.from > v.to
                ? "시작일이 종료일보다 늦습니다."
                : ""
            )
            requestAnimationFrame(() => {
              if (focusFirstError(form)) return
              const d = new FormData(form)
              setApplied((a) => [...a, `${d.get("pFrom")},${d.get("pTo")}`])
            })
          }}
        >
          <DateRange
            data-testid="range"
            label="주문 기간"
            name="p"
            value={v}
            onChange={setV}
            errorMessage={error || undefined}
            onKeyDown={(e) => {
              if (e.key === "Enter") setKeys((n) => n + 1)
            }}
          />
          <div className="demo-row">
            <Button type="submit" data-testid="apply">
              적용
            </Button>
            <Button type="button" variant="outline" data-testid="reset-btn">
              다음
            </Button>
          </div>
        </form>
        <TestOut data-testid="out">{JSON.stringify(v)}</TestOut>
        <TestOut data-testid="text">{dateRangeText(v.from, v.to)}</TestOut>
        <TestOut data-testid="applied">{applied.join("|")}</TestOut>
        <TestOut data-testid="keys">{keys}</TestOut>
      </Section>
      <Section id="calendar" title="달력 · 기간 제한 · 보이는 그룹 이름">
        <div style={{ maxWidth: 448 }}>
          <DateRange
            data-testid="cal"
            label="대관 기간"
            showLabel
            withCalendar
            minValue="2026-11-04"
            maxValue="2026-11-20"
            defaultValue={{ from: "2026-11-10", to: "2026-11-12" }}
          />
        </div>
      </Section>
      <Section id="states" title="상태">
        <div className="demo-col" style={{ maxWidth: 448 }}>
          {STATES.map(([id, p]) => (
            <DateRange
              key={id}
              data-testid={`s-${id}`}
              label={`기간 ${id}`}
              defaultValue={DAY}
              {...p}
            />
          ))}
          <DateRange
            data-testid="s-required"
            label="기간 필수"
            isRequired
            errorMessage={KO60}
          />
          <DateRange
            data-testid="s-same"
            label="같은 날"
            defaultValue={{ from: "2026-11-25", to: "2026-11-25" }}
          />
        </div>
      </Section>
      <Section id="width" title="너비 — 360부터 나란히">
        <div className="demo-scroll" data-scroll-x="">
          {[328, 359, 360].map((w) => (
            <div key={w} style={{ width: w }}>
              <DateRange
                data-testid={`w-${w}`}
                label={`너비 ${w}`}
                defaultValue={DAY}
              />
            </div>
          ))}
        </div>
      </Section>
      <Section
        id="width-prop"
        title="width — fit(필드 둘 × 140) · half · quarter(부모 720)"
      >
        <div className="demo-scroll" data-scroll-x="">
          <div style={{ width: 720 }} className="demo-col" data-testid="wp">
            {(["fit", "half", "quarter"] as const).map((w) => (
              <DateRange
                key={w}
                data-testid={`wp-${w}`}
                label={`너비 ${w}`}
                width={w}
                defaultValue={DAY}
              />
            ))}
          </div>
        </div>
        <div style={{ width: 240 }} data-testid="wp-narrow">
          <DateRange
            data-testid="wp-fit-narrow"
            label="좁은 부모의 fit"
            width="fit"
            defaultValue={DAY}
          />
        </div>
      </Section>
    </>
  )
}
