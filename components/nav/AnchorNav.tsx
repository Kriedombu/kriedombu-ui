"use client"

// 78 페이지 안 바로가기(명세 60의 78) — 긴 화면에서 구역으로 내려간다. 링크는 75 글 링크, 지금 구역을 표시하지 않는다(대런 · 견본에 없음)
// 누르면 그 구역으로 가고 초점도 옮긴다 — 구역이 제목 요소이고 tabIndex가 없으면 부품이 -1을 준다. 붙은 머리글 밑으로 숨지 않는 것은
// <html>의 scroll-padding-top(108 · 114)이 맡는다. 움직임 줄이기면 바로 간다. 주소의 해시는 기록에 더한다(뒤로 가면 누르기 전 자리)
// 원본: 웹 app/(site)/products/[id]/page.tsx:244-260 · 견본 견본.jsx:177
import type { MouseEvent } from "react"

import { domProps, type DomProps } from "../core/dom-props.ts"
import { TextLink } from "./TextLink.tsx"

export type AnchorNavItem = { id: string; label: string }

export type AnchorNavProps = DomProps & {
  items: readonly AnchorNavItem[]
  /** 이름(예: 「상품 정보 바로가기」) */
  label: string
}

const HEADING = /^H[1-6]$/

/** 구역으로 가고 초점을 옮긴다 — 붙기 전에는 브라우저의 앵커 이동 그대로 */
function go(e: MouseEvent<HTMLAnchorElement>, id: string) {
  if (e.defaultPrevented || e.button !== 0) return
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
  const target = document.getElementById(id)
  if (!target) return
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
}

export function AnchorNav({ items, label, ...rest }: AnchorNavProps) {
  if (!items.length) return null
  return (
    <nav
      {...domProps(rest)}
      data-slot="anchor-nav"
      aria-label={label}
      className="kui-anchor-nav"
    >
      <ul className="kui-anchor-list">
        {items.map((it) => (
          <li key={it.id}>
            <TextLink
              href={`#${encodeURIComponent(it.id)}`}
              isStandalone
              onClick={(e) => go(e, it.id)}
            >
              {it.label}
            </TextLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
