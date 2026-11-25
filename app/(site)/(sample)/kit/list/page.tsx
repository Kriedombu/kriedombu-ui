import type { Metadata } from "next"
import Link from "next/link"
import { EmptyState, buttonVariants } from "@heroui/react"

import {
  type ActiveFilter,
  ActiveFilters,
} from "@/components/kit/active-filters"
import { FilterDrawer } from "@/components/kit/filter-drawer"
import { ItemCard } from "@/components/kit/item-card"
import { reviewState } from "@/components/review/mode"
import {
  FilterCheck,
  FilterRadio,
  FilterSelect,
  ListPending,
  ListQueryProvider,
  SortSelect,
} from "@/components/kit/list-filters"
import { keepFor, one, pageOf } from "@/components/kit/list-query"
import { PageLinks } from "@/components/kit/page-links"
import { CoverPlaceholder } from "@/components/kit/placeholder"
import { QueryChips } from "@/components/kit/query-chips"
import { SearchForm } from "@/components/kit/search-form"
import {
  categoryName,
  placeName,
  sampleCategories,
  sampleItems,
  samplePlaces,
  sampleStatusLabel,
} from "@/lib/sample/kit"
import { cn } from "@/lib/utils"

import { KitPage, type SearchParams } from "../_parts/kit-page"
import { Eyebrow, Meta } from "../_parts/sample-bits"

export const metadata: Metadata = { title: "목록 — 부품 견본" }

const STATES = [
  { id: "empty", label: "빈 결과" },
  { id: "filters", label: "아래 필터 서랍" },
  { id: "filters-right", label: "오른쪽 필터 서랍" },
] as const

// 견본 — 목록 상태를 주소에(backlog 17 · B4). 검색어(q) · 분류(category · 칩) · 위치(place · 고르기) · 상태(status · 라디오) ·
// 자리 남은 것만(left · 체크) · 정렬(sort) · 쪽(page). 거르기는 lg부터 왼쪽 칸, 그 아래는 필터 서랍(backlog 18 · B5)
// ?state=empty(빈 결과) · filters(아래 서랍 연 채) · filters-right(오른쪽 서랍 연 채) — 상태 스위치, 조건을 바꾸면 지워진다
const PATH = "/kit/list"
const SIZE = 6
const SORTS = [
  { value: "new", label: "날짜 빠른 순" },
  { value: "title", label: "이름순" },
  { value: "applied", label: "신청 많은 순" },
]
const STATUSES = Object.entries(sampleStatusLabel).map(([value, label]) => ({
  value,
  label,
}))

// 거르기 묶음 — 왼쪽 칸(lg부터)과 서랍(그 아래)이 같이 쓴다
function Filters() {
  return (
    <>
      <FilterSelect
        param="place"
        label="위치"
        allLabel="모든 위치"
        options={samplePlaces.map((p) => ({ value: p.id, label: p.name }))}
      />
      <FilterRadio param="status" label="상태" options={STATUSES} />
      <FilterCheck param="left" label="자리 남은 것만" />
    </>
  )
}

