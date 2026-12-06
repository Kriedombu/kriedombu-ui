"use client"

// G9 dateText 꼴 후보(docs/빈틈-G-조사.md G9 절 「판정 항목과 그리는 법」) — 후보 가(꼴 열거형 — 숫자 · 월일 · 긴 꼴 + 요일 켬 + 기준 날로 연도)가
// 낼 글을 이 파일의 흉내 셈(fmt)으로 만들어 지금 부품(표 · 카드 · 상세 틀 · 정의 목록 · 진행 이력)에 넣은 것. 구현이 아니다 — 패키지 dateText는 고치지 않고 지금 꼴은 그대로 불러 보인다.
// 셈만 한다(앱 린트 no-runtime-date-format — Intl 금지 · 웹 kit.ts:173-177과 같은 길). 기준 날은 고정(TODAY) · 시각이 든 값은 서울 +9 고정 셈(1988년 뒤 서머타임 없음)이라
// 서버와 브라우저의 시간대 · ICU 판에 묶이지 않는다(hydration 같음).
// 질의(모르는 값은 첫 값 = 권고):
//   screen=table|cards|detail|sheet(sheet = 꼴 × 날짜 한눈에) ·
//   cand=rec|now|web|kit|fmt|adm(now 지금 패키지 dateText 그대로 · web 웹 지금(kit + 신청 화면 손 셈 섞임) · kit 웹 formatSampleDate · fmt 웹 formatDate · adm 어드민 lib/format.ts) ·
//   forms=3|2|1(판정 1 — 꼴 수) · form=pick|md|mdw|mdwt|long|num|std(판정 2 · 3 — 월일 자리의 꼴 · pick = 일정 자리만 요일) ·
//   sp=space|tight(판정 3 — 요일 괄호 앞) · year=other|always|never(판정 4) · where=split|same(판정 5) · tag=text|time(판정 6) ·
//   admin=dot|dash(판정 7) · time=h12|h24(판정 8)
import { Home, Package, Users } from "lucide-react"
import type { ReactNode } from "react"
import {
  AdminFrame,
  CardGrid,
  DataTable,
  DetailList,
  DetailPage,
  ListPage,
  OverviewPage,
  Panel,
  Photo,
  PlainFrame,
  ProductCard,
  Prose,
  Scope,
  SiteFrame,
  StatusBadge,
  Timeline,
  dateRangeText,
  dateText,
  timeText,
  type Column,
  type SideNavGroup,
  type StatusTone,
} from "kriedombu-ui"
import { NextNavLocation } from "kriedombu-ui/next"

import type { GapQuery } from "./slugs"

const HERE = (q = "") => `/gap/g9${q}`

/** 기준 날 — 그림이 날마다 바뀌지 않게 고정(부품은 시계를 보지 않는다 — DueText 관례 · 앱이 준다) */
const TODAY = "2026-12-07"
const WEEK = "일월화수목금토"
const SEOUL_MS = 9 * 60 * 60 * 1000

const OPTS = {
  screen: ["table", "cards", "detail", "sheet"],
  cand: ["rec", "now", "web", "kit", "fmt", "adm"],
  forms: ["3", "2", "1"],
  form: ["pick", "md", "mdw", "mdwt", "long", "num", "std"],
  sp: ["space", "tight"],
  year: ["other", "always", "never"],
  where: ["split", "same"],
  tag: ["text", "time"],
  admin: ["dot", "dash"],
  time: ["h12", "h24"],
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

// ── 흉내 셈 ─────────────────────────────────────────────

type Day = { y: number; m: number; d: number }
type Read = { day: Day; hm?: { h: number; min: number } }

/** 날짜만(2026-10-12) · 시각이 든 UTC(2026-12-07T00:05:00Z) — 시각이 들면 서울 날짜 · 시각으로. 못 읽으면 null */
function readIso(iso: string): Read | null {
  const a = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso)
  if (a) return { day: { y: +a[1], m: +a[2], d: +a[3] } }
  const b = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::\d{2})?Z$/.exec(iso)
  if (!b) return null
  const t = new Date(Date.UTC(+b[1], +b[2] - 1, +b[3], +b[4], +b[5]) + SEOUL_MS)
  return {
    day: { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() },
    hm: { h: t.getUTCHours(), min: t.getUTCMinutes() },
  }
}

const weekOf = (v: Day) =>
  WEEK[new Date(Date.UTC(v.y, v.m - 1, v.d)).getUTCDay()]
