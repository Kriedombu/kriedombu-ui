"use client"

// 예제 상자 안의 스코프 — 사이트 전체 「미리보기 설정」(헤더 설정 메뉴 · 소개 페이지 설정 줄과 같은 값 — intro/play.tsx)을 따른다(설계 2-3 「미리보기 상자 안은 사이트 색이 아닙니다」).
// 사이트가 seed-8을 감싸고 있어 기본도 이름 붙은 테마 web으로 다시 정한다(app/_themes/named.css)
import type { ReactNode } from "react"

import { PlayScope } from "./intro/play"

export function ExScope({ children }: { children: ReactNode }) {
  return <PlayScope>{children}</PlayScope>
}
