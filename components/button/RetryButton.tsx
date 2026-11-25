"use client"

import { RotateCw } from "lucide-react"
import { useRef, useState } from "react"

import { useCopy } from "../copy/copy-context.tsx"
import { domProps, type DomProps } from "../core/dom-props.ts"
import { Button } from "./Button.tsx"

export type RetryButtonProps = DomProps & {
  /** 약속을 돌려주면 끝날 때까지 처리 중 */
  onRetry: () => void | Promise<unknown>
  label?: string
  /** 오류 화면의 주 동작은 primary */
  variant?: "outline" | "primary"
}

/** 아이콘이 한 바퀴 도는 시간 */
const TURN_MS = 600
/** 끝을 모를 때 처리 중을 푸는 시간 */
const UNKNOWN_MS = 1200

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))

/** 실패는 부르는 쪽의 오류 자리가 알린다 — 여기서는 다시 누를 수 있게만 */
const quiet = (e: unknown) => {
  if (process.env.NODE_ENV !== "production") console.error(e)
}

export function RetryButton({
  onRetry,
  label,
  variant = "outline",
  ...rest
}: RetryButtonProps) {
  const copy = useCopy()
  const [phase, setPhase] = useState<"idle" | "turn" | "busy">("idle")
  const running = useRef(false)

  const press = async () => {
    if (running.current) return
    running.current = true
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    setPhase(still ? "busy" : "turn")
    let work: Promise<unknown>
    try {
      const out = onRetry()
      work = out ? Promise.resolve(out).catch(quiet) : wait(UNKNOWN_MS)
    } catch (e) {
      quiet(e)
      work = Promise.resolve()
    }
    // 먼저 끝나도 한 바퀴는 다 돈다 · 그 뒤에도 도는 중이면 도는 표시(05 10-9)
    if (!still) {
      await wait(TURN_MS)
      setPhase("busy")
    }
    await work
    running.current = false
    setPhase("idle")
  }

  return (
    <Button
      {...domProps(rest)}
      data-slot="retry-button"
      data-turning={phase === "turn" ? "" : undefined}
      variant={variant}
      isPending={phase !== "idle"}
      startIcon={<RotateCw size={16} className="kui-retry-icon" />}
      onPress={press}
    >
      {label ?? copy.retry.label}
    </Button>
  )
}
