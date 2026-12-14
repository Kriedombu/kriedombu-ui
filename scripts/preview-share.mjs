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

  // 4. 공개 주소로 확인 — 쇼케이스(/) · 컴포넌트 페이지 · 가이드 · 예제 페이지가 200 · / 는 쇼케이스(예제 미리보기 iframe)이고 판정 표시가 없다 ·
  //    예제 페이지는 같은 출처 iframe을 허용한다(frame-ancestors 'self' — 결정 203) · 미리보기 iframe은 링크 밖 · 가이드는 쇼케이스 셸(결정 204) ·
  //    미리보기 iframe은 서버 HTML에 없음(보일 때 만듦 — 결정 205) · /parts 목록과 조건 주소(결정 206)
  const bad = []
  const COMBO = `/parts?layer=molecules&group=${encodeURIComponent("선택")}&q=check`
  for (const p of [
    "/",
    "/parts/button",
    "/guide",
    "/examples/list-page",
    "/parts",
    "/parts?layer=atoms",
    "/parts?q=button",
    COMBO,
  ]) {
    const res = await fetch(publicUrl + p, {
      headers: { "ngrok-skip-browser-warning": "1" },
    }).catch((e) => ({
      status: 0,
      text: async () => String(e),
      headers: new Headers(),
    }))
    const html = await res.text()
    if (res.status !== 200) bad.push(`${p} ${res.status}`)
    if (p === "/" && /판정 안 됨|data-judgement/.test(html))
      bad.push("/ 에 판정 표시가 보임 — 검토 모드로 빌드됨")
    if (
      p === "/" &&
      !(
        html.includes('data-testid="example-thumb"') &&
        html.includes('href="/examples/list-page"')
      )
    )
      bad.push("/ 가 쇼케이스가 아님(예제 카드 · 미리보기 자리 없음)")
    // 결정 205 — 미리보기 iframe은 화면에 보일 때 만든다(서버 HTML에는 없음)
    if (p === "/" && /<iframe/.test(html))
      bad.push("/ 서버 HTML에 iframe이 있음 — 보이기 전에 불러옴")
    // 결정 204 — 미리보기 iframe은 링크 밖(a 안에 대화형 콘텐츠 없음) · 가이드도 쇼케이스 셸(메뉴의 /#gallery)
    if (p === "/" && /<a\b[^>]*>(?:(?!<\/a>)[\s\S])*?<iframe/.test(html))
      bad.push("/ 의 미리보기 iframe이 링크(a) 안에 있음")
    if (p === "/guide" && !html.includes('href="/#examples"'))
      bad.push("/guide 에 쇼케이스 헤더가 없음")
    // 결정 207 — 컴포넌트 상세도 쇼케이스 셸 · 위치(Breadcrumb — 그룹 단계는 목록 필터 주소) · 보기 막대
    if (p === "/parts/button") {
      if (!html.includes('href="/#examples"'))
        bad.push("/parts/button 에 쇼케이스 헤더가 없음")
      if (!html.includes('href="/parts?group='))
        bad.push("/parts/button 에 위치 표시(Breadcrumb)가 없음")
      if (!html.includes("보기 설정"))
        bad.push("/parts/button 에 보기 막대가 없음")
    }
    // 결정 206 — /parts 는 쇼케이스 셸 안 목록(주소 조건으로 거른 결과 수) · rewrite 경로가 아님
    //   (rewrite면 x-nextjs-rewritten-query가 비어 soft navigation이 조건을 바꿔도 목록이 그대로였다)
    if (p.startsWith("/parts") && !p.startsWith("/parts/")) {
      if (res.headers.get("x-nextjs-rewritten-path"))
        bad.push(
          `${p} 가 rewrite 경로(${res.headers.get("x-nextjs-rewritten-path")}) — 주소 조건이 화면 이동에 반영되지 않음`
        )
      if (!html.includes('href="/#examples"'))
        bad.push(`${p} 에 쇼케이스 헤더가 없음`)
      if (!/전체 \d+개/.test(html)) bad.push(`${p} 가 컴포넌트 목록이 아님`)
    }
    if (
      p.startsWith("/examples/") &&
      !/frame-ancestors 'self'/.test(
        res.headers.get("content-security-policy") ?? ""
      )
    )
      bad.push(`${p} 가 같은 출처 iframe을 막음`)
  }
  if (bad.length) await fail(`공개 주소 확인 실패 — ${bad.join(" · ")}`)
  fs.writeFileSync(urlFile, publicUrl + "\n")
  note(
    `공개 주소 ${publicUrl}/ (쇼케이스 · 컴포넌트 페이지 · 가이드 · 예제 페이지 200)`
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
