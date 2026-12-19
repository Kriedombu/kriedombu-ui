"use client"

import { Popover as HeroPopover } from "@heroui/react"
import {
  useContext,
  useEffect,
  useRef,
  useState,
  type MutableRefObject,
  type ReactNode,
} from "react"
import { OverlayTriggerStateContext } from "react-aria-components"

import { domProps, type DomProps } from "../core/dom-props.ts"
import { observeSize } from "../core/observe-size.ts"
import { useScopeAttrs } from "../core/scope.tsx"
import { PopoverDialogScope } from "./popover-dialog-scope.tsx"

export type PopoverProps = DomProps & {
  /** 패널을 여는 버튼(Button · IconButton처럼 press를 받는 요소) — 패널은 그 옆 placement 자리에 뜬다 */
  trigger: ReactNode
  title?: ReactNode
  children: ReactNode
  placement?: "top" | "bottom" | "start" | "end" | "bottom start" | "bottom end"
  isOpen?: boolean
  defaultOpen?: boolean
  onOpenChange?: (isOpen: boolean) => void
  /**
   * 비모달 — 배경을 가리거나 막지 않아, 열린 채 다른 대상(도면 · 지도 위 기기 등)을 한 번에 누를 수 있다.
   * 바깥 빈 곳을 누르면 닫고 · Esc는 닫고 연 버튼으로 포커스 · 다른 대상을 누르면 그 대상에 포커스가 남는다 · 스크롤하면 닫는다.
   * 하나만 열기는 앱이 isOpen(고른 대상 하나)으로 정한다. 짧은 설명 팝오버는 끄고 쓴다(기본 false)
   */
  isNonModal?: boolean
}

/**
 * 비모달 팝오버의 바깥 누름 닫기 — react-aria는 비모달에서 바깥 누름 닫기를 끈다(isDismissable false).
 * 누름이 끝나기 전(pointerdown)에 닫아, 다른 대상의 누름(pointerup)이 연 것을 뒤에서 닫지 않게 한다.
 * 연 버튼(aria-controls = 이 다이얼로그) · 다른 팝오버(중첩 메뉴 · 목록 — data-trigger) 안의 누름은 세지 않는다
 */
function CloseOnOutsidePress({
  pressingTrigger,
}: {
  /** 연 버튼을 누르는 중 — 포커스가 카드 밖(연 버튼)으로 가 닫힌 뒤 그 누름이 다시 여는 것을 막는다 */
  pressingTrigger: MutableRefObject<boolean>
}) {
  const state = useContext(OverlayTriggerStateContext)
  const ref = useRef<HTMLSpanElement>(null)
  const isOpen = state?.isOpen ?? false
  useEffect(() => {
    if (!isOpen) return
    const dialog = ref.current?.closest<HTMLElement>('[role="dialog"]')
    if (!dialog) return
    const onDown = (e: PointerEvent) => {
      const t = e.target
      if (!(t instanceof Element) || dialog.contains(t)) return
      if (t.closest("[data-trigger]")) return
      if (
        dialog.id &&
        t.closest(`[aria-controls="${CSS.escape(dialog.id)}"]`)
      ) {
        // 연 버튼 — 닫고(누름이 끝날 때까지 다시 열림을 받지 않음)
        pressingTrigger.current = true
        const done = () =>
          setTimeout(() => {
            pressingTrigger.current = false
          })
        document.addEventListener("click", done, { capture: true, once: true })
        document.addEventListener("pointercancel", done, {
          capture: true,
          once: true,
        })
        state?.close()
        return
      }
      state?.close()
    }
    document.addEventListener("pointerdown", onDown, true)
    return () => document.removeEventListener("pointerdown", onDown, true)
  }, [isOpen, state, pressingTrigger])
  return <span ref={ref} hidden />
}

/** 몸통 — 칸이 react-aria가 준 높이(max-height)를 넘으면 몸통만 스크롤하고 제목은 남는다(Polaris Popover 「안쪽 스크롤은 section으로」).
 *  넘치는 동안만 Tab이 선다 — 키로 스크롤(axe scrollable-region-focusable · WCAG 2.1.1 · SplitPane 칸과 같은 식) */
function PopoverBody({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const [over, setOver] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const measure = () => setOver(el.scrollHeight > el.clientHeight + 1)
    measure()
    return observeSize([el, ...el.children], measure)
  }, [])
  return (
    <div
      ref={ref}
      className="kui-popover-body"
      data-slot="popover-body"
      tabIndex={over ? 0 : undefined}
    >
      {children}
    </div>
  )
}

/** popover 패널 — 짧은 설명 · 도면 · 지도 위 대상 하나의 제어 카드(isNonModal)(명세 62). 제목이 없으면 aria-label을 준다 */
export function Popover({
  trigger,
  title,
  children,
  placement = "bottom",
  isOpen,
  defaultOpen,
  onOpenChange,
  isNonModal = false,
  ...rest
}: PopoverProps) {
  const scope = useScopeAttrs()
  // 비모달은 열림을 여기서 쥔다 — 연 버튼을 누르는 동안의 다시 열림을 거른다(CloseOnOutsidePress)
  const pressingTrigger = useRef(false)
  const [inner, setInner] = useState(defaultOpen ?? false)
  const open = isNonModal ? (isOpen ?? inner) : isOpen
  const change = isNonModal
    ? (v: boolean) => {
        if (v && pressingTrigger.current) return
        setInner(v)
        onOpenChange?.(v)
      }
    : onOpenChange
  return (
    <HeroPopover
      isOpen={open}
      defaultOpen={isNonModal ? undefined : defaultOpen}
      onOpenChange={change}
    >
      {trigger}
      <PopoverDialogScope>
        <HeroPopover.Content
          {...scope}
          data-slot="popover-panel"
          placement={placement}
          isNonModal={isNonModal || undefined}
          className="kui-popover"
        >
          <HeroPopover.Dialog
            {...domProps(rest, "popover")}
            className="kui-popover-dialog"
          >
            {title && (
              <HeroPopover.Heading className="kui-popover-title">
                {title}
              </HeroPopover.Heading>
            )}
            <PopoverBody>{children}</PopoverBody>
            {isNonModal && (
              <CloseOnOutsidePress pressingTrigger={pressingTrigger} />
            )}
          </HeroPopover.Dialog>
        </HeroPopover.Content>
      </PopoverDialogScope>
    </HeroPopover>
  )
}
