"use client"

// 빈틈 G18 판정 쪽 — 날짜 글의 하이픈 꼴 「2026-10-21」 · 24시간 시각 「09:00」(docs/빈틈-G15-G27-조사.md G18 「판정 물음」 · 「모양 설명」).
// 점 꼴 · 12시간은 지금 패키지 dateText · dateTimeText를 그대로 부르고, 하이픈 · 24시간은 그 글을 바꿔 쓰는 흉내 셈(dash · h24)이다 — 패키지 date-text.ts는 고치지 않는다.
// 흉내 셈은 패키지가 낸 글(서울 날짜 · 시각)에서만 바꾼다(점 → 하이픈 · 「오전/오후 h:mm」 → 「HH:mm」) — 런타임 ICU를 쓰지 않는다(결정 121 · 앱 린트 no-runtime-date-format).
// 질의(모르는 값은 첫 값):
//   screen=list|audit|detail|sheet — 관리자 표(등록일 · 마지막 로그인) · 감사 기록 표 · 상세(머리 meta 「#id · 날짜 등록」 · 정의 목록 · 활동) · 꼴 한눈에(나란히)
//   date=dot|dash — G18-1. dot 「2026.10.21」(가 — G9-7 · 지금 패키지) · dash 「2026-10-21」(나 style: "iso" · 다 앱 하나에 한 꼴도 그림은 where=all과 같음)
//   time=h12|h24 — G18-2. h12 「오전 9:00」(가 — G9-8 · 지금 패키지) · h24 「09:00」(나 hourCycle: 24)
//   where=all|log — 나를 고를 때 자리 제한(G18-1 나 · G18-2 나 「감사 기록 · 활동 · 로그 표로 제한」). all 모든 자리 · log 기록 자리(감사 기록 · 활동 · 마지막 로그인)만 —
//        나머지(등록일 · 머리 meta · 정의 목록)는 점 · 12시간 그대로라 한 화면에 두 꼴이 섞인다(섞임 그림)
//   cand=adm — 어드민 지금(lib/format.ts — 하이픈 + 24시간 · 모든 자리). date · time · where보다 앞선다
import { Home, ScrollText, Users } from "lucide-react"
import type { ReactNode } from "react"
import {
  AdminFrame,
  DataTable,
  DetailList,
  DetailPage,
  ListPage,
  OverviewPage,
  Panel,
  PlainFrame,
  Scope,
  Timeline,
  dateText,
  dateTimeText,
  type Column,
  type SideNavGroup,
} from "kriedombu-ui"
import { NextNavLocation } from "kriedombu-ui/next"

import type { GapQuery } from "./slugs"

const HERE = (q = "") => `/gap/g18${q}`

const OPTS = {
  screen: ["list", "audit", "detail", "sheet"],
  date: ["dot", "dash"],
  time: ["h12", "h24"],
  where: ["all", "log"],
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
    ? { ...o, date: "dash", time: "h24", where: "all" }
    : o
}

// ── 흉내 셈 ─────────────────────────────────────────────

/** 「2026.10.21」 → 「2026-10-21」 */
const dash = (s: string) => s.replace(/^(\d{4})\.(\d{2})\.(\d{2})/, "$1-$2-$3")
/** 「… 오전 9:05」 → 「… 09:05」 · 「오후 12:30」 → 「12:30」 · 「오전 12:05」 → 「00:05」 */
const h24 = (s: string) =>
  s.replace(
    /(오전|오후) (\d{1,2}):(\d{2})$/,
    (_, ap: string, h: string, m: string) => {
      const n = (Number(h) % 12) + (ap === "오후" ? 12 : 0)
      return `${String(n).padStart(2, "0")}:${m}`
    }
  )

/** 자리 — list 등록일 · 머리 meta · 정의 목록 / log 감사 기록 · 활동 · 마지막 로그인 */
type Slot = "list" | "log"

function formsOf(o: Opt, slot: Slot) {
  const on = o.where === "all" || slot === "log"
  return {
    date: on ? o.date : "dot",
    time: on ? o.time : "h12",
  } as const
}

function day(o: Opt, slot: Slot, iso: string) {
  const s = dateText(iso)
  return formsOf(o, slot).date === "dash" ? dash(s) : s
}

function at(o: Opt, slot: Slot, iso: string) {
  const f = formsOf(o, slot)
  let s = dateTimeText(iso)
  if (f.date === "dash") s = dash(s)
  if (f.time === "h24") s = h24(s)
  return s
}

