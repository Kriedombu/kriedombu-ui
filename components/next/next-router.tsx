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
 * Next 앱의 루트에 한 번 — 링크 · 이동 · 떠날 때 안내를 Next 라우터로 잇는다
 * @root 앱 뿌리에 한 번 — docs/getting-started.md 5절(check:usage ⑪)
 */
export function NextRouter({
  children,
  locale,
  timeZone,
}: {
  children: ReactNode
  locale?: string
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
