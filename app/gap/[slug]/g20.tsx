"use client"

// 빈틈 G20 판정 쪽 — 배치 부품의 2 : 1 칸 나눔(docs/빈틈-G15-G27-조사.md G20 「판정 물음」 · 「모양 설명」).
// 어드민 대시보드(타일 → 차트 + 할 일 → 최근 표)를 지금 부품으로 그리고, 가운데 줄만 후보마다 바꾼다. 가는 진짜 Split(aside 320 — 지금 어드민 v0.7 · 견본),
// 나 · 다 · old는 배치 부품에 자리가 없어 이음 CSS(../g20.css)의 격자로 흉내 낸다 — 구현이 아니다. 줄 아래 작은 글은 찍을 때 잰 두 칸 폭(px)이다.
// 질의(모르는 값은 첫 값):
//   cand=ga|na|da|old — G20-1. ga 더하지 않음(Split layout="aside" asideWidth={320} — 부모 800부터 본문 + 320 · 사이 --sec)
//        · na Split layout="wide" 흉내(2fr 1fr · 사이 --sec · 좁으면 쌓음) · da Columns count={3} + 칸 span={2} 흉내(셋 나눔 · 사이 --sec)
//        · old 어드민 옛 손 격자(맥 사본 811c1ef app/(admin)/page.tsx:75-76 — 화면 폭 1024(lg)부터 grid-cols-3 + col-span-2 · 사이 --sec)
//   at=800|1024 — G20-2 두 칸이 되는 문턱(na · da만). 800 부모 800(Split aside와 같음) · 1024 부모 1024(옛 화면 lg에 가까움)
import { useEffect, useRef, useState, type ReactNode } from "react"
import { Home, Package, Users } from "lucide-react"
import {
  AdminFrame,
  Bars,
  ChartFrame,
  DataTable,
  List,
  ListRow,
  OverviewPage,
  Panel,
  Scope,
  Split,
  StatTiles,
  StatusBadge,
  type Column,
  type SideNavGroup,
  type StatusTone,
} from "kriedombu-ui"
import { NextNavLocation } from "kriedombu-ui/next"

import "../g20.css"
import type { GapQuery } from "./slugs"

const HERE = (q = "") => `/gap/g20${q}`

const OPTS = {
  cand: ["ga", "na", "da", "old"],
  at: ["800", "1024"],
} as const
type Opt = { [K in keyof typeof OPTS]: (typeof OPTS)[K][number] }

function read(q: GapQuery): Opt {
  return Object.fromEntries(
    Object.entries(OPTS).map(([k, all]) => [
      k,
      (all as readonly string[]).includes(q[k] ?? "") ? q[k] : all[0],
    ])
  ) as Opt
}

const NAV: SideNavGroup[] = [
  {
    items: [
      { href: HERE(), label: "대시보드", icon: <Home /> },
      { href: HERE("?at=orders"), label: "주문", icon: <Package /> },
      { href: HERE("?at=admins"), label: "관리자", icon: <Users /> },
    ],
  },
]
const USER = { name: "박운영", description: "admin@example.com" }

const num = (v: number) => v.toLocaleString("ko-KR")

const CHART = [6, 7, 8, 9, 10, 11].map((m, i) => ({
  label: `${m}월`,
  value: [32, 41, 38, 45, 52, 48][i],
}))

const TODO = [
  { id: "t1", label: "승인 대기 주문", count: 5 },
  { id: "t2", label: "출고 준비", count: 12 },
  { id: "t3", label: "답하지 않은 문의", count: 3 },
  { id: "t4", label: "정산 확인", count: 1 },
]

type Order = {
  id: string
  no: string
  who: string
  tone: StatusTone
  state: string
  sum: string
}
const ORDERS: Order[] = [
  {
    id: "o1",
    no: "A-1005",
    who: "견본 식당",
    tone: "warning",
    state: "승인 대기",
    sum: "1,280,000원",
  },
  {
    id: "o2",
    no: "A-1004",
    who: "견본 카페",
    tone: "info",
    state: "출고 준비",
    sum: "342,000원",
  },
  {
    id: "o3",
    no: "A-1003",
    who: "견본 제과",
    tone: "success",
    state: "배송 완료",
    sum: "86,500원",
  },
  {
    id: "o4",
    no: "A-1002",
    who: "견본 식당",
    tone: "success",
    state: "배송 완료",
    sum: "2,104,000원",
  },
]

