"use client"

// 114 쪽 변수 — 떠 있는 것의 높이를 <html>에 적는다(명세 40의 114 · 05 40-37). 포커스 · 앵커 · 따라오는 판이 가리지 않게
//  - --kui-header-h: 헤더(80)가 잰 높이. 적는 이가 둘이면 큰 것
//  - --kui-float-h: 아래 막대(60) · SplitPane의 이동 버튼 그룹 — 막대 윗변이 화면 아래에서 얼마나 떨어졌나(키버전 올림 포함).
//    scroll-padding · 토스트가 읽는다. 쌓인 막대는 맨 위 것의 윗변이라 합이 아니라 큰 것, 둘이면 개발 때 경고
//  - --kui-top-h: 셸 밖 최소 높이에서 빼는 위 밴드(55 strip) + 앱의 검토 막대 — 둘 다 쌓이므로 합
//  - --kui-bottom-h: 화면 아래에 고정한 막대의 쉬는 높이(막대 + 띄움 · 키버전 올림 뺌 — 결정 161 G14). 쌓이므로 합.
//    --kui-screen-h가 이만큼 줄고(tokens.css) 문서 끝 여백은 html padding-bottom 한 곳(base.css — WCAG C43 · EUI EuiBottomBar 꼴).
//    쌓는 차례: 앱 막대(usePageVar)가 아래부터 적은 차례로, 패키지 막대(StickyBar)는 그 위 — 패키지 막대는 아래 몫을 --_below로 받는다
// 지우면(막대가 사라지면) 기본값(CSS의 4rem · 0px)으로 돌아간다
// 헤더 · 아래 막대가 있는 동안 키보드 포커스가 그 뒤에 가리면 문서를 민다(108 — 웹킷 보정)
import { useEffect, type RefObject } from "react"
import { observeSize } from "../core/observe-size.ts"

export type PageVar =
  "--kui-header-h" | "--kui-float-h" | "--kui-top-h" | "--kui-bottom-h"

/** 장부 한 줄 — 높이 · (아래 막대) 패키지 막대인가 · 아래 몫이 바뀌면 부를 것 */
type Entry = {
  h: number
  above?: boolean
  below?: number
  onStack?: (below: number) => void
}
const writers: Record<PageVar, Map<symbol, Entry>> = {
  "--kui-header-h": new Map(),
  "--kui-float-h": new Map(),
  "--kui-top-h": new Map(),
  "--kui-bottom-h": new Map(),
}
const SUM: Record<PageVar, boolean> = {
  "--kui-header-h": false,
  "--kui-float-h": false,
  "--kui-top-h": true,
  "--kui-bottom-h": true,
}
/** --kui-bottom-h 합이 바뀌면 부를 것(문서에 붙은 sticky 막대 — 고정 막대 위에 붙는다) */
const bottomListeners = new Set<(total: number) => void>()
let bottomTotal = 0

function write(name: PageVar) {
  const all = [...writers[name].values()].map((e) => e.h)
  const root = document.documentElement.style
  const v = !all.length
    ? 0
    : SUM[name]
      ? all.reduce((a, b) => a + b, 0)
      : Math.max(...all)
  if (all.length) root.setProperty(name, `${v}px`)
  else root.removeProperty(name)
  if (name !== "--kui-bottom-h") return
  // 쌓기 — 앱 막대가 아래부터 적은 차례로, 패키지 막대는 그 위
  const es = [...writers[name].values()]
  let at = 0
  for (const e of [
    ...es.filter((x) => !x.above),
    ...es.filter((x) => x.above),
  ]) {
    if (e.below !== at) {
      e.below = at
      e.onStack?.(at)
    }
    at += e.h
  }
  if (v !== bottomTotal) {
    bottomTotal = v
    for (const f of bottomListeners) f(v)
  }
}

/** 장부에 적는다(패키지 안 — StickyBar). 같은 key면 고친다 */
export function setPageVar(
  name: PageVar,
  key: symbol,
  h: number,
  o: Pick<Entry, "above" | "onStack"> = {}
) {
  const map = writers[name]
  const had = map.get(key)
  if (had && had.h === h) return
  map.set(key, had ? { ...had, h } : { h, ...o })
  if (
    !had &&
    process.env.NODE_ENV !== "production" &&
    name === "--kui-float-h" &&
    map.size > 1
  )
    console.warn(
      "kriedombu-ui: --kui-float-h를 적는 막대가 둘 이상입니다 — 큰 값만 씁니다(05 40-37)"
    )
  write(name)
}

