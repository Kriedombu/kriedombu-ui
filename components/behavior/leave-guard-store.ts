"use client"

// 떠날 때 안내의 저장소와 훅(명세 61 · 대런 웹 kit/leave-guard.tsx). 창은 overlay/LeaveGuard가 그린다
// 처음 바뀌면 같은 주소로 기록 한 칸(__leaveGuard)을 더해 두고, 안내가 꺼지면 걷는다 — 그 popstate는 라우터에 넘기지 않는다
import { useEffect, useRef, type RefObject } from "react"

const MARK = "__leaveGuard"
type Guard = { dirty: () => boolean; reset: () => void }
export type NavigateMode = "push" | "replace"
export type Navigate = (href: string, mode: NavigateMode) => void

const guards = new Set<Guard>()
let armed = false
let navigate: Navigate = (href, mode) =>
  mode === "replace" ? location.replace(href) : location.assign(href)
let asking: { go: () => void; stay?: () => void } | null = null
/** 처리 중인 창이 있으면 뒤로 가기를 막는다(05 50-6) */
let locks = 0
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

/** 바뀐 것이 있는 폼이 하나라도 있나 */
export const anyDirty = () => [...guards].some((g) => g.dirty())
const resetAll = () => guards.forEach((g) => g.reset())

function walkBack(then?: () => void) {
  if (!armed) return then?.()
  armed = false
  let done = false
  const finish = () => {
    if (done) return
    done = true
    window.removeEventListener("popstate", swallow, true)
    then?.()
  }
  const swallow = (e: PopStateEvent) => {
    e.stopImmediatePropagation()
    finish()
  }
  window.addEventListener("popstate", swallow, true)
  history.back()
  setTimeout(finish, 1000)
}

function arm() {
  if (armed) return
  try {
    history.pushState({ ...history.state, [MARK]: true }, "", location.href)
    armed = true
  } catch {
    // 기록을 못 더함 — 뒤로 가기는 묻지 않는다(링크 · 새로고침은 그대로)
  }
}

/** 떠나기 — 바뀐 것이 있으면 묻고, 없으면 바로 */
export function requestLeave(go: () => void) {
  if (!anyDirty()) return go()
  asking = {
    go: () => {
      resetAll()
      go()
    },
  }
  emit()
}

/** 앱 안 이동 — 더해 둔 기록 칸 위면 replace */
export function leaveTo(href: string) {
  if (armed) {
    armed = false
    navigate(href, "replace")
  } else navigate(href, "push")
}

/** 「계속 입력」 */
export function stayHere() {
  const stay = asking?.stay
  asking = null
  emit()
  stay?.()
}
/** 「떠나기」 */
export function goAway() {
  const go = asking?.go
  asking = null
  emit()
  go?.()
}

/** 처리 중인 동안 뒤로 가기를 막는다 — 창이 켜고 끈다 */
export function lockLeave() {
  locks++
  arm()
  return () => {
    locks--
    if (!locks && !anyDirty()) walkBack()
  }
}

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
    const url = new URL(a.href, location.href)
    if (url.origin !== location.origin) return
    // 같은 주소(해시만) — 떠나지 않는다
    if (url.pathname === location.pathname && url.search === location.search)
      return
    const href = url.pathname + url.search + url.hash
    if (!anyDirty()) {
      if (!armed) return
      e.preventDefault()
      e.stopPropagation()
      leaveTo(href)
      return
    }
    e.preventDefault()
    e.stopPropagation()
    requestLeave(() => leaveTo(href))
  }
  const onPop = () => {
    const here = (history.state as Record<string, unknown> | null)?.[MARK]
    if (!armed || here) return
    armed = false
    if (locks) return arm()
    if (!anyDirty()) return history.back()
    // 안내는 하나만 — 이미 묻는 중이면 기록만 되돌린다
    if (asking) return arm()
    asking = {
      go: () => {
        resetAll()
        history.back()
      },
      stay: arm,
    }
    emit()
  }
  window.addEventListener("click", onClick, true)
  window.addEventListener("popstate", onPop)
  return () => {
    window.removeEventListener("click", onClick, true)
    window.removeEventListener("popstate", onPop)
  }
}

type TextField = HTMLInputElement | HTMLTextAreaElement
const isText = (el: unknown): el is TextField =>
  el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement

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
  const key = fields?.join("\n")

  useEffect(() => {
    let cleared = false
    const form = formRef?.current ?? null
    const els = () =>
      (key ?? "")
        .split("\n")
        .map((n) => form?.elements.namedItem(n))
        .filter(isText)
    const g: Guard = {
      dirty: () =>
        !cleared &&
        (form
          ? form.isConnected && els().some((el) => el.value !== el.defaultValue)
          : dirtyRef.current),
      reset: () => {
        cleared = true
      },
    }
    guard.current = g
    guards.add(g)
    const onInput = (e: Event) => {
      const t = e.target as Partial<TextField> | null
      if (!t?.name || !(key ?? "").split("\n").includes(t.name)) return
      cleared = false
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
    if (isDirty) arm()
    else if (!anyDirty()) walkBack()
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
