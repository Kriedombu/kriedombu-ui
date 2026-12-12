"use client"

// 텍스트 필드의 값(명세 20의 0-7 · 0-8 · 23) — 제어됨 · 조절 안 됨, 하이드레이션 전에 친 글 받기, 글자 한도
import { useLayoutEffect, useRef, useState, type RefObject } from "react"

import {
  counter,
  graphemes,
  isNativeCount,
  type CountBy,
} from "../core/count-text.ts"

type TextEl = HTMLInputElement | HTMLTextAreaElement

/**
 * 한도를 넘긴 글에서 새로 들어온 쪽만 줄인다 — 앞에 있던 글은 자르지 않는다.
 * 줄일 때는 보이는 글자(글자 묶음) 하나씩 — 이은 그림 글자(👍🏽 · 👨‍👩‍👧 · 🇰🇷) · 풀어 쓴 한글을 중간에서 자르지 않는다(W2 D2 23)
 */
export function clampInserted(
  prev: string,
  next: string,
  max: number,
  count: (v: string) => number
): { text: string; caret: number } {
  let head = 0
  const short = Math.min(prev.length, next.length)
  while (head < short && prev[head] === next[head]) head++
  let tail = 0
  while (
    tail < short - head &&
    prev[prev.length - 1 - tail] === next[next.length - 1 - tail]
  )
    tail++
  const a = next.slice(0, head)
  const z = next.slice(next.length - tail)
  // 앞 · 뒤 같은 자리가 대리 쌍 한가운데면 한 칸 물린다(코드 포인트 경계)
  if (head > 0 && /[\uD800-\uDBFF]/.test(next[head - 1] ?? "")) head--
  if (tail > 0 && /[\uDC00-\uDFFF]/.test(next[next.length - tail] ?? "")) tail--
  const mid = graphemes(next.slice(head, next.length - tail))
  while (mid.length && count(a + mid.join("") + z) > max) mid.pop()
  const m = mid.join("")
  return { text: a + m + z, caret: head + m.length }
}

export function useFieldText({
  value,
  defaultValue = "",
  onChange,
  inputRef,
  maxLength,
  countBy,
}: {
  value?: string
  defaultValue?: string
  onChange?: (v: string) => void
  inputRef: RefObject<TextEl | null>
  maxLength?: number
  countBy?: CountBy
}) {
  const [own, setOwn] = useState(defaultValue)
  const text = value ?? own
  const composing = useRef<string | null>(null)
  const took = useRef(false)
  const count = counter(countBy)

  const set = (v: string) => {
    setOwn(v)
    onChange?.(v)
  }
  const fit = (prev: string, next: string) => {
    if (
      maxLength === undefined ||
      count(next) <= maxLength ||
      count(next) <= count(prev)
    )
      return next
    const r = clampInserted(prev, next, maxLength, count)
    // 막힌 글자 때문에 글자 자리가 끝으로 튀지 않게
    queueMicrotask(() => {
      const el = inputRef.current
      if (el && document.activeElement === el)
        el.setSelectionRange(r.caret, r.caret)
    })
    return r.text
  }

  useLayoutEffect(() => {
    if (took.current) return
    took.current = true
    const dom = inputRef.current?.value
    // textarea는 값의 줄바꿈을 \n으로 돌려준다
    if (dom === undefined || dom === text.replace(/\r\n?/g, "\n")) return
    set(fit(text, dom))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return {
    text,
    /** 텍스트 필드의 onChange — 조합 중에는 한도를 막지 않는다(05 20-30) */
    change: (v: string) => set(composing.current === null ? fit(text, v) : v),
    composition: {
      onCompositionStart: () => {
        composing.current = text
      },
      onCompositionEnd: (e: { target: EventTarget }) => {
        const before = composing.current ?? text
        composing.current = null
        const next = (e.target as TextEl).value
        const cut = fit(before, next)
        if (cut !== next) set(cut)
      },
    },
    /** 브라우저가 막을 수 있는 한도 — 세는 법을 바꾸면 브라우저에 맡기지 않는다 */
    nativeMaxLength: isNativeCount(countBy) ? maxLength : undefined,
  }
}
