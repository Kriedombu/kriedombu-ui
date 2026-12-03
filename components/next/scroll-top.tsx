"use client"

// 경로가 바뀔 때만 맨 위에서 시작한다 — 조건 바꾸기는 그대로, 뒤로 · 앞으로는 브라우저가 기억한 자리(명세 107 · 어드민 shell/scroll-top.tsx)
import { useEffect, useRef } from "react"
import { usePathname } from "next/navigation"

import { popstateNow } from "./popstate.ts"

export function ScrollTop() {
  const pathname = usePathname()
  const popped = useRef(false)
  const first = useRef(true)
  /** 효과가 먼저 받은 popstate — 뒤에 오는 같은 사건의 듣기는 넘긴다(popstate.ts — 듣는 순서와 상관없이) */
  const taken = useRef<Event | null>(null)
  useEffect(() => {
    const on = (e: PopStateEvent) => {
      if (e !== taken.current) popped.current = true
    }
    addEventListener("popstate", on)
    return () => removeEventListener("popstate", on)
  }, [])
  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    // popstate 배달 중에 그려졌다(Next가 먼저 들음) — 뒤로 · 앞으로다
    const ev = popstateNow()
    if (ev) taken.current = ev
    if (ev || popped.current) {
      popped.current = false
      return
    }
    window.scrollTo({ top: 0, left: 0, behavior: "instant" })
  }, [pathname])
  return null
}
