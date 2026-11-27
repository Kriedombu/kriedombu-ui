"use client"

// 체크박스와 묶음(명세 28) — 원본 대런 어드민 form-fields.tsx ChecksInput · 웹 checkout-form.tsx 모두 동의
import {
  Checkbox as HeroCheckbox,
  CheckboxGroup as HeroCheckboxGroup,
} from "@heroui/react"
import { useLayoutEffect, useRef, type ReactNode } from "react"

import { useCopy } from "../copy/copy-context.tsx"
import { cx } from "../core/cx.ts"
import { domProps } from "../core/dom-props.ts"
import { assertField, FieldLabel, FieldNote } from "../input/field-parts.tsx"
import {
  splitField,
  type ChoiceFieldProps,
  type ChoiceOption,
} from "./choice-field.ts"
import { useInputAttrs } from "./input-attrs.ts"
import { useControlled } from "./use-controlled.ts"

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
  // 붙기 전에 누른 값 — 붙은 직후 받는다(05 20-5 · 105 useReady와 같은 약속). 서버 그림과 다르면 onChange 한 번
  const took = useRef(false)
  useLayoutEffect(() => {
    if (took.current) return
    took.current = true
    const el = inputRef.current
    if (el && !isIndeterminate && el.checked !== on) setOn(el.checked)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return (
    <HeroCheckbox
      {...domProps(f.rest)}
      {...f.state}
      data-slot="checkbox"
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
  // 붙기 전에 누른 보기 — 붙은 직후 받는다(05 20-5). 보기의 차례대로
  const box = useRef<HTMLDivElement>(null)
  const took = useRef(false)
  useLayoutEffect(() => {
    if (took.current) return
    took.current = true
    const inputs = box.current?.querySelectorAll<HTMLInputElement>(
      'input[type="checkbox"]'
    )
    if (!inputs?.length) return
    const dom = [...inputs].filter((i) => i.checked).map((i) => i.value)
    const same =
      dom.length === picked.length && dom.every((v) => picked.includes(v))
    if (!same) setPicked(dom)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return (
    <HeroCheckboxGroup
      {...domProps(f.rest)}
      {...f.state}
      data-slot="checkbox-group"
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
    >
      <FieldLabel {...f.labelProps} />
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
      inputRef={inputRef}
      className="kui-choice"
    >
      <HeroCheckbox.Content className="kui-choice-row">
        <Box />
        <span className="kui-choice-text">
          <span>{option.label}</span>
          {option.help && (
            <span className="kui-choice-help">{option.help}</span>
          )}
        </span>
      </HeroCheckbox.Content>
    </HeroCheckbox>
  )
}
