"use client"

import { Spinner } from "@heroui/react"

import { domProps, type DomProps } from "../core/dom-props.ts"

export type BusyMarkProps = DomProps & {
  /** 단추 밖에서 쓸 때 보이는 글 — 있으면 role="status" */
  label?: string
  /** 꺼도 되는 때 */
  isVisible?: boolean
}

/** 단추 안의 도는 표시 — 아무것도 읽지 않는다(단추가 읽는다) */
export function BusyDot() {
  return (
    <span className="kui-busy-dot" data-busy-mark="" aria-hidden="true">
      <Spinner size="sm" color="current" role="presentation" aria-label="" />
    </span>
  )
}

export function BusyMark({ label, isVisible = true, ...rest }: BusyMarkProps) {
  return (
    <span
      {...domProps(rest)}
      data-slot="busy-mark"
      className="kui-busy-mark"
      {...(label && { role: "status" })}
    >
      {isVisible && (
        <>
          <BusyDot />
          {label && <span>{label}</span>}
        </>
      )}
    </span>
  )
}
