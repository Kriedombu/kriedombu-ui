// 고스트 클릭 막기(결정 186) — 같은 연속 클릭(더블클릭)의 둘째 누름이 첫 누름과 다른 컨트롤에 떨어지면 그 누름을 통째로 삼킨다.
// 꼴: 첫 누름이 제 자리의 것을 바꾼다(창이 닫힘 · 단추가 사라짐 · 창이 열려 덮음 · 자리가 밀림) → 사람의 더블클릭 간격 안에
//   둘째 누름이 그 자리에 새로 온 것(닫힌 창 아래 줄의 단추 · 맨 위로 단추 아래 본문)을 누른다.
//   서버가 사람의 더블클릭 간격보다 빨리 답하면 처리 중 잠금(UC-39-08)으로는 막지 못한다 — 잠긴 단추가 이미 없다.
// 근거: Google 「Creating Fast Buttons for Mobile Web Applications」의 click buster — 문서 캡처 단계에서 누른 자리 근처 ·
//   짧은 시간 안의 클릭을 다른 처리보다 먼저 막는다(Dart ClickBuster.dart · PageSpeed ghost_click_buster.js).
//   연속 클릭의 잣대는 운영 체제의 더블클릭 판정과 같게 — 시간 500ms(Windows GetDoubleClickTime 기본) · 거리 4px(SM_CXDOUBLECLK) ·
//   터치는 25px(click buster). pointerdown의 detail은 0이라(Pointer Events — click 수는 click · mousedown에만) 시간 · 거리를 직접 잰다.
// 같은 컨트롤을 두 번 누르는 더블클릭(글 고르기 · 처리 중 단추 다시 누름)은 그대로 지나간다. 키보드는 보지 않는다.
// 시간은 performance.now — 시험이 쥔 시계(page.clock)로 두 누름 사이를 정할 수 있다

const MULTI_MS = 500
const SLOP = { mouse: 4, pen: 4, touch: 25 } as Record<string, number>

/** 누를 수 있는 것 — 누름이 떨어진 요소에서 가장 가까운 컨트롤 */
const CONTROL = [
  "button",
  "a[href]",
  "input",
  "select",
  "textarea",
  "summary",
  "label",
  '[role="button"]',
  '[role="link"]',
  '[role="menuitem"]',
  '[role="menuitemradio"]',
  '[role="menuitemcheckbox"]',
  '[role="option"]',
  '[role="tab"]',
  '[role="checkbox"]',
  '[role="radio"]',
  '[role="switch"]',
  '[role="slider"]',
  '[role="gridcell"]',
  '[role="row"]',
  "[tabindex]",
].join(",")

const controlOf = (t: EventTarget | null): Element | null =>
  t instanceof Element ? t.closest(CONTROL) : null

/** 삼킬 것 — 둘째 누름이 내는 사건 모두(react-aria usePress는 pointer, 초점 · 글 고르기는 mouse, 링크 · 앱 처리는 click) */
const SWALLOW = [
  "pointerdown",
  "mousedown",
  "pointerup",
  "mouseup",
  "click",
  "dblclick",
] as const

type Press = { x: number; y: number; at: number; control: Element }

let installs = 0
let stop: (() => void) | null = null

function install(): () => void {
  let last: Press | null = null
  /** 삼키는 중인 누름(pointerId) — 그 누름의 dblclick까지 */
  let eating: number | null = null
  let eatUntil = 0

  const swallow = (e: Event) => {
    e.preventDefault()
    e.stopImmediatePropagation()
  }
  const onDown = (e: PointerEvent) => {
    if (!e.isPrimary || e.button !== 0) return
    const now = performance.now()
    const control = controlOf(e.target)
    const prev = last
    const slop = SLOP[e.pointerType] ?? SLOP.mouse
    if (
      prev &&
      now - prev.at <= MULTI_MS &&
      Math.hypot(e.clientX - prev.x, e.clientY - prev.y) <= slop &&
      control !== prev.control
    ) {
      // 연속 클릭이 이어지는 동안(셋째 누름도) 같은 첫 컨트롤을 잣대로 둔다
      last = { ...prev, x: e.clientX, y: e.clientY, at: now }
      eating = e.pointerId
      eatUntil = now + MULTI_MS
      swallow(e)
      return
    }
    eating = null
    last = control ? { x: e.clientX, y: e.clientY, at: now, control } : null
  }
  // 삼키는 동안(이 누름의 dblclick까지 · 길어야 500ms) 오는 사건은 모두 이 누름의 것이다 — 다음 누름은 onDown이 새로 가른다.
  // pointerId로 가르지 않는다: click · dblclick이 PointerEvent인지 · 그 pointerId가 무엇인지는 엔진마다 다르다
  const onOther = (e: Event) => {
    if (eating === null) return
    if (performance.now() > eatUntil) {
      eating = null
      return
    }
    swallow(e)
    if (e.type === "dblclick") eating = null
  }
  window.addEventListener("pointerdown", onDown, true)
  for (const type of SWALLOW)
    if (type !== "pointerdown") window.addEventListener(type, onOther, true)
  return () => {
    window.removeEventListener("pointerdown", onDown, true)
    for (const type of SWALLOW)
      if (type !== "pointerdown")
        window.removeEventListener(type, onOther, true)
  }
}

/**
 * 고스트 클릭 막기를 켠다 — 문서에 하나(여럿이 불러도 하나 · 마지막이 끄면 꺼짐). 돌려준 함수로 끈다.
 * AriaRouter(NextRouter)가 레이아웃 효과에서 부른다 — 다른 전역 누름 듣개(떠날 때 안내 · 초점 되돌리기)보다 먼저 듣게
 */
export function guardGhostClicks(): () => void {
  if (typeof window === "undefined") return () => {}
  if (!installs++) stop = install()
  let on = true
  return () => {
    if (!on) return
    on = false
    if (!--installs) {
      stop?.()
      stop = null
    }
  }
}
