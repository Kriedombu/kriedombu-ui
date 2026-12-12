"use client"

// 고르는 칸(명세 30) — 원본 대런 웹 checkout-form.tsx PayChoice(막힌 이유) · 어드민 audience-field.tsx
import {
  Checkbox as HeroCheckbox,
  CheckboxGroup as HeroCheckboxGroup,
  Description,
  Radio,
  RadioGroup as HeroRadioGroup,
} from "@heroui/react"
import { Check } from "lucide-react"
import { useRef, type ReactNode, type RefObject } from "react"

import { useCopy } from "../copy/copy-context.tsx"
import { domProps } from "../core/dom-props.ts"
import { SrGap } from "../core/sr-gap.tsx"
import {
  assertField,
  FieldLabel,
  FieldNote,
  saidName,
} from "../input/field-parts.tsx"
import { splitField, type ChoiceFieldProps } from "./choice-field.ts"
import { useInputAttrs } from "./input-attrs.ts"
import { useControlled } from "./use-controlled.ts"
import { useEarlyMany, useEarlyOne } from "./use-early.ts"

export type ChoiceCardOption = {
  value: string
  title: ReactNode
  description?: ReactNode
  /** 20 × 20, 장식 */
  icon?: ReactNode
  isDisabled?: boolean
  /** 못 고르는 이유 — 있으면 흐리지 않고 포커스를 받아 읽힌다 */
  disabledReason?: ReactNode
}

type Common = ChoiceFieldProps & {
  options: readonly ChoiceCardOption[]
  /** 한 줄에 놓을 칸 — "auto"(기본 · 카드 최소 240 · 들어가는 만큼) · 1(늘 하나) · 2(놓인 영역 640 이상에서 둘 · 좁으면 하나 — RadioGroup · Checkbox와 같음) */
  columns?: 1 | 2 | "auto"
}
export type ChoiceCardProps = Common &
  (
    | {
        type?: "single"
        value?: string | null
        defaultValue?: string | null
        onChange?: (value: string | null) => void
      }
    | {
        type: "multiple"
        value?: readonly string[]
        defaultValue?: readonly string[]
        onChange?: (value: string[]) => void
      }
  )

/** 이유가 있는 비활성 — 포커스는 받되 선택되지 않는다(05 10-14) */
const isBlocked = (o: ChoiceCardOption) =>
  Boolean(o.isDisabled && o.disabledReason)

export function ChoiceCard(props: ChoiceCardProps) {
  assertField(props, "ChoiceCard")
  if (props.type === "multiple") return <Many {...props} />
  return <One {...props} />
}

const NONE: readonly string[] = []

function One({
  options,
  value,
  defaultValue = null,
  onChange,
  columns = "auto",
  ...props
}: Extract<ChoiceCardProps, { type?: "single" }>) {
  const f = splitField(props)
  // 읽기 전용은 이름에 — NVDA는 라디오 그룹의 읽기 전용을 말하지 않는다(결정 184 · 여럿은 체크박스가 말함)
  const readOnly = useCopy().select.readOnly
  const said = f.isReadOnly && readOnly
  const [picked, setPicked] = useControlled(value, defaultValue, onChange)
  const first = options.find((o) => !o.isDisabled)?.value
  // 하이드레이션 전에 누른 카드 — 하이드레이션 직후 받는다(05 20-5). 막힌 카드 · 마감 · 비활성 그룹은 받지 않는다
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
      {...domProps(f.rest, "choice-card")}
      {...saidName(f.rest["aria-label"], said)}
      {...f.state}
      className="kui-choice-group"
      value={picked}
      onChange={(v) => {
        if (!options.some((o) => o.value === v && o.isDisabled)) setPicked(v)
      }}
      name={f.name}
      form={f.form}
      isRequired={f.isRequired}
      isInvalid={f.isInvalid}
      isDisabled={f.isDisabled}
      isReadOnly={f.isLocked}
      validationBehavior="aria"
    >
      <FieldLabel {...f.labelProps} said={said} />
      <Cards options={options} boxRef={box} columns={columns}>
        {(o) => (
          <OneCard key={o.value} option={o} isTarget={o.value === first} />
        )}
      </Cards>
      <FieldNote {...f.noteProps} inset={false} />
    </HeroRadioGroup>
  )
}

