#!/usr/bin/env node
// 검토 서버 — 사용자가 컴포넌트 페이지를 보는 서버를 세션이 켜고 끈다(2026-12-02 사용자 「review.command 지워버리고 그냥 필요할때 네가 서버 끄고 켜고 해」 · 결정 117)
//   pnpm review:start  — 검토 빌드(NEXT_PUBLIC_REVIEW=1)를 .next-review에 만들고 http://localhost:3210 에 띄운다(떠 있으면 끄고 새로)
//   pnpm review:stop   — 끈다
//   pnpm review:status — 떠 있는지 · 어느 커밋을 빌드했는지
//   REVIEW_PUBLIC=1 pnpm review:start|stop — 공개 빌드(.next-public · 포트 3240)
// 빌드 폴더를 .next와 나눈다(next.config.ts distDir ← KUI_DIST_DIR): 게이트 · 검사의 빌드가 .next를 덮어써도 이 서버는 제 번들만 내보낸다.
//   예전 결함: review.command 서버와 검사 빌드가 .next 하나를 같이 써서, 사용자가 고친 뒤 화면을 옛 것으로 봄(2026-12-02 D9 판정).
// 서버는 제 프로세스 그룹(detached)으로 떠서 이 명령이 끝나도 남는다 — 끄는 길은 review:stop 하나(pid 파일의 그룹만 끈다 · 남의 프로세스는 건드리지 않음).
//   포트에 pid 파일 밖의 서버가 답하면 끄지 않고 멈춘다.
import { execFileSync, spawn } from "node:child_process"
import fs from "node:fs"
import net from "node:net"
import path from "node:path"

import { cmdArgs, killTree } from "../bin/platform.mjs"

const root = path.resolve(import.meta.dirname, "..")
// REVIEW_PUBLIC=1 — 공개 빌드(문서 사이트 · 리다이렉트 켬)를 .next-public에 만들어 3240에 띄운다(공개 미리보기 터널 없이 화면만 볼 때 · 검토 서버와 나란히)
const PUBLIC = process.env.REVIEW_PUBLIC === "1"
const DIST = PUBLIC ? ".next-public" : ".next-review"
const PORT = Number(process.env.REVIEW_PORT ?? (PUBLIC ? 3240 : 3210))
const dir = path.join(root, DIST)
const pidFile = path.join(dir, "server.pid")
const logFile = path.join(dir, "server.log")
const builtFile = path.join(dir, "built-from.txt")
const url = `http://localhost:${PORT}`
const cmd = process.argv[2]

const answers = (host) =>
  new Promise((resolve) => {
    const s = net.connect({ host, port: PORT })
    s.setTimeout(500)
    s.once("connect", () => (s.destroy(), resolve(true)))
    s.once("timeout", () => (s.destroy(), resolve(false)))
    s.once("error", () => resolve(false))
  })
const busy = async () => (await answers("127.0.0.1")) || (await answers("::1"))
const alive = (pid) => {
  try {
    process.kill(pid, 0)
    return true
  } catch {
    return false
  }
}
const ourPid = () => {
  const pid = Number(fs.existsSync(pidFile) && fs.readFileSync(pidFile, "utf8"))
  return pid && alive(pid) ? pid : 0
}

async function stop() {
  const pid = ourPid()
  if (pid) {
    killTree(pid)
    for (let i = 0; i < 40 && (alive(pid) || (await busy())); i++)
      await new Promise((r) => setTimeout(r, 250))
    if (alive(pid)) {
      console.error(`검토 서버(pid ${pid})가 꺼지지 않음`)
      process.exit(1)
    }
    console.log(`검토 서버 끔 — pid ${pid}`)
  } else console.log("검토 서버가 떠 있지 않음")
  fs.rmSync(pidFile, { force: true })
}

async function start() {
  await stop()
  if (await busy()) {
    console.error(
      `포트 ${PORT}에 이 명령이 띄우지 않은 서버가 답한다 — 끄지 않고 멈춘다(lsof -nP -iTCP:${PORT} -sTCP:LISTEN 로 확인)`
    )
    process.exit(2)
  }
  const env = {
    ...process.env,
    KUI_DIST_DIR: DIST,
    NEXT_PUBLIC_REVIEW: PUBLIC ? "0" : "1",
  }
  const head = execFileSync("git", ["rev-parse", "--short", "HEAD"], {
    cwd: root,
    encoding: "utf8",
  }).trim()
  const dirty = execFileSync("git", ["status", "--porcelain"], {
    cwd: root,
    encoding: "utf8",
  }).trim()
  console.log(
    `검토 빌드 — ${DIST} (커밋 ${head}${dirty ? " + 커밋 안 한 변경" : ""})`
  )
  execFileSync(
    ...cmdArgs("pnpm", ["exec", "next", "build"], {
      cwd: root,
      env,
      stdio: "inherit",
    })
  )
  fs.writeFileSync(
    builtFile,
    `${head}${dirty ? " +dirty" : ""} ${new Date().toISOString()}\n`
  )
  const log = fs.openSync(logFile, "w")
  const child = spawn(
    ...cmdArgs("pnpm", ["exec", "next", "start", "-p", String(PORT)], {
      cwd: root,
      env,
      stdio: ["ignore", log, log],
      detached: true,
    })
  )
  child.unref()
  fs.writeFileSync(pidFile, String(child.pid))
  for (let i = 0; i < 120; i++) {
    if (!alive(child.pid)) {
      console.error(`검토 서버가 끝나 버림 — ${logFile}`)
      process.exit(1)
    }
    try {
      const res = await fetch(`http://127.0.0.1:${PORT}/`)
      if (res.status === 200) {
        // 검토 모드인가 — ?state=가 서버 HTML을 바꾼다(일반 빌드는 같음)
        const a = await (
          await fetch(`http://127.0.0.1:${PORT}/screens/admin/orders`)
        ).text()
        const b = await (
          await fetch(
            `http://127.0.0.1:${PORT}/screens/admin/orders?state=empty`
          )
        ).text()
        if (a === b) {
          console.error("?state=empty가 화면을 바꾸지 않음 — 검토 빌드가 아님")
          await stop()
          process.exit(1)
        }
        console.log(`검토 서버 켬 — ${url}/ · pid ${child.pid} · 커밋 ${head}`)
        return
      }
    } catch {
      /* 아직 안 뜸 */
    }
    await new Promise((r) => setTimeout(r, 500))
  }
  console.error(`검토 서버가 ${url}에서 뜨지 않음 — ${logFile}`)
  await stop()
  process.exit(1)
}

async function status() {
  const pid = ourPid()
  const built = fs.existsSync(builtFile)
    ? fs.readFileSync(builtFile, "utf8").trim()
    : "없음"
  if (pid)
    console.log(`검토 서버 떠 있음 — ${url}/ · pid ${pid} · 빌드 ${built}`)
  else
    console.log(
      `검토 서버 꺼짐${(await busy()) ? ` — 포트 ${PORT}엔 다른 서버가 답함` : ""} · 마지막 빌드 ${built}`
    )
}

if (cmd === "start") await start()
else if (cmd === "stop") await stop()
else if (cmd === "status") await status()
else {
  console.error("사용법: node scripts/review-server.mjs start|stop|status")
  process.exit(2)
}
