"use client"

// 검토 막대(브라우저 쪽) — 사용자는 쿠키(userCookie — 견본 사용자 id · 손님은 guest)를 적고 새로 받는다, 상태는 주소의 ?state=를 바꾼다.
// 처음 상태로는 문서를 다시 읽는다 — 견본 데이터는 정적 값이고 고친 값은 이 탭의 사본에만 있다(HTTP 시험 로그인 · 목 리셋은 뺐다 — 결정 97).
// 사용자 쿠키는 검토 모드에서만 읽는다 — 일반 빌드는 막대도 없고 쿠키가 있어도 손님이다(backlog 55 · check:review-off)
import Link from "next/link"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { useTransition } from "react"

import { cn } from "@/lib/utils"

import type { ReviewScreen } from "./mode"

export type ReviewBarProps = {
  /** 막대 왼쪽 이름 */
  label: string
  /** 고를 수 있는 사용자 — label에 상태 설명까지(예: 「이름(등급) — 진행 2 · 하나 더면 한도」) */
  users: { id: string; label: string }[]
  /** 지금 쿠키가 가리키는 사용자 id — 로그인하지 않았으면 null */
  currentUserId: string | null
  /** 화면마다 고를 수 있는 상태 */
  screens: ReviewScreen[]
  /** 검토할 화면 사이를 오가는 링크 */
  links?: { href: string; label: string }[]
  /** 고른 사용자를 적는 쿠키 이름 — 값은 사용자 id, 손님이면 guest */
  userCookie?: string
}

const control =
  "h-8 min-w-0 rounded-md border border-white/40 bg-zinc-800 px-2 text-sm text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"

export function ReviewBarClient({
  label,
  users,
  currentUserId,
  screens,
  links = [],
  userCookie = "kui-user",
}: ReviewBarProps) {
  const router = useRouter()
  const pathname = usePathname()
  const sp = useSearchParams()
  const [busy, start] = useTransition()
  const screen = screens.find((s) => new RegExp(s.pattern).test(pathname))
  const state = sp.get("state") ?? ""

  const setUser = (id: string) => {
    document.cookie = `${userCookie}=${encodeURIComponent(id || "guest")}; Path=/; SameSite=Lax`
    start(() => router.refresh())
  }
  const setState = (id: string) => {
    const next = new URLSearchParams(sp.toString())
    if (id) next.set("state", id)
    else next.delete("state")
    const q = next.toString()
    start(() => router.replace(q ? `${pathname}?${q}` : pathname))
  }
  const reset = () => window.location.reload()

  return (
    <section
      aria-label="검토 도구"
      data-slot="review-bar"
      className="bg-zinc-900 text-sm text-white"
    >
      <div className="mx-auto flex max-w-(--page-max) flex-wrap items-center gap-x-4 gap-y-2 px-4 py-2 sm:px-6 lg:px-8">
        <p className="font-semibold">{label}</p>
        {links.length > 0 && (
          <nav aria-label="검토할 화면">
            <ul className="flex flex-wrap gap-1">
              {links.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    aria-current={pathname === l.href ? "page" : undefined}
                    className="inline-flex h-8 items-center rounded-md px-2 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-white aria-[current=page]:underline"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        )}
        <div className="flex w-full flex-wrap items-center gap-x-4 gap-y-2 md:ml-auto md:w-auto">
          <label className="flex w-full min-w-0 items-center gap-2 sm:w-auto">
            <span className="shrink-0 text-white/80">사용자</span>
            <select
              className={cn(control, "flex-1 sm:max-w-[20rem]")}
              value={currentUserId ?? ""}
              onChange={(e) => setUser(e.target.value)}
            >
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.label}
                </option>
              ))}
              <option value="">로그인 안 함</option>
            </select>
          </label>
          {screen && (
            <label className="flex min-w-0 items-center gap-2">
              <span className="shrink-0 text-white/80">상태</span>
              <select
                className={control}
                value={state}
                onChange={(e) => setState(e.target.value)}
              >
                <option value="">기본</option>
                {screen.states.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
            </label>
          )}
          <button
            type="button"
            onClick={reset}
            className={cn(control, "px-3 hover:bg-white/10")}
          >
            처음 상태로
          </button>
          <span aria-live="polite" className="text-white/80">
            {busy ? "변경하는 중…" : ""}
          </span>
        </div>
      </div>
    </section>
  )
}
