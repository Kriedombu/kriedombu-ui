"use client"

// 58 드로어(왼 · 오른 · 위) · 59 bottom sheet의 공통 — HeroUI Drawer. 링크를 누르거나 폼을 보내면 닫힌다(대런 웹 kit/filter-drawer.tsx · site/site-nav.tsx)
import { Drawer as HeroDrawer } from "@heroui/react"
import {
  cloneElement,
  isValidElement,
  useEffect,
  useEffectEvent,
  useRef,
  type ReactElement,
  type ReactNode,
  type RefObject,
} from "react"

import { ButtonGroup } from "../button/ButtonGroup.tsx"
import { useCopy } from "../copy/copy-context.tsx"
import { domProps, type DomProps } from "../core/dom-props.ts"
import { useScopeAttrs } from "../core/scope.tsx"
import { CountBadge, CountBadgeAnchor } from "../status/CountBadge.tsx"
import {
  DialogBody,
  DialogLife,
  DialogX,
  OverlayTrigger,
} from "./dialog-parts.tsx"
import { useOverlay, type OverlayProps } from "./use-overlay.ts"
import { observeSize } from "../core/observe-size.ts"

export type SheetProps = DomProps &
  Omit<OverlayProps, "trigger"> & {
    /** 여는 버튼 하나(Button · IconButton). 없으면 isOpen · onOpenChange */
    trigger?: ReactElement
    /** 다이얼로그의 이름 */
    title: string
    children: ReactNode
    /** 아래 버튼 — 초기화 → 보기. 닫는 버튼은 slot="close" */
    footer?: ReactNode
    /** 안의 링크를 누르거나 폼을 보내면 닫힘 */
    closeOnLink?: boolean
    /** × 이름 */
    closeLabel?: string
    /** 트리거에 붙는 걸린 조건 수 — 0이면 없음 */
    count?: number
    /** 연 요소가 사라졌을 때 포커스가 갈 위치 — 없으면 첫 메뉴 링크 · 본문 */
    returnFocus?: RefObject<HTMLElement | null>
  }

type TriggerProps = {
  label?: string
  children?: ReactNode
  endIcon?: ReactNode
}

/** 여는 버튼에 걸린 수 — 글 버튼은 글 뒤에, 아이콘 버튼은 겹쳐서 */
function Counted({ trigger, count }: { trigger: ReactElement; count: number }) {
  const copy = useCopy()
  const el = trigger as ReactElement<TriggerProps>
  if (el.props.label !== undefined)
    return (
      <CountBadgeAnchor count={count} label={copy.drawer.applied}>
        {trigger as ReactElement<{ id?: string }>}
      </CountBadgeAnchor>
    )
  return cloneElement(el, {
    endIcon: <CountBadge count={count} />,
    children: (
      <>
        {el.props.children}
        <span className="kui-sr-only">{copy.drawer.applied(count)}</span>
      </>
    ),
  })
}

/** 감춰진 트리거의 너비에서 쓰는 메뉴 — 첫 메뉴 링크(05 50-7) */
const firstNavLink = () =>
  [...document.querySelectorAll<HTMLElement>("nav a[href]")].find(
    (a) => a.checkVisibility?.() !== false && !a.closest(".kui-backdrop")
  ) ?? null

export function Sheet({
  slot,
  placement,
  size,
  hasHandle = false,
  trigger,
  isOpen,
  defaultOpen = false,
  onOpenChange,
  title,
  children,
  footer,
  closeOnLink = true,
  closeLabel,
  count = 0,
  returnFocus,
  ...rest
}: SheetProps & {
  slot: "drawer" | "bottom-sheet"
  placement: "left" | "right" | "top" | "bottom"
  size?: "menu" | "panel" | "wide"
  hasHandle?: boolean
}) {
  const copy = useCopy()
  const scope = useScopeAttrs()
  const overlay = useOverlay({
    trigger,
    isOpen,
    // 처음 그림 뒤 트리거가 보일 때만 연다 — 너비마다 다른 드로어가 있을 때 숨긴 쪽이 열리지 않게
    defaultOpen: trigger ? false : defaultOpen,
    onOpenChange,
    // 연 요소 → returnFocus → 첫 메뉴 링크(감춰진 트리거의 너비에서 쓰는 메뉴)
    returnFocus,
    fallback: firstNavLink,
  })
  const { open, anchor } = overlay
  const isShown = () =>
    anchor.current?.querySelector("button, a")?.checkVisibility?.() !== false

  const openFirst = useEffectEvent(() => {
    if (defaultOpen && trigger && isShown()) overlay.request(true)
  })
  const didFirst = useRef(false)
  useEffect(() => {
    if (didFirst.current) return
    didFirst.current = true
    openFirst()
  }, [])

  // 연 채 너비가 넓어져 트리거가 사라지면 닫는다
  const onResize = useEffectEvent(() => {
    if (trigger && !isShown()) overlay.close()
  })
  useEffect(() => {
    if (!open) return
    const stop = observeSize(document.documentElement, () => onResize())
    window.addEventListener("resize", onResize)
    return () => {
      stop()
      window.removeEventListener("resize", onResize)
    }
  }, [open])

  // 이동과 제출이 나간 다음에 닫는다 — 먼저 걷으면 문서에서 빠진 링크 · 폼은 나가지 않는다
  const closeSoon = () => {
    if (closeOnLink) setTimeout(overlay.close, 0)
  }
  return (
    <OverlayTrigger
      trigger={
        trigger && isValidElement(trigger) && count > 0 ? (
          <Counted trigger={trigger} count={count} />
        ) : (
          trigger
        )
      }
      anchor={anchor}
      isOpen={open}
      onOpenChange={overlay.request}
    >
      <HeroDrawer.Backdrop
        {...scope}
        {...(!trigger && { isOpen: open, onOpenChange: overlay.request })}
        className="kui-backdrop"
      >
        <HeroDrawer.Content placement={placement} className="kui-sheet-content">
          {/* HeroUI의 끌어 닫기는 다이얼로그의 data-slot="drawer-dialog"를 본다 — 이 컴포넌트의 이름은 안쪽 패널에 둔다 */}
          <HeroDrawer.Dialog
            {...domProps(rest)}
            data-size={size}
            data-place={placement}
            aria-label={title}
            className="kui-sheet"
          >
            <div data-slot={slot} className="kui-sheet-in">
              <DialogLife onElement={overlay.setDialog} />
              {hasHandle && <HeroDrawer.Handle className="kui-sheet-handle" />}
              <DialogX label={closeLabel ?? copy.drawer.close(title)} />
              <HeroDrawer.Header className="kui-dialog-header" data-close="">
                <HeroDrawer.Heading className="kui-dialog-title">
                  {title}
                </HeroDrawer.Heading>
              </HeroDrawer.Header>
              <div
                className="kui-sheet-links"
                onClick={(e) => {
                  if ((e.target as Element).closest("a[href]")) closeSoon()
                }}
                onSubmit={closeSoon}
              >
                <DialogBody
                  slot="drawer-body"
                  className="kui-dialog-body kui-sheet-body"
                >
                  {children}
                </DialogBody>
                {footer && (
                  <HeroDrawer.Footer className="kui-dialog-footer">
                    <ButtonGroup>{footer}</ButtonGroup>
                  </HeroDrawer.Footer>
                )}
              </div>
            </div>
          </HeroDrawer.Dialog>
        </HeroDrawer.Content>
      </HeroDrawer.Backdrop>
    </OverlayTrigger>
  )
}
