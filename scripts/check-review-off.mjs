// 일반 빌드 스위치 검사 — 상태 스위치(?state=) · 검토 막대가 일반 빌드(pnpm build)에서 꺼졌는지 (backlog 14 · B6)
//   1. 검토 막대([data-slot=review-bar])가 어느 경로에도 없다 — 목차 첫 화면(/) · 견본 화면 대장의 화면 · 틀 · 부품 쪽(scripts/lib/paths.mjs)
//   2. 견본 화면마다 상태 전부(states.ts STATE_IDS — ?state=)를 붙인 주소의 문서 전체 글 · 열린 창 수가 ?state= 없는 주소와 같다 —
//      스위치를 무시한다(확인 창 · 서랍은 main 밖 포털에 그려지므로 문서 전체를 본다)
//   3. 사용자 쿠키를 읽지 않는다 — 견본 화면마다 검토 막대의 사용자 쿠키(kui-user=admin · member)와 옛 로그인 쿠키(session=admin)를 줘도
//      문서 전체 글이 쿠키 없는 주소와 같다(일반 빌드는 늘 손님 — lib/mock/store.ts · 05 「결정 97 걷기에서 정한 것」)
//   4. 걷은 목 API가 없다 — 옛 /api/* 주소(조회 · 목 리셋 · 시험 로그인 · 고장 흉내 · 효과 수)가 404
//   결정 97로 뺌: 목 리셋 · 시험 로그인 · 고장 흉내 · 효과 수가 「일반 빌드에서만 404」인지 · 목 API의 상태 머리글(x-kui-state) · 쿠키 없는 기본 사용자 —
//   HTTP 목 API · 목 리셋 · 시험 로그인을 견본 앱에서 뺐다(이제 두 빌드 모두 404 — 4가 잰다. 견본 데이터는 정적 값 lib/mock)
//   띄우는 서버에는 일부러 NEXT_PUBLIC_REVIEW=1을 준다 — 일반 빌드는 값이 빌드 때 0으로 박혀 실행 env로 켤 수 없어야 한다
//   (서버 번들은 빌드 때 정의되지 않은 NEXT_PUBLIC_ 값을 실행 때 읽는다 — Next 16.3.4 실측 · app/_review/mode.ts)
// 사용: pnpm build 뒤 `pnpm check:review-off`. 검토 빌드(pnpm build:review) 뒤에 돌리면 실패한다 — 켜져 있으니까
// 화면에 상태를 더하는 쪽은 app/_review/mode.ts의 reviewState()로 읽어야 이 검사를 지난다
import { chromium } from "playwright"

import { a11yPaths, layoutPaths, screens, share } from "./lib/paths.mjs"
import { startServer } from "./lib/server.mjs"

process.env.NEXT_PUBLIC_REVIEW = "1" // 띄울 서버가 물려받는다

const failures = []
// REVIEW_OFF_PART=k/n이면 두 목록을 n몫으로 나눈 k번째만(한 번에 길 때 — 모든 몫이 0이어야 통과)
const statePaths = share(
  a11yPaths().filter((p) => /[?&]state=/.test(p)),
  "REVIEW_OFF_PART"
)
const withoutState = (p) => {
  const u = new URL(p, "http://localhost")
  u.searchParams.delete("state")
  return u.pathname + u.search
}
const plainPaths = share(layoutPaths(), "REVIEW_OFF_PART")
const cookieScreens = share(screens(), "REVIEW_OFF_PART")
const COOKIES = [
  ["kui-user", "admin"],
  ["kui-user", "member"],
  ["session", "admin"],
]
// 걷은 목 API의 옛 주소 — [방법, 주소]
const GONE_API = [
  ["GET", "/api/me"],
  ["GET", "/api/products"],
  ["GET", "/api/admin/orders"],
  ["POST", "/api/review/reset"],
  ["POST", "/api/review/login"],
  ["POST", "/api/review/fault"],
  ["GET", "/api/review/effects"],
]
let cookieRuns = 0

const server = await startServer("REVIEW_OFF_PORT")
try {
  if (!statePaths.length)
    failures.push(
      "잴 상태 경로가 없다 — 견본 화면 대장(registry.ts) · 상태 목록(states.ts STATE_IDS)을 읽었는가"
    )

  for (const [method, p] of GONE_API) {
    const r = await fetch(server.base + p, {
      method,
      headers: { "content-type": "application/json" },
      body: method === "POST" ? "{}" : undefined,
    })
    await r.arrayBuffer()
    if (r.status !== 404)
      failures.push(
        `${method} ${p} → ${r.status}(기대 404) — 걷은 목 API가 남아 있다`
      )
  }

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
    if (!base.has(withoutState(p)))
      base.set(withoutState(p), await look(withoutState(p)))
    const b = base.get(withoutState(p))
    if (r.bar) failures.push(`${p}: 검토 막대가 보인다`)
    if (r.text !== b.text || r.dialogs !== b.dialogs)
      failures.push(
        `${p}: ?state=가 화면을 바꾼다${r.dialogs !== b.dialogs ? `(열린 창 ${b.dialogs} → ${r.dialogs})` : ""} — 일반 빌드에서는 무시해야 한다(reviewState()로 읽는가)`
      )
  }
  // 3. 사용자 쿠키 — 쿠키를 준 맥락에서 연 글 = 쿠키 없는 글
  for (const s of cookieScreens) {
    if (!base.has(s.path)) base.set(s.path, await look(s.path))
    const b = base.get(s.path)
    for (const [name, value] of COOKIES) {
      const ctx = await browser.newContext({
        viewport: { width: 1280, height: 900 },
        locale: "ko-KR",
      })
      await ctx.addCookies([{ name, value, url: server.base }])
      const pg = await ctx.newPage()
      await pg.goto(server.base + s.path, { waitUntil: "load" })
      await pg.waitForTimeout(800)
      const text = await pg.evaluate(() =>
        document.body.innerText.replace(/\s+/g, " ")
      )
      await ctx.close()
      cookieRuns++
      if (text !== b.text)
        failures.push(
          `${s.path}: 쿠키 ${name}=${value}가 화면을 바꾼다 — 일반 빌드는 사용자 쿠키를 읽지 않고 손님이어야 한다`
        )
    }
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
  `일반 빌드 스위치 검사 통과 — 검토 막대 없음(${plainPaths.length}개 경로) · 상태 스위치 무시(${statePaths.length}개 상태 경로) · 사용자 쿠키 무시(${cookieScreens.length}화면 × ${COOKIES.length} = ${cookieRuns}) · 걷은 목 API 404(${GONE_API.length})`
)
