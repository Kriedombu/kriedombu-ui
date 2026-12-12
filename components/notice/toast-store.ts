"use client"

// 토스트 저장소 하나(명세 50 공통 다) — 패키지 사본이 둘이어도 전역 열쇠로 하나만 둔다. 사본이 둘이면 개발 때 알린다
import { ToastQueue } from "@heroui/react"
import type { ReactNode } from "react"
import { UNSTABLE_ToastQueue as BaseQueue } from "react-aria-components/Toast"

import type { ScopeValue } from "../core/scope.tsx"

export type ToastKind = "success" | "danger" | "warning" | "info"
export type ToastOptions = {
  description?: ReactNode
  link?: { href: string; label: string }
  /** 닫힐 때까지 ms — 성공 · 정보 · 주의 3000, 위험 0(닫을 때까지) */
  timeout?: number
  onClose?: () => void
  /** 연 스코프의 밀도 — useNotify가 넣는다 */
  scope?: ScopeValue
}
export type ToastContent = {
  kind: ToastKind
  title: ReactNode
  ms: number
} & Pick<ToastOptions, "description" | "link" | "scope">

type Store = {
  queue: ToastQueue<ToastContent>
  /** 저장소를 만든 사본의 위치 — 고쳐서 다시 읽은 같은 파일(HMR)은 같은 위치라 사본으로 세지 않는다 */
  owner: string
  /** 그려진 Toaster들 — 첫 것만 그린다 */
  toasters: string[]
  listeners: Set<() => void>
}
const KEY = Symbol.for("kriedombu-ui.toast")
const ME = import.meta.url
const isDev = () =>
  process.env.NODE_ENV !== "production" && typeof window !== "undefined"
let warned = false

function store(): Store {
  const g = globalThis as unknown as Record<symbol, Store | undefined>
  const had = g[KEY]
  if (had) {
    if (had.owner !== ME && !warned && isDev()) {
      warned = true
      console.error(
        "kriedombu-ui: 패키지가 중복으로 로드되어 토스트 저장소를 나눠 씁니다. 피어로 하나만 설치해 주십시오."
      )
    }
    return had
  }
  return (g[KEY] = {
    queue: new ToastQueue<ToastContent>(),
    owner: ME,
    toasters: [],
    listeners: new Set(),
  })
}

export const toastQueue = () => store().queue

/** Toaster가 저를 적는다 — 둘이면 개발 때 알린다 */
export function registerToaster(id: string) {
  const s = store()
  s.toasters.push(id)
  if (s.toasters.length > 1 && isDev())
    console.error(
      "kriedombu-ui: <Toaster />가 둘 이상입니다. 앱 루트에 하나만 두십시오."
    )
  s.listeners.forEach((l) => l())
  return () => {
    s.toasters.splice(s.toasters.indexOf(id), 1)
    s.listeners.forEach((l) => l())
  }
}
export const firstToaster = (): string | undefined => store().toasters[0]
export const subscribeToasters = (l: () => void) => {
  const s = store()
  s.listeners.add(l)
  return () => {
    s.listeners.delete(l)
  }
}

/** 앞의 몇 개만 나가는 모션을 한다 — 뒤에 숨은 것까지 하면 백 개에서 화면이 멎고 웹킷은 React의 겹친 갱신 한도(50)에 걸린다(실측) */
const ANIMATED = 10
export function closeToasts(keys: readonly string[]) {
  const { queue } = store()
  const now = queue.visibleToasts.map((t) => t.key)
  for (const key of keys)
    if (now.indexOf(key) < ANIMATED) queue.close(key)
    else BaseQueue.prototype.close.call(queue.getQueue(), key)
}

const show = (
  kind: ToastKind,
  title: ReactNode,
  { description, link, timeout, onClose, scope }: ToastOptions = {}
) =>
  // 서버의 전역은 요청끼리 나눠 쓰므로 담지 않는다
  typeof window === "undefined"
    ? ""
    : store().queue.add(
        {
          kind,
          title,
          description,
          link,
          scope,
          ms: timeout ?? (kind === "danger" ? 0 : 3000),
        },
        // 시계는 토스트 안의 남은 시간 진행 바 하나 — 큐의 시계는 끈다
        { timeout: 0, onClose }
      )

/** 컴포넌트 밖에서도 호출한다 — 앱의 기본 밀도 */
export const notify = {
  success: (title: ReactNode, o?: ToastOptions) => show("success", title, o),
  danger: (title: ReactNode, o?: ToastOptions) => show("danger", title, o),
  warning: (title: ReactNode, o?: ToastOptions) => show("warning", title, o),
  info: (title: ReactNode, o?: ToastOptions) => show("info", title, o),
  close: (key: string) => store().queue.close(key),
  clear: () => closeToasts(store().queue.visibleToasts.map((t) => t.key)),
}
