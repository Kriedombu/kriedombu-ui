"use client"

import { Check, Copy, X } from "lucide-react"
import { useEffect, useRef, useState } from "react"

import { useCopy } from "../copy/copy-context.tsx"
import { domProps, type DomProps } from "../core/dom-props.ts"
import { Button, type ButtonSize } from "./Button.tsx"
import { IconLabel } from "./IconLabel.tsx"

export type CopyButtonProps = DomProps & {
  /** 복사할 글 — 함수면 누를 때 부른다 */
  value: string | (() => string)
  /** 보이는 글 */
  label?: string
  copiedLabel?: string
  failedLabel?: string
  /** 무엇을 복사하는지(보이는 글을 포함) */
  accessibleLabel?: string
  onCopied?: () => void
  /** 실패한 글을 보여 주는 안내는 앱이 여기서 */
  onFailed?: () => void
  /** 됨에서 평소로(ms) */
  resetMs?: number
  /** md 단추 높이 · sm 작은 높이(121 코드 블록의 머리 줄) */
  size?: Extract<ButtonSize, "md" | "sm">
}

/** 클립보드가 막힌 브라우저 · 안전하지 않은 주소 — 화면 밖 글 칸으로 한 번 더 */
function copyByArea(text: string) {
  const had = document.activeElement as HTMLElement | null
  // 창 안이면 창 안에 — 밖에 두면 창이 초점을 되찾아 복사할 글이 풀린다
  const host =
    had?.closest('[role="dialog"], [role="alertdialog"]') ?? document.body
  const area = document.createElement("textarea")
  area.value = text
  area.readOnly = true
  area.tabIndex = -1
  area.setAttribute("aria-hidden", "true")
  area.style.cssText =
    "position:fixed;inset:0 auto auto 0;width:1px;height:1px;padding:0;border:0;opacity:0;font-size:16px"
  host.append(area)
  area.focus({ preventScroll: true })
  area.select()
  area.setSelectionRange(0, text.length)
  try {
    return document.execCommand("copy")
  } catch {
    return false
  } finally {
    area.remove()
    had?.focus({ preventScroll: true })
  }
}

async function copyText(text: string) {
  if (!text) return false
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    return copyByArea(text)
  }
}

type Result = "idle" | "done" | "failed"
const ICON = {
  idle: <Copy size={16} />,
  done: <Check size={16} />,
  failed: <X size={16} />,
}

export function CopyButton({
  value,
  label,
  copiedLabel,
  failedLabel,
  accessibleLabel,
  onCopied,
  onFailed,
  resetMs = 1500,
  size = "md",
  ...rest
}: CopyButtonProps) {
  const copy = useCopy()
  const [result, setResult] = useState<Result>("idle")
  /** 누를 때마다 새 읽을 글 */
  const [turn, setTurn] = useState(0)
  const press = useRef(0)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])

  const text = {
    idle: label ?? copy.copy.label,
    done: copiedLabel ?? copy.copy.done,
    failed: failedLabel ?? copy.copy.failed,
  }
  const shown = (r: Result) => <IconLabel icon={ICON[r]}>{text[r]}</IconLabel>
  const go = async () => {
    const me = ++press.current
    let ok = false
    try {
      ok = await copyText(typeof value === "function" ? value() : value)
    } catch {
      ok = false
    }
    if (ok) onCopied?.()
    else onFailed?.()
    // 뒤에 다시 눌렀으면 결과는 마지막 누름이 보인다
    if (press.current !== me) return
    clearTimeout(timer.current)
    setTurn(me)
    setResult(ok ? "done" : "failed")
    if (ok) timer.current = setTimeout(() => setResult("idle"), resetMs)
  }

  return (
    <>
      <Button
        {...domProps(rest)}
        data-slot="copy-button"
        data-result={result}
        variant="outline"
        size={size}
        // 이름은 늘 보이는 글을 담는다(WCAG 2.5.3)
        aria-label={
          accessibleLabel &&
          (result === "idle"
            ? accessibleLabel
            : copy.copyButton.resultName(accessibleLabel, text[result]))
        }
        labels={[shown("idle"), shown("done"), shown("failed")]}
        onPress={go}
      >
        {shown(result)}
      </Button>
      <span role="status" className="kui-sr-only">
        {result !== "idle" && <span key={turn}>{text[result]}</span>}
      </span>
    </>
  )
}
