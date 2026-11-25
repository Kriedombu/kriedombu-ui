"use client"

import { ThemeConfigProvider } from "kriedombu-ui"
import { NextRouter, RouteAnnouncer } from "kriedombu-ui/next"
import { THEME_CONFIG } from "@/lib/theme-config"

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <NextRouter>
      <ThemeConfigProvider config={THEME_CONFIG}>
        {children}
        <RouteAnnouncer />
      </ThemeConfigProvider>
    </NextRouter>
  )
}
