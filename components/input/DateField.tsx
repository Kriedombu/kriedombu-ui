"use client"

// 날짜 입력(명세 17) — 구획(년 · 월 · 일), withCalendar면 달력 판
//  - 중복 id: react-aria DateField의 GroupContext를 HeroUI DateField.Group과 그 안 DateInput이 둘 다 읽는다 — 달력 없는 꼴의 바깥 상자는 평범한 div
//  - 보이는 꼴 2026.11.25 · 값은 ISO 글. 일부만 채우면 값은 ""이고 글은 남는다(05 20-17) — react-aria는 구획 하나를 지워도 옛 값을 알리지 않고 지키므로
//    안쪽 값(inner)과 앱에 알린 글(text)을 따로 둔다
import {
  endOfWeek,
  isSameDay,
  startOfWeek,
  today,
  type CalendarDate,
} from "@internationalized/date"
import {
  Calendar,
  DateField as HeroDateField,
  DatePicker as HeroDatePicker,
} from "@heroui/react"
import { Calendar as CalendarIcon } from "lucide-react"
import {
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
} from "react"
import { flushSync } from "react-dom"
import {
  CalendarStateContext,
  DateFieldStateContext,
  DateInput,
  DateSegment,
  Group,
  useLocale,
  type DateValue,
} from "react-aria-components"

import { useTimeZone } from "../behavior/aria-router.tsx"
import { focusFirstError } from "../behavior/forms.ts"
import { useReady } from "../behavior/use-ready.ts"
import { useCopy } from "../copy/copy-context.tsx"
import type { DomProps } from "../core/dom-props.ts"
import { useScopeAttrs } from "../core/scope.tsx"
import { dateText, readDate } from "./date-text.ts"
import {
  FieldLabel,
  FieldNote,
  assertField,
  fieldState,
  isFieldInvalid,
  type FieldCommonProps,
} from "./field-parts.tsx"
import { FieldLive, rootDomProps } from "./field-shell.tsx"
import { useFieldLive } from "./use-field-live.ts"

export type DateFieldProps = DomProps &
  FieldCommonProps & {
    /** 「2026-11-25」 글, 비면 "" */
    value?: string
    defaultValue?: string
    onChange?: (v: string) => void
    onBlur?: () => void
    withCalendar?: boolean
    /** 고를 수 있는 기간 — 달력에서 그 밖은 못 누르고, 친 날짜는 떠날 때 오류 */
    minValue?: string
    maxValue?: string
  }

type Segment = Parameters<Parameters<typeof DateInput>[0]["children"]>[0]

/** 구획의 지금 — "" 빔 · partial 일부 · ISO 다 참 · null 없는 날짜를 치는 중 */
function useDateStatus() {
  const state = useContext(DateFieldStateContext)
  if (!state) return null
  const parts = state.segments.filter((s) => s.isEditable)
  const blank = parts.filter((s) => s.isPlaceholder).length
  if (blank === parts.length) return ""
  if (blank) return "partial"
  const v = state.value
  if (!v) return null
  const same = parts.every(
    (s) => Number(s.text) === v[s.type as "year" | "month" | "day"]
  )
  return same ? (readDate(v.toString().slice(0, 10))?.toString() ?? null) : null
}

function Part({
  segment,
  onStatus,
}: {
  segment: Segment
  onStatus: (status: string | null) => void
}) {
  const status = useDateStatus()
  const isYear = segment.type === "year"
  const told = useRef(onStatus)
  useEffect(() => {
    told.current = onStatus
  })
  useEffect(() => {
    if (isYear) told.current(status)
  }, [isYear, status])
  if (segment.type === "literal") {
    // 한국어 로캘의 「2026. 11. 25.」 — 점 뒤 빈칸과 끝 점을 뺀다
    const text = segment.text.trim()
    if (text === "." && segment.text === ".") return null
    return (
      <span aria-hidden="true" className="kui-date-literal">
        {text}
      </span>
    )
  }
  return (
    <DateSegment
      segment={segment}
      className="kui-date-segment"
      data-focus-target={isYear ? "" : undefined}
    />
  )
}

/** Home · End는 주의 처음 · 끝(APG · 명세 17) — react-aria 1.21.1은 달의 처음 · 끝으로 간다(실측) */
function WeekKeys({ children }: { children: ReactNode }) {
  const state = useContext(CalendarStateContext)
  const { locale } = useLocale()
  return (
    <div
      className="kui-calendar-keys"
      onKeyDownCapture={(e) => {
        if (
          !state ||
          (e.key !== "Home" && e.key !== "End") ||
          e.shiftKey ||
          e.altKey ||
          e.ctrlKey ||
          e.metaKey
        )
          return
        e.preventDefault()
        e.stopPropagation()
        const d = state.focusedDate
        state.setFocusedDate(
          e.key === "Home" ? startOfWeek(d, locale) : endOfWeek(d, locale)
        )
      }}
    >
      {children}
    </div>
  )
}

