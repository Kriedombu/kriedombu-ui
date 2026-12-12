"use client"

import { useState } from "react"
import {
  Button,
  DateField,
  DetailList,
  Scope,
  dateRangeText,
  dateText,
  dateTimeText,
} from "kriedombu-ui"
import { focusFirstError } from "kriedombu-ui/app"

import { COLS } from "./_cols"
import { KO60, Section } from "./_section"
import { TestOut } from "./_test-out"

const STATES = [
  ["plain", {}],
  ["invalid", { errorMessage: "이미 마감한 날짜입니다." }],
  ["warning", { warningMessage: "공휴일입니다." }],
  ["readonly", { isReadOnly: true }],
  ["disabled", { isDisabled: true }],
  ["pending", { isPending: true }],
  [
    "invalid-warning",
    { errorMessage: "오류 글입니다.", warningMessage: "주의 글입니다." },
  ],
  ["invalid-readonly", { errorMessage: "오류 글입니다.", isReadOnly: true }],
  ["warning-readonly", { warningMessage: "주의 글입니다.", isReadOnly: true }],
  ["disabled-invalid", { errorMessage: "오류 글입니다.", isDisabled: true }],
] as const

/** 기준 날 — 그림이 날마다 바뀌지 않게 고정(컴포넌트는 시계를 보지 않는다 · 앱이 서버 시각 하나로 준다) */
const TODAY = "2026-12-07"

/** 판정 G9-1 … G9-8(docs/누락-기능-G-판정.md) · G19-1 … 4(docs/누락-기능-G15-G27-판정.md) 꼴 사례 — 서버와 브라우저가 같은 글(런타임 ICU 없음 · 결정 121) */
const DATE_TEXTS = [
  { label: "숫자 꼴(기본)", value: dateText("2026-10-12") },
  {
    label: "월일 꼴",
    value: dateText("2026-10-12", { style: "monthDay", today: TODAY }),
  },
  {
    label: "월일 꼴 + 요일",
    value: dateText("2026-10-12", {
      style: "monthDay",
      weekday: true,
      today: TODAY,
    }),
  },
  {
    label: "기준 날과 다른 해",
    value: dateText("2027-01-04", {
      style: "monthDay",
      weekday: true,
      today: TODAY,
    }),
  },
  {
    label: "긴 꼴 + 요일",
    value: dateText("2026-10-12", { style: "long", weekday: true }),
  },
  {
    label: "기간(월일 꼴)",
    value: dateRangeText("2026-12-29", "2027-01-04", {
      style: "monthDay",
      today: TODAY,
    }),
  },
  { label: "시각이 든 값의 날짜", value: dateText("2026-12-06T15:30:00Z") },
  { label: "날짜 + 시각", value: dateTimeText("2026-12-07T00:05:00Z") },
  {
    label: "짧은 꼴(차트 축)",
    value: dateText("2026-10-12", { style: "short", today: TODAY }),
  },
  {
    label: "짧은 꼴 · 기준 날과 다른 해",
    value: dateText("2025-12-29", { style: "short", today: TODAY }),
  },
  {
    label: "짧은 꼴 기간(툴팁 · 글 요약)",
    value: dateRangeText("2026-11-16", "2026-11-22", {
      style: "short",
      today: TODAY,
    }),
  },
] as const

