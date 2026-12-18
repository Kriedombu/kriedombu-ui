"use client"

// 기간 선택(명세 18) — 날짜 필드 둘 + 그룹 오류 한 위치. 앞뒤가 바뀐 것은 앱이 판정해 errorMessage로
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
  type FieldWidth,
} from "./field-parts.tsx"
import { rootDomProps } from "./field-shell.tsx"

export type DateRangeValue = { from: string; to: string }

export type DateRangeProps = DomProps &
  Omit<FieldCommonProps, "label" | "aria-label" | "autoComplete"> & {
    /** 그룹 이름 */
    label: string
    /** 그룹 이름을 보인다 */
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
    /** full 1/1(기본 — 폼) · half 1/2 · quarter 1/4 · fit 필드 둘 × 최소 140 + 사이 「~」(필터 바 · 툴바 — 두 칸 라벨은 숨김 · 부모가 좁으면 줄바꿈) */
    width?: "fit" | FieldWidth
    /** 세그먼트의 Enter를 적용으로 잇는 것은 앱 */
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
  width = "full",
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
  // 두 필드가 같은 때 알려도(폼 초기화) 앞의 것을 잃지 않게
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
  // fit(필터 바 · 툴바)은 툴바의 다른 칸처럼 보이는 라벨 없이 — 두 칸 이름은 그대로 읽히고, 사이에 「~」(읽지 않음)
  const fit = width === "fit"
  const named = (text: string) =>
    fit ? { "aria-label": text } : { label: text }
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
    // 기간 제한 · 도움말은 그룹 아래 한 위치에
    description: null,
    warningMessage: undefined,
    "aria-describedby": hasNote ? noteId : undefined,
  }
  return (
    <div
      {...rootDomProps(rest, "date-range")}
      id={id}
      role="group"
      aria-label={showLabel ? undefined : label}
      aria-labelledby={showLabel ? labelId : undefined}
      className="kui-date-range"
      data-width={width === "full" ? undefined : width}
      // react-aria는 세그먼트의 키 사건을 위로 전달하지 않는다(1.21.1 실측) — 내려가는 길에서 앱에 알린다. 달력 패널(포털)의 키는 전달하지 않는다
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
          {...named(copy.from)}
          name={name && `${name}From`}
          value={range.from}
          onChange={(from) => set({ from })}
        />
        {fit && (
          <span className="kui-date-range-sep" aria-hidden="true">
            ~
          </span>
        )}
        <DateField
          {...common}
          {...named(copy.to)}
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