/** 달력 — 오늘은 앱의 시간대 기준(테두리), 선택한 날은 선택한 칩과 같은 꼴 */
function CalendarPanel({
  min,
  max,
  now,
  hasValue,
}: {
  min?: string
  max?: string
  /** 여는 때의 오늘 */
  now: CalendarDate
  hasValue: boolean
}) {
  const copy = useCopy().date
  return (
    <Calendar
      className="kui-calendar"
      minValue={readDate(min) ?? undefined}
      maxValue={readDate(max) ?? undefined}
      // 첫 달 = 값 → 오늘 → 범위 안 첫 달(05 20-18)
      defaultFocusedValue={hasValue ? undefined : now}
    >
      <Calendar.Header>
        <Calendar.NavButton slot="previous" className="kui-calendar-nav" />
        <Calendar.Heading className="kui-calendar-title" />
        <Calendar.NavButton slot="next" className="kui-calendar-nav" />
      </Calendar.Header>
      <WeekKeys>
        <Calendar.Grid>
          <Calendar.GridHeader>
            {(d) => (
              <Calendar.HeaderCell className="kui-calendar-day">
                {d}
              </Calendar.HeaderCell>
            )}
          </Calendar.GridHeader>
          <Calendar.GridBody>
            {(d) => (
              <Calendar.Cell
                date={d}
                className="kui-calendar-cell"
                render={(p) => {
                  // react-aria의 오늘은 기기 시간대 — 앱의 시간대와 다르면 표시와 읽는 글을 함께 바꾼다
                  const mine = isSameDay(d, now)
                  const theirs = "data-today" in p && Boolean(p["data-today"])
                  const label = p["aria-label"] ?? ""
                  return (
                    <div
                      {...p}
                      data-today={mine ? "true" : undefined}
                      aria-label={
                        mine === theirs
                          ? label
                          : mine
                            ? `${copy.today}, ${label}`
                            : label.replace(/^[^,]*, /, "")
                      }
                    />
                  )
                }}
              />
            )}
          </Calendar.GridBody>
        </Calendar.Grid>
      </WeekKeys>
    </Calendar>
  )
}

