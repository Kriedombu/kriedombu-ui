#!/usr/bin/env node
// 공개 미리보기 — 데모 앱(컴포넌트 목록 · 컴포넌트 페이지 · 가이드 · 예제 페이지)을 일반 빌드로 띄우고 ngrok으로 바깥에 연다(결정 202).
//   pnpm preview:share start   — 빌드 → 서버 · ngrok을 제 프로세스 그룹으로 띄움 → 공개 주소 확인 → 주소를 찍고 끝남(서버는 남음)
//   pnpm preview:share stop    — 끈다
//   pnpm preview:share status  — 떠 있는지 · 공개 주소
//   pnpm preview:share check   — start 뒤 확인만 하고 끔(종료 코드 0/1)
// 일반 빌드(NEXT_PUBLIC_REVIEW=0)라 검토 모드가 꺼진다 — 목록 페이지의 판정 표시 · ?state= 상태 강제가 보이지 않는다.
// 빌드 폴더는 .next-preview(KUI_DIST_DIR) — 게이트 · 검사 · 검토 서버의 빌드와 나눈다. 띄우는 법은 scripts/review-server.mjs와 같다(detached · pid 파일).
// 고정 주소: PREVIEW_URL=https://<ngrok 고정 도메인> — 없으면 ngrok이 실행마다 다른 주소를 준다.
// 기록: .next-preview/(build.log · server.log · ngrok.log · pids.json · url.txt · 결과.txt) · start가 끝나면 Discord 알림(~/.claude/hooks/notify-done.sh)
import { execFileSync, spawn } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"

import { cmdArgs, killTree } from "../bin/platform.mjs"

const root = path.resolve(import.meta.dirname, "..")
const DIST = ".next-preview"
const PORT = Number(process.env.PREVIEW_PORT ?? 3220)
const FIXED_URL = process.env.PREVIEW_URL ?? ""
const logDir = path.join(root, `${DIST}-log`)
const pidFile = path.join(logDir, "pids.json")
const urlFile = path.join(logDir, "url.txt")
const resultFile = path.join(logDir, "결과.txt")
const cmd = process.argv[2]
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const alive = (pid) => {
  try {
    process.kill(pid, 0)
    return true
  } catch {
    return false
  }
}
const pids = () =>
  fs.existsSync(pidFile) ? JSON.parse(fs.readFileSync(pidFile, "utf8")) : {}

const lines = []
const note = (s) => {
  console.log(s)
  lines.push(s)
  fs.writeFileSync(resultFile, lines.join("\n") + "\n")
}
function notify() {
  const hook = path.join(os.homedir(), ".claude/hooks/notify-done.sh")
  if (!fs.existsSync(hook)) return
  try {
    execFileSync(hook, ["preview:share", resultFile], { stdio: "ignore" })
  } catch {
    /* 알림 실패는 결과를 바꾸지 않는다 */
  }
}

async function stop(quiet = false) {
  const p = pids()
  for (const pid of [p.ngrok, p.server]) if (pid && alive(pid)) killTree(pid)
  for (let i = 0; i < 40 && [p.ngrok, p.server].some((x) => x && alive(x)); i++)
    await sleep(250)
  fs.rmSync(pidFile, { force: true })
  fs.rmSync(urlFile, { force: true })
  if (!quiet) console.log("공개 미리보기 끔")
}

async function fail(why) {
  note(`실패 — ${why} (EXIT=1)`)
  await stop(true)
  notify()
  process.exit(1)
}

