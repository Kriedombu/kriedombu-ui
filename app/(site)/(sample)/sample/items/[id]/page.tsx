// 견본 ② 항목 상세 — 왼쪽 정보 · 오른쪽 신청 칸(공용 명령 패널). 조회는 서버(계약 getItem · getSettings · getMe)
// 검토 상태(?state=): 불러오는 중 · 오류 · 로그인 안 함 · 확인 창 · 처리 중 · 결과 여섯 — 검토 모드에서만
import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { Alert, Chip, Skeleton, buttonVariants } from "@heroui/react"

import { reviewState } from "@/components/review/mode"
import { Container } from "@/components/site/container"
import { getItem, getMe, getSettings } from "@/lib/api/server"
import type { ItemDetail, Unit } from "@/lib/api/types"
import { cn } from "@/lib/utils"

import { RequestPanel } from "@/lib/sample/screens/request-panel"
import type { SearchParams } from "@/lib/sample/screens/format"
import { unitKindLabel, unitStatusLabel } from "@/lib/sample/screens/labels"
import { DETAIL_STATES } from "@/lib/sample/screens/states"

export const metadata: Metadata = { title: "견본 항목 상세" }

export default async function SampleItem({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<SearchParams>
}) {
  const [{ id }, sp] = await Promise.all([params, searchParams])
  const state = reviewState(DETAIL_STATES, sp.state)
  const [item, settings, me] = await Promise.all([
    getItem(id),
    getSettings(),
    getMe(),
  ])
  if (!item.ok && item.status === 404) notFound()

  const guest = state === "guest" || !me.ok
  // 로그인하지 않았으면 미리 알림이 없다(계약: eligibility null)
  const detail: ItemDetail | null = item.ok
    ? guest
      ? {
          ...item.data,
          units: item.data.units.map((u) => ({
            ...u,
            mine: false,
            eligibility: null,
          })),
        }
      : item.data
    : null

  return (
    <Container className="flex flex-col gap-6 py-8 md:py-12">
      <Link
        href="/sample"
        className="inline-flex h-10 items-center self-start text-sm text-link underline-offset-4 hover:underline"
      >
        ← 견본 항목
      </Link>
      {state === "loading" ? (
        <DetailLoading />
      ) : state === "error" || !detail || !settings.ok ? (
        <Alert status="danger">
          <Alert.Indicator />
          <Alert.Content>
            <Alert.Title>항목을 불러오지 못했어요</Alert.Title>
            <Alert.Description>
              잠시 뒤 다시 시도해 주세요. 계속 안 되면 고객센터에 알려 주세요.
            </Alert.Description>
            <Link
              href={`/sample/items/${id}`}
              className={cn(buttonVariants({ size: "sm" }), "mt-3 self-start")}
            >
              다시 시도
            </Link>
          </Alert.Content>
        </Alert>
      ) : (
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:gap-12">
          <div className="flex min-w-0 flex-col gap-8">
            <header className="flex flex-col gap-2">
              <p className="text-sm text-muted">{detail.category.name}</p>
              <h1 className="text-2xl leading-snug font-bold md:text-3xl">
                {detail.title}
              </h1>
              <p className="text-muted">{detail.subtitle}</p>
            </header>
            <section aria-labelledby="units" className="flex flex-col gap-3">
              <h2 id="units" className="text-lg font-semibold">
                위치별 단위
              </h2>
              <UnitList units={detail.units} />
            </section>
          </div>
          <div className="self-start rounded-(--card-radius) border border-separator p-5 md:p-6 lg:sticky lg:top-[calc(var(--header-h,0px)+2rem)]">
            {guest ? (
              <Alert status="default">
                <Alert.Indicator />
                <Alert.Content>
                  <Alert.Title>신청하려면 로그인해 주세요</Alert.Title>
                  <Alert.Description>
                    로그인하면 단위마다 지금 신청할 수 있는지 바로 보여 드려요.
                  </Alert.Description>
                </Alert.Content>
              </Alert>
            ) : (
              <RequestPanel
                key={`${me.ok ? me.data.id : "guest"}:${state ?? ""}`}
                item={detail}
                settings={settings.data}
                review={state}
              />
            )}
          </div>
        </div>
      )}
    </Container>
  )
}

const STATUS_COLOR = {
  available: "success",
  requested: "warning",
  in_use: "default",
} as const

function UnitList({ units }: { units: Unit[] }) {
  return (
    <ul className="flex flex-col divide-y divide-separator border-y border-separator">
      {units.map((u) => (
        <li
          key={u.id}
          className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-3"
        >
          <span>
            {u.location.name} · {unitKindLabel[u.kind]} 단위
          </span>
          <span className="flex items-center gap-2">
            {u.mine && (
              <Chip size="sm" variant="soft" color="accent">
                내 신청
              </Chip>
            )}
            <Chip size="sm" variant="soft" color={STATUS_COLOR[u.status]}>
              {unitStatusLabel[u.status]}
            </Chip>
          </span>
        </li>
      ))}
    </ul>
  )
}

function DetailLoading() {
  return (
    <div
      role="status"
      className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:gap-12"
    >
      <span className="sr-only">항목을 불러오는 중이에요</span>
      <div aria-hidden className="flex flex-col gap-3">
        <Skeleton className="h-4 w-16 rounded" />
        <Skeleton className="h-9 w-3/4 rounded" />
        <Skeleton className="h-4 w-1/2 rounded" />
        <Skeleton className="mt-6 h-40 w-full rounded-lg" />
      </div>
      <div
        aria-hidden
        className="flex flex-col gap-3 rounded-(--card-radius) border border-separator p-6"
      >
        <Skeleton className="h-6 w-24 rounded" />
        <Skeleton className="h-14 w-full rounded-lg" />
        <Skeleton className="h-14 w-full rounded-lg" />
        <Skeleton className="h-10 w-full rounded-lg" />
        <Skeleton className="h-12 w-full rounded-full" />
      </div>
    </div>
  )
}
