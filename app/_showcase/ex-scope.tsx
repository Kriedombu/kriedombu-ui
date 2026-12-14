"use client"

// 예제 상자 안의 스코프 — 사이트 전체 「미리보기 설정」(헤더 설정 메뉴 · 소개 페이지 설정 줄과 같은 값 — intro/play.tsx)을 따른다(설계 2-3 「미리보기 상자 안은 사이트 색이 아닙니다」).
// 기본은 크리돔부 메인 색(청록 · seed-8) 테마 — 사이트 크롬과 같은 시드지만 예제 상자 안은 무채색 바탕이 아니라 그 테마의 바탕이다
import type { ReactNode } from "react"

import { PlayScope } from "./intro/play"

export function ExScope({ children }: { children: ReactNode }) {
  return <PlayScope>{children}</PlayScope>
}
