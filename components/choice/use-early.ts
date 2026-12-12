"use client"

// 하이드레이션 전에 누른 값 — 붙은 직후 받는다(05 20-5 · 105 useReady와 같은 약속). 서버 그림과 다르면 onChange 한 번(28 · 29 · 30 · 34 · 35)
// 마감(읽기 전용 · 저장 중) · 막힌 보기(이유가 있는 비활성 — 입력이 disabled가 아님)는 하이드레이션 전에도 브라우저가 클릭을 받는다(세 엔진에서 잼) — 받지 않는다.
// 비활성(disabled 입력)은 브라우저가 클릭을 받지 않는다(잼) — 그래도 같이 막아 둔다
import { useLayoutEffect, useRef, type RefObject } from "react"

/** 하나짜리(체크 · 스위치) — 붙을 때 입력의 checked가 그린 값과 다르면 그 값으로. skip은 일부 켜짐 · 마감 · 비활성 */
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

/** 하이드레이션할 때 그룹 안에서 켜진 보기들(보기의 차례) */
const checkedIn = (box: HTMLElement | null, type: "radio" | "checkbox") => {
  const inputs = box?.querySelectorAll<HTMLInputElement>(
    `input[type="${type}"]`
  )
  if (!inputs?.length) return null
  return [...inputs].filter((i) => i.checked).map((i) => i.value)
}

/** 하나 고르는 그룹(라디오) — 하이드레이션 전에 고른 보기가 그린 값과 다르면 그 값으로. 라디오는 하이드레이션 전에 끌 수 없다 */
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

/** 여럿 고르는 그룹(체크) — 하이드레이션 전에 켜고 끈 보기가 그린 값과 다르면 그 값으로. 받지 않는 보기는 그린 값 그대로 */
export function useEarlyMany(
  box: RefObject<HTMLElement | null>,
  picked: readonly string[],
  set: (v: string[]) => void,
  isAllowed: (v: string) => boolean = () => true
) {
  const took = useRef(false)
  useLayoutEffect(() => {
    if (took.current) return
    took.current = true
    const inputs = box.current?.querySelectorAll<HTMLInputElement>(
      'input[type="checkbox"]'
    )
    if (!inputs?.length) return
    const dom = [...inputs]
      .filter((i) =>
        isAllowed(i.value) ? i.checked : picked.includes(i.value)
      )
      .map((i) => i.value)
    const same =
      dom.length === picked.length && dom.every((v) => picked.includes(v))
    if (!same) set(dom)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
}
