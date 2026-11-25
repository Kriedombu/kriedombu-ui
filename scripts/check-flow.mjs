// 기능 흐름 게이트 — 목 API가 계약 · 규칙대로 판정하는지 + 견본 화면에서 명령이 실제로 되는지 (backlog 29 · B33)
//   0. 검토 빌드인가 — 목 리셋 204 · ?state=confirm이면 확인 창이 열린다(상태 스위치가 켜져 있다)
//   1. API 판정 표 — 줄마다 [이름, 요청, 기대]. 위에서 아래로 상태가 이어진다(처음과 끝에 목 리셋)
//      끝에 상태를 바꾼 뒤 키로 보낸 요청을 같은 키 · 같은 본문으로 다시 보내 처음 응답 전체와 같은지(backlog 79)
//   2. 견본 화면 흐름 — 프리셋마다(대장 lib/presets/registry.json · backlog 30 · B39) 그 프리셋의 상세 · 내 것 화면에서
//      명령 → 확인 → 결과(성공 + 경고) → 내 신청에서 되돌리기(취소) → 줄 수 하나 줄어듦 → 단위가 다시 가능(360 · 1280)
//      + 모두 막힌 사용자 · 로그인 안 함. 연결 오류 → 다시 시도 → 같은 Idempotency-Key로 한 번만은 첫 프리셋에서
//   3. scripts/flow/*.mjs — 다른 화면의 동작 시험. 모양: `export const name = "…"` · `export async function run({ browser, base })`
//      실패면 Error를 던진다. 문자열을 돌려주면(예: 건너뜀) 끝 줄에 적는다. 파일마다 앞에서 목을 리셋한다
// 사용: pnpm build:review 뒤 `pnpm check:flow`(서버는 scripts/lib/server.mjs가 빈 포트에 띄우고 끈다)
// 견본 사용자 · 항목은 scripts/paths/sample.json의 flow, 견본 화면 경로는 대장(scripts/lib/paths.mjs). 잎은 자기 계약의 판정 표 · 흐름으로 1 · 2를 다시 쓴다
// 로그인은 시험 로그인(scripts/lib/login.mjs — 검토 모드 전용 POST /api/review/login). 쿠키를 손으로 만들지 않는다(일반 빌드는 받지 않는다 · backlog 55)
import { existsSync, readFileSync, readdirSync } from "node:fs"
import path from "node:path"
import { pathToFileURL } from "node:url"
import { chromium } from "playwright"

import { logIn, sessionCookieFor } from "./lib/login.mjs"
import { presetSamples } from "./lib/paths.mjs"
import { startServer } from "./lib/server.mjs"

const SAMPLE = "scripts/paths/sample.json"
const FLOW = existsSync(SAMPLE)
  ? JSON.parse(readFileSync(SAMPLE, "utf8")).flow
  : undefined
const SAMPLES = presetSamples() // 프리셋마다 { id, detail, me, … }
const MODULES = "scripts/flow"
const failures = []
let checks = 0
const fail = (m) => failures.push(m)
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b)
const one = (s) => s.replace(/\s+/g, " ").trim()

const server = await startServer("FLOW_PORT")
const BASE = server.base
const reset = () =>
  fetch(`${BASE}/api/review/reset`, { method: "POST" }).then((r) => r.status)

// 견본 사용자마다 시험 로그인 쿠키(검토 모드 전용 POST /api/review/login — backlog 55) — 한 번 받아 쓴다
const cookies = new Map()
const cookieOf = async (user) => {
  if (!cookies.has(user)) cookies.set(user, await sessionCookieFor(BASE, user))
  return cookies.get(user)
}

// Idempotency-Key로 보낸 요청의 처음 응답 — 판정 표 끝에서 상태를 바꾼 뒤 같은 키 · 같은 본문으로 다시 보내 견준다(backlog 79)
const keyed = new Map()

/** user: 견본 사용자 id(시험 로그인 쿠키로) · "guest"나 null이면 쿠키 없음(손님). raw면 그 쿠키 헤더를 그대로 */
async function api(user, method, url, body, key, raw) {
  const r = await send(user, method, url, body, key, raw)
  const id = JSON.stringify([user, method, url, key])
  if (key && !keyed.has(id))
    keyed.set(id, { user, method, url, body, key, raw, first: r })
  return r
}

