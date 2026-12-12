"use client"

import { useState } from "react"

import { assertField, type FieldWidth } from "../input/field-parts.tsx"
import type { ChoiceFieldProps } from "./choice-field.ts"
import { EMPTY_KEY, SelectBase, type SelectOption } from "./select-base.tsx"
import { useControlled } from "./use-controlled.ts"

export type SelectProps = ChoiceFieldProps & {
  options: readonly SelectOption[]
  /** null이면 아무것도 선택하지 않음 */
  value?: string | null
  defaultValue?: string | null
  onChange?: (value: string | null) => void
  placeholder?: string
  /** 맨 위 한 항목 — 고르면 null */
  emptyOption?: string
  /** 폼은 full, 툴바는 글 길이(fit). 부모의 1/2 · 1/4는 half · quarter(20 0-1 — W2 판정 5-1) */
  width?: "fit" | FieldWidth
}

/** 선택 필드(명세 31) */
export function Select({
  options,
  value,
  defaultValue = null,
  onChange,
  placeholder,
  emptyOption,
  width,
  ...field
}: SelectProps) {
  assertField(field, "Select")
  const [picked, setPicked] = useControlled(value, defaultValue, onChange)
  // 「정하지 않음」을 직접 골랐는지 — 처음부터 null이면 자리 표시자(05 10-15)
  const [choseEmpty, setChoseEmpty] = useState(false)
  if (
    process.env.NODE_ENV !== "production" &&
    picked !== null &&
    !options.some((o) => o.value === picked)
  )
    console.warn(`Select: 값 「${picked}」이 보기에 없습니다`)
  const isEmpty = picked === null && choseEmpty && Boolean(emptyOption)
  const key = isEmpty ? EMPTY_KEY : picked
  const text = isEmpty
    ? emptyOption!
    : (options.find((o) => o.value === picked)?.label ?? "")
  return (
    <SelectBase
      slot="select"
      mode="single"
      field={field}
      options={options}
      emptyOption={emptyOption}
      keys={key}
      onKeys={(k) => {
        const next = k === EMPTY_KEY || k === null ? null : String(k)
        setChoseEmpty(k === EMPTY_KEY)
        setPicked(next)
      }}
      text={text}
      placeholder={placeholder}
      width={width}
    />
  )
}
