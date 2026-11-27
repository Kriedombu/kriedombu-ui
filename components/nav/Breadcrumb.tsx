"use client"

// 76 현재 위치(명세 60의 76 · 05 60·70-8) — nav + HeroUI Breadcrumbs(ol의 영어 이름 「Breadcrumbs」를 nav와 같은 글로 덮는다)
// page는 본문 위(웹, 줄바꿈), bar는 어드민 상단바(줄바꿈 없음 · 마지막 칸만 줄어 말줄임 · 28자 + 「…」)
// 링크는 react-aria 링크라 AriaRouter(100) 안에서 앱의 이동. SetCrumb은 그 화면이 보이는 동안 마지막 칸 글을 바꾼다
// 원본: 웹 kit/page-crumbs.tsx:17-47 · 어드민 shell/topbar.tsx:18 · 56-84 · shell/crumb.tsx:9-35 · 견본 견본.jsx:175 · 되살림-B.jsx:124-132 · 252
import { Breadcrumbs } from "@heroui/react"
import { ChevronRight } from "lucide-react"
import { useEffect, useSyncExternalStore } from "react"

import { useCopy } from "../copy/copy-context.tsx"
import { domProps, type DomProps } from "../core/dom-props.ts"

export type Crumb = { label: string; href?: string }

export type BreadcrumbProps = DomProps & {
  /** 처음부터 지금 화면까지 — 마지막은 href 없이 */
  items: readonly Crumb[]
  placement?: "page" | "bar"
  /** 마지막 칸의 글자 수(그림 글자) — bar 기본 28 */
  lastMax?: number
  /** 이름 — 기본 breadcrumb(「현재 위치」) */
  label?: string
}

// 마지막 칸의 글 — 상단바(레이아웃)는 화면의 자료를 모르므로 작은 바깥 저장소로 잇는다. 패키지 사본이 둘이면 깨진다(피어 하나 —
// 설치 검사 check:copies가 kriedombu-ui 두 벌을 잡는다)
let last: string | undefined
const subs = new Set<() => void>()
const put = (v: string | undefined) => {
  last = v
  subs.forEach((f) => f())
}
const subscribe = (f: () => void) => {
  subs.add(f)
  return () => {
    subs.delete(f)
  }
}

/** SetCrumb이 정한 마지막 칸의 글(없으면 undefined) — 서버 첫 그림은 늘 undefined */
export function useCrumbLast() {
  return useSyncExternalStore(
    subscribe,
    () => last,
    () => undefined
  )
}

/** 화면 안에 두면 그 화면이 보이는 동안 현재 위치의 마지막 칸이 이 글이 된다 — 전체 이름은 화면 제목(h1)에 */
export function SetCrumb({ label }: { label: string }) {
  useEffect(() => {
    put(label)
    return () => put(undefined)
  }, [label])
  return null
}

/** 그림 글자 n개까지 + 「…」 */
export function clipText(text: string, max: number) {
  const seg = [
    ...new Intl.Segmenter("ko", { granularity: "grapheme" }).segment(text),
  ]
  return seg.length > max
    ? seg
        .slice(0, max)
        .map((s) => s.segment)
        .join("") + "…"
    : text
}

export function Breadcrumb({
  items,
  placement = "page",
  lastMax,
  label,
  ...rest
}: BreadcrumbProps) {
  const copy = useCopy()
  const name = label ?? copy.breadcrumb
  const override = useCrumbLast()
  const max = lastMax ?? (placement === "bar" ? 28 : undefined)
  const list = items.map((c, i) => {
    if (i !== items.length - 1) return c
    const text = override ?? c.label
    return { ...c, label: max ? clipText(text, max) : text }
  })
  return (
    <nav
      {...domProps(rest)}
      data-slot="breadcrumb"
      data-placement={placement}
      aria-label={name}
      className="kui-breadcrumb"
    >
      <Breadcrumbs
        aria-label={name}
        className="kui-crumbs"
        separator={
          <ChevronRight size={placement === "bar" ? 12 : 14} aria-hidden />
        }
      >
        {list.map((c, i) => (
          <Breadcrumbs.Item
            key={`${i}-${c.label}`}
            href={i === list.length - 1 ? undefined : c.href}
          >
            <span className="kui-crumb-text">{c.label}</span>
          </Breadcrumbs.Item>
        ))}
      </Breadcrumbs>
    </nav>
  )
}
