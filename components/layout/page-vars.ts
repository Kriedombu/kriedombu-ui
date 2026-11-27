"use client"

// 114 쪽 변수 — 떠 있는 것의 높이를 <html>에 적는다(명세 40의 114 · 05 40-37). 초점 · 앵커 · 따라오는 판이 가리지 않게
//  - --kui-header-h: 머리글(80)이 잰 높이. 적는 이가 둘이면 큰 것
//  - --kui-float-h: 아래 막대(60) · SplitPane의 이동 단추 줄. 한 화면에 아래 막대는 하나라 합이 아니라 큰 것, 둘이면 개발 때 경고
//  - --kui-top-h: 셸 밖 최소 높이에서 빼는 위 띠(55 strip) + 앱의 검토 막대 — 둘 다 쌓이므로 합
// 지우면(막대가 사라지면) 기본값(CSS의 4rem · 0px)으로 돌아간다
import { useEffect, type RefObject } from "react"

export type PageVar = "--kui-header-h" | "--kui-float-h" | "--kui-top-h"

const writers: Record<PageVar, Map<symbol, number>> = {
  "--kui-header-h": new Map(),
  "--kui-float-h": new Map(),
  "--kui-top-h": new Map(),
}
const SUM: Record<PageVar, boolean> = {
  "--kui-header-h": false,
  "--kui-float-h": false,
  "--kui-top-h": true,
}

function write(name: PageVar) {
  const all = [...writers[name].values()]
  const root = document.documentElement.style
  if (!all.length) return root.removeProperty(name)
  const v = SUM[name] ? all.reduce((a, b) => a + b, 0) : Math.max(...all)
  root.setProperty(name, `${v}px`)
}

/** 요소의 높이(테두리까지)를 쪽 변수에 적는다 — `isActive`가 거짓이거나 요소가 사라지면 걷는다 */
export function usePageVar(
  name: PageVar,
  ref: RefObject<HTMLElement | null>,
  isActive = true
) {
  useEffect(() => {
    const el = ref.current
    if (!el || !isActive) return
    const me = Symbol(name)
    const map = writers[name]
    const measure = () => {
      // 감춘(display:none) 막대는 0
      map.set(me, el.getClientRects().length ? el.offsetHeight : 0)
      write(name)
    }
    measure()
    if (
      process.env.NODE_ENV !== "production" &&
      name === "--kui-float-h" &&
      map.size > 1
    )
      console.warn(
        "kriedombu-ui: --kui-float-h를 적는 막대가 둘 이상입니다 — 큰 값만 씁니다(05 40-37)"
      )
    const ro = new ResizeObserver(measure)
    ro.observe(el, { box: "border-box" })
    return () => {
      ro.disconnect()
      map.delete(me)
      write(name)
    }
  }, [name, ref, isActive])
}

/** 붙은 머리글 안에 초점이 있는 동안 <html data-focus-in-header> — 위 여백을 0으로(글자마다 화면이 밀리지 않게) */
export function useFocusInHeader(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const html = document.documentElement
    const on = () => html.setAttribute("data-focus-in-header", "")
    const off = (e: FocusEvent) => {
      if (!el.contains(e.relatedTarget as Node | null))
        html.removeAttribute("data-focus-in-header")
    }
    el.addEventListener("focusin", on)
    el.addEventListener("focusout", off)
    return () => {
      el.removeEventListener("focusin", on)
      el.removeEventListener("focusout", off)
      html.removeAttribute("data-focus-in-header")
    }
  }, [ref])
}
