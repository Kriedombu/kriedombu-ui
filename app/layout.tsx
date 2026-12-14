import type { Metadata, Viewport } from "next"

// 한글 글꼴: Pretendard 동적 서브셋 — 화면에 쓰인 글자 조각만 내려받는다
import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css"
import "./globals.css"
import { ThemeScript } from "kriedombu-ui"
import { siteConfig } from "@/lib/site"
import { THEME_CONFIG } from "@/lib/theme-config"

import { REVIEW_MODE } from "./_review/mode"
import { Providers } from "./providers"

/** 공개 빌드(소개 페이지 · 문서 사이트)는 처음 들어오면 라이트다(결정 219) — 고른 모드가 없으면 「라이트」를 고른 것으로 적어 둔다.
 * 패키지의 모드 스크립트(ThemeScript)는 고른 값이 없으면 기기 설정을 따르므로, 그보다 먼저 돈다. 방문자가 다크를 고르면 그 값이 남는다.
 * 검토 빌드 · 개발 서버에는 넣지 않는다 — 컴포넌트 테스트 · 그림 기준이 기기 설정(시스템) 기본에서 돈다 */
const LIGHT_FIRST = `try{localStorage.getItem(${JSON.stringify(THEME_CONFIG.storageKey)})||localStorage.setItem(${JSON.stringify(THEME_CONFIG.storageKey)},"light")}catch(e){}`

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
        {!REVIEW_MODE && (
          <script
            suppressHydrationWarning
            dangerouslySetInnerHTML={{ __html: LIGHT_FIRST }}
          />
        )}
        <ThemeScript config={THEME_CONFIG} />
      </head>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
