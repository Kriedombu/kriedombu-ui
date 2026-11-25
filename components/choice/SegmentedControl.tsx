"use client"

// 나눔 선택 · 점수 줄(명세 35) — 옮기면 바로 선택되는 라디오 묶음. HeroUI ToggleButtonGroup은 화살표가 초점만 옮겨 쓰지 않는다
import type { ReactNode } from "react"
import { Radio, RadioGroup } from "react-aria-components"

import { useCopy } from "../copy/copy-context.tsx"
import { domProps } from "../core/dom-props.ts"
import { assertField, FieldLabel, FieldNote } from "../input/field-parts.tsx"
import { splitField, type ChoiceFieldProps } from "./choice-field.ts"
import { useInputAttrs } from "./input-attrs.ts"
import { useControlled } from "./use-controlled.ts"

export type SegmentOption = {
  value: string
  label: ReactNode
  isDisabled?: boolean
  /** 읽는 이름 — 점수 칸은 「내 점수 8」처럼 */
  "aria-label"?: string
}

export type SegmentedControlProps = ChoiceFieldProps & {
  options: readonly SegmentOption[]
  /** null이면 아무것도 선택하지 않음 */
  value?: string | null
  defaultValue?: string | null
  onChange?: (value: string | null) => void
  /** 같은 폭으로 채움 */
  fullWidth?: boolean
  /** score는 10칸 — 부모 400 이하에서 다섯씩 두 줄 */
  scale?: "auto" | "score"
}

export function SegmentedControl({
  options,
  value,
  defaultValue = null,
  onChange,
  fullWidth = false,
  scale = "auto",
  ...props
}: SegmentedControlProps) {
  assertField(props, "SegmentedControl")
  const copy = useCopy()
  const f = splitField(props)
  const [picked, setPicked] = useControlled(value, defaultValue, onChange)
  const first = options.find((o) => !o.isDisabled)?.value
  return (
    <RadioGroup
      {...domProps(f.rest)}
      {...f.state}
      data-slot="segmented-control"
      data-scale={scale}
      data-full={fullWidth || undefined}
      className="kui-seg"
      value={picked}
      onChange={setPicked}
      orientation="horizontal"
      name={f.name}
      form={f.form}
      isRequired={f.isRequired}
      isInvalid={f.isInvalid}
      isDisabled={f.isDisabled}
      isReadOnly={f.isLocked}
      validationBehavior="aria"
    >
      <FieldLabel {...f.labelProps} />
      {options.length ? (
        <div className="kui-seg-frame">
          {options.map((o) => (
            <Segment key={o.value} option={o} isTarget={o.value === first} />
          ))}
        </div>
      ) : (
        <p className="kui-choice-none">{copy.select.empty}</p>
      )}
      <FieldNote {...f.noteProps} inset={false} />
    </RadioGroup>
  )
}

function Segment({
  option,
  isTarget,
}: {
  option: SegmentOption
  isTarget: boolean
}) {
  const inputRef = useInputAttrs({ isTarget })
  return (
    <Radio
      value={option.value}
      isDisabled={option.isDisabled}
      aria-label={option["aria-label"]}
      inputRef={inputRef}
      className="kui-seg-item"
    >
      {option.label}
    </Radio>
  )
}
