"use client"

// 체크박스와 묶음(명세 28) — 원본 대런 어드민 form-fields.tsx ChecksInput · 웹 checkout-form.tsx 모두 동의
import {
  Checkbox as HeroCheckbox,
  CheckboxGroup as HeroCheckboxGroup,
} from "@heroui/react"
import { useRef, type ReactNode } from "react"

import { useCopy } from "../copy/copy-context.tsx"
import { cx } from "../core/cx.ts"
import { domProps } from "../core/dom-props.ts"
import { SrGap } from "../core/sr-gap.tsx"
import { assertField, FieldLabel, FieldNote } from "../input/field-parts.tsx"
import {
  splitField,
  type ChoiceFieldProps,
  type ChoiceOption,
} from "./choice-field.ts"
import { useInputAttrs } from "./input-attrs.ts"
import { SaidLabel } from "./select-base.tsx"
import { useControlled } from "./use-controlled.ts"
import { useEarlyChecked, useEarlyMany } from "./use-early.ts"

export type CheckboxProps = Omit<
  ChoiceFieldProps,
  "label" | "isLabelHidden" | "isOptional" | "hideRequiredMark" | "autoComplete"
> & {
  /** 글 — 누르는 자리. 링크는 밖에 둔다 */
  children: ReactNode
  isSelected?: boolean
  defaultSelected?: boolean
  onChange?: (isSelected: boolean) => void
  /** 「모두 동의」처럼 일부만 켜졌을 때 — 누르면 모두 켬(true), 낱개는 앱이 바꾼다 */
  isIndeterminate?: boolean
  /** 켜졌을 때 폼에 나갈 값 */
  value?: string
  autoFocus?: boolean
}

function Box() {
  return (
    <HeroCheckbox.Control className="kui-choice-box" data-kind="check">
      <HeroCheckbox.Indicator className="kui-choice-tick" />
    </HeroCheckbox.Control>
  )
}

export function Checkbox({
  children,
  isSelected,
  defaultSelected = false,
  onChange,
  isIndeterminate = false,
  value,
  autoFocus,
  ...props
}: CheckboxProps) {
  const f = splitField(props as ChoiceFieldProps)
  const [on, setOn] = useControlled(isSelected, defaultSelected, onChange)
  const inputRef = useInputAttrs({ isTarget: true })
  // 붙기 전에 누른 값 — 붙은 직후 받는다(05 20-5 · 105 useReady와 같은 약속). 서버 그림과 다르면 onChange 한 번. 마감 · 비활성은 받지 않는다
  useEarlyChecked(
    inputRef,
    on,
    setOn,
    isIndeterminate || f.isLocked || Boolean(f.isDisabled)
  )
  return (
    <HeroCheckbox
      {...domProps(f.rest, "checkbox")}
      {...f.state}
      className="kui-choice kui-choice-alone"
      inputRef={inputRef}
      // 일부 켜짐을 누르면 늘 켜짐(05 10-13)
      isSelected={isIndeterminate ? false : on}
      onChange={(v) => {
        if (isIndeterminate && on) onChange?.(true)
        else setOn(v)
      }}
      isIndeterminate={isIndeterminate}
      value={value}
      name={f.name}
      form={f.form}
      autoFocus={autoFocus}
      isRequired={f.isRequired}
      isInvalid={f.isInvalid}
      isDisabled={f.isDisabled}
      isReadOnly={f.isLocked}
      validationBehavior="aria"
    >
      <HeroCheckbox.Content className="kui-choice-row">
        <Box />
        <span className="kui-choice-text">{children}</span>
      </HeroCheckbox.Content>
      <FieldNote {...f.noteProps} inset={false} />
    </HeroCheckbox>
  )
}

export type CheckboxGroupProps = ChoiceFieldProps & {
  options: readonly ChoiceOption[]
  value?: readonly string[]
  defaultValue?: readonly string[]
  onChange?: (value: string[]) => void
  /** 2는 부모 640부터 두 열 */
  columns?: 1 | 2
}

const NONE: readonly string[] = []

export function CheckboxGroup({
  options,
  value,
  defaultValue = NONE,
  onChange,
  columns = 1,
  ...props
}: CheckboxGroupProps) {
  assertField(props, "CheckboxGroup")
  const copy = useCopy()
  const f = splitField(props)
  const [picked, setPicked] = useControlled<readonly string[]>(
    value,
    defaultValue,
    onChange && ((v) => onChange([...v]))
  )
  const first = options.find((o) => !o.isDisabled)?.value
  // 붙기 전에 누른 보기 — 붙은 직후 받는다(05 20-5). 보기의 차례대로. 막힌 보기 · 마감 · 비활성 묶음은 받지 않는다
  const box = useRef<HTMLDivElement>(null)
  useEarlyMany(
    box,
    picked,
    setPicked,
    (v) =>
      !f.isLocked &&
      !f.isDisabled &&
      options.some((o) => o.value === v && !o.isDisabled)
  )
  return (
    <HeroCheckboxGroup
      {...domProps(f.rest, "checkbox-group")}
      {...f.state}
      className={cx("kui-choice-group", columns === 2 && "kui-choice-wide")}
      value={[...picked]}
      onChange={setPicked}
      name={f.name}
      form={f.form}
      isRequired={f.isRequired}
      isInvalid={f.isInvalid}
      isDisabled={f.isDisabled}
      isReadOnly={f.isLocked}
      validationBehavior="aria"
      {...(f.isRequired && f.rest["aria-label"]
        ? {
            "aria-label": `${String(f.rest["aria-label"])} ${copy.select.required}`,
          }
        : {})}
    >
      {/* 「하나 이상」 필수는 묶음 이름에 — 낱개마다 aria-required면 넷 모두 「필요함」으로 들린다(결정 174 B7) */}
      <FieldLabel
        {...f.labelProps}
        label={
          f.isRequired && f.labelProps.label ? (
            <SaidLabel said={copy.select.required}>
              {f.labelProps.label}
            </SaidLabel>
          ) : (
            f.labelProps.label
          )
        }
      />
      <div ref={box} className="kui-choice-options" data-columns={columns}>
        {options.map((o) => (
          <CheckOption key={o.value} option={o} isTarget={o.value === first} />
        ))}
        {!options.length && (
          <p className="kui-choice-none">{copy.select.empty}</p>
        )}
      </div>
      <FieldNote {...f.noteProps} inset={false} />
    </HeroCheckboxGroup>
  )
}

function CheckOption({
  option,
  isTarget,
}: {
  option: ChoiceOption
  isTarget: boolean
}) {
  const inputRef = useInputAttrs({ isTarget })
  return (
    <HeroCheckbox
      value={option.value}
      isDisabled={option.isDisabled}
      // 묶음에 준 것을 낱개가 물려받지 않는다(1.21.1) — 없으면 브라우저 말풍선이 뜨고 aria-required가 빠진다
      validationBehavior="aria"
      // 필수는 묶음 이름이 말한다(결정 174 B7) — 낱개가 묶음의 isRequired를 물려받지 않게
      isRequired={false}
      inputRef={inputRef}
      className="kui-choice"
    >
      <HeroCheckbox.Content className="kui-choice-row">
        <Box />
        <span className="kui-choice-text">
          <span>{option.label}</span>
          {option.help && (
            <>
              <SrGap />
              <span className="kui-choice-help">{option.help}</span>
            </>
          )}
        </span>
      </HeroCheckbox.Content>
    </HeroCheckbox>
  )
}
