// 일반 빌드 스위치 검사 — 상태 스위치(?state=) · 검토 막대 · 목 리셋이 일반 빌드(pnpm build)에서 꺼졌는지 (backlog 14 · B6)
//   1. POST /api/review/reset → 404(없는 주소처럼) · 시험 로그인 POST /api/review/login → 404 · 쪽 크기 상한 POST /api/review/page-size → 404 ·
//      손으로 만든 로그인 쿠키(session=<견본 사용자 id>)로 GET /api/me → 401 — 일반 빌드에는 로그인할 길이 없다(backlog 55)
//   1b. 견본 화면: POST /api/review/fault · GET /api/review/effects → 404 · 쿠키 없는 GET /api/me → 401(기본 사용자 없음) · x-kui-state 머리글을 붙여도 목 응답이 같다
//   2. 검토 막대([data-slot=review-bar])가 어느 경로에도 없다
//   3. 상태 경로(scripts/paths/*.json의 a11y 가운데 ?state=)마다 문서 전체의 글 · 열린 창 수가 ?state= 없는 주소와 같다 —
//      스위치를 무시한다(확인 창 · 서랍은 main 밖 포털에 그려지므로 문서 전체를 본다)
//   띄우는 서버에는 일부러 NEXT_PUBLIC_REVIEW=1을 준다 — 일반 빌드는 값이 빌드 때 0으로 박혀 실행 env로 켤 수 없어야 한다
//   (서버 번들은 빌드 때 정의되지 않은 NEXT_PUBLIC_ 값을 실행 때 읽는다 — Next 16.3.4 실측 · components/review/mode.ts)
// 사용: pnpm build 뒤 `pnpm check:review-off`. 검토 빌드(pnpm build:review) 뒤에 돌리면 실패한다 — 켜져 있으니까
// 화면에 상태를 더하는 쪽은 components/review/mode.ts의 reviewState()로 읽어야 이 검사를 지난다
import { chromium } from "playwright"

import { gateUser } from "./lib/login.mjs"
import { a11yPaths, layoutPaths } from "./lib/paths.mjs"
import { startServer } from "./lib/server.mjs"

process.env.NEXT_PUBLIC_REVIEW = "1" // 띄울 서버가 물려받는다

const failures = []
const statePaths = a11yPaths().filter((p) => /[?&]state=/.test(p))
const withoutState = (p) => {
  const u = new URL(p, "http://localhost")
  u.searchParams.delete("state")
  return u.pathname + u.search
}
const plainPaths = [
  ...new Set([...layoutPaths(), ...statePaths.map(withoutState)]),
]