async function send(user, method, url, body, key, raw) {
  const cookie = raw ?? (await cookieOf(user))
  const r = await fetch(BASE + url, {
    method,
    headers: {
      ...(cookie ? { cookie } : {}),
      "content-type": "application/json",
      ...(key ? { "Idempotency-Key": key } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  return {
    status: r.status,
    type: r.headers.get("content-type") ?? "",
    body: await r.json().catch(() => null),
  }
}
const ask = (unitId, option = "dated") => ({ unitId, option })
/** 시험 로그인의 Set-Cookie — proto는 앞단이 알려 주는 요청 프로토콜(X-Forwarded-Proto · backlog 78) */
async function loginCookie(proto) {
  const r = await fetch(`${BASE}/api/review/login`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-forwarded-proto": proto,
    },
    body: JSON.stringify({ userId: FLOW.user }),
  })
  return {
    status: r.status,
    type: r.headers.get("content-type") ?? "",
    body: r.headers.get("set-cookie") ?? "",
  }
}
const cookieFlags = (c) => ({
  httpOnly: /;\s*HttpOnly/i.test(c),
  lax: /;\s*SameSite=Lax/i.test(c),
  secure: /;\s*Secure/i.test(c),
})

// ── 1. API 판정 표 ─────────────────────────────────────────
// [이름, 요청, 기대] — 기대: status · code(problem+json이어야 한다) · see(본문 → 틀리면 문장)
const TABLE = [
  [
    "로그인 안 함 → 401",
    () => api("guest", "GET", "/api/me"),
    { status: 401, code: "UNAUTHORIZED" },
  ],
  // 목 손님 관례(backlog 55) — 쿠키가 없거나 모르는 값이면 손님. 로그인 쿠키는 시험 로그인만 준다
  [
    "쿠키 없음 → 손님 401",
    () => api(null, "GET", "/api/me"),
    { status: 401, code: "UNAUTHORIZED" },
  ],
  [
    "모르는 쿠키 값 → 손님 401",
    () => api(null, "GET", "/api/me", undefined, undefined, "session=nobody"),
    { status: 401, code: "UNAUTHORIZED" },
  ],
  [
    "시험 로그인한 쿠키 → 그 사용자",
    () => api(FLOW.user, "GET", "/api/me"),
    { status: 200, see: (b) => b.id === FLOW.user || `id ${b.id}` },
  ],
  // 로그인 쿠키 — HttpOnly · SameSite=Lax · https면 Secure(사람 결정 · backlog 78). http(게이트 · 개발 서버)에서 Secure를 붙이면 브라우저가 쿠키를 버릴 수 있어 붙이지 않는다
  [
    "시험 로그인 쿠키 — https면 HttpOnly · Lax · Secure",
    () => loginCookie("https"),
    {
      status: 204,
      see: (c) =>
        same(cookieFlags(c), { httpOnly: true, lax: true, secure: true }) ||
        `Set-Cookie 「${c}」`,
    },
  ],
  [
    "시험 로그인 쿠키 — http면 Secure 없음",
    () => loginCookie("http"),
    {
      status: 204,
      see: (c) =>
        same(cookieFlags(c), { httpOnly: true, lax: true, secure: false }) ||
        `Set-Cookie 「${c}」`,
    },
  ],
  [
    "시험 로그인 — 없는 사용자 → 400",
    () => api(null, "POST", "/api/review/login", { userId: "nobody" }),
    { status: 400, code: "BAD_REQUEST" },
  ],
  [
    "없는 위치로 찾기 → 400",
    () => api(null, "GET", "/api/items?location=nowhere"),
    { status: 400, code: "BAD_QUERY" },
  ],
  [
    "모르는 정렬 → 400",
    () => api(null, "GET", "/api/items?sort=nope"),
    { status: 400, code: "BAD_QUERY" },
  ],
  [
    "없는 항목 → 404",
    () => api(null, "GET", "/api/items/it-99"),
    { status: 404, code: "ITEM_NOT_FOUND" },
  ],
  [
    "상세 미리 알림 — 단위 상태 셋 · 사유는 서버가",
    () => api(FLOW.user, "GET", FLOW.detailApi),
    {
      status: 200,
      see: (b) =>
        (same(
          b.units.map((u) => [u.status, u.eligibility.reasons]),
          [
            ["available", []],
            ["available", ["RESTRICTED_FOR_BASIC"]],
            ["requested", ["UNIT_NOT_AVAILABLE"]],
            ["in_use", ["UNIT_NOT_AVAILABLE"]],
          ]
        ) &&
          same(b.units[0].eligibility.options, ["dated"])) ||
        JSON.stringify(b.units.map((u) => [u.status, u.eligibility])),
    },
  ],
  [
    "로그인 안 함이면 미리 알림 없음",
    () => api("guest", "GET", FLOW.detailApi),
    {
      status: 200,
      see: (b) =>
        b.units.every((u) => u.eligibility === null) || "eligibility가 있다",
    },
  ],
  [
    "한도 → REQUEST_LIMIT_REACHED",
    () => api(FLOW.fullUser, "POST", "/api/requests", ask("un-01")),
    {
      status: 409,
      code: "REQUEST_LIMIT_REACHED",
      see: (b) => b.limit === 3 || `limit ${b.limit}`,
    },
  ],
  [
    "기본 + 제한 단위 → RESTRICTED_FOR_BASIC",
    () => api(FLOW.user, "POST", "/api/requests", ask("un-02")),
    { status: 409, code: "RESTRICTED_FOR_BASIC" },
  ],
  [
    "기본 + 기한 없음 → OPTION_NOT_ALLOWED",
    () => api(FLOW.user, "POST", "/api/requests", ask("un-01", "open")),
    { status: 409, code: "OPTION_NOT_ALLOWED" },
  ],
  [
    "신청된 단위 → UNIT_NOT_AVAILABLE",
    () => api(FLOW.user, "POST", "/api/requests", ask("un-03")),
    { status: 409, code: "UNIT_NOT_AVAILABLE" },
  ],
  [
    "사유 넷이 겹치면 순서대로 첫째",
    () => api(FLOW.fullUser, "POST", "/api/requests", ask("un-03", "open")),
    { status: 409, code: "UNIT_NOT_AVAILABLE" },
  ],
  [
    "로그인 안 함 신청 → 401",
    () => api("guest", "POST", "/api/requests", ask("un-01")),
    { status: 401, code: "UNAUTHORIZED" },
  ],
  [
    "본문이 계약과 다름 → 400",
    () => api(FLOW.user, "POST", "/api/requests", {}),
    { status: 400, code: "BAD_REQUEST" },
  ],
  [
    "없는 단위 → 404",
    () => api(FLOW.user, "POST", "/api/requests", ask("un-99")),
    { status: 404, code: "UNIT_NOT_FOUND" },
  ],
  [
    "플러스 + 제한 + 기한 없음 → 201",
    () =>
      api(
        FLOW.plusUser,
        "POST",
        "/api/requests",
        ask("un-02", "open"),
        "flow-k1"
      ),
    {
      status: 201,
      see: (b) =>
        (b.request.endsAt === null && b.limitReached === false) ||
        JSON.stringify(b),
    },
  ],
  [
    "같은 키로 다시 → 같은 결과",
    () =>
      api(
        FLOW.plusUser,
        "POST",
        "/api/requests",
        ask("un-02", "open"),
        "flow-k1"
      ),
    {
      status: 201,
      see: (b) => b.request.unitId === "un-02" || JSON.stringify(b),
    },
  ],
  [
    "같은 키 두 번에도 신청은 하나",
    () => api(FLOW.plusUser, "GET", "/api/me/requests"),
    {
      status: 200,
      see: (b) =>
        b.active.filter((r) => r.unitId === "un-02").length === 1 || "둘 이상",
    },
  ],
  [
    "같은 키를 다른 본문에 → 422",
    () => api(FLOW.plusUser, "POST", "/api/requests", ask("un-06"), "flow-k1"),
    { status: 422, code: "IDEMPOTENCY_KEY_REUSED" },
  ],
  [
    "그사이 다른 사람이 먼저 → UNIT_NOT_AVAILABLE",
    () => api(FLOW.user, "POST", "/api/requests", ask("un-02")),
    { status: 409, code: "UNIT_NOT_AVAILABLE" },
  ],
  [
    "한도 직전 신청 → 201 + 한도 도달(성공 + 경고)",
    () => api(FLOW.user, "POST", "/api/requests", ask("un-01")),
    {
      status: 201,
      see: (b) => b.limitReached === true || "limitReached false",
    },
  ],
  [
    "바로 다음 신청 → REQUEST_LIMIT_REACHED",
    () => api(FLOW.user, "POST", "/api/requests", ask("un-06")),
    { status: 409, code: "REQUEST_LIMIT_REACHED" },
  ],
  [
    "남의 신청 취소 → 403",
    () => api(FLOW.user, "POST", "/api/requests/rq-05/cancel"),
    { status: 403, code: "NOT_YOUR_REQUEST" },
  ],
  [
    "끝난 신청 취소 → 409",
    () => api(FLOW.user, "POST", "/api/requests/rq-03/cancel"),
    { status: 409, code: "REQUEST_NOT_ACTIVE" },
  ],
  [
    "없는 신청 취소 → 404",
    () => api(FLOW.user, "POST", "/api/requests/rq-99/cancel"),
    { status: 404, code: "REQUEST_NOT_FOUND" },
  ],
  [
    "취소 → 200",
    () =>
      api(
        FLOW.fullUser,
        "POST",
        "/api/requests/rq-05/cancel",
        undefined,
        "flow-k2"
      ),
    { status: 200, see: (b) => b.status === "canceled" || b.status },
  ],
  [
    "같은 키로 다시 취소 → 같은 결과",
    () =>
      api(
        FLOW.fullUser,
        "POST",
        "/api/requests/rq-05/cancel",
        undefined,
        "flow-k2"
      ),
    { status: 200 },
  ],
  [
    "새 키로 또 취소 → ALREADY_CANCELED",
    () =>
      api(
        FLOW.fullUser,
        "POST",
        "/api/requests/rq-05/cancel",
        undefined,
        "flow-k3"
      ),
    { status: 409, code: "ALREADY_CANCELED" },
  ],
  [
    "취소하면 한도가 풀린다",
    () => api(FLOW.fullUser, "GET", "/api/me/requests"),
    {
      status: 200,
      see: (b) =>
        (b.summary.active === 2 && b.summary.remaining === 1) ||
        JSON.stringify(b.summary),
    },
  ],
  [
    "취소한 단위는 다시 가능",
    () => api(FLOW.user, "GET", FLOW.detailApi),
    {
      status: 200,
      see: (b) =>
        b.units.find((u) => u.id === "un-03")?.status === "available" ||
        "un-03이 가능이 아니다",
    },
  ],
  [
    "가능만 필터",
    () => api(null, "GET", "/api/items?available=true&size=100"),
    {
      status: 200,
      see: (b) =>
        !b.items.some((i) => i.id === "it-05") || "it-05(가능 0)이 나온다",
    },
  ],
  [
    "설정값",
    () => api(null, "GET", "/api/settings"),
    {
      status: 200,
      see: (b) =>
        (b.requestLimit === 3 && b.datedDays === 7) || JSON.stringify(b),
    },
  ],
]

// ── 2. 견본 화면 흐름 ──────────────────────────────────────
async function screen(browser, user, width, run) {
  const ctx = await browser.newContext({
    viewport: { width, height: 900 },
    locale: "ko-KR",
  })
  if (!(await logIn(ctx, BASE, user)))
    throw new Error("시험 로그인이 404 — 검토 빌드(pnpm build:review)인가")
  const page = await ctx.newPage()
  try {
    await run(page)
  } finally {
    await ctx.close()
  }
}
const expect = (name, got, want) => {
  checks++
  if (!same(got, want))
    fail(`${name}: ${JSON.stringify(got)} (기대 ${JSON.stringify(want)})`)
}
const confirmIn = (page, label) =>
  page.getByRole("alertdialog").getByRole("button", { name: label }).click()

/** 명령 → 확인 → 결과 → 되돌리기 → 줄 수 — s: 프리셋 견본(상세 · 내 것 경로) */
async function commandFlow(page, width, s) {
  const at = `${s.id} @${width}`
  await page.goto(BASE + s.detail, { waitUntil: "load" })
  expect(
    `${at} 막힌 선택지 이유 줄`,
    await page.locator("[data-command=reason]").count(),
    3
  )
  await page.locator("[data-command=submit]").click()
  await confirmIn(page, "신청하기")
  const out = page.locator("[data-command=outcome]")
  await out.waitFor({ timeout: 8000 })
  const text = one(await out.innerText())
  expect(
    `${at} 결과`,
    [
      await out.getAttribute("data-outcome"),
      text.includes("신청했어요"),
      text.includes("한도"),
    ],
    ["success", true, true]
  )
  await page
    .locator("[data-command=submit]:disabled")
    .waitFor({ timeout: 8000 })

  await page.goto(BASE + s.me, { waitUntil: "load" })
  const rows = page.locator("[data-row]")
  const before = await rows.count()
  const cancel = page.getByRole("button", {
    name: new RegExp(`${FLOW.itemTitle} 신청 취소$`),
  })
  await cancel.click()
  const dialog = one(await page.getByRole("alertdialog").innerText())
  expect(
    `${at} 확인 창 셋(무엇을 · 되돌릴 수 없음 · 먼저 할 수 있음)`,
    [
      dialog.includes(FLOW.itemTitle),
      dialog.includes("되돌릴 수 없어요"),
      dialog.includes("먼저"),
    ],
    [true, true, true]
  )
  await confirmIn(page, "신청 취소")
  await page
    .locator("[data-command=result][data-result=success]")
    .waitFor({ timeout: 8000 })
  await page
    .waitForFunction(
      (n) => document.querySelectorAll("[data-row]").length === n,
      before - 1,
      { timeout: 8000 }
    )
    .catch(() => {})
  expect(
    `${at} 되돌린 뒤 줄 수`,
    [before, await rows.count()],
    [before, before - 1]
  )
  expect(
    `${at} 되돌린 뒤 초점 — 알림 자리`,
    await page.evaluate(() =>
      document.activeElement?.getAttribute("data-slot")
    ),
    "command-result-slot"
  )

  await page.goto(BASE + s.detail, { waitUntil: "load" })
  expect(
    `${at} 되돌린 단위는 다시 선택할 수 있다`,
    await page.locator("[data-command=submit]").isDisabled(),
    false
  )
}

/** 연결 오류 → 다시 시도 → 같은 키로 한 번만
 * 첫 요청은 서버까지 가서 처리되고(route.fetch) 응답이 브라우저에 닿기 전에 연결이 끊긴다(backlog 54) —
 * 보내기 전에 끊으면 서버가 첫 요청을 받지 않아 「처리됐는데 응답만 끊김 → 같은 키로 효과 한 번」을 재지 못한다 */
async function retryFlow(page, s) {
  const keys = []
  page.on("request", (r) => {
    if (r.method() === "POST" && r.url().endsWith("/api/requests"))
      keys.push(r.headers()["idempotency-key"])
  })
  await page.goto(BASE + s.detail, { waitUntil: "load" })
  let firstStatus = null
  await page.route("**/api/requests", async (route) => {
    const res = await route.fetch()
    firstStatus = res.status()
    await route.abort("connectionreset")
  })
  await page.locator("[data-command=submit]").click()
  await confirmIn(page, "신청하기")
  await page
    .locator("[data-command=outcome][data-outcome=error]")
    .waitFor({ timeout: 8000 })
  expect("첫 요청은 서버가 처리했다(응답만 끊김)", firstStatus, 201)
  await page.unroute("**/api/requests")
  await page.locator("[data-command=retry]").click()
  await page
    .locator("[data-command=outcome][data-outcome=success]")
    .waitFor({ timeout: 8000 })
  expect(
    "다시 시도는 같은 Idempotency-Key",
    [keys.length, new Set(keys).size],
    [2, 1]
  )
  const mine = await api(FLOW.user, "GET", "/api/me/requests")
  expect(
    "다시 시도해도 신청은 하나",
    mine.body.active.filter((r) => r.item.title === FLOW.itemTitle).length,
    1
  )
}

/** 응답 해석(lib/api/client.ts interpret · backlog 39 · 83) — 서버에 닿기 전 앞단이 낸 응답을 흉내 낸다(route.fulfill — 목에는 닿지 않는다)
 *  problem이 아닌 4xx · JSON이 아닌 2xx · problem+json이 아닌 code 칸 JSON → 예상 밖 응답(다시 시도 없음) /
 *  problem이 아닌 5xx → 서버 오류(다시 시도 · 「연결이 끊겼어요」가 아니다 — backlog 83) / 응답 전에 끊김 → 연결 끊김(다시 시도) */
const UNEXPECTED_TITLE = "요청을 처리하지 못했어요"
const SERVER_TEXT = "서버에서 오류가 났어요"
const NETWORK_TEXT = "연결이 잠시 끊겼어요"
async function responseFlow(page, s) {
  const cases = [
    [
      "4xx HTML(앞단 403)",
      403,
      "text/html",
      "<html>막힘</html>",
      "rejected",
      0,
    ],
    [
      "4xx HTML(앞단 429)",
      429,
      "text/html",
      "<html>많음</html>",
      "rejected",
      0,
    ],
    [
      "code 칸이 있는 JSON 409(problem+json 아님)",
      409,
      "application/json",
      JSON.stringify({ code: "RATE_LIMITED", message: "slow down" }),
      "rejected",
      0,
    ],
    [
      "5xx HTML(앞단 502)",
      502,
      "text/html",
      "<html>게이트웨이</html>",
      "error",
      1,
    ],
    [
      "2xx HTML(앞단이 돌려준 200)",
      200,
      "text/html",
      "<html>로그인</html>",
      "rejected",
      0,
    ],
  ]
  cases.push(["응답 전에 끊김(status 0)", 0, null, null, "error", 1])
  for (const [name, status, contentType, body, kind, retry] of cases) {
    await page.goto(BASE + s.detail, { waitUntil: "load" })
    await page.route("**/api/requests", (route) =>
      status === 0
        ? route.abort("connectionreset")
        : route.fulfill({ status, contentType, body })
    )
    await page.locator("[data-command=submit]").click()
    await confirmIn(page, "신청하기")
    const out = page.locator("[data-command=outcome]")
    await out.waitFor({ timeout: 8000 })
    const text = one(await out.innerText())
    // 다시 시도하는 실패는 둘로 나뉜다 — 서버에 닿은 5xx는 서버 오류 글, 닿지 못한 끊김만 연결 끊김 글(backlog 83)
    expect(
      `${s.id} 응답 해석 — ${name}: [결과, 다시 시도 단추, 예상 밖 응답 글, 서버 오류 글, 연결 끊김 글]`,
      [
        await out.getAttribute("data-outcome"),
        await page.locator("[data-command=retry]").count(),
        text.includes(UNEXPECTED_TITLE),
        text.includes(SERVER_TEXT),
        text.includes(NETWORK_TEXT),
      ],
      [kind, retry, kind === "rejected", status >= 500, status === 0]
    )
    await page.unroute("**/api/requests")
  }
  // 되돌릴 수 없는 명령(취소)도 같은 해석 — 앞단 HTML 403은 「연결이 끊겼어요」가 아니라 예상 밖 응답
  await page.goto(BASE + s.me, { waitUntil: "load" })
  await page.route("**/api/requests/*/cancel", (route) =>
    route.fulfill({
      status: 403,
      contentType: "text/html",
      body: "<html>막힘</html>",
    })
  )
  await page.locator("[data-command=irreversible]").first().click()
  await page.locator("[data-command=irreversible-confirm]").click()
  const result = page.locator("[data-command=result]")
  await result.waitFor({ timeout: 8000 })
  const r = one(await result.innerText())
  expect(
    `${s.id} 응답 해석 — 취소 4xx HTML: [예상 밖 응답 글, 연결 끊김 글]`,
    [r.includes(UNEXPECTED_TITLE), r.includes("연결이 끊겼어요")],
    [true, false]
  )
}

/** 거절 응답의 detail이 비면(problem+json의 detail은 선택 칸) code별 계약 문구 · 모르는 code는 예상 밖 응답 + 「화면 새로 고침」(backlog 41)
 *  예상 밖 응답(앞단 HTML 403 — backlog 39)도 「화면 새로 고침」. 링크는 그 화면 주소를 문서째(<a>) */
const RELOAD = "새로고침"
const UNEXPECTED_DETAIL = "새로고침한 뒤 다시 시도해 주세요."
async function emptyDetailFlow(page, s) {
  const problemOf = (status, code, title) => ({
    status,
    contentType: "application/problem+json",
    body: JSON.stringify({ type: "about:blank", title, status, code }),
  })
  // [이름, 응답, 보일 글, 새로 고침 링크]
  const cases = [
    [
      "신청 — 계약 code · detail 없음",
      problemOf(409, "RESTRICTED_FOR_BASIC", "신청할 수 없어요"),
      "제한 단위는 플러스 등급만 신청할 수 있어요",
      false,
    ],
    [
      "신청 — 모르는 code · detail 없음",
      problemOf(409, "SOMETHING_NEW", "신청할 수 없어요"),
      UNEXPECTED_DETAIL,
      true,
    ],
    [
      "신청 — 예상 밖 응답(HTML 403)",
      { status: 403, contentType: "text/html", body: "<html>막힘</html>" },
      UNEXPECTED_DETAIL,
      true,
    ],
  ]
  for (const [name, response, want, reload] of cases) {
    await page.goto(BASE + s.detail, { waitUntil: "load" })
    await page.route("**/api/requests", (route) => route.fulfill(response))
    await page.locator("[data-command=submit]").click()
    await confirmIn(page, "신청하기")
    const out = page.locator("[data-command=outcome]")
    await out.waitFor({ timeout: 8000 })
    const link = out.getByRole("link", { name: RELOAD })
    expect(
      `${s.id} ${name}: [글, 새로고침 링크]`,
      [
        one(await out.innerText()).includes(want),
        (await link.count()) ? await link.getAttribute("href") : null,
      ],
      [true, reload ? s.detail : null]
    )
    await page.unroute("**/api/requests")
  }
  for (const [name, code, want, reload] of [
    [
      "취소 — 계약 code · detail 없음",
      "ALREADY_CANCELED",
      "이미 취소된 신청이에요",
      false,
    ],
    [
      "취소 — 모르는 code · detail 없음",
      "SOMETHING_NEW",
      UNEXPECTED_DETAIL,
      true,
    ],
  ]) {
    await page.goto(BASE + s.me, { waitUntil: "load" })
    await page.route("**/api/requests/*/cancel", (route) =>
      route.fulfill(problemOf(409, code, "신청을 취소하지 못했어요"))
    )
    await page.locator("[data-command=irreversible]").first().click()
    await page.locator("[data-command=irreversible-confirm]").click()
    const result = page.locator("[data-command=result]")
    await result.waitFor({ timeout: 8000 })
    const link = result.getByRole("link", { name: RELOAD })
    expect(
      `${s.id} ${name}: [글, 새로고침 링크]`,
      [
        one(await result.innerText()).includes(want),
        (await link.count()) ? await link.getAttribute("href") : null,
      ],
      [true, reload ? s.me : null]
    )
  }
}

/** 결과 뒤 다시 읽기(router.refresh — RSC 요청, 미리 불러오기 빼고)를 센다 */
function countRereads(page) {
  const seen = []
  page.on("request", (r) => {
    const h = r.headers()
    if (h["rsc"] === "1" && !h["next-router-prefetch"]) seen.push(r.url())
  })
  return seen
}

/** 명령 결과 뒤 다시 읽기는 성공 · 확정된 거절 뒤에만 — 연결 오류(진짜 오프라인) · 401 뒤에는 하지 않는다(backlog 40)
 *  끊긴 채 다시 읽으면 브라우저 오류 화면이 되고, 401 뒤 다시 읽으면 손님 안내가 결과를 덮는다 — 신청 칸 · 취소 둘 다 */
async function rereadFlow(page, s) {
  const ctx = page.context()
  const logOut = () =>
    ctx.request.post(`${BASE}/api/review/login`, { data: { userId: null } })
  const logInAgain = () => logIn(ctx, BASE, FLOW.user)
  // 신청 칸 — [열기, 보내기, 결과] · 취소 — 같은 모양
  const request = {
    name: "신청",
    path: s.detail,
    open: () => page.locator("[data-command=submit]").click(),
    confirm: () => confirmIn(page, "신청하기"),
    result: () => page.locator("[data-command=outcome]"),
  }
  const cancel = {
    name: "취소",
    path: s.me,
    open: () => page.locator("[data-command=irreversible]").first().click(),
    confirm: () => page.locator("[data-command=irreversible-confirm]").click(),
    result: () => page.locator("[data-command=result]"),
  }
  // 결과가 나왔는가 — 다시 읽다 브라우저 오류 화면이 되거나 손님 안내가 덮으면 결과 칸이 없다
  const shown = (c) =>
    c
      .result()
      .waitFor({ timeout: 8000 })
      .then(() => true)
      .catch(() => false)
  const stillShown = (c) =>
    c
      .result()
      .count()
      .catch(() => 0)
  for (const c of [request, cancel]) {
    // 1. 진짜 오프라인 — 창을 연 뒤 끊고 보낸다
    await page.goto(BASE + c.path, { waitUntil: "load" })
    let rereads = countRereads(page)
    await c.open()
    await page.getByRole("alertdialog").waitFor({ timeout: 8000 })
    await ctx.setOffline(true)
    await c.confirm()
    let seen = await shown(c)
    await page.waitForTimeout(2500)
    expect(
      `${s.id} ${c.name} 오프라인 — [다시 읽기, 결과가 나옴, 2.5초 뒤 결과 칸]`,
      [rereads.length, seen, await stillShown(c)],
      [0, true, 1]
    )
    await ctx.setOffline(false)
    await reset()

    // 2. 세션이 끝남(다른 창에서 로그아웃) → 401
    await page.goto(BASE + c.path, { waitUntil: "load" })
    rereads = countRereads(page)
    await logOut()
    await c.open()
    await page.getByRole("alertdialog").waitFor({ timeout: 8000 })
    await c.confirm()
    seen = await shown(c)
    await page.waitForTimeout(1500)
    expect(
      `${s.id} ${c.name} 401 — [다시 읽기, 결과가 나옴, 1.5초 뒤 결과 칸]`,
      [rereads.length, seen, await stillShown(c)],
      [0, true, 1]
    )
    await logInAgain()
    await reset()

    // 3. 성공 → 다시 읽기 한 번
    await page.goto(BASE + c.path, { waitUntil: "load" })
    rereads = countRereads(page)
    await c.open()
    await page.getByRole("alertdialog").waitFor({ timeout: 8000 })
    await c.confirm()
    await shown(c)
    await page.waitForTimeout(1500)
    expect(`${s.id} ${c.name} 성공 — 다시 읽기`, rereads.length, 1)
    await reset()
  }
}

/** 모두 막힌 사용자 — 단추가 꺼지고 이유 · 안내 · 고른 선택지 없음(막힌 첫 선택지를 고른 채로 두지 않는다 · backlog 46) */
async function blockedFlow(page, s) {
  await page.goto(BASE + s.detail, { waitUntil: "load" })
  const submit = page.locator("[data-command=submit]")
  expect(
    `${s.id} 한도 — 이유 줄이 단위마다`,
    await page.locator("[data-command=reason]").count(),
    await page.locator("[data-command=choice]").count()
  )
  expect(
    `${s.id} 한도 — 고른 선택지 없음`,
    await page.locator("[data-command=choice][data-selected=true]").count(),
    0
  )
  expect(
    `${s.id} 한도 — 단추`,
    [await submit.isDisabled(), one(await submit.innerText())],
    [true, "신청할 수 없어요"]
  )
  expect(
    `${s.id} 한도 — 안내`,
    (await page.getByText("신청 한도를 모두 썼어요").count()) > 0,
    true
  )
}

/** 옵션 줄(라디오) — 줄 끝을 눌러도 고른다(누르는 곳 = 줄 전체 · backlog 47). 옵션을 라디오로 그리는 상태가 있는 견본(템플릿 견본)만 */
async function optionRowFlow(page, s) {
  await page.goto(`${BASE}${s.detail}?state=options-radio`, {
    waitUntil: "load",
  })
  const options = page.locator("[data-command=option]")
  const last = options.last()
  const box = await last.boundingBox()
  // 줄의 오른쪽 끝 — 이름표 글자에서 먼 빈 자리
  await page.mouse.click(box.x + box.width - 6, box.y + 12)
  await page.waitForTimeout(200)
  expect(
    `${s.id} 옵션 줄 끝을 누르면 그 옵션을 고른다(줄 폭 ${Math.round(box.width)}px)`,
    [(await options.count()) > 1, await last.getAttribute("data-selected")],
    [true, "true"]
  )
}

/** 확인 창은 Esc로 닫힌다 — 초점은 연 단추로 · 보내지 않음. 처리 중 Esc는 닫지 않는다(backlog 48) — 명령 패널(상세) · 되돌릴 수 없는 명령(내 것) */
async function escFlow(page, s) {
  const posts = []
  page.on("request", (r) => {
    if (r.method() === "POST" && /\/api\/requests/.test(r.url()))
      posts.push(r.url())
  })
  const dialog = page.getByRole("alertdialog")
  const escCloses = async (opener) => {
    await opener.click()
    await dialog.waitFor({ timeout: 8000 })
    await page.keyboard.press("Escape")
    const closed = await dialog
      .waitFor({ state: "hidden", timeout: 3000 })
      .then(() => true)
      .catch(() => false)
    return [
      closed,
      await opener.evaluate((el) => el === document.activeElement),
    ]
  }
  const escWhilePending = async (opener, confirm, done) => {
    await opener.click()
    await dialog.waitFor({ timeout: 8000 })
    await page.locator(confirm).click()
    await page.keyboard.press("Escape") // 목이 명령을 600ms 늦춘다 — 아직 처리 중
    // 닫히는 움직임이 있어 바로 재면 닫히는 중에도 보인다 — 처리 중(600ms) 안에서 닫히는지 기다려 본다
    const closed = await dialog
      .waitFor({ state: "hidden", timeout: 400 })
      .then(() => true)
      .catch(() => false)
    await page.locator(done).waitFor({ timeout: 8000 })
    return !closed
  }

  await page.goto(BASE + s.detail, { waitUntil: "load" })
  const submit = page.locator("[data-command=submit]")
  expect(
    `${s.id} 신청 확인 창 Esc — [닫힘, 초점이 연 단추]`,
    await escCloses(submit),
    [true, true]
  )
  expect(`${s.id} 신청 확인 창 Esc — 보내지 않음`, posts.length, 0)
  expect(
    `${s.id} 신청 처리 중 Esc — 창이 열린 채`,
    await escWhilePending(
      submit,
      "[data-command=confirm]",
      "[data-command=outcome]"
    ),
    true
  )

  await page.goto(BASE + s.me, { waitUntil: "load" })
  posts.length = 0
  const cancel = page.locator("[data-command=irreversible]").first()
  expect(
    `${s.id} 취소 확인 창 Esc — [닫힘, 초점이 연 단추]`,
    await escCloses(cancel),
    [true, true]
  )
  expect(`${s.id} 취소 확인 창 Esc — 보내지 않음`, posts.length, 0)
  expect(
    `${s.id} 취소 처리 중 Esc — 창이 열린 채`,
    await escWhilePending(
      cancel,
      "[data-command=irreversible-confirm]",
      "[data-command=result]"
    ),
    true
  )
}

async function guestFlow(page, s) {
  await page.goto(BASE + s.detail, { waitUntil: "load" })
  expect(
    `${s.id} 로그인 안 함 — 신청 칸 대신 안내`,
    [
      await page.locator("[data-command=submit]").count(),
      (await page.getByText("신청하려면 로그인해 주세요").count()) > 0,
    ],
    [0, true]
  )
}

// ── 실행 ───────────────────────────────────────────────────
let modules = []
let flows = []
const notes = [] // 모듈이 돌려준 한 줄(예: 「견본 없음 — 건너뜀」)
try {
  if (!FLOW)
    throw new Error(
      "scripts/paths/sample.json에 flow(견본 사용자 · 항목)가 없다"
    )
  if (!SAMPLES.length)
    throw new Error(
      "견본 화면이 있는 프리셋이 없다 — 대장(lib/presets/registry.json) · 견본 화면을 확인한다"
    )
  if ((await reset()) !== 204)
    throw new Error("목 리셋이 204가 아니다 — 검토 빌드(pnpm build:review)인가")

  for (const [name, run, want] of TABLE) {
    checks++
    try {
      const r = await run()
      const bad = []
      if (r.status !== want.status)
        bad.push(`status ${r.status}(기대 ${want.status})`)
      if (want.code) {
        if (r.body?.code !== want.code)
          bad.push(`code ${r.body?.code}(기대 ${want.code})`)
        if (!r.type.includes("application/problem+json"))
          bad.push(`content-type ${r.type}`)
      }
      if (want.see && r.status === want.status) {
        const v = want.see(r.body)
        if (v !== true) bad.push(String(v))
      }
      if (bad.length) fail(`API ${name}: ${bad.join(" · ")}`)
    } catch (e) {
      fail(`API ${name}: ${e.message.split("\n")[0]}`)
    }
  }

  // 상태가 바뀐 뒤 같은 키 다시 보내기(backlog 79 · 사람 결정 — 기본 게이트) — 판정 표가 키로 만든 신청을 모두 취소해 상태를 바꾼 뒤,
  // 키로 보낸 요청마다 같은 키 · 같은 본문으로 다시 보내 처음 응답(status · 본문 전체)과 같은지. 목 remember가 응답 대신 상태 참조를
  // 저장하면 나중 변경이 「처음 결과」를 바꿔 여기서 어긋난다
  checks++
  try {
    for (const k of keyed.values())
      if (k.first.status === 201 && k.first.body?.request?.id)
        await send(
          k.user,
          "POST",
          `/api/requests/${k.first.body.request.id}/cancel`
        )
    for (const k of keyed.values()) {
      const again = await send(k.user, k.method, k.url, k.body, k.key, k.raw)
      if (again.status !== k.first.status || !same(again.body, k.first.body))
        fail(
          `API 상태가 바뀐 뒤 같은 키(${k.key}) ${k.method} ${k.url}: 처음 ${k.first.status} ${JSON.stringify(k.first.body)} ≠ 다시 ${again.status} ${JSON.stringify(again.body)}`
        )
    }
    if (!keyed.size)
      fail("API 상태가 바뀐 뒤 같은 키: 판정 표에 키로 보낸 요청이 없다")
  } catch (e) {
    fail(`API 상태가 바뀐 뒤 같은 키: ${e.message.split("\n")[0]}`)
  }

  const browser = await chromium.launch()
  try {
    await screen(browser, FLOW.user, 1280, async (page) => {
      await page.goto(`${BASE}${SAMPLES[0].detail}?state=confirm`, {
        waitUntil: "load",
      })
      // 확인 창은 하이드레이션 뒤에 열린다(포털)
      const opened = await page
        .getByRole("alertdialog")
        .waitFor({ timeout: 8000 })
        .then(() => true)
        .catch(() => false)
      expect("검토 빌드 — ?state=confirm이면 확인 창", opened, true)
    })
    // 프리셋마다 — 명령 → 확인 → 결과 → 되돌리기(1280 · 360) · 모두 막힘 · 손님. 다시 시도는 첫 프리셋에서(명령 패널은 공용)
    flows = SAMPLES.flatMap((s) => [
      [
        `${s.id} 명령 → 확인 → 결과 → 되돌리기 @1280`,
        FLOW.user,
        1280,
        (p) => commandFlow(p, 1280, s),
      ],
      [
        `${s.id} 명령 → 확인 → 결과 → 되돌리기 @360`,
        FLOW.user,
        360,
        (p) => commandFlow(p, 360, s),
      ],
      [
        `${s.id} 모두 막힌 사용자`,
        FLOW.fullUser,
        1280,
        (p) => blockedFlow(p, s),
      ],
      [`${s.id} 로그인 안 함`, "guest", 360, (p) => guestFlow(p, s)],
    ])
    for (const s of SAMPLES.filter((x) => x.template))
      flows.push([
        `${s.id} 옵션 줄 전체가 누르는 곳`,
        FLOW.plusUser,
        1280,
        (p) => optionRowFlow(p, s),
      ])
    flows.push([
      `${SAMPLES[0].id} 응답 해석`,
      FLOW.user,
      1280,
      (p) => responseFlow(p, SAMPLES[0]),
    ])
    flows.push([
      `${SAMPLES[0].id} 거절 detail 없음 · 모르는 code`,
      FLOW.user,
      1280,
      (p) => emptyDetailFlow(p, SAMPLES[0]),
    ])
    flows.push([
      `${SAMPLES[0].id} 결과 뒤 다시 읽기`,
      FLOW.user,
      1280,
      (p) => rereadFlow(p, SAMPLES[0]),
    ])
    flows.push([
      `${SAMPLES[0].id} 확인 창 Esc`,
      FLOW.user,
      1280,
      (p) => escFlow(p, SAMPLES[0]),
    ])
    flows.push([
      `${SAMPLES[0].id} 연결 오류 → 다시 시도`,
      FLOW.user,
      1280,
      (p) => retryFlow(p, SAMPLES[0]),
    ])
    for (const [name, user, width, run] of flows) {
      await reset()
      try {
        await screen(browser, user, width, run)
      } catch (e) {
        fail(`화면 ${name}: ${e.message.split("\n")[0]}`)
      }
    }

    // ── 3. scripts/flow/*.mjs ──
    modules = existsSync(MODULES)
      ? readdirSync(MODULES)
          .filter((f) => f.endsWith(".mjs"))
          .sort()
      : []
    for (const file of modules) {
      const mod = await import(pathToFileURL(path.resolve(MODULES, file)).href)
      const name = mod.name ?? file
      await reset()
      checks++
      try {
        if (typeof mod.run !== "function")
          throw new Error("export async function run({ browser, base })이 없다")
        const note = await mod.run({ browser, base: BASE })
        if (typeof note === "string") notes.push(`${name} — ${note}`)
      } catch (e) {
        fail(`흐름 ${name}(${file}): ${e.message.split("\n")[0]}`)
      }
    }
  } finally {
    await browser.close()
  }
  await reset()
} catch (e) {
  fail(`실행 오류: ${e.message.split("\n")[0]}`)
} finally {
  server.stop()
}

if (failures.length) {
  console.error(
    `기능 게이트 실패 ${failures.length}건 (검토 빌드 pnpm build:review 뒤에 돈다)\n- ${failures.join("\n- ")}`
  )
  process.exit(1)
}
console.log(
  `기능 게이트 통과 — API 판정 ${TABLE.length}줄 + 상태가 바뀐 뒤 같은 키 ${keyed.size} · 견본 화면 흐름 ${flows.length}(프리셋 ${SAMPLES.map((s) => s.id).join(" · ")}마다 명령 → 확인 → 결과 → 되돌리기 360/1280 · 막힘 · 손님 + 다시 시도) · scripts/flow ${modules.length}개${notes.length ? `(${notes.join(" · ")})` : ""} · 확인 ${checks}`
)
