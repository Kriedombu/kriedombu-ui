"use client"

// 빈틈 G19 판정 쪽 — 차트 축용 짧은 날짜 글(docs/빈틈-G15-G27-조사.md G19 「판정 물음」 · 「모양 설명」).
// 진짜 Bars(ChartFrame 안 · 어드민 셸)에 축 글(label) · 툴팁 기간(range) · 글 요약을 이 파일의 흉내 셈으로 넣는다 — 패키지 date-text.ts · Bars는 고치지 않는다.
// 흉내 셈은 패키지 dateText(숫자 꼴 「2026.10.12」)가 낸 글에서 자리만 바꾼다(런타임 ICU 없음 — 결정 121). 「해가 바뀌는 눈금 굵게」(G19-3 다)는 Bars에 자리가 없어
// 이음 CSS(../g19.css)가 그 눈금 글(text[data-label])을 굵게 한다(흉내).
// 질의(모르는 값은 첫 값):
//   axis=dot|slash|cldr — G19-1 축 글 꼴. dot 「10.12」(가 — 숫자 꼴에서 연도만 뺌) · slash 「10/12」(나 — 어드민 지금) · cldr 「10. 12.」(다 — CLDR 한국어)
//   year=other|never|mark — G19-3 해를 넘는 축. other 기준 날과 다른 해면 연도(가 — G9-4와 한 식) · never 늘 연도 없음(나) · mark 해가 바뀌는 눈금만 연도 + 굵게(다 — Carbon 기준 라벨)
//        (연도를 붙인 꼴: dot 「2025.12.29」 · slash 「2025/12/29」 · cldr 「2025. 12. 29.」 — 판정 그림은 dot만 찍는다)
//   range=dash|tilde — G19-4 툴팁 · 요약 기간 글. dash 「10.12 - 10.18」(가 — 규칙 4.13) · tilde 「10/12 ~ 10/18」(나 — 어드민 지금 · 물결)
//   cross=0|1 — 1이면 해를 넘는 8주(2025-11-24 주 → 2026-01-12 주 · 기준 날 2026-01-19). 0은 2026-10-12 주 → 2026-11-30 주 · 기준 날 2026-12-08
//   cand=adm — 어드민 지금(lib/mock/service.ts md — 「10/12」 · 연도 없음 · 「10/12 ~ 10/18」). axis · year · range보다 앞선다
import { ChartLine, Home, Package } from "lucide-react"
import {
  AdminFrame,
  Bars,
  ChartFrame,
  OverviewPage,
  Panel,
  Scope,
  dateText,
  type BarDatum,
  type SideNavGroup,
} from "kriedombu-ui"
import { NextNavLocation } from "kriedombu-ui/next"

import "../g19.css"
import type { GapQuery } from "./slugs"

const HERE = (q = "") => `/gap/g19${q}`

const OPTS = {
  axis: ["dot", "slash", "cldr"],
  year: ["other", "never", "mark"],
  range: ["dash", "tilde"],
  cross: ["0", "1"],
  cand: ["", "adm"],
} as const
type Opt = { [K in keyof typeof OPTS]: (typeof OPTS)[K][number] }

function read(q: GapQuery): Opt {
  const o = Object.fromEntries(
    Object.entries(OPTS).map(([k, all]) => [
      k,
      (all as readonly string[]).includes(q[k] ?? "") ? q[k] : all[0],
    ])
  ) as Opt
  return o.cand === "adm"
    ? { ...o, axis: "slash", year: "never", range: "tilde" }
    : o
}

// ── 흉내 셈 ─────────────────────────────────────────────

const DAY_MS = 24 * 60 * 60 * 1000
const addDays = (iso: string, n: number) =>
  new Date(Date.parse(`${iso}T00:00:00Z`) + n * DAY_MS)
    .toISOString()
    .slice(0, 10)

/** 패키지 숫자 꼴 「2026.10.12」를 쪼갬 */
function parts(iso: string) {
  const [y, m, d] = dateText(iso).split(".")
  return { y, m, d }
}

