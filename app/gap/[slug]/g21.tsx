"use client"

// G21 가로 카드(줄 카드) 줄 목록 후보(docs/빈틈-G15-G27-조사.md G21 「판정 항목과 그리는 법」) — 지금 부품 + 이음 CSS(../g21.css)로 후보 모양을 흉내 낸다(구현 아님)
// 카드는 진짜 ProductCard orientation="horizontal" + Photo 2:3 tone 8장(이름 한 줄 · 두 줄 섞음)
// 흉내: grid(가)는 진짜 CardGrid에 최소 칸 · 틈만 이음 CSS로 덮음(판정 뒤 layout.css data-orientation으로) · columns(나 — Columns count 4 · ul) ·
//   tiles(다 — 칸 문턱 640 두 열 · 1024 네 열) · leaf(잎 w-l3 detail 174 — 화면 sm 두 열 · lg 네 열 · 틈 12 → 24)는 ul 격자를 이음 CSS로 그림
// 질의(모르는 값은 첫 값 = 권고):
//   k=grid|columns|tiles|leaf|now — 판정 1(leaf 잎 손 격자 · now 지금 패키지 CardGrid md — 비교용)
//   min=256|240|320 — 판정 2(grid의 최소 칸) · gap=grid|k — 판정 3(grid 지금 CardGrid 값 · k 줄 · 열 모두 --kui-k)
//   at=page|filter — page OverviewPage 본문 폭 · filter ListPage filter(왼쪽 칸 208) 안
import {
  CardGrid,
  FilterPanel,
  ListPage,
  OverviewPage,
  Photo,
  PlainFrame,
  ProductCard,
  SectionHead,
  Stack,
} from "kriedombu-ui"
import type { ReactNode } from "react"

import "../g21.css"
import type { GapQuery } from "./slugs"

const HERE = (q = "") => `/gap/g21${q}`

function pick<T extends string>(v: string | undefined, all: readonly T[]) {
  return (all as readonly string[]).includes(v ?? "") ? (v as T) : all[0]
}

const K = ["grid", "columns", "tiles", "leaf", "now"] as const
const MIN = ["256", "240", "320"] as const
const GAP = ["grid", "k"] as const
const AT = ["page", "filter"] as const

const ITEMS = [
  { name: "겨울 담요 세트", eyebrow: "침구", text: "극세사 담요 두 장" },
  {
    name: "도톰한 양면 극세사 담요와 베개 덮개 한 쌍 묶음",
    eyebrow: "침구 · 묶음",
    text: "두 줄로 넘어가는 긴 이름",
  },
  { name: "면 수건 10장", eyebrow: "욕실", text: "40수 무지" },
  { name: "유리 보관 용기", eyebrow: "주방", text: "뚜껑 포함 4종" },
  {
    name: "스테인리스 이중 보온 텀블러 500ml 두 개 묶음",
    eyebrow: "주방 · 묶음",
    text: "두 줄로 넘어가는 긴 이름",
  },
  { name: "실내화", eyebrow: "생활", text: "겨울용 털 안감" },
  { name: "향초", eyebrow: "생활", text: "소이 왁스 200g" },
  { name: "머그잔 두 개", eyebrow: "주방", text: "도자기 350ml" },
] as const

const LABEL = {
  grid: "가 CardGrid가 줄 카드 꼴을 쥠(최소 칸으로 채움)",
  columns: "나 Columns 목록 뜻 · 네 열(부모 640 아래 한 열)",
  tiles: "다 Tiles 문턱별 열 수(칸 640 두 열 · 1024 네 열)",
  leaf: "잎 손 격자(화면 sm 두 열 · lg 네 열)",
  now: "지금 패키지 CardGrid md 안 가로 카드",
} as const

function Card({ i }: { i: number }) {
  const it = ITEMS[i]
  return (
    <ProductCard
      orientation="horizontal"
      href={HERE(`?at=item-${i + 1}`)}
      name={it.name}
      eyebrow={it.eyebrow}
      description={it.text}
      media={
        <Photo
          src={null}
          alt=""
          ratio="2:3"
          placeholder="tone"
          seed={`g21-${i + 1}`}
        />
      }
    />
  )
}

function Cards({
  k,
  min,
  gap,
}: {
  k: (typeof K)[number]
  min: (typeof MIN)[number]
  gap: (typeof GAP)[number]
}) {
  const cards = ITEMS.map((_, i) => <Card key={i} i={i} />)
  if (k === "grid" || k === "now")
    return (
      <div
        className="demo-gap-g21"
        data-k={k}
        data-min={k === "grid" ? min : undefined}
        data-gap={gap}
      >
        <CardGrid aria-label="함께 보면">{cards}</CardGrid>
      </div>
    )
  return (
    <div className="demo-gap-g21-box">
      <ul className="demo-gap-g21-list" data-k={k} data-gap={gap}>
        {cards.map((c, i) => (
          <li key={i} className="demo-gap-g21-item">
            {c}
          </li>
        ))}
      </ul>
    </div>
  )
}

export function G21({ q }: { q: GapQuery }) {
  const k = pick(q.k, K)
  const min = pick(q.min, MIN)
  const gap = pick(q.gap, GAP)
  const at = pick(q.at, AT)
  const desc = [
    LABEL[k],
    k === "grid" ? `최소 칸 ${min}` : null,
    gap === "grid" ? "틈 지금 CardGrid 값" : "틈 --kui-k",
  ]
    .filter(Boolean)
    .join(" · ")
  const list: ReactNode = (
    <Stack gap="item">
      <SectionHead title="함께 보면" level={2} />
      <Cards k={k} min={min} gap={gap} />
    </Stack>
  )
  if (at === "filter")
    return (
      <PlainFrame>
        <ListPage
          header={{ title: "G21 줄 카드 목록 — 필터 칸 옆", description: desc }}
          filter={{
            label: "상품 필터",
            children: (
              <FilterPanel
                groups={[
                  {
                    title: "분류",
                    items: [
                      {
                        label: "전체",
                        href: HERE("?at=filter"),
                        isCurrent: true,
                      },
                      { label: "침구", href: HERE("?cat=bed"), count: 2 },
                      { label: "주방", href: HERE("?cat=kitchen"), count: 3 },
                      { label: "생활", href: HERE("?cat=life"), count: 2 },
                    ],
                  },
                ]}
              />
            ),
          }}
        >
          {list}
        </ListPage>
      </PlainFrame>
    )
  return (
    <PlainFrame>
      <OverviewPage
        header={{
          title: "G21 줄 카드 목록 — 페이지 본문 폭",
          description: desc,
        }}
      >
        {list}
      </OverviewPage>
    </PlainFrame>
  )
}
