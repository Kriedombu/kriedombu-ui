"use client"

// 떠날 때 안내의 저장소와 훅(명세 61 · 대런 웹 kit/leave-guard.tsx). 창은 overlay/LeaveGuard가 그린다
// 처음 바뀌면 같은 주소로 기록 한 칸(__leaveGuard)을 더해 두고, 안내가 꺼지면 걷는다 — 그 popstate는 라우터에 넘기지 않는다
import { useEffect, useRef, type RefObject } from "react"

import { afterMenusClose } from "./refocus.ts"

const MARK = "__leaveGuard"
type Guard = { dirty: () => boolean; reset: () => void }
export type NavigateMode = "push" | "replace"
export type Navigate = (href: string, mode: NavigateMode) => void

const guards = new Set<Guard>()
/** 더해 둔 칸 — 그 칸의 주소를 함께 둔다(화면이 옮겨졌으면 없는 것으로 본다) */
let mark: { at: string; hash: string } | null = null
let navigate: Navigate = (href, mode) =>
  mode === "replace" ? location.replace(href) : location.assign(href)
let asking: { go: () => void } | null = null
/** 「계속 입력」 뒤 초점이 갈 자리 — 누른 링크 · 마지막 칸 */
let askedFrom: HTMLElement | null = null
/** 처리 중인 창이 있으면 뒤로 가기를 막는다(05 50-6) */
let locks = 0
/** 다른 안내(입력 창의 「이 창을 닫으시겠습니까?」)가 떠 있다 — 안내는 하나만 */
let holds = 0
/** 마지막으로 초점이 있던 칸 */
let lastField: HTMLElement | null = null
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())

export const subscribeLeave = (l: () => void) => {
  listeners.add(l)
  return () => {
    listeners.delete(l)
  }
}
export const isAsking = () => asking !== null
export const setNavigate = (fn: Navigate) => {
  navigate = fn
}
export const leaveOpener = () => askedFrom

/** 바뀐 것이 있는 폼이 하나라도 있나 */
export const anyDirty = () => [...guards].some((g) => g.dirty())
const resetAll = () => guards.forEach((g) => g.reset())

const at = () => location.pathname + location.search
const isArmed = () => {
  if (mark && mark.at !== at()) mark = null
  return mark !== null
}
const onMark = () =>
  Boolean((history.state as Record<string, unknown> | null)?.[MARK])

/** 걷는 중 — 그동안 온 일은 걷은 뒤에 */
let walking: (() => void)[] | null = null

function walkBack(then?: () => void) {
  if (walking) {
    if (then) walking.push(then)
    return
  }
  const m = isArmed() ? mark : null
  mark = null
  // 같은 화면의 해시로 옮겨 가 있으면 걷지 않는다 — 뒤로 가면 그 해시가 풀린다
  if (!m || location.hash !== m.hash) return then?.()
  walking = then ? [then] : []
  let done = false
  const finish = () => {
    if (done) return
    done = true
    window.removeEventListener("popstate", swallow, true)
    const after = walking ?? []
    walking = null
    for (const fn of after) fn()
  }
  let restoring = false
  const swallow = (e: PopStateEvent) => {
    e.stopImmediatePropagation()
    // 걷는 사이 앱이 먼저 옮겼다(더한 칸에 닿음) — 앞으로 되돌린다
    if (!restoring && onMark()) {
      restoring = true
      history.forward()
    } else finish()
  }
  window.addEventListener("popstate", swallow, true)
  history.back()
  setTimeout(finish, 1000)
}

function arm() {
  if (walking) {
    walking.push(() => {
      if (anyDirty() || locks) arm()
    })
    return
  }
  if (isArmed()) return
  try {
    // 앞으로 가기로 남은 칸에 다시 닿아 있으면 더하지 않는다
    if (!onMark())
      history.pushState({ ...history.state, [MARK]: true }, "", location.href)
    mark = { at: at(), hash: location.hash }
  } catch {
    // 기록을 못 더함 — 뒤로 가기는 묻지 않는다(링크 · 새로고침은 그대로)
  }
}