const pad = (n: number) => String(n).padStart(2, "0")
const THIS_YEAR = readIso(TODAY)!.day.y

/** 꼴 하나 — now는 지금 패키지 dateText를 그대로 부른다 */
type Spec =
  | { kind: "now" }
  | { kind: "num"; sep: "." | "-" }
  | { kind: "std" }
  | { kind: "long"; wd: boolean; sp: Opt["sp"] }
  | {
      kind: "md"
      wd: boolean
      sp: Opt["sp"]
      /** other 기준 날과 다른 해만 연도 · always 늘 · never 없음 · num 다른 해는 숫자 꼴(꼴 둘 — 판정 1 나) */
      year: Opt["year"] | "num"
      sep: "." | "-"
    }

const wdText = (v: Day, sp: Opt["sp"]) =>
  sp === "tight" ? `(${weekOf(v)})` : ` (${weekOf(v)})`

function dayText(v: Day, s: Exclude<Spec, { kind: "now" }>): string {
  switch (s.kind) {
    case "num":
      return `${v.y}${s.sep}${pad(v.m)}${s.sep}${pad(v.d)}`
    case "std":
      return `${v.y}. ${v.m}. ${v.d}.(${weekOf(v)})`
    case "long":
      return `${v.y}년 ${v.m}월 ${v.d}일${s.wd ? wdText(v, s.sp) : ""}`
    case "md": {
      const other = v.y !== THIS_YEAR
      if (s.year === "num" && other)
        return dayText(v, { kind: "num", sep: s.sep })
      const withYear = s.year === "always" || (s.year === "other" && other)
      return `${withYear ? `${v.y}년 ` : ""}${v.m}월 ${v.d}일${s.wd ? wdText(v, s.sp) : ""}`
    }
  }
}

/** 날짜 글 — 시각이 든 값이면 서울 날짜 */
function fmt(iso: string, s: Spec): string {
  if (s.kind === "now") return dateText(iso)
  const r = readIso(iso)
  return r ? dayText(r.day, s) : ""
}

/** 날짜 + 시각 글 — 날짜 꼴은 s · 시각은 12시간(패키지 timeText 그대로) · 24시간 */
function fmtAt(iso: string, s: Spec, time: Opt["time"]): string {
  if (s.kind === "now") return dateText(iso)
  const r = readIso(iso)
  if (!r) return ""
  const hm = r.hm ?? { h: 0, min: 0 }
  const clock = `${pad(hm.h)}:${pad(hm.min)}`
  return `${dayText(r.day, s)} ${time === "h12" ? timeText(clock) : clock}`
}

function fmtRange(from: string, to: string, s: Spec): string {
  if (s.kind === "now") return dateRangeText(from, to)
  return `${fmt(from, s)} - ${fmt(to, s)}`
}

// ── 자리마다 꼴(판정 5) ───────────────────────────────────

/** list 표 · 카드 줄 · 머리 meta / body 상세 정의 목록(신청일) / sched 일정(기간 · 마감) / text 안내 문장 */
type Slot = "list" | "body" | "sched" | "text"

const KIT: Spec = { kind: "md", wd: true, sp: "space", year: "never", sep: "." }
const FMT: Spec = { kind: "md", wd: true, sp: "tight", year: "never", sep: "." }

function specOf(o: Opt, slot: Slot): Spec {
  if (o.cand === "now") return { kind: "now" }
  if (o.cand === "adm") return { kind: "num", sep: "-" }
  if (o.cand === "kit") return KIT
  if (o.cand === "fmt") return FMT
  // 웹 지금 — 견본 상세 · 표 · 카드는 kit.ts(띄움) · 신청 화면 안내 문장은 format.ts(붙임)
  if (o.cand === "web") return slot === "text" ? FMT : KIT
  const sep = o.admin === "dash" ? "-" : "."
  if (o.forms === "1" || (slot === "list" && o.where === "split"))
    return { kind: "num", sep }
  if (o.form === "num") return { kind: "num", sep }
  if (o.form === "std") return { kind: "std" }
  if (o.form === "long") return { kind: "long", wd: true, sp: o.sp }
  const year = o.forms === "2" ? "num" : o.year
  const sp = o.form === "mdwt" ? "tight" : o.sp
  const wd =
    o.form === "mdw" ||
    o.form === "mdwt" ||
    (o.form === "pick" && (slot === "sched" || slot === "text"))
  return { kind: "md", wd, sp, year, sep }
}

