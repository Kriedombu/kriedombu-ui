"use client"

import { useMemo, type ReactNode } from "react"

import { useScope } from "../core/scope.tsx"
import { notify, type ToastOptions } from "./toast-store.ts"

/** 컴포넌트 안에서 — 연 스코프의 밀도 · radius · 테마를 물려받는 notify(05 50-11 · 50-1) */
export function useNotify(): typeof notify {
  const scope = useScope()
  return useMemo(() => {
    const o = (x?: ToastOptions): ToastOptions => ({ scope, ...x })
    return {
      success: (t: ReactNode, x?: ToastOptions) => notify.success(t, o(x)),
      danger: (t: ReactNode, x?: ToastOptions) => notify.danger(t, o(x)),
      warning: (t: ReactNode, x?: ToastOptions) => notify.warning(t, o(x)),
      info: (t: ReactNode, x?: ToastOptions) => notify.info(t, o(x)),
      close: notify.close,
      clear: notify.clear,
    }
  }, [scope])
}
