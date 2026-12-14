"use client"

// 64 Toast — 대런 웹 toaster.tsx(card) · 어드민 toaster.tsx(pill)
// 시계는 남은 시간 진행 바 하나(Web Animations — CSS의 동작 줄이기 규칙에 걸리지 않는다). 멈춤은 sync 한 자리에서 본다:
// 마우스가 위(hover 되는 기기) · 포커스가 안이면 보이는 것 모두, 창이 숨으면 전부. 넘쳐서 숨은 것은 시간이 간다
import { Toast } from "@heroui/react"
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
} from "react"

import { AppLink } from "../behavior/aria-router.tsx"
import { useReducedMotion } from "../behavior/use-reduced-motion.ts"
import { useCopy } from "../copy/copy-context.tsx"
import { domProps, type DomProps } from "../core/dom-props.ts"
import {
  scopeAttrs,
  useScope,
  type Density,
  type Radius,
} from "../core/scope.tsx"
import { StatusIcon } from "../status/StatusIcon.tsx"
import {
  closeToasts,
  firstToaster,
  registerToaster,
  subscribeToasters,
  toastQueue,
  type ToastContent,
} from "./toast-store.ts"

export type ToasterPlacement =
  "top" | "bottom" | "top start" | "top end" | "bottom start" | "bottom end"
export type ToasterProps = DomProps & {
  /** card 웹 · pill 어드민 */
  look?: "card" | "pill"
  placement?: ToasterPlacement
  /** 보이는 수 — card 3 · pill 2. 넘친 것은 뒤에 숨고 시간은 간다 */
  maxVisible?: number
}

type Timers = Map<string, Animation>

/** 같은 프레임에 끝난 것을 모아 닫는다 */
const done: string[] = []
function ended(id: string) {
  if (done.push(id) === 1) setTimeout(() => closeToasts(done.splice(0)), 0)
}

function Timer({
  id,
  ms,
  timers,
  sync,
}: {
  id: string
  ms: number
  timers: Timers
  sync: () => void
}) {
  const ref = useRef<HTMLSpanElement>(null)
  const spent = useRef(0)
  const still = useReducedMotion()
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const a = el.animate(
      still
        ? [{ opacity: 1 }, { opacity: 1 }]
        : [{ transform: "scaleX(1)" }, { transform: "scaleX(0)" }],
      { duration: ms, easing: "linear", fill: "forwards" }
    )
    a.currentTime = spent.current
    a.onfinish = () => ended(id)
    timers.set(id, a)
    sync()
    return () => {
      spent.current = Number(a.currentTime ?? 0)
      a.onfinish = null
      a.cancel()
      timers.delete(id)
    }
  }, [id, ms, still, timers, sync])
  return (
    <span className="kui-toast-track" aria-hidden="true">
      <span ref={ref} data-slot="toast-timer" className="kui-toast-timer" />
    </span>
  )
}

type Toasts = ReturnType<typeof toastQueue>["visibleToasts"]
const NO_TOASTS: Toasts = []
const appDefaults = () =>
  typeof document === "undefined" ? undefined : document.documentElement.dataset

/** @root 앱 루트에 하나 — 없으면 notify의 토스트가 뜨지 않는다(docs/getting-started.md 섹션 5 · check:usage ⑪) */
export function Toaster(props: ToasterProps) {
  const id = useId()
  const first = useSyncExternalStore(
    subscribeToasters,
    firstToaster,
    () => undefined
  )
  useEffect(() => registerToaster(id), [id])
  return first === undefined || first === id ? <Region {...props} /> : null
}