const timeOf = (o: Opt): Opt["time"] => (o.cand === "adm" ? "h24" : o.time)

/** 판정 6 — 혼자 선 날짜를 <time dateTime>으로(그림은 같고 접근성 트리만 다름) */
function When({ o, iso, children }: { o: Opt; iso: string; children: string }) {
  return o.tag === "time" ? <time dateTime={iso}>{children}</time> : children
}

// ── 표(어드민 자리) ─────────────────────────────────────

const NAV: SideNavGroup[] = [
  {
    items: [
      { href: HERE("?at=home"), label: "대시보드", icon: <Home /> },
      { href: HERE(), label: "신청", icon: <Package /> },
      { href: HERE("?at=admins"), label: "관리자", icon: <Users /> },
    ],
  },
]
const USER = { name: "박운영", description: "admin@example.com" }

type Row = {
  id: string
  name: string
  tone: StatusTone
  state: string
  /** 예약일(날짜만) */
  on: string
  /** 마지막 로그인(UTC — 서울로 셈) */
  seen: string
}
const ROWS: Row[] = [
  {
    id: "r1",
    name: "김하늘",
    tone: "success",
    state: "이용 중",
    on: "2026-10-12",
    seen: "2026-12-07T00:05:00Z",
  },
  {
    id: "r2",
    name: "이도윤",
    tone: "success",
    state: "이용 중",
    on: "2026-10-15",
    seen: "2026-12-06T14:30:00Z",
  },
  {
    id: "r3",
    name: "박서연",
    tone: "info",
    state: "예약됨",
    on: "2026-12-29",
    seen: "2026-10-11T15:00:00Z",
  },
  {
    id: "r4",
    name: "최민준",
    tone: "info",
    state: "예약됨",
    on: "2027-01-04",
    seen: "2026-12-31T16:20:00Z",
  },
  {
    id: "r5",
    name: "정유나",
    tone: "neutral",
    state: "종료",
    on: "2025-11-20",
    seen: "2025-11-19T23:59:00Z",
  },
]

function TableScreen({ o }: { o: Opt }) {
  const s = specOf(o, "list")
  const columns: Column<Row>[] = [
    { id: "name", label: "이름", isRowHeader: true, cell: (r) => r.name },
    {
      id: "state",
      label: "상태",
      cell: (r) => <StatusBadge tone={r.tone}>{r.state}</StatusBadge>,
    },
    {
      id: "on",
      label: "예약일",
      isNowrap: true,
      cell: (r) => (
        <When o={o} iso={r.on}>
          {fmt(r.on, s)}
        </When>
      ),
    },
    {
      id: "seen",
      label: "마지막 로그인",
      isNowrap: true,
      cell: (r) => (
        <When o={o} iso={r.seen}>
          {fmtAt(r.seen, s, timeOf(o))}
        </When>
      ),
    },
  ]
  return (
    <NextNavLocation>
      <Scope theme="admin" radius="base">
        <AdminFrame
          data-testid="frame"
          brand={{ name: "견본 관리" }}
          nav={NAV}
          user={USER}
          crumbs={[{ label: "홈", href: HERE("?at=home") }, { label: "신청" }]}
        >
          <ListPage
            width="full"
            header={{ title: "신청", meta: `전체 ${ROWS.length}건` }}
          >
            <DataTable
              data-testid="table"
              label="신청 목록"
              narrow="list"
              columns={columns}
              rows={ROWS}
            />
          </ListPage>
        </AdminFrame>
      </Scope>
    </NextNavLocation>
  )
}

// ── 카드 · 상세(웹 자리) ──────────────────────────────────

const SITE_NAV = [
  { href: HERE("?screen=cards"), label: "강좌" },
  { href: HERE("?screen=detail"), label: "내 신청" },
  { href: HERE("?at=help"), label: "도움말" },
]

function Site({ children }: { children: ReactNode }) {
  return (
    <NextNavLocation>
      <SiteFrame
        data-testid="frame"
        brand={{ name: "견본 강좌", href: HERE("?screen=cards") }}
        nav={SITE_NAV}
        navTitle="견본 강좌"
        footer={{
          lines: [
            "(주)견본강좌 · 대표 김견본",
            "사업자 등록 번호 000-00-00000",
          ],
          links: [{ href: HERE("?at=terms"), label: "이용약관" }],
        }}
      >
        {children}
      </SiteFrame>
    </NextNavLocation>
  )
}

