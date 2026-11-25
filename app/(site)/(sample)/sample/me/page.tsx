// 견본 ③ 내 신청 — 요약 · 진행 중(줄마다 취소 = 되돌릴 수 없는 명령) · 지난 신청(끝남 · 취소 · 만료)
// 조회는 서버(계약 listMyRequests · getSettings). 취소 결과는 진행 중 목록 위 알림 자리에 남는다(취소한 줄은 빠지므로)
// 검토 상태(?state=): 불러오는 중 · 오류 · 빈 상태 · 로그인 안 함 · 취소 확인 창 · 처리 중 · 성공 · 실패 — 검토 모드에서만
import type { Metadata } from "next"
import Link from "next/link"
import {
  Alert,
  Chip,
  EmptyState,
  Skeleton,
  buttonVariants,
} from "@heroui/react"

import {
  CommandResultProvider,
  CommandResultSlot,
} from "@/components/command/command-result"
import { reviewState } from "@/components/review/mode"
import { Container } from "@/components/site/container"
import { getSettings, listMyRequests } from "@/lib/api/server"
import type { MyRequests, Request, Settings } from "@/lib/api/types"
import { cn } from "@/lib/utils"

import { CancelRequest } from "@/lib/sample/screens/cancel-request"
import {
  type SearchParams,
  daysBetween,
  dueLabel,
  formatDate,
} from "@/lib/sample/screens/format"
import {
  optionLabel,
  requestStatusLabel,
  tierLabel,
} from "@/lib/sample/screens/labels"
import { ME_STATES, cancelReviewResult } from "@/lib/sample/screens/states"

export const metadata: Metadata = { title: "견본 내 신청" }

