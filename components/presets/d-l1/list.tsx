// D-L1 ① 목록 — 변형 이름 「d-l1」
// 근거: 도서관 잎 D-L1 책 찾기(app/s/d-l1/books/page.tsx) — 샷에 없어 갤러리 과반 모양(S4a): 검색 칸이 결과 위 ·
//   칩 · 고르기 한 줄로 거르기(위치 ▾ · 분류 칩 · 할 수 있는 것만 · 정렬 ▾ 오른쪽) · 흰 카드 4열 · 쪽 번호
// 좁은 폭(lg 아래)은 거르기 서랍 + 정렬. 상태는 모두 주소에(공용 거르기 · 칩 · 걸린 조건 · 쪽 번호)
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
import { CardTile } from "./tile"

export function ChipRowList({ model: m }: { model: ListModel }) {
  return (
    <ListQueryProvider>
      <Container className="flex flex-col gap-6 pt-6 lg:pt-10">
        <h1 className="font-heading text-[2rem] leading-tight font-medium tracking-tight">
          {m.title}
        </h1>
        <SearchForm
          action={m.path}
          label={m.search.label}
          placeholder={m.search.placeholder}
          defaultValue={m.search.defaultValue}
          keep={m.search.keep}
          className="max-w-3xl"
          classNames={{ submit: "h-11 px-7 font-semibold" }}
        />
        <div className="hidden flex-wrap items-end gap-x-6 gap-y-4 lg:flex">
          <FilterSelect {...m.place} className="w-44" />
          <QueryChips
            path={m.path}
            sp={m.sp}
            {...m.category}
            classNames={{
              chip: "rounded-[calc(var(--radius)*2.5)] bg-surface",
            }}
          />
          <FilterCheck {...m.only} className="pb-2" />
          <SortSelect {...m.sort} className="ml-auto" />
        </div>
        <div className="flex flex-wrap items-center gap-2 lg:hidden">
          <FilterDrawers model={m} />
          <SortSelect {...m.sort} className="ml-auto w-40" />
        </div>
        <ActiveFilters path={m.path} sp={m.sp} items={m.active} />
        <div className="flex items-center gap-2">
          <p role="status" className="font-medium">
            {m.state === "ready" ? m.summary : ""}
          </p>
          <ListPending />
        </div>
        {m.state === "loading" ? (
          <LoadingTiles className="sm:grid-cols-3 md:gap-x-8 lg:grid-cols-4" />
        ) : m.state === "error" ? (
          <ErrorBlock error={m.error} />
        ) : m.state === "empty" ? (
          <EmptyBlock empty={m.empty} />
        ) : (
          <>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:gap-x-8 lg:grid-cols-4">
              {m.items.map((t) => (
                <li key={t.id}>
                  <CardTile tile={t} headingLevel="h2" showFacts />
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
      </Container>
    </ListQueryProvider>
  )
}
