"use client"

import { useState } from "react"
import { flushSync } from "react-dom"
import {
  BANK_OTHER,
  BankField,
  Button,
  Scope,
  type BankValue,
} from "kriedombu-ui"
import { focusFirstError } from "kriedombu-ui/app"

import { COLS } from "./_cols"
import { KO60, Section } from "./_section"
import { TestOut } from "./_test-out"

const BANKS = ["국민은행", "신한은행", "우리은행", "하나은행", "농협은행"]
/** 「기타: 」 머리 — 묶어 보내기와 되풀기는 앱(어드민 bankValueOf · bankDraftOf) */
const PREFIX = "기타: "
const MAX = 30

/** 저장된 글 → 고르기 · 이름(목록에 없는 옛 값은 기타의 이름으로) */
function draftOf(saved: string): BankValue {
  if (!saved) return { bank: null, other: "" }
  if (BANKS.includes(saved)) return { bank: saved, other: "" }
  return {
    bank: BANK_OTHER,
    other: saved.startsWith(PREFIX) ? saved.slice(PREFIX.length) : saved,
  }
}
const valueOf = (d: BankValue) =>
  d.bank === BANK_OTHER ? `${PREFIX}${d.other.trim()}` : (d.bank ?? "")
function errorsOf(d: BankValue): { bank?: string; other?: string } {
  if (!d.bank) return { bank: "은행을 선택해 주십시오" }
  if (d.bank === BANK_OTHER && !d.other.trim())
    return { other: "은행 이름을 입력해 주십시오" }
  return {}
}

const STATES = [
  ["empty", { value: { bank: null, other: "" } }],
  ["picked", { value: { bank: "신한은행", other: "" } }],
  ["other", { value: { bank: BANK_OTHER, other: "새마을금고" } }],
  [
    "invalid",
    {
      value: { bank: null, other: "" },
      errors: { bank: "은행을 선택해 주십시오" },
    },
  ],
  [
    "other-invalid",
    {
      value: { bank: BANK_OTHER, other: "" },
      errors: {
        bank: "은행을 선택해 주십시오",
        other: "은행 이름을 입력해 주십시오",
      },
    },
  ],
  [
    "disabled",
    { value: { bank: BANK_OTHER, other: "신협" }, isDisabled: true },
  ],
  [
    "readonly",
    { value: { bank: BANK_OTHER, other: "신협" }, isReadOnly: true },
  ],
  ["pending", { value: { bank: "우리은행", other: "" }, isPending: true }],
  ["long", { value: { bank: BANK_OTHER, other: KO60 } }],
] as const

export default function BankFieldDemo() {
  const [v, setV] = useState<BankValue>({ bank: null, other: "" })
  const [errors, setErrors] = useState<{ bank?: string; other?: string }>({})
  const [sent, setSent] = useState("")
  const [old, setOld] = useState(() => draftOf("부산저축은행"))
  return (
    <>
      <Section id="basic" title="고르고 보내기">
        <form
          noValidate
          data-testid="form"
          style={{ maxWidth: 448 }}
          className="demo-col"
          onSubmit={(e) => {
            e.preventDefault()
            const form = e.currentTarget
            const next = errorsOf(v)
            flushSync(() => setErrors(next))
            if (focusFirstError(form)) return
            const fd = new FormData(form)
            setSent(
              `${valueOf(v)}|${[...fd]
                .map(([k, x]) => `${k}=${String(x)}`)
                .join("&")}`
            )
          }}
        >
          <BankField
            data-testid="bank"
            banks={BANKS}
            name="bank"
            otherMaxLength={MAX - PREFIX.length}
            value={v}
            onChange={(n) => {
              setV(n)
              setErrors({})
            }}
            errors={errors}
          />
          <div className="demo-row">
            <Button type="submit" data-testid="submit">
              저장
            </Button>
          </div>
        </form>
        <TestOut data-testid="value">{JSON.stringify(v)}</TestOut>
        <TestOut data-testid="sent">{sent}</TestOut>
      </Section>
      <Section id="sample" title="시안 짝(스크린샷 비교 — 시안 22와 같은 내용)">
        <div style={{ maxWidth: 448 }}>
          <BankField
            data-testid="v-bank"
            banks={BANKS.slice(0, 4)}
            isRequired={false}
          />
        </div>
      </Section>
      <Section id="old" title="목록에 없는 옛 값(앱이 기타로 되풂)">
        <div className="demo-col" style={{ maxWidth: 448 }}>
          <BankField
            data-testid="old"
            banks={BANKS}
            value={old}
            onChange={setOld}
          />
          <TestOut data-testid="old-out">{valueOf(old)}</TestOut>
        </div>
      </Section>
      <Section id="roomy" title="roomy 스코프의 패널">
        <Scope density="roomy">
          <BankField data-testid="roomy" banks={BANKS} />
        </Scope>
      </Section>
      <Section id="states" title="상태">
        <div style={COLS}>
          {STATES.map(([id, p]) => (
            <BankField key={id} data-testid={id} banks={BANKS} {...p} />
          ))}
          <BankField
            data-testid="uncontrolled"
            banks={BANKS}
            defaultValue={{ bank: "하나은행", other: "" }}
          />
        </div>
      </Section>
    </>
  )
}
