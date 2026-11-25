"use client"

// 기간 선택(명세 18) — 날짜 칸 둘 + 묶음 오류 한 자리. 앞뒤가 바뀐 것은 앱이 판정해 errorMessage로
import { useEffect, useId, useRef, useState } from "react"

import { useCopy } from "../copy/copy-context.tsx"
import type { DomProps } from "../core/dom-props.ts"
import { dateText } from "./date-text.ts"
import { DateField } from "./DateField.tsx"
import {
  FieldNote,
  fieldState,
  isFieldInvalid,
  type FieldCommonProps,
} from "./field-parts.tsx"
import { rootDomProps } from "./field-shell.tsx"

export type DateRangeValue = { from: string; to: string }

export type DateRangeProps = DomProps &
  Omit<FieldCommonProps, "label" | "aria-label" | "autoComplete"> & {
    /** 묶음 이름 */
    label: string
    /** 묶음 이름을 보인다 */
    showLabel?: boolean
    /** 빈 쪽은 "" */
    value?: DateRangeValue
    defaultValue?: DateRangeValue
    onChange?: (v: DateRangeValue) => void
    /** 폼 이름 — {name}From · {name}To */
    name?: string
    withCalendar?: boolean
    minValue?: string
    maxValue?: string
    /** 구획의 Enter를 적용으로 잇는 것은 앱 */
    onKeyDown?: React.KeyboardEventHandler<HTMLDivElement>
  }

const EMPTY: DateRangeValue = { from: "", to: "" }

export function DateRange({
  label,
  showLabel = false,
  value,
  defaultValue = EMPTY,
  onChange,
  name,
  form,
  withCalendar,
  minValue,
  maxValue,
  description,
  errorMessage,
  warningMessage,
  isRequired,
  isOptional,
  hideRequiredMark,
  isInvalid: invalidProp,
  isDisabled = false,
  isReadOnly,
  isPending,
  onKeyDown,
  id,
  ...rest
}: DateRangeProps) {
  const { dateRange: copy, date } = useCopy()
  const uid = useId()
  const noteId = `${uid}-note`
  const labelId = `${uid}-label`
  const [own, setOwn] = useState(defaultValue)
  const range = value ?? own
  const isInvalid = isFieldInvalid({ isInvalid: invalidProp, errorMessage })
  const min = dateText(minValue) || undefined
  const max = dateText(maxValue) || undefined
  const help =
    description === undefined && (min || max)
      ? date.range(min, max)
      : description
  const hasNote = Boolean(
    errorMessage || (warningMessage && !isInvalid) || help
  )
  // 두 칸이 같은 때 알려도(폼 초기화) 앞의 것을 잃지 않게
  const latest = useRef(range)
  useEffect(() => {
    latest.current = range
  })
  const set = (part: Partial<DateRangeValue>) => {
    const next = { ...latest.current, ...part }
    latest.current = next
    setOwn(next)
    onChange?.(next)
  }
  const common = {
    isRequired,
    isOptional,
    hideRequiredMark,
    isInvalid,
    isDisabled,
    isReadOnly,
    isPending,
    form,
    withCalendar,
    minValue,
    maxValue,
    // 기간 제한 · 도움말은 묶음 아래 한 자리에
    description: null,
    warningMessage: undefined,
    "aria-describedby": hasNote ? noteId : undefined,
  }
  return (
    <div
      {...rootDomProps(rest)}
      id={id}
      role="group"
      aria-label={showLabel ? undefined : label}
      aria-labelledby={showLabel ? labelId : undefined}
      data-slot="date-range"
      className="kui-date-range"
      // react-aria는 구획의 글쇠 사건을 위로 넘기지 않는다(1.21.1 실측) — 내려가는 길에서 앱에 알린다. 달력 판(포털)의 글쇠는 넘기지 않는다
      onKeyDownCapture={(e) => {
        if (e.currentTarget.contains(e.target as Node)) onKeyDown?.(e)
      }}
      {...fieldState({
        isInvalid,
        warningMessage,
        isReadOnly,
        isDisabled,
        isRequired,
        isPending,
      })}
    >
      {showLabel && (
        <span id={labelId} className="kui-field-label">
          {label}
        </span>
      )}
      <div className="kui-date-range-row">
        <DateField
          {...common}
          label={copy.from}
          name={name && `${name}From`}
          value={range.from}
          onChange={(from) => set({ from })}
        />
        <DateField
          {...common}
          label={copy.to}
          name={name && `${name}To`}
          value={range.to}
          onChange={(to) => set({ to })}
        />
      </div>
      <FieldNote
        id={noteId}
        description={help}
        errorMessage={errorMessage}
        warningMessage={warningMessage}
        isInvalid={isInvalid}
        isDisabled={isDisabled}
      />
    </div>
  )
}
