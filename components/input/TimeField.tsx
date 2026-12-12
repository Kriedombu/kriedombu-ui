"use client"

// 시간 선택(명세 26) — 세그먼트(오전/오후 · 시 · 분). 바깥 상자는 17의 달력 없는 형태와 같이 평범한 div(중복 id)
// 필드 옆에 「오전 | 오후」 나눔 버튼(결정 104 ① · SAP Fiori TimePicker · Material 3 time picker의 period selector) — APG Radio Group:
// Tab은 고른 항목(없으면 첫 항목)에 한 번 · 방향키는 옮기며 고름(끝에서 돌아감) · Space는 고름. 세그먼트의 방향키 · 글자 입력도 그대로.
// 24시간제(세그먼트에 오전/오후가 없음)에는 그리지 않는다
import type { Time } from "@internationalized/date"
import { TimeField as HeroTimeField } from "@heroui/react"
import { useContext, useId, useRef, type KeyboardEvent } from "react"
import { TimeFieldStateContext, type TimeValue } from "react-aria-components"

import { useCopy } from "../copy/copy-context.tsx"
import type { DomProps } from "../core/dom-props.ts"
import { readTime, timeText, writeTime } from "./date-text.ts"
import {
  assertField,
  FieldLabel,
  FieldNote,
  fieldState,
  isFieldInvalid,
  saidName,
  type FieldCommonProps,
} from "./field-parts.tsx"
import { FieldLive, rootDomProps } from "./field-shell.tsx"
import { SegmentInput, useSegmentValue } from "./segment-field.tsx"
import { useFieldLive } from "./use-field-live.ts"

export type TimeFieldProps = DomProps &
  Omit<FieldCommonProps, "autoComplete"> & {
    /** 「HH:MM」 글, 비면 "" */
    value?: string
    defaultValue?: string
    onChange?: (v: string) => void
    onBlur?: () => void
    /** 선택할 수 있는 시각 — 밖이면 떠날 때 오류 */
    minValue?: string
    maxValue?: string
    /** 12 = 오전/오후 세그먼트 + 필드 옆 「오전 | 오후」(기본 · 데모) · 24 = 24시간제(나눔 버튼 없음) */
    hourCycle?: 12 | 24
  }

/**
 * 필드 옆 「오전 | 오후」 — TimeField 컨텍스트의 세그먼트 상태를 그대로 바꾼다(setSegment — 일부만 친 때도 오전/오후 세그먼트가 채워짐).
 * 폼에 따로 나가지 않게 input이 아닌 button[role=radio]로 그린다(값은 TimeField의 숨은 필드 하나)
 */
function PeriodToggle({
  isDisabled,
  isLocked,
  said,
}: {
  isDisabled: boolean
  isLocked: boolean
  /** 읽기 전용 — 이름 뒤에(결정 184) */
  said?: string | false
}) {
  const state = useContext(TimeFieldStateContext)
  const copy = useCopy().time
  const refs = useRef<(HTMLButtonElement | null)[]>([])
  const seg = state?.segments.find((x) => x.type === "dayPeriod")
  if (!state || !seg) return null
  // 세그먼트 값 — 오전 0 · 오후 1(react-stately IncompleteDate의 dayPeriod)
  const picked = seg.isPlaceholder ? null : seg.value === 1 ? 1 : 0
  const pick = (i: number) => {
    if (isDisabled || isLocked || i === picked) return
    state.setSegment("dayPeriod", i)
  }
  const onKeyDown = (e: KeyboardEvent, i: number) => {
    const step =
      e.key === "ArrowRight" || e.key === "ArrowDown"
        ? 1
        : e.key === "ArrowLeft" || e.key === "ArrowUp"
          ? -1
          : 0
    if (step) {
      e.preventDefault()
      const n = (i + step + 2) % 2
      refs.current[n]?.focus()
      pick(n)
    } else if (e.key === " ") {
      e.preventDefault()
      pick(i)
    }
  }
  return (
    <div
      role="radiogroup"
      aria-label={said ? `${copy.period} ${said}` : copy.period}
      aria-disabled={isDisabled || undefined}
      aria-readonly={(isLocked && !isDisabled) || undefined}
      data-slot="time-period"
      data-disabled={isDisabled ? "true" : undefined}
      data-readonly={isLocked && !isDisabled ? "true" : undefined}
      className="kui-seg kui-time-period"
    >
      <div className="kui-seg-frame">
        {[copy.am, copy.pm].map((text, i) => (
          <button
            key={i}
            ref={(el) => {
              refs.current[i] = el
            }}
            type="button"
            role="radio"
            aria-checked={picked === i}
            tabIndex={(picked ?? 0) === i ? 0 : -1}
            disabled={isDisabled}
            data-selected={picked === i ? "true" : undefined}
            className="kui-seg-item"
            onClick={() => pick(i)}
            onKeyDown={(e) => onKeyDown(e, i)}
          >
            {text}
          </button>
        ))}
      </div>
    </div>
  )
}