export default function DateFieldDemo() {
  const [a, setA] = useState("")
  const [log, setLog] = useState<string[]>([])
  const [b, setB] = useState("2026-11-25")
  const [ranged, setRanged] = useState("2027-01-11")
  const [error, setError] = useState("")
  const [sent, setSent] = useState<string[]>([])
  return (
    <>
      <Section id="basic" title="기본">
        <form
          noValidate
          style={COLS}
          data-testid="form"
          onSubmit={(e) => {
            e.preventDefault()
            setSent((s) => [
              ...s,
              String(new FormData(e.currentTarget).get("d")),
            ])
          }}
        >
          <DateField
            data-testid="a"
            label="납품 희망일"
            name="d"
            value={a}
            description="평일만 납품합니다."
            onChange={(v) => {
              setA(v)
              setLog((l) => [...l, v])
            }}
          />
          <DateField data-testid="b" label="주문일" value={b} onChange={setB} />
          <DateField
            data-testid="zero"
            label="시작일"
            defaultValue="2027-01-04"
          />
          <DateField
            data-testid="bad"
            label="못 읽는 글"
            defaultValue="2026-13-99"
          />
          <DateField data-testid="aria" aria-label="라벨 없는 날짜" />
          <div className="demo-row">
            <Button type="submit" data-testid="submit">
              제출
            </Button>
            <Button
              variant="outline"
              data-testid="reset"
              onPress={() => setB("2026-11-25")}
            >
              11월 25일로
            </Button>
          </div>
        </form>
        <TestOut data-testid="log">{log.join("|")}</TestOut>
        <TestOut data-testid="b-out">{b}</TestOut>
        <TestOut data-testid="sent">{sent.join("|")}</TestOut>
      </Section>
      <Section id="calendar" title="달력 · 선택할 수 있는 기간(17+)">
        <div style={COLS}>
          <DateField
            data-testid="cal"
            label="납품 희망일"
            withCalendar
            defaultValue="2026-11-11"
          />
          <DateField
            data-testid="ranged"
            label="1순위 시작일"
            withCalendar
            minValue="2027-01-04"
            maxValue="2027-02-20"
            value={ranged}
            onChange={setRanged}
          />
          <DateField data-testid="empty" label="빈 달력" withCalendar />
          <DateField
            data-testid="future"
            label="내년부터"
            withCalendar
            minValue="2027-03-01"
          />
          <DateField
            data-testid="cal-ro"
            label="읽기 전용"
            withCalendar
            isReadOnly
            defaultValue="2026-11-11"
          />
          <DateField
            data-testid="cal-dis"
            label="비활성"
            withCalendar
            isDisabled
            defaultValue="2026-11-11"
          />
        </div>
        <TestOut data-testid="ranged-out">{ranged}</TestOut>
      </Section>
      <Section id="roomy" title="roomy 스코프의 달력">
        <Scope density="roomy">
          <DateField
            data-testid="roomy"
            label="납품 희망일"
            withCalendar
            defaultValue="2026-11-11"
          />
        </Scope>
      </Section>
      <Section id="states" title="상태와 겹침">
        <div style={COLS}>
          {STATES.map(([id, p]) => (
            <DateField
              key={id}
              data-testid={`s-${id}`}
              label={`칸 ${id}`}
              defaultValue="2026-11-25"
              {...p}
            />
          ))}
        </div>
      </Section>
      <Section id="required" title="필수를 비우고 냄">
        <form
          noValidate
          className="demo-col"
          style={{ maxWidth: 448 }}
          onSubmit={(e) => {
            e.preventDefault()
            const form = e.currentTarget
            setError(
              new FormData(form).get("need") ? "" : "날짜를 선택해 주십시오"
            )
            requestAnimationFrame(() => focusFirstError(form))
          }}
        >
          <DateField
            data-testid="need"
            label="납품일"
            name="need"
            isRequired
            errorMessage={error || undefined}
          />
          <div>
            <Button type="submit" data-testid="need-go">
              저장
            </Button>
          </div>
        </form>
      </Section>
      <Section id="long" title="긴 글">
        <div style={COLS}>
          <DateField
            data-testid="long"
            label={KO60}
            errorMessage={KO60}
            withCalendar
          />
        </div>
      </Section>
      <Section
        id="date-text"
        title="날짜 글 — 꼴 넷 · 요일 · 연도 · 시각(누락 기능 G9 · G19)"
      >
        <DetailList data-testid="date-text" items={DATE_TEXTS} />
      </Section>
      <Section id="early" title="하이드레이션 전">
        <DateField data-testid="early" label="날짜" name="early" />
      </Section>
    </>
  )
}
