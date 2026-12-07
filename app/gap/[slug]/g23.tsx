"use client"

// G23 Split filter 칸 문턱 ↔ 서랍 단추 문턱 후보(docs/빈틈-G15-G27-조사.md G23 「판정 항목과 그리는 법」) — 진짜 Split layout="filter" + FilterBar(검색 · 서랍 단추 · 정렬) + CardGrid
// 자리는 웹 /kit/list 꼴(ListPage가 아니라 쪽 안에 Split filter를 바로 씀 — ListPageFilterToggle을 쓸 수 없는 자리)
// 흉내(이음 CSS ../g23.css — 판정 뒤 걷는다):
//   가 toggle — FilterToggle 흉내: Split filter 상자에 이름 붙은 칸 질의를 열고(감싼 div) 단추 자리는 그 칸이 760 아래일 때만
//   나 hide — FilterDrawer hideFrom 흉내: 단추 자리가 가장 가까운 이름 kui 칸(여기서는 Split 상자)이 760 이상이면 숨음
//   다 media — Split filter 칸을 화면 1024(@media)로 덮고 단추는 화면 1024 아래(lg:hidden)
//   now — 지금 잎 꼴: 칸은 부모 760(칸 질의) 그대로 · 단추는 화면 1024 아래(lg:hidden) — 화면 약 800–1023에서 칸과 단추가 함께 보임
//   place=auto — FilterDrawer placement="auto" 흉내: 화면 질의(matchMedia)로 bottom ↔ right 한 벌(첫 그림은 bottom)
// 질의(모르는 값은 첫 값 = 권고):
//   k=toggle|hide|media|now — 판정 1 · place=auto|two|right — 판정 2(two 잎 두 벌 — 화면 768 아래 bottom · 위 right를 CSS로 하나 숨김) ·
//   bp=768|600|640 — 판정 3(auto의 문턱)
import {
  CardGrid,
  FilterBar,
  FilterDrawer,
  FilterPanel,
  OverviewPage,
  PlainFrame,
  ProductCard,
  SearchField,
  Split,
  type FilterPanelGroup,
} from "kriedombu-ui"
import { useSyncExternalStore } from "react"

import "../g23.css"
import type { GapQuery } from "./slugs"

const HERE = (q = "") => `/gap/g23${q}`

function pick<T extends string>(v: string | undefined, all: readonly T[]) {
  return (all as readonly string[]).includes(v ?? "") ? (v as T) : all[0]
}

const K = ["toggle", "hide", "media", "now"] as const
const PLACE = ["auto", "two", "right"] as const
const BP = ["768", "600", "640"] as const

const GROUPS: FilterPanelGroup[] = [
  {
    title: "분류",
    items: [
      { label: "전체", href: HERE(), isCurrent: true },
      { label: "침구", href: HERE("?cat=bed"), count: 2 },
      { label: "주방", href: HERE("?cat=kitchen"), count: 3 },
      { label: "생활", href: HERE("?cat=life"), count: 1 },
    ],
  },
]
const NAMES = [
  "겨울 담요 세트",
  "면 수건 10장",
  "유리 보관 용기",
  "보온 텀블러",
  "실내화",
  "머그잔 두 개",
] as const

const LABEL = {
  toggle: "가 FilterToggle — 칸 질의(Split filter 상자 760)",
  hide: "나 FilterDrawer hideFrom 760 — 가장 가까운 kui 칸",
  media: "다 Split filter를 화면 1024로",
  now: "지금(잎) — 칸은 부모 760 · 단추는 화면 1024",
} as const

/** placement="auto" 흉내 — 화면 질의. 서버 · 첫 그림은 bottom */
function useWide(bp: string) {
  const query = `(min-width: ${bp}px)`
  return useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia(query)
      m.addEventListener("change", cb)
      return () => m.removeEventListener("change", cb)
    },
    () => window.matchMedia(query).matches,
    () => false
  )
}

function Drawer({ placement }: { placement: "right" | "bottom" }) {
  return (
    <FilterDrawer placement={placement} resultLabel="6개 보기" count={0}>
      <FilterPanel groups={GROUPS} headingLevel={3} />
    </FilterDrawer>
  )
}

function Drawers({
  place,
  bp,
}: {
  place: (typeof PLACE)[number]
  bp: (typeof BP)[number]
}) {
  const wide = useWide(bp)
  if (place === "right") return <Drawer placement="right" />
  if (place === "auto") return <Drawer placement={wide ? "right" : "bottom"} />
  return (
    <>
      <span className="demo-gap-g23-two" data-at="bottom">
        <Drawer placement="bottom" />
      </span>
      <span className="demo-gap-g23-two" data-at="right">
        <Drawer placement="right" />
      </span>
    </>
  )
}

export function G23({ q }: { q: GapQuery }) {
  const k = pick(q.k, K)
  const place = pick(q.place, PLACE)
  const bp = pick(q.bp, BP)
  const desc = [
    LABEL[k],
    place === "auto"
      ? `서랍 놓임 auto(화면 ${bp} 아래 아래 시트)`
      : place === "two"
        ? "서랍 두 벌(화면 768)"
        : "서랍 늘 오른쪽",
  ].join(" · ")
  return (
    <PlainFrame>
      <OverviewPage
        header={{ title: "G23 필터 칸 ↔ 서랍 단추", description: desc }}
      >
        <div className="demo-gap-g23" data-k={k}>
          <Split layout="filter">
            <aside aria-label="상품 필터">
              <FilterPanel groups={GROUPS} />
            </aside>
            <div className="demo-gap-g23-body">
              <FilterBar label="상품 검색">
                <SearchField label="상품 검색" placeholder="상품 이름" />
                <span className="demo-gap-g23-toggle">
                  <Drawers place={place} bp={bp} />
                </span>
              </FilterBar>
              <CardGrid aria-label="상품 목록">
                {NAMES.map((n, i) => (
                  <ProductCard
                    key={n}
                    href={HERE(`?at=item-${i + 1}`)}
                    name={n}
                    photo={{ src: null }}
                  />
                ))}
              </CardGrid>
            </div>
          </Split>
        </div>
      </OverviewPage>
    </PlainFrame>
  )
}