const server = await startServer("REVIEW_OFF_PORT")
try {
  const reset = await fetch(`${server.base}/api/review/reset`, {
    method: "POST",
  })
  if (reset.status !== 404)
    failures.push(
      `POST /api/review/reset → ${reset.status}(기대 404) — 일반 빌드에서 목 리셋이 열려 있다`
    )
  const login = await fetch(`${server.base}/api/review/login`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ userId: gateUser() }),
  })
  if (login.status !== 404)
    failures.push(
      `POST /api/review/login → ${login.status}(기대 404) — 일반 빌드에서 시험 로그인이 열려 있다`
    )
  const pageSize = await fetch(`${server.base}/api/review/page-size`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ cap: 1 }),
  })
  if (pageSize.status !== 404)
    failures.push(
      `POST /api/review/page-size → ${pageSize.status}(기대 404) — 일반 빌드에서 쪽 크기 상한이 열려 있다`
    )
  // 견본 화면의 시험 장치 — 고장 흉내 · 효과 수는 없는 주소, 쿠키 없이는 기본 사용자 없음(손님), 상태 머리글은 무시
  const fault = await fetch(`${server.base}/api/review/fault`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ kind: "server", path: "/api/", times: 1 }),
  })
  if (fault.status !== 404)
    failures.push(
      `POST /api/review/fault → ${fault.status}(기대 404) — 일반 빌드에서 고장 흉내가 열려 있다`
    )
  const fx = await fetch(`${server.base}/api/review/effects`)
  if (fx.status !== 404)
    failures.push(
      `GET /api/review/effects → ${fx.status}(기대 404) — 일반 빌드에서 효과 수가 열려 있다`
    )
  const anon = await fetch(`${server.base}/api/me?area=admin`)
  if (anon.status !== 401)
    failures.push(
      `GET /api/me(쿠키 없음) → ${anon.status}(기대 401) — 일반 빌드에서 기본 사용자가 들어가 있다`
    )
  for (const s of ["error", "forbidden", "many"]) {
    const [plain, forced] = await Promise.all(
      [{}, { "x-kui-state": s }].map((h) =>
        fetch(`${server.base}/api/products`, { headers: h }).then(async (r) => [
          r.status,
          await r.text(),
        ])
      )
    )
    if (plain[0] !== forced[0] || plain[1] !== forced[1])
      failures.push(
        `GET /api/products + x-kui-state: ${s} → 응답이 달라진다(${plain[0]} → ${forced[0]}) — 일반 빌드는 상태 머리글을 무시해야 한다`
      )
  }
  const user = gateUser()
  if (user) {
    const me = await fetch(`${server.base}/api/me`, {
      headers: { cookie: `session=${user}` },
    })
    if (me.status !== 401)
      failures.push(
        `GET /api/me(Cookie: session=${user} — 손으로 만든 쿠키) → ${me.status}(기대 401) — 일반 빌드에서 쿠키 값만으로 로그인된다`
      )
  }
  if (!statePaths.length)
    failures.push(
      "잴 상태 경로가 없다 — scripts/paths/*.json의 a11y에 ?state= 경로를 넣는다"
    )

  const browser = await chromium.launch()
  const page = await browser.newPage({
    viewport: { width: 1280, height: 900 },
    locale: "ko-KR",
  })
  // 문서 전체의 글 + 열린 창 수 — 확인 창 · 서랍은 main 밖(포털)에 그려지므로 main만 보면 놓친다.
  // 처음 상태로 여는 창은 하이드레이션 뒤에 열리니 조금 기다린다
  const look = async (p) => {
    await page.goto(server.base + p, { waitUntil: "load" })
    await page.waitForTimeout(800)
    return page.evaluate(() => ({
      text: document.body.innerText.replace(/\s+/g, " "),
      dialogs: document.querySelectorAll("[role=dialog],[role=alertdialog]")
        .length,
      bar: document.querySelectorAll("[data-slot=review-bar]").length,
    }))
  }
  const base = new Map()
  for (const p of plainPaths) {
    const r = await look(p)
    base.set(p, r)
    if (r.bar) failures.push(`${p}: 검토 막대가 보인다`)
  }
  for (const p of statePaths) {
    const r = await look(p)
    const b = base.get(withoutState(p))
    if (r.bar) failures.push(`${p}: 검토 막대가 보인다`)
    if (r.text !== b.text || r.dialogs !== b.dialogs)
      failures.push(
        `${p}: ?state=가 화면을 바꾼다${r.dialogs !== b.dialogs ? `(열린 창 ${b.dialogs} → ${r.dialogs})` : ""} — 일반 빌드에서는 무시해야 한다(reviewState()로 읽는가)`
      )
  }
  await browser.close()
} catch (e) {
  failures.push(`실행 오류: ${e.message.split("\n")[0]}`)
} finally {
  server.stop()
}

if (failures.length) {
  console.error(
    `일반 빌드 스위치 검사 실패 ${failures.length}건 (검토 빌드 뒤에 돌렸는가 — pnpm build 뒤에 돈다)\n- ${failures.join("\n- ")}`
  )
  process.exit(1)
}
console.log(
  `일반 빌드 스위치 검사 통과 — 목 리셋 404 · 시험 로그인 404 · 쪽 크기 상한 404 · 고장 흉내 · 효과 수 404 · 쿠키 없는 기본 사용자 없음 · 상태 머리글 무시 · 손으로 만든 쿠키 401 · 검토 막대 없음(${plainPaths.length}개 경로) · 상태 스위치 무시(${statePaths.length}개 상태 경로)`
)
