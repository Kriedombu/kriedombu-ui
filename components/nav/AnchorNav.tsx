"use client"

// 78 페이지 안 바로가기(명세 60의 78) — 긴 화면에서 섹션으로 내려간다. 링크는 75 글 링크
// 누르면 그 섹션으로 가고 포커스도 옮긴다 — 섹션이 제목 요소이고 tabIndex가 없으면 컴포넌트가 -1을 준다. sticky 헤더 밑으로 숨지 않는 것은
// <html>의 scroll-padding-top(108 · 114)이 맡는다. 동작 줄이기면 바로 간다. 주소의 해시는 기록에 더한다(뒤로 가면 누르기 전 위치)
// 가로(기본)는 지금 섹션을 표시하지 않는다(대런 · 데모에 없음). 세로(vertical)는 옆 열 목차 — 한 줄에 하나, 지금 읽는 섹션의 링크에
// aria-current="location"(바탕 · 글 · 왼쪽 밴드는 81 사이드 내비게이션의 지금 위치와 같은 역할 — Carbon 문서 셸 왼쪽 목차 패턴 · 가이드 D4-1).
// 지금 섹션 = 제목 윗변이 scroll-padding-top 줄을 지난 마지막 섹션(아무것도 안 지났으면 첫째). 페이지 끝까지 내려 더 못 내려가면 —
// 주소의 해시 섹션이 화면 안에 있으면 그것(짧은 끝 섹션을 눌렀을 때), 아니면 마지막
// 원본: 웹 app/(site)/products/[id]/page.tsx:244-260 · 데모 데모.jsx:177
import { useEffect, useRef, useState, type MouseEvent } from "react"

import { domProps, type DomProps } from "../core/dom-props.ts"
import { TextLink } from "./TextLink.tsx"

export type AnchorNavItem = { id: string; label: string }

export type AnchorNavProps = DomProps & {
  items: readonly AnchorNavItem[]
  /** 이름(예: 「상품 정보 바로가기」) */
  label: string
  /** horizontal 가로 줄(기본) · vertical 옆 열 목차(한 줄에 하나 · 지금 섹션 표시) */
  orientation?: "horizontal" | "vertical"
}

const HEADING = /^H[1-6]$/

/** 섹션으로 가고 포커스를 옮긴다 — 하이드레이션 전에는 브라우저의 앵커 이동 그대로 */
function go(e: MouseEvent<HTMLAnchorElement>, id: string) {
  if (e.defaultPrevented || e.button !== 0) return false
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return false
  const target = document.getElementById(id)
  if (!target) return false
  e.preventDefault()
  if (!target.hasAttribute("tabindex") && HEADING.test(target.tagName))
    target.tabIndex = -1
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches
  const hash = `#${encodeURIComponent(id)}`
  if (location.hash !== hash) history.pushState(history.state, "", hash)
  target.scrollIntoView({
    behavior: reduce ? "instant" : "smooth",
    block: "start",
  })
  target.focus({ preventScroll: true })
  return true
}

/** 지금 섹션의 id — on일 때만 측정한다(스크롤 · 크기 · 해시가 바뀌면 다음 그림에서 한 번) */
function useCurrentId(key: string, on: boolean) {
  const [current, setCurrent] = useState<string | null>(null)
  const measure = useRef<() => void>(() => {})
  useEffect(() => {
    if (!on) return
    const ids = key.split("\n").filter(Boolean)
    let frame = 0
    const run = () => {
      frame = 0
      const els = ids
        .map((id) => document.getElementById(id))
        .filter((el): el is HTMLElement => el !== null)
      if (!els.length) return setCurrent(null)
      const root = document.documentElement
      const line =
        (parseFloat(getComputedStyle(root).scrollPaddingTop) || 0) + 1
      let pick = els[0].id
      for (const el of els)
        if (el.getBoundingClientRect().top <= line) pick = el.id
      if (scrollY + innerHeight >= root.scrollHeight - 1) {
        const hashed = els.find(
          (el) => `#${encodeURIComponent(el.id)}` === location.hash
        )
        const r = hashed?.getBoundingClientRect()
        pick =
          hashed && r && r.top >= 0 && r.bottom <= innerHeight
            ? hashed.id
            : els[els.length - 1].id
      }
      setCurrent(pick)
    }
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(run)
    }
    measure.current = queue
    run()
    addEventListener("scroll", queue, { passive: true })
    addEventListener("resize", queue)
    addEventListener("hashchange", queue)
    addEventListener("popstate", queue)
    return () => {
      cancelAnimationFrame(frame)
      measure.current = () => {}
      removeEventListener("scroll", queue)
      removeEventListener("resize", queue)
      removeEventListener("hashchange", queue)
      removeEventListener("popstate", queue)
    }
  }, [key, on])
  return [current, () => measure.current()] as const
}

export function AnchorNav({
  items,
  label,
  orientation = "horizontal",
  ...rest
}: AnchorNavProps) {
  const vertical = orientation === "vertical"
  const [current, remeasure] = useCurrentId(
    items.map((it) => it.id).join("\n"),
    vertical
  )
  if (!items.length) return null
  return (
    <nav
      {...domProps(rest, "anchor-nav")}
      data-orientation={orientation}
      aria-label={label}
      className="kui-anchor-nav"
    >
      <ul className="kui-anchor-list">
        {items.map((it) => (
          <li key={it.id}>
            <TextLink
              href={`#${encodeURIComponent(it.id)}`}
              isStandalone={!vertical}
              aria-current={
                vertical && current === it.id ? "location" : undefined
              }
              onClick={(e) => {
                // 이미 그 위치라 스크롤이 일지 않아도(페이지 끝의 짧은 섹션) 지금 섹션을 다시 측정한다
                if (go(e, it.id)) remeasure()
              }}
            >
              {it.label}
            </TextLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
