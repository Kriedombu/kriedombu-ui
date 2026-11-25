// 프리셋 변형이 같이 쓰는 조각 — 할 수 있는가 칩 · 묶음 점 줄 · 상태 칸(불러오는 중 · 오류 · 빈 상태 · 로그인 안 함)
// 모양은 토큰(색 · 모서리)을 따른다 — 프리셋마다 다시 짜지 않는다
import Link from "next/link"
import {
  Alert,
  Chip,
  EmptyState,
  Skeleton,
  buttonVariants,
} from "@heroui/react"

import { FilterDrawer } from "@/components/kit/filter-drawer"
import {
  FilterCheck,
  FilterRadio,
  FilterSelect,
} from "@/components/kit/list-filters"
import { CoverPlaceholder } from "@/components/kit/placeholder"
import { cn } from "@/lib/utils"

import type {
  EmptyModel,
  ErrorModel,
  GuestModel,
  ListModel,
  MeModel,
  RowModel,
  StatusModel,
  TileModel,
} from "./types"

/** 할 수 있는가 칩 — 열림은 옅은 성공색, 닫힘은 회색(카드 아래 · 상세 표지 아래) */
export function StatusTag({
  status,
  className,
}: {
  status: StatusModel
  className?: string
}) {
  return (
    <p
      className={cn(
        "rounded-[calc(var(--radius)*2.5)] px-3 py-2 text-center text-sm font-medium",
        status.open
          ? "bg-success-soft text-success-soft-foreground"
          : "bg-default text-default-foreground",
        className
      )}
    >
      {status.label}
    </p>
  )
}

/** 묶음마다 할 수 있는가(● 위치 A 1/2) — 점은 장식, 수는 글자로 */
export function FactDots({
  facts,
  className,
}: {
  facts: TileModel["facts"]
  className?: string
}) {
  return (
    <ul className={cn("flex flex-wrap gap-x-3 gap-y-1", className)}>
      {facts.map((f) => (
        <li key={f.label} className="inline-flex items-center gap-1.5">
          <span
            aria-hidden
            className={cn(
              "size-2 shrink-0 rounded-full",
              f.on ? "bg-success" : "border border-muted"
            )}
          />
          {f.label}
        </li>
      ))}
    </ul>
  )
}

export function ErrorBlock({
  error,
  className,
}: {
  error: ErrorModel
  className?: string
}) {
  return (
    <Alert status="danger" className={className}>
      <Alert.Indicator />
      <Alert.Content>
        <Alert.Title>{error.title}</Alert.Title>
        <Alert.Description>{error.text}</Alert.Description>
        <Link
          href={error.retryHref}
          className={cn(buttonVariants({ size: "sm" }), "mt-3 self-start")}
        >
          다시 시도
        </Link>
      </Alert.Content>
    </Alert>
  )
}

export function EmptyBlock({
  empty,
  className,
}: {
  empty: EmptyModel
  className?: string
}) {
  return (
    <EmptyState
      className={cn(
        "flex flex-col items-start gap-2 rounded-(--card-radius) border border-dashed border-separator p-6",
        className
      )}
    >
      <p className="font-semibold text-foreground">{empty.title}</p>
      <p>{empty.text}</p>
      {empty.action && (
        <Link
          href={empty.action.href}
          className="mt-1 font-semibold text-link underline underline-offset-4"
        >
          {empty.action.label}
        </Link>
      )}
    </EmptyState>
  )
}

export function GuestBlock({
  guest,
  className,
}: {
  guest: GuestModel
  className?: string
}) {
  return (
    <Alert status="default" className={className}>
      <Alert.Indicator />
      <Alert.Content>
        <Alert.Title>{guest.title}</Alert.Title>
        <Alert.Description>{guest.text}</Alert.Description>
        <Link
          href={guest.action.href}
          className="mt-2 self-start text-sm font-semibold text-link underline underline-offset-4"
        >
          {guest.action.label}
        </Link>
      </Alert.Content>
    </Alert>
  )
}

/** 불러오는 중 — 칸 격자(그림 + 두 줄) */
export function LoadingTiles({
  count = 8,
  label = "목록을 불러오는 중이에요",
  className,
}: {
  count?: number
  label?: string
  className?: string
}) {
  return (
    <div
      role="status"
      className={cn("grid grid-cols-2 gap-x-5 gap-y-8", className)}
    >
      <span className="sr-only">{label}</span>
      {Array.from({ length: count }, (_, i) => (
        <div key={i} aria-hidden className="flex flex-col gap-3">
          <Skeleton className="aspect-2/3 w-full rounded-(--placeholder-radius)" />
          <Skeleton className="h-4 w-3/4 rounded" />
          <Skeleton className="h-3 w-1/2 rounded" />
        </div>
      ))}
    </div>
  )
}

/** 불러오는 중 — 줄 목록 */
export function LoadingRows({
  count = 3,
  label = "목록을 불러오는 중이에요",
  className,
}: {
  count?: number
  label?: string
  className?: string
}) {
  return (
    <div role="status" className={cn("flex flex-col gap-4", className)}>
      <span className="sr-only">{label}</span>
      {Array.from({ length: count }, (_, i) => (
        <div
          key={i}
          aria-hidden
          className="flex items-start gap-4 rounded-(--card-radius) bg-surface p-5 shadow-surface"
        >
          <Skeleton className="aspect-2/3 w-14 rounded-(--placeholder-radius)" />
          <div className="flex flex-1 flex-col gap-2">
            <Skeleton className="h-5 w-2/3 rounded" />
            <Skeleton className="h-4 w-1/2 rounded" />
            <Skeleton className="h-4 w-1/3 rounded" />
          </div>
        </div>
      ))}
    </div>
  )
}

