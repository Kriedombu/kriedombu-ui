"use client"

// 60 아래 고정 막대 — 대런 웹 product/cart-picker.tsx:277-862 · 되살림-A 60r. 담기 · 거절 · 서버 확인은 앱
import { ChevronDown, ChevronUp } from "lucide-react"
import {
  Children,
  cloneElement,
  Fragment,
  isValidElement,
  useEffect,
  useEffectEvent,
  useId,
  useRef,
  useState,
  type ReactElement,
  type ReactNode,
  type RefObject,
} from "react"

import { focusMain } from "../behavior/refocus.ts"
import { Button } from "../button/Button.tsx"
import { ButtonGroup } from "../button/ButtonGroup.tsx"
import { useCopy } from "../copy/copy-context.tsx"
import { domProps, type DomProps } from "../core/dom-props.ts"
import { WillRemove } from "./StickyBarItem.tsx"
import { observeSize } from "../core/observe-size.ts"
import { dropPageVar, onBottomTotal, setPageVar } from "../layout/page-vars.ts"

export type StickyBarProps = DomProps & {
  /** 틀 안이면 sticky */
  position?: "fixed" | "sticky"
  /** 「합계」 */
  summaryLabel?: ReactNode
  /** 금액 */
  summaryValue?: ReactNode
  /** 풀이(부가세 별도 …) */
  summaryNote?: ReactNode
  /** 단추 한둘 — 보조 왼쪽 · 주 오른쪽 */
  children: ReactNode
  /** 펼칠 목록 — StickyBarItem들 */
  detail?: ReactNode
  /** 머리 줄 글 */
  detailLabel?: ReactNode
  isExpanded?: boolean
  defaultExpanded?: boolean
  onExpandedChange?: (isExpanded: boolean) => void
  /** 전체 비우기 — 확인 창은 앱이 연다 */
  onClear?: () => void
  clearLabel?: string
  /** 거절 · 오류(65) */
  notice?: ReactNode
  /** 저장 막대(60+) — 바뀐 곳의 수. 0이면 감춘다 */
  changed?: number
  /** 막대가 사라진 뒤 */
  onHidden?: () => void
  /** 막대가 사라질 때 초점 — 없으면 막대 밖 마지막 칸, 그것도 없으면 본문 */
  returnFocus?: RefObject<HTMLElement | null>
}

/** 두 번 누름이 밀려 올라온 다음 줄까지 제거하지 않게 하는 때(ms) */
const AGAIN_MS = 500

type ButtonLike = { isPending?: boolean; isDisabled?: boolean }
const flat = (node: ReactNode): ReactNode[] =>
  Children.toArray(node).flatMap((c) =>
    isValidElement<{ children?: ReactNode }>(c) && c.type === Fragment
      ? flat(c.props.children)
      : [c]
  )
const isButton = (c: ReactNode): c is ReactElement<ButtonLike> =>
  isValidElement(c) && typeof c.type !== "string"
/** 처리 중인 단추가 있으면 다른 단추는 비활성 */
function lockOthers(children: ReactNode) {
  const items = flat(children)
  if (!items.some((c) => isButton(c) && c.props.isPending)) return items
  return items.map((c) =>
    isButton(c) && !c.props.isPending
      ? cloneElement(c, { isDisabled: true })
      : c
  )
}

/** 스크롤되는 틀 — 없으면 null(문서) */
function frameOf(el: HTMLElement): HTMLElement | null {
  for (let p = el.parentElement; p && p !== document.body; p = p.parentElement)
    if (/(auto|scroll)/.test(getComputedStyle(p).overflowY)) return p
  return null
}
const OUTSIDE = '.kui-backdrop, .kui-popover, [data-slot="toast-region"]'

