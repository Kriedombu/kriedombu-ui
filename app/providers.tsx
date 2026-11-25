"use client"

import { Suspense } from "react"
import { usePathname, useSearchParams } from "next/navigation"
import { NavProgress, ThemeConfigProvider, Toaster } from "kriedombu-ui"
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

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <NextRouter>
      <ThemeConfigProvider config={THEME_CONFIG}>
        {children}
        <RouteAnnouncer />
        <Suspense fallback={null}>
          <Root />
        </Suspense>
      </ThemeConfigProvider>
    </NextRouter>
  )
}