/** 불러오는 중 — 상세(그림 + 글 + 명령 칸) */
export function LoadingDetail({
  label = "불러오는 중이에요",
  className,
}: {
  label?: string
  className?: string
}) {
  return (
    <div
      role="status"
      className={cn(
        "grid gap-8 md:grid-cols-[15rem_minmax(0,1fr)] lg:grid-cols-[18rem_minmax(0,1fr)]",
        className
      )}
    >
      <span className="sr-only">{label}</span>
      <Skeleton
        aria-hidden
        className="aspect-2/3 w-full max-w-60 rounded-(--card-radius)"
      />
      <div aria-hidden className="flex flex-col gap-3">
        <Skeleton className="h-9 w-3/4 rounded" />
        <Skeleton className="h-5 w-1/2 rounded" />
        <Skeleton className="mt-6 h-64 w-full max-w-xl rounded-(--card-radius)" />
      </div>
    </div>
  )
}

/** 내 것의 줄 — 그림 · 제목 링크 · 보조 줄 · 끝나는 날 칩 | 행동(되돌릴 수 없는 명령) 또는 상태 칩
 *  active면 줄마다 data-row(기능 게이트가 되돌린 뒤 줄 수를 센다). 좁은 폭은 행동이 글 아래로 */
export function RowCards({
  rows,
  active = false,
  className,
  itemClassName,
}: {
  rows: RowModel[]
  active?: boolean
  className?: string
  itemClassName?: string
}) {
  return (
    <ul className={cn("flex flex-col gap-4", className)}>
      {rows.map((r) => (
        <li
          key={r.id}
          data-row={active ? r.id : undefined}
          className={cn(
            "grid grid-cols-[auto_minmax(0,1fr)] items-start gap-x-4 gap-y-3 rounded-(--card-radius) bg-surface p-4 shadow-surface sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:p-5",
            itemClassName
          )}
        >
          <CoverPlaceholder
            title={r.cover.title}
            sub={r.cover.sub}
            seed={r.cover.seed}
            className="row-span-2 w-14 sm:row-span-1 sm:w-16"
          />
          <div className="flex min-w-0 flex-col gap-1">
            <Link
              href={r.href}
              className="font-semibold underline-offset-4 hover:underline"
            >
              {r.title}
            </Link>
            <span className="text-sm text-muted">{r.meta}</span>
            {r.due && (
              <span className="flex flex-wrap items-center gap-2 text-sm">
                {r.due.text}
                <Chip
                  size="sm"
                  variant="soft"
                  color={r.due.soon ? "warning" : "default"}
                >
                  {r.due.chip}
                </Chip>
              </span>
            )}
          </div>
          {(r.action || r.status) && (
            <div className="col-start-2 flex sm:col-start-3 sm:row-start-1 sm:justify-end">
              {r.action}
              {r.status && (
                <Chip
                  size="sm"
                  variant="soft"
                  color={r.status.tone}
                  className="self-start"
                >
                  {r.status.label}
                </Chip>
              )}
            </div>
          )}
        </li>
      ))}
    </ul>
  )
}

/** 요약 숫자 칸 — 이름 · 큰 수(+ 단위) · 한 줄 설명 */
export function StatCards({
  stats,
  className,
  itemClassName,
}: {
  stats: MeModel["stats"]
  className?: string
  itemClassName?: string
}) {
  return (
    <dl className={cn("grid grid-cols-2 gap-3 lg:grid-cols-4", className)}>
      {stats.map((s) => (
        <div
          key={s.label}
          className={cn(
            "flex flex-col gap-1 rounded-(--card-radius) bg-surface p-4 shadow-surface sm:p-5",
            itemClassName
          )}
        >
          <dt className="text-sm text-muted">{s.label}</dt>
          <dd className="text-2xl font-bold tabular-nums">
            {s.value}
            {s.unit && (
              <span className="text-base font-normal text-muted">{s.unit}</span>
            )}
          </dd>
          <dd className="text-sm text-muted">{s.note}</dd>
        </div>
      ))}
    </dl>
  )
}

/** 거르기 묶음 — 위치(고르기) · 분류(라디오) · 할 수 있는 것만(체크). 서랍 · 왼쪽 칸이 같이 쓴다 */
export function FilterFields({ model: m }: { model: ListModel }) {
  return (
    <>
      <FilterSelect {...m.place} />
      <FilterRadio {...m.category} />
      <FilterCheck {...m.only} />
    </>
  )
}

/** 좁은 폭의 거르기 서랍 — 폰은 아래에서, 태블릿 폭은 오른쪽에서. 넓은 폭에서 감추는 것은 쓰는 쪽(lg:hidden 등)
 *  상태 스위치(drawerOpen)는 둘 다에 주고, 단추가 보이는 쪽만 열린다(FilterDrawer — backlog 49) */
export function FilterDrawers({
  model: m,
  className,
  triggerClassName,
}: {
  model: ListModel
  className?: string
  triggerClassName?: string
}) {
  const result = m.resultLabel
  return (
    <div className={className}>
      <FilterDrawer
        count={m.filterCount}
        resultLabel={result}
        defaultOpen={m.drawerOpen}
        className="md:hidden"
        classNames={{ trigger: triggerClassName }}
      >
        <FilterFields model={m} />
      </FilterDrawer>
      <FilterDrawer
        placement="right"
        count={m.filterCount}
        resultLabel={result}
        defaultOpen={m.drawerOpen}
        className="hidden md:block"
        classNames={{ trigger: triggerClassName }}
      >
        <FilterFields model={m} />
      </FilterDrawer>
    </div>
  )
}
