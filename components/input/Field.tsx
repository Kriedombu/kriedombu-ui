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
    value?: string
    defaultValue?: string
    onChange?: (v: string) => void
    /** 전화는 tel, 이메일은 email(휴대폰 자판). 비밀번호는 24 */
    type?: "text" | "email" | "tel" | "url"
    inputMode?: FieldInputMode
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
