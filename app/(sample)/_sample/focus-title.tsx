"use client"

// 4A — 들어오면 제목(h1)에 초점(05 60·70-34). 제목 앞 숨은 글(「오류 404 — 」)과 함께 읽힌다
import { useEffect } from "react"

export function FocusTitle() {
  useEffect(() => {
    const h = document.querySelector<HTMLElement>("#main h1")
    if (!h) return
    if (!h.hasAttribute("tabindex")) h.setAttribute("tabindex", "-1")
    h.focus({ preventScroll: true })
  }, [])
  return null
}
