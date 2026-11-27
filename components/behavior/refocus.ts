// 초점 되돌리기(명세 102) — 원본 대런 웹 · 어드민 confirm.tsx. 창은 role이 아니라 data-slot으로 본다(토스트는 창이 아니다)
/** 화면을 덮는 창 — 서랍 · 시트 · 입력 창도 */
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

/** 앱이 초점을 옮기는 중인 수 — 창이 연 단추로 돌려주는 초점이 빼앗지 않게 한다 */
let moving = 0
export const isMovingFocus = () => moving > 0

/** 본문 — 초점이 갈 곳을 잃었을 때 */
export const focusMain = () => main()?.focus()

/**
 * 창이 닫힌 뒤 연 자리로 초점. overlay를 주면 그 창이 사라지기만 기다린다(창 위의 창 — 05 60-18).
 * 연 자리가 사라졌으면 본문으로. react-aria가 되돌리는 동작에 밀리지 않게 다음 프레임에 한 번 더 본다
 */
export function refocusAfterOverlay(
  opener: HTMLElement | null | undefined,
  overlay?: Element | null
): void {
  let tries = 0
  moving++
  const target = () => (opener?.isConnected ? opener : main())
  const stillOpen = () =>
    overlay ? overlay.isConnected : Boolean(document.querySelector(OVERLAYS))
  requestAnimationFrame(function tick() {
    if (stillOpen() && tries++ < 60) {
      requestAnimationFrame(tick)
      return
    }
    target()?.focus()
    requestAnimationFrame(() => {
      const el = target()
      if (el && document.activeElement !== el && tries++ < 64) el.focus()
      moving--
    })
  })
}
