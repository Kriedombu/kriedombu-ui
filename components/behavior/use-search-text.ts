"use client"

// 검색 필드 글 훅(명세 101 · 19) — 동작은 대런 웹 lib/use-search-text.ts 그대로.
//  - 멈추고 0.3초 뒤 한 번 · 같은 값(글 + 종류)은 한 번만 · 한글 조합 중에도 필드에 보이는 글로 · 조합 끝에도 예약
//  - 포커스가 있으면 밖 값으로 덮지 않음 · 하이드레이션 전에 친 글을 하이드레이션 직후 받음(0.3초 뒤 알림 — 05 20-22)
//  - flush(Enter) · changeField(종류) · clear(비우고 바로) · cancel(기다리던 것을 버림)
import { useEffect, useLayoutEffect, useRef, useState } from "react"

/** 입력이 멈춘 뒤 알리기까지 */
export const SEARCH_DEBOUNCE_MS = 300

type Sig = { q: string; field: string }
const same = (a: Sig, b: Sig) => a.q === b.q && a.field === b.field

export function useSearchText({
  value,
  field = "",
  onInstant,
  debounceMs = SEARCH_DEBOUNCE_MS,
}: {
  /** 밖 값(주소의 검색어) — 처음 값이자 따라갈 값 */
  value: string | undefined
  /** 지금 고른 검색 필드(없으면 "") — 같은 값 판단에 함께 */
  field?: string
  /** 멈춘 뒤 · flush · changeField 때 호출한다 — 없으면 알리지 않는다(글만 맞춤) */
  onInstant?: (q: string, field: string) => void
  debounceMs?: number
}) {
  const [text, setText] = useState(value ?? "")
  const sent = useRef<Sig>({ q: (value ?? "").trim(), field })
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const inputRef = useRef<HTMLInputElement | null>(null)

  const clearTimer = () => {
    if (timer.current) clearTimeout(timer.current)
    timer.current = null
  }
  const tell = (q: string, f: string) => {
    clearTimer()
    const next = { q: q.trim(), field: f }
    if (!onInstant || same(next, sent.current)) return
    sent.current = next
    onInstant(next.q, next.field)
  }
  const schedule = (v: string) => {
    if (!onInstant) return
    clearTimer()
    timer.current = setTimeout(() => tell(v, field), debounceMs)
  }

  useEffect(() => clearTimer, [])

  // 하이드레이션 전에 친 글 — 하이드레이션 직후 필드 글이 처음 값과 다르면 받는다(제어 값이 오버라이드 전)
  useLayoutEffect(() => {
    const dom = inputRef.current?.value
    if (dom === undefined || dom === (value ?? "")) return
    setText(dom)
    schedule(dom)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // 밖 값이 바뀌면 맞춘다 — 포커스가 있으면(치는 중) 덮지 않는다 · 처음 한 번은 건너뜀(위 하이드레이션 받기)
  const seen = useRef(value)
  useEffect(() => {
    if (seen.current === value) return
    seen.current = value
    if (
      typeof document !== "undefined" &&
      inputRef.current &&
      document.activeElement === inputRef.current
    )
      return
    clearTimer()
    setText(value ?? "")
    sent.current = { q: (value ?? "").trim(), field }
  }, [value, field])

  return {
    /** 필드 글(제어 값) */
    text,
    /** 입력 칸에 */
    inputRef,
    /** 입력 칸 onChange — 글을 바꾸고 멈춘 뒤 알림을 예약 */
    onChange: (v: string) => {
      setText(v)
      schedule(v)
    },
    /** 입력 칸 onCompositionEnd — 조합이 끝난 글로 한 번 더 예약(같은 값은 한 번) */
    onCompositionEnd: (e: { currentTarget: { value: string } }) =>
      schedule(e.currentTarget.value),
    /** 지금 바로 알림(Enter) — 기다리던 것을 지금 · 같은 값이면 호출하지 않는다 */
    flush: () => tell(text, field),
    /** 필드를 바꿈 — 지금 글로 바로 알림 */
    changeField: (next: string) => tell(text, next),
    /** 지우기 — 글을 비우고 바로 알림 */
    clear: () => {
      setText("")
      tell("", field)
    },
    /** 기다리던 알림을 버리고 q를 이미 보낸 것으로(쓰는 쪽이 따로 보냈을 때 — 제출 · 지우기) */
    cancel: (q: string = text) => {
      clearTimer()
      sent.current = { q: q.trim(), field }
    },
  }
}
