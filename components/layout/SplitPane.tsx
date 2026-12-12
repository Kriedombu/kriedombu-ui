"use client"

// 94 SplitPane — 끄는 두 영역(명세 40의 94 · 05 40-14 · 40-28-30 · 60·70-30 · 화면 템플릿 1B · 2A)
// 처음 반반 · 최소 영역 320 · 키 한 번에 5%(Home/End 끝) · Enter는 반반 ↔ 앞 너비 · 끌기를 대신하는 버튼 셋.
// 너비는 앱이 기억한다(defaultRatio · onRatioChange). 부모 768 아래는 위아래로 이어지기만 한다(2A) — 아래에 고정하는 영역 이동 버튼 그룹은
// 두지 않는다(W2 판정 3-1 · 2026-11-30 — 모바일은 OS가 아래에 기능을 두고, 이 화면에 필요 없음). 넓고 좁은 형태는 같은 DOM이라 넘나들어도 적던 글과 포커스가 남는다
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

import { IconButton } from "../button/IconButton.tsx"
import { useCopy } from "../copy/copy-context.tsx"
import { domProps, type DomProps } from "../core/dom-props.ts"
import { observeSize } from "../core/observe-size.ts"

export type SplitPaneSection = { id: string; label: string }

export type SplitPaneProps = DomProps & {
  /** 왼쪽 패널의 비율(0-1) — 조절할 때 */
  ratio?: number
  /** 처음 비율(기본 반반) — 앱이 기억한 값 */
  defaultRatio?: number
  /** 끌기를 놓을 때 · 키 · 버튼으로 바뀔 때 */
  onRatioChange?: (ratio: number) => void
  /** 영역의 최소 너비(px) */
  minSize?: number
  /** 막대의 이름 */
  label?: string
  /** 두 영역의 이름(앞 둘) — 영역이 따로 스크롤할 때(넘칠 때) 영역 이름. 아래 고정 이동 버튼은 없다(W2 판정 3-1) */
  sections?: readonly SplitPaneSection[]
  /** 두 영역 */
  children: ReactNode
}

const BAR = 8
const STEP = 0.05

/** 영역 하나 — 따로 스크롤하는 동안만 키로 닿는다(넘칠 때 Tab · 이름은 sections의 글) */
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
    return observeSize([el, ...el.children], measure)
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
  const startId = useId()
  const endId = useId()
  const [a, b] = Children.toArray(children)

  useEffect(() => {
    const el = root.current
    if (!el) return
    return observeSize(el, () => setWidth(el.clientWidth))
  }, [])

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
      // 반반 ↔ 앞 너비(05 40-30 — 접기는 최소 320과 부딪쳐 쓰지 않는다)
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
  const name = label ?? copy.splitPane.label

  return (
    <div
      {...domProps(rest, "split-pane")}
      ref={root}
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
          aria-label={name}
          // APG Window Splitter — 막대가 크기를 정하는 앞 영역(primary pane) 하나
          aria-controls={startId}
          aria-valuenow={pct(ratio)}
          aria-valuetext={copy.splitPane.value(
            sections?.[0]?.label ?? copy.splitPane.startPane,
            pct(ratio)
          )}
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
          aria-label={copy.splitPane.tools(name)}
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
    </div>
  )
}
