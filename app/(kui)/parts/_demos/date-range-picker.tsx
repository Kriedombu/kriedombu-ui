"use client"

// 18-2 범위 한 칸(DateRangePicker) — 필터 바 · 툴바의 기간. 버튼 → 창[미리 정한 범위 · 입력 · 달력] + 취소 · 적용
import { useState } from "react"
import {
  DateRange,
  DateRangePicker,
  FilterBar,
  FilterPick,
  SearchField,
  type DateRangePreset,
  type DateRangeValue,
} from "kriedombu-ui"

import { Section } from "./_section"
import { TestOut } from "./_test-out"

/** 기준 날 — 그림이 날마다 바뀌지 않게 고정. 미리 정한 범위는 앱이 오늘에서 계산해 준다 */
const PRESETS: DateRangePreset[] = [
  { label: "오늘", value: { from: "2026-12-07", to: "2026-12-07" } },
  { label: "어제", value: { from: "2026-12-06", to: "2026-12-06" } },
  { label: "최근 7일", value: { from: "2026-12-01", to: "2026-12-07" } },
  { label: "최근 30일", value: { from: "2026-11-08", to: "2026-12-07" } },
  { label: "지난달", value: { from: "2026-11-01", to: "2026-11-30" } },
]
const STATES = [
  { value: "wait", label: "승인 대기" },
  { value: "done", label: "완료" },
]

export default function DateRangePickerDemo() {
  const [v, setV] = useState<DateRangeValue>({ from: "", to: "" })
  const [calls, setCalls] = useState(0)
  const [fit, setFit] = useState<DateRangeValue>({ from: "", to: "" })
  return (
    <>
      <Section
        id="bar"
        title="필터 바 안 — 미리 정한 범위 · 입력 · 달력 · 취소 · 적용"
      >
        <FilterBar data-testid="bar" label="주문 필터">
          <SearchField label="주문 검색" onSearch={() => {}} />
          <FilterPick label="상태" options={STATES} />
          <DateRangePicker
            data-testid="drp"
            label="기간"
            presets={PRESETS}
            value={v}
            onChange={(x) => {
              setV(x)
              setCalls((n) => n + 1)
            }}
          />
        </FilterBar>
        <TestOut data-testid="drp-out">{JSON.stringify(v)}</TestOut>
        <TestOut data-testid="drp-calls">{calls}</TestOut>
      </Section>
      <Section
        id="plain"
        title="미리 정한 범위 없음 · 선택할 수 있는 기간 · 처음 값(지난달)"
      >
        <div className="demo-row">
          <DateRangePicker
            data-testid="drp-plain"
            label="정산 기간"
            defaultValue={{ from: "2026-11-01", to: "2026-11-30" }}
            minValue="2026-10-01"
            maxValue="2026-12-31"
          />
          <DateRangePicker
            data-testid="drp-preset"
            label="기간"
            presets={PRESETS}
            defaultValue={PRESETS[2].value}
          />
          <DateRangePicker data-testid="drp-off" label="기간" isDisabled />
        </div>
      </Section>
      <Section
        id="fit"
        title='필드 둘을 그대로 — DateRange width="fit"(필터 바 · 툴바)'
      >
        <FilterBar data-testid="fit-bar" label="정산 필터">
          <SearchField label="정산 검색" onSearch={() => {}} />
          <DateRange
            data-testid="fit"
            label="정산 기간"
            width="fit"
            value={fit}
            onChange={setFit}
          />
        </FilterBar>
      </Section>
    </>
  )
}
