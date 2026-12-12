"use client"

// 버튼 그룹 — HeroUI ButtonGroup은 버튼을 붙이고 사이 선을 지워 쓰지 않는다(명세 10의 4)
import {
  Children,
  Fragment,
  isValidElement,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactElement,
  type ReactNode,
} from "react"

import { domProps, type DomProps } from "../core/dom-props.ts"
import { GroupItemProvider } from "./group.tsx"
import { observeSize } from "../core/observe-size.ts"

export type ButtonGroupProps = DomProps & {
  /** 적은 순서 = 읽는 순서 = 왼쪽부터. 취소 먼저, primary 버튼 끝 */
  children: ReactNode
  /** 폼 끝은 start, 다이얼로그 바닥과 헤더는 end */
  align?: "start" | "end"
  /** 부모 480 이하에서 같은 너비로 나눠 채움 */
  stackNarrow?: boolean
  /** 안의 취소가 잠기고 primary 버튼이 처리 중 */
  isPending?: boolean
}

type ItemProps = {
  type?: string
  href?: string
  children?: ReactNode
  "data-fold"?: string
}
type Item = [key: string, node: ReactNode]

/** 조각(Fragment) 안의 버튼도 하나씩 */
function flatten(children: ReactNode, prefix = ""): Item[] {
  return Children.toArray(children).flatMap((c, i): Item[] => {
    const key = `${prefix}${isValidElement(c) ? c.key : i}`
    return isValidElement(c) && c.type === Fragment
      ? flatten((c as ReactElement<ItemProps>).props.children, `${key}/`)
      : [[key, c]]
  })
}

/** 처리 중이 될 primary 버튼 — 끝의 제출 버튼, 없으면 끝 버튼(링크 말고) */
function mainIndex(items: readonly Item[]) {
  const props = items.map(([, c]) =>
    isValidElement(c) ? (c as ReactElement<ItemProps>).props : null
  )
  const submit = props.findLastIndex((p) => p?.type === "submit")
  return submit >= 0 ? submit : props.findLastIndex((p) => p && !p.href)
}

export function ButtonGroup({
  children,
  align = "end",
  stackNarrow = true,
  isPending = false,
  ...rest
}: ButtonGroupProps) {
  const ref = useRef<HTMLDivElement>(null)
  const [stacked, setStacked] = useState(false)
  const items = flatten(children)
  const main = mainIndex(items)
  // 부모 480 아래에서 숨는 칸(템플릿 액션 바가 넘친 보조를 「더보기」로 접을 때 — data-fold="wide" · 결정 161 G3-5)은 좁은 칸 수에 넣지 않는다
  const narrow = items.filter(
    ([, c]) =>
      !(
        isValidElement(c) &&
        (c as ReactElement<ItemProps>).props["data-fold"] === "wide"
      )
  ).length

  // 나눈 열에 한 줄로 안 들어가는 글이 있으면 한 열로 쌓는다
  const measure = useCallback(() => {
    const el = ref.current
    if (!el) return
    const style = getComputedStyle(el)
    // 숨은 칸(템플릿 액션 바의 접힌 쪽 — display: none)은 측정하지 않는다
    const buttons = [...el.querySelectorAll<HTMLElement>(".kui-button")].filter(
      (b) => b.getClientRects().length > 0
    )
    const n = buttons.length
    if (style.display !== "grid" || n < 2) {
      setStacked(false)
      return
    }
    const cell = (el.clientWidth - parseFloat(style.columnGap) * (n - 1)) / n
    el.dataset.measure = ""
    const widest = Math.max(
      ...buttons.map((b) => b.getBoundingClientRect().width)
    )
    delete el.dataset.measure
    setStacked(widest > cell + 0.5)
  }, [])
  useLayoutEffect(measure)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const stop = observeSize(el, measure)
    void document.fonts?.ready.then(measure)
    return stop
  }, [measure])

  return (
    <div
      {...domProps(rest, "button-group")}
      ref={ref}
      role={rest["aria-label"] ? "group" : undefined}
      className="kui-button-group"
      data-align={align}
      data-narrow={stackNarrow ? "fill" : undefined}
      data-count={narrow > 3 ? "many" : narrow}
      data-stacked={stacked ? "" : undefined}
    >
      {items.map(([key, c], i) => (
        <GroupItemProvider key={key} isPending={isPending} isMain={i === main}>
          {c}
        </GroupItemProvider>
      ))}
    </div>
  )
}
