// 게이트 실행기(결정 136) — 게이트 전체를 한 번 끝까지 돌리고 짧은 결과 파일 하나를 쓴다. Claude는 그 파일만 읽는다(토큰 아낌)
//   node scripts/gate-run.mjs [--part all|mac|deck] [--fresh] [--only 단계,…] [--from 단계] [--no-notify]
//   --from: 그 단계부터 끝까지(`pnpm gate:browser` = 맥 혼자 build:review부터 — 정적은 gate:fast로 이미 돈 뒤 브라우저 단계만 다시 잴 때)
//   맥은 VS Code 터미널에서 `pnpm gate:mac`(맥 담당) · `node scripts/gate-run.mjs --part all`(맥 혼자 전부) · 스팀덱은 scripts/gate-deck.sh(WSL — .bat이 호출함)
// 단계 목록은 package.json "gate"에서 읽는다 — 게이트를 고치면 실행기도 따라온다(따로 적은 목록 없음)
// 담당(결정 133 — 맥 ↔ 스팀덱 동시):
//   all   게이트 그대로(한 기계)
//   mac   게이트 그대로 + 컴포넌트 테스트 · 판정은 chromium만
//   deck  검토 빌드 · 패키지 앱 + 컴포넌트 테스트 · 판정의 firefox · webkit(스크린샷 비교 없음 — 기준 이미지가 맥 바이트)
//   mac ∪ deck = all(gate-run.test.mjs가 본다)
// 동시 실행(명령 하나 안의 자식 프로세스 — 백그라운드 아님):
//   정적 단계(build:review 앞)는 STATIC_CONCURRENCY(기본 4)개씩 함께 — 레포 dist를 다시 쓰는 check:pkg만 그 뒤에 홀로
//   브라우저 단계는 차례대로, 단계 안의 브라우저 동시 수는 기계마다(맥 2 · 스팀덱 3 — 측정한 값 · BROWSERS로 바꿈)
// 이어 돌기: 결과 위치의 state.json — 같은 커밋 · 같은 고친 내용 · 같은 담당이면 통과한 단계는 건너뜀(다시 더블클릭 = 실패 · 건너뜀 · 안 돈 단계만). --fresh는 처음부터
// 끝나면: 결과.md(단계 · 원시 종료 코드 · 초 · 실패 줄) · 전역 discord-notify.sh로 알림(주소 파일은 그 스크립트가 읽음 — 이 파일은 열지 않음)
import { spawn, spawnSync } from "node:child_process"
import { createHash } from "node:crypto"
import {
  createWriteStream,
  existsSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
} from "node:fs"
import os from "node:os"
import path from "node:path"

import { cmdArgs } from "../bin/platform.mjs"

const REPO = path.resolve(import.meta.dirname, "..")

/** 게이트 단계 — package.json "gate"(또는 key — "gate:fast")의 `pnpm <이름>` 줄 */
export function gateStages(pkg = readPkg(), key = "gate") {
  return pkg.scripts[key]
    .split("&&")
    .map((x) => x.trim())
    .map((x) => {
      const m = x.match(/^pnpm (\S+)$/)
      if (!m) throw new Error(`${key}의 「${x}」 — pnpm <이름> 형식이 아니다`)
      return m[1]
    })
}
const readPkg = () =>
  JSON.parse(readFileSync(path.join(REPO, "package.json"), "utf8"))

const SPLIT = ["check:parts", "check:judgement"]
const DECK_CHAIN = ["build:review", "pkg:app"]
const CHAIN = new Set(["build:review", "pkg:app", "build"])
/** 앞 단계가 실패하면 뜻이 없는 단계 — 그 단계가 기대는 앞 단계(사슬)
 *  검토 빌드(.next-review)를 띄워 검사하는 브라우저 단계 → build:review · 패키지 앱을 검사하는 단계(예제 페이지 앱 · 판정의 pack) → pkg:app ·
 *  check:tokens → build. pkg:app은 패키지 앱 안에서 스스로 검토 빌드를 한다(레포 build:review에 기대지 않음) */
const NEEDS_PACK = new Set(["check:examples-app", "check:judgement"])
const NO_REVIEW = new Set([
  "build:review",
  "pkg:app",
  "build",
  "check:tokens",
  "check:examples-app",
])
function needs(stage, stages) {
  if (stage === "check:tokens") return stages.includes("build") ? ["build"] : []
  const out = []
  if (NEEDS_PACK.has(stage) && stages.includes("pkg:app")) out.push("pkg:app")
  if (!NO_REVIEW.has(stage) && stages.includes("build:review"))
    out.push("build:review")
  return out
}