const CARDS = [
  { id: "c1", name: "요가 기초반", on: "2026-10-12", seed: "g9-1" },
  { id: "c2", name: "필라테스 중급반", on: "2026-12-29", seed: "g9-2" },
  { id: "c3", name: "아침 명상 입문", on: "2027-01-04", seed: "g9-3" },
  { id: "c4", name: "근력 운동 30분", on: "2025-11-20", seed: "g9-4" },
]

function CardsScreen({ o }: { o: Opt }) {
  const s = specOf(o, "list")
  return (
    <Site>
      <ListPage header={{ title: "강좌", meta: `전체 ${CARDS.length}개` }}>
        <CardGrid>
          {CARDS.map((c) => (
            <ProductCard
              key={c.id}
              href={HERE(`?screen=detail&id=${c.id}`)}
              name={c.name}
              media={
                <Photo
                  src={null}
                  alt=""
                  ratio="1:1"
                  placeholder="tone"
                  seed={c.seed}
                />
              }
              description={
                <>
                  <When o={o} iso={c.on}>
                    {fmt(c.on, s)}
                  </When>
                  {" · 강남점"}
                </>
              }
            />
          ))}
        </CardGrid>
      </ListPage>
    </Site>
  )
}

const APPLIED = "2026-10-12"
const FROM = "2026-10-15"
const TO = "2027-01-04"
const CANCEL_BY = "2026-12-29"
const LOG = [
  {
    id: "l2",
    text: "이용 기간을 변경했습니다",
    at: "2026-12-07T00:05:00Z",
  },
  { id: "l1", text: "신청했습니다", at: "2026-10-11T15:00:00Z" },
]

function DetailScreen({ o }: { o: Opt }) {
  const list = specOf(o, "list")
  const body = specOf(o, "body")
  const sched = specOf(o, "sched")
  const text = specOf(o, "text")
  return (
    <Site>
      <DetailPage
        header={{
          title: "요가 기초반",
          meta: `#A-1001 · ${fmt(APPLIED, list)} 신청`,
          parentLink: { href: HERE("?screen=cards"), label: "강좌 목록" },
        }}
        aside={
          <Panel title="신청 정보" headingLevel={2}>
            <DetailList
              items={[
                {
                  label: "신청일",
                  value: (
                    <When o={o} iso={APPLIED}>
                      {fmt(APPLIED, body)}
                    </When>
                  ),
                },
                { label: "이용 기간", value: fmtRange(FROM, TO, sched) },
                {
                  label: "취소 마감",
                  value: (
                    <When o={o} iso={CANCEL_BY}>
                      {fmt(CANCEL_BY, sched)}
                    </When>
                  ),
                },
              ]}
            />
          </Panel>
        }
      >
        <Panel title="안내" headingLevel={2}>
          <Prose>
            <p>
              {fmt(TO, text)}까지 이용합니다. {fmt(CANCEL_BY, text)}까지 취소할
              수 있습니다.
            </p>
          </Prose>
        </Panel>
        <Panel title="활동" headingLevel={2}>
          <Timeline
            label="신청 활동"
            items={LOG.map((l) => ({
              id: l.id,
              text: l.text,
              at: { dateTime: l.at, text: fmtAt(l.at, list, timeOf(o)) },
            }))}
          />
        </Panel>
      </DetailPage>
    </Site>
  )
}

// ── 한눈에(꼴 × 날짜) ───────────────────────────────────

const DAYS = [
  "2026-10-12",
  "2026-10-15",
  "2026-12-29",
  "2027-01-04",
  "2025-11-20",
]
const ATS = ROWS.map((r) => r.seen)

type SheetRow = { id: string; name: string; cells: string[] }

function SheetTable({
  label,
  heads,
  rows,
}: {
  label: string
  heads: string[]
  rows: SheetRow[]
}) {
  const columns: Column<SheetRow>[] = [
    { id: "name", label: "꼴", isRowHeader: true, cell: (r) => r.name },
    ...heads.map((h, i) => ({
      id: `c${i}`,
      label: h,
      isNowrap: true,
      cell: (r: SheetRow) => r.cells[i],
    })),
  ]
  return (
    <DataTable
      label={label}
      narrow="scroll"
      variant="flush"
      columns={columns}
      rows={rows}
    />
  )
}

const md = (wd: boolean, sp: Opt["sp"], year: Opt["year"] | "num"): Spec => ({
  kind: "md",
  wd,
  sp,
  year,
  sep: ".",
})

