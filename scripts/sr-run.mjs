// 스크린 리더 기록 실행기(D17) — `pnpm sr:record`. 맥(VoiceOver) · Windows(NVDA) 같은 명령
// 1) 일반 빌드(NEXT_PUBLIC_REVIEW=0 next build — 검토 바가 낭독에 섞이지 않게) · SR_SKIP_BUILD=1이면 건너뜀
// 2) tests/sr 테스트(Playwright Test · Guidepup) — 전달한 인자는 그대로(예: `pnpm sr:record -- --grep button`)
// 3) 결과 요약 — SR_OUT(기본 .sr-out/<스크린 리더>)/summary.json: 페이지 수 · 끝까지 읽음 · 되풀이 · 멈춤(한 걸음 40초) · 상한 · 걸음 · 시간
// 맥 긴 실행: `pnpm sr:record:mac`(caffeinate로 잠들지 않음) · 끝나면(성공 · 실패 모두) ~/.claude/hooks/notify-done.sh로 Discord 알림(이월 장부 C-045 · 있을 때만)
// 스크린 리더 준비(한 번): 맥 — VoiceOver 유틸리티 「AppleScript로 제어 허용」 · 손쉬운 사용 · 전체 디스크 접근(IDE) · `pnpm exec guidepup install voiceover`
//                    Windows — `pnpm exec guidepup install nvda`
import { spawnSync } from "node:child_process"
import net from "node:net"
import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  statSync,
  writeFileSync,
} from "node:fs"
import os from "node:os"
import path from "node:path"

const WIN = process.platform === "win32"
const READER = WIN ? "nvda" : "voiceover"
const OUT = path.resolve(process.env.SR_OUT ?? `.sr-out/${READER}`)
mkdirSync(OUT, { recursive: true })
const PORT = Number(process.env.SR_PORT ?? 3917)
const STARTED = Date.now()

// 먼저 볼 것 둘 — 앞 실행을 끊으면(창 닫기 · 권한 창 취소) 서버와 VoiceOver가 남아 다음 실행이 「포트를 이미 씀」으로 멈춘다(2026-12-09)
const busy = await new Promise((resolve) => {
  const socket = net.connect({ host: "127.0.0.1", port: PORT })
  socket.once("connect", () => (socket.destroy(), resolve(true)))
  socket.once("error", () => resolve(false))
})
if (busy) {
  console.error(
    `포트 ${PORT}에 서버가 이미 떠 있다 — 앞 실행이 남긴 것일 수 있다. 확인: lsof -nP -iTCP:${PORT} -sTCP:LISTEN · 그 PID를 끈 뒤 다시`
  )
  process.exit(2)
}
if (!WIN && spawnSync("pgrep", ["-x", "VoiceOver"]).status === 0) {
  console.error(
    "VoiceOver가 이미 켜져 있다 — 끈 뒤 다시(Command-F5 · 또는 osascript -e 'tell application \"VoiceOver\" to quit')"
  )
  process.exit(2)
}
const run = (cmd, args, env = {}) =>
  spawnSync(cmd, args, {
    stdio: "inherit",
    shell: WIN,
    env: { ...process.env, ...env },
  }).status ?? 1

if (process.env.SR_SKIP_BUILD !== "1") {
  const built = run("pnpm", ["exec", "next", "build"], {
    NEXT_PUBLIC_REVIEW: "0",
  })
  if (built !== 0) {
    console.error(`빌드 실패 — 종료 ${built}`)
    process.exit(built)
  }
}

const tested = run(
  "pnpm",
  [
    "exec",
    "playwright",
    "test",
    "-c",
    "tests/sr/sr.config.mjs",
    ...process.argv.slice(2),
  ],
  { SR_OUT: OUT }
)

const rows = existsSync(OUT)
  ? readdirSync(OUT)
      // 이번 실행에서 쓴 기록만 — PARTS로 좁혀 돌린 앞 기록은 세지 않는다
      .filter(
        (f) =>
          f.endsWith(".json") &&
          f !== "summary.json" &&
          statSync(path.join(OUT, f)).mtimeMs >= STARTED
      )
      .map((f) => JSON.parse(readFileSync(path.join(OUT, f), "utf8")))
  : []
const summary = {
  reader: READER,
  exit: tested,
  pages: rows.length,
  ended: rows.filter((r) => r.end).length,
  repeated: rows
    .filter((r) => r.repeated != null)
    .map((r) => `${r.slug}: ${r.repeated}`),
  stalled: rows
    .filter((r) => r.stalled != null)
    .map((r) => `${r.slug}: ${r.stalled.step}걸음째 · ${r.stalled.after}`),
  limit: rows
    .filter((r) => !r.end && r.repeated == null && r.stalled == null)
    .map((r) => r.slug),
  steps: rows.reduce((n, r) => n + r.steps, 0),
  ms: rows.reduce((n, r) => n + r.ms, 0),
}
writeFileSync(
  path.join(OUT, "summary.json"),
  JSON.stringify(summary, null, 1) + "\n"
)
console.log(
  `낭독 기록 ${READER} — 페이지 ${summary.pages} · 끝까지 ${summary.ended} · 되풀이 ${summary.repeated.length} · 멈춤 ${summary.stalled.length} · 상한 ${summary.limit.length} · 걸음 ${summary.steps} · ${Math.round(summary.ms / 1000)}초 · 테스트 종료 ${tested}`
)
// 끝 알림 — 맥 · 리눅스만(Windows는 사람이 더블클릭한 .bat이 알린다)
const notify = path.join(os.homedir(), ".claude/hooks/notify-done.sh")
if (!WIN && existsSync(notify))
  spawnSync(notify, [`sr-record-${READER}`, path.join(OUT, "summary.json")], {
    stdio: "inherit",
  })
process.exit(tested)
