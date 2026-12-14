"use client"

// 라디오 그룹(명세 29) — 원본 대런 어드민 form-fields.tsx ChoiceInput
import { Radio, RadioGroup as HeroRadioGroup } from "@heroui/react"
import { useRef } from "react"

import { useCopy } from "../copy/copy-context.tsx"
import { cx } from "../core/cx.ts"
import { domProps } from "../core/dom-props.ts"
import { SrGap } from "../core/sr-gap.tsx"
import {
  assertField,
  FieldLabel,
  FieldNote,
  saidName,
} from "../input/field-parts.tsx"
import {
  splitField,
  type ChoiceFieldProps,
  type ChoiceOption,
} from "./choice-field.ts"
import { useInputAttrs } from "./input-attrs.ts"
import { useControlled } from "./use-controlled.ts"
import { useEarlyOne } from "./use-early.ts"

export type RadioGroupProps = ChoiceFieldProps & {
  options: readonly ChoiceOption[]
  /** null이면 아무것도 선택하지 않음 */
  value?: string | null
  defaultValue?: string | null
  /** 고른 보기가 바뀔 때 새 값 — 하이드레이션 전에 누른 보기는 붙은 직후 받는다. 읽기 전용 · 저장 중에는 바뀌지 않음 */
  onChange?: (value: string | null) => void
  orientation?: "vertical" | "horizontal"
  /** 보기에 도움말이 있을 때 두 열(부모 640부터) */
  columns?: 1 | 2
}

export function RadioGroup({
  options,
  value,
  defaultValue = null,
  onChange,
  orientation = "vertical",
  columns = 1,
  ...props
}: RadioGroupProps) {
  assertField(props, "RadioGroup")
  const copy = useCopy()
  const f = splitField(props)
  // 읽기 전용은 이름에 — NVDA는 라디오 그룹의 읽기 전용을 말하지 않는다
  const said = f.isReadOnly && copy.select.readOnly
  const [picked, setPicked] = useControlled(value, defaultValue, onChange)
  const first = options.find((o) => !o.isDisabled)?.value
  // 하이드레이션 전에 누른 보기 — 하이드레이션 직후 받는다(05 20-5). 막힌 보기 · 마감 · 비활성 그룹은 받지 않는다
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
    <HeroRadioGroup
      {...domProps(f.rest, "radio-group")}
      {...saidName(f.rest["aria-label"], said)}
      {...f.state}
      className={cx("kui-choice-group", columns === 2 && "kui-choice-wide")}
      value={picked}
      onChange={setPicked}
      orientation={orientation}
      name={f.name}
      form={f.form}
      isRequired={f.isRequired}
      isInvalid={f.isInvalid}
      isDisabled={f.isDisabled}
      isReadOnly={f.isLocked}
      validationBehavior="aria"
    >
      <FieldLabel {...f.labelProps} said={said} />
      <div
        ref={box}
        className="kui-choice-options"
        data-columns={columns}
        data-flow={orientation}
      >
        {options.map((o) => (
          <RadioOption key={o.value} option={o} isTarget={o.value === first} />
        ))}
        {!options.length && (
          <p className="kui-choice-none">{copy.select.empty}</p>
        )}
      </div>
      <FieldNote {...f.noteProps} inset={false} />
    </HeroRadioGroup>
  )
}

function RadioOption({
  option,
  isTarget,
}: {
  option: ChoiceOption
  isTarget: boolean
}) {
  const inputRef = useInputAttrs({ isTarget })
  return (
    <Radio
      value={option.value}
      isDisabled={option.isDisabled}
      inputRef={inputRef}
      className="kui-choice"
    >
      <Radio.Content className="kui-choice-row">
        <Radio.Control className="kui-choice-box" data-kind="radio">
          <Radio.Indicator className="kui-choice-dot" />
        </Radio.Control>
        <span className="kui-choice-text">
          <span>{option.label}</span>
          {option.help && (
            <>
              <SrGap />
              <span className="kui-choice-help">{option.help}</span>
            </>
          )}
        </span>
      </Radio.Content>
    </Radio>
  )
}