/** 담당의 계획 — [{ stage, env, group: "static" | "solo" | "seq" }] */
export function plan(part, stages = gateStages()) {
  const first = stages.indexOf("build:review")
  const isStatic = (s) => stages.indexOf(s) < first
  const row = (stage, env = {}) => ({
    stage,
    env,
    group: isStatic(stage)
      ? stage === "check:pkg"
        ? "solo"
        : "static"
      : "seq",
  })
  if (part === "all") return stages.map((s) => row(s))
  if (part === "mac")
    return stages.map((s) =>
      row(s, SPLIT.includes(s) ? { ENGINES: "chromium" } : {})
    )
  if (part === "deck")
    return stages
      .filter((s) => DECK_CHAIN.includes(s) || SPLIT.includes(s))
      .map((s) =>
        row(s, SPLIT.includes(s) ? { ENGINES: "firefox,webkit" } : {})
      )
  throw new Error(`--part ${part} — all · mac · deck 가운데 하나`)
}

/** 돌 단계 고르기 — only(이름 목록) · from(그 단계부터 끝까지). from이 목록에 없으면 오류 */
export function pick(rows, { only, from } = {}) {
  let out = rows
  if (from) {
    const i = out.findIndex((r) => r.stage === from)
    if (i < 0) throw new Error(`--from ${from} — 이 샤드의 단계가 아님`)
    out = out.slice(i)
  }
  return only ? out.filter((r) => only.includes(r.stage)) : out
}

const args = process.argv.slice(2)
const flag = (n) => args.includes(n)
const opt = (n) => {
  const i = args.indexOf(n)
  return i >= 0 ? args[i + 1] : undefined
}

// 고친 내용의 지문 — 추적 파일의 HEAD 대비 차이 + 추적하지 않는 파일의 이름 · 내용
export function treePrint(cwd = REPO) {
  const git = (a) =>
    spawnSync("git", a, { cwd, maxBuffer: 1 << 28 }).stdout ?? Buffer.alloc(0)
  const h = createHash("sha256").update(git(["diff", "HEAD", "--binary"]))
  for (const f of git(["ls-files", "--others", "--exclude-standard", "-z"])
    .toString()
    .split("\0")
    .filter(Boolean)) {
    h.update(`\0${f}\0`)
    try {
      h.update(readFileSync(path.join(cwd, f)))
    } catch {}
  }
  return h.digest("hex").slice(0, 16)
}

