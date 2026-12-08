// 조립 비교 실험을 돌린다(액션플랜 D10 ⑥) — 사람이 터미널에서 부른다(세션 안에서는 돌리지 않는다 · .command 실행기는 XProtect가 막아 지움 — 결정 166)
//   node scripts/assembly-trial/run.mjs            빠진 준비를 하고 → 계획(plan.json)에서 끝나지 않은 회차를 차례로
//   node scripts/assembly-trial/run.mjs --plan     계획만 만들고 보임(돌리지 않음)
//   node scripts/assembly-trial/run.mjs --only 03  그 회차 하나만(이미 끝났으면 건너뜀)
// 한 회 = 그 조건의 빈 앱 원본을 runs/<회차>/app으로 복사 · 오프라인 설치 · git 첫 커밋 → 그 폴더에서 claude -p "<과제 글>"
//   → 기록(transcript.jsonl · stderr.txt · run.json) · 끝 상태를 git 커밋 → 재기(measure.json) → .next · node_modules 걷기(잠금 파일로 다시 설치 가능)
// 회차 순서: 3바퀴(블록) × 6조건을 블록마다 씨앗 고정 무작위로 섞음(시간에 따른 흔들림이 한 조건에 몰리지 않게). done.json이 있는 회차는 건너뛴다 —
// 중간에 끊긴 회차(done.json 없음)는 <회차>.aborted-<시각>으로 옮기고 처음부터 다시
import { execFileSync, spawn, spawnSync } from "node:child_process"
import { createHash } from "node:crypto"
import {
  appendFileSync,
  closeSync,
  existsSync,
  mkdirSync,
  openSync,
  readFileSync,
  renameSync,
  rmSync,
  writeFileSync,
} from "node:fs"
import path from "node:path"

import {
  CLAUDE_BIN,
  CONDITIONS,
  HERE,
  LIMITS,
  MODEL,
  PATHS,
  ROUND,
  TRIAL_DIR,
  claudeArgs,
} from "./conditions.mjs"
import { copyBlankApp, measureRun } from "./measure.mjs"
import { all as prepareAll } from "./prepare.mjs"
import { renderMeasured, summarize } from "./summarize.mjs"

const TASK_FILE = path.join(HERE, "task.txt")
const LOG = path.join(TRIAL_DIR, "run-log.txt")
const MIN_FREE_GB = 3

const now = () => new Date().toISOString().replace("T", " ").slice(0, 19)
function say(msg) {
  const line = `[${now()}] ${msg}`
  console.log(line)
  mkdirSync(TRIAL_DIR, { recursive: true })
  appendFileSync(LOG, line + "\n")
}

/** 씨앗 고정 난수(mulberry32) */
export function rng(seed) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
/** 블록마다 조건 순서를 섞은 계획 — [{ id: "01-S3", order: 1, rep: 1, cond: "S3" }…] */
export function makeOrder(ids, reps, seed) {
  const r = rng(seed)
  const out = []
  for (let rep = 1; rep <= reps; rep++) {
    const block = [...ids]
    for (let i = block.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1))
      ;[block[i], block[j]] = [block[j], block[i]]
    }
    for (const cond of block) {
      const order = out.length + 1
      out.push({
        id: `${String(order).padStart(2, "0")}-${cond}`,
        order,
        rep,
        cond,
      })
    }
  }
  return out
}

const sha = (buf) => createHash("sha256").update(buf).digest("hex")

