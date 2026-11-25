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

  const stop = () => {
    if (timer.current) clearTimeout(timer.current)
    timer.current = null
  }
  const open = useCallback(() => {
    if (!anchor.current?.firstElementChild) return
    trigger.current = anchor.current.firstElementChild
    if (active && active !== self.current) active()
    active = self.current
    setSkip(false)
    setOpen(true)
  }, [])
  const close = useCallback(() => {
    stop()
    setOpen(false)
  }, [])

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
  }, [])

  const shown = isOpen && !isDisabled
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
          if (e.pointerType === "touch" || isDisabled || isOpen) return
          stop()
          if (delay <= 0) open()
          else timer.current = setTimeout(open, delay)
        }}
        onPointerOut={(e) => {
          if (
            e.relatedTarget instanceof Node &&
            e.currentTarget.contains(e.relatedTarget)
          )
            return
          // 풍선 위로 옮기면 닫지 않는다(WCAG 1.4.13)
          if (
            e.relatedTarget instanceof Element &&
            e.relatedTarget.closest(`#${CSS.escape(id)}`)
          )
            return
          close()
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
        onKeyDown={(e) => {
          if (e.key === "Escape" && isOpen) close()
        }}
      >
        {child}
      </span>
      {shown && (
        <TooltipTriggerStateContext.Provider
          value={{ isOpen: shown, open, close, shouldSkipAnimation: skip }}
        >
          <AriaTooltip
            {...scope}
            data-slot="tooltip"
            className="tooltip kui-tooltip"
            triggerRef={trigger}
            placement={placement}
            offset={offset}
          >
            <span id={id} onPointerLeave={close}>
              {content}
            </span>
          </AriaTooltip>
        </TooltipTriggerStateContext.Provider>
      )}
    </>
  )
}
