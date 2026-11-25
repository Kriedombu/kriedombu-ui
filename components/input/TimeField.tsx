"use client"

// 시간 선택(명세 26) — 구획(오전/오후 · 시 · 분). 바깥 상자는 17의 달력 없는 꼴과 같이 평범한 div(중복 id)
import type { Time } from "@internationalized/date"
import { TimeField as HeroTimeField } from "@heroui/react"
import { useId, useRef } from "react"
import type { TimeValue } from "react-aria-components"

import { useCopy } from "../copy/copy-context.tsx"
import type { DomProps } from "../core/dom-props.ts"
import { readTime, timeText, writeTime } from "./date-text.ts"
import {
  FieldLabel,
  FieldNote,
  assertField,
  fieldState,
  isFieldInvalid,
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
  id,
  ...rest
}: TimeFieldProps) {
  const copy = useCopy().time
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
  const root = rootDomProps(rest)
  return (
    <HeroTimeField
      aria-label={ariaLabel}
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
        // 붙기 전에는 구획을 잠근다(05 20-5) — 모양은 그대로
        isPending: isPending || !ready,
      })}
      ref={rootRef}
      className="kui-field kui-date"
      value={inner}
      onChange={setInner}
      granularity="minute"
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
      render={(p) => <div {...p} {...root} id={id} data-slot="time-field" />}
    >
      <FieldLabel
        label={label}
        isRequired={isRequired}
        isOptional={isOptional}
        hideRequiredMark={hideRequiredMark}
      />
      <div className="kui-box kui-date-box">
        <SegmentInput onStatus={onStatus} />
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
