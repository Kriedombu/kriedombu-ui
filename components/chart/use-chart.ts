"use client"

// 차트의 동작 — 너비 · 글 크기 측정 · 고른 데이터 포인트(키 · 포인터) · 처음 한 번 들어오는 모션. 대런 어드민 charts/hooks.ts · svg.tsx:88-136
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type RefObject,
} from "react"

import { useReducedMotion } from "../behavior/use-reduced-motion.ts"
import { motion } from "../core/motion.ts"
import { forgetTextWidths } from "./chart-math.ts"
import { observeSize } from "../core/observe-size.ts"

/** 너비 · 글 크기 · 글꼴 — 첫 렌더(서버)에서는 너비 0이라 그리지 않는다 */
export function useBox(ref: RefObject<HTMLElement | null>) {
  const [box, setBox] = useState({
    w: 0,
    fs: 12,
    family: "sans-serif",
    fonts: 0,
  })
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const read = () => {
      const s = getComputedStyle(el)
      const w = Math.round(el.getBoundingClientRect().width)
      const fs = parseFloat(s.fontSize) || 12
      const family = s.fontFamily
      setBox((o) =>
        o.w === w && o.fs === fs && o.family === family
          ? o
          : { w, fs, family, fonts: o.fonts }
      )
    }
    const stop = observeSize(el, read)
    // 밀도가 바뀌면 글 크기만 바뀐다 — 스코프의 data-density를 본다
    const mo = new MutationObserver(read)
    mo.observe(document.documentElement, {
      attributes: true,
      subtree: true,
      attributeFilter: ["data-density"],
    })
    read()
    // 글꼴이 늦게 오면 너비가 바뀐다 — 다시 그리게 한다
    const loaded = () => {
      forgetTextWidths()
      setBox((o) => ({ ...o, fonts: o.fonts + 1 }))
    }
    document.fonts?.addEventListener("loadingdone", loaded)
    return () => {
      stop()
      mo.disconnect()
      document.fonts?.removeEventListener("loadingdone", loaded)
    }
  }, [ref])
  return box
}

/** 고른 데이터 포인트 — 제어됨(activeIndex)과 조절 안 됨 둘 다. 끝에서 멈춤 · Esc 해제 · 포커스가 오면 마지막 데이터 포인트 */
export function useActive(
  n: number,
  activeIndex?: number | null,
  onActiveChange?: (i: number | null) => void
) {
  const [own, setOwn] = useState<number | null>(null)
  const controlled = activeIndex !== undefined
  const active = controlled ? activeIndex : own
  const now = useRef(active)
  // 지금 값 — 그린 뒤 맞춘다(그리는 중에 ref를 쓰지 않는다). 사이의 키 · 포인터는 set이 바로 적는다
  useLayoutEffect(() => {
    now.current = active
  }, [active])
  /** 누른 데이터 포인트 — 같은 데이터 포인트를 다시 누르면 해제(05 40-32) */
  const pressed = useRef<number | null>(null)
  const hovered = useRef<number | null>(null)
  const set = (v: number | null) => {
    const next = v !== null && (v < 0 || v >= n) ? null : v
    if (next === now.current) return
    now.current = next
    if (next === null) pressed.current = null
    if (!controlled) setOwn(next)
    onActiveChange?.(next)
  }
  const onKeyDown = (e: KeyboardEvent) => {
    const cur = now.current ?? n - 1
    const next =
      e.key === "ArrowRight" || e.key === "ArrowDown"
        ? Math.min(n - 1, cur + 1)
        : e.key === "ArrowLeft" || e.key === "ArrowUp"
          ? Math.max(0, cur - 1)
          : e.key === "Home"
            ? 0
            : e.key === "End"
              ? n - 1
              : e.key === "Escape"
                ? null
                : undefined
    if (next === undefined) return
    e.preventDefault()
    set(next)
  }
  return {
    active: active !== null && active >= 0 && active < n ? active : null,
    set,
    /** 포인터가 데이터 포인트 i 위로 — 데이터 포인트가 바뀔 때만 고른다 */
    hover: (i: number | null) => {
      if (i === hovered.current) return
      hovered.current = i
      set(i)
    },
    press: (i: number | null) => {
      if (i === null) return
      if (pressed.current === i && now.current === i) {
        set(null)
        return
      }
      set(i)
      pressed.current = i
    },
    leave: () => {
      hovered.current = null
      set(null)
    },
    bind: {
      tabIndex: 0,
      onKeyDown,
      onFocus: () => {
        if (now.current === null) set(n - 1)
      },
      onBlur: () => set(null),
    },
  }
}

/** 처음 30%가 보일 때 한 번(동작 줄이기면 없음 · 너비가 0이 됐다 돌아와도 다시 움직이지 않음) */
export function useEnter(
  ref: RefObject<Element | null>,
  keyframes: Keyframe[],
  ready: boolean
) {
  const reduced = useReducedMotion()
  const done = useRef(false)
  useEffect(() => {
    const el = ref.current
    if (done.current || reduced || !ready || !el) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting || done.current) return
        done.current = true
        io.disconnect()
        // 420ms · cubic-bezier(.2, .8, .2, 1) — 토큰 --kui-motion-slow-02 · --kui-ease-enter
        el.animate(keyframes, motion(el, "slow-02", "enter"))
      },
      { threshold: 0.3 }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [ready, reduced, ref, keyframes])
}
