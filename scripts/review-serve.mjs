// 검토 서버 — review.command(더블클릭)가 검토 빌드 뒤에 부른다. 견본 앱을 정한 포트에 띄우고 부품 목차와 검토 패키지 HTML을 브라우저로 연다
//   서버는 scripts/lib/server.mjs(게이트 · 캡처와 같은 길)가 띄우고 끈다 — 창을 닫으면(SIGHUP) · Ctrl+C(SIGINT)면 서버 묶음을 끄고 끝난다
//   포트: REVIEW_PORT(기본 3210 — 검토-패키지.md의 주소가 이 포트). 이미 다른 서버가 답하면 그 서버를 열지 않고 멈춘다
//   REVIEW_SMOKE=1이면 브라우저를 열지 않고 주소 셋(목차 · 부품 페이지 · 견본 화면의 ?state=)이 200이고 검토 모드가 켜졌는지만 보고 서버를 끈다
import { spawn } from "node:child_process"
import path from "node:path"

import { startServer } from "./lib/server.mjs"

process.env.REVIEW_PORT ??= "3210"
const SMOKE = process.env.REVIEW_SMOKE === "1"
const { base, stop } = await startServer("REVIEW_PORT")
const shown = base.replace("127.0.0.1", "localhost")
const html = path.resolve(import.meta.dirname, "../docs/검토-패키지.html")

if (SMOKE) {
  const fails = []
  const bodies = {}
  for (const p of [
    "/",
    "/parts/button",
    "/screens/admin/orders",
    "/screens/admin/orders?state=empty",
  ]) {
    const res = await fetch(base + p)
    bodies[p] = await res.text()
    if (res.status !== 200) fails.push(`${p} — ${res.status}`)
  }
  // 검토 모드면 ?state=가 서버 HTML을 바꾼다(일반 빌드는 같음 — check:review-off의 2와 반대)
  if (
    bodies["/screens/admin/orders"] ===
    bodies["/screens/admin/orders?state=empty"]
  )
    fails.push("?state=empty가 화면을 바꾸지 않음 — 검토 빌드가 아님")
  stop()
  if (fails.length) {
    console.error(`검토 서버 연기 시험 실패\n- ${fails.join("\n- ")}`)
    process.exit(1)
  }
  console.log(`검토 서버 연기 시험 통과 — ${shown} 목차 · 부품 · 상태 강제 200`)
  process.exit(0)
}

console.log(`견본 앱: ${shown}/ (부품 목차)`)
console.log(`검토 패키지: ${html}`)
console.log("이 창을 닫거나 Ctrl+C를 누르면 서버가 멈춥니다.")
for (const target of [`${shown}/`, html])
  spawn("open", [target], { stdio: "ignore" }).on("error", () =>
    console.log(`브라우저를 열지 못함 — 직접 여십시오: ${target}`)
  )
// 서버가 도는 동안 기다린다(신호를 받으면 server.mjs가 서버를 끄고 끝낸다)
setInterval(() => {}, 1 << 30)
