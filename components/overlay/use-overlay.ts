"use client"

// 화면을 덮는 창(56-59)의 공통 — 열림 값 · 연 자리 기억 · 닫힌 뒤 초점 · 뒤로 가기 · <html data-kui-overlay>(명세 50 공통 가)
import {
  useCallback,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react"

import { lockLeave } from "../behavior/leave-guard-store.ts"
import { focusMain, isMovingFocus } from "../behavior/refocus.ts"

export type OverlayProps = {
  /** 여는 단추 하나. 없으면 isOpen · onOpenChange */
  trigger?: ReactNode
  isOpen?: boolean
  defaultOpen?: boolean
  onOpenChange?: (isOpen: boolean) => void
}

let count = 0
/** 열린 창이 있는 동안 <html data-kui-overlay> — 겹치면 세고, 마지막이 닫히면 속성째 지운다(05 단추 10) */
export function useOverlayMark() {
  useEffect(() => {
    count++
    document.documentElement.setAttribute("data-kui-overlay", "")
    return () => {
      if (!--count) document.documentElement.removeAttribute("data-kui-overlay")
    }
  }, [])
}

const TRIGGER = "button:not([hidden]), a[href], [tabindex]"
const usable = (el: HTMLElement | null | undefined): el is HTMLElement =>
  Boolean(el?.isConnected && el.checkVisibility?.() !== false)
const isLost = () => {
  const a = document.activeElement
  return !a || a === document.body
}

/** 연 단추가 나중에 사라져도(목록이 다시 그려짐) 초점을 잃지 않게 보는 동안 — 약 3초(대런 어드민 payments-list) */
const WATCH_FRAMES = 180

type Back = {
  dialog: Element | null
  opener: HTMLElement | null
  /** 연 자리가 사라졌을 때 */
  fallback: () => HTMLElement | null | undefined
  /** react-aria가 돌려준 자리를 무시하고 opener로 */
  isForced: boolean
}

/** 창이 문서에서 빠진 뒤 연 자리 → returnFocus → 본문. 앱이 초점을 옮겼으면 빼앗지 않는다 */
function giveBack({ dialog, opener, fallback, isForced }: Back) {
  const settle = () => {
    if (isMovingFocus()) return
    const a = document.activeElement
    const movedByApp =
      !isLost() && a !== opener && a?.id !== "main" && !dialog?.contains(a)
    if (movedByApp && !isForced) return
    if (usable(opener)) return opener.focus()
    const to = fallback()
    if (usable(to)) to.focus()
    else focusMain()
  }
  let n = 0
  requestAnimationFrame(function wait() {
    if (dialog?.isConnected && n++ < 60) {
      requestAnimationFrame(wait)
      return
    }
    settle()
    requestAnimationFrame(() => {
      settle()
      let k = 0
      requestAnimationFrame(function watch() {
        if (isLost() && opener && !opener.isConnected) return settle()
        // 다른 곳으로 옮겼으면 그만 본다
        if (document.activeElement !== opener) return
        if (k++ < WATCH_FRAMES) requestAnimationFrame(watch)
      })
    })
  })
}

export type UseOverlayOptions = OverlayProps & {
  returnFocus?: RefObject<HTMLElement | null>
  /** 처리 중 — 닫히지 않고 뒤로 가기도 막는다 */
  isLocked?: boolean
  /** 닫아 달라는 요청을 가로챈다(입력 창의 떠날 때 안내) — true면 닫지 않는다 */
  onCloseRequest?: () => boolean
  /** 연 자리를 부르는 쪽이 정한다 — react-aria가 돌려준 자리보다 앞선다 */
  opener?: () => HTMLElement | null
  /** 닫힌 뒤 초점을 옮기지 않는다(다른 창이 맡는다) */
  isRefocusOff?: () => boolean
  /** 연 자리가 사라졌을 때의 자리(returnFocus 다음) */
  fallback?: () => HTMLElement | null
}

export function useOverlay({
  trigger,
  isOpen,
  defaultOpen = false,
  onOpenChange,
  returnFocus,
  isLocked = false,
  onCloseRequest,
  opener: ownOpener,
  isRefocusOff,
  fallback,
}: UseOverlayOptions) {
  const [inner, setInner] = useState(defaultOpen)
  const open = isOpen ?? inner
  const anchor = useRef<HTMLSpanElement>(null)
  const dialog = useRef<HTMLElement | null>(null)
  const setDialog = useCallback((el: HTMLElement | null) => {
    dialog.current = el
  }, [])

  // 연 자리 — 그리는 중에 기억한다. effect에서는 이미 창 안에 초점이 있다(대런 웹 confirm.tsx:88-98)
  const [seen, setSeen] = useState(false)
  const [remembered, setRemembered] = useState<HTMLElement | null>(null)
  if (seen !== open) {
    setSeen(open)
    if (open && !trigger && typeof document !== "undefined") {
      const a = document.activeElement
      setRemembered(a instanceof HTMLElement && a !== document.body ? a : null)
    }
  }

  const apply = (v: boolean) => {
    if (isOpen === undefined) setInner(v)
    onOpenChange?.(v)
  }
  /** 막힘 · 안내를 거치지 않고 닫는다 */
  const close = () => apply(false)
  const request = (v: boolean) => {
    if (v) return apply(true)
    if (isLocked || onCloseRequest?.()) return
    apply(false)
  }

  const restore = useEffectEvent((el: Element | null, isUnmount: boolean) => {
    if (isRefocusOff?.()) return
    const own = ownOpener?.() ?? null
    const opened = trigger
      ? anchor.current?.querySelector<HTMLElement>(TRIGGER)
      : remembered
    const go = () =>
      giveBack({
        dialog: el,
        opener: own ?? opened ?? null,
        fallback: () => returnFocus?.current ?? fallback?.(),
        isForced: own !== null,
      })
    if (!isUnmount) return go()
    // 창째 없어진 때(앱이 조건부로 그림) — 개발 모드의 두 번 붙이기는 창이 그대로 있다
    setTimeout(() => {
      if (!el?.isConnected) go()
    }, 0)
  })
  const wasOpen = useRef(false)
  useEffect(() => {
    if (wasOpen.current && !open) restore(dialog.current, false)
    wasOpen.current = open
  }, [open])
  useEffect(
    () => () => {
      if (wasOpen.current) restore(dialog.current, true)
    },
    []
  )

  useEffect(() => {
    if (open && isLocked) return lockLeave()
  }, [open, isLocked])

  // 뒤로 가기로 화면이 옮겨지면 창도 닫는다(05 50-6) — 같은 화면의 기록 칸은 세지 않는다
  const onLeft = useEffectEvent(() => {
    if (!isLocked) close()
  })
  useEffect(() => {
    if (!open) return
    const at = location.pathname + location.search
    const onPop = () => {
      if (location.pathname + location.search !== at) onLeft()
    }
    window.addEventListener("popstate", onPop)
    return () => window.removeEventListener("popstate", onPop)
  }, [open])

  return { open, close, request, anchor, setDialog }
}
