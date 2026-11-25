"use client"

// 토스트 저장소 하나(명세 50 공통 다) — 패키지 사본이 둘이어도 전역 열쇠로 하나만 둔다. 사본이 둘이면 개발 때 알린다
import { ToastQueue } from "@heroui/react"
import type { ReactNode } from "react"

import type { ScopeValue } from "../core/scope.tsx"

export type ToastKind = "success" | "danger" | "warning" | "info"
export type ToastOptions = {
  description?: ReactNode
  link?: { href: string; label: string }
  /** 닫힐 때까지 ms — 성공 · 정보 · 주의 3000, 위험 0(닫을 때까지) */
  timeout?: number
  onClose?: () => void
  /** 연 구역의 밀도 — useNotify가 넣는다 */
  scope?: ScopeValue
}
export type ToastContent = {
  kind: ToastKind
  title: ReactNode
  ms: number
} & Pick<ToastOptions, "description" | "link" | "scope">

type Store = { queue: ToastQueue<ToastContent>; owner: symbol }
const KEY = Symbol.for("kriedombu-ui.toast")
const ME = Symbol("copy")

function store(): Store {
  const g = globalThis as unknown as Record<symbol, Store | undefined>
  const had = g[KEY]
  if (had) {
    if (
      had.owner !== ME &&
      process.env.NODE_ENV !== "production" &&
      typeof window !== "undefined"
    )
      console.error(
        "kriedombu-ui: 패키지가 두 벌 실려 토스트 저장소를 나눠 씁니다. 피어로 하나만 설치해 주십시오."
      )
    return had
  }
  return (g[KEY] = {
    queue: new ToastQueue<ToastContent>({ maxVisibleToasts: 3 }),
    owner: ME,
  })
}

export const toastQueue = () => store().queue

const show = (
  kind: ToastKind,
  title: ReactNode,
  { description, link, timeout, onClose, scope }: ToastOptions = {}
) =>
  store().queue.add(
    {
      kind,
      title,
      description,
      link,
      scope,
      ms: timeout ?? (kind === "danger" ? 0 : 3000),
    },
    // 시계는 토스트 안의 남은 시간 막대 하나 — 큐의 시계는 끈다
    { timeout: 0, onClose }
  )

/** 부품 밖에서도 부른다 — 앱의 기본 밀도 */
export const notify = {
  success: (title: ReactNode, o?: ToastOptions) => show("success", title, o),
  danger: (title: ReactNode, o?: ToastOptions) => show("danger", title, o),
  warning: (title: ReactNode, o?: ToastOptions) => show("warning", title, o),
  info: (title: ReactNode, o?: ToastOptions) => show("info", title, o),
  close: (key: string) => store().queue.close(key),
  clear: () => store().queue.clear(),
}
