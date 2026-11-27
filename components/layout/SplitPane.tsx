"use client"

// 94 SplitPane — 끄는 두 칸(명세 40의 94 · 05 40-14 · 40-28-30 · 60·70-30 · 화면 틀 1B · 2A)
// 처음 반반 · 최소 칸 320 · 글쇠 한 번에 5%(Home/End 끝) · Enter는 반반 ↔ 앞 폭 · 끌기를 대신하는 단추 셋.
// 폭은 앱이 기억한다(defaultRatio · onRatioChange). 부모 768 아래는 위아래로 이어지고 구역으로 가는 단추 줄이 아래에 붙는다(2A).
// 넓고 좁은 꼴은 같은 DOM이라 넘나들어도 적던 글과 초점이 남는다
import { ChevronsLeft, ChevronsRight, Columns2 } from "lucide-react"
import {
  Children,
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react"

import { ButtonLink } from "../button/ButtonLink.tsx"
import { IconButton } from "../button/IconButton.tsx"
import { useCopy } from "../copy/copy-context.tsx"
import { domProps, type DomProps } from "../core/dom-props.ts"
import { usePageVar } from "./page-vars.ts"

export type SplitPaneSection = { id: string; label: string }

export type SplitPaneProps = DomProps & {
  /** 왼쪽 칸의 몫(0-1) — 조절할 때 */
  ratio?: number
  /** 처음 몫(기본 반반) — 앱이 기억한 값 */
  defaultRatio?: number
  /** 끌기를 놓을 때 · 글쇠 · 단추로 바뀔 때 */
  onRatioChange?: (ratio: number) => void
  /** 칸의 최소 폭(px) */
  minSize?: number
  /** 막대의 이름 */
  label?: string
  /** 부모 768 아래의 구역 이동 단추 */
  sections?: readonly SplitPaneSection[]
  /** 두 칸 */
  children: ReactNode
}

const BAR = 8
const STEP = 0.05
/** 좁은 꼴 — 부모 폭 767 이하 */
const NARROW = 768

/** 칸 하나 — 따로 스크롤하는 동안만 글쇠로 닿는다(넘칠 때 Tab · 이름은 구역 이동 단추의 글) */
function Cell({
  id,
  pane,
  label,
  children,
}: {
  id: string
  pane: "start" | "end"
  label?: string
  children: ReactNode
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [over, setOver] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const measure = () =>
      setOver(
        getComputedStyle(el).overflowY !== "visible" &&
          (el.scrollHeight > el.clientHeight + 1 ||
            el.scrollWidth > el.clientWidth + 1)
      )
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    for (const c of el.children) ro.observe(c)
    return () => ro.disconnect()
  }, [])
  return (
    <div
      ref={ref}
      id={id}
      className="kui-split-pane-cell"
      data-pane={pane}
      tabIndex={over ? 0 : undefined}
      role={over && label ? "region" : undefined}
      aria-label={over && label ? label : undefined}
    >
      {children}
    </div>
  )
}

