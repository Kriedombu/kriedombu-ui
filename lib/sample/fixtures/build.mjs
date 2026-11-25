// 견본 목 데이터 만들기 — 화면 상태가 모두 나오게 짠다(템플릿 전용 · 잎에서는 지운다)
// 실행: pnpm fixtures:build → sample.json. 점검: pnpm check:fixtures(판정을 계산해 거절 코드 · 상태가 모두 나오는지 센다)
// 이름 · 제목은 모두 지어낸 값이다. 날짜는 기준일(settings.today)에서 며칠 전으로 적는다
import { writeFileSync } from "node:fs"
import { fileURLToPath } from "node:url"

const TODAY = "2026-10-08"
const settings = { requestLimit: 3, datedDays: 7, today: TODAY }

const DAY = 86_400_000
const addDays = (iso, n) =>
  new Date(Date.parse(`${iso}T00:00:00Z`) + n * DAY).toISOString().slice(0, 10)

const locations = [
  { id: "loc-a", name: "위치 A" },
  { id: "loc-b", name: "위치 B" },
  { id: "loc-c", name: "위치 C" },
]

const categories = [
  { id: "cat-1", name: "분류 1" },
  { id: "cat-2", name: "분류 2" },
  { id: "cat-3", name: "분류 3" },
]

// 사용자 넷 — 이야기(story)가 곧 화면 상태다. 점검 스크립트가 이야기대로인지 센다
const users = [
  {
    id: "u-near",
    name: "김가온",
    tier: "basic",
    short: "진행 2 · 하나 더면 한도",
    story:
      "기본 등급 · 진행 중 신청 2개 — 하나 더 신청하면 한도에 닿는다(성공 + 경고) · 내일 끝나는 신청 · 지난 신청(종료 · 만료)",
  },
  {
    id: "u-full",
    name: "이나래",
    tier: "basic",
    short: "진행 3 · 한도",
    story:
      "기본 등급 · 진행 중 신청 3개 — 한도라 새 신청이 거절된다(REQUEST_LIMIT_REACHED) · 하나 취소하면 다시 된다 · 지난 신청(취소)",
  },
  {
    id: "u-plus",
    name: "박다솜",
    tier: "plus",
    short: "플러스 · 기한 없음 · 제한 단위",
    story:
      "플러스 등급 · 진행 중 신청 4개(한도 없음) — 기한 없음 · 제한 단위 신청 · 지난 신청(종료)",
  },
  {
    id: "u-empty",
    name: "최라온",
    tier: "basic",
    short: "신청 없음 · 빈 상태",
    story: "기본 등급 · 신청이 하나도 없다 — 빈 상태",
  },
]

// 항목: (id, 제목, 부제, 분류) — 긴 제목 · 긴 부제로 줄바꿈도 보이게
const items = [
  ["it-01", "견본 항목 01", "한 화면에 단위 상태가 모두 보이는 항목", "cat-1"],
  ["it-02", "견본 항목 02", "짧은 부제", "cat-2"],
  [
    "it-03",
    "견본 항목 03 — 제목이 길어 좁은 화면에서 두 줄 이상으로 넘어가는 경우",
    "긴 제목의 줄바꿈을 보는 자리",
    "cat-1",
  ],
  ["it-04", "견본 항목 04", "제한 단위만 있는 항목", "cat-3"],
  ["it-05", "견본 항목 05", "모든 단위가 신청됨이거나 사용 중인 항목", "cat-2"],
  ["it-06", "견본 항목 06", "위치마다 단위가 하나씩 있는 항목", "cat-1"],
  [
    "it-07",
    "견본 항목 07",
    "부제가 조금 더 길어서 두 줄로 넘어갈 수 있는 경우를 보여 주는 자리입니다",
    "cat-3",
  ],
  ["it-08", "견본 항목 08", "단위가 하나뿐인 항목", "cat-2"],
  ["it-09", "견본 항목 09", "일반 단위와 제한 단위가 함께 있는 항목", "cat-1"],
  ["it-10", "견본 항목 10", "신청할 수 있는 단위가 많은 항목", "cat-2"],
  ["it-11", "견본 항목 11", "부제 자리", "cat-3"],
  ["it-12", "견본 항목 12", "마지막 페이지에 남는 항목", "cat-1"],
].map(([id, title, subtitle, categoryId]) => ({
  id,
  title,
  subtitle,
  categoryId,
}))

