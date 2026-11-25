// D-L3 오른쪽 내 현황 칸 — 옅은 칸: 동그란 머리글자 · 이름 · 등급 · 「내 것 보기」 → 반원 게이지(쓴 수 / 한도) · 두 줄
//   → 곧 끝나는 것 한 칸(그림이 위로 걸침 · 지난 몫 막대). 로그인 안 함이면 안내 + 로그인
// 근거: 도서관 잎 D-L3 「내 것」(components/sian/d-l3/profile-panel.tsx · Dribbble 21702579 오른쪽 1/4 칸)
// 게이지 · 막대는 장식(aria-hidden) — 같은 값을 글자로 함께 보인다
import Link from "next/link"
import { Skeleton, buttonVariants } from "@heroui/react"
import { BadgeCheckIcon, UserRoundIcon } from "lucide-react"

import { CoverPlaceholder } from "@/components/kit/placeholder"
import { cn } from "@/lib/utils"

import type { GuestModel, ProfileModel } from "../types"

const panel =
  "flex w-full flex-col gap-6 self-start rounded-(--panel-radius) bg-(--panel) p-6 max-lg:mx-auto max-lg:max-w-md"

/** 반원 게이지 — 쓴 수 / 한도(한도가 없으면 꽉 찬 반원). 숫자는 글자로 함께 */
export function Gauge({
  used,
  limit,
  caption,
  className,
}: ProfileModel["gauge"] & { className?: string }) {
  const frac = limit ? Math.min(1, used / limit) : 1
  const arc = "M 22 100 A 78 78 0 0 1 178 100"
  return (
    <div className={cn("relative mx-auto w-48", className)}>
      <svg aria-hidden viewBox="0 0 200 112" className="w-full">
        <path
          d={arc}
          fill="none"
          stroke="var(--gauge-track)"
          strokeWidth="22"
          strokeLinecap="round"
        />
        {frac > 0 && (
          <path
            d={arc}
            fill="none"
            stroke="var(--accent)"
            strokeWidth="22"
            strokeLinecap="round"
            pathLength={100}
            strokeDasharray={`${frac * 100} 100`}
          />
        )}
      </svg>
      <p className="absolute inset-x-0 bottom-0 flex flex-col items-center leading-none">
        <span className="text-[1.9rem] font-bold tabular-nums">
          {used}
          {limit !== null && (
            <span className="text-lg font-semibold text-muted">/{limit}</span>
          )}
        </span>
        <span className="mt-1.5 text-xs text-muted">{caption}</span>
      </p>
    </div>
  )
}

export function ProfilePanel({
  profile: p,
  guest,
  loading = false,
  className,
}: {
  profile: ProfileModel | null
  guest: GuestModel
  loading?: boolean
  className?: string
}) {
  if (loading)
    return (
      <section aria-label="내 현황" className={cn(panel, className)}>
        <div
          role="status"
          aria-label="내 현황을 불러오는 중"
          className="flex w-full flex-col items-center gap-6"
        >
          <Skeleton className="size-20 rounded-full" />
          <Skeleton className="h-5 w-32 rounded" />
          <Skeleton className="h-40 w-full rounded-(--card-radius)" />
          <Skeleton className="h-28 w-full rounded-(--card-radius)" />
        </div>
      </section>
    )
  if (!p)
    return (
      <section
        aria-label="내 현황"
        className={cn(panel, "items-center text-center", className)}
      >
        <span
          aria-hidden
          className="grid size-20 place-items-center rounded-full bg-surface text-accent ring-4 ring-surface"
        >
          <UserRoundIcon className="size-9" />
        </span>
        <div className="flex flex-col gap-2">
          <p className="font-semibold">{guest.title}</p>
          <p className="text-sm text-muted">{guest.text}</p>
        </div>
        <Link
          href={guest.action.href}
          className={cn(buttonVariants({ size: "lg", fullWidth: true }))}
        >
          {guest.action.label}
        </Link>
      </section>
    )
  return (
    <section aria-label="내 현황" className={cn(panel, className)}>
      <div className="flex flex-col items-center gap-2 text-center">
        <span
          aria-hidden
          className="grid size-20 place-items-center rounded-full bg-accent text-2xl font-bold text-accent-foreground ring-4 ring-surface"
        >
          {p.initial}
        </span>
        <p className="mt-2 text-lg font-bold">{p.name} 님</p>
        <p className="inline-flex items-center gap-1.5 text-sm text-muted">
          <BadgeCheckIcon aria-hidden className="size-4 text-(--badge)" />
          {p.badge}
        </p>
        <Link
          href={p.link.href}
          className={cn(
            buttonVariants({ size: "lg", fullWidth: true }),
            "mt-3"
          )}
        >
          {p.link.label}
        </Link>
      </div>
      <div className="flex flex-col gap-3">
        <h2 className="font-heading text-[1.05rem] font-bold">내 현황</h2>
        <div className="flex flex-col gap-4 rounded-(--card-radius) bg-surface p-4">
          <Gauge {...p.gauge} />
          <ul className="flex flex-col gap-1.5 text-sm">
            {p.lines.map((l) => (
              <li key={l.label} className="flex items-center gap-2">
                <span
                  aria-hidden
                  className={cn(
                    "size-2.5 shrink-0 rounded-full",
                    l.tone === "accent" ? "bg-accent" : "bg-(--badge)"
                  )}
                />
                {l.label}
                <span className="ml-auto text-xs text-muted">{l.note}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="flex flex-col gap-3">
        <h2 className="font-heading text-[1.05rem] font-bold">{p.nextTitle}</h2>
        {p.next ? (
          <div className="relative mt-6 flex min-h-32 flex-col justify-center gap-1 rounded-(--card-radius) bg-surface py-4 pr-4 pl-[6.5rem]">
            <CoverPlaceholder
              title={p.next.cover.title}
              sub={p.next.cover.sub}
              seed={p.next.cover.seed}
              className="absolute -top-6 left-4 w-[4.75rem] shadow-md"
            />
            <Link
              href={p.next.href}
              className="line-clamp-2 text-sm leading-snug font-semibold hover:underline"
            >
              {p.next.title}
            </Link>
            <p className="text-xs text-muted">{p.next.meta}</p>
            <p className="mt-1 text-xs">
              {p.next.due}
              {p.next.dueNote && (
                <>
                  {" · "}
                  <strong className="font-semibold">{p.next.dueNote}</strong>
                </>
              )}
            </p>
            {p.next.progress !== null && (
              <div
                aria-hidden
                className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-(--gauge-track)"
              >
                <div
                  className="h-full rounded-full bg-accent"
                  style={{
                    width: `${Math.min(100, Math.max(4, p.next.progress * 100))}%`,
                  }}
                />
              </div>
            )}
          </div>
        ) : (
          <div className="flex flex-col items-start gap-1 rounded-(--card-radius) bg-surface p-4 text-sm">
            <p className="font-semibold">{p.nextEmpty.text}</p>
            <Link
              href={p.nextEmpty.action.href}
              className="font-semibold text-link underline underline-offset-4"
            >
              {p.nextEmpty.action.label}
            </Link>
          </div>
        )}
      </div>
    </section>
  )
}
