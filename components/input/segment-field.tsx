"use client"

// 구획 칸의 바탕 — 17 DateField · 26 TimeField가 함께 쓴다. 밖으로 내보내지 않는다
//  - 일부만 채우면 값은 ""이고 글은 남는다(05 20-17) — react-aria는 구획 하나를 지워도 옛 값을 알리지 않고 지키므로
//    안쪽 값(inner)과 앱에 알린 글(text)을 따로 둔다
import { useContext, useEffect, useRef, useState, type RefObject } from "react"
import { flushSync } from "react-dom"
import {
  DateFieldStateContext,
  DateInput,
  DateSegment,
  TimeFieldStateContext,
} from "react-aria-components"

import { focusFirstError } from "../behavior/forms.ts"
import { useReady } from "../behavior/use-ready.ts"
import { readDate } from "./date-text.ts"

type Segment = Parameters<Parameters<typeof DateInput>[0]["children"]>[0]
type State = NonNullable<React.ContextType<typeof DateFieldStateContext>>

/** 구획의 지금 — "" 빔 · partial 일부 · 글 다 참 · null 없는 날짜를 치는 중 */
function statusOf(state: State, isTime: boolean): string | null {
  const parts = state.segments.filter((s) => s.isEditable)
  const blank = parts.filter((s) => s.isPlaceholder).length
  if (blank === parts.length) return ""
  if (blank) return "partial"
  if (isTime) {
    const n = (type: Segment["type"]) =>
      parts.find((s) => s.type === type)?.value
    const half = n("dayPeriod")
    const hour = n("hour") ?? 0
    const h = half === undefined ? hour : (hour % 12) + (half ? 12 : 0)
    return [h, n("minute") ?? 0]
      .map((v) => String(v).padStart(2, "0"))
      .join(":")
  }
  const v = state.value
  if (!v) return null
  const same = parts.every(
    (s) => Number(s.text) === v[s.type as "year" | "month" | "day"]
  )
  return same ? (readDate(v.toString().slice(0, 10))?.toString() ?? null) : null
}

/**
 * 구획 사이 글 — 런타임 ICU가 준 구분자를 그리지 않고 시스템이 정한다(05 여쭘-2 「2026.11.25」 · 15 「오전 9:05」).
 * ICU · CLDR 판마다 구분자가 다르다(CLDR 48까지 한국어 날짜 「2026. 11. 25.」 · CLDR 49부터 「2026/11/25」) —
 * 서버(Node의 ICU)와 브라우저(제 ICU)의 판이 다르면 서버 HTML과 첫 그림의 글이 갈려 붙이기가 깨진다(React #418).
 * 날짜: 구획 사이 점 하나. 시각: 시 · 분 · 초 사이 「:」, 그 밖의 사이(오전/오후 ↔ 시) 빈칸. 첫 구획 앞 · 끝 구획 뒤는 그리지 않음(null)
 */
function literalText(
  segments: readonly Segment[],
  segment: Segment
): string | null {
  const i = segments.indexOf(segment)
  // 한 틈에 literal이 여럿일 수 있다(react-aria가 시각 구획을 방향 글자 U+2066 · U+2069 literal로 따로 감쌈) — 틈마다 첫 literal만 그린다
  if (i < 0 || segments[i - 1]?.type === "literal") return null
  const prev = segments.slice(0, i).findLast((s) => s.type !== "literal")
  const next = segments.slice(i + 1).find((s) => s.type !== "literal")
  if (!prev || !next) return null
  const clock = ["hour", "minute", "second"]
  if (clock.includes(prev.type) && clock.includes(next.type)) return ":"
  const day = ["year", "month", "day"]
  if (day.includes(prev.type) && day.includes(next.type)) return "."
  return " "
}

function Part({
  segment,
  onStatus,
}: {
  segment: Segment
  onStatus: (status: string | null) => void
}) {
  const date = useContext(DateFieldStateContext)
  const time = useContext(TimeFieldStateContext)
  const state = date ?? (time as State | null)
  const status = state ? statusOf(state, !date) : null
  const isFirst =
    state?.segments.find((s) => s.isEditable)?.type === segment.type
  const told = useRef(onStatus)
  useEffect(() => {
    told.current = onStatus
  })
  useEffect(() => {
    if (isFirst) told.current(status)
  }, [isFirst, status])
  if (segment.type === "literal") {
    const text = state ? literalText(state.segments, segment) : null
    if (text === null) return null
    return (
      <span
        aria-hidden="true"
        className="kui-date-literal"
        data-kind={text === " " ? "space" : "mark"}
      >
        {text === " " ? "\u00a0" : text}
      </span>
    )
  }
  return (
    // kui-allow no-runtime-date-format: 오전/오후 · 숫자 구획 글은 줄기 deck-fix 1460ae6이 시스템 문구로 바꿈(합치면 이 탈출을 걷음 — D10 ⑥ 고침 3)
    <DateSegment
      segment={segment}
      className="kui-date-segment"
      data-focus-target={isFirst ? "" : undefined}
    />
  )
}

export function SegmentInput({
  onStatus,
}: {
  onStatus: (status: string | null) => void
}) {
  return (
    <DateInput className="kui-date-input">
      {(segment) => <Part segment={segment} onStatus={onStatus} />}
    </DateInput>
  )
}

export function useSegmentValue<T>({
  value,
  defaultValue,
  read,
  write,
  isOutside,
  onChange,
  form,
  rootRef,
}: {
  value?: string
  defaultValue: string
  /** 못 읽는 글은 null */
  read: (text: string) => T | null
  write: (v: T) => string
  isOutside: (text: string) => boolean
  onChange?: (v: string) => void
  form?: string
  rootRef: RefObject<HTMLElement | null>
}) {
  const ready = useReady()
  const show = (v: T | null) => (v === null ? "" : write(v))
  const [inner, setInner] = useState<T | null>(() =>
    read(value ?? defaultValue)
  )
  /** 앱에 알린 글 */
  const [text, setText] = useState(() => show(inner))
  const [seen, setSeen] = useState(value)
  if (value !== undefined && value !== seen) {
    setSeen(value)
    const next = read(value)
    if (show(next) !== text) {
      setText(show(next))
      setInner(next)
    }
  }
  const [partial, setPartial] = useState(false)
  /** 일부만 채운 채 냈다 · 떠났다 */
  const [tried, setTried] = useState(false)
  const [left, setLeft] = useState(false)

  const onStatus = (status: string | null) => {
    if (status === null) return
    const isPart = status === "partial"
    if (isPart !== partial) setPartial(isPart)
    if (!isPart && tried) setTried(false)
    const next = isPart ? "" : status
    if (!isOutside(next) && left) setLeft(false)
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
  }, [ready, rootRef])

  // 낼 때 — 일부만 채운 칸은 값이 ""라 앱이 알 수 없다. 오류를 바로 그려 focusFirstError가 찾게 하고 브라우저가 내는 것은 막는다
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
  }, [partial, form, rootRef])

  return {
    ready,
    inner,
    setInner,
    text,
    onStatus,
    isIncomplete: partial && tried,
    isOutOfRange: left && isOutside(text),
    // 들어올 때 — 범위 안이면 다시 떠날 때까지 치는 중의 값을 오류로 보지 않는다
    onFocus: () => setLeft((was) => was && isOutside(text)),
    onBlur: () => setLeft(true),
  }
}
