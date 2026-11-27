"use client"

// 붙기 전에 누른 값 — 붙은 직후 받는다(05 20-5 · 105 useReady와 같은 약속). 서버 그림과 다르면 onChange 한 번(28 · 29 · 30 · 34)
import { useLayoutEffect, useRef, type RefObject } from "react"

/** 하나짜리(체크 · 스위치) — 붙을 때 입력의 checked가 그린 값과 다르면 그 값으로 */
export function useEarlyChecked(
  input: RefObject<HTMLInputElement | null>,
  on: boolean,
  set: (v: boolean) => void,
  skip = false
) {
  const took = useRef(false)
  useLayoutEffect(() => {
    if (took.current) return
    took.current = true
    const el = input.current
    if (el && !skip && el.checked !== on) set(el.checked)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
}

/** 붙을 때 묶음 안에서 켜진 보기들(보기의 차례) */
const checkedIn = (box: HTMLElement | null, type: "radio" | "checkbox") => {
  const inputs = box?.querySelectorAll<HTMLInputElement>(
    `input[type="${type}"]`
  )
  if (!inputs?.length) return null
  return [...inputs].filter((i) => i.checked).map((i) => i.value)
}

/** 하나 고르는 묶음(라디오) — 붙기 전에 고른 보기가 그린 값과 다르면 그 값으로. 라디오는 붙기 전에 끌 수 없다 */
export function useEarlyOne(
  box: RefObject<HTMLElement | null>,
  picked: string | null,
  set: (v: string) => void,
  isAllowed: (v: string) => boolean = () => true
) {
  const took = useRef(false)
  useLayoutEffect(() => {
    if (took.current) return
    took.current = true
    const v = checkedIn(box.current, "radio")?.[0]
    if (v !== undefined && v !== picked && isAllowed(v)) set(v)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
}

/** 여럿 고르는 묶음(체크) — 붙기 전에 켜고 끈 보기가 그린 값과 다르면 그 값으로 */
export function useEarlyMany(
  box: RefObject<HTMLElement | null>,
  picked: readonly string[],
  set: (v: string[]) => void
) {
  const took = useRef(false)
  useLayoutEffect(() => {
    if (took.current) return
    took.current = true
    const dom = checkedIn(box.current, "checkbox")
    if (!dom) return
    const same =
      dom.length === picked.length && dom.every((v) => picked.includes(v))
    if (!same) set(dom)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
}