function Region({
  look = "card",
  placement = look === "pill" ? "top" : "bottom",
  maxVisible = look === "pill" ? 2 : 3,
  ...rest
}: ToasterProps) {
  const copy = useCopy()
  const scope = useScope()
  const queue = toastQueue()
  const region = useRef<HTMLDivElement>(null)
  const [timers] = useState<Timers>(() => new Map())
  /** 마우스가 토스트 영역 위 — 이벤트와 :hover가 둘 다 그럴 때만(파이어폭스는 누른 뒤 :hover가 늦고, 크롬은 움직이는 토스트가 잠깐 걸린다) */
  const over = useRef(false)
  const input = useRef<"key" | "pointer">("key")
  const before = useRef<HTMLElement | null>(null)
  const inside = useRef(false)
  const atBottom = placement.startsWith("bottom")

  const toasts = useSyncExternalStore(
    useCallback((l: () => void) => queue.subscribe(l), [queue]),
    () => queue.visibleToasts,
    () => NO_TOASTS
  )
  // 남는 것(실패)이 슬롯을 다 채우면 새것의 슬롯을 하나 더 — 실패가 가려지지 않는다(05 50-13)
  const stay = toasts.filter((t) => !t.content.ms).length
  const shown =
    stay >= maxVisible && toasts.length > stay ? maxVisible + 1 : maxVisible

  /** 멈춤과 높이를 한 번에 다시 본다 */
  const sync = useCallback(() => {
    const el = region.current
    const html = document.documentElement
    const isHidden = document.visibilityState === "hidden"
    html.toggleAttribute("data-page-hidden", isHidden)
    const held = Boolean(
      el &&
      (el.contains(document.activeElement) ||
        (over.current &&
          matchMedia("(hover: hover)").matches &&
          el.matches(":hover")))
    )
    for (const a of timers.values()) {
      const box = (a.effect as KeyframeEffect | null)?.target?.closest(
        '[data-slot="toast"]'
      )
      // 다 간 것은 건드리지 않는다 — 끝에서 멈췄다 다시 돌리면 처음부터 또 간다
      const end = Number(a.effect?.getComputedTiming().endTime)
      if (Number(a.currentTime) >= end) {
        if (a.playState === "paused") a.finish()
        continue
      }
      const stop = isHidden || (held && !box?.hasAttribute("data-hidden"))
      if (stop && a.playState === "running") a.pause()
      else if (!stop && a.playState === "paused") a.play()
    }
    // 맨 위로(10)가 비켜설 높이 — 아래에 뜰 때만
    let h = 0
    if (atBottom && el)
      for (const t of el.querySelectorAll<HTMLElement>(
        '[data-slot="toast"]:not([data-hidden]):not([data-exiting])'
      )) {
        const v = (n: string) => parseFloat(t.style.getPropertyValue(n)) || 0
        const isOpen = t.hasAttribute("data-expanded")
        const isFull = isOpen || t.hasAttribute("data-frontmost")
        h = Math.max(
          h,
          v(isOpen ? "--offset-expanded" : "--offset-collapsed") +
            v(isFull ? "--toast-height" : "--front-height")
        )
      }
    html.style.setProperty("--kui-toast-h", `${h}px`)
  }, [atBottom, timers])

  /** 포커스가 든 토스트가 사라졌다 — 다음 토스트는 HeroUI가, 없으면 들어오기 전 요소 → 본문(05 50-12) */
  const giveBack = useCallback(() => {
    inside.current = false
    if (input.current !== "key") return
    const a = document.activeElement
    if (a && a !== document.body) return
    const to = before.current?.isConnected
      ? before.current
      : (document.getElementById("main") ?? document.querySelector("main"))
    to?.focus()
  }, [])

  useEffect(() => {
    const html = document.documentElement
    const inRegion = (t: EventTarget | null) =>
      t instanceof Node && Boolean(region.current?.contains(t))
    // 마우스 · 터치로 누른 뒤 안에 남은 포커스를 푼다 — 크롬 터치는 click 뒤에 포커스가 들어온다(대런 웹 toaster.tsx:60)
    const release = () =>
      setTimeout(() => {
        const a = document.activeElement
        if (a instanceof HTMLElement && inRegion(a)) a.blur()
        sync()
      }, 0)
    let frame = 0
    const onPointer = (e: PointerEvent) => {
      over.current = e.pointerType !== "touch" && inRegion(e.target)
      if (!region.current) return
      sync()
      // 파이어폭스의 :hover는 이벤트보다 늦다 — 다음 프레임에 한 번 더
      if (!frame)
        frame = requestAnimationFrame(() => {
          frame = 0
          sync()
        })
    }
    const onDown = (e: PointerEvent) => {
      input.current = "pointer"
      onPointer(e)
    }
    let escaped = false
    const onKey = (e: KeyboardEvent) => {
      input.current = "key"
      escaped = e.key === "Escape"
      // react-aria의 F6은 영역이 늘 그려져 있을 때만 된다(토스트가 뜰 때 생기는 영역은 등록되지 않는다) — 여기서 옮긴다
      const el = region.current
      if (
        e.key !== "F6" ||
        e.altKey ||
        e.ctrlKey ||
        e.metaKey ||
        e.shiftKey ||
        !el ||
        el.contains(document.activeElement)
      )
        return
      e.preventDefault()
      e.stopImmediatePropagation()
      el.focus()
    }
    // 안의 링크를 누르면 닫는다 — 동작 줄이기에서는 바로 사라지므로 이동이 끝난 다음 차례에
    const onClick = (e: MouseEvent) => {
      const key = (e.target as Element | null)
        ?.closest?.("a")
        ?.closest("[data-toast-key]")
        ?.getAttribute("data-toast-key")
      if (key) setTimeout(() => toastQueue().close(key), 0)
    }
    // 키보드(Enter · Space)로 생긴 click은 detail 0 — 그 포커스는 그대로
    const onClickAfter = (e: MouseEvent) => {
      if (e.detail > 0) release()
    }
    const onFocusIn = (e: FocusEvent) => {
      if (!inRegion(e.target)) inside.current = false
      else {
        if (!inside.current && !inRegion(e.relatedTarget))
          before.current =
            e.relatedTarget instanceof HTMLElement ? e.relatedTarget : null
        inside.current = true
      }
      sync()
    }
    const onFocusOut = (e: FocusEvent) => {
      if (!inRegion(e.target)) return
      const box = (e.target as Element).closest('[data-slot="toast"]')
      setTimeout(() => {
        const isLost =
          escaped || !box?.isConnected || box.hasAttribute("data-exiting")
        if (inside.current && isLost && !inRegion(document.activeElement))
          giveBack()
        escaped = false
        sync()
      }, 0)
    }
    const onVisible = () => sync()
    const onLeave = () => {
      over.current = false
      sync()
    }
    document.addEventListener("click", onClick, true)
    document.addEventListener("click", onClickAfter)
    document.addEventListener("pointerup", release)
    document.addEventListener("pointerdown", onDown, true)
    document.addEventListener("pointerover", onPointer, true)
    document.addEventListener("pointermove", onPointer, true)
    html.addEventListener("mouseleave", onLeave)
    window.addEventListener("keydown", onKey, true)
    document.addEventListener("focusin", onFocusIn)
    document.addEventListener("focusout", onFocusOut)
    document.addEventListener("visibilitychange", onVisible)
    return () => {
      document.removeEventListener("click", onClick, true)
      document.removeEventListener("click", onClickAfter)
      document.removeEventListener("pointerup", release)
      document.removeEventListener("pointerdown", onDown, true)
      document.removeEventListener("pointerover", onPointer, true)
      document.removeEventListener("pointermove", onPointer, true)
      html.removeEventListener("mouseleave", onLeave)
      window.removeEventListener("keydown", onKey, true)
      document.removeEventListener("focusin", onFocusIn)
      document.removeEventListener("focusout", onFocusOut)
      document.removeEventListener("visibilitychange", onVisible)
    }
  }, [sync, giveBack])

  // 쌓임 · 펼침 · 닫힘이 바뀔 때마다 — 높이와 숨음은 HeroUI가 속성에 적는다
  useEffect(() => {
    const el = region.current
    sync()
    if (!el) {
      if (inside.current) giveBack()
      return
    }
    const mo = new MutationObserver(sync)
    mo.observe(el, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: [
        "data-hidden",
        "data-exiting",
        "data-expanded",
        "data-frontmost",
        "style",
      ],
    })
    return () => mo.disconnect()
  }, [toasts, sync, giveBack])

  return (
    <Toast.Provider<ToastContent>
      {...domProps(rest)}
      ref={region}
      queue={queue}
      placement={placement}
      maxVisibleToasts={shown}
      aria-label={copy.toast.region}
      data-look={look}
      data-print-hide=""
      className="kui-toast-region"
      {...(look === "pill" && { width: 360, gap: 8, isExpanded: true })}
    >
      {({ toast: t }) => {
        const c = t.content
        const app = appDefaults()
        const inner = (
          <>
            {c.ms > 0 && (
              <Timer id={t.key} ms={c.ms} timers={timers} sync={sync} />
            )}
            <Toast.Indicator className="kui-toast-icon">
              <StatusIcon kind={c.kind} size={16} />
            </Toast.Indicator>
            <Toast.Content className="kui-toast-content">
              <Toast.Title className="kui-toast-title">{c.title}</Toast.Title>
              {c.description && (
                <Toast.Description className="kui-toast-description">
                  {c.description}
                </Toast.Description>
              )}
              {c.link && (
                <AppLink
                  href={c.link.href}
                  data-slot="toast-link"
                  className="kui-toast-link"
                >
                  {c.link.label}
                  <span aria-hidden="true">→</span>
                </AppLink>
              )}
            </Toast.Content>
            <Toast.CloseButton
              aria-label={copy.toast.close}
              className="kui-toast-close"
            />
          </>
        )
        return (
          <Toast<ToastContent>
            toast={t}
            placement={placement}
            // 포털이라 컨텍스트가 끊긴다 — 연 스코프(useNotify) → Toaster의 스코프 → 앱 기본(05 50-11)
            {...scopeAttrs({
              ...scope,
              density: scope.density ?? (app?.density as Density | undefined),
              radius: scope.radius ?? (app?.radius as Radius | undefined),
              ...c.scope,
            })}
            data-toast-key={t.key}
            data-kind={c.kind}
            data-look={look}
            className="kui-toast"
          >
            {look === "pill" ? (
              <div className="kui-toast-pill">{inner}</div>
            ) : (
              inner
            )}
          </Toast>
        )
      }}
    </Toast.Provider>
  )
}
