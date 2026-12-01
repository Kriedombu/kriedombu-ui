"use client"

import { useState } from "react"
import { Button, DateField, Scope } from "kriedombu-ui"
import { focusFirstError } from "kriedombu-ui/app"

import { COLS } from "./_cols"
import { KO60, Section } from "./_section"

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
          <DateField data-testid="aria" aria-label="이름표 없는 날짜" />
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
        <output data-testid="log">{log.join("|")}</output>
        <output data-testid="b-out">{b}</output>
        <output data-testid="sent">{sent.join("|")}</output>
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
        <output data-testid="ranged-out">{ranged}</output>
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
      <Section id="early" title="하이드레이션 전">
        <DateField data-testid="early" label="날짜" name="early" />
      </Section>
    </>
  )
}