export default async function ListSamplePage({
  searchParams,
}: {
  searchParams: SearchParams
}) {
  const sp = await searchParams
  const q = one(sp.q)
  const category = one(sp.category)
  const place = one(sp.place)
  const status = one(sp.status)
  const left = one(sp.left) === "1"
  const sort = one(sp.sort) ?? "new"
  // 상태 스위치 — empty(빈 결과) · filters(아래 서랍 연 채) · filters-right(오른쪽 서랍 연 채). 검토 모드에서만(backlog 14)
  const state = reviewState(STATES, sp.state)
  const filterCount = [place, status, left].filter(Boolean).length

  const rows = sampleItems
    .filter(
      (s) =>
        (!q ||
          `${s.title} ${s.summary}`.toLowerCase().includes(q.toLowerCase())) &&
        (!category || s.category === category) &&
        (!place || s.place === place) &&
        (!status || s.status === status) &&
        (!left || s.applied < s.capacity)
    )
    .sort((a, b) =>
      sort === "title"
        ? a.title.localeCompare(b.title, "ko", { numeric: true })
        : sort === "applied"
          ? b.applied - a.applied
          : a.date.localeCompare(b.date)
    )
  const total = state === "empty" ? 0 : rows.length
  const pageCount = Math.max(1, Math.ceil(total / SIZE))
  const page = Math.min(pageOf(sp), pageCount)
  const from = (page - 1) * SIZE
  const shown = total ? rows.slice(from, from + SIZE) : []

  const active: ActiveFilter[] = [
    q && { key: "q", label: `검색어 ‘${q}’` },
    category && { key: "category", label: `분류: ${categoryName(category)}` },
    place && { key: "place", label: `위치: ${placeName(place)}` },
    status && {
      key: "status",
      label: `상태: ${sampleStatusLabel[status as keyof typeof sampleStatusLabel] ?? status}`,
    },
    left && { key: "left", label: "자리 남은 것만" },
  ].filter((x): x is ActiveFilter => Boolean(x))

  return (
    <KitPage
      title="목록 — 주소에 남는 상태"
      lead="검색어 · 필터 · 정렬 · 페이지가 모두 주소에 남는다 — 새로고침 · 뒤로 가기 · 공유 뒤에도 그대로. 검색 폼 · 칩 · 적용된 필터 · 페이지 번호는 링크(GET)라 자바스크립트 없이도 간다. 선택 · 라디오 · 체크 · 정렬은 바꾸면 바로 주소가 바뀌고(router.replace · 스크롤 그대로) 페이지 번호 · 상태 스위치는 지워진다."
      source="backlog 17 · B4"
    >
      <ListQueryProvider>
        <div className="flex flex-col gap-6">
          <SearchForm
            action={PATH}
            label="항목 검색"
            placeholder="제목 · 설명"
            defaultValue={q}
            keep={keepFor(sp)}
            className="max-w-xl"
          />
          <QueryChips
            path={PATH}
            sp={sp}
            param="category"
            label="분류"
            options={sampleCategories.map((c) => ({
              value: c.id,
              label: c.name,
            }))}
          />
          <div className="grid gap-8 lg:grid-cols-[15rem_minmax(0,1fr)]">
            <section
              aria-label="필터"
              className="hidden flex-col gap-6 lg:flex"
            >
              <Filters />
            </section>

            <div className="flex min-w-0 flex-col gap-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <p role="status" className="font-semibold">
                    {q ? `‘${q}’ 검색 결과 ${total}개` : `항목 ${total}개`}
                  </p>
                  <ListPending />
                </div>
                <div className="flex items-center gap-2">
                  {/* 좁으면 아래 서랍(폰) · 중간 폭은 오른쪽 서랍 · lg부터는 왼쪽 거르기 칸 */}
                  <FilterDrawer
                    count={filterCount}
                    resultLabel={`결과 ${total}개 보기`}
                    defaultOpen={state === "filters"}
                    className="md:hidden"
                  >
                    <Filters />
                  </FilterDrawer>
                  <FilterDrawer
                    placement="right"
                    count={filterCount}
                    resultLabel={`결과 ${total}개 보기`}
                    defaultOpen={state === "filters-right"}
                    className="hidden md:block lg:hidden"
                  >
                    <Filters />
                  </FilterDrawer>
                  <SortSelect options={SORTS} defaultValue="new" />
                </div>
              </div>
              <ActiveFilters path={PATH} sp={sp} items={active} />

              {shown.length ? (
                <ul className="grid gap-3 md:grid-cols-2">
                  {shown.map((item) => (
                    <li key={item.id}>
                      <ItemCard
                        layout="horizontal"
                        headingLevel="h2"
                        href={`/kit/card/${item.id}`}
                        title={item.title}
                        media={
                          <CoverPlaceholder seed={item.id} title={item.title} />
                        }
                        eyebrow={<Eyebrow item={item} />}
                        meta={<Meta item={item} />}
                        className="h-full"
                      />
                    </li>
                  ))}
                </ul>
              ) : (
                <EmptyState className="flex flex-col items-start gap-3 rounded-(--card-radius) border border-dashed border-border p-6">
                  <p className="text-base font-semibold text-foreground">
                    {q
                      ? `‘${q}’에 맞는 항목이 없어요`
                      : "조건에 맞는 항목이 없어요"}
                  </p>
                  <p>검색어를 줄이거나 필터를 해제해 보세요.</p>
                  <Link
                    href={PATH}
                    className={cn(
                      buttonVariants({ variant: "outline", size: "sm" })
                    )}
                  >
                    필터 초기화
                  </Link>
                </EmptyState>
              )}

              <PageLinks
                path={PATH}
                sp={sp}
                page={page}
                pageCount={pageCount}
                summary={`${total}개 중 ${from + 1}–${Math.min(from + SIZE, total)}`}
              />
            </div>
          </div>
        </div>
      </ListQueryProvider>
    </KitPage>
  )
}