/** 짧은 날짜 글 — withYear면 그 꼴의 연도 붙은 글 */
function short(o: Opt, iso: string, withYear: boolean) {
  const { y, m, d } = parts(iso)
  const mi = String(Number(m))
  const di = String(Number(d))
  if (o.axis === "slash") return withYear ? `${y}/${mi}/${di}` : `${mi}/${di}`
  if (o.axis === "cldr")
    return withYear ? `${y}. ${mi}. ${di}.` : `${mi}. ${di}.`
  return withYear ? `${y}.${m}.${d}` : `${m}.${d}`
}

/** 축 글 — year 규칙(G19-3). mark는 해가 바뀌는 눈금(앞 눈금과 해가 다른 첫 눈금)만 연도 */
function axisText(o: Opt, iso: string, prev: string | null, today: string) {
  const y = parts(iso).y
  if (o.year === "never") return short(o, iso, false)
  if (o.year === "mark")
    return short(o, iso, prev != null && parts(prev).y !== y)
  return short(o, iso, y !== parts(today).y)
}

/** 기간 글(툴팁 · 요약) — 끝마다 축 글과 같은 연도 규칙(other) */
function rangeText(o: Opt, from: string, today: string) {
  const to = addDays(from, 6)
  const year = (iso: string) =>
    o.year === "other" && parts(iso).y !== parts(today).y
  const sep = o.range === "tilde" ? " ~ " : " - "
  return `${short(o, from, year(from))}${sep}${short(o, to, year(to))}`
}

// ── 자료 ────────────────────────────────────────────────

const VALUES = [980, 1200, 1340, 860, 1120, 1480, 1260, 1050]
const SETS = {
  "0": { first: "2026-10-12", today: "2026-12-08" },
  "1": { first: "2025-11-24", today: "2026-01-19" },
} as const

function weeks(o: Opt, n: 4 | 8) {
  const set = SETS[o.cross]
  const all = VALUES.map((v, i) => ({
    from: addDays(set.first, i * 7),
    value: v,
  }))
  const pick = all.slice(all.length - n)
  let mark = -1
  const data: BarDatum[] = pick.map((w, i) => {
    const prev = i > 0 ? pick[i - 1].from : null
    const label = axisText(o, w.from, prev, set.today)
    if (prev && parts(prev).y !== parts(w.from).y) mark = i
    return { label, range: rangeText(o, w.from, set.today), value: w.value }
  })
  const top = pick.reduce((a, b) => (b.value > a.value ? b : a))
  const summary = `가장 많은 주 ${top.value.toLocaleString("ko-KR")}건(${rangeText(o, top.from, set.today)})`
  return { data, summary, mark: o.year === "mark" ? mark : -1 }
}

// ── 쪽 ──────────────────────────────────────────────────

const NAV: SideNavGroup[] = [
  {
    items: [
      { href: HERE(), label: "대시보드", icon: <Home /> },
      { href: HERE("?at=orders"), label: "주문", icon: <Package /> },
      { href: HERE("?at=trend"), label: "추이", icon: <ChartLine /> },
    ],
  },
]
const USER = { name: "박운영", description: "admin@example.com" }

const num = (v: number) => v.toLocaleString("ko-KR")

function Trend({ o, n }: { o: Opt; n: 4 | 8 }) {
  const w = weeks(o, n)
  return (
    <Panel as="div" data-testid={`trend-${n}`}>
      <div
        className="demo-gap-g19-chart"
        data-mark={w.mark >= 0 ? w.mark : undefined}
      >
        <ChartFrame
          title={`주간 주문 추이(${n}주)`}
          headingLevel={2}
          summary={w.summary}
        >
          <Bars
            data={w.data}
            name="주문"
            format={(v) => `${num(v)}건`}
            axis={num}
            isInteger
          />
        </ChartFrame>
      </div>
    </Panel>
  )
}

export function G19({ q }: { q: GapQuery }) {
  const o = read(q)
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
            <Trend o={o} n={4} />
            <Trend o={o} n={8} />
          </OverviewPage>
        </AdminFrame>
      </Scope>
    </NextNavLocation>
  )
}
