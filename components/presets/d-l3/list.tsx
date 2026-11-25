// D-L3 ① 목록 — 변형 이름 「d-l3」
// 근거: 도서관 잎 D-L3 책 찾기(app/s/d-l3/books/page.tsx) — 칩 탭(위치) + 4열 그림 격자, 검색은 머리글 흰 칸 |
//   오른쪽 1/4 내 현황 칸. 칩 줄 아래 결과 수 · 분류 고르기 · 할 수 있는 것만 · 정렬 한 줄(갤러리 과반 「위 칩 · 고르기 줄」)
// 좁은 폭(근거 없음): 검색 칸이 본문 위로(md 아래 — 머리글 검색이 서랍에 들어간 폭) · 거르기 서랍 · 내 현황은 아래로
import { ActiveFilters } from "@/components/kit/active-filters"
import {
  FilterCheck,
  FilterSelect,
  ListPending,
  ListQueryProvider,
  SortSelect,
} from "@/components/kit/list-filters"
import { PageLinks } from "@/components/kit/page-links"
import { QueryChips } from "@/components/kit/query-chips"
import { SearchForm } from "@/components/kit/search-form"
import { Container } from "@/components/site/container"

import { EmptyBlock, ErrorBlock, FilterDrawers, LoadingTiles } from "../parts"
import type { ListModel } from "../types"
import { chipTab } from "./home"
import { ProfilePanel } from "./profile"
import { CoverTile } from "./tile"

export function ShelfList({ model: m }: { model: ListModel }) {
  return (
    <ListQueryProvider>
      <Container className="grid grid-cols-1 gap-10 pt-4 lg:grid-cols-[minmax(0,1fr)_18.5rem] lg:gap-8 xl:gap-10">
        <div className="flex min-w-0 flex-col gap-5">
          <h1 className="font-heading text-[1.35rem] font-bold">{m.title}</h1>
          <SearchForm
            action={m.path}
            label={m.search.label}
            placeholder={m.search.placeholder}
            defaultValue={m.search.defaultValue}
            keep={m.search.keep}
            hideSubmit
            className="md:hidden"
          />
          <QueryChips
            path={m.path}
            sp={m.sp}
            {...m.place}
            classNames={{ chip: chipTab }}
          />
          <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
            <div className="flex items-center gap-2 pb-2">
              <p role="status" className="font-semibold">
                {m.state === "ready" ? m.summary : ""}
              </p>
              <ListPending />
            </div>
            <div className="hidden items-end gap-4 lg:flex">
              <FilterSelect {...m.category} className="w-44" />
              <FilterCheck {...m.only} className="pb-2" />
              <SortSelect {...m.sort} hideLabel={false} />
            </div>
            <div className="flex items-center gap-2 lg:hidden">
              <FilterDrawers model={m} />
              <SortSelect {...m.sort} className="w-40" />
            </div>
          </div>
          <ActiveFilters path={m.path} sp={m.sp} items={m.active} />
          {m.state === "loading" ? (
            <LoadingTiles className="sm:grid-cols-3 md:grid-cols-4" />
          ) : m.state === "error" ? (
            <ErrorBlock error={m.error} />
          ) : m.state === "empty" ? (
            <EmptyBlock empty={m.empty} />
          ) : (
            <>
              <ul className="mt-1 grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-3 md:grid-cols-4">
                {m.items.map((t) => (
                  <li key={t.id}>
                    <CoverTile tile={t} headingLevel="h2" />
                  </li>
                ))}
              </ul>
              <PageLinks
                path={m.path}
                sp={m.sp}
                page={m.page}
                pageCount={m.pageCount}
                className="justify-center"
                classNames={{ list: "self-center", link: "rounded-full" }}
              />
            </>
          )}
        </div>
        <ProfilePanel
          profile={m.profile}
          guest={m.guest}
          loading={m.state === "loading"}
        />
      </Container>
    </ListQueryProvider>
  )
}
