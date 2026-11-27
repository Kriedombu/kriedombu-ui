"use client"

import { Suspense, useCallback } from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import {
  CopyProvider,
  LeaveGuard,
  NavProgress,
  ThemeConfigProvider,
  Toaster,
} from "kriedombu-ui"
import { NextRouter, RouteAnnouncer } from "kriedombu-ui/next"
import { THEME_CONFIG } from "@/lib/theme-config"

/** 이동 막대와 토스트 자리 — 앱 뿌리에 하나씩. 견본은 ?look=pill로 어드민 꼴을 본다 */
function Root() {
  const pathname = usePathname()
  const query = useSearchParams()
  return (
    <>
      <NavProgress currentKey={`${pathname}?${query}`} />
      <Toaster look={query.get("look") === "pill" ? "pill" : "card"} />
    </>
  )
}

/** 어드민의 글(lib/copy/common.ts:84) */
const ADMIN_LEAVE = {
  title: "이 화면을 떠나시겠습니까?",
  body: "저장하지 않은 내용이 있습니다.",
  stay: "계속 작성",
  go: "나가기",
}
/** 떠날 때 안내(61) — 앱 뿌리에 하나. 견본은 ?copy=admin으로 글을 덮은 것을 본다 */
function Leave() {
  const router = useRouter()
  const navigate = useCallback(
    (href: string, mode: "push" | "replace") => router[mode](href),
    [router]
  )
  const isAdmin = useSearchParams().get("copy") === "admin"
  return (
    <CopyProvider copy={isAdmin ? { leave: ADMIN_LEAVE } : {}}>
      <LeaveGuard navigate={navigate} />
    </CopyProvider>
  )
}

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <NextRouter>
      <ThemeConfigProvider config={THEME_CONFIG}>
        {children}
        <RouteAnnouncer />
        <Suspense fallback={null}>
          <Leave />
          <Root />
        </Suspense>
      </ThemeConfigProvider>
    </NextRouter>
  )
}
