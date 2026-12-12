// 포커스 되돌리기(명세 102) — 원본 대런 웹 · 어드민 confirm.tsx. 오버레이는 role이 아니라 data-slot으로 본다(토스트는 오버레이가 아니다)
/** 화면을 덮는 오버레이 — 드로어 · 시트 · 입력 다이얼로그도 */
export const OVERLAY_SLOTS = [
  "confirm-dialog",
  "form-dialog",
  "drawer",
  "bottom-sheet",
] as const
const OVERLAYS = OVERLAY_SLOTS.map((s) => `[data-slot="${s}"]`).join(",")

/** 열린 메뉴가 다 닫힌 뒤에 fn(20프레임까지). 돌려준 함수로 취소 */
export function afterMenusClose(fn: () => void): () => void {
  let tries = 0
  let raf = requestAnimationFrame(function tick() {
    if (!document.querySelector('[role="menu"]') || tries++ > 20) fn()
    else raf = requestAnimationFrame(tick)
  })
  return () => cancelAnimationFrame(raf)
}

const main = () =>
  document.getElementById("main") ?? document.querySelector<HTMLElement>("main")

/** 앱이 호출한 되돌림(refocusAfterOverlay)이 기다리는 수 — 오버레이가 스스로 돌려주는 포커스가 앞지르지 않게 한다 */
let moving = 0
export const isMovingFocus = () => moving > 0

/** 본문 — 포커스가 갈 곳을 잃었을 때 */
export const focusMain = () => main()?.focus()

const usable = (el: HTMLElement | null | undefined): el is HTMLElement =>
  Boolean(el?.isConnected && el.checkVisibility?.() !== false)
const isLost = () => {
  const a = document.activeElement
  return !a || a === document.body
}

/** 사람이 움직인 신호 — 되돌림을 기다리는 동안 생긴 클릭 · 키 · 입력 */
const USER_EVENTS = [
  "pointerdown",
  "mousedown",
  "touchstart",
  "keydown",
  "beforeinput",
] as const

/** 연 버튼이 나중에 사라져도(목록이 다시 그려짐) 포커스를 잃지 않게 보는 동안 — 약 3초(대런 어드민 payments-list) */
const WATCH_FRAMES = 180

export type GiveBack = {
  /** 이 오버레이가 문서에서 빠지기를 기다린다(null이면 기다리지 않음). 주지 않으면 뜬 오버레이(오버레이 슬롯)가 다 없어지기를 — 60프레임까지(05 60·70-18) */
  overlay?: Element | null
  /** 갈 위치 — 그때 고른다. 쓸 수 없으면 본문 */
  target: () => HTMLElement | null | undefined
  /** react-aria가 오버레이가 열릴 때 기억했다가 돌려주는 위치 — 포커스가 거기 있으면(사람이 움직이지 않았으면) 되돌림이 맡은 것으로 본다 */
  restored?: HTMLElement | null
  /** 연 위치 — 닫힌 뒤 3초 안에 사라지면 포커스를 잃지 않게 본다 */
  watch?: HTMLElement | null
  /** 앱이 호출함 — 오버레이가 스스로 돌려주는 포커스보다 앞선다 */
  isApp?: boolean
}

/**
 * 오버레이가 닫힌 뒤 포커스를 한 번 준다(56-59 · 앱 · 61 · 66이 함께 쓰는 하나의 길 — 05 「동작」 102).
 * 그사이 사람이나 앱이 포커스를 옮겼으면 빼앗지 않는다(05 56). 다음 프레임에는 포커스를 잃었을 때만 한 번 더 준다 —
 * react-aria가 돌려주는 동작은 오버레이가 빠진 첫 프레임에 우리 뒤에 오고, 그때 포커스가 body가 아니면 아무것도 하지 않는다
 */
export function giveFocusBack({
  overlay,
  target,
  restored,
  watch,
  isApp = false,
}: GiveBack): void {
  if (isApp) moving++
  // 앱이 호출한 때 포커스가 있던 위치 — 그대로면 앱이 맡은 위치다
  const from = isApp ? document.activeElement : null
  let acted = false
  const onUser = () => {
    acted = true
  }
  for (const e of USER_EVENTS) window.addEventListener(e, onUser, true)
  const done = () => {
    for (const e of USER_EVENTS) window.removeEventListener(e, onUser, true)
    if (isApp) moving--
  }
  const isGone = () =>
    overlay === undefined
      ? !document.querySelector(OVERLAYS)
      : !overlay?.isConnected
  /** 포커스가 되돌림이 맡을 것인가 — 잃음 · 본문 · 닫힌 오버레이 안 · 사람이 움직이지 않았는데 react-aria가 돌려준 위치 · 호출한 때 그대로 · 남은 오버레이 안 */
  const isOurs = () => {
    const a = document.activeElement
    if (!a || a === document.body || a.id === "main") return true
    if (overlay?.contains(a)) return true
    if (acted) return false
    return (
      a === restored || (isApp && a === from) || Boolean(a.closest(OVERLAYS))
    )
  }
  const place = () => {
    const to = target()
    if (usable(to)) to.focus()
    else focusMain()
  }
  let n = 0
  requestAnimationFrame(function wait() {
    if (!isGone() && n++ < 60) {
      requestAnimationFrame(wait)
      return
    }
    // 오버레이가 스스로 돌려주는 것보다 앱이 호출한 것이 앞선다
    if (!isApp && isMovingFocus()) return done()
    if (isOurs()) place()
    requestAnimationFrame(() => {
      if (isLost()) place()
      done()
      if (!watch) return
      let k = 0
      requestAnimationFrame(function look() {
        if (isLost() && !watch.isConnected) return place()
        // 다른 곳으로 옮겼으면 그만 본다
        if (document.activeElement !== watch) return
        if (k++ < WATCH_FRAMES) requestAnimationFrame(look)
      })
    })
  })
}

/**
 * 오버레이가 닫힌 뒤 연 위치로 포커스(앱이 호출). overlay를 주면 그 오버레이가 사라지기만 기다린다(오버레이 위의 오버레이 — 05 60·70-18).
 * 연 위치가 사라졌으면 본문으로. 그사이 사람이 옮긴 포커스는 빼앗지 않는다
 */
export function refocusAfterOverlay(
  opener: HTMLElement | null | undefined,
  overlay?: Element | null
): void {
  giveFocusBack({
    overlay: overlay ?? undefined,
    target: () => (opener?.isConnected ? opener : main()),
    isApp: true,
  })
}