function Chart() {
  return (
    <Panel as="div">
      <ChartFrame
        title="월별 주문"
        headingLevel={2}
        summary="10월이 52건으로 가장 많습니다."
      >
        <Bars
          data={CHART}
          name="주문"
          format={(v) => `${num(v)}건`}
          isInteger
        />
      </ChartFrame>
    </Panel>
  )
}

function Todo() {
  return (
    <Panel title="할 일" headingLevel={2}>
      <List label="할 일" variant="flush" empty="할 일이 없습니다">
        {TODO.map((x) => (
          <ListRow
            key={x.id}
            href={HERE(`?at=${x.id}`)}
            title={x.label}
            meta={`${x.count}건`}
            isMetaStrong
          />
        ))}
      </List>
    </Panel>
  )
}

/** 줄 아래 잰 폭 — 차트 칸 · 할 일 칸(찍을 때 그 폭) */
function Measured({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const [w, setW] = useState<[number, number] | null>(null)
  useEffect(() => {
    // 진짜 Split은 감싸개 안에 격자(data-aside)가 있다 — 흉내 격자는 감싸개가 곧 격자
    const first = ref.current?.firstElementChild
    const box = first?.querySelector("[data-aside]") ?? first
    if (!box) return
    const run = () => {
      const [a, b] = [...box.children].map((el) =>
        Math.round(el.getBoundingClientRect().width)
      )
      setW([a ?? 0, b ?? 0])
    }
    run()
    window.addEventListener("resize", run)
    return () => window.removeEventListener("resize", run)
  }, [])
  return (
    <div ref={ref} className="demo-gap-g20-row">
      {children}
      <p className="demo-gap-g20-size" aria-hidden="true">
        {w ? `잰 폭 — 차트 칸 ${w[0]}px · 할 일 칸 ${w[1]}px` : " "}
      </p>
    </div>
  )
}

function Row({ o }: { o: Opt }) {
  if (o.cand === "ga")
    return (
      <Split layout="aside" asideWidth={320}>
        <Chart />
        <Todo />
      </Split>
    )
  return (
    <div className="demo-gap-g20-grid" data-cand={o.cand} data-at={o.at}>
      <div className="demo-gap-g20-cell" data-span="">
        <Chart />
      </div>
      <div className="demo-gap-g20-cell">
        <Todo />
      </div>
    </div>
  )
}

export function G20({ q }: { q: GapQuery }) {
  const o = read(q)
  const columns: Column<Order>[] = [
    {
      id: "no",
      label: "주문 번호",
      isRowHeader: true,
      isNowrap: true,
      cell: (r) => r.no,
    },
    { id: "who", label: "주문한 곳", cell: (r) => r.who },
    {
      id: "state",
      label: "상태",
      cell: (r) => <StatusBadge tone={r.tone}>{r.state}</StatusBadge>,
    },
    { id: "sum", label: "금액", isNowrap: true, cell: (r) => r.sum },
  ]
  return (
    <NextNavLocation>
      <Scope theme="admin" radius="base">
        <AdminFrame
          data-testid="frame"
          brand={{ name: "견본 관리" }}
          nav={NAV}
          user={USER}
          crumbs={[{ label: "홈", href: HERE() }, { label: "대시보드" }]}
        >
          <OverviewPage width="full" header={{ title: "대시보드" }}>
            <StatTiles
              label="오늘 할 일"
              tiles={[
                { id: "orders", label: "새 주문", value: 24, unit: "건" },
                { id: "waiting", label: "승인 대기", value: 5, unit: "건" },
                { id: "ship", label: "출고 준비", value: 12, unit: "건" },
                { id: "ask", label: "답하지 않은 문의", value: 3, unit: "건" },
              ]}
            />
            <Measured>
              <Row o={o} />
            </Measured>
            <Panel title="최근 주문" headingLevel={2}>
              <DataTable
                label="최근 주문"
                narrow="list"
                variant="flush"
                columns={columns}
                rows={ORDERS}
              />
            </Panel>
          </OverviewPage>
        </AdminFrame>
      </Scope>
    </NextNavLocation>
  )
}
