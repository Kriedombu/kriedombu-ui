"use client"

import { Printer } from "lucide-react"

import { useCopy } from "../copy/copy-context.tsx"
import { domProps, type DomProps } from "../core/dom-props.ts"
import { Button } from "./Button.tsx"

export type PrintButtonProps = DomProps & {
  label?: string
  /** 기본은 브라우저 인쇄 창 */
  onPress?: () => void
}

/** 브라우저 인쇄 — 인쇄에서 빠지는 것은 styles/button.css의 인쇄 규칙 */
export function PrintButton({ label, onPress, ...rest }: PrintButtonProps) {
  const copy = useCopy()
  return (
    <Button
      {...domProps(rest)}
      data-slot="print-button"
      variant="outline"
      startIcon={<Printer size={16} />}
      onPress={() => (onPress ? onPress() : window.print())}
    >
      {label ?? copy.print.label}
    </Button>
  )
}
