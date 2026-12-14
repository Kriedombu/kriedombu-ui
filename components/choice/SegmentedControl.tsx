"use client"

// segmented control · 점수 스케일(명세 35) — 옮기면 바로 선택되는 라디오 그룹. HeroUI ToggleButtonGroup은 화살표가 포커스만 옮겨 쓰지 않는다
import { useRef, type ReactNode } from "react"
import { Radio, RadioGroup } from "react-aria-components"

import { useCopy } from "../copy/copy-context.tsx"
import { domProps } from "../core/dom-props.ts"
import {
  assertField,
  FieldLabel,
  FieldNote,
  saidName,
} from "../input/field-parts.tsx"
import { splitField, type ChoiceFieldProps } from "./choice-field.ts"
import { useInputAttrs } from "./input-attrs.ts"
import { useControlled } from "./use-controlled.ts"
import { useEarlyOne } from "./use-early.ts"

export type SegmentOption = {
  value: string
  label: ReactNode
  isDisabled?: boolean
  /** 읽는 이름 — 점수 세그먼트는 「내 점수 8」처럼 */
  "aria-label"?: string
}

export type SegmentedControlProps = ChoiceFieldProps & {
  options: readonly SegmentOption[]
  /** null이면 아무것도 선택하지 않음 */
  value?: string | null
  defaultValue?: string | null
  /** 고른 세그먼트가 바뀔 때 새 값 — 하이드레이션 전에 누른 세그먼트는 붙은 직후 받는다. 읽기 전용 · 저장 중에는 바뀌지 않음 */
  onChange?: (value: string | null) => void
  /** 같은 너비로 채움 */
  fullWidth?: boolean
  /** score는 세그먼트 10개 — 부모 400 이하에서 다섯씩 두 줄 */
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
  // 읽기 전용은 이름에 — NVDA는 라디오 그룹의 읽기 전용을 말하지 않는다
  const said = f.isReadOnly && copy.select.readOnly
  const [picked, setPicked] = useControlled(value, defaultValue, onChange)
  const first = options.find((o) => !o.isDisabled)?.value
  // 하이드레이션 전에 누른 세그먼트 — 하이드레이션 직후 받는다(05 20-5). 막힌 세그먼트 · 마감 · 비활성 그룹은 받지 않는다
  const box = useRef<HTMLDivElement>(null)
  useEarlyOne(
    box,
    picked,
    setPicked,
    (v) =>
      !f.isLocked &&
      !f.isDisabled &&
      options.some((o) => o.value === v && !o.isDisabled)
  )
  return (
    <RadioGroup
      {...domProps(f.rest, "segmented-control")}
      {...saidName(f.rest["aria-label"], said)}
      {...f.state}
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
      <FieldLabel {...f.labelProps} said={said} />
      {options.length ? (
        <div ref={box} className="kui-seg-frame">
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