function Many({
  options,
  value,
  defaultValue = NONE,
  onChange,
  columns = "auto",
  ...props
}: Extract<ChoiceCardProps, { type: "multiple" }>) {
  const f = splitField(props)
  const [picked, setPicked] = useControlled<readonly string[]>(
    value,
    defaultValue,
    onChange && ((v) => onChange([...v]))
  )
  const first = options.find((o) => !o.isDisabled)?.value
  const locked = options.filter((o) => o.isDisabled).map((o) => o.value)
  // 하이드레이션 전에 누른 카드 — 하이드레이션 직후 받는다(05 20-5). 막힌 카드 · 마감 · 비활성 그룹은 받지 않는다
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
      {...domProps(f.rest, "choice-card")}
      {...f.state}
      className="kui-choice-group"
      value={[...picked]}
      onChange={(next) => {
        // 막힌 칸은 켜짐도 꺼짐도 바뀌지 않는다
        if (locked.every((k) => next.includes(k) === picked.includes(k)))
          setPicked(next)
      }}
      name={f.name}
      form={f.form}
      isRequired={f.isRequired}
      isInvalid={f.isInvalid}
      isDisabled={f.isDisabled}
      isReadOnly={f.isLocked}
      validationBehavior="aria"
    >
      <FieldLabel {...f.labelProps} />
      <Cards options={options} boxRef={box} columns={columns}>
        {(o) => (
          <ManyCard key={o.value} option={o} isTarget={o.value === first} />
        )}
      </Cards>
      <FieldNote {...f.noteProps} inset={false} />
    </HeroCheckboxGroup>
  )
}

function Cards({
  options,
  boxRef,
  columns,
  children,
}: {
  options: readonly ChoiceCardOption[]
  boxRef: RefObject<HTMLDivElement | null>
  columns: 1 | 2 | "auto"
  children: (o: ChoiceCardOption) => ReactNode
}) {
  const copy = useCopy()
  return (
    <div ref={boxRef} className="kui-choice-cards" data-columns={columns}>
      {options.map(children)}
      {!options.length && (
        <p className="kui-choice-none">{copy.select.empty}</p>
      )}
    </div>
  )
}

function Inside({ option: o }: { option: ChoiceCardOption }) {
  return (
    <>
      <span className="kui-choice-card-ring" aria-hidden="true" />
      {o.icon && (
        <span className="kui-choice-card-icon" aria-hidden="true">
          {o.icon}
        </span>
      )}
      <span className="kui-choice-card-text">
        <span className="kui-choice-card-title">{o.title}</span>
        {o.description && (
          <>
            <SrGap />{" "}
            <span className="kui-choice-card-desc">{o.description}</span>
          </>
        )}
      </span>
    </>
  )
}

const Reason = ({ option: o }: { option: ChoiceCardOption }) =>
  isBlocked(o) ? (
    <Description className="kui-choice-card-reason">
      {o.disabledReason}
    </Description>
  ) : null

function OneCard({
  option,
  isTarget,
}: {
  option: ChoiceCardOption
  isTarget: boolean
}) {
  const blocked = isBlocked(option)
  const inputRef = useInputAttrs({ isTarget, isBlocked: blocked })
  return (
    <Radio
      value={option.value}
      isDisabled={option.isDisabled && !blocked}
      inputRef={inputRef}
      data-blocked={blocked || undefined}
      className="kui-choice-card"
    >
      <Radio.Content className="kui-choice-card-body">
        <Inside option={option} />
        <Radio.Control className="kui-choice-card-mark" data-kind="radio">
          <Check size={12} strokeWidth={2.5} aria-hidden="true" />
        </Radio.Control>
      </Radio.Content>
      <Reason option={option} />
    </Radio>
  )
}

function ManyCard({
  option,
  isTarget,
}: {
  option: ChoiceCardOption
  isTarget: boolean
}) {
  const blocked = isBlocked(option)
  const inputRef = useInputAttrs({ isTarget, isBlocked: blocked })
  return (
    <HeroCheckbox
      value={option.value}
      validationBehavior="aria"
      isDisabled={option.isDisabled && !blocked}
      inputRef={inputRef}
      data-blocked={blocked || undefined}
      className="kui-choice-card"
    >
      <HeroCheckbox.Content className="kui-choice-card-body">
        <Inside option={option} />
        <HeroCheckbox.Control
          className="kui-choice-card-mark"
          data-kind="check"
        >
          <Check size={12} strokeWidth={2.5} aria-hidden="true" />
        </HeroCheckbox.Control>
      </HeroCheckbox.Content>
      <Reason option={option} />
    </HeroCheckbox>
  )
}
