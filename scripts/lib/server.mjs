// 게이트 · 캡처가 띄우는 운영 서버(next start) — 모든 검사 스크립트가 이 파일 하나로 띄우고 끈다
//   개발 서버(next dev)를 검사해야 하는 테스트는 { dev: true }로 같은 길을 쓴다(tests/parts/toast.mjs 「개발 — Toaster가 둘이면 콘솔 오류」 — 개발 때만 나오는 컴포넌트 경고). 개발 서버는 `.next/dev`에 따로 써서 빌드 결과를 건드리지 않는다
// - 포트: 기본은 OS가 고른 빈 포트. 환경 변수로 정하면 그 포트에 IPv4 · IPv6 어느 쪽이든 이미 답하는 서버가 있는지 먼저 본다
//   (예전 결함: 127.0.0.1만 보고 `::`로 듣는 서버를 놓쳐 남의 서버를 쟀다 — backlog 1)
// - 확인: 띄운 서버가 응답하고, 우리가 띄운 프로세스가 살아 있어야 한다(포트를 못 잡고 죽었으면 멈춘다)
// - 종료: 프로세스 그룹을 끈다. 이미 죽었으면(ESRCH) 조용히 넘어간다. 검사 스크립트가 도중에 죽어도(던진 오류 · 처리되지 않은 거부 ·
//   process.exit · SIGINT · SIGTERM · SIGHUP) 끈다 — 서버는 detached(제 프로세스 그룹)라 저절로 같이 죽지 않는다(backlog 52).
//   SIGKILL은 받을 수 없다 — 그때는 남는다(이 약속을 재던 check:server는 D1 ②로 뺐다)
// - 사본 ↔ 패키지: KUI_SOURCE=pack이면 패키지 앱(`pnpm pkg:app`)에서 띄운다 — 모든 검사가 같은 스위치 하나로 패키지를 검사한다(scripts/lib/source.mjs)
import { spawn } from "node:child_process"
import { existsSync, readFileSync } from "node:fs"
import net from "node:net"
import os from "node:os"
import path from "node:path"

import { cmdArgs, killTree } from "../../bin/platform.mjs"
import { SOURCE, appDir } from "./source.mjs"

function freePort() {
  return new Promise((resolve, reject) => {
    const srv = net.createServer()
    srv.once("error", reject)
    srv.listen(0, () => {
      const { port } = srv.address()
      srv.close(() => resolve(port))
    })
  })
}

function answers(host, port) {
  return new Promise((resolve) => {
    const socket = net.connect({ host, port })
    socket.setTimeout(500)
    socket.once("connect", () => {
      socket.destroy()
      resolve(true)
    })
    socket.once("timeout", () => {
      socket.destroy()
      resolve(false)
    })
    socket.once("error", () => resolve(false))
  })
}

/** env 이름(예: "LAYOUT_PORT")에 값이 있으면 그 포트, 없으면 OS가 고른 빈 포트로 next start(dev면 next dev)를 띄운다.
 *  cwd를 주면 그 앱을 띄운다(check:examples-app ⑥ 크기 측정 — 독립 실행 앱) · 없으면 사본 · 패키지 스위치의 앱 */
export async function startServer(envName, { dev = false, cwd } = {}) {
  const fixed = process.env[envName] ? Number(process.env[envName]) : null
  if (fixed) {
    const busy =
      (await answers("127.0.0.1", fixed)) || (await answers("::1", fixed))
    if (busy) {
      console.error(
        `포트 ${fixed}에 이미 다른 서버가 답한다 — 그 서버를 재게 되므로 멈춘다. ${envName}를 비우면 빈 포트를 고른다`
      )
      process.exit(2)
    }
  }
  // 검사는 검토 빌드(pnpm build:review — /parts 캔버스 · 상태 스위치)를 잰다. 일반 빌드(pnpm build)는 문서 사이트라 /parts/<slug>를
  //   /components/<slug>로 308 — 띄우면 줄마다 「칸 없음」 · 60초 멈춤이 쌓인다(2026-12-20 check:tokens 228줄 · 판정 표 사본 30/30). 띄우기 전에 이유 하나로 멈춘다
  if (!dev && !cwd) {
    const manifest = path.join(
      appDir(),
      process.env.KUI_DIST_DIR || ".next",
      "routes-manifest.json"
    )
    if (existsSync(manifest)) {
      const { redirects = [] } = JSON.parse(readFileSync(manifest, "utf8"))
      if (redirects.some((r) => /^\/parts(\/|$)/.test(r.source))) {
        console.error(
          `${manifest}가 일반 빌드(문서 사이트 — /parts 리다이렉트)다. 검사는 검토 빌드에서 돈다 — ${SOURCE === "pack" ? "pnpm pkg:app" : "pnpm build:review"} 뒤에 다시`
        )
        process.exit(2)
      }
    }
  }
  const port = fixed ?? (await freePort())
  const child = spawn(
    ...cmdArgs(
      "pnpm",
      ["exec", "next", dev ? "dev" : "start", "-p", String(port)],
      {
        cwd: cwd ?? appDir(),
        stdio: "ignore",
        detached: true,
      }
    )
  )
  const onExit = () => {
    try {
      stopServer(child)
    } catch {
      // 끝나는 중 — 더 할 수 있는 일이 없다
    }
  }
  // 신호로 끝날 때는 exit 이벤트가 오지 않는다 — 신호를 받으면 그 신호의 관례 코드(128 + 번호)로 끝내 onExit를 부른다
  const onSignal = (sig) => process.exit(128 + os.constants.signals[sig])
  const signals = ["SIGINT", "SIGTERM", "SIGHUP"]
  process.once("exit", onExit)
  for (const sig of signals) process.once(sig, onSignal)
  const stop = () => {
    process.off("exit", onExit)
    for (const sig of signals) process.off(sig, onSignal)
    stopServer(child)
  }
  const base = `http://127.0.0.1:${port}`
  const hint = dev
    ? "같은 폴더에 next dev가 이미 떠 있는가(개발 서버는 폴더마다 하나 — 끄고 다시)"
    : SOURCE === "pack"
      ? "pnpm pkg:app을 했는가"
      : "pnpm build:review를 했는가"
  for (let i = 0; i < 120; i++) {
    if (child.exitCode !== null || child.signalCode !== null)
      throw new Error(`띄운 서버가 끝나 버렸다(포트 ${port}) — ${hint}`)
    try {
      if ((await fetch(base)).status < 500) {
        if (child.exitCode !== null)
          throw new Error(`포트 ${port}의 응답이 우리가 띄운 서버가 아니다`)
        return { base, port, pid: child.pid, stop }
      }
    } catch (e) {
      if (String(e.message).startsWith("포트")) throw e
    }
    await new Promise((r) => setTimeout(r, 500))
  }
  stop()
  throw new Error(`서버가 ${base}에서 뜨지 않았다 (${hint})`)
}

export function stopServer(child) {
  killTree(child.pid)
}