function SheetScreen({ o }: { o: Opt }) {
  const forms: [string, string, Spec][] = [
    ["now", "지금 dateText(숫자 · 점)", { kind: "now" }],
    ["dash", "어드민 지금(숫자 · 하이픈)", { kind: "num", sep: "-" }],
    ["md", "월일", md(false, o.sp, "never")],
    ["mdw", "월일 요일 · 띄움(CLDR · 웹 kit)", md(true, "space", "never")],
    ["mdwt", "월일 요일 · 붙임(웹 신청 화면)", md(true, "tight", "never")],
    ["long", "긴 꼴 · 띄움", { kind: "long", wd: true, sp: "space" }],
    ["longt", "긴 꼴 · 붙임", { kind: "long", wd: true, sp: "tight" }],
    ["std", "국립국어원 숫자 꼴(견줌)", { kind: "std" }],
  ]
  const years: [string, string, Spec][] = [
    ["other", "다른 해만 연도(권고)", md(true, o.sp, "other")],
    ["always", "늘 연도", md(true, o.sp, "always")],
    ["never", "연도 없음", md(true, o.sp, "never")],
    ["num", "다른 해는 숫자 꼴(꼴 둘)", md(true, o.sp, "num")],
  ]
  const ats: [string, string, Spec, Opt["time"]][] = [
    ["h12", "숫자 + 12시간(timeText)", { kind: "num", sep: "." }, "h12"],
    ["h24", "숫자 + 24시간", { kind: "num", sep: "." }, "h24"],
    ["adm", "어드민 지금(하이픈 + 24시간)", { kind: "num", sep: "-" }, "h24"],
    ["mdw", "월일 요일 + 12시간", md(true, o.sp, "other"), "h12"],
    ["now", "지금 dateText(시각이 든 값)", { kind: "now" }, "h12"],
  ]
  const ranges: [string, string, Spec][] = [
    ["num", "숫자(지금 dateRangeText)", { kind: "now" }],
    ["mdw", "월일 요일 · 다른 해만 연도", md(true, o.sp, "other")],
    ["mdwt", "월일 요일 · 붙임 · 다른 해만 연도", md(true, "tight", "other")],
    ["long", "긴 꼴", { kind: "long", wd: true, sp: o.sp }],
  ]
  const PAIRS: [string, string][] = [
    ["2026-10-12", "2026-10-15"],
    ["2026-12-29", "2027-01-04"],
  ]
  return (
    <PlainFrame>
      <OverviewPage
        width="full"
        header={{
          title: "G9 날짜 꼴 한눈에",
          description: `기준 날 ${TODAY} · 시각이 든 값은 서울(+9) 날짜 · 시각입니다`,
        }}
      >
        <Panel title="꼴 × 날짜" headingLevel={2}>
          <SheetTable
            label="꼴 × 날짜"
            heads={DAYS}
            rows={forms.map(([id, name, s]) => ({
              id,
              name,
              cells: DAYS.map((d) => fmt(d, s) || "(빈 글)"),
            }))}
          />
        </Panel>
        <Panel title="연도(월일 요일 꼴)" headingLevel={2}>
          <SheetTable
            label="연도"
            heads={DAYS}
            rows={years.map(([id, name, s]) => ({
              id,
              name,
              cells: DAYS.map((d) => fmt(d, s)),
            }))}
          />
        </Panel>
        <Panel title="날짜 + 시각" headingLevel={2}>
          <SheetTable
            label="날짜 + 시각"
            heads={ATS}
            rows={ats.map(([id, name, s, t]) => ({
              id,
              name,
              cells: ATS.map((a) => fmtAt(a, s, t) || "(빈 글)"),
            }))}
          />
        </Panel>
        <Panel title="기간" headingLevel={2}>
          <SheetTable
            label="기간"
            heads={PAIRS.map(([a, b]) => `${a} - ${b}`)}
            rows={ranges.map(([id, name, s]) => ({
              id,
              name,
              cells: PAIRS.map(([a, b]) => fmtRange(a, b, s)),
            }))}
          />
        </Panel>
      </OverviewPage>
    </PlainFrame>
  )
}

export function G9({ q }: { q: GapQuery }) {
  const o = read(q)
  if (o.screen === "cards") return <CardsScreen o={o} />
  if (o.screen === "detail") return <DetailScreen o={o} />
  if (o.screen === "sheet") return <SheetScreen o={o} />
  return <TableScreen o={o} />
}