export function SplitPane({
  ratio: own,
  defaultRatio = 0.5,
  onRatioChange,
  minSize = 320,
  label,
  sections,
  children,
  ...rest
}: SplitPaneProps) {
  const copy = useCopy()
  const [inner, setInner] = useState(defaultRatio)
  const [width, setWidth] = useState(0)
  const [dragging, setDragging] = useState(false)
  const prev = useRef<number | null>(null)
  const root = useRef<HTMLDivElement>(null)
  const jump = useRef<HTMLElement>(null)
  const startId = useId()
  const endId = useId()
  const [a, b] = Children.toArray(children)

  useEffect(() => {
    const el = root.current
    if (!el) return
    const ro = new ResizeObserver(() => setWidth(el.clientWidth))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const narrow = width > 0 && width < NARROW
  usePageVar("--kui-float-h", jump, narrow && Boolean(sections?.length))

  const avail = Math.max(width - BAR, 1)
  const min = width ? Math.min(0.5, minSize / avail) : 0
  const max = width ? Math.max(0.5, 1 - minSize / avail) : 1
  const clamp = (r: number) => Math.min(max, Math.max(min, r))
  const ratio = clamp(own ?? inner)

  const set = (r: number) => {
    const next = clamp(r)
    if (own === undefined) setInner(next)
    onRatioChange?.(next)
  }
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    let next: number | null = null
    if (e.key === "ArrowLeft") next = ratio - STEP
    else if (e.key === "ArrowRight") next = ratio + STEP
    else if (e.key === "Home") next = min
    else if (e.key === "End") next = max
    else if (e.key === "Enter") {
      // 반반 ↔ 앞 폭(05 40-30 — 접기는 최소 320과 부딪쳐 쓰지 않는다)
      if (Math.abs(ratio - 0.5) < 0.001) next = prev.current ?? 0.5
      else {
        prev.current = ratio
        next = 0.5
      }
    }
    if (next === null) return
    e.preventDefault()
    set(next)
  }
  const fromPointer = (x: number) => {
    const r = root.current?.getBoundingClientRect()
    if (!r) return ratio
    return clamp((x - r.left - BAR / 2) / avail)
  }
  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return
    e.preventDefault()
    e.currentTarget.setPointerCapture(e.pointerId)
    e.currentTarget.focus({ preventScroll: true })
    setDragging(true)
  }
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!dragging) return
    const next = fromPointer(e.clientX)
    if (own === undefined) setInner(next)
  }
  const onPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    if (!dragging) return
    setDragging(false)
    e.currentTarget.releasePointerCapture(e.pointerId)
    set(fromPointer(e.clientX))
  }
  const pct = (v: number) => Math.round(v * 100)

  return (
    <div
      {...domProps(rest)}
      ref={root}
      data-slot="split-pane"
      data-dragging={dragging ? "" : undefined}
      className="kui-split-pane"
      style={{ ["--_r" as string]: String(ratio) }}
    >
      <div className="kui-split-pane-grid">
        <Cell id={startId} pane="start" label={sections?.[0]?.label}>
          {a}
        </Cell>
        <div
          className="kui-split-pane-bar"
          role="separator"
          aria-orientation="vertical"
          aria-label={label ?? copy.splitPane.label}
          aria-controls={`${startId} ${endId}`}
          aria-valuenow={pct(ratio)}
          aria-valuemin={pct(min)}
          aria-valuemax={pct(max)}
          tabIndex={0}
          onKeyDown={onKeyDown}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={() => setDragging(false)}
        >
          <span className="kui-split-pane-grip" aria-hidden="true" />
        </div>
        <div
          className="kui-split-pane-tools"
          role="group"
          aria-label={label ?? copy.splitPane.label}
        >
          <IconButton
            size="xs"
            label={copy.splitPane.start}
            icon={<ChevronsRight />}
            onPress={() => set(max)}
          />
          <IconButton
            size="xs"
            label={copy.splitPane.even}
            icon={<Columns2 />}
            onPress={() => set(0.5)}
          />
          <IconButton
            size="xs"
            label={copy.splitPane.end}
            icon={<ChevronsLeft />}
            onPress={() => set(min)}
          />
        </div>
        <Cell id={endId} pane="end" label={sections?.[1]?.label}>
          {b}
        </Cell>
      </div>
      {sections && sections.length > 0 && (
        // 2A — nav 안의 앵커 링크(70 2A). 자바스크립트가 없으면 #구역으로 옮기고, 있으면 기록을 더하지 않고 그 제목으로 스크롤 + 초점
        <nav
          ref={jump}
          className="kui-split-pane-jump"
          aria-label={copy.splitPane.sections}
          style={{ ["--_n" as string]: String(sections.length) }}
          onClick={(e) => {
            if (e.defaultPrevented || e.button !== 0) return
            if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
            const a = (e.target as Element).closest<HTMLAnchorElement>(
              'a[href^="#"]'
            )
            const el = a && document.getElementById(a.hash.slice(1))
            if (!el) return
            e.preventDefault()
            el.scrollIntoView({ block: "start" })
            if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1")
            el.focus({ preventScroll: true })
          }}
        >
          {sections.map((s) => (
            <ButtonLink key={s.id} variant="outline" href={`#${s.id}`}>
              {s.label}
            </ButtonLink>
          ))}
        </nav>
      )}
    </div>
  )
}