async function start() {
  fs.mkdirSync(logDir, { recursive: true })
  await stop(true)
  const head = execFileSync("git", ["rev-parse", "--short", "HEAD"], {
    cwd: root,
    encoding: "utf8",
  }).trim()
  note(`공개 미리보기 — 커밋 ${head} · 기록 ${logDir}`)

  // 1. 일반 빌드
  const env = { ...process.env, KUI_DIST_DIR: DIST, NEXT_PUBLIC_REVIEW: "0" }
  const bl = fs.openSync(path.join(logDir, "build.log"), "w")
  try {
    execFileSync(
      ...cmdArgs("pnpm", ["exec", "next", "build"], {
        cwd: root,
        env,
        stdio: ["ignore", bl, bl],
      })
    )
    note("빌드 EXIT=0")
  } catch (e) {
    await fail(`빌드 EXIT=${e.status ?? 1} — build.log`)
  }

  // 2. 서버(제 프로세스 그룹 — 이 명령이 끝나도 남는다)
  const sl = fs.openSync(path.join(logDir, "server.log"), "w")
  const server = spawn(
    ...cmdArgs("pnpm", ["exec", "next", "start", "-p", String(PORT)], {
      cwd: root,
      env,
      stdio: ["ignore", sl, sl],
      detached: true,
    })
  )
  server.unref()
  fs.writeFileSync(pidFile, JSON.stringify({ server: server.pid }))
  let up = false
  for (let i = 0; i < 120 && alive(server.pid); i++) {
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
  if (!up) await fail(`서버가 포트 ${PORT}에서 뜨지 않음 — server.log`)
  note(`서버 http://localhost:${PORT}/`)

  // 3. ngrok(제 프로세스 그룹)
  const ngrokLog = path.join(logDir, "ngrok.log")
  const nl = fs.openSync(ngrokLog, "w")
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
    { stdio: ["ignore", nl, nl], detached: true }
  )
  ngrok.unref()
  fs.writeFileSync(
    pidFile,
    JSON.stringify({ server: server.pid, ngrok: ngrok.pid })
  )
  let publicUrl = ""
  for (let i = 0; i < 60 && !publicUrl && alive(ngrok.pid); i++) {
    await sleep(500)
    publicUrl =
      fs.readFileSync(ngrokLog, "utf8").match(/url=(https:\/\/\S+)/)?.[1] ?? ""
  }
  if (!publicUrl) await fail("ngrok 공개 주소를 받지 못함 — ngrok.log")

  // 4. 공개 주소로 확인 — 문서 사이트(결정 217 · 218): 홈 · 컴포넌트 목록 · 상세 · 템플릿 · 시작하기 · 예제 페이지가 200이고
  //    판정 표시가 없다 · 옛 주소(/parts · /guide)는 새 주소로 308(조건 쿼리 유지) · 예제 페이지는 같은 출처 iframe을 허용한다(frame-ancestors 'self' — 결정 203)
  const bad = []
  const get = (p, redirect = "follow") =>
    fetch(publicUrl + p, {
      redirect,
      headers: { "ngrok-skip-browser-warning": "1" },
    }).catch((e) => ({
      status: 0,
      text: async () => String(e),
      headers: new Headers(),
    }))
  const h1 = (html) => (/<h1\b[^>]*>([^<]*)/.exec(html)?.[1] ?? "").trim()
  const PAGES = {
    "/": "웹과 어드민이 함께 쓰는 React 디자인 시스템",
    "/components": "컴포넌트",
    "/components/button": "Button",
    "/templates": "템플릿",
    "/get-started": "소개",
    "/examples/list-page": "상품",
  }
  for (const [p, title] of Object.entries(PAGES)) {
    const res = await get(p)
    const html = await res.text()
    if (res.status !== 200) bad.push(`${p} ${res.status}`)
    if (/판정 안 됨|data-judgement/.test(html))
      bad.push(`${p} 에 판정 표시가 보임 — 검토 모드로 빌드됨`)
    if (h1(html) !== title)
      bad.push(`${p} 제목이 「${h1(html)}」 — 「${title}」이어야 함`)
    if (p === "/" && !html.includes('href="/examples/list-page"'))
      bad.push("/ 에 활용 사례 링크가 없음")
    if (p === "/components") {
      const n = new Set(html.match(/href="\/components\/[a-z0-9-]+"/g) ?? [])
        .size
      if (n < 100) bad.push(`/components 카드 링크가 ${n}개뿐`)
    }
    if (
      p === "/components/button" &&
      !html.includes('href="/components#group-')
    )
      bad.push("/components/button 에 위치 표시(Breadcrumb)가 없음")
    if (
      p.startsWith("/examples/") &&
      !/frame-ancestors 'self'/.test(
        res.headers.get("content-security-policy") ?? ""
      )
    )
      bad.push(`${p} 가 같은 출처 iframe을 막음`)
  }
  const MOVED = {
    "/parts": "/components",
    "/parts/button": "/components/button",
    "/guide": "/get-started",
    "/parts?layer=atoms": "/components?layer=atoms",
  }
  for (const [from, to] of Object.entries(MOVED)) {
    const res = await get(from, "manual")
    const loc = res.headers.get("location") ?? ""
    const at = loc ? new URL(loc, publicUrl) : null
    if (res.status !== 308 || (at && at.pathname + at.search) !== to)
      bad.push(`${from} → ${res.status} ${loc} — 308 ${to}이어야 함`)
  }
  if (bad.length) await fail(`공개 주소 확인 실패 — ${bad.join(" · ")}`)
  fs.writeFileSync(urlFile, publicUrl + "\n")
  note(
    `공개 주소 ${publicUrl}/ (홈 · 컴포넌트 목록 · 상세 · 템플릿 · 시작하기 · 예제 페이지 200 · 옛 주소 308)`
  )
  note("띄워 둠 — 끄려면 pnpm preview:share stop (EXIT=0)")
  notify()
}

async function status() {
  const p = pids()
  const on = p.server && alive(p.server) && p.ngrok && alive(p.ngrok)
  const url = fs.existsSync(urlFile)
    ? fs.readFileSync(urlFile, "utf8").trim()
    : ""
  console.log(on ? `떠 있음 — ${url}/` : "꺼짐")
}

if (cmd === "start") await start()
else if (cmd === "stop") await stop()
else if (cmd === "status") await status()
else if (cmd === "check") {
  await start()
  await stop()
} else {
  console.error("사용법: pnpm preview:share start|stop|status|check")
  process.exit(2)
}