export function TimeField({
  label,
  description,
  errorMessage,
  warningMessage,
  isRequired = false,
  isOptional,
  hideRequiredMark,
  isInvalid: invalidProp,
  isDisabled = false,
  isReadOnly = false,
  isPending = false,
  name,
  form,
  value,
  defaultValue = "",
  onChange,
  onBlur,
  minValue,
  maxValue,
  hourCycle = 12,
  id,
  ...rest
}: TimeFieldProps) {
  const copy = useCopy().time
  // 읽기 전용은 이름에 — NVDA는 시각 조각(값조절기) · 오전 오후 그룹의 읽기 전용을 말하지 않는다(결정 184)
  const readOnly = useCopy().select.readOnly
  const said = isReadOnly && readOnly
  const ariaLabel = rest["aria-label"] as string | undefined
  assertField(
    { label, "aria-label": ariaLabel, isRequired, isOptional },
    "TimeField"
  )
  const noteId = `${useId()}-note`
  const rootRef = useRef<HTMLDivElement>(null)
  const isOutside = (v: string) => {
    const t = readTime(v)
    const lo = readTime(minValue)
    const hi = readTime(maxValue)
    return Boolean(
      t && ((lo && t.compare(lo) < 0) || (hi && t.compare(hi) > 0))
    )
  }
  const {
    ready,
    inner,
    setInner,
    text,
    onStatus,
    isIncomplete,
    isOutOfRange,
    onFocus,
    onBlur: onLeave,
  } = useSegmentValue<TimeValue>({
    value,
    defaultValue,
    read: readTime,
    write: (t) => writeTime(t as Time),
    isOutside,
    onChange,
    form,
    rootRef,
  })

  const own = isIncomplete
    ? copy.incomplete
    : isOutOfRange
      ? copy.outOfRange(
          timeText(minValue) || undefined,
          timeText(maxValue) || undefined
        )
      : undefined
  const error = own ?? errorMessage
  const isInvalid = isFieldInvalid({
    isInvalid: invalidProp,
    errorMessage: error,
  })
  const { live } = useFieldLive(rootRef, noteId, Boolean(error))
  const hasNote = Boolean(
    error || (warningMessage && !isInvalid) || description
  )
  const root = rootDomProps(rest, "time-field")
  return (
    <HeroTimeField
      aria-label={ariaLabel}
      {...saidName(ariaLabel, said)}
      aria-labelledby={rest["aria-labelledby"] as string | undefined}
      aria-describedby={
        [hasNote && noteId, rest["aria-describedby"]]
          .filter(Boolean)
          .join(" ") || undefined
      }
      {...fieldState({
        isInvalid,
        warningMessage,
        isReadOnly,
        isDisabled,
        isRequired,
        // 하이드레이션 전에는 세그먼트를 잠근다(05 20-5) — 모양은 그대로
        isPending: isPending || !ready,
      })}
      ref={rootRef}
      className="kui-field kui-date"
      value={inner}
      onChange={setInner}
      granularity="minute"
      hourCycle={hourCycle}
      isRequired={isRequired}
      isDisabled={isDisabled}
      isReadOnly={isReadOnly || isPending || !ready}
      isInvalid={isInvalid}
      validationBehavior="aria"
      onFocus={onFocus}
      onBlur={() => {
        onLeave()
        onBlur?.()
      }}
      render={(p) => <div {...p} {...root} id={id} />}
    >
      <FieldLabel
        label={label}
        said={said}
        isRequired={isRequired}
        isOptional={isOptional}
        hideRequiredMark={hideRequiredMark}
      />
      <div className="kui-time-row">
        <div className="kui-box kui-date-box">
          <SegmentInput onStatus={onStatus} />
        </div>
        <PeriodToggle
          isDisabled={isDisabled}
          isLocked={isReadOnly || isPending || !ready}
          said={said}
        />
      </div>
      <FieldNote
        id={noteId}
        description={description}
        errorMessage={error}
        warningMessage={warningMessage}
        isInvalid={isInvalid}
        isDisabled={isDisabled}
      />
      {name && (
        <input
          type="hidden"
          name={name}
          form={form}
          value={text}
          disabled={isDisabled}
        />
      )}
      <FieldLive>{live}</FieldLive>
    </HeroTimeField>
  )
}
