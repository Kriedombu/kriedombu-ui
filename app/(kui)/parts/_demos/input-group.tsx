"use client"

import { useState } from "react"
import { Button, Field, InputGroup } from "kriedombu-ui"

import { COLS } from "./_cols"
import { EN60, KO60, Section } from "./_section"

const STATES = [
  ["plain", {}],
  ["invalid", { errorMessage: "주소 형식이 아닙니다." }],
  ["warning", { warningMessage: "원문에서 근거를 찾지 못했습니다" }],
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

export default function InputGroupDemo() {
  const [early, setEarly] = useState("")
  const [calls, setCalls] = useState(0)
  const [busy, setBusy] = useState(false)
  const [runs, setRuns] = useState(0)
  return (
    <>
      <Section id="basic" title="앞 · 뒤 · 둘 다 · 없음">
        <div style={COLS}>
          <Field
            data-testid="both"
            label="홈페이지"
            prefix="https://"
            suffix="kg"
            defaultValue="kriedombu"
            description="아래 글은 칸의 안쪽에 맞춥니다."
          />
          <Field
            data-testid="prefix"
            label="주소"
            prefix="https://"
            description="도움말입니다."
          />
          <Field
            data-testid="suffix"
            label="중량"
            suffix="kg"
            description="도움말입니다."
          />
          <Field
            data-testid="none"
            label="붙임 없음"
            description="도움말입니다."
          />
          <Field
            data-testid="aria"
            aria-label="홈페이지"
            prefix="https://"
            suffix=".com"
          />
        </div>
      </Section>
      <Section id="button" title="단추 붙임">
        <div style={COLS}>
          <Field
            data-testid="btn"
            label="쿠폰 번호"
            suffix={
              <Button
                size="xs"
                variant="ghost"
                data-testid="apply"
                isPending={busy}
                onPress={() => {
                  setRuns((n) => n + 1)
                  setBusy(true)
                  setTimeout(() => setBusy(false), 800)
                }}
              >
                적용
              </Button>
            }
          />
          <output data-testid="runs">{runs}</output>
        </div>
      </Section>
      <Section id="alone" title="상자만">
        <InputGroup data-testid="alone" prefix="앞" suffix="뒤">
          <input
            aria-label="상자 안 입력"
            className="kui-input-inner"
            data-before-affix=""
          />
        </InputGroup>
      </Section>
      <Section id="states" title="상태와 겹침">
        <div style={COLS}>
          {STATES.map(([id, p]) => (
            <Field
              key={id}
              data-testid={`s-${id}`}
              label={`칸 ${id}`}
              prefix="https://"
              suffix=".com"
              defaultValue="kriedombu"
              {...p}
            />
          ))}
        </div>
      </Section>
      <Section id="early" title="붙기 전에 친 글">
        <Field
          data-testid="early"
          label="주소"
          prefix="https://"
          value={early}
          onChange={(v) => {
            setEarly(v)
            setCalls((n) => n + 1)
          }}
        />
        <output data-testid="early-out">{`${early}|${calls}`}</output>
      </Section>
      <Section id="long" title="긴 글 · 긴 붙임">
        <div style={COLS}>
          <Field
            data-testid="long"
            label="주소"
            prefix="https://"
            suffix=".com"
            defaultValue={KO60}
          />
          <Field
            data-testid="long-affix"
            label="주소"
            prefix={EN60}
            suffix={KO60}
            defaultValue={EN60}
          />
        </div>
      </Section>
    </>
  )
}