export default async function SampleMe({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  const state = reviewState(ME_STATES, (await searchParams).state)
  const [mine, settings] = await Promise.all([listMyRequests(), getSettings()])
  const guest = state === "guest" || (!mine.ok && mine.status === 401)
  const data: MyRequests | null = !mine.ok
    ? null
    : state === "empty"
      ? {
          ...mine.data,
          active: [],
          past: [],
          summary: {
            ...mine.data.summary,
            active: 0,
            remaining: mine.data.summary.limit,
            endingSoon: 0,
          },
        }
      : mine.data

  return (
    <Container className="flex flex-col gap-8 py-10 md:py-14">
      <header className="flex flex-col gap-2">
        <Link
          href="/sample"
          className="inline-flex h-10 items-center self-start text-sm text-link underline-offset-4 hover:underline"
        >
          ← 견본 항목
        </Link>
        <h1 className="text-2xl font-bold md:text-3xl">내 신청</h1>
        <p className="text-muted">
          진행 중인 신청을 보고, 필요 없으면 취소할 수 있어요.
        </p>
      </header>

      {state === "loading" ? (
        <MeLoading />
      ) : guest ? (
        <Alert status="default">
          <Alert.Indicator />
          <Alert.Content>
            <Alert.Title>로그인하면 내 신청을 볼 수 있어요</Alert.Title>
            <Alert.Description>
              로그인한 뒤 다시 들어와 주세요.
            </Alert.Description>
          </Alert.Content>
        </Alert>
      ) : state === "error" || !data || !settings.ok ? (
        <Alert status="danger">
          <Alert.Indicator />
          <Alert.Content>
            <Alert.Title>내 신청을 불러오지 못했어요</Alert.Title>
            <Alert.Description>
              잠시 뒤 다시 시도해 주세요. 계속 안 되면 고객센터에 알려 주세요.
            </Alert.Description>
            <Link
              href="/sample/me"
              className={cn(buttonVariants({ size: "sm" }), "mt-3 self-start")}
            >
              다시 시도
            </Link>
          </Alert.Content>
        </Alert>
      ) : (
        <>
          <Summary data={data} settings={settings.data} />
          <CommandResultProvider
            key={state ?? ""}
            initial={cancelReviewResult(state)}
          >
            <section aria-labelledby="active" className="flex flex-col gap-4">
              <h2 id="active" className="text-xl font-bold">
                진행 중{" "}
                <span className="text-accent tabular-nums">
                  {data.active.length}
                </span>
              </h2>
              <CommandResultSlot />
              {data.active.length ? (
                <ul className="flex flex-col divide-y divide-separator border-y border-separator">
                  {data.active.map((r, i) => (
                    <li
                      key={r.id}
                      data-row={r.id}
                      className="flex flex-col gap-3 py-4 sm:flex-row sm:items-start sm:justify-between"
                    >
                      <RequestLines request={r} today={settings.data.today} />
                      <CancelRequest
                        key={`${r.id}:${state ?? ""}`}
                        request={r}
                        review={
                          i === 0
                            ? {
                                open:
                                  state === "cancel-confirm" ||
                                  state === "cancel-pending",
                                pending: state === "cancel-pending",
                              }
                            : undefined
                        }
                      />
                    </li>
                  ))}
                </ul>
              ) : (
                <Empty
                  title="진행 중인 신청이 없어요"
                  text="항목 화면에서 단위를 선택해 신청할 수 있어요."
                  next={["/sample", "항목 보러 가기"]}
                />
              )}
            </section>
          </CommandResultProvider>
          <section aria-labelledby="past" className="flex flex-col gap-4">
            <h2 id="past" className="text-xl font-bold">
              지난 신청
            </h2>
            {data.past.length ? (
              <ul className="flex flex-col divide-y divide-separator border-y border-separator">
                {data.past.map((r) => (
                  <li
                    key={r.id}
                    className="flex flex-col gap-2 py-4 sm:flex-row sm:items-start sm:justify-between"
                  >
                    <RequestLines request={r} today={settings.data.today} />
                    <Chip
                      size="sm"
                      variant="soft"
                      color={r.status === "expired" ? "warning" : "default"}
                      className="self-start"
                    >
                      {requestStatusLabel[r.status]}
                    </Chip>
                  </li>
                ))}
              </ul>
            ) : (
              <Empty
                title="지난 신청이 없어요"
                text="끝났거나 취소 · 만료된 신청이 여기에 남아요."
              />
            )}
          </section>
        </>
      )}
    </Container>
  )
}

function Summary({ data, settings }: { data: MyRequests; settings: Settings }) {
  const { summary, user } = data
  const stat =
    "flex flex-col gap-1 rounded-(--card-radius) bg-surface-secondary p-5"
  return (
    <dl className="grid gap-3 sm:grid-cols-3">
      <div className={stat}>
        <dt className="text-sm text-muted">진행 중</dt>
        <dd className="text-2xl font-bold tabular-nums">
          {summary.active}
          {summary.limit !== null && (
            <span className="text-base font-normal text-muted">
              {" "}
              / {summary.limit}개
            </span>
          )}
        </dd>
        <dd className="text-sm text-muted">
          {summary.remaining === null
            ? "플러스 등급 — 한도 없음"
            : summary.remaining > 0
              ? `${summary.remaining}개 더 신청할 수 있어요`
              : "한도에 닿았어요 — 하나를 취소하면 새로 신청할 수 있어요"}
        </dd>
      </div>
      <div className={stat}>
        <dt className="text-sm text-muted">종료 임박</dt>
        <dd className="text-2xl font-bold tabular-nums">
          {summary.endingSoon}
          <span className="text-base font-normal text-muted">개</span>
        </dd>
        <dd className="text-sm text-muted">내일 종료되는 신청</dd>
      </div>
      <div className={stat}>
        <dt className="text-sm text-muted">등급</dt>
        <dd className="text-lg font-bold">
          {user.name} · {tierLabel[user.tier]}
        </dd>
        <dd className="text-sm text-muted">
          {user.tier === "plus"
            ? "기한 없음 · 제한 단위까지 신청할 수 있어요"
            : `기한 있음(${settings.datedDays}일) · 일반 단위를 신청할 수 있어요`}
        </dd>
      </div>
    </dl>
  )
}

function RequestLines({
  request: r,
  today,
}: {
  request: Request
  today: string
}) {
  const soon =
    r.status === "active" &&
    r.endsAt !== null &&
    daysBetween(today, r.endsAt) <= 1
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <Link
        href={`/sample/items/${r.item.id}`}
        className="font-semibold underline-offset-4 hover:underline"
      >
        {r.item.title}
      </Link>
      <span className="text-sm text-muted">
        {r.location.name} · {optionLabel[r.option]} · {formatDate(r.createdAt)}{" "}
        신청
      </span>
      <span className="flex flex-wrap items-center gap-2 text-sm">
        {r.endsAt ? `${formatDate(r.endsAt)}에 끝나요` : "종료일 없음"}
        {r.status === "active" && r.endsAt && (
          <Chip size="sm" variant="soft" color={soon ? "warning" : "default"}>
            {dueLabel(today, r.endsAt)}
          </Chip>
        )}
      </span>
    </div>
  )
}

function Empty({
  title,
  text,
  next,
}: {
  title: string
  text: string
  next?: [string, string]
}) {
  return (
    <EmptyState className="flex flex-col items-start gap-2 rounded-(--card-radius) border border-dashed border-separator p-6">
      <p className="font-semibold text-foreground">{title}</p>
      <p>{text}</p>
      {next && (
        <Link
          href={next[0]}
          className="mt-1 font-semibold text-link underline underline-offset-4"
        >
          {next[1]}
        </Link>
      )}
    </EmptyState>
  )
}

function MeLoading() {
  return (
    <div role="status" className="flex flex-col gap-6">
      <span className="sr-only">내 신청을 불러오는 중이에요</span>
      <div aria-hidden className="grid gap-3 sm:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} className="h-28 rounded-(--card-radius)" />
        ))}
      </div>
      <div aria-hidden className="flex flex-col gap-4">
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex flex-col gap-2">
            <Skeleton className="h-5 w-2/3 rounded" />
            <Skeleton className="h-4 w-1/2 rounded" />
          </div>
        ))}
      </div>
    </div>
  )
}
