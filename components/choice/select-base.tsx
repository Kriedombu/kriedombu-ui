"use client"

// 선택 필드의 공통 — 하나(31)와 여럿(33)이 함께 쓴다. 원본 대런 어드민 form-fields.tsx SelectInput · 웹 list-filters.tsx FilterSelect
import { ListBox, Select as HeroSelect } from "@heroui/react"
import { Check } from "lucide-react"
import { useContext, useRef, useState, type ReactNode } from "react"
import { SelectStateContext, type Key } from "react-aria-components"
import { flushSync } from "react-dom"

import { useCopy } from "../copy/copy-context.tsx"
import { domProps } from "../core/dom-props.ts"
import { useScopeAttrs } from "../core/scope.tsx"
import {
  FieldLabel,
  FieldNote,
  SaidLabel,
  type FieldWidth,
} from "../input/field-parts.tsx"
import { Tooltip } from "../overlay/Tooltip.tsx"
import { splitField, type ChoiceFieldProps } from "./choice-field.ts"
import { useCut } from "./use-cut.ts"

export type SelectOption = {
  value: string
  label: string
  isDisabled?: boolean
}

/** 「정하지 않음」 항목의 열쇠 — 폼에는 빈 글로 나간다 */
export const EMPTY_KEY = ""

type Props = {
  slot: "select" | "multi-select"
  mode: "single" | "multiple"
  field: ChoiceFieldProps
  options: readonly SelectOption[]
  emptyOption?: string
  keys: Key | readonly Key[] | null
  onKeys: (keys: Key | readonly Key[] | null) => void
  /** 필드에 보일 글 — 비면 자리 표시자 */
  text: string
  placeholder?: string
  width?: "fit" | FieldWidth
}

export function SelectBase({
  slot,
  mode,
  field,
  options,
  emptyOption,
  keys,
  onKeys,
  text,
  placeholder,
  width = "full",
}: Props) {
  const copy = useCopy()
  const scope = useScopeAttrs()
  const f = splitField(field)
  const trigger = useRef<HTMLButtonElement>(null)
  const [isOpen, setOpen] = useState(false)
  const [first] = useState(keys)
  const shown = text || placeholder || copy.select.placeholder
  const [cutRef, isCut] = useCut(shown)
  // 버튼 역할에는 aria-required · aria-readonly를 쓸 수 없어(axe aria-allowed-attr) 이름에 넣는다(05 정-18)
  const said = [
    f.isRequired && copy.select.required,
    f.isReadOnly && copy.select.readOnly,
    // 오류도 이름에 — useSelect는 버튼에 aria-invalid를 걸지 않고 버튼 역할의 aria-invalid는 ARIA 1.3에서 빠진다(결정 174 B1)
    f.isInvalid && copy.select.invalid,
  ]
    .filter(Boolean)
    .join(" ")
  const label =
    f.label && said ? <SaidLabel said={said}>{f.label}</SaidLabel> : f.label
  const dom = domProps(f.rest, slot)
  const aria = dom["aria-label"]
  return (
    <HeroSelect
      {...dom}
      {...f.state}
      {...(aria && said ? { "aria-label": `${String(aria)} ${said}` } : {})}
      data-width={width}
      className="kui-select"
      selectionMode={mode}
      value={keys as Key}
      // 폼을 처음 값으로 되돌릴 때 쓰는 값 — 여럿이면 react-aria가 빈 목록으로 본다
      defaultValue={first as Key}
      onChange={(k: unknown) => {
        if (!f.isLocked) onKeys(k as Key | readonly Key[] | null)
      }}
      placeholder={shown}
      isOpen={isOpen && !f.isLocked}
      onOpenChange={setOpen}
      allowsEmptyCollection
      isRequired={f.isRequired}
      isInvalid={f.isInvalid}
      isDisabled={f.isDisabled}
      name={f.name}
      form={f.form}
      autoComplete={f.autoComplete}
      validationBehavior="aria"
    >
      <FieldLabel {...f.labelProps} label={label} />
      <Tooltip content={shown} describes={false} isDisabled={!isCut || isOpen}>
        <HeroSelect.Trigger
          ref={trigger}
          data-focus-target=""
          className="kui-select-trigger"
        >
          <HeroSelect.Value className="kui-select-value">
            {() => (
              <span
                ref={cutRef}
                className="kui-select-text"
                data-empty={text ? undefined : ""}
              >
                {shown}
              </span>
            )}
          </HeroSelect.Value>
          <HeroSelect.Indicator className="kui-select-arrow" />
        </HeroSelect.Trigger>
      </Tooltip>
      <FieldNote {...f.noteProps} />
      <HeroSelect.Popover {...scope} className="kui-list-panel">
        <TabOut trigger={trigger}>
          <ListBox className="kui-list" renderEmptyState={EmptyLine}>
            {emptyOption && (
              <OptionLine value={EMPTY_KEY} text={emptyOption}>
                {emptyOption}
              </OptionLine>
            )}
            {options.map((o) => (
              <OptionLine
                key={o.value}
                value={o.value}
                text={o.label}
                isDisabled={o.isDisabled}
              >
                {o.label}
              </OptionLine>
            ))}
          </ListBox>
        </TabOut>
      </HeroSelect.Popover>
    </HeroSelect>
  )
}

/** 펼친 목록의 빈 글 */
export const EmptyLine = () => <EmptyText />
function EmptyText({ children }: { children?: ReactNode }) {
  const copy = useCopy()
  return <p className="kui-list-none">{children ?? copy.select.empty}</p>
}

/** 목록 한 항목 — 선택한 항목은 오른쪽 체크만 */
export function OptionLine({
  value,
  text,
  isDisabled,
  children,
}: {
  value: string
  text: string
  isDisabled?: boolean
  children: ReactNode
}) {
  return (
    <ListBox.Item
      id={value}
      textValue={text}
      isDisabled={isDisabled}
      className="kui-option"
    >
      <span className="kui-option-text">{children}</span>
      <Check className="kui-option-check" size={16} aria-hidden="true" />
    </ListBox.Item>
  )
}

/** Tab은 패널을 닫고 다음 필드로 — react-aria는 패널 안에 포커스를 가둔다(05 10-20) */
function TabOut({
  trigger,
  children,
}: {
  trigger: React.RefObject<HTMLButtonElement | null>
  children: ReactNode
}) {
  const state = useContext(SelectStateContext)
  return (
    <div
      className="kui-list-wrap"
      onKeyDownCapture={(e) => {
        if (e.key !== "Tab" || !state) return
        e.stopPropagation()
        flushSync(() => state.close())
        // 연 버튼에서 브라우저의 Tab이 이어진다
        trigger.current?.focus()
      }}
    >
      {children}
    </div>
  )
}