function ask(go: () => void, opener: HTMLElement | null) {
  asking = {
    go: () => {
      resetAll()
      go()
    },
  }
  askedFrom = opener
  emit()
}
const active = () => {
  const a = document.activeElement
  return a instanceof HTMLElement && a !== document.body ? a : null
}

/** 떠나기 — 바뀐 것이 있으면 묻고, 없으면 바로. 메뉴에서 부르면 메뉴가 다 닫힌 뒤 묻는다 */
export function requestLeave(go: () => void) {
  // 안내 창이 없는 앱에서 이동이 막히지 않게
  if (!anyDirty() || !listeners.size) return go()
  afterMenusClose(() =>
    // 메뉴가 닫히며 초점을 연 단추로 돌려준 다음
    requestAnimationFrame(() => ask(go, active() ?? lastField))
  )
}

/** 앱 안 이동 — 더해 둔 기록 칸 위면 replace */
export function leaveTo(href: string) {
  if (walking) {
    walking.push(() => leaveTo(href))
  } else if (isArmed()) {
    mark = null
    navigate(href, "replace")
  } else navigate(href, "push")
}

/** 「계속 입력」 — 빠진 기록 칸을 다시 더한다 */
export function stayHere() {
  asking = null
  emit()
  if (anyDirty()) arm()
}
/** 「떠나기」 */
export function goAway() {
  const go = asking?.go
  asking = null
  askedFrom = null
  emit()
  go?.()
}

/** 다른 안내가 떠 있는 동안 — 뒤로 가기에 안내를 겹치지 않는다 */
export function holdAsk() {
  holds++
  return () => {
    holds--
  }
}

/** 처리 중인 동안 뒤로 가기를 막는다 — 창이 켜고 끈다 */
export function lockLeave() {
  locks++
  arm()
  const stop = watchPop()
  return () => {
    locks--
    if (!locks && !anyDirty()) walkBack()
    stop()
  }
}

const onPop = () => {
  // 더한 칸에 (앞으로) 닿음
  if (onMark()) {
    if (anyDirty() || locks) mark = { at: at(), hash: location.hash }
    return
  }
  // 같은 화면의 해시 이동은 떠나는 것이 아니다
  if (!isArmed() || location.hash !== mark?.hash) return
  mark = null
  if (locks) return arm()
  if (!anyDirty()) return history.back()
  // 안내는 하나만 — 이미 묻는 중이면 기록만 되돌린다
  if (asking || holds) return arm()
  const a = active()
  ask(
    () => {
      // 묻는 동안 앞으로 가기로 더한 칸에 닿아 있을 수 있다
      if (isArmed()) {
        mark = null
        history.go(-2)
      } else history.back()
    },
    a && isField(a) ? a : lastField
  )
}
let pops = 0
function watchPop() {
  if (!pops++) window.addEventListener("popstate", onPop)
  return () => {
    if (!--pops) window.removeEventListener("popstate", onPop)
  }
}

const isField = (el: Element) =>
  el.matches(
    'input, textarea, select, [contenteditable="true"], [role="combobox"], [role="spinbutton"]'
  )

/** 링크 · 뒤로 가기를 본다 — LeaveGuard가 한 번 부른다 */
export function watchLeave() {
  const onClick = (e: MouseEvent) => {
    if (
      e.defaultPrevented ||
      e.button !== 0 ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey
    )
      return
    const a = (e.target as Element | null)?.closest?.("a[href]")
    if (!(a instanceof HTMLAnchorElement)) return
    if ((a.target && a.target !== "_self") || a.hasAttribute("download")) return
    // 메뉴 항목은 react-aria가 이동을 부른다 — AriaRouter의 requestLeave가 묻는다
    if (a.closest('[role="menu"]')) return
    const url = new URL(a.href, location.href)
    if (url.origin !== location.origin) return
    // 같은 주소(해시만) — 떠나지 않는다
    if (url.pathname === location.pathname && url.search === location.search)
      return
    const href = url.pathname + url.search + url.hash
    if (!anyDirty()) {
      if (!isArmed()) return
      e.preventDefault()
      e.stopPropagation()
      leaveTo(href)
      return
    }
    e.preventDefault()
    e.stopPropagation()
    ask(() => leaveTo(href), a)
  }
  const onFocus = (e: FocusEvent) => {
    const el = e.target
    if (
      el instanceof HTMLElement &&
      isField(el) &&
      !el.closest('[data-slot="leave-guard"]')
    )
      lastField = el
  }
  window.addEventListener("click", onClick, true)
  document.addEventListener("focusin", onFocus)
  const stop = watchPop()
  return () => {
    window.removeEventListener("click", onClick, true)
    document.removeEventListener("focusin", onFocus)
    stop()
  }
}

