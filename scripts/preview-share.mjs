#!/usr/bin/env node
// 공개 미리보기 — 데모 앱(컴포넌트 목록 · 컴포넌트 페이지 · 가이드 · 예제 페이지)을 일반 빌드로 띄우고 ngrok으로 바깥에 연다(결정 202).
//   pnpm preview:share          — 빌드 → 서버 → ngrok → 공개 주소 확인 → Ctrl+C까지 띄워 둠
//   pnpm preview:share --check  — 공개 주소가 열리는지만 확인하고 끔(종료 코드 0/1)
// 일반 빌드(NEXT_PUBLIC_REVIEW=0)라 검토 모드가 꺼진다 — 목록 페이지의 판정 표시 · ?state= 상태 강제가 보이지 않는다.
// 빌드 폴더는 .next-preview(KUI_DIST_DIR) — 게이트 · 검사 · 검토 서버의 빌드와 나눈다.
// 고정 주소: PREVIEW_URL=https://<ngrok 고정 도메인> — 없으면 ngrok이 실행마다 다른 주소를 준다.
// 기록: ~/Library/Caches/kriedombu-ui/preview-share/<시각>/(build.log · server.log · ngrok.log · 결과.txt) · 끝나면 Discord 알림(~/.claude/hooks/notify-done.sh)
import { execFileSync, spawn } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"

import { cmdArgs } from "../bin/platform.mjs"
import { userCache } from "./lib/cache-dir.mjs"

const root = path.resolve(import.meta.dirname, "..")
const DIST = ".next-preview"
const PORT = Number(process.env.PREVIEW_PORT ?? 3220)
const FIXED_URL = process.env.PREVIEW_URL ?? ""
const CHECK = process.argv.includes("--check")
const stamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19)
const dir = userCache("preview-share", stamp)
fs.mkdirSync(dir, { recursive: true })
const resultFile = path.join(dir, "결과.txt")
const lines = []
const note = (s) => {
  console.log(s)
  lines.push(s)
  fs.writeFileSync(resultFile, lines.join("\n") + "\n")
}
const children = []
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

function notify() {
  const hook = path.join(os.homedir(), ".claude/hooks/notify-done.sh")
  if (!fs.existsSync(hook)) return
  try {
    execFileSync(hook, ["preview:share", resultFile], { stdio: "ignore" })
  } catch {
    /* 알림 실패는 결과를 바꾸지 않는다 */
  }
}
function cleanup() {
  for (const c of children) if (c.exitCode === null) c.kill("SIGTERM")
}
async function finish(code, why) {
  note(`${code === 0 ? "끝" : "실패"} — ${why} (EXIT=${code})`)
  cleanup()
  notify()
  await sleep(300)
  process.exit(code)
}
process.on("SIGINT", () => finish(0, "Ctrl+C로 끔"))
process.on("SIGTERM", () => finish(0, "종료 신호로 끔"))

const head = execFileSync("git", ["rev-parse", "--short", "HEAD"], {
  cwd: root,
  encoding: "utf8",
}).trim()
const dirty = execFileSync("git", ["status", "--porcelain"], {
  cwd: root,
  encoding: "utf8",
}).trim()
note(
  `공개 미리보기 — 커밋 ${head}${dirty ? " + 커밋 안 한 변경" : ""} · 기록 ${dir}`
)

// 1. 일반 빌드
const env = { ...process.env, KUI_DIST_DIR: DIST, NEXT_PUBLIC_REVIEW: "0" }
const buildLog = fs.openSync(path.join(dir, "build.log"), "w")
try {
  execFileSync(
    ...cmdArgs("pnpm", ["exec", "next", "build"], {
      cwd: root,
      env,
      stdio: ["ignore", buildLog, buildLog],
    })
  )
  note("빌드 EXIT=0")
} catch (e) {
  note(`빌드 EXIT=${e.status ?? 1} — ${path.join(dir, "build.log")}`)
  await finish(1, "빌드 실패")
}

// 2. 서버
const serverLog = fs.openSync(path.join(dir, "server.log"), "w")
const server = spawn(
  ...cmdArgs("pnpm", ["exec", "next", "start", "-p", String(PORT)], {
    cwd: root,
    env,
    stdio: ["ignore", serverLog, serverLog],
  })
)
children.push(server)
let up = false
for (let i = 0; i < 120 && server.exitCode === null; i++) {
  try {
    if ((await fetch(`http://127.0.0.1:${PORT}/`)).status === 200) {
      up = true
      break
    }
  } catch {
    /* 아직 안 뜸 */
  }
  await sleep(500)
}
if (!up) await finish(1, `서버가 포트 ${PORT}에서 뜨지 않음 — server.log`)
note(`서버 http://localhost:${PORT}/`)

// 3. ngrok
const ngrokLog = fs.createWriteStream(path.join(dir, "ngrok.log"))
const ngrok = spawn(
  "ngrok",
  [
    "http",
    String(PORT),
    "--log",
    "stdout",
    "--log-format",
    "logfmt",
    ...(FIXED_URL ? ["--url", FIXED_URL] : []),
  ],
  { stdio: ["ignore", "pipe", "pipe"] }
)
children.push(ngrok)
let publicUrl = ""
const onData = (b) => {
  const s = b.toString()
  ngrokLog.write(s)
  publicUrl ||= s.match(/url=(https:\/\/\S+)/)?.[1] ?? ""
}
ngrok.stdout.on("data", onData)
ngrok.stderr.on("data", onData)
ngrok.on("error", (e) => finish(1, `ngrok을 실행하지 못함 — ${e.message}`))
for (let i = 0; i < 60 && !publicUrl && ngrok.exitCode === null; i++)
  await sleep(500)
if (!publicUrl) await finish(1, "ngrok 공개 주소를 받지 못함 — ngrok.log")

// 4. 공개 주소로 확인 — 목록 · 컴포넌트 페이지 · 가이드가 200이고, 목록에 판정 표시가 없다
const get = (p) =>
  fetch(publicUrl + p, { headers: { "ngrok-skip-browser-warning": "1" } })
const bad = []
for (const p of ["/", "/parts/button", "/guide"]) {
  const res = await get(p).catch((e) => ({
    status: 0,
    text: async () => String(e),
  }))
  const html = await res.text()
  if (res.status !== 200) bad.push(`${p} ${res.status}`)
  if (p === "/" && /판정 안 됨|data-judgement/.test(html))
    bad.push("/ 에 판정 표시가 보임 — 검토 모드로 빌드됨")
}
if (bad.length) await finish(1, `공개 주소 확인 실패 — ${bad.join(" · ")}`)
note(`공개 주소 ${publicUrl}/ (목록 · 컴포넌트 페이지 · 가이드 200)`)

if (CHECK) await finish(0, "--check — 확인만 하고 끔")
notify()
note("띄워 둠 — 끄려면 이 창에서 Ctrl+C")
ngrok.on("exit", (c) => finish(1, `ngrok이 끝남(코드 ${c})`))
server.on("exit", (c) => finish(1, `서버가 끝남(코드 ${c})`))