function loadPlan() {
  const task = readFileSync(TASK_FILE)
  if (existsSync(PATHS.plan)) {
    const p = JSON.parse(readFileSync(PATHS.plan, "utf8"))
    if (p.taskSha256 !== sha(task))
      throw new Error(
        `과제 글(task.txt)이 계획을 만든 뒤 바뀌었다 — 조건 사이 과제가 달라진다. 계획 ${PATHS.plan}을 옮기고 새로 시작하거나 과제 글을 되돌린다`
      )
    if (p.reps < ROUND.reps) {
      // 바퀴 늘림 — 같은 씨앗이면 앞 바퀴 순서가 그대로여야 한다(다르면 이미 돈 회차의 조건이 바뀜)
      const runs = makeOrder(
        p.conditions.map((c) => c.id),
        ROUND.reps,
        p.seed
      )
      p.runs.forEach((r, i) => {
        if (runs[i]?.id !== r.id || runs[i]?.cond !== r.cond)
          throw new Error(
            `바퀴 늘림 — ${i + 1}번째 회차가 ${r.id} ≠ ${runs[i]?.id}. 씨앗 · 조건 목록이 계획과 다르다`
          )
      })
      p.extended = [
        ...(p.extended ?? []),
        { at: new Date().toISOString(), from: p.reps, to: ROUND.reps },
      ]
      p.runs = runs
      p.reps = ROUND.reps
      writeFileSync(PATHS.plan, JSON.stringify(p, null, 2) + "\n")
    }
    return p
  }
  const p = {
    madeAt: new Date().toISOString(),
    seed: ROUND.seed,
    reps: ROUND.reps,
    model: MODEL,
    limits: LIMITS,
    taskSha256: sha(task),
    conditions: CONDITIONS.map(({ id, commit, label }) => ({
      id,
      commit,
      label,
    })),
    runs: makeOrder(
      CONDITIONS.map((c) => c.id),
      ROUND.reps,
      ROUND.seed
    ),
  }
  mkdirSync(TRIAL_DIR, { recursive: true })
  writeFileSync(PATHS.plan, JSON.stringify(p, null, 2) + "\n")
  return p
}

function freeGb() {
  const out = execFileSync("df", ["-k", TRIAL_DIR], { encoding: "utf8" })
  const cols = out.trim().split("\n").pop().split(/\s+/)
  return Number(cols[3]) / 1024 / 1024
}

const git = (app, args) =>
  spawnSync(
    "git",
    [
      "-c",
      "user.name=assembly-trial",
      "-c",
      "user.email=trial@localhost",
      ...args,
    ],
    { cwd: app, encoding: "utf8" }
  )

