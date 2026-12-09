// 화면 낭독기 기록 실행기(D17) — `pnpm sr:record`. 맥(VoiceOver) · Windows(NVDA) 같은 명령
// 1) 일반 빌드(NEXT_PUBLIC_REVIEW=0 next build — 검토 막대가 낭독에 섞이지 않게) · SR_SKIP_BUILD=1이면 건너뜀
// 2) tests/sr 시험(Playwright Test · Guidepup) — 넘긴 인자는 그대로(예: `pnpm sr:record -- --grep button`)
// 3) 결과 요약 — SR_OUT(기본 .sr-out/<낭독기>)/summary.json: 쪽 수 · 끝까지 읽음 · 상한 · 걸음 · 시간
// 낭독기 준비(한 번): 맥 — VoiceOver 유틸리티 「AppleScript로 제어 허용」 · 손쉬운 사용 · 전체 디스크 접근(IDE) · `pnpm exec guidepup install voiceover`
//                    Windows — `pnpm exec guidepup install nvda`
import { spawnSync } from "node:child_process"
import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  writeFileSync,
} from "node:fs"
import path from "node:path"

const WIN = process.platform === "win32"
const READER = WIN ? "nvda" : "voiceover"
const OUT = path.resolve(process.env.SR_OUT ?? `.sr-out/${READER}`)
mkdirSync(OUT, { recursive: true })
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
      .filter((f) => f.endsWith(".json") && f !== "summary.json")
      .map((f) => JSON.parse(readFileSync(path.join(OUT, f), "utf8")))
  : []
const summary = {
  reader: READER,
  exit: tested,
  pages: rows.length,
  ended: rows.filter((r) => r.end).length,
  limit: rows.filter((r) => !r.end).map((r) => r.slug),
  steps: rows.reduce((n, r) => n + r.steps, 0),
  ms: rows.reduce((n, r) => n + r.ms, 0),
}
writeFileSync(
  path.join(OUT, "summary.json"),
  JSON.stringify(summary, null, 1) + "\n"
)
console.log(
  `낭독 기록 ${READER} — 쪽 ${summary.pages} · 끝까지 ${summary.ended} · 상한 ${summary.limit.length} · 걸음 ${summary.steps} · ${Math.round(summary.ms / 1000)}초 · 시험 종료 ${tested}`
)
process.exit(tested)
