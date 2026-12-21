"use client"

// 다이얼로그(56-59)가 함께 쓰는 조각
import { CloseButton } from "@heroui/react"
import { X } from "lucide-react"
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react"
import { DialogTrigger } from "react-aria-components"
import { clearAnnouncer } from "react-aria/private/live-announcer/LiveAnnouncer"

import { Alert, AlertActions } from "../notice/Alert.tsx"
import { useOverlayMark } from "./use-overlay.ts"
import { observeSize } from "../core/observe-size.ts"

/** 거절 이유 — 본문 아래 65 danger. action은 「새로고침」 같은 버튼 */
export type DialogError = {
  title: ReactNode
  detail?: ReactNode
  action?: ReactNode
}

export function DialogAlert({ error }: { error: DialogError | null }) {
  if (!error) return null
  return (
    <Alert
      tone="danger"
      live="alert"
      title={error.title}
      description={error.detail}
    >
      {error.action && <AlertActions>{error.action}</AlertActions>}
    </Alert>
  )
}

/**
 * 다이얼로그가 떠 있는 동안 — <html data-kui-overlay>와 다이얼로그 요소.
 * 사라질 때 react-aria 라이브 리전을 비운다: 닫힌 다이얼로그의 버튼을 가리키던 「진행 중」 알림(이름 없는 role=img)이 남지 않게(50 공통 나)
 */
export function DialogLife({
  onElement,
}: {
  onElement: (el: HTMLElement | null) => void
}) {
  const ref = useRef<HTMLSpanElement>(null)
  useOverlayMark()
  useLayoutEffect(() => {
    onElement(
      ref.current?.closest<HTMLElement>(
        '[role="dialog"], [role="alertdialog"]'
      ) ?? null
    )
  }, [onElement])
  useEffect(() => () => clearAnnouncer("assertive"), [])
  return <span ref={ref} hidden />
}

/** × — c-h-sm 정사각(밀도별 28 · 32 · 40). 닫는 것은 다이얼로그의 컨텍스트(slot="close")가 한다 */
export function DialogX({
  label,
  isDisabled,
}: {
  label: string
  isDisabled?: boolean
}) {
  return (
    <CloseButton
      slot="close"
      data-slot="dialog-close"
      aria-label={label}
      isDisabled={isDisabled}
      className="kui-dialog-x"
    >
      <X size={16} aria-hidden="true" />
    </CloseButton>
  )
}

/** 여는 버튼이 있으면 react-aria 트리거 컨텍스트로, 없으면 다이얼로그만 */
export function OverlayTrigger({
  trigger,
  anchor,
  isOpen,
  onOpenChange,
  children,
}: {
  trigger: ReactNode
  anchor: RefObject<HTMLSpanElement | null>
  isOpen: boolean
  onOpenChange: (v: boolean) => void
  children: ReactNode
}) {
  if (!trigger) return children
  return (
    <span ref={anchor} className="kui-tip-anchor">
      <DialogTrigger isOpen={isOpen} onOpenChange={onOpenChange}>
        {trigger}
        {children}
      </DialogTrigger>
    </span>
  )
}

const FOCUSABLE =
  'a[href], button:not(:disabled), input:not(:disabled), textarea:not(:disabled), select:not(:disabled), [tabindex="0"]:not([data-dialog-scroll])'

/** 스크롤되는데 안에 포커스 받을 것이 없으면 Tab이 닿게 — 키로 읽을 수 있게 */
export function DialogBody({
  className,
  children,
  bodyRef,
  slot = "dialog-body",
}: {
  className: string
  children: ReactNode
  /** 드로어는 drawer-body — HeroUI의 끌어 닫기가 이 이름을 보고 본문을 뺀다 */
  slot?: "dialog-body" | "drawer-body"
  bodyRef?: RefObject<HTMLDivElement | null>
}) {
  const own = useRef<HTMLDivElement>(null)
  const ref = bodyRef ?? own
  const [isScrollable, setScrollable] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const measure = () =>
      setScrollable(
        el.scrollHeight > el.clientHeight + 1 && !el.querySelector(FOCUSABLE)
      )
    return observeSize([el, ...el.children], measure)
  }, [ref, children])
  return (
    <div
      ref={ref}
      className={className}
      data-slot={slot}
      data-dialog-scroll={isScrollable ? "" : undefined}
      tabIndex={isScrollable ? 0 : undefined}
    >
      {children}
    </div>
  )
}

/** 처리 중에는 잠긴 글 필드와 클릭 — 모양은 그대로, 포커스도 그대로(05 50-5 · 20-3) */
export function useFieldLock(
  ref: RefObject<HTMLElement | null>,
  isLocked: boolean
) {
  useEffect(() => {
    const el = ref.current
    if (!el || !isLocked) return
    const texts = [
      ...el.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>(
        "input, textarea"
      ),
    ].filter((x) => !x.readOnly)
    for (const x of texts) x.readOnly = true
    const stop = (e: Event) => {
      e.preventDefault()
      e.stopPropagation()
    }
    const onKey = (e: KeyboardEvent) => {
      // 옮겨 다니는 키와 글 필드의 좌우만 둔다(수 필드의 위아래는 값을 바꾼다)
      const text = (e.target as Element).matches("input, textarea")
      const keys = ["Tab", "Escape", "Shift"]
      if (text) keys.push("ArrowLeft", "ArrowRight")
      if (!keys.includes(e.key)) stop(e)
    }
    const presses = ["pointerdown", "mousedown", "click", "beforeinput"]
    for (const t of presses) el.addEventListener(t, stop, true)
    el.addEventListener("keydown", onKey, true)
    return () => {
      for (const x of texts) x.readOnly = false
      for (const t of presses) el.removeEventListener(t, stop, true)
      el.removeEventListener("keydown", onKey, true)
    }
  }, [ref, isLocked])
}
