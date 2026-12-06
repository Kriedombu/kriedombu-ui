"use client"

// G10 ProductCard 그림 비율 후보(docs/빈틈-G-조사.md G10 절 「판정 항목과 그리는 법」) — 지금 부품 + 이음 CSS(../g10.css)로 후보 모양을 흉내 낸다(구현 아님).
// 후보 가(CardGrid photoRatio)는 카드마다 data-demo-ratio를 달고 이음 CSS가 세로 그림 틀의 비율을 바꾼 것이다(판정 뒤 ProductCard · CardGrid · card.css로 옮기며 걷는다)
// 질의(모르는 값은 첫 값 = 권고):
//   look=rec|now|dl1|dl3|kit(한 번에 — 권고 · 웹 프리셋 지금 · 옮기기 전 D-L1 · 옮기기 전 D-L3 · 웹 견본 지금) — 낱 질의가 있으면 그것이 이긴다
//   part=grid|ratios|row(격자 여덟 · 판정 2 비율 여섯 줄 · 판정 6 가로 꼴만)
//   at=grid|card|adapt(판정 1 — 격자 하나 · 카드마다 섞임 · 그림 제 비율) · r=1:1|4:5|2:3|3:4|4:3|16:9(판정 2 · 3 — 틀 비율 · 안 그림도 같은 비율)
//   inner=same|16:9(판정 5 — 안 그림만 16:9 줄무늬) · fit=full|center|square(판정 4 — 카드 폭 전체 · 가운데 64% · 1:1 틀 그대로)
//   size=md|sm|lg(CardGrid size) · card=flush|inset(CardGrid cardVariant) · photo=0|1(사진 갈래 — 지금 형이 받는 1:1 · 4:5)
//   row=0|1|grid(판정 6 — 격자 아래 가로 꼴 · 1 안 그림 비율 그대로 · grid 그림 열이 r을 따름)
import {
  CardGrid,
  OverviewPage,
  Photo,
  PlainFrame,
  Price,
  ProductCard,
  Stack,
  StatusBadge,
  type PhotoRatio,
} from "kriedombu-ui"

import "../g10.css"
import type { GapQuery } from "./slugs"

const HERE = (q = "") => `/gap/g10${q}`

function pick<T extends string>(v: string | undefined, all: readonly T[]) {
  return (all as readonly string[]).includes(v ?? "") ? (v as T) : all[0]
}

const LOOK = ["rec", "now", "dl1", "dl3", "kit"] as const
const PART = ["grid", "ratios", "row"] as const
const AT = ["grid", "card", "adapt"] as const
const RATIOS = ["1:1", "4:5", "2:3", "3:4", "4:3", "16:9"] as const
const INNER = ["same", "16:9"] as const
const FIT = ["full", "center", "square"] as const
const SIZE = ["md", "sm", "lg"] as const
const CARD = ["flush", "inset"] as const
const ROW = ["0", "1", "grid"] as const

/** 카드마다 돌리는 비율 — at=card(나 · 섞임) · at=adapt(다 · 그림 제 비율) */
const MIX: PhotoRatio[] = ["1:1", "2:3", "4:3", "3:4"]

/** 한 질의로 서는 꼴 — 낱 질의가 있으면 그것이 이긴다 */
const LOOKS: Record<(typeof LOOK)[number], GapQuery> = {
  rec: {},
  // 웹 프리셋 지금(3161ad3 d-l1 · d-l3 tile) — 2:3 표지가 1:1 틀을 채움
  now: { r: "2:3", fit: "square" },
  // 옮기기 전 D-L1(3d2f0e1^) — 2:3 표지를 카드 폭의 64% 가운데
  dl1: { r: "2:3", fit: "center" },
  // 옮기기 전 D-L3(3d2f0e1^) — 2:3 표지를 칸 폭 전체
  dl3: { r: "2:3" },
  // 웹 견본 지금(kit/card · save-share) — 안 그림 16:9 줄무늬가 1:1 틀로 말없이 바뀜
  kit: { inner: "16:9", fit: "square" },
}

type Opt = {
  at: (typeof AT)[number]
  r: PhotoRatio
  inner: (typeof INNER)[number]
  fit: (typeof FIT)[number]
  size: (typeof SIZE)[number]
  card: (typeof CARD)[number]
  photo: boolean
  row: (typeof ROW)[number]
}

type Item = {
  name: string
  eyebrow: string
  description: string
  cover: { title: string; sub?: string }
  price: string
}

