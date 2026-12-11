"use client"

// 74 됨 · 안 됨 — 빈칸으로 안 됨을 전하지 않는다
import { useCopy } from "../copy/copy-context.tsx"
import { domProps, type DomProps } from "../core/dom-props.ts"
import { SrGap } from "../core/sr-gap.tsx"
import { StatusIcon } from "./StatusIcon.tsx"

export type MarkProps = DomProps & { isOn: boolean; children?: string }

export function Mark({ isOn, children, ...rest }: MarkProps) {
  const copy = useCopy().mark
  return (
    <span
      {...domProps(rest, "mark")}
      data-on={isOn ? "" : undefined}
      className="kui-mark"
    >
      <StatusIcon kind={isOn ? "success" : "danger"} size={16} />
      <SrGap />
      <span>{children ?? (isOn ? copy.yes : copy.no)}</span>
      <SrGap />
    </span>
  )
}