// ── 어드민 셸 ───────────────────────────────────────────

const NAV: SideNavGroup[] = [
  {
    items: [
      { href: HERE("?screen=detail"), label: "대시보드", icon: <Home /> },
      { href: HERE(), label: "관리자", icon: <Users /> },
      { href: HERE("?screen=audit"), label: "감사 기록", icon: <ScrollText /> },
    ],
  },
]
const USER = { name: "박운영", description: "admin@example.com" }

function Admin({ crumb, children }: { crumb: string; children: ReactNode }) {
  return (
    <NextNavLocation>
      <Scope theme="admin" radius="base">
        <AdminFrame
          data-testid="frame"
          brand={{ name: "견본 관리" }}
          nav={NAV}
          user={USER}
          crumbs={[
            { label: "홈", href: HERE("?screen=detail") },
            { label: crumb },
          ]}
        >
          {children}
        </AdminFrame>
      </Scope>
    </NextNavLocation>
  )
}

// ── 관리자 표 ───────────────────────────────────────────

type AdminRow = {
  id: string
  name: string
  role: string
  /** 등록일(날짜만) */
  on: string
  /** 마지막 로그인(UTC — 서울로 셈) */
  seen: string
}
const ADMINS: AdminRow[] = [
  {
    id: "a1",
    name: "박운영",
    role: "최고 관리자",
    on: "2026-10-21",
    seen: "2026-12-07T00:05:00Z",
  },
  {
    id: "a2",
    name: "김정산",
    role: "정산 담당",
    on: "2026-10-21",
    seen: "2026-12-06T14:30:00Z",
  },
  {
    id: "a3",
    name: "이출고",
    role: "출고 담당",
    on: "2026-11-02",
    seen: "2026-12-05T03:00:00Z",
  },
  {
    id: "a4",
    name: "최상품",
    role: "상품 담당",
    on: "2026-11-15",
    seen: "2026-10-20T15:00:00Z",
  },
]

function ListScreen({ o }: { o: Opt }) {
  const columns: Column<AdminRow>[] = [
    { id: "name", label: "이름", isRowHeader: true, cell: (r) => r.name },
    { id: "role", label: "역할", cell: (r) => r.role },
    {
      id: "on",
      label: "등록일",
      isNowrap: true,
      cell: (r) => day(o, "list", r.on),
    },
    {
      id: "seen",
      label: "마지막 로그인",
      isNowrap: true,
      cell: (r) => at(o, "log", r.seen),
    },
  ]
  return (
    <Admin crumb="관리자">
      <ListPage
        width="full"
        header={{ title: "관리자", meta: `전체 ${ADMINS.length}명` }}
      >
        <DataTable
          data-testid="table"
          label="관리자 목록"
          narrow="list"
          columns={columns}
          rows={ADMINS}
        />
      </ListPage>
    </Admin>
  )
}

// ── 감사 기록 ───────────────────────────────────────────

type Log = { id: string; at: string; who: string; what: string; target: string }
const LOGS: Log[] = [
  {
    id: "l1",
    at: "2026-12-07T00:05:00Z",
    who: "박운영",
    what: "관리자 권한 변경",
    target: "김정산",
  },
  {
    id: "l2",
    at: "2026-12-06T14:30:00Z",
    who: "김정산",
    what: "정산 확정",
    target: "11월 정산",
  },
  {
    id: "l3",
    at: "2026-12-06T03:12:00Z",
    who: "이출고",
    what: "출고 처리",
    target: "#A-1001",
  },
  {
    id: "l4",
    at: "2026-12-05T15:00:00Z",
    who: "박운영",
    what: "로그인",
    target: "—",
  },
  {
    id: "l5",
    at: "2026-10-20T15:00:00Z",
    who: "박운영",
    what: "관리자 등록",
    target: "최상품",
  },
]

function AuditScreen({ o }: { o: Opt }) {
  const columns: Column<Log>[] = [
    {
      id: "at",
      label: "시각",
      isNowrap: true,
      cell: (r) => at(o, "log", r.at),
    },
    { id: "who", label: "관리자", isRowHeader: true, cell: (r) => r.who },
    { id: "what", label: "한 일", cell: (r) => r.what },
    { id: "target", label: "대상", cell: (r) => r.target },
  ]
  return (
    <Admin crumb="감사 기록">
      <ListPage
        width="full"
        header={{ title: "감사 기록", meta: `전체 ${LOGS.length}건` }}
      >
        <DataTable
          data-testid="table"
          label="감사 기록"
          narrow="list"
          columns={columns}
          rows={LOGS}
        />
      </ListPage>
    </Admin>
  )
}