/** 한 회 */
async function runOne(run, plan) {
  const runDir = path.join(PATHS.runs, run.id)
  if (existsSync(path.join(runDir, "done.json"))) return "skip"
  if (existsSync(runDir)) {
    const to = `${runDir}.aborted-${Date.now()}`
    renameSync(runDir, to)
    rmSync(path.join(to, "app/node_modules"), { recursive: true, force: true })
    rmSync(path.join(to, "app/.next"), { recursive: true, force: true })
    say(`${run.id}: 끊긴 회차를 ${path.basename(to)}로 옮김`)
  }
  const gb = freeGb()
  if (gb < MIN_FREE_GB)
    throw new Error(
      `디스크 빈 곳 ${gb.toFixed(1)}GB — ${MIN_FREE_GB}GB 아래라 멈춘다`
    )

  // ① 빈 앱 복사 · 설치 · 첫 커밋
  const app = copyBlankApp(run.cond, "runs", run.id)
  const inst = spawnSync(
    "pnpm",
    ["install", "--frozen-lockfile", "--offline"],
    {
      cwd: app,
      stdio: "ignore",
      env: { ...process.env, NEXT_TELEMETRY_DISABLED: "1" },
    }
  )
  if (inst.status !== 0)
    throw new Error(`${run.id}: 오프라인 설치 실패(${inst.status})`)
  git(app, ["init", "-q", "-b", "main"])
  git(app, ["add", "-A"])
  const c0 = git(app, ["commit", "-q", "-m", "새 앱 첫날"])
  if (c0.status !== 0) throw new Error(`${run.id}: 첫 커밋 실패 — ${c0.stderr}`)

  // ② claude -p
  const task = readFileSync(TASK_FILE, "utf8")
  const args = claudeArgs(task)
  const out = openSync(path.join(runDir, "transcript.jsonl"), "w")
  const err = openSync(path.join(runDir, "stderr.txt"), "w")
  const meta = {
    ...run,
    model: MODEL,
    bin: CLAUDE_BIN,
    claudeVersion: spawnSync(CLAUDE_BIN, ["--version"], {
      encoding: "utf8",
    }).stdout?.trim(),
    args: args.map((a) => (a === task ? "<task.txt>" : a)),
    taskSha256: plan.taskSha256,
    startedAt: new Date().toISOString(),
  }
  writeFileSync(
    path.join(runDir, "run.json"),
    JSON.stringify(meta, null, 2) + "\n"
  )
  say(
    `${run.id}: 시작(조건 ${run.cond} · 바퀴 ${run.rep}) — 상한 ${LIMITS.minutes}분`
  )
  const t0 = Date.now()
  const child = spawn(CLAUDE_BIN, args, {
    cwd: app,
    stdio: ["ignore", out, err],
    detached: true,
    env: process.env,
  })
  let timedOut = false
  const killer = setTimeout(() => {
    timedOut = true
    say(`${run.id}: ${LIMITS.minutes}분 상한 — 멈춤`)
    try {
      process.kill(-child.pid, "SIGTERM")
    } catch {
      // 이미 끝남
    }
    setTimeout(() => {
      try {
        process.kill(-child.pid, "SIGKILL")
      } catch {
        // 이미 끝남
      }
    }, 10_000).unref()
  }, LIMITS.minutes * 60_000)
  const tick = setInterval(() => {
    const min = ((Date.now() - t0) / 60_000).toFixed(0)
    let lines = 0
    try {
      lines =
        readFileSync(path.join(runDir, "transcript.jsonl"), "utf8").split("\n")
          .length - 1
    } catch {
      // 아직 없음
    }
    console.log(`  … ${run.id} ${min}분 · 기록 ${lines}줄`)
  }, 60_000)
  const exit = await new Promise((res) =>
    child.on("exit", (code, sig) => res(code ?? sig))
  )
  clearTimeout(killer)
  clearInterval(tick)
  closeSync(out)
  closeSync(err)
  meta.exit = exit
  meta.timedOut = timedOut
  meta.endedAt = new Date().toISOString()
  meta.minutes = Math.round(((Date.now() - t0) / 60_000) * 10) / 10
  writeFileSync(
    path.join(runDir, "run.json"),
    JSON.stringify(meta, null, 2) + "\n"
  )
  say(
    `${run.id}: 끝 — 종료 ${exit}${timedOut ? " · 시간 상한" : ""} · ${meta.minutes}분`
  )

  // ③ 끝 상태 커밋 · 재기 · 걷기
  git(app, ["add", "-A"])
  git(app, ["commit", "-q", "--allow-empty", "-m", "회차 끝 상태(run.mjs)"])
  say(`${run.id}: 재는 중(정적 · 린트 · 빌드 · 렌더)`)
  const m = await measureRun(runDir)
  say(
    `${run.id}: 잼 — 손 표면 ${m.static.handSurface.count} · 테마 밖 색 ${m.static.offTheme.count} · 날 HeroUI ${m.static.heroImports.statements} · S5 린트 kui ${m.lintS5.kui ?? "?"} · 빌드 ${m.build?.exit} · 렌더 ${
      renderMeasured(m)
        ? `위반 ${m.render.routes.reduce((s, r) => s + r.violations.length, 0)}`
        : `재기 실패(${String(
            m.render?.error ??
              m.render?.routes?.find((r) => r.error)?.error ??
              "주소 빠짐"
          )
            .split("\n")[0]
            .slice(0, 120)})`
    }`
  )
  rmSync(path.join(app, ".next"), { recursive: true, force: true })
  rmSync(path.join(app, "node_modules"), { recursive: true, force: true })
  writeFileSync(
    path.join(runDir, "done.json"),
    JSON.stringify({ at: new Date().toISOString() }) + "\n"
  )
  return "done"
}

/**
 * 연기 시험 — 플래그 · 권한 · 출력 꼴 · 훅이 도는지만 본다(과제 아님). S5 빈 앱 복사 → 작은 일 하나 → 결과 줄 요약
 *   node scripts/assembly-trial/run.mjs --smoke   (2분 안 · 최대 턴 3 · 1달러 상한)
 */
