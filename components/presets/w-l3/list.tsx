// W-L3 ① 목록 — 변형 이름 「w-l3」(배치만 — 글꼴 · 요소는 D 계열)
// 근거: 도서관 잎 W-L3 책 찾기(826 Digital · app/s/w-l3/books/page.tsx) — 글 머리(가운데 큰 제목 + 한 줄) → 넓은 검색(오른쪽 칸 위)
//   → 왼쪽 거르기 칸(걸린 조건 상자 · 분류 칩 · 접는 묶음) + 오른쪽 위 정렬 → 2열 카드 → 「n개 중 m개」 + 더 보기
//   좁은 폭: 거르기 서랍 · 정렬 한 줄 + 2열
// 더 보기: 주소의 page를 「묶음 n개까지 보이기」로 쓴다(쓰는 쪽이 model.more에 다음 주소) — 거르기를 바꾸면 처음 묶음으로(공용 거르기가 page를 지운다)
// 바꾼 것(사용자 판정): 밑줄만 있는 거대한 표시용 글꼴 검색 칸 → 큰 입력칸 + 평범한 단추 · 검정 각진 「더 보기」 → 테두리 단추
import Link from "next/link"
import { Disclosure, buttonVariants } from "@heroui/react"

import { ActiveFilters } from "@/components/kit/active-filters"
import {
  FilterCheck,
  FilterRadio,
  ListPending,
  ListQueryProvider,
  SortSelect,
} from "@/components/kit/list-filters"
import { QueryChips } from "@/components/kit/query-chips"
import { SearchForm } from "@/components/kit/search-form"
import { Container } from "@/components/site/container"
import { cn } from "@/lib/utils"

import { EmptyBlock, ErrorBlock, FilterDrawers, LoadingTiles } from "../parts"
import type { ListModel } from "../types"
import { LineCard } from "./card"

/** 왼쪽 칸의 접는 묶음 */
function Group({
  title,
  open,
  children,
}: {
  title: string
  open: boolean
  children: React.ReactNode
}) {
  return (
    <Disclosure
      defaultExpanded={open}
      className="border-b border-separator py-4"
    >
      <Disclosure.Heading level={3}>
        <Disclosure.Trigger className="flex min-h-10 w-full items-center justify-between gap-2 text-lg font-semibold">
          {title}
          <Disclosure.Indicator className="size-4" />
        </Disclosure.Trigger>
      </Disclosure.Heading>
      <Disclosure.Content>
        <Disclosure.Body className="pt-3">{children}</Disclosure.Body>
      </Disclosure.Content>
    </Disclosure>
  )
}

export function SidebarList({ model: m }: { model: ListModel }) {
  const placeOn = Boolean(m.sp[m.place.param])
  const onlyOn = Boolean(m.sp[m.only.param])
  return (
    <ListQueryProvider>
      <Container className="flex flex-col items-center gap-3 pt-12 text-center lg:pt-16">
        <h1 className="font-heading text-[2.25rem] leading-tight font-bold tracking-tight lg:text-5xl">
          {m.title}
        </h1>
        <p className="text-lg text-muted">{m.lead}</p>
      </Container>

      <Container className="grid grid-cols-1 gap-x-14 gap-y-8 pt-10 lg:grid-cols-[16rem_minmax(0,1fr)] lg:pt-12">
        <div className="lg:col-start-2">
          <SearchForm
            action={m.path}
            label={m.search.label}
            placeholder={m.search.placeholder}
            defaultValue={m.search.defaultValue}
            keep={m.search.keep}
            classNames={{
              group: "h-14",
              input: "text-lg",
              submit: "h-14 px-8 text-base font-semibold",
            }}
          />
        </div>

        <aside
          aria-labelledby="list-filter"
          className="hidden flex-col gap-6 lg:col-start-1 lg:row-start-2 lg:flex"
        >
          <h2 id="list-filter" className="text-2xl font-bold">
            필터
          </h2>
          {m.active.length > 0 && (
            <ActiveFilters
              path={m.path}
              sp={m.sp}
              items={m.active}
              className="rounded-(--card-radius) bg-(--panel) p-4"
            />
          )}
          <div className="flex flex-col">
            <div className="flex flex-col gap-3 border-b border-separator pb-5">
              <h3 className="text-lg font-semibold">{m.category.label}</h3>
              <QueryChips path={m.path} sp={m.sp} {...m.category} />
            </div>
            <Group title={m.place.label} open={placeOn}>
              <FilterRadio {...m.place} classNames={{ label: "sr-only" }} />
            </Group>
            <Group title={m.only.label} open={onlyOn}>
              <FilterCheck {...m.only} />
            </Group>
          </div>
        </aside>

        <div className="flex min-w-0 flex-col gap-6 lg:col-start-2 lg:row-start-2">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <FilterDrawers model={m} className="lg:hidden" />
            <div className="order-last flex w-full items-center gap-2 lg:order-none lg:w-auto">
              <p role="status" className="font-semibold lg:text-lg">
                {m.state === "ready" ? m.summary : ""}
              </p>
              <ListPending />
            </div>
            <SortSelect {...m.sort} className="w-40 lg:w-44" />
          </div>

          {m.state === "loading" ? (
            <LoadingTiles count={4} className="sm:gap-6" />
          ) : m.state === "error" ? (
            <ErrorBlock error={m.error} />
          ) : m.state === "empty" ? (
            <EmptyBlock empty={m.empty} />
          ) : (
            <>
              <ul className="grid grid-cols-2 gap-3 sm:gap-6">
                {m.items.map((t) => (
                  <li key={t.id}>
                    <LineCard tile={t} headingLevel="h2" />
                  </li>
                ))}
              </ul>
              <div className="flex flex-col items-center gap-3 pt-4">
                <p className="text-sm text-muted">
                  {m.total}개 중 {m.items.length}개
                </p>
                {m.more && (
                  <Link
                    href={m.more.href}
                    scroll={false}
                    className={cn(
                      buttonVariants({ variant: "outline", size: "lg" }),
                      "px-14"
                    )}
                  >
                    더 보기
                  </Link>
                )}
              </div>
            </>
          )}
        </div>
      </Container>
    </ListQueryProvider>
  )
}