// ── 상세 ────────────────────────────────────────────────

const ON = "2026-10-21"
const EDITED = "2026-12-07T00:05:00Z"
const ACTS = [
  { id: "t3", text: "출고를 처리했습니다", at: "2026-12-07T00:05:00Z" },
  { id: "t2", text: "주문을 승인했습니다", at: "2026-12-06T14:30:00Z" },
  { id: "t1", text: "주문을 받았습니다", at: "2026-10-20T15:00:00Z" },
]

function DetailScreen({ o }: { o: Opt }) {
  return (
    <Admin crumb="주문 상세">
      <DetailPage
        header={{
          title: "주문 A-1001",
          meta: `#A-1001 · ${day(o, "list", ON)} 등록`,
          badge: { tone: "success", label: "출고 완료" },
        }}
        aside={
          <Panel title="주문 정보" headingLevel={2}>
            <DetailList
              items={[
                { label: "등록일", value: day(o, "list", ON) },
                { label: "마지막 수정", value: at(o, "list", EDITED) },
                { label: "주문한 곳", value: "견본 식당" },
              ]}
            />
          </Panel>
        }
      >
        <Panel title="활동" headingLevel={2}>
          <Timeline
            label="주문 활동"
            items={ACTS.map((a) => ({
              id: a.id,
              text: a.text,
              at: { dateTime: a.at, text: at(o, "log", a.at) },
            }))}
          />
        </Panel>
      </DetailPage>
    </Admin>
  )
}

// ── 꼴 한눈에 ───────────────────────────────────────────

const SHEET_AT = [
  "2026-12-07T00:05:00Z",
  "2026-12-06T14:30:00Z",
  "2026-10-20T15:00:00Z",
  "2026-12-06T03:12:00Z",
]
type SheetRow = { id: string; name: string; cells: string[] }

function SheetScreen() {
  const forms: [string, string, Opt][] = [
    ["now", "가 · 가 — 점 · 12시간(지금 패키지 · G9-7 · G9-8)", { ...BASE }],
    ["dash", "G18-1 나 — 하이픈 · 12시간", { ...BASE, date: "dash" }],
    ["h24", "G18-2 나 — 점 · 24시간", { ...BASE, time: "h24" }],
    [
      "both",
      "둘 다 나 — 하이픈 · 24시간(어드민 지금 lib/format.ts와 같은 글)",
      { ...BASE, date: "dash", time: "h24" },
    ],
  ]
  const columns: Column<SheetRow>[] = [
    { id: "name", label: "꼴", isRowHeader: true, cell: (r) => r.name },
    {
      id: "day",
      label: "날짜만(2026-10-21)",
      isNowrap: true,
      cell: (r) => r.cells[0],
    },
    ...SHEET_AT.map((iso, i) => ({
      id: `c${i}`,
      label: iso,
      isNowrap: true,
      cell: (r: SheetRow) => r.cells[i + 1],
    })),
  ]
  return (
    <PlainFrame>
      <OverviewPage
        width="full"
        header={{
          title: "G18 날짜 꼴 한눈에",
          description:
            "시각이 든 값은 서울(+9) 날짜 · 시각입니다. 열 이름은 저장 값(UTC)입니다",
        }}
      >
        <Panel title="꼴 × 값" headingLevel={2}>
          <DataTable
            label="꼴 × 값"
            narrow="scroll"
            variant="flush"
            columns={columns}
            rows={forms.map(([id, name, f]) => ({
              id,
              name,
              cells: [
                day(f, "list", ON),
                ...SHEET_AT.map((iso) => at(f, "list", iso)),
              ],
            }))}
          />
        </Panel>
      </OverviewPage>
    </PlainFrame>
  )
}

const BASE: Opt = {
  screen: "sheet",
  date: "dot",
  time: "h12",
  where: "all",
  cand: "",
}

export function G18({ q }: { q: GapQuery }) {
  const o = read(q)
  if (o.screen === "audit") return <AuditScreen o={o} />
  if (o.screen === "detail") return <DetailScreen o={o} />
  if (o.screen === "sheet") return <SheetScreen />
  return <ListScreen o={o} />
}
