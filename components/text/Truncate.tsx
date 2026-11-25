"use client"

// 자르기(명세 85 · 05 30-1) — 잘렸을 때만 풍선. 초점을 받는 요소 안이 아니면 Tab으로도 닿는다. title은 쓰지 않는다
import { useEffect, useRef, useState } from "react"

import { domProps, type DomProps } from "../core/dom-props.ts"
import { Tooltip } from "../overlay/Tooltip.tsx"

export type TruncateProps = DomProps & {
  children: string
  lines?: number
  /** 표 칸의 최대 폭 */
  maxWidth?: string
  /** 링크 · 단추 안에 있으면 false — 감싼 것이 초점을 받는다 */
  isFocusable?: boolean
}

export function Truncate({
  children,
  lines = 1,
  maxWidth,
  isFocusable = true,
  ...rest
}: TruncateProps) {
  const ref = useRef<HTMLSpanElement>(null)
  const [cut, setCut] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const measure = () =>
      setCut(
        el.scrollWidth > el.clientWidth + 1 ||
          el.scrollHeight > el.clientHeight + 1
      )
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    // 글꼴이 늦게 와도 다시 잰다
    void document.fonts?.ready.then(measure)
    return () => ro.disconnect()
  }, [children, lines])
  return (
    <Tooltip
      content={children}
      describes={false}
      isDisabled={!cut}
      opensOnTouch={isFocusable}
    >
      <span
        {...domProps(rest)}
        ref={ref}
        data-slot="truncate"
        data-cut={cut ? "" : undefined}
        className="kui-truncate"
        style={{ maxWidth, WebkitLineClamp: lines > 1 ? lines : undefined }}
        data-lines={lines > 1 ? "many" : "one"}
        tabIndex={cut && isFocusable ? 0 : undefined}
      >
        {children}
      </span>
    </Tooltip>
  )
}

/** 넘치는 낱말을 칸 안에서 끊는다 */
export function Wrap({
  children,
  ...rest
}: DomProps & { children: React.ReactNode }) {
  return (
    <span {...domProps(rest)} data-slot="wrap" className="kui-wrap">
      {children}
    </span>
  )
}