const ITEMS: Item[] = [
  {
    name: "겨울 담요 세트",
    eyebrow: "생활",
    description: "극세사 담요 두 장과 베개 덮개 한 쌍",
    cover: { title: "겨울 담요", sub: "세트" },
    price: "32,000원",
  },
  {
    name: "도서관 이용 안내서",
    eyebrow: "도서",
    description: "처음 오신 분을 위한 이용 순서",
    cover: { title: "이용 안내", sub: "2027" },
    price: "8,000원",
  },
  {
    name: "사무용 볼펜 묶음",
    eyebrow: "사무",
    description: "검정 · 빨강 · 파랑 각 열 자루",
    cover: { title: "볼펜", sub: "30자루" },
    price: "12,000원",
  },
  {
    name: "원두 커피 1킬로그램",
    eyebrow: "식품",
    description: "중간 볶음 · 주문 뒤 볶아 보냅니다",
    cover: { title: "원두", sub: "1kg" },
    price: "28,000원",
  },
  {
    name: "어린이 그림책 모음",
    eyebrow: "도서",
    description: "다섯 권 묶음 · 낱권 주문 불가",
    cover: { title: "그림책", sub: "다섯 권" },
    price: "45,000원",
  },
  {
    name: "종이 상자 중형",
    eyebrow: "포장",
    description: "가로 40 · 세로 30 · 높이 25센티미터",
    cover: { title: "상자", sub: "중형" },
    price: "1,200원",
  },
  {
    name: "손 세정제 리필",
    eyebrow: "생활",
    description: "500밀리리터 · 향 없음",
    cover: { title: "세정제", sub: "리필" },
    price: "6,500원",
  },
  {
    name: "연간 일정 수첩",
    eyebrow: "사무",
    description: "월간 · 주간 일정표와 메모 칸",
    cover: { title: "수첩", sub: "2027" },
    price: "9,800원",
  },
]

/** 카드 하나의 틀 비율 · 안 그림 비율 — 판정 1 · 4 · 5 */
function ratiosOf(o: Opt, i: number) {
  const own = o.at === "grid" ? o.r : MIX[i % MIX.length]
  const inner: PhotoRatio = o.inner === "16:9" ? "16:9" : own
  // 틀: adapt는 걷음(안 그림이 정함) · square는 지금 1:1 틀 그대로(덮지 않음)
  const frame =
    o.at === "adapt" || (o.at === "grid" && o.fit === "square")
      ? undefined
      : own
  return { frame, inner }
}

function Card({
  item,
  i,
  o,
  level,
}: {
  item: Item
  i: number
  o: Opt
  level: 2 | 3
}) {
  const { frame, inner } = ratiosOf(o, i)
  const common = {
    href: HERE(`?at=item-${i + 1}`),
    name: item.name,
    headingLevel: level,
    eyebrow: item.eyebrow,
    description: item.description,
    badges:
      i % 2 === 0 ? (
        <StatusBadge tone="success">신청 가능</StatusBadge>
      ) : undefined,
    price: <Price value={item.price} note="묶음" />,
  }
  if (o.photo)
    return (
      <ProductCard
        {...common}
        photo={{ src: null, ratio: o.r === "4:5" ? "4:5" : "1:1" }}
      />
    )
  return (
    <ProductCard
      {...common}
      data-demo-ratio={frame}
      data-demo-inner={inner}
      data-demo-fit={o.fit === "center" ? "center" : undefined}
      media={
        <Photo
          src={null}
          alt=""
          ratio={inner}
          placeholder={inner === "16:9" ? "stripes" : "tone"}
          seed={`g10-${i + 1}`}
          cover={inner === "16:9" ? undefined : item.cover}
        />
      }
    />
  )
}

function Grid({
  o,
  count = ITEMS.length,
  level = 2,
}: {
  o: Opt
  count?: number
  level?: 2 | 3
}) {
  return (
    <CardGrid size={o.size} cardVariant={o.card}>
      {ITEMS.slice(0, count).map((item, i) => (
        <Card key={item.name} item={item} i={i} o={o} level={level} />
      ))}
    </CardGrid>
  )
}

