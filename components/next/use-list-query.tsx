"use client"

// 목록 조건을 주소 쿼리 하나로(명세 101 · 웹 list-filters.tsx · 어드민 list-nav.ts를 합침)
// 필터 · 정렬 · 검색은 replace, 페이지 이동은 push(05 70-7) — 자리는 그대로(scroll: false)
import { createContext, useContext, useTransition, type ReactNode } from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"

import {
  hrefWith as href,
  type HrefOptions,
  type QueryChanges,
} from "../behavior/list-query.ts"
import { useNavBusy } from "../behavior/nav-busy.ts"

type Pending = { isPending: boolean; start: (fn: () => void) => void }
const PendingContext = createContext<Pending | null>(null)

/** 안의 조건 바꾸기가 같은 isPending을 본다 */
export function ListQueryProvider({ children }: { children: ReactNode }) {
  const [isPending, start] = useTransition()
  return (
    <PendingContext.Provider value={{ isPending, start }}>
      {children}
    </PendingContext.Provider>
  )
}

export type ListQueryOptions = Omit<HrefOptions, "keepPage"> & {
  /** 필터 · 정렬의 기록 */
  history?: "replace" | "push"
}

export function useListQuery({
  history = "replace",
  ...options
}: ListQueryOptions = {}) {
  const router = useRouter()
  const pathname = usePathname()
  const params = useSearchParams()
  const shared = useContext(PendingContext)
  const [ownPending, ownStart] = useTransition()
  const start = shared?.start ?? ownStart
  const isPending = shared?.isPending ?? ownPending
  useNavBusy(isPending)

  const hrefWith = (changes: QueryChanges, o?: { keepPage?: boolean }) =>
    href(pathname, new URLSearchParams(params.toString()), changes, {
      ...options,
      ...o,
    })
  return {
    pathname,
    params,
    isPending,
    hrefWith,
    set: (
      changes: QueryChanges,
      o?: { keepPage?: boolean; history?: "replace" | "push" }
    ) => {
      const mode = o?.history ?? ("page" in changes ? "push" : history)
      const to = hrefWith(changes, o)
      start(() =>
        mode === "push"
          ? router.push(to, { scroll: false })
          : router.replace(to, { scroll: false })
      )
    },
    refresh: () => start(() => router.refresh()),
  }
}
