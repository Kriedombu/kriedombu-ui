// 견본 ① 항목 목록 — 서버 조회(lib/api/server.ts → 계약 listItems)만 쓰는 단순한 목록(템플릿 견본)
// 검토 상태(?state=): 불러오는 중 · 빈 결과 · 오류 — 검토 모드에서만
import type { Metadata } from "next"
import Link from "next/link"
import {
  Alert,
  Chip,
  EmptyState,
  Skeleton,
  buttonVariants,
} from "@heroui/react"

import { reviewState } from "@/components/review/mode"
import { Container } from "@/components/site/container"
import { listItems } from "@/lib/api/server"
import type { ItemPage, ItemSummary, Problem } from "@/lib/api/types"
import { cn } from "@/lib/utils"

import { type SearchParams, one } from "@/lib/sample/screens/format"
import { LIST_STATES } from "@/lib/sample/screens/states"

export const metadata: Metadata = { title: "견본 항목" }

const SIZE = 6

export default async function SampleItems({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  const sp = await searchParams
  const state = reviewState(LIST_STATES, sp.state)
  const n = Number(one(sp.page) ?? 1)
  const page = Number.isInteger(n) && n > 0 ? n : 1
  const r = await listItems({ page, size: SIZE })

  const problem: Pick<Problem, "title" | "detail"> | null =
    state === "error"
      ? {
          title: "항목을 불러오지 못했어요",
          detail:
            "잠시 뒤 다시 시도해 주세요. 계속 안 되면 고객센터에 알려 주세요.",
        }
      : r.ok
        ? null
        : r.problem
  const data: ItemPage | null =
    state === "empty"
      ? { items: [], page: 1, size: SIZE, total: 0 }
      : r.ok
        ? r.data
        : null

  return (
    <Container className="flex flex-col gap-8 py-10 md:py-14">
      <header className="flex flex-col gap-2">
        <h1 className="text-2xl font-bold md:text-3xl">견본 항목</h1>
        <p className="text-muted">
          템플릿 견본 — 계약에서 만든 API 클라이언트로 목 데이터를 읽어요.{" "}
          <Link
            href="/sample/me"
            className="font-semibold text-link underline underline-offset-4"
          >
            내 신청
          </Link>
        </p>
      </header>

      {state === "loading" ? (
        <ListLoading />
      ) : problem || !data ? (
        <Alert status="danger">
          <Alert.Indicator />
          <Alert.Content>
            <Alert.Title>{problem?.title}</Alert.Title>
            <Alert.Description>{problem?.detail}</Alert.Description>
            <Link
              href="/sample"
              className={cn(buttonVariants({ size: "sm" }), "mt-3 self-start")}
            >
              다시 시도
            </Link>
          </Alert.Content>
        </Alert>
      ) : data.total === 0 ? (
        <EmptyState className="flex flex-col items-start gap-3 rounded-(--card-radius) border border-dashed border-separator p-8">
          <p className="text-lg font-semibold text-foreground">
            보여 드릴 항목이 없어요
          </p>
          <p>항목이 생기면 여기에 보여요. 잠시 뒤 다시 확인해 주세요.</p>
          <Link
            href="/sample"
            className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
          >
            새로고침
          </Link>
        </EmptyState>
      ) : (
        <>
          <p className="text-sm text-muted">
            항목 {data.total}개 · {data.page}/
            {Math.max(1, Math.ceil(data.total / data.size))}페이지
          </p>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {data.items.map((item) => (
              <li key={item.id}>
                <ItemCard item={item} />
              </li>
            ))}
          </ul>
          <Pager page={data.page} size={data.size} total={data.total} />
        </>
      )}
    </Container>
  )
}

function ItemCard({ item }: { item: ItemSummary }) {
  return (
    <article className="flex h-full flex-col gap-2 rounded-(--card-radius) border border-separator p-5">
      <p className="text-sm text-muted">{item.category.name}</p>
      <h2 className="text-lg leading-snug font-semibold">
        <Link
          href={`/sample/items/${item.id}`}
          className="underline-offset-4 hover:underline"
        >
          {item.title}
        </Link>
      </h2>
      <p className="text-sm text-muted">{item.subtitle}</p>
      <ul className="mt-auto flex flex-wrap gap-x-3 gap-y-1 pt-2 text-sm">
        {item.availability.map((a) => (
          <li key={a.location.id}>
            {a.location.name} · 가능{" "}
            <span className="tabular-nums">
              {a.available}/{a.total}
            </span>
          </li>
        ))}
      </ul>
      {item.hasRestricted && (
        <Chip size="sm" variant="soft" className="self-start">
          제한 단위 있음
        </Chip>
      )}
    </article>
  )
}

function ListLoading() {
  return (
    <div role="status" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <span className="sr-only">항목을 불러오는 중이에요</span>
      {Array.from({ length: SIZE }, (_, i) => (
        <div
          key={i}
          aria-hidden
          className="flex flex-col gap-3 rounded-(--card-radius) border border-separator p-5"
        >
          <Skeleton className="h-4 w-16 rounded" />
          <Skeleton className="h-6 w-3/4 rounded" />
          <Skeleton className="h-4 w-full rounded" />
          <Skeleton className="mt-2 h-4 w-1/2 rounded" />
        </div>
      ))}
    </div>
  )
}

function Pager({
  page,
  size,
  total,
}: {
  page: number
  size: number
  total: number
}) {
  const last = Math.max(1, Math.ceil(total / size))
  if (last === 1) return null
  const href = (p: number) => (p === 1 ? "/sample" : `/sample?page=${p}`)
  const link = cn(buttonVariants({ variant: "outline", size: "md" }))
  return (
    <nav aria-label="페이지" className="flex items-center gap-3">
      {page > 1 && (
        <Link href={href(page - 1)} className={link}>
          이전 페이지
        </Link>
      )}
      <span className="text-sm text-muted tabular-nums">
        {page} / {last}
      </span>
      {page < last && (
        <Link href={href(page + 1)} className={link}>
          다음 페이지
        </Link>
      )}
    </nav>
  )
}
