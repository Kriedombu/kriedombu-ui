"use client"

// 80 · 81의 지금 위치를 Next 이동에 잇는다(05 「이동 · 글」 80 — NavLocation을 주지 않으면 popstate만 따라가 Next 이동을 놓친다)
// 셸(레이아웃)은 화면을 옮겨도 다시 그려지지 않으므로 지금 주소를 usePathname · useSearchParams로 받아 넘긴다. 셸을 이것으로 감싼다
import { useMemo, type ReactNode } from "react"
import { usePathname, useSearchParams } from "next/navigation"

import { NavLocation } from "../nav/current.ts"

/**
 * 셸(레이아웃)을 감싸 지금 위치를 Next 이동에 잇는다(usePathname · useSearchParams) — 셸 틀의 지금 메뉴 표시가 화면 이동을 따라간다.
 * useSearchParams를 쓰므로 정적으로 미리 그리는 경로에서는 Suspense 경계 안에 둔다(없으면 next build가 실패한다 — missing-suspense-with-csr-bailout)
 */
export function NextNavLocation({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const search = useSearchParams().toString()
  const value = useMemo(
    () => ({ pathname, search: search ? `?${search}` : "" }),
    [pathname, search]
  )
  return <NavLocation value={value}>{children}</NavLocation>
}