/** 판정 6 — 가로 꼴 둘(안 그림 2:3 · 16:9). grid면 그림 열이 격자 비율 r을 따른 모양 */
function Row({ o, level }: { o: Opt; level: 2 | 3 }) {
  const follow = o.row === "grid"
  const rows: { item: Item; inner: PhotoRatio }[] = [
    { item: ITEMS[1], inner: "2:3" },
    { item: ITEMS[4], inner: "16:9" },
  ]
  return (
    <div className="demo-gap-g10-row">
      {rows.map(({ item, inner }, i) => (
        <ProductCard
          key={item.name}
          href={HERE(`?at=row-${i + 1}`)}
          name={item.name}
          headingLevel={level}
          eyebrow={item.eyebrow}
          description={item.description}
          price={<Price value={item.price} note="묶음" />}
          orientation="horizontal"
          data-demo-ratio={follow ? o.r : undefined}
          data-demo-follow={follow ? "" : undefined}
          media={
            <Photo
              src={null}
              alt=""
              ratio={inner}
              placeholder={inner === "16:9" ? "stripes" : "tone"}
              seed={`g10-row-${i + 1}`}
              cover={inner === "16:9" ? undefined : item.cover}
            />
          }
        />
      ))}
    </div>
  )
}

/** 판정 2 — 비율 여섯을 한 줄씩(후보 (1) 여섯 · (2) 세로 넷 · (3) 지금 둘 + 2:3) */
const RATIO_NOTE: Record<PhotoRatio, string> = {
  "1:1": "지금 기본 · 후보 (1) (2) (3)",
  "4:5": "지금 형 · 후보 (1) (2) (3)",
  "2:3": "표지 · 후보 (1) (2) (3)",
  "3:4": "세로 사진 · 후보 (1) (2)",
  "4:3": "가로 사진 · 후보 (1)만",
  "16:9": "동영상 꼴 · 후보 (1)만",
}

function Ratios({ o }: { o: Opt }) {
  return (
    <Stack gap="section">
      {RATIOS.map((r) => (
        <Stack key={r} gap="tight">
          <h2 className="demo-gap-g10-cap">
            {r} — {RATIO_NOTE[r]}
          </h2>
          <Grid o={{ ...o, at: "grid", r, fit: "full" }} count={4} level={3} />
        </Stack>
      ))}
    </Stack>
  )
}

const LABEL = {
  at: {
    grid: "격자 하나가 정함",
    card: "카드마다 다름(섞임)",
    adapt: "그림 제 비율(틀 없음)",
  },
  fit: {
    full: "카드 폭 전체",
    center: "가운데 좁게 64%",
    square: "1:1 틀 그대로(지금)",
  },
} as const

function describe(o: Opt, part: (typeof PART)[number]) {
  if (part === "ratios")
    return "비율 여섯을 한 줄씩 — 틀 비율과 안 그림 비율이 같습니다"
  if (part === "row")
    return o.row === "grid"
      ? `가로 꼴 — 그림 열이 격자 비율 ${o.r}를 따릅니다`
      : "가로 꼴 — 안 그림 비율 그대로(지금)"
  if (o.photo)
    return `사진 갈래 photo — 지금 형이 받는 ${o.r === "4:5" ? "4:5" : "1:1"}(자리표시는 아이콘)`
  const parts: string[] = [LABEL.at[o.at]]
  if (o.at === "grid") {
    parts.push(o.fit === "square" ? "틀 1:1" : `틀 ${o.r}`)
    parts.push(LABEL.fit[o.fit])
  }
  parts.push(
    o.inner === "16:9"
      ? "안 그림 16:9 줄무늬"
      : o.at === "grid"
        ? `안 그림 ${o.r}`
        : "안 그림 카드마다 다름"
  )
  parts.push(`격자 ${o.size} · ${o.card}`)
  return parts.join(" · ")
}

export function G10({ q }: { q: GapQuery }) {
  const look = pick(q.look, LOOK)
  const v = (k: string) => q[k] ?? LOOKS[look][k]
  const part = pick(q.part, PART)
  const o: Opt = {
    at: pick(v("at"), AT),
    r: pick(v("r"), RATIOS),
    inner: pick(v("inner"), INNER),
    fit: pick(v("fit"), FIT),
    size: pick(v("size"), SIZE),
    card: pick(v("card"), CARD),
    photo: v("photo") === "1",
    row: pick(part === "row" && !v("row") ? "1" : v("row"), ROW),
  }
  return (
    <PlainFrame>
      <OverviewPage
        width="full"
        header={{
          title: "G10 ProductCard 그림 비율",
          description: describe(o, part),
        }}
      >
        <div className="demo-gap-g10" data-at={o.at}>
          {part === "ratios" ? (
            <Ratios o={o} />
          ) : part === "row" ? (
            <Row o={o} level={2} />
          ) : (
            <Stack gap="section">
              <Grid o={o} />
              {o.row !== "0" && (
                <Stack gap="tight">
                  <h2 className="demo-gap-g10-cap">가로 꼴</h2>
                  <Row o={o} level={3} />
                </Stack>
              )}
            </Stack>
          )}
        </div>
      </OverviewPage>
    </PlainFrame>
  )
}
