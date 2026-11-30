"use client"

// 글자 수 표시(명세 23) — 13 · 14의 옵션으로만 쓴다. 칠 때마다 읽지 않고 넘친 순간과 풀린 순간만 읽는다
import { useEffect, useRef } from "react"

import { useCopy } from "../copy/copy-context.tsx"
import { counter, type CountBy } from "../core/count-text.ts"
import { StatusIcon } from "../status/StatusIcon.tsx"

export type CountProps = {
  showCount?: boolean
  /** 보이는 한도 — maxLength 없이 주면 넘겨 적고 오류 */
  countMax?: number
  /** 한도에서 막는다 */
  maxLength?: number
  /**
   * 세는 법(서버와 맞출 때) — 보이는 수와 막음이 함께 따른다. "utf16"(기본 — 브라우저 maxlength와 같음) ·
   * "codepoint"(코드 포인트) · "grapheme"(보이는 글자 — 👍🏽 · 🇰🇷 · 가족 그림이 1) · 함수(W2 D2 23)
   */
  countBy?: CountBy
}

export function isOverCount(
  text: string,
  { showCount, countMax, maxLength, countBy }: CountProps
) {
  const max = countMax ?? maxLength
  return Boolean(showCount) && max !== undefined && counter(countBy)(text) > max
}

export function CharacterCount({
  id,
  text,
  countMax,
  maxLength,
  countBy,
  say,
}: Omit<CountProps, "showCount"> & {
  id: string
  text: string
  say: (text: string) => void
}) {
  const copy = useCopy()
  const n = counter(countBy)(text)
  const max = countMax ?? maxLength
  const over = max !== undefined && n > max
  const was = useRef(over)
  useEffect(() => {
    if (was.current === over || max === undefined) return
    was.current = over
    say(over ? copy.count.over(n, max) : copy.count.ok(max))
  }, [over, n, max, say, copy])
  return (
    <span
      id={id}
      data-slot="character-count"
      data-over={over || undefined}
      className="kui-char-count"
    >
      {over && <StatusIcon kind="danger" size={14} />}
      {max === undefined ? copy.format.number(n) : copy.count.value(n, max)}
    </span>
  )
}