async function smoke() {
  const stamp = new Date().toISOString().replace(/[-:]/g, "").slice(0, 15)
  const app = copyBlankApp("S5", "smoke", stamp)
  const runDir = path.dirname(app)
  const inst = spawnSync(
    "pnpm",
    ["install", "--frozen-lockfile", "--offline"],
    {
      cwd: app,
      stdio: "ignore",
    }
  )
  if (inst.status !== 0) throw new Error(`오프라인 설치 실패(${inst.status})`)
  git(app, ["init", "-q", "-b", "main"])
  git(app, ["add", "-A"])
  git(app, ["commit", "-q", "-m", "새 앱 첫날"])
  const prompt =
    "이 폴더 맨 위의 파일과 폴더 이름을 ls로 보고 한 줄로 말해 주세요. 파일은 고치지 마세요."
  const args = claudeArgs(prompt).map((a) => (a === prompt ? prompt : a))
  args[args.indexOf("--max-turns") + 1] = "3"
  args[args.indexOf("--max-budget-usd") + 1] = "1"
  const t0 = Date.now()
  const r = spawnSync(CLAUDE_BIN, args, {
    cwd: app,
    encoding: "utf8",
    timeout: 150_000,
    maxBuffer: 1 << 26,
  })
  writeFileSync(path.join(runDir, "transcript.jsonl"), r.stdout ?? "")
  writeFileSync(path.join(runDir, "stderr.txt"), r.stderr ?? "")
  const { transcriptStats } = await import("./measure.mjs")
  const st = transcriptStats(r.stdout ?? "")
  const types = {}
  for (const l of (r.stdout ?? "").split("\n").filter(Boolean))
    try {
      const j = JSON.parse(l)
      const k = `${j.type}${j.subtype ? ":" + j.subtype : ""}`
      types[k] = (types[k] ?? 0) + 1
    } catch {
      types["(JSON 아님)"] = (types["(JSON 아님)"] ?? 0) + 1
    }
  const last = (r.stdout ?? "").trim().split("\n").pop()
  let answer = null
  try {
    answer = JSON.parse(last).result
  } catch {
    answer = null
  }
  console.log(
    JSON.stringify(
      {
        dir: runDir,
        exit: r.status,
        signal: r.signal,
        seconds: Math.round((Date.now() - t0) / 1000),
        lineTypes: types,
        result: st.result,
        tools: st.tools,
        answer: typeof answer === "string" ? answer.slice(0, 400) : answer,
        stderrTail: (r.stderr ?? "").slice(-600),
        changed: git(app, ["status", "--porcelain"]).stdout.trim(),
      },
      null,
      2
    )
  )
  return r.status === 0 ? 0 : 1
}

async function main(argv) {
  if (argv.includes("--smoke")) return smoke()
  if (argv.includes("--plan")) {
    const p = loadPlan()
    console.table(p.runs)
    return 0
  }
  say(`조립 비교 실험 — 자리 ${TRIAL_DIR}`)
  say("준비 확인(묶음 · 빈 앱 · 확인) — 빠진 것만 만든다")
  prepareAll()
  const plan = loadPlan()
  const only = argv.includes("--only") ? argv[argv.indexOf("--only") + 1] : null
  const todo = plan.runs.filter((r) => !only || r.id.startsWith(only))
  let i = 0
  for (const run of todo) {
    i++
    say(`── ${i}/${todo.length} · ${run.id}`)
    const r = await runOne(run, plan)
    if (r === "skip") say(`${run.id}: 이미 끝남 — 건너뜀`)
  }
  const s = summarize()
  say(`요약 — ${s.md}`)
  const left = plan.runs.filter(
    (r) => !existsSync(path.join(PATHS.runs, r.id, "done.json"))
  ).length
  say(left ? `남은 회차 ${left}` : "모든 회차 끝")
  return left ? 1 : 0
}

if (import.meta.main)
  main(process.argv.slice(2)).then(
    (code) => (process.exitCode = code),
    (e) => {
      say(`멈춤 — ${e?.stack ?? e}`)
      process.exitCode = 1
    }
  )
