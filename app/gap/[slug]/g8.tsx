"use client"

// G8 StatTiles 글 값 후보(docs/빈틈-G-조사.md G8 절 「판정 항목과 그리는 법」) — 숫자 칸 줄 안의 글 값(등급) 자리.
// 후보 가(칸 안 글 값)는 진짜 StatTiles에 formatValue로 숫자 자리를 글로 바꿔 흉내 낸다(지금 형 안에서 됨 · 판정 뒤 StatTiles · card.css로 옮기며 걷는다)
// 질의(모르는 값은 권고 — 첫 값):
//   look=rec|now|preset|sample(한 번에 — 권고 · 웹 지금 · 옮기기 전 프리셋 · 옮기기 전 견본)
//   take=tile|list|panel|badge(판정 1) · size=t|s(판정 2) · long=0|1 · cut=0|1(판정 3) · unit=none|tail(판정 4) ·
//   form=read|link · n=4|3(칸 수 — 등급 칸 포함) · name=0|1(값에 이름 「김담당 · 플러스」)
import {
  DetailList,
  OverviewPage,
  Panel,
  PlainFrame,
  Stack,
  StatTiles,
  StatusBadge,
  type StatTile,
  type StatusTone,
} from "kriedombu-ui"

import "../g8.css"
import type { GapQuery } from "./slugs"

const HERE = (q = "") => `/gap/g8${q}`

function pick<T extends string>(v: string | undefined, all: readonly T[]) {
  return (all as readonly string[]).includes(v ?? "") ? (v as T) : all[0]
}

const LOOK = ["rec", "now", "preset", "sample"] as const
const TAKE = ["tile", "list", "panel", "badge"] as const
const SIZE = ["t", "s"] as const
const UNIT = ["none", "tail"] as const
const FORM = ["read", "link"] as const
const N = ["4", "3"] as const

/** 한 질의로 서는 꼴 — 낱 질의가 있으면 그것이 이긴다 */
const LOOKS: Record<(typeof LOOK)[number], GapQuery> = {
  rec: {},
  // 웹 지금(견본 sample/me — StatTiles 둘 + 그 아래 Panel 제목 「등급 — 이름 · 등급」)
  now: { take: "panel", n: "3", name: "1" },
  // 옮기기 전 프리셋 StatCards — 넷 모두 같은 크기(그림은 권고와 같다)
  preset: { take: "tile", size: "t", n: "4" },
  // 옮기기 전 견본 Summary — 셋 · 등급 칸 값 「이름 · 등급」을 한 단계 작게
  sample: { take: "tile", size: "s", n: "3", name: "1" },
}

type Opt = {
  take: (typeof TAKE)[number]
  size: (typeof SIZE)[number]
  long: boolean
  cut: boolean
  unit: (typeof UNIT)[number]
  link: boolean
  n: 3 | 4
  name: boolean
}

type Num = {
  id: string
  label: string
  value: number
  unit: string
  hint: string
  tone: StatusTone
}

const NUMS: Num[] = [
  {
    id: "active",
    label: "진행 중",
    value: 2,
    unit: "/ 3개",
    hint: "1개 더 신청할 수 있습니다",
    tone: "info",
  },
  {
    id: "soon",
    label: "종료 임박",
    value: 1,
    unit: "개",
    hint: "내일 종료되는 신청",
    tone: "warning",
  },
  {
    id: "past",
    label: "지난 신청",
    value: 7,
    unit: "개",
    hint: "종료 · 취소 · 만료",
    tone: "neutral",
  },
]

const TIER_LABEL = "등급"
const TIER_NOTE = "기한 없음 · 제한 단위까지 신청할 수 있습니다"
const TIER_HINT = "기한 없음 · 제한 단위까지"

/** 글 값 자리 흉내 — formatValue가 이 숫자를 받으면 글을 낸다 */
const TEXT = -1

const comma = (n: number) => n.toLocaleString("ko-KR")

function tierText(o: Opt) {
  if (o.long) return "플러스 등급 · 기한 없음 · 제한 단위까지 신청 가능"
  return o.name ? "김담당 · 플러스" : "플러스"
}

/** 숫자 칸 — n이 3이면 진행 중 · 종료 임박(등급 칸과 합쳐 셋) */
function nums(o: Opt) {
  return NUMS.slice(0, o.n - 1)
}

function numTiles(o: Opt): StatTile[] {
  return nums(o).map((t) => ({
    id: t.id,
    label: t.label,
    value: t.value,
    unit: t.unit,
    hint: t.hint,
    ...(o.link ? { href: HERE(`?at=${t.id}`), tone: t.tone } : {}),
  }))
}

