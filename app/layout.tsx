import type { Metadata, Viewport } from "next"

// 한글 글꼴: Pretendard 동적 서브셋 — 화면에 쓰인 글자 조각만 내려받는다
import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css"
import "./globals.css"
import { ThemeScript } from "kriedombu-ui"
import { siteConfig } from "@/lib/site"
import { THEME_CONFIG } from "@/lib/theme-config"

import { Providers } from "./providers"

export const metadata: Metadata = {
  title: { default: siteConfig.name, template: `%s · ${siteConfig.name}` },
  description: siteConfig.description,
}
export const viewport: Viewport = {
  themeColor: [
    {
      media: "(prefers-color-scheme: light)",
      color: THEME_CONFIG.colors.light,
    },
    { media: "(prefers-color-scheme: dark)", color: THEME_CONFIG.colors.dark },
  ],
}

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="ko"
      data-theme="light"
      data-density="compact"
      data-radius="up"
      className="light"
      suppressHydrationWarning
    >
      <head>
        <ThemeScript config={THEME_CONFIG} />
      </head>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
