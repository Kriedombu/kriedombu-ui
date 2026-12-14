"use client"

import { Input } from "@heroui/react"
import { useId, useRef, type ReactNode, type Ref } from "react"

import type { DomProps } from "../core/dom-props.ts"
import type { CountProps } from "./CharacterCount.tsx"
import type { FieldCommonProps, FieldWidthProps } from "./field-parts.tsx"
import {
  FieldShell,
  setRef,
  type FieldEvents,
  type FieldInputMode,
} from "./field-shell.tsx"
import { InputGroup, isAffixText } from "./InputGroup.tsx"
import { useFieldText } from "./use-field-text.ts"

export type FieldProps = DomProps &
  FieldCommonProps &
  FieldWidthProps &
  CountProps &
  FieldEvents & {
    /** 글(제어됨) — 없으면 defaultValue에서 시작해 필드가 든다 */
    value?: string
    defaultValue?: string
    /** 글이 바뀔 때마다 새 글 — maxLength를 넘긴 새 글자는 잘라서 준다(한글 조합 중에는 자르지 않음) */
    onChange?: (v: string) => void
    /** 전화는 tel, 이메일은 email(휴대폰 자판). 비밀번호는 24 */
    type?: "text" | "email" | "tel" | "url"
    inputMode?: FieldInputMode
    /** 빈 필드의 안내 글 — 이름은 label · aria-label이 따로 준다 */
    placeholder?: string
    /** 앞뒤 붙임(109) — 앞의 글은 이름에, 뒤의 글은 설명에 이어진다 */
    prefix?: ReactNode
    suffix?: ReactNode
    inputRef?: Ref<HTMLInputElement>
  }

/** 입력 칸(명세 13) — 한 줄 글 */
export function Field({
  value,
  defaultValue,
  onChange,
  type = "text",
  placeholder,
  prefix,
  suffix,
  inputRef,
  ...common
}: FieldProps) {
  const uid = useId()
  const el = useRef<HTMLInputElement>(null)
  const ref = (node: HTMLInputElement | null) => {
    el.current = node
    setRef(inputRef, node)
  }
  const field = useFieldText({
    value,
    defaultValue,
    onChange,
    inputRef: el,
    maxLength: common.maxLength,
    countBy: common.countBy,
  })
  const prefixText = isAffixText(prefix) ? String(prefix) : undefined
  const prefixId = prefixText ? `${uid}-prefix` : undefined
  const suffixId = isAffixText(suffix) ? `${uid}-suffix` : undefined
  return (
    <FieldShell
      {...common}
      slot="field"
      type={type}
      field={field}
      controlRef={el}
      prefixText={prefixText}
      prefixId={prefixId}
      suffixId={suffixId}
    >
      {prefix || suffix ? (
        <InputGroup
          isDisabled={common.isDisabled}
          prefix={prefix}
          suffix={suffix}
          prefixId={prefixId}
          suffixId={suffixId}
          placeholder={placeholder}
          inputRef={ref}
        />
      ) : (
        <Input
          ref={ref}
          placeholder={placeholder}
          data-focus-target=""
          className="kui-box kui-input"
        />
      )}
    </FieldShell>
  )
}
