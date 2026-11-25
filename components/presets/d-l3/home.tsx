// D-L3 ① 메인 — 변형 이름 「d-l3」
// 근거: 도서관 잎 D-L3(Dribbble 21702579 · app/s/d-l3/page.tsx) — 큰 첫 화면 없음:
//   흰 카드 넘김 줄(오른쪽 끝에 걸친 동그란 화살표) → 칩 탭(채운 칩이 지금 것) → 4열 그림 격자 → 둘째 묶음 + 「모두 보기」
//   | 오른쪽 1/4 내 현황 칸. 좁은 폭(근거 없음): 한 열 — 줄 → 칩 → 격자 → 내 현황
// 쓰는 칸: primary · browse · ranked · profile (HomeModel)
import Link from "next/link"

import { QueryChips } from "@/components/kit/query-chips"
import { Rail } from "@/components/kit/rail"
import { Container } from "@/components/site/container"

import { ErrorBlock, LoadingTiles } from "../parts"
import type { HomeModel, ShelfModel } from "../types"
import { ProfilePanel } from "./profile"
import { CoverTile, RailCard } from "./tile"

/** 칩 탭 — 회색 알약, 고른 칩은 강조색으로 채움(공용 QueryChips의 칩 칸) */
export const chipTab =
  "border-0 bg-default px-4 text-[0.95rem] font-normal text-foreground hover:bg-default-hover aria-[current=true]:bg-accent aria-[current=true]:font-medium aria-[current=true]:text-accent-foreground"

/** 흰 카드 넘김 줄 — 화살표가 줄 양 끝에 걸친다(끝에 닿으면 감춘다 — 키보드 포커스가 닿으면 보인다) */
export function ShelfRail({ shelf }: { shelf: ShelfModel }) {
  const arrow =
    "absolute top-[calc(50%+1.375rem)] z-10 size-9 -translate-y-1/2 rounded-full border-0 bg-surface text-accent shadow-[0_2px_10px_rgb(31_31_36/0.18)] hover:bg-accent-soft aria-disabled:not-focus-visible:opacity-0"
  return (
    <Rail
      title={shelf.title}
      label={shelf.label}
      dots={false}
      className="relative"
      classNames={{
        heading: "text-[1.05rem] font-bold",
        controls: "contents",
        button: arrow,
        prev: "left-2",
        next: "right-2",
        item: "w-36 md:w-40",
      }}
    >
      {shelf.items.map((t) => (
        <RailCard key={t.id} tile={t} />
      ))}
    </Rail>
  )
}

export function ShelfHome({ model: m }: { model: HomeModel }) {
  const { chips } = m.browse
  return (
    <Container className="grid grid-cols-1 gap-10 pt-4 lg:grid-cols-[minmax(0,1fr)_18.5rem] lg:gap-8 xl:gap-10">
      <div className="flex min-w-0 flex-col gap-10">
        <h1 className="sr-only">{m.title}</h1>
        {m.state === "loading" ? (
          <LoadingTiles className="md:grid-cols-4" />
        ) : m.state === "error" ? (
          <ErrorBlock error={m.error} />
        ) : (
          <>
            <ShelfRail shelf={m.primary} />
            <section
              aria-labelledby="home-browse"
              className="flex flex-col gap-6"
            >
              <h2 id="home-browse" className="sr-only">
                {chips.label}별로 둘러보기
              </h2>
              <QueryChips
                path={chips.path}
                sp={chips.sp}
                param={chips.param}
                label={chips.label}
                allLabel={chips.allLabel}
                options={chips.options}
                classNames={{ chip: chipTab }}
              />
              <ul className="grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-3 md:grid-cols-4">
                {m.browse.items.map((t) => (
                  <li key={t.id}>
                    <CoverTile tile={t} />
                  </li>
                ))}
              </ul>
            </section>
            <section
              aria-labelledby="home-ranked"
              className="flex flex-col gap-5"
            >
              <div className="flex items-end justify-between gap-4">
                <h2
                  id="home-ranked"
                  className="font-heading text-[1.05rem] font-bold"
                >
                  {m.ranked.title}
                </h2>
                {m.ranked.more && (
                  <Link
                    href={m.ranked.more.href}
                    className="inline-flex min-h-10 items-center text-sm font-medium text-link hover:underline"
                  >
                    {m.ranked.more.label}
                  </Link>
                )}
              </div>
              <ul className="grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-3 md:grid-cols-4">
                {m.ranked.items.map((t) => (
                  <li key={t.id}>
                    <CoverTile tile={t} />
                  </li>
                ))}
              </ul>
            </section>
          </>
        )}
      </div>
      <ProfilePanel
        profile={m.profile}
        guest={m.guest}
        loading={m.state === "loading"}
      />
    </Container>
  )
}
