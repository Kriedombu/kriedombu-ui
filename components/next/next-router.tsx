"use client"

import { useCallback, useEffect, type ReactNode } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"

import { AriaRouter } from "../behavior/aria-router.tsx"
import {
  leaveTo,
  setNavigate,
  type Navigate,
} from "../behavior/leave-guard-store.ts"

/**
 * Next 앱의 루트에 한 번 — 링크 · 이동 · 이탈 확인을 Next 라우터로 잇는다
 * @root 앱 루트에 한 번 — docs/getting-started.md 섹션 5(check:usage ⑪)
 */
export function NextRouter({
  children,
  locale,
  timeZone,
}: {
  children: ReactNode
  /** react-aria 날짜 · 수 서식의 언어(I18nProvider) — 기본 「ko-KR」 */
  locale?: string
  /** 날짜 필드 달력이 「오늘」을 정하는 시간대 — 기본 「Asia/Seoul」 */
  timeZone?: string
}) {
  const router = useRouter()
  const go = useCallback<Navigate>(
    (href, mode) =>
      mode === "replace" ? router.replace(href) : router.push(href),
    [router]
  )
  useEffect(() => setNavigate(go), [go])
  return (
    <AriaRouter
      navigate={(href) => leaveTo(href)}
      link={Link}
      locale={locale}
      timeZone={timeZone}
    >
      {children}
    </AriaRouter>
  )
}
