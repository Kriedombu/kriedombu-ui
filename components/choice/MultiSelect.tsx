"use client"

import { useCopy } from "../copy/copy-context.tsx"
import { assertField } from "../input/field-parts.tsx"
import type { ChoiceFieldProps } from "./choice-field.ts"
import { SelectBase, type SelectOption } from "./select-base.tsx"
import { useControlled } from "./use-controlled.ts"

export type MultiSelectProps = ChoiceFieldProps & {
  options: readonly SelectOption[]
  value?: readonly string[]
  defaultValue?: readonly string[]
  onChange?: (value: string[]) => void
  /** 필드에 보일 글 — 기본은 이름을 쉼표로 이음 */
  formatValue?: (values: readonly string[]) => string
  placeholder?: string
}

const NONE: readonly string[] = []

/** 여러 개 선택(명세 33) */
export function MultiSelect({
  options,
  value,
  defaultValue = NONE,
  onChange,
  formatValue,
  placeholder,
  ...field
}: MultiSelectProps) {
  assertField(field, "MultiSelect")
  const copy = useCopy()
  const [picked, setPicked] = useControlled<readonly string[]>(
    value,
    defaultValue,
    onChange && ((v) => onChange([...v]))
  )
  const text = !picked.length
    ? ""
    : formatValue
      ? formatValue(picked)
      : // 보기의 차례로 잇는다 — 고른 차례가 바뀌어도 글이 같다
        options
          .filter((o) => picked.includes(o.value))
          .map((o) => o.label)
          .join(copy.multi.separator)
  return (
    <SelectBase
      slot="multi-select"
      mode="multiple"
      field={field}
      options={options}
      keys={picked}
      onKeys={(k) => setPicked((k as readonly string[]).map(String))}
      text={text}
      placeholder={placeholder}
    />
  )
}
