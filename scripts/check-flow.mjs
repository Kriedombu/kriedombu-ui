// 동작 흐름 게이트 — 견본 앱(검토 빌드)에서 부품 동작이 실제 화면 · 부품 쪽에서 되는지 (backlog 29 · B33)
//   0. 검토 빌드인가 — 견본 화면 대장의 화면마다 ?state=empty · error가 처음 상태와 다른 화면을 그린다(상태 스위치가 켜져 있다)
//   1. scripts/flow/*.mjs — 동작 시험 모듈. 모양: `export const name = "…"` · `export async function run({ browser, base })`
//      실패면 Error를 던진다. 문자열을 돌려주면(예: 대상 없음) 끝 줄에 적는다
//   결정 97로 뺌(보일러플레이트의 1 · 2): API 판정 표(목 API가 계약 · 규칙대로 판정하는지 · 같은 Idempotency-Key 다시 보내기) ·
//   견본 화면 흐름(명령 → 확인 → 결과 → 되돌리기 · 모두 막힌 사용자 · 로그인 안 함 · 연결 오류 → 다시 시도 · 응답 해석) — HTTP 목 API ·
//   앱 흐름(로그인 · 주문 · 제출 · 서버 응답) · 시험 로그인 · 목 리셋을 견본 앱에서 뺐다. 화면 틀의 배치 · 상태 · 초점은 check:layout · check:a11y ·
//   화면 시험(tests/screens — check:parts)이 잰다
// 사용: pnpm build:review 뒤 `pnpm check:flow`(서버는 scripts/lib/server.mjs가 빈 포트에 띄우고 끈다) · FLOWS=rail,theme 처럼 모듈 파일 이름으로 좁힌다
import { existsSync, readdirSync } from "node:fs"
import path from "node:path"
import { pathToFileURL } from "node:url"
import { chromium } from "playwright"

import { screens, withState } from "./lib/paths.mjs"
import { startServer } from "./lib/server.mjs"

const MODULES = "scripts/flow"
const failures = []
const fail = (m) => failures.push(m)
const notes = []
let modules = []
let stateChecks = 0

const server = await startServer("FLOW_PORT")
const BASE = server.base
try {
  const browser = await chromium.launch()
  try {
    // ── 0. 검토 빌드인가 ──
    const look = async (page, p) => {
      await page.goto(BASE + p, { waitUntil: "load" })
      await page.waitForTimeout(500)
      return page.evaluate(() => document.body.innerText.replace(/\s+/g, " "))
    }
    const page = await browser.newPage({
      viewport: { width: 1280, height: 900 },
      locale: "ko-KR",
    })
    for (const s of screens()) {
      const plain = await look(page, s.path)
      const changed = []
      for (const st of ["empty", "error"]) {
        stateChecks++
        if ((await look(page, withState(s.path, st))) !== plain)
          changed.push(st)
      }
      if (!changed.length)
        fail(
          `검토 빌드 — ${s.slug}(${s.path})의 ?state=empty · error가 처음 상태와 같은 화면이다(상태 스위치가 꺼졌다 — pnpm build:review인가)`
        )
    }
    await page.close()

    // ── 1. scripts/flow/*.mjs ──
    const only = process.env.FLOWS?.split(",").filter(Boolean)
    modules = existsSync(MODULES)
      ? readdirSync(MODULES)
          .filter((f) => f.endsWith(".mjs"))
          .filter((f) => !only || only.includes(f.replace(/\.mjs$/, "")))
          .sort()
      : []
    if (!modules.length) fail(`${MODULES}에 돌릴 모듈이 없다`)
    for (const file of modules) {
      const mod = await import(pathToFileURL(path.resolve(MODULES, file)).href)
      const name = mod.name ?? file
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
} catch (e) {
  fail(`실행 오류: ${e.message.split("\n")[0]}`)
} finally {
  server.stop()
}

for (const n of notes) console.log(`· ${n}`)
if (failures.length) {
  console.error(
    `동작 흐름 게이트 실패 ${failures.length}건 (검토 빌드 pnpm build:review 뒤에 돈다)\n- ${failures.join("\n- ")}`
  )
  process.exit(1)
}
console.log(
  `동작 흐름 게이트 통과 — 검토 빌드 상태 스위치 ${stateChecks}(화면 · 틀 ${screens().length} × empty · error) · scripts/flow ${modules.length}개`
)
