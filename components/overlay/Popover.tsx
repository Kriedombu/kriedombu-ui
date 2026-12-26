"use client"

import { Popover as HeroPopover } from "@heroui/react"
import {
  useContext,
  useEffect,
  useLayoutEffect,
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
  /** 연 버튼 옆 자리(기본 bottom) — 칸은 문서 scroll-padding 밴드(머리줄 · 하단 바) 밖에 놓이고, 모자라면 반대쪽으로 뒤집힌다 */
  placement?: "top" | "bottom" | "start" | "end" | "bottom start" | "bottom end"
  isOpen?: boolean
  defaultOpen?: boolean
  onOpenChange?: (isOpen: boolean) => void
  /**
   * 비모달 — 배경을 가리거나 막지 않아, 열린 채 다른 대상(도면 · 지도 위 기기 등)을 한 번에 누를 수 있다.
   * 바깥 빈 곳을 누르면 닫고 · Esc는 닫고 연 버튼으로 포커스 · 다른 대상을 누르면 그 대상에 포커스가 남는다 · 스크롤하면 닫는다.
   * 바깥 누름은 React Aria와 같은 규칙 — 맨 위 층(data-react-aria-top-layer — 알림 · 앱이 띄운 층) 안 · 가운데 · 오른쪽 버튼 누름은 세지 않고,
   * 위에 연 겹침(카드 안 Select 목록 · 메뉴 · 모달)이 있으면 그 겹침만 닫힌다.
   * 하나만 열기는 앱이 isOpen(고른 대상 하나)으로 정한다. 짧은 설명 팝오버는 끄고 쓴다(기본 false)
   */
  isNonModal?: boolean
}

/**
 * 바깥 누름인가 — React Aria useInteractOutside의 isValidEvent(react-aria 3.52.1)와 같은 규칙:
 * 왼쪽 버튼만(가운데 · 오른쪽 버튼은 아님) · 문서에서 빠진 대상은 아님 · 맨 위 층 표지(data-react-aria-top-layer — 알림 영역 ·
 * 앱이 띄운 층) 안은 아님 · 이벤트 길(composedPath — 열린 섀도 DOM 안 포함)에 카드가 있으면 안쪽
 */
function isOutsidePress(e: PointerEvent, el: Element) {
  if (e.button > 0) return false
  const t = e.composedPath()[0] ?? e.target
  if (!(t instanceof Element)) return false
  if (!t.ownerDocument.documentElement.contains(t)) return false
  if (t.closest("[data-react-aria-top-layer]")) return false
  return !e.composedPath().includes(el)
}

/**
 * 비모달 팝오버의 바깥 누름 닫기 — react-aria는 비모달에서 바깥 누름 닫기를 끈다(isDismissable false).
 * 누름이 끝나기 전(pointerdown)에 닫아, 다른 대상의 누름(pointerup)이 연 것을 뒤에서 닫지 않게 한다.
 * 연 버튼(aria-controls = 이 다이얼로그) · 다른 팝오버(중첩 메뉴 · 목록 — data-trigger) 안의 누름은 세지 않는다.
 * 맨 위 겹침만 닫는다(React Aria useOverlay 겹침 스택) — 위에 연 겹침(카드 안 Select 목록 · 메뉴 · 모달)이 있으면 그 겹침이 닫힌다:
 *  ① 맨 위의 닫히는 겹침은 바깥 pointerdown을 document 캡처에서 멈춘다(stopPropagation) — 그래서 <html> 캡처에서 듣는다(document 다음 차례)
 *  ② 모달이 위에 열리면 카드는 inert · aria-hidden 밖이 된다 — 그동안의 누름은 세지 않는다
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
    const root = dialog.ownerDocument.documentElement
    const onDown = (e: PointerEvent) => {
      if (!isOutsidePress(e, dialog)) return
      if (dialog.closest('[inert], [aria-hidden="true"]')) return
      const t = e.composedPath()[0] as Element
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
    root.addEventListener("pointerdown", onDown, true)
    return () => root.removeEventListener("pointerdown", onDown, true)
  }, [isOpen, state, pressingTrigger])
  return <span ref={ref} hidden />
}

/** 카드와 연 버튼 사이(React Aria Popover offset 기본값) */
const GAP = 8

/**
 * 밴드 높이 재기 — 칸의 위아래 바깥 여백(overlay-base.css — 문서 scroll-padding의 밴드: 머리줄 · 하단 바 높이)을 읽어 알린다.
 * React Aria는 칸의 바깥 여백을 자리 계산에 넣는다(calculatePosition getMargins) — 그래서 카드가 밴드 안(scroll-padding 밖)에 놓이지 않는다.
 * 안쪽 자식이라 React Aria의 자리 잡기(바깥 레이아웃 효과)보다 먼저 돈다 — 값이 바뀌면 같은 그리기 전에 다시 잡는다
 */
function BandProbe({ onBand }: { onBand: (px: number) => void }) {
  const ref = useRef<HTMLSpanElement>(null)
  useLayoutEffect(() => {
    const panel = ref.current?.closest<HTMLElement>(
      '[data-slot="popover-panel"]'
    )
    if (panel) onBand(parseFloat(getComputedStyle(panel).marginTop) || 0)
  }, [onBand])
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
  // 밴드(위아래 바깥 여백) — 위 · 아래 자리에서는 여백만큼 offset을 줄여 연 버튼과의 사이는 그대로 둔다
  const [band, setBand] = useState(0)
  const sideways = placement === "start" || placement === "end"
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
          offset={sideways ? GAP : GAP - band}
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
            <BandProbe onBand={setBand} />
            {isNonModal && (
              <CloseOnOutsidePress pressingTrigger={pressingTrigger} />
            )}
          </HeroPopover.Dialog>
        </HeroPopover.Content>
      </PopoverDialogScope>
    </HeroPopover>
  )
}
