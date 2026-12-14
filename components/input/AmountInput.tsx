"use client"

// 금액 · 수 입력(명세 15) — 텍스트 필드. HeroUI NumberField는 「100.5」 「12a3」의 글자를 소리 없이 버리고, 필드를 떠나야 값이 확정돼
// 「저장」 첫 클릭이 빗나갔다(대런 어드민 form-fields.tsx:169-173)
import { useId, useRef, useState, type Ref } from "react"

import { useCopy } from "../copy/copy-context.tsx"
import type { DomProps } from "../core/dom-props.ts"
import type { FieldCommonProps, FieldWidthProps } from "./field-parts.tsx"
import { FieldShell, setRef, type FieldEvents } from "./field-shell.tsx"
import { InputGroup } from "./InputGroup.tsx"
import { useFieldText } from "./use-field-text.ts"
import { useRenderState } from "../core/render-state.ts"

export type AmountInputProps = DomProps &
  FieldCommonProps &
  FieldWidthProps &
  FieldEvents & {
    /** 비면 null. 수가 아니면 onChange에 NaN */
    value?: number | null
    defaultValue?: number | null
    /** 칠 때마다 읽은 수 — 비면 null, 수로 읽지 못하면(음수 · 소수 자리 · 자리 넘침) NaN이고 필드에 오류 글이 나온다 */
    onChange?: (v: number | null) => void
    /** 뒤 단위(「원」) */
    unit?: string
    /** 소수 자리 */
    maxFractionDigits?: number
    /** 떠날 때 쉼표 — false면 친 글 그대로 */
    groupOnBlur?: boolean
    /** 정수 자리(소수 필드는 소수까지 합쳐 15자리) */
    maxDigits?: number
    /** 빈 필드의 안내 글 */
    placeholder?: string
    inputRef?: Ref<HTMLInputElement>
  }

export type AmountProblem =
  "notInteger" | "notDecimal" | "tooLong" | "noNegative"
/** 수의 정밀도가 지켜지는 자리(05 20-10) */
const TOTAL_DIGITS = 15

/** 금액 글 → 수. 쉼표 · 빈칸은 뺀다. 비면 null · 0 이상의 수가 아니면 NaN과 이유 */
export function parseAmount(
  text: string,
  { maxFractionDigits = 0, maxDigits = TOTAL_DIGITS } = {}
): { value: number | null; problem?: AmountProblem; limit?: number } {
  const isDecimal = maxFractionDigits > 0
  const t = text.replace(/[,\s]/g, "")
  // 소수 필드의 「.」은 「.5」를 치는 중이다
  if (t === "" || (isDecimal && t === ".")) return { value: null }
  if (/^[-−]\d*\.?\d*$/.test(t)) return { value: NaN, problem: "noNegative" }
  const kind = isDecimal ? "notDecimal" : "notInteger"
  const m = isDecimal ? /^(\d*)(?:\.(\d*))?$/.exec(t) : /^(\d+)$/.exec(t)
  const whole = m?.[1] ?? ""
  const part = m?.[2] ?? ""
  if (!m || part.length > maxFractionDigits)
    return { value: NaN, problem: kind }
  if (whole.length > maxDigits)
    return { value: NaN, problem: "tooLong", limit: maxDigits }
  if (whole.length + part.length > TOTAL_DIGITS)
    return { value: NaN, problem: "tooLong", limit: TOTAL_DIGITS }
  return { value: Number(`${whole || "0"}.${part || "0"}`) }
}

export function AmountInput({
  value,
  defaultValue = null,
  onChange,
  unit,
  maxFractionDigits = 0,
  groupOnBlur = true,
  maxDigits = TOTAL_DIGITS,
  placeholder,
  inputRef,
  onBlur,
  ...common
}: AmountInputProps) {
  const copy = useCopy()
  const uid = useId()
  const el = useRef<HTMLInputElement>(null)
  const read = (t: string) => parseAmount(t, { maxFractionDigits, maxDigits })
  const show = (v: number | null | undefined) => {
    if (v === null || v === undefined || Number.isNaN(v)) return ""
    return groupOnBlur
      ? v.toLocaleString("ko-KR", { maximumFractionDigits: maxFractionDigits })
      : String(v)
  }
  const [text, setText] = useRenderState(() =>
    show(value === undefined ? defaultValue : value)
  )
  // 밖에서 값이 바뀌면 글을 맞춘다 — 친 글과 같은 수면 건드리지 않고(치는 중 쉼표가 끼지 않게), NaN은 이 필드가 알린 것이라 무시(05 20-9)
  const [seen, setSeen] = useState(value)
  if (value !== undefined && !Object.is(seen, value)) {
    setSeen(value)
    if (!Number.isNaN(value) && !Object.is(read(text).value, value))
      setText(show(value))
  }
  const now = read(text)
  const field = useFieldText({
    value: text,
    onChange: (t) => {
      setText(t)
      onChange?.(read(t).value)
    },
    inputRef: el,
  })
  const problem =
    now.problem &&
    (now.problem === "notDecimal"
      ? copy.amount.notDecimal(maxFractionDigits)
      : now.problem === "tooLong"
        ? copy.amount.tooLong(now.limit ?? maxDigits)
        : copy.amount[now.problem])
  const suffixId = unit ? `${uid}-unit` : undefined
  const leave = () => {
    const v = read(text).value
    if (v === null) setText("")
    else if (!Number.isNaN(v)) {
      // 「12.」 「.5」는 12 · 0.5로(05 20-8)
      if (groupOnBlur || /^\.|\.$/.test(text.trim())) setText(show(v))
      // 쉼표 없는 필드도 앞자리 0은 지운다 — 「0001」은 1로 읽히는데 글은 0001로 남아 앱의 「1」 오류와 어긋나 보였다
      else setText(text.trim().replace(/^[\s,0]+(?=\d)/, ""))
    }
    onBlur?.()
  }
  return (
    <FieldShell
      {...common}
      slot="amount-input"
      field={field}
      controlRef={el}
      ownError={problem}
      inputMode={maxFractionDigits > 0 ? "decimal" : "numeric"}
      autoComplete={common.autoComplete ?? "off"}
      suffixId={suffixId}
      hidesName
      onBlur={leave}
      after={
        common.name && (
          <input
            type="hidden"
            name={common.name}
            form={common.form}
            disabled={common.isDisabled}
            // 수가 아니면 친 글을 그대로 — 서버가 거절할 수 있게
            value={
              now.value === null
                ? ""
                : Number.isNaN(now.value)
                  ? text
                  : String(now.value)
            }
          />
        )
      }
    >
      <InputGroup
        isDisabled={common.isDisabled}
        suffix={unit}
        suffixId={suffixId}
        placeholder={placeholder}
        isNumeric
        hasLine={false}
        inputRef={(node) => {
          el.current = node
          setRef(inputRef, node)
        }}
      />
    </FieldShell>
  )
}
