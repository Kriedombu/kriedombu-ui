"use client"

// 은행 필드(명세 22) — 대런 웹 kit/bank-field.tsx · 어드민 trade/bank-field.tsx
//  - 31 Select(목록 + 「기타(직접 입력)」) → 기타를 고르면 그 아래 Field 하나(사이 --k — 05 폼 간격 1A)
//  - 기타에서 다른 은행으로 바꿔도 이름 글은 버리지 않고 숨김만(어드민 { ...value, bank }) — 숨긴 필드는 폼에 포함되지 않는다
//  - 「기타: 이름」으로 묶어 보내기와 저장된 글을 되풀기는 앱(어드민 bankValueOf · bankDraftOf)
import { Select } from "../choice/Select.tsx"
import { useControlled } from "../choice/use-controlled.ts"
import { useCopy } from "../copy/copy-context.tsx"
import { domProps, type DomProps } from "../core/dom-props.ts"
import { Field } from "./Field.tsx"

/** 고르는 값 「기타(직접 입력)」 */
export const BANK_OTHER = "__other"

/** 고른 은행(없으면 null · 기타면 BANK_OTHER)과 기타의 이름 글 */
export type BankValue = { bank: string | null; other: string }

export type BankFieldProps = DomProps & {
  /** 은행 목록(앱의 설정) */
  banks: readonly string[]
  value?: BankValue
  defaultValue?: BankValue
  /** 은행을 고르거나 기타 이름을 칠 때 — 둘을 함께 담은 새 값 */
  onChange?: (value: BankValue) => void
  /** 기타 이름의 길이 상한(앱 — 대런 계약은 30자에서 접두어를 뺀 26) */
  otherMaxLength?: number
  /** 필드마다의 오류 — 한 번에 하나만 보인다(기타면 이름 쪽) */
  errors?: { bank?: string; other?: string }
  /** 기본 「은행」 */
  label?: string
  isRequired?: boolean
  /** 고르기 필드의 폼 이름 — 이름 필드는 {name}Other */
  name?: string
  form?: string
  isDisabled?: boolean
  /** 31을 따른다(react-aria Select에는 읽기 전용이 없어 31이 막는다) */
  isReadOnly?: boolean
  isPending?: boolean
}

const EMPTY: BankValue = { bank: null, other: "" }

export function BankField({
  banks,
  value,
  defaultValue = EMPTY,
  onChange,
  otherMaxLength,
  errors = {},
  label,
  isRequired = true,
  name,
  form,
  isDisabled,
  isReadOnly,
  isPending,
  ...rest
}: BankFieldProps) {
  const copy = useCopy().bank
  const [v, setV] = useControlled(value, defaultValue, onChange)
  const isOther = v.bank === BANK_OTHER
  const state = { isDisabled, isReadOnly, isPending, isRequired, form }
  return (
    <div {...domProps(rest, "bank-field")} className="kui-bank">
      <Select
        {...state}
        label={label ?? copy.label}
        placeholder={copy.placeholder}
        options={[
          ...banks.map((b) => ({ value: b, label: b })),
          { value: BANK_OTHER, label: copy.other },
        ]}
        value={v.bank}
        onChange={(bank) => setV({ ...v, bank })}
        errorMessage={isOther ? undefined : errors.bank}
        name={name}
      />
      {isOther && (
        <Field
          {...state}
          label={copy.otherLabel}
          description={copy.otherHelp}
          value={v.other}
          onChange={(other) => setV({ ...v, other })}
          maxLength={otherMaxLength}
          errorMessage={errors.other}
          name={name ? `${name}Other` : undefined}
        />
      )}
    </div>
  )
}
