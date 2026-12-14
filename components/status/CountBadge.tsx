"use client"

// 70 수 배지 — 그림은 aria-hidden, 개수는 감싼 것의 이름에(「장바구니 4개」). 바뀌어도 읽지 않는다(담기는 토스트가 읽음)
import { cloneElement, useId, type ReactElement } from "react"

import { useCopy } from "../copy/copy-context.tsx"
import { domProps, type DomProps } from "../core/dom-props.ts"

export type CountBadgeProps = DomProps & {
  /** 개수 — 음수는 0 · 소수는 내림, 0이면 배지가 없다. 화면은 max를 넘으면 「{max}+」, 읽는 글은 그대로의 수 */
  count: number
  /** 넘으면 「{max}+」 */
  max?: number
  placement?: "inline" | "overlap"
}
export type CountBadgeAnchorProps = DomProps &
  Pick<CountBadgeProps, "count" | "max"> & {
    /** 아이콘 버튼 · 링크 하나 */
    children: ReactElement<{ id?: string; "aria-labelledby"?: string }>
    /** 이름 뒤에 읽는 글 */
    label?: (count: number) => string
  }

/** 음수는 0, 소수는 내림(05 50-23) */
const whole = (n: number) => Math.max(0, Math.floor(n) || 0)

function Badge({
  count,
  max = 99,
  placement = "inline",
  ...rest
}: CountBadgeProps) {
  const copy = useCopy()
  const n = whole(count)
  if (!n) return null
  return (
    <>
      <span
        {...domProps(rest, "count-badge")}
        data-placement={placement}
        aria-hidden="true"
        className="kui-count"
      >
        {n > max ? copy.countBadge.max(max) : n}
      </span>
      {/* 행 안 배지는 개수를 말로 — 늘 aria-hidden이라 개수가 낭독에서 사라졌다.
          겹친 배지(overlap)는 감싼 것의 이름이 개수를 담는다 */}
      {placement === "inline" && (
        <span className="kui-sr-only">{copy.countBadge.label(n)}</span>
      )}
    </>
  )
}

/** 아이콘 버튼 · 링크에 겹친다 — 이름 뒤에 개수를 잇는다(제 이름 + 숨은 글) */
export function CountBadgeAnchor({
  count,
  max,
  label,
  children,
  ...rest
}: CountBadgeAnchorProps) {
  const copy = useCopy()
  const ownId = useId()
  const labelId = useId()
  const n = whole(count)
  const id = children.props.id ?? ownId
  return (
    <span
      {...domProps(rest, "count-badge-anchor")}
      className="kui-count-anchor"
    >
      {cloneElement(children, {
        id,
        "aria-labelledby": n ? `${id} ${labelId}` : undefined,
      })}
      {n > 0 && (
        <span id={labelId} hidden>
          {(label ?? copy.countBadge.label)(n)}
        </span>
      )}
      <Badge count={n} max={max} placement="overlap" />
    </span>
  )
}

export const CountBadge = Object.assign(Badge, { Anchor: CountBadgeAnchor })
