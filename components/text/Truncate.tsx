"use client"

// 85 자르기 · 줄바꿈(명세 60의 85 · 05 30-1 · 60-5) — 잘렸을 때만 툴팁(63). 포커스를 받는 요소 안이 아니면 Tab으로도 닿는다.
// title 속성은 쓰지 않는다(키보드로 볼 수 없고 화면 읽기가 두 번 읽는다). 자른 글 전체가 이름으로 읽힌다(보이는 것만 잘림)
// 원본: 어드민 kit/data-table.tsx:331-344 · 웹 app/globals.css:158-163 · product-card.tsx:170 · 데모 데모.jsx:184
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react"

import { domProps, type DomProps } from "../core/dom-props.ts"
import { Tooltip } from "../overlay/Tooltip.tsx"
import { observeSize } from "../core/observe-size.ts"

export type TruncateProps = DomProps & {
  children: string
  /** 2 이상이면 그 줄 수에서 자른다 */
  lines?: number
  /** 표 셀의 최대 너비(대런은 셀마다 8-18rem) */
  maxWidth?: string
  /** 툴팁 글 — 기본은 children, null이면 툴팁을 달지 않는다(포커스 위치도 없음) */
  title?: string | null
  /** 링크 · 버튼 안에 있으면 false — 감싼 것이 포커스를 받는다 */
  isFocusable?: boolean
}

export function Truncate({
  children,
  lines = 1,
  maxWidth,
  title,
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
    const stop = observeSize(el, measure)
    // 글꼴이 늦게 와도 다시 측정한다
    void document.fonts?.ready.then(measure)
    return stop
  }, [children, lines])
  const tip = title === null ? null : (title ?? children)
  const hasTip = cut && tip !== null
  return (
    <Tooltip
      content={tip}
      describes={false}
      isDisabled={!hasTip}
      opensOnTouch={isFocusable}
    >
      <span
        {...domProps(rest, "truncate")}
        ref={ref}
        data-cut={cut ? "" : undefined}
        className="kui-truncate"
        // 받은 최대 너비는 변수로 — CSS가 셀 안에 묶는다(표 셀 밖은 min(최대, 100%) · 결함 F17). 인라인 max-width는 CSS의 100%를 오버라이드했다
        style={
          {
            "--kui-truncate-max": maxWidth,
            WebkitLineClamp: lines > 1 ? lines : undefined,
          } as CSSProperties
        }
        data-lines={lines > 1 ? "many" : "one"}
        tabIndex={hasTip && isFocusable ? 0 : undefined}
      >
        {children}
      </span>
    </Tooltip>
  )
}

/** 넘치는 낱말을 칸 안에서 끊는다(overflow-wrap: anywhere · word-break: keep-all) */
export function Wrap({
  children,
  ...rest
}: DomProps & { children: ReactNode }) {
  return (
    <span {...domProps(rest, "wrap")} className="kui-wrap">
      {children}
    </span>
  )
}