async function main() {
  const part = opt("--part") ?? "all"
  const deck = part === "deck"
  const commit = spawnSync("git", ["rev-parse", "--short=12", "HEAD"], {
    cwd: REPO,
    encoding: "utf8",
  }).stdout.trim()
  const dirty = spawnSync("git", ["status", "--porcelain"], {
    cwd: REPO,
    encoding: "utf8",
  }).stdout.trim()
  const cacheRoot =
    process.platform === "darwin"
      ? path.join(os.homedir(), "Library/Caches/kriedombu-ui/gate-run")
      : path.join(os.homedir(), ".cache/kriedombu-ui/gate-run")
  const OUT = path.join(cacheRoot, `${commit}-${part}`)
  mkdirSync(path.join(OUT, "logs"), { recursive: true })
  const statePath = path.join(OUT, "state.json")
  // 이어 돌기는 같은 커밋 + 같은 고친 내용일 때만 — 커밋 전 파일이 바뀌면 통과 기록을 버림(위반 주입에서 찾음)
  const tree = treePrint()
  const saved = existsSync(statePath)
    ? JSON.parse(readFileSync(statePath, "utf8"))
    : null
  let state =
    !flag("--fresh") && saved?.tree === tree
      ? saved
      : { commit, part, tree, stages: {} }
  const save = () => writeFileSync(statePath, JSON.stringify(state, null, 2))
  const only = opt("--only")?.split(",").filter(Boolean)
  const rows = pick(plan(part), { only, from: opt("--from") })
  const browsers = process.env.BROWSERS ?? (deck ? "3" : "2")
  const baseEnv = {
    ...process.env,
    PARTS_CONCURRENCY: process.env.PARTS_CONCURRENCY ?? browsers,
    A11Y_CONCURRENCY: process.env.A11Y_CONCURRENCY ?? browsers,
    COMMON_CONCURRENCY: process.env.COMMON_CONCURRENCY ?? browsers,
    NEXT_TELEMETRY_DISABLED: "1",
    FORCE_COLOR: "0",
  }
  const t0 = Date.now()
  const say = (m) => {
    const line = `[${new Date().toLocaleTimeString("ko-KR", { hour12: false })}] ${m}`
    console.log(line)
  }
  say(
    `게이트 실행기 — 커밋 ${commit}${dirty ? "(고친 파일 있음)" : ""} · 샤드 ${part} · 단계 ${rows.length} · 브라우저 동시 ${browsers} · 결과 ${OUT}`
  )

  // 통과한 단계는 건너뜀(이어 돌기) — --fresh면 state가 비어 모두 돎
  const skipDone = (r) => state.stages[r.stage]?.exit === 0
  const failedChain = () =>
    new Set(
      Object.entries(state.stages)
        .filter(([k, v]) => CHAIN.has(k) && v.exit !== 0)
        .map(([k]) => k)
    )

  const runStage = (r) =>
    new Promise((done) => {
      const log = path.join(OUT, "logs", `${r.stage.replace(/:/g, "_")}.log`)
      const out = createWriteStream(log)
      const started = Date.now()
      const env = { ...baseEnv, ...r.env }
      const c = spawn(...cmdArgs("pnpm", ["-s", r.stage], { cwd: REPO, env }))
      c.stdout.pipe(out, { end: false })
      c.stderr.pipe(out, { end: false })
      c.on("close", (code, signal) => {
        out.end()
        const sec = Math.round((Date.now() - started) / 1000)
        state.stages[r.stage] = {
          exit: code ?? signal,
          seconds: sec,
          env: r.env,
          log,
          at: new Date().toISOString(),
        }
        save()
        say(
          `${r.stage}${
            Object.keys(r.env).length
              ? ` (${Object.entries(r.env)
                  .map(([k, v]) => `${k}=${v}`)
                  .join(" ")})`
              : ""
          } — 종료 ${code ?? signal} · ${sec}초`
        )
        done()
      })
    })

  // 정적 — 함께(STATIC_CONCURRENCY) · check:pkg는 그 뒤 홀로
  const limit = Number(process.env.STATIC_CONCURRENCY ?? 4)
  const statics = rows.filter((r) => r.group === "static" && !skipDone(r))
  let i = 0
  await Promise.all(
    Array.from({ length: Math.min(limit, statics.length) }, async () => {
      while (i < statics.length) await runStage(statics[i++])
    })
  )
  for (const r of rows.filter((r) => r.group === "solo" && !skipDone(r)))
    await runStage(r)
  // 차례대로 — 앞 사슬(검토 빌드 · 패키지 앱 · 빌드)이 실패하면 그것에 기대는 단계는 건너뜀
  const stages = rows.map((r) => r.stage)
  for (const r of rows.filter((r) => r.group === "seq")) {
    if (skipDone(r)) continue
    const broken = needs(r.stage, stages).filter((s) => failedChain().has(s))
    if (broken.length) {
      state.stages[r.stage] = {
        exit: "건너뜀",
        why: `앞 단계 ${broken.join(" · ")} 실패`,
        env: r.env,
      }
      save()
      say(`${r.stage} — 건너뜀(앞 단계 ${broken.join(" · ")} 실패)`)
      continue
    }
    await runStage(r)
  }

  // 결과 파일
  const total = Math.round((Date.now() - t0) / 1000)
  const all = plan(part).filter((r) => !only || only.includes(r.stage))
  const done = all.map((r) => [r, state.stages[r.stage]])
  const ok = done.filter(([, s]) => s?.exit === 0).length
  const bad = done.filter(([, s]) => s && s.exit !== 0)
  const none = done.filter(([, s]) => !s)
  let md = `# 게이트 결과 — ${part}\n\n`
  md += `- 커밋 ${commit}${dirty ? " · **고친 파일 있음(커밋 전 상태)**" : ""} · 기계 ${os.hostname()} · ${process.platform} ${os.arch()} · node ${process.version} · 브라우저 동시 ${browsers}\n`
  md += `- 끝 ${new Date().toISOString()} · 이번 실행 ${total}초 · 통과 ${ok} / ${all.length} · 실패 · 건너뜀 ${bad.length} · 안 돎 ${none.length}\n\n`
  md += `| 단계 | 종료 코드 | 초 | 환경 |\n| --- | --- | --- | --- |\n`
  for (const [r, s] of done)
    md += `| ${r.stage} | ${s ? s.exit : "안 돎"} | ${s?.seconds ?? "—"} | ${
      Object.entries(r.env)
        .map(([k, v]) => `${k}=${v}`)
        .join(" ") || "—"
    } |\n`
  if (bad.length) {
    md += `\n## 실패 · 건너뜀\n`
    for (const [r, s] of bad) {
      md += `\n### ${r.stage} — ${s.exit}${s.why ? ` (${s.why})` : ""}\n`
      if (s.log && existsSync(s.log)) {
        const lines = readFileSync(s.log, "utf8")
          .split("\n")
          .filter((l) => l.trim() && !/^\s+at /.test(l))
        md += `로그: \`${s.log}\`\n\n\`\`\`\n${lines.slice(-25).join("\n")}\n\`\`\`\n`
      }
    }
  }
  const result = path.join(OUT, "결과.md")
  writeFileSync(result, md)
  say(
    `끝 — 통과 ${ok} / ${all.length} · 실패 · 건너뜀 ${bad.length} · 결과 ${result}`
  )

  if (!flag("--no-notify")) {
    const hook = path.join(os.homedir(), ".claude/hooks/discord-notify.sh")
    if (existsSync(hook))
      spawnSync(hook, [], {
        input: JSON.stringify({
          hook_event_name: "Stop",
          cwd: REPO,
          message: `게이트 실행기 끝 — 샤드 ${part} · 커밋 ${commit} · 통과 ${ok} / ${all.length}${bad.length ? ` · 실패 ${bad.map(([r]) => r.stage).join(", ")}` : ""} · 결과 ${result}`,
        }),
        encoding: "utf8",
      })
  }
  return bad.length || none.length ? 1 : 0
}

if (import.meta.filename === path.resolve(process.argv[1] ?? ""))
  process.exitCode = await main()
