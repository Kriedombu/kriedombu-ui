import type { Metadata, Viewport } from "next"
import { Geist_Mono, Noto_Serif_KR } from "next/font/google"

// 한글 글꼴: Pretendard 동적 서브셋 — 화면에 쓰인 글자 조각만 내려받는다 (Geist에는 한글 글리프가 없다)
import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css"
import "./globals.css"
// 프리셋 테마 블록 — :root:has([data-preset="<id>"]). 셸(머리글 · 바닥글)은 여기가 아니라 PresetShell이 그린다 (backlog 30 · B39)
import "./presets.css"
import { AriaRouter } from "@/components/kit/aria-router"
import { Toaster } from "@/components/kit/toaster"
import { ThemeSync } from "@/components/site/theme-toggle"
import { siteConfig } from "@/lib/site"
import { THEME_COLOR, THEME_SCRIPT } from "@/lib/theme"
import { cn } from "@/lib/utils"

const fontMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
})

// 제목 글꼴 슬롯 — 세리프는 변수(--font-serif)로만 둔다. 기본 제목(--font-heading)은 본문과 같은 Pretendard (backlog 26 · B13)
// preload: false — 쓰는 화면에서만 내려받는다(한글 글꼴은 조각이 많다). 프리셋이 --font-heading: var(--font-serif)로 고른다
// 표시용 글꼴(장식 · 좁은 굵은 제목)은 넣지 않는다 — 사용자 판정(W-L3 「글꼴 불만」)
const fontSerif = Noto_Serif_KR({
  weight: ["400", "700"],
  variable: "--font-noto-serif-kr",
  display: "swap",
  preload: false,
})

export const metadata: Metadata = {
  title: { default: siteConfig.name, template: `%s · ${siteConfig.name}` },
  description: siteConfig.description,
}

// 주소창 색 — 자바스크립트 없이는 기기 설정별 두 줄. 머리 스크립트 · ThemeSync가 지금 모드의 바탕색으로 둘 다 고친다(backlog 38)
export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: THEME_COLOR.light },
    { media: "(prefers-color-scheme: dark)", color: THEME_COLOR.dark },
  ],
}

// HeroUI v3는 Provider가 없다. 모드는 <html data-theme class> — 서버는 라이트로 그리고, 머리 인라인 스크립트(THEME_SCRIPT)가
// 그리기 전에 저장값 → 기기 설정으로 고친다(규칙 5 · backlog 38 · lib/theme.ts). 스크립트가 고친 속성을 하이드레이션이 되돌리지 않게 suppressHydrationWarning
// 루트는 html · body · 글꼴 · 링크 라우터 · 알림 자리 · 테마 CSS만 — 셸은 묶음 레이아웃이 PresetShell로 그린다
//   템플릿 화면 app/(site)/layout.tsx(lib/site.ts의 preset) · 404 app/not-found.tsx · 프리셋 견본 app/(presets)
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="ko"
      data-theme="light"
      suppressHydrationWarning
      className={cn(
        "light antialiased",
        fontMono.variable,
        fontSerif.variable,
        "font-sans"
      )}
    >
      <head>
        {/* 첫 그림 전에 모드를 고친다 — 지우면 기기 · 저장 다크에서 라이트가 먼저 그려진다(동작 시험 scripts/flow/theme.mjs) */}
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="flex min-h-svh flex-col break-keep">
        {/* HeroUI 링크 부품의 클라이언트 이동 · 알림 자리 — 앱에 한 번(backlog 20) */}
        <AriaRouter>
          {children}
          <Toaster />
          <ThemeSync />
        </AriaRouter>
      </body>
    </html>
  )
}