// 단위: (id, 항목, 위치, 종류, 사용 중) — 신청됨은 진행 중 신청에서 정해진다
const units = [
  // it-01: 가능(일반) · 가능(제한) · 신청됨(남의 것) · 사용 중 — 견본 상세 화면 하나에 단위 상태가 모두 보인다
  ["un-01", "it-01", "loc-a", "standard", false],
  ["un-02", "it-01", "loc-b", "restricted", false],
  ["un-03", "it-01", "loc-c", "standard", false],
  ["un-04", "it-01", "loc-a", "standard", true],
  ["un-05", "it-02", "loc-a", "standard", false],
  ["un-06", "it-02", "loc-b", "standard", false],
  ["un-07", "it-03", "loc-b", "standard", false],
  ["un-08", "it-03", "loc-c", "standard", false],
  ["un-09", "it-04", "loc-a", "restricted", false],
  ["un-10", "it-04", "loc-c", "restricted", false],
  ["un-11", "it-05", "loc-a", "standard", false],
  ["un-12", "it-05", "loc-b", "standard", true],
  ["un-13", "it-06", "loc-a", "standard", false],
  ["un-14", "it-06", "loc-b", "standard", false],
  ["un-15", "it-06", "loc-c", "standard", false],
  ["un-16", "it-07", "loc-c", "standard", false],
  ["un-17", "it-08", "loc-b", "standard", false],
  ["un-18", "it-09", "loc-a", "standard", false],
  ["un-19", "it-09", "loc-a", "restricted", false],
  ["un-20", "it-10", "loc-a", "standard", false],
  ["un-21", "it-10", "loc-b", "standard", false],
  ["un-22", "it-10", "loc-c", "standard", false],
  ["un-23", "it-11", "loc-b", "standard", false],
  ["un-24", "it-11", "loc-c", "standard", true],
  ["un-25", "it-12", "loc-a", "standard", false],
].map(([id, itemId, locationId, kind, inUse]) => ({
  id,
  itemId,
  locationId,
  kind,
  inUse,
}))

// 신청: (id, 사용자, 단위, 옵션, 만든 날 — 기준일에서 며칠 전, 상태)
const requestRows = [
  ["rq-01", "u-near", "un-11", "dated", -6, "active"], // 내일 끝남(6일 전 + 7일)
  ["rq-02", "u-near", "un-07", "dated", -2, "active"],
  ["rq-03", "u-near", "un-13", "dated", -30, "done"],
  ["rq-04", "u-near", "un-20", "dated", -20, "expired"],
  ["rq-05", "u-full", "un-03", "dated", -5, "active"],
  ["rq-06", "u-full", "un-23", "dated", -3, "active"],
  ["rq-07", "u-full", "un-25", "dated", -1, "active"],
  ["rq-08", "u-full", "un-05", "dated", -10, "canceled"],
  ["rq-09", "u-plus", "un-19", "open", -12, "active"], // 제한 단위 + 기한 없음
  ["rq-10", "u-plus", "un-17", "open", -4, "active"],
  ["rq-11", "u-plus", "un-14", "dated", -2, "active"],
  ["rq-12", "u-plus", "un-10", "dated", -1, "active"], // 제한 단위 + 기한 있음
  ["rq-13", "u-plus", "un-21", "dated", -15, "done"],
]

export function build() {
  const requests = requestRows.map(
    ([id, userId, unitId, option, ago, status]) => {
      const createdAt = addDays(TODAY, ago)
      return {
        id,
        userId,
        unitId,
        option,
        createdAt,
        endsAt:
          option === "dated" ? addDays(createdAt, settings.datedDays) : null,
        status,
      }
    }
  )
  return {
    _note:
      "견본 목 데이터 — 이름 · 제목은 지어낸 값. 만든 스크립트: lib/sample/fixtures/build.mjs(손으로 고치지 않는다)",
    settings,
    locations,
    categories,
    users,
    items,
    units,
    requests,
  }
}

export const serialize = (data) => JSON.stringify(data, null, 2) + "\n"

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const out = fileURLToPath(new URL("./sample.json", import.meta.url))
  const data = build()
  writeFileSync(out, serialize(data))
  console.log(
    `만들었다 ${out} —`,
    Object.entries(data)
      .filter(([, v]) => Array.isArray(v))
      .map(([k, v]) => `${k} ${v.length}`)
      .join(" · ")
  )
}
