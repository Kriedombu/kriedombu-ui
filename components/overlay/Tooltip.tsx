"use client"

// 풍선(명세 63) — react-aria Tooltip에 상태 문맥을 직접 준다(대런 어드민 shell/side-panel.tsx useRailTip). 감싼 요소에 겹을 더하지 않는다
// 하나가 열릴 때 앞의 것은 애니메이션 없이 바로 치운다
import {
  cloneElement,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactElement,
  type ReactNode,
} from "react"
import {
  Tooltip as AriaTooltip,
  TooltipTriggerStateContext,
} from "react-aria-components"

import { useScopeAttrs } from "../core/scope.tsx"

let active: (() => void) | null = null
/** 풍선으로 옮겨 가는 사이(위아래 틈) 닫지 않고 기다리는 때(ms) — WCAG 1.4.13 */
const GRACE_MS = 100

export type TooltipPlacement = "top" | "bottom" | "start" | "end"
export type TooltipProps = {
  /** 풍선 글(한두 줄) */
  content: ReactNode
  /** 초점을 받는 요소 하나 */
  children: ReactElement<{ "aria-describedby"?: string }>
  placement?: TooltipPlacement
  offset?: number
  /** 기다림(ms) — 접힌 메뉴는 0 */
  delay?: number
  /** false면 aria-describedby로 잇지 않는다(이름과 같은 글) */
  describes?: boolean
  isDisabled?: boolean
  /** 터치로 눌러도 연다(잘린 글) */
  opensOnTouch?: boolean
}

export function Tooltip({
  content,
  children,
  placement = "top",
  offset = 3,
  delay = 200,
  describes = true,
  isDisabled = false,
  opensOnTouch = false,
}: TooltipProps) {
  const id = useId()
  const scope = useScopeAttrs()
  const anchor = useRef<HTMLSpanElement>(null)
  const trigger = useRef<Element | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const [isOpen, setOpen] = useState(false)
  const [skip, setSkip] = useState(false)
  const self = useRef<() => void>(() => {})

  const stop = useCallback(() => {
    if (timer.current) clearTimeout(timer.current)
    timer.current = null
  }, [])
  const open = useCallback(() => {
    stop()
    if (!anchor.current?.firstElementChild) return
    trigger.current = anchor.current.firstElementChild
    if (active && active !== self.current) active()
    active = self.current
    setSkip(false)
    setOpen(true)
  }, [stop])
  const close = useCallback(() => {
    stop()
    setOpen(false)
  }, [stop])
  const leave = useCallback(() => {
    stop()
    timer.current = setTimeout(close, GRACE_MS)
  }, [stop, close])

  useEffect(() => {
    const me = () => {
      stop()
      setSkip(true)
      setOpen(false)
    }
    self.current = me
    return () => {
      if (active === me) active = null
      stop()
    }
  }, [stop])

  const shown = isOpen && !isDisabled
  // Esc는 풍선만 닫는다 — 아래 창으로 넘기지 않는다. 마우스로 열려 초점이 다른 곳에 있어도 닫힌다(WCAG 1.4.13)
  useEffect(() => {
    if (!shown) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return
      e.stopPropagation()
      close()
    }
    document.addEventListener("keydown", onKey, true)
    return () => document.removeEventListener("keydown", onKey, true)
  }, [shown, close])
  const child =
    describes && shown
      ? cloneElement(children, {
          "aria-describedby": [children.props["aria-describedby"], id]
            .filter(Boolean)
            .join(" "),
        })
      : children

  return (
    <>
      <span
        ref={anchor}
        className="kui-tip-anchor"
        onPointerOver={(e) => {
          if (e.pointerType === "touch" || isDisabled) return
          stop()
          if (isOpen) return
          if (delay <= 0) open()
          else timer.current = setTimeout(open, delay)
        }}
        onPointerOut={(e) => {
          if (
            e.relatedTarget instanceof Node &&
            e.currentTarget.contains(e.relatedTarget)
          )
            return
          // 풍선 위로 옮기면 닫지 않는다 — 풍선의 올림이 기다림을 멈춘다
          leave()
        }}
        onPointerDown={(e) => {
          if (opensOnTouch && e.pointerType === "touch") open()
          else close()
        }}
        onFocus={(e) => {
          if (isDisabled || !(e.target as Element).matches(":focus-visible"))
            return
          const el = e.target
          // 초점이 가며 스크롤되면 열린 풍선이 닫힌다 — 두 번째 그림 틀에서 연다
          requestAnimationFrame(() =>
            requestAnimationFrame(() => {
              if (document.activeElement === el) open()
            })
          )
        }}
        onBlur={close}
      >
        {child}
      </span>
      {shown && (
        <TooltipTriggerStateContext.Provider
          value={{
            isOpen: shown,
            open,
            // 스크롤(true)은 바로, 풍선에서 나간 것은 잠깐 기다린다
            close: (now) => (now ? close() : leave()),
            shouldSkipAnimation: skip,
          }}
        >
          <AriaTooltip
            {...scope}
            // 타입에는 없지만 뿌리에 적힌다(filterDOMProps)
            {...{ id }}
            data-slot="tooltip"
            className="tooltip kui-tooltip"
            triggerRef={trigger}
            placement={placement}
            offset={offset}
          >
            {content}
          </AriaTooltip>
        </TooltipTriggerStateContext.Provider>
      )}
    </>
  )
}