export function DateField({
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
  autoComplete,
  value,
  defaultValue = "",
  onChange,
  onBlur,
  withCalendar = false,
  minValue,
  maxValue,
  id,
  ...rest
}: DateFieldProps) {
  const copy = useCopy().date
  const scope = useScopeAttrs()
  const ready = useReady()
  const ariaLabel = rest["aria-label"] as string | undefined
  assertField(
    { label, "aria-label": ariaLabel, isRequired, isOptional },
    "DateField"
  )
  const noteId = `${useId()}-note`
  const rootRef = useRef<HTMLDivElement>(null)

  const [inner, setInner] = useState<DateValue | null>(() =>
    readDate(value ?? defaultValue)
  )
  /** 앱에 알린 글 */
  const [text, setText] = useState(() => inner?.toString() ?? "")
  const [seen, setSeen] = useState(value)
  if (value !== undefined && value !== seen) {
    setSeen(value)
    const next = readDate(value)
    if ((next?.toString() ?? "") !== text) {
      setText(next?.toString() ?? "")
      setInner(next)
    }
  }
  const [partial, setPartial] = useState(false)
  /** 일부만 채운 채 냈다 · 범위 밖인 채 떠났다 */
  const [tried, setTried] = useState(false)
  const [left, setLeft] = useState(false)
  const [isOpen, setOpen] = useState(false)
  const zone = useTimeZone()
  const [now, setNow] = useState<CalendarDate | null>(null)

  const outside = (v: string) => {
    const d = readDate(v)
    const min = readDate(minValue)
    const max = readDate(maxValue)
    return Boolean(
      d && ((min && d.compare(min) < 0) || (max && d.compare(max) > 0))
    )
  }
  const onStatus = (status: string | null) => {
    if (status === null) return
    const isPart = status === "partial"
    if (isPart !== partial) setPartial(isPart)
    if (!isPart && tried) setTried(false)
    const next = isPart ? "" : status
    if (!outside(next) && left) setLeft(false)
    if (next === text) return
    setText(next)
    onChange?.(next)
  }

  // 붙기 전에 초점을 둔 구획 — 웹킷은 초점이 있는 채 편집할 수 있게 바뀐 요소에 글을 넣지 못한다. 다시 초점을 준다
  useEffect(() => {
    const el = document.activeElement
    if (!ready || !(el instanceof HTMLElement)) return
    if (!el.isContentEditable || !rootRef.current?.contains(el)) return
    el.blur()
    el.focus({ preventScroll: true })
  }, [ready])

  // 낼 때 — 일부만 채운 날짜는 값이 ""라 앱이 알 수 없다. 오류를 바로 그려 focusFirstError가 찾게 하고 브라우저가 내는 것은 막는다
  useEffect(() => {
    if (!partial) return
    const submit = (e: Event) => {
      const f = e.target
      const root = rootRef.current
      if (!(f instanceof HTMLFormElement) || !root) return
      if (!f.contains(root) && (!form || f.id !== form)) return
      flushSync(() => setTried(true))
      e.preventDefault()
      setTimeout(() => {
        if (!document.activeElement?.closest('[data-invalid="true"]'))
          focusFirstError(f)
      })
    }
    document.addEventListener("submit", submit, true)
    return () => document.removeEventListener("submit", submit, true)
  }, [partial, form])

  const min = dateText(minValue) || undefined
  const max = dateText(maxValue) || undefined
  const own =
    partial && tried
      ? copy.incomplete
      : left && outside(text)
        ? copy.outOfRange(min, max)
        : undefined
  const error = own ?? errorMessage
  const help =
    description === undefined && (min || max)
      ? copy.range(min, max)
      : description
  const isInvalid = isFieldInvalid({
    isInvalid: invalidProp,
    errorMessage: error,
  })
  const { live } = useFieldLive(rootRef, noteId, Boolean(error))
  const hasNote = Boolean(error || (warningMessage && !isInvalid) || help)

  const locked = isReadOnly || isPending || !ready
  const root = rootDomProps(rest)
  const common = {
    "aria-label": ariaLabel,
    "aria-labelledby": rest["aria-labelledby"] as string | undefined,
    "aria-describedby":
      [hasNote && noteId, rest["aria-describedby"]].filter(Boolean).join(" ") ||
      undefined,
    ...fieldState({
      isInvalid,
      warningMessage,
      isReadOnly,
      isDisabled,
      isRequired,
      // 붙기 전에는 구획을 잠근다(05 20-5) — 모양은 그대로
      isPending: isPending || !ready,
    }),
    ref: rootRef,
    className: "kui-field kui-date",
    value: inner,
    onChange: setInner,
    granularity: "day" as const,
    shouldForceLeadingZeros: true,
    isRequired,
    isDisabled,
    isReadOnly: locked,
    isInvalid,
    validationBehavior: "aria" as const,
    autoComplete,
    // 들어올 때 — 범위 안이면 다시 떠날 때까지 치는 중의 날짜를 오류로 보지 않는다
    onFocus: () => setLeft((was) => was && outside(text)),
    onBlur: () => {
      setLeft(true)
      onBlur?.()
    },
  }
  const head = (
    <FieldLabel
      label={label}
      isRequired={isRequired}
      isOptional={isOptional}
      hideRequiredMark={hideRequiredMark}
    />
  )
  const input = (
    <DateInput className="kui-date-input">
      {(segment) => <Part segment={segment} onStatus={onStatus} />}
    </DateInput>
  )
  const foot = (
    <>
      <FieldNote
        id={noteId}
        description={help}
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
    </>
  )
  const draw = (p: React.ComponentProps<"div">): React.ReactElement => (
    <div {...p} {...root} id={id} data-slot="date-field" />
  )
  if (!withCalendar)
    return (
      <HeroDateField {...common} render={draw}>
        {head}
        <DateBox>{input}</DateBox>
        {foot}
      </HeroDateField>
    )
  return (
    <HeroDatePicker
      {...common}
      render={draw}
      // 읽기 전용에서는 Alt+아래로도 열리지 않는다(05 20-20)
      isOpen={isOpen && !locked && !isDisabled}
      onOpenChange={(next) => {
        // 자정을 넘기면 다시 열 때 오늘이 바뀐다
        if (next) setNow(today(zone))
        setOpen(next)
      }}
    >
      {head}
      <Group className="kui-box kui-date-box">
        {input}
        <HeroDatePicker.Trigger
          aria-label={copy.openCalendar}
          className="kui-date-trigger"
        >
          <CalendarIcon size={16} aria-hidden="true" />
        </HeroDatePicker.Trigger>
      </Group>
      {foot}
      <HeroDatePicker.Popover
        {...scope}
        className="kui-popover kui-date-popover"
      >
        {now && (
          <CalendarPanel
            min={minValue}
            max={maxValue}
            now={now}
            hasValue={inner !== null}
          />
        )}
      </HeroDatePicker.Popover>
    </HeroDatePicker>
  )
}

/** 달력 없는 꼴의 상자 — Group이 아니라 div */
function DateBox({ children }: { children: ReactNode }) {
  return <div className="kui-box kui-date-box">{children}</div>
}
