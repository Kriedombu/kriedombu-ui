"use client"

// G25 CardGrid 좁은 폭에서 넘치는 카드 후보(docs/빈틈-G15-G27-조사.md G25 「판정 항목과 그리는 법」) — 진짜 CardGrid(md) 안 ProductCard 다섯 장(n으로 바꿈)
// 흉내(이음 CSS ../g25.css — 판정 뒤 걷는다):
//   나 fill — CardGrid fillRows 흉내: 그려진 격자의 열 수를 재어(창 크기가 바뀌면 다시) 마지막 줄을 못 채우는 카드를 감춘다. 패키지 크기 감시(observeSize)는
//     내보내지 않는 안쪽 도우미라 판정 쪽은 창 resize로 잰다(찍는 그림은 쪽마다 새로 열어 같다)
//   다 swipe — CardGrid swipeBelow 흉내: 부모가 문턱 아래면 격자 대신 진짜 Rail(md 200)을 보인다(둘 다 그리고 칸 질의로 하나를 숨김)
// 질의(모르는 값은 첫 값 = 권고):
//   k=all|fill|swipe — 판정 1(all = 지금 · 감추지 않음) · n=5|4|6 — 자료 개수(가의 「개수는 앱 자료로」) · at=480|640 — 판정 2 넘김 시작(부모 폭)
import {
  CardGrid,
  OverviewPage,
  PlainFrame,
  ProductCard,
  Rail,
  SectionHead,
  Stack,
} from "kriedombu-ui"
import { useEffect, useRef, useState } from "react"

import "../g25.css"
import type { GapQuery } from "./slugs"

const HERE = (q = "") => `/gap/g25${q}`

function pick<T extends string>(v: string | undefined, all: readonly T[]) {
  return (all as readonly string[]).includes(v ?? "") ? (v as T) : all[0]
}

const K = ["all", "fill", "swipe"] as const
const N = ["5", "4", "6"] as const
const AT = ["480", "640"] as const

const NAMES = [
  "겨울 담요 세트",
  "면 수건 10장",
  "유리 보관 용기",
  "보온 텀블러",
  "실내화",
  "머그잔 두 개",
] as const

const LABEL = {
  all: "가 감추지 않음(지금)",
  fill: "나 꽉 찬 줄만 — 마지막 줄을 못 채우는 카드를 감춤",
  swipe: "다 좁으면 슬라이드",
} as const

function cards(n: number) {
  return NAMES.slice(0, n).map((name, i) => (
    <ProductCard
      key={name}
      href={HERE(`?at=item-${i + 1}`)}
      name={name}
      photo={{ src: null }}
    />
  ))
}

/** 나 흉내 — 격자의 열 수를 재어 감출 첫 번째 칸(nth-child)을 돌려준다. 꽉 찬 줄이 하나도 없으면 감추지 않음 */
function useCut(on: boolean, n: number) {
  const box = useRef<HTMLDivElement>(null)
  const [cut, setCut] = useState<number | null>(null)
  useEffect(() => {
    if (!on) return
    const measure = () => {
      // kui-allow overrides: 판정 쪽 후보 흉내(G25 나) — 격자의 그려진 열 수를 재어 못 채운 줄을 감춘다 · 판정 뒤 걷는다
      const ul = box.current?.querySelector(".kui-card-grid")
      if (!ul) return
      const cols = getComputedStyle(ul).gridTemplateColumns.split(" ").length
      const full = Math.floor(n / cols) * cols
      setCut(full > 0 && full < n ? full + 1 : null)
    }
    measure()
    window.addEventListener("resize", measure)
    return () => window.removeEventListener("resize", measure)
  }, [on, n])
  return { box, cut }
}

export function G25({ q }: { q: GapQuery }) {
  const k = pick(q.k, K)
  const n = Number(pick(q.n, N))
  const at = pick(q.at, AT)
  const { box, cut } = useCut(k === "fill", n)
  const desc = [
    LABEL[k],
    `카드 ${n}장`,
    k === "swipe" ? `부모 ${at} 아래 넘김` : null,
  ]
    .filter(Boolean)
    .join(" · ")
  return (
    <PlainFrame>
      <OverviewPage
        header={{ title: "G25 좁은 폭 넘치는 카드", description: desc }}
      >
        <div
          ref={box}
          className="demo-gap-g25"
          data-k={k}
          data-at={at}
          data-cut={cut ?? undefined}
        >
          <div className="demo-gap-g25-grid">
            <Stack gap="item">
              <SectionHead title="함께 보면" level={2} />
              <CardGrid aria-label="함께 보면">{cards(n)}</CardGrid>
            </Stack>
          </div>
          {k === "swipe" && (
            <div className="demo-gap-g25-rail">
              <Rail title="함께 보면" itemSize="md">
                {cards(n)}
              </Rail>
            </div>
          )}
        </div>
      </OverviewPage>
    </PlainFrame>
  )
}