/** 장부에서 지운다 */
export function dropPageVar(name: PageVar, key: symbol) {
  if (writers[name].delete(key)) write(name)
}

/** --kui-bottom-h 합을 듣는다 — 곧바로 한 번 부른다. 돌려준 것을 부르면 그친다 */
export function onBottomTotal(f: (total: number) => void) {
  bottomListeners.add(f)
  f(bottomTotal)
  return () => {
    bottomListeners.delete(f)
  }
}

/** 붙은(fixed · sticky) 것 안 — 문서를 밀어도 자리가 그대로라 가려짐을 따지지 않는다 */
function isPinned(el: HTMLElement) {
  for (
    let n: HTMLElement | null = el;
    n && n !== document.body;
    n = n.parentElement
  ) {
    const p = getComputedStyle(n).position
    if (p === "fixed" || p === "sticky") return true
  }
  return false
}

/** 108 — Tab 포커스가 붙은 헤더 · 아래 막대에 가리면 문서를 민다(WCAG 2.4.11).
 *  html의 scroll-padding(108 CSS)이 하는 일인데 웹킷은 Tab 포커스의 스크롤에 그 값을 쓰지 않는다(잼 2026-11-27 — 2A 점수 칸).
 *  다른 엔진은 이미 보이는 자리라 아무 일도 하지 않는다. 화면보다 큰 칸은 위쪽이 보이게 */
function reveal(el: HTMLElement) {
  if (document.activeElement !== el) return
  if (isPinned(el)) return
  const s = getComputedStyle(document.documentElement)
  const top = parseFloat(s.scrollPaddingTop) || 0
  const bottom = window.innerHeight - (parseFloat(s.scrollPaddingBottom) || 0)
  const r = el.getBoundingClientRect()
  let d = 0
  if (r.bottom > bottom) d = Math.min(r.bottom - bottom, r.top - top)
  else if (r.top < top) d = r.top - top
  if (Math.abs(d) >= 1) window.scrollBy({ top: d, behavior: "instant" })
}
/** 마지막 Tab 누름 — Tab으로 온 포커스만 민다(코드 포커스 · preventScroll은 앱이 고른 자리) */
let tabAt = -Infinity
const onKeyDown = (e: KeyboardEvent) => {
  if (e.key === "Tab") tabAt = performance.now()
}
const onFocusIn = (e: FocusEvent) => {
  const el = e.target
  if (!(el instanceof HTMLElement) || performance.now() - tabAt > 500) return
  // 엔진이 포커스 스크롤을 마친 다음 프레임에 본다
  requestAnimationFrame(() => reveal(el))
}
/** 헤더 · 아래 막대를 적는 이가 있는 동안만 본다 */
let watching = 0
function watchFocus() {
  if (!watching++) {
    document.addEventListener("keydown", onKeyDown, true)
    document.addEventListener("focusin", onFocusIn)
  }
  return () => {
    if (--watching) return
    document.removeEventListener("keydown", onKeyDown, true)
    document.removeEventListener("focusin", onFocusIn)
  }
}

/** 요소의 높이(테두리까지)를 쪽 변수에 적는다 — `isActive`가 거짓이거나 요소가 사라지면 제거한다.
 *  화면 아래에 고정한 앱 막대는 `--kui-bottom-h`에 — 패키지가 화면 높이 · 문서 끝 여백 · 포커스 여백을 맞춘다 */
export function usePageVar(
  name: PageVar,
  ref: RefObject<HTMLElement | null>,
  isActive = true
) {
  useEffect(() => {
    const el = ref.current
    if (!el || !isActive) return
    const me = Symbol(name)
    // 감춘(display:none) 막대는 0
    const measure = () =>
      setPageVar(name, me, el.getClientRects().length ? el.offsetHeight : 0)
    measure()
    const stop = observeSize(el, measure, { box: "border-box" })
    const unwatch = name === "--kui-top-h" ? null : watchFocus()
    return () => {
      stop()
      dropPageVar(name, me)
      unwatch?.()
    }
  }, [name, ref, isActive])
}

/** 붙은 헤더 안에 포커스가 있는 동안 <html data-focus-in-header> — 위 여백을 0으로(글자마다 화면이 밀리지 않게) */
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
