"use client"

// 루트 레이아웃까지 던진 오류의 화면(Next global-error.tsx · 결정 198 ④ E3 · E9). 이 파일이 루트 레이아웃을 바꿔 그리므로
// <html> · <body> · 글꼴 · 전역 CSS · 테마(ThemeScript · ThemeConfigProvider)를 여기 다시 둔다 — Next 「global-error … do not include
// your global styles」. metadata를 내보낼 수 없어 <title>을 그린다. 링크 라우터(NextRouter)가 없어 「홈으로」는 네이티브 링크로 페이지를 새로 불러온다
import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css"
import "./globals.css"
import { useEffect } from "react"
import {
  ButtonLink,
  ErrorState,
  PlainFrame,
  ThemeConfigProvider,
  ThemeScript,
  useCopy,
} from "kriedombu-ui"
import { THEME_CONFIG } from "@/lib/theme-config"

export default function GlobalError({
  error,
  retry,
}: {
  error: unknown
  retry: () => void
}) {
  const copy = useCopy().errorState
  useEffect(() => {
    // 앱의 오류 기록 도구 위치 — 데모는 콘솔에만
    console.error(error)
  }, [error])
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
        <title>{copy["500"].title}</title>
        <ThemeScript config={THEME_CONFIG} />
      </head>
      <body>
        <ThemeConfigProvider config={THEME_CONFIG}>
          <PlainFrame data-demo="global-error">
            <ErrorState
              variant="page"
              code={500}
              focusTitle
              onRetry={retry}
              actions={
                // 보조(왼쪽 · 테두리) — 주요 액션 다시 시도는 오른쪽(규칙 12)
                <ButtonLink href="/" variant="outline">
                  {copy.home}
                </ButtonLink>
              }
            />
          </PlainFrame>
        </ThemeConfigProvider>
      </body>
    </html>
  )
}
