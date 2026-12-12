"use client"

import { useEffect, useRef, useState } from "react"

/** 데모 손잡이 — 테스트가 앱의 응답 때를 정한다(window.__kuiHold이면 실패 · 응답을 window.__kuiFail · __kuiDone에 맡김) */
export const held = () =>
  window as Window & {
    __kuiHold?: boolean
    __kuiFail?: () => void
    __kuiDone?: () => void
  }

/**
 * 저장 실패를 흉내 내는 켜고 끔 — 누르면 바로 바뀌고(응답을 기다리지 않음) ms 뒤 앱이 저장된 값(saved)으로 되돌린다.
 * 다시 누르면 앞 되돌림을 지우고 새로 센다 — 되돌림마다 「누른 값의 반대」로 두면 빠른 두 번 클릭에 마지막 값이 꼬였다(W2 D2 6)
 */
export function useFailingSave(
  saved: boolean,
  ms: number,
  onFail?: () => void
) {
  const [on, setOn] = useState(saved)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])
  const change = (v: boolean) => {
    setOn(v)
    clearTimeout(timer.current)
    const fail = () => {
      setOn(saved)
      onFail?.()
    }
    if (held().__kuiHold) held().__kuiFail = fail
    else timer.current = setTimeout(fail, ms)
  }
  return [on, change] as const
}
