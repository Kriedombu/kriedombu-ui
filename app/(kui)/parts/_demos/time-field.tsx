"use client"

import { useState } from "react"
import { Button, TimeField } from "kriedombu-ui"
import { focusFirstError } from "kriedombu-ui/app"

import { COLS } from "./_cols"
import { KO60, Section } from "./_section"
import { TestOut } from "./_test-out"

const STATES = [
  ["plain", {}],
  ["invalid", { errorMessage: "이미 예약된 시각입니다." }],
  ["warning", { warningMessage: "점심시간입니다." }],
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

export default function TimeFieldDemo() {
  const [a, setA] = useState("")
  const [log, setLog] = useState<string[]>([])
  const [b, setB] = useState("09:05")
  const [ranged, setRanged] = useState("")
  const [error, setError] = useState("")
  const [sent, setSent] = useState<string[]>([])
  return (
    <>
      <Section id="basic" title="기본">
        <form
          noValidate
          style={COLS}
          onSubmit={(e) => {
            e.preventDefault()
            setSent((s) => [
              ...s,
              String(new FormData(e.currentTarget).get("t")),
            ])
          }}
        >
          <TimeField
            data-testid="a"
            label="방문 시각"
            name="t"
            description="30분 단위로 확인합니다."
            value={a}
            onChange={(v) => {
              setA(v)
              setLog((l) => [...l, v])
            }}
          />
          <TimeField data-testid="b" label="시작" value={b} onChange={setB} />
          {["00:00", "12:00", "23:59", "14:30:20", "25:99"].map((v) => (
            <TimeField
              key={v}
              data-testid={`v-${v}`}
              label={v}
              defaultValue={v}
            />
          ))}
          <TimeField data-testid="aria" aria-label="라벨 없는 시각" />
          <TimeField
            data-testid="h24"
            label="24시간제(오전 · 오후 없음)"
            hourCycle={24}
            defaultValue="21:05"
          />
          <div className="demo-row">
            <Button type="submit" data-testid="submit">
              제출
            </Button>
            <Button
              variant="outline"
              data-testid="reset"
              onPress={() => setB("09:05")}
            >
              9시 5분으로
            </Button>
          </div>
        </form>
        <TestOut data-testid="log">{log.join("|")}</TestOut>
        <TestOut data-testid="b-out">{b}</TestOut>
        <TestOut data-testid="sent">{sent.join("|")}</TestOut>
      </Section>
      <Section id="range" title="선택할 수 있는 시각">
        <div style={{ maxWidth: 448 }}>
          <TimeField
            data-testid="ranged"
            label="대관 시작"
            minValue="09:00"
            maxValue="18:00"
            value={ranged}
            onChange={setRanged}
          />
        </div>
        <TestOut data-testid="ranged-out">{ranged}</TestOut>
      </Section>
      <Section id="states" title="상태와 겹침">
        <div style={COLS}>
          {STATES.map(([id, p]) => (
            <TimeField
              key={id}
              data-testid={`s-${id}`}
              label={`필드 ${id}`}
              defaultValue="14:30"
              {...p}
            />
          ))}
        </div>
      </Section>
      <Section id="sample" title="시안 짝(스크린샷 비교 — 시안 26과 같은 내용)">
        <div style={{ maxWidth: 448 }}>
          <TimeField data-testid="v-time" label="방문 시각" />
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
              new FormData(form).get("need") ? "" : "시각을 입력해 주십시오"
            )
            requestAnimationFrame(() => focusFirstError(form))
          }}
        >
          <TimeField
            data-testid="need"
            label="도착 시각"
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
          <TimeField data-testid="long" label={KO60} errorMessage={KO60} />
        </div>
      </Section>
      <Section id="early" title="하이드레이션 전">
        <TimeField data-testid="early" label="시각" name="early" />
      </Section>
    </>
  )
}