/** 판정 1 (1) 가 — 숫자 줄 안 넷째(셋째) 칸. 값은 formatValue로 글 · 단위는 빈 글(또는 꼬리 「등급」) */
function Tiles({ o }: { o: Opt }) {
  const text = tierText(o)
  const tiles: StatTile[] = [
    ...numTiles(o),
    {
      id: "tier",
      label: TIER_LABEL,
      value: TEXT,
      unit: o.unit === "tail" ? "등급" : "",
      hint: TIER_HINT,
      ...(o.link ? { href: HERE("?at=tier"), tone: "success" as const } : {}),
    },
  ]
  return (
    <div
      className="demo-gap-g8-tiles"
      data-size={o.size}
      data-cut={o.cut ? "" : undefined}
    >
      <StatTiles
        label="내 현황 요약"
        tiles={tiles}
        formatValue={(n) => (n === TEXT ? text : comma(n))}
      />
    </div>
  )
}

/** 판정 1 (2) 나 — 숫자 칸만 StatTiles · 글 값은 그 아래 DetailList boxed 한 줄 */
function List({ o }: { o: Opt }) {
  return (
    <Stack gap="card">
      <StatTiles label="내 현황 요약" tiles={numTiles(o)} />
      <DetailList
        variant="boxed"
        items={[{ label: TIER_LABEL, value: tierText(o), note: TIER_HINT }]}
      />
    </Stack>
  )
}

/** 판정 1 (3) 웹 지금 — 숫자 칸만 StatTiles · 등급은 그 아래 Panel 제목(웹 parts.tsx StatCards · sample/me Summary) */
function PanelTake({ o }: { o: Opt }) {
  return (
    <Stack gap="card">
      <StatTiles label="내 현황 요약" tiles={numTiles(o)} />
      <Panel
        title={`${TIER_LABEL} — ${tierText(o)}`}
        headingLevel={2}
        description={TIER_NOTE}
      />
    </Stack>
  )
}

/** 판정 1 (4) 다 · 판정 2 (3) — 값 자리에 노드(배지). 지금 StatTiles는 값에 노드를 받지 않아 읽는 꼴을 이음 CSS로 흉내 낸다(숫자 칸도 같은 흉내) */
function Badges({ o }: { o: Opt }) {
  return (
    <ul className="demo-gap-g8-read" aria-label="내 현황 요약">
      {nums(o).map((t) => (
        <li key={t.id}>
          <Panel as="div">
            <div className="demo-gap-g8-cell">
              <span className="demo-gap-g8-label">{t.label}</span>{" "}
              <span className="demo-gap-g8-value">
                {comma(t.value)}
                <span className="demo-gap-g8-unit">{t.unit}</span>
              </span>{" "}
              <span className="demo-gap-g8-note">{t.hint}</span>
            </div>
          </Panel>
        </li>
      ))}
      <li>
        <Panel as="div">
          <div className="demo-gap-g8-cell">
            <span className="demo-gap-g8-label">{TIER_LABEL}</span>{" "}
            <span className="demo-gap-g8-badge">
              <StatusBadge tone="success" icon={null}>
                {tierText(o)}
              </StatusBadge>
            </span>{" "}
            <span className="demo-gap-g8-note">{TIER_HINT}</span>
          </div>
        </Panel>
      </li>
    </ul>
  )
}

const LABEL = {
  take: {
    tile: "칸 안 글 값(가)",
    list: "숫자 줄 아래 DetailList(나)",
    panel: "숫자 줄 아래 Panel 제목(웹 지금)",
    badge: "값 자리 배지(다)",
  },
  size: { t: "숫자와 같은 크기", s: "한 단계 작게" },
} as const

export function G8({ q }: { q: GapQuery }) {
  const look = pick(q.look, LOOK)
  const v = (k: string) => q[k] ?? LOOKS[look][k]
  const o: Opt = {
    take: pick(v("take"), TAKE),
    size: pick(v("size"), SIZE),
    long: v("long") === "1",
    cut: v("cut") === "1",
    unit: pick(v("unit"), UNIT),
    link: pick(v("form"), FORM) === "link",
    n: pick(v("n"), N) === "3" ? 3 : 4,
    name: v("name") === "1",
  }
  const desc = [
    LABEL.take[o.take],
    ...(o.take === "tile"
      ? [
          LABEL.size[o.size],
          o.cut ? "두 줄 넘으면 말줄임" : "긴 글은 줄바꿈",
          o.unit === "tail" ? "꼬리 단위 「등급」" : "단위 없음",
        ]
      : []),
    o.long ? "긴 글 값" : "짧은 글 값",
    o.take === "badge" ? "읽는 꼴" : o.link ? "링크 꼴" : "읽는 꼴",
    `칸 ${o.n}개`,
  ].join(" · ")
  return (
    <PlainFrame>
      <OverviewPage
        width="full"
        header={{ title: "G8 StatTiles 글 값", description: desc }}
      >
        {o.take === "list" ? (
          <List o={o} />
        ) : o.take === "panel" ? (
          <PanelTake o={o} />
        ) : o.take === "badge" ? (
          <Badges o={o} />
        ) : (
          <Tiles o={o} />
        )}
      </OverviewPage>
    </PlainFrame>
  )
}
