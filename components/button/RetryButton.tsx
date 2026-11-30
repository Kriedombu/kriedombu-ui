"use client"

import { RotateCw } from "lucide-react"
import { useEffect, useRef, useState } from "react"

import { useCopy } from "../copy/copy-context.tsx"
import { domProps, type DomProps } from "../core/dom-props.ts"
import { Button } from "./Button.tsx"

export type RetryButtonProps = DomProps & {
  /** 약속을 돌려주면 끝날 때까지 처리 중 */
  onRetry: () => void | Promise<unknown>
  label?: string
  /** 오류 화면의 주 동작은 primary */
  variant?: "outline" | "primary"
  /** md 단추 높이(--kui-c-h) · sm 얇은 단추(--kui-c-h-sm — 1 Button의 sm · 촘촘 28) — 결과 창(66)은 sm(W2 D2 66) */
  size?: "md" | "sm"
}

/** 아이콘이 한 바퀴 도는 시간 */
const TURN_MS = 600
/** 끝을 모를 때 처리 중을 푸는 시간 */
const UNKNOWN_MS = 1200
/**
 * 연달아 다시 시도할 때의 쉬는 시간(W2 D2 71) — 쉰 뒤 30초 안에 다시 누르면 이어 센다. 두 번까지는 쉬지 않고,
 * 세 번째부터 2 · 4 · 8 · 16초, 그 뒤로는 30초에서 멈춘다(지수 물러남 + 상한 — AWS Well-Architected REL05-BP03 · 권고 기록)
 */
const FREE = 2
const REST_BASE_MS = 2000
const REST_MAX_MS = 30_000
const STREAK_MS = 30_000
const retryRest = (n: number) =>
  n <= FREE ? 0 : Math.min(REST_BASE_MS * 2 ** (n - FREE - 1), REST_MAX_MS)

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))

/** 실패는 부르는 쪽의 오류 자리가 알린다 — 여기서는 다시 누를 수 있게만 */
const quiet = (e: unknown) => {
  if (process.env.NODE_ENV !== "production") console.error(e)
}

export function RetryButton({
  onRetry,
  label,
  variant = "outline",
  size = "md",
  ...rest
}: RetryButtonProps) {
  const copy = useCopy()
  const [phase, setPhase] = useState<"idle" | "turn" | "busy" | "rest">("idle")
  /** 쉬는 동안 남은 초 */
  const [left, setLeft] = useState(0)
  const running = useRef(false)
  /** 이어 누른 수 · 마지막으로 다시 누를 수 있게 된 때 */
  const streak = useRef({ n: 0, at: 0 })

  /** 쉼이 끝나는 때 */
  const restEnd = useRef(0)
  useEffect(() => {
    if (phase !== "rest") return
    const tick = setInterval(() => {
      const s = Math.ceil((restEnd.current - Date.now()) / 1000)
      if (s > 0) return setLeft(s)
      streak.current.at = Date.now()
      running.current = false
      setPhase("idle")
    }, 250)
    return () => clearInterval(tick)
  }, [phase])

  const press = async () => {
    if (running.current) return
    running.current = true
    const s = streak.current
    if (Date.now() - s.at > STREAK_MS) s.n = 0
    s.n++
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
    const restMs = retryRest(s.n)
    s.at = Date.now()
    if (restMs) {
      // 쉬는 동안도 누름은 나가지 않는다 — 끝나면 위 효과가 idle로
      running.current = true
      restEnd.current = Date.now() + restMs
      setLeft(Math.ceil(restMs / 1000))
      setPhase("rest")
    } else setPhase("idle")
  }

  const name = label ?? copy.retry.label
  const resting = phase === "rest"
  return (
    <Button
      {...domProps(rest)}
      data-slot="retry-button"
      data-turning={phase === "turn" ? "" : undefined}
      data-resting={resting ? "" : undefined}
      aria-disabled={resting || undefined}
      aria-label={resting ? copy.retry.waitName(name, left) : undefined}
      variant={variant}
      size={size}
      isPending={phase === "turn" || phase === "busy"}
      // 쉬는 동안의 글로 폭이 바뀌지 않게 — 가장 긴 쉼(30초)의 글을 미리 둔다
      labels={[name, copy.retry.wait(Math.ceil(REST_MAX_MS / 1000))]}
      startIcon={<RotateCw size={16} className="kui-retry-icon" />}
      onPress={press}
    >
      {resting ? copy.retry.wait(left) : name}
    </Button>
  )
}