function Bar({
  position = "fixed",
  summaryLabel,
  summaryValue,
  summaryNote,
  children,
  detail,
  detailLabel,
  isExpanded,
  defaultExpanded = true,
  onExpandedChange,
  onClear,
  clearLabel,
  notice,
  changed,
  onHidden,
  returnFocus,
  ...rest
}: StickyBarProps) {
  const copy = useCopy()
  const listId = useId()
  const bar = useRef<HTMLDivElement>(null)
  const list = useRef<HTMLUListElement>(null)
  const toggle = useRef<HTMLButtonElement>(null)
  const last = useRef<HTMLElement | null>(null)
  const isInside = useRef(false)
  const gone = useRef<{ li: HTMLElement; at: number } | null>(null)
  const removedAt = useRef(-AGAIN_MS)
  const [own, setOwn] = useState(defaultExpanded)
  const open = isExpanded ?? own
  const hasDetail = flat(detail).length > 0

  // 막대 높이를 적는다 — 틀 안 sticky는 그 틀에, 아니면 쪽 변수 장부(114 usePageVar와 같은 장부)에.
  //  --kui-float-h(막대 윗변 · 글쇠판 올림 포함)는 scroll-padding-bottom · 토스트가 읽어 Tab 초점과 앵커를 막대 위에 둔다.
  //  고정(fixed)이면 쉬는 높이(막대 + 띄움 — 글쇠판 올림 뺌)를 --kui-bottom-h에 더한다 — 화면 높이가 그만큼 줄고
  //  문서 끝 여백은 html padding-bottom 한 곳(결정 161 G14 · WCAG C43). 앱 막대가 아래에 있으면 그 위로 쌓인다(--_below)
  useEffect(() => {
    const el = bar.current
    if (!el) return
    const frame = position === "sticky" ? frameOf(el) : null
    const me = Symbol("sticky-bar")
    let below = 0
    let lifted = 0
    const write = () => {
      // 계산된 bottom = 아래 몫(--_below) + 띄움(--_gap) + 글쇠판 올림(--_lift)
      const bottom = parseFloat(getComputedStyle(el).bottom) || 0
      const h = el.offsetHeight
      const top = Math.ceil(h + bottom)
      if (frame) {
        frame.style.setProperty("--kui-float-h", `${top}px`)
        frame.style.scrollPaddingBottom = `${top + 12}px`
        return
      }
      setPageVar("--kui-float-h", me, top)
      if (position === "fixed")
        setPageVar(
          "--kui-bottom-h",
          me,
          Math.ceil(h + bottom - below - lifted),
          {
            above: true,
            onStack: (b) => {
              below = b
              el.style.setProperty("--_below", `${b}px`)
              write()
            },
          }
        )
    }
    write()
    const stop = observeSize(el, write)
    // 문서에 붙은 sticky — 화면 아래 고정 막대(앱 막대 · 다른 StickyBar) 위에 붙는다
    const unlisten =
      position === "sticky" && !frame
        ? onBottomTotal((total) => {
            below = total
            el.style.setProperty("--_below", `${total}px`)
            write()
          })
        : null
    // 화면 글쇠판이 올라오면 그 위로(핀치 확대는 세지 않는다)
    const vv = window.visualViewport
    const lift = () => {
      const up =
        vv && Math.abs(vv.scale - 1) < 0.01
          ? Math.max(0, window.innerHeight - vv.height - vv.offsetTop)
          : 0
      lifted = Math.round(up)
      el.style.setProperty("--_lift", `${lifted}px`)
      write()
    }
    if (position === "fixed") {
      vv?.addEventListener("resize", lift)
      vv?.addEventListener("scroll", lift)
    }
    return () => {
      stop()
      unlisten?.()
      vv?.removeEventListener("resize", lift)
      vv?.removeEventListener("scroll", lift)
      if (frame) {
        frame.style.removeProperty("--kui-float-h")
        frame.style.scrollPaddingBottom = ""
      } else {
        dropPageVar("--kui-float-h", me)
        dropPageVar("--kui-bottom-h", me)
      }
    }
  }, [position])

  // 키보드 초점이 막대에 가리면 올린다. 마우스 · 터치로 누르는 도중 화면을 옮기면 손을 뗄 때 다른 곳이 눌린다
  useEffect(() => {
    let byPointer = false
    const onPointer = () => {
      byPointer = true
    }
    const onKey = () => {
      byPointer = false
    }
    const onFocus = (e: FocusEvent) => {
      const el = bar.current
      const t = e.target
      if (!el || !(t instanceof HTMLElement)) return
      if (el.contains(t)) {
        isInside.current = true
        return
      }
      // 확인 창 · 토스트는 막대가 사라진 뒤 돌아갈 곳이 아니다
      if (t.closest(OUTSIDE)) return
      isInside.current = false
      last.current =
        t
          .closest('[data-slot="quantity-field"]')
          ?.querySelector<HTMLElement>("input") ?? t
      if (byPointer || !t.matches(":focus-visible")) return
      if (t.getBoundingClientRect().bottom > el.getBoundingClientRect().top)
        t.scrollIntoView({ block: "nearest" })
    }
    document.addEventListener("pointerdown", onPointer, true)
    document.addEventListener("keydown", onKey, true)
    document.addEventListener("focusin", onFocus)
    return () => {
      document.removeEventListener("pointerdown", onPointer, true)
      document.removeEventListener("keydown", onKey, true)
      document.removeEventListener("focusin", onFocus)
    }
  }, [])

  // 막대가 사라지면 그 안의 초점이 갈 곳을 잃는다 — 열린 창이 다 닫힌 뒤 막대 밖 마지막 칸으로
  const hidden = useEffectEvent((el: HTMLElement | null) => {
    const wasInside = isInside.current
    const to = last.current
    setTimeout(() => {
      // 개발 모드의 두 번 붙이기는 사라진 것이 아니다
      if (el?.isConnected) return
      onHidden?.()
      if (!wasInside) return
      let n = 0
      let quiet = 0
      requestAnimationFrame(function wait() {
        const covered =
          document.documentElement.hasAttribute("data-kui-overlay")
        quiet = covered ? 0 : quiet + 1
        if (quiet < 4 && n++ < 120) {
          requestAnimationFrame(wait)
          return
        }
        const a = document.activeElement
        if (a && a !== document.body && a.id !== "main") return
        const target = returnFocus?.current ?? to
        if (target?.isConnected) target.focus()
        if (!target || document.activeElement !== target) focusMain()
      })
    }, 0)
  })
  useEffect(() => {
    const el = bar.current
    return () => hidden(el)
  }, [])

  // 줄을 제거하면 다음(없으면 앞) 줄의 같은 단추로
  useEffect(() => {
    const g = gone.current
    if (!g || g.li.isConnected) return
    gone.current = null
    const a = document.activeElement
    if (a && a !== document.body) return
    const rows = list.current?.querySelectorAll<HTMLElement>(
      '[data-slot="sticky-bar-remove"]'
    )
    const to = rows?.[Math.min(g.at, rows.length - 1)] ?? toggle.current
    to?.focus()
  })
  const willRemove = (li: HTMLElement | null) => {
    const now = performance.now()
    if (now - removedAt.current < AGAIN_MS) return false
    removedAt.current = now
    if (li)
      gone.current = {
        li,
        at: [...(li.parentElement?.children ?? [])].indexOf(li),
      }
    return true
  }

  const label =
    changed === undefined
      ? summaryLabel
      : (summaryLabel ?? copy.stickyBar.changed(changed))
  const hasSummary =
    label !== undefined || summaryValue !== undefined || Boolean(summaryNote)
  return (
    <div
      {...domProps(rest, "sticky-bar")}
      ref={bar}
      data-float-avoid=""
      data-position={position}
      data-look={changed === undefined ? "bar" : "save"}
      className="kui-sticky"
    >
      <div aria-live="polite" className="kui-sticky-notice">
        {notice}
      </div>
      {(hasDetail || onClear) && (
        <div className="kui-sticky-head">
          {hasDetail && (
            <Button
              variant="ghost"
              ref={toggle}
              data-slot="sticky-bar-toggle"
              aria-expanded={open}
              aria-controls={listId}
              endIcon={open ? <ChevronDown /> : <ChevronUp />}
              onPress={() => {
                if (isExpanded === undefined) setOwn(!open)
                onExpandedChange?.(!open)
              }}
            >
              {detailLabel}
              <span className="kui-sr-only">
                {" "}
                {open ? copy.stickyBar.collapse : copy.stickyBar.expand}
              </span>
            </Button>
          )}
          {onClear && (
            <Button
              variant="text"
              tone="danger"
              data-slot="sticky-bar-clear"
              onPress={onClear}
            >
              {clearLabel ?? copy.stickyBar.clear}
            </Button>
          )}
        </div>
      )}
      {hasDetail && (
        <div
          className="kui-sticky-fold"
          data-slot="sticky-bar-fold"
          data-open={open ? "" : undefined}
          inert={!open}
        >
          <div className="kui-sticky-fold-in">
            <WillRemove.Provider value={willRemove}>
              <ul
                ref={list}
                id={listId}
                aria-label={copy.stickyBar.list}
                className="kui-sticky-list"
              >
                {detail}
              </ul>
            </WillRemove.Provider>
          </div>
        </div>
      )}
      <div className="kui-sticky-foot">
        {hasSummary && (
          <p className="kui-sticky-sum" data-slot="sticky-bar-summary">
            <span className="kui-sticky-total">
              {label !== undefined && <span>{label}</span>}
              {summaryValue !== undefined && (
                <strong className="kui-sticky-value">{summaryValue}</strong>
              )}
            </span>
            {summaryNote && (
              <span className="kui-sticky-note">{summaryNote}</span>
            )}
          </p>
        )}
        <ButtonGroup>{lockOthers(children)}</ButtonGroup>
      </div>
    </div>
  )
}

/** 아래 고정 막대 — 합계와 주 동작을 늘 보인다. changed를 주면 저장 막대(60+) */
export function StickyBar(props: StickyBarProps) {
  const copy = useCopy()
  const { changed } = props
  const isShown = changed === undefined || changed > 0
  // 나타날 때 한 번만 읽는다(05 50-8) — 늘 있는 자리에 처음 수만 적는다
  const [seen, setSeen] = useState(isShown)
  const [first, setFirst] = useState(0)
  if (seen !== isShown) {
    setSeen(isShown)
    setFirst(isShown ? (changed ?? 0) : 0)
  }
  return (
    <>
      {changed !== undefined && (
        <p role="status" className="kui-sr-only" data-slot="sticky-bar-status">
          {first > 0 ? copy.stickyBar.changed(first) : ""}
        </p>
      )}
      {isShown && <Bar {...props} />}
    </>
  )
}