type TextField = HTMLInputElement | HTMLTextAreaElement
const isText = (el: unknown): el is TextField =>
  el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement
/** 칸 하나가 처음 값과 다른가 — 체크 · 라디오는 켜짐, 선택 칸은 보기 */
function isChanged(el: Element | RadioNodeList | null): boolean {
  if (el instanceof RadioNodeList)
    return [...el].some((x) => x instanceof Element && isChanged(x))
  if (el instanceof HTMLInputElement && /^(checkbox|radio)$/.test(el.type))
    return el.checked !== el.defaultChecked
  if (el instanceof HTMLSelectElement)
    return [...el.options].some((o) => o.selected !== o.defaultSelected)
  return isText(el) && el.value !== el.defaultValue
}

export type UseLeaveGuardOptions =
  | {
      /** 칸 값이 defaultValue와 다르면 바뀜 */
      formRef: RefObject<HTMLFormElement | null>
      fields: readonly string[]
      isDirty?: undefined
    }
  | {
      /** 조절된 폼 */
      isDirty: boolean
      formRef?: undefined
      fields?: undefined
    }

export function useLeaveGuard(options: UseLeaveGuardOptions) {
  const { formRef, fields, isDirty } = options
  const guard = useRef<Guard | null>(null)
  const dirtyRef = useRef(false)
  const cleared = useRef(false)
  const key = fields?.join("\n")

  useEffect(() => {
    cleared.current = false
    const form = formRef?.current ?? null
    const names = (key ?? "").split("\n")
    const g: Guard = {
      dirty: () =>
        !cleared.current &&
        (form
          ? form.isConnected &&
            names.some((n) => isChanged(form.elements.namedItem(n)))
          : dirtyRef.current),
      reset: () => {
        cleared.current = true
      },
    }
    guard.current = g
    guards.add(g)
    const onInput = (e: Event) => {
      const t = e.target as Partial<TextField> | null
      if (!t?.name || !names.includes(t.name)) return
      cleared.current = false
      if (g.dirty()) arm()
      else if (!anyDirty()) walkBack()
    }
    const onUnload = (e: BeforeUnloadEvent) => {
      if (!g.dirty()) return
      e.preventDefault()
      e.returnValue = ""
    }
    form?.addEventListener("input", onInput)
    window.addEventListener("beforeunload", onUnload)
    return () => {
      guards.delete(g)
      if (guard.current === g) guard.current = null
      form?.removeEventListener("input", onInput)
      window.removeEventListener("beforeunload", onUnload)
    }
  }, [formRef, key])

  // 조절된 폼 — 바뀜이 켜지고 꺼질 때
  useEffect(() => {
    if (isDirty === undefined) return
    dirtyRef.current = isDirty
    if (isDirty) {
      // 저장(clear) 뒤 다시 바뀌면 다시 묻는다
      cleared.current = false
      arm()
    } else if (!anyDirty()) walkBack()
  }, [isDirty])

  return {
    /** 저장 뒤 그 화면에 머묾 — 안내를 끄고 더해 둔 칸을 걷는다 */
    clear: () => {
      guard.current?.reset()
      if (!anyDirty()) walkBack()
    },
    /** 안내만 끈다(문서를 새로 여는 길) */
    release: () => guard.current?.reset(),
    /** 저장 뒤 옮김(묻지 않음) */
    done: (href: string, mode: NavigateMode = "push", after?: () => void) => {
      guard.current?.reset()
      walkBack(() => {
        navigate(href, mode)
        after?.()
      })
    },
  }
}
