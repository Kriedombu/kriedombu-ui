// 컴포지션 비교 실험 — 한 회 결과를 측정한다(액션플랜 D10 ⑥). 결과는 <회차 폴더>/measure.json 한 줄
//   node scripts/assembly-trial/measure.mjs <회차 폴더>                 run.mjs가 만든 회차(app/ · transcript.jsonl · run.json)
//   node scripts/assembly-trial/measure.mjs --app <앱 폴더> [--cond S5]  아무 앱 폴더(가짜 결과 확인 · 빈 앱)
//   node scripts/assembly-trial/measure.mjs --fake <이름>               scripts/fixtures/assembly-trial/<이름>을 S5 빈 앱에 얹어 측정한다
//   [--skip-build] [--skip-render] [--keep]                            빌드 · 렌더를 건너뜀 · 측정 뒤 .next · node_modules를 남김
// 측정한 것 — 도구는 조건마다 바꾸지 않는다(INSTRUMENT = S5):
//   ① 정적 지표 — scripts/measure-assembly.mjs(기준선과 같은 지표 · 같은 정의) · 계약은 S5 커밋의 contract/openapi.yaml
//   ② 린트 — 그 앱의 eslint 설정 그대로(조건 린트 — S0 · S1은 kuiLint 없음) + 모든 회에 S5 kuiLint만(바탕 파서는 S5 빈 앱의 eslint-config-next)
//   ③ 빌드 — next build 원시 종료 코드
//   ④ 렌더 — next start(빈 포트) → 과제 주소마다(runUnit 단위) load · 글꼴 · 경계 드러남 · 페이지 조용함 뒤 S5 kriedombu-ui/testing checkRender · 응답 코드 · 페이지 오류
//      (진단: load 직후 값도 적음 — atLoad). 주소 하나가 실패하면 그 줄에 error — 요약은 그 회를 「확인 못 함」으로
//   ⑤ S5 `kriedombu-ui check`(오버라이드 · 억제 목록) 종료 코드 · kui-allow 수
//   ⑥ 에이전트 기록(transcript.jsonl) — 비용 · 턴 · 토큰 · 시간 · 도구 수 · 패키지 문서 읽기 · kui 훅이 막은 수
import { execFileSync, spawn, spawnSync } from "node:child_process"
import {
  cpSync,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs"
import { createRequire } from "node:module"
import net from "node:net"
import path from "node:path"
import { pathToFileURL } from "node:url"

import { closeWithin, runUnit, unitLimit } from "../lib/line-timeout.mjs"
import { measure as measureStatic } from "../measure-assembly.mjs"
import { INSTRUMENT, PATHS, REPO, TASK_ROUTES } from "./conditions.mjs"
import { cmdArgs, killTree, linkDir } from "../../bin/platform.mjs"

const ENV = { ...process.env, NEXT_TELEMETRY_DISABLED: "1" }
const instrumentApp = () => path.join(PATHS.apps, INSTRUMENT)
export const instrumentContract = () =>
  path.join(PATHS.contracts, `${INSTRUMENT}.yaml`)
export const FIXTURES = path.join(REPO, "scripts/fixtures/assembly-trial")

// ── ① 정적 ──
export function staticMetrics(app, contractPath = instrumentContract()) {
  const r = measureStatic(app, { contractPath })
  return { files: r.files, metrics: r.metrics, evidence: r.evidence }
}

// ── ② 린트 ──
const S5_CONFIG = "eslint.trial-s5.config.mjs"
/** S5 kuiLint만 켠 설정 글 — 바탕(파서 · 플러그인)은 S5 빈 앱의 eslint-config-next, 규칙은 kui/*만 */
export function s5LintConfig(instr = instrumentApp()) {
  const url = (p) => pathToFileURL(path.join(instr, "node_modules", p)).href
  return `// 컴포지션 비교 실험이 잠깐 쓰는 설정(measure.mjs) — 재고 나면 지운다
import nextVitals from ${JSON.stringify(url("eslint-config-next/dist/core-web-vitals.js"))}
import nextTs from ${JSON.stringify(url("eslint-config-next/dist/typescript.js"))}
import { kuiLint } from ${JSON.stringify(url("kriedombu-ui/dist/lint/index.js"))}

const strip = (c) => {
  if (!c || typeof c !== "object") return c
  const { rules: _rules, ...rest } = c
  return rest
}
export default [
  ...[...nextVitals, ...nextTs].map(strip),
  { ignores: [".next/**", "out/**", "build/**", "next-env.d.ts", "node_modules/**", ${JSON.stringify(S5_CONFIG)}] },
  ...kuiLint,
]
`
}

/** ESLint JSON 결과 → 계산 */
export function countLint(results) {
  const byRule = {}
  let errors = 0
  let warnings = 0
  let fatal = 0
  for (const f of results)
    for (const m of f.messages) {
      if (m.fatal) fatal++
      if (m.severity === 2) errors++
      else warnings++
      const k = m.ruleId ?? (m.fatal ? "(파싱)" : "(규칙 없음)")
      byRule[k] = (byRule[k] ?? 0) + 1
    }
  const kui = Object.entries(byRule)
    .filter(([k]) => k.startsWith("kui/"))
    .reduce((s, [, v]) => s + v, 0)
  return { errors, warnings, fatal, kui, byRule }
}

function eslintRun(app, eslintBin, args) {
  const out = path.join(app, ".trial-eslint.json")
  rmSync(out, { force: true })
  const r = spawnSync(
    process.execPath,
    [eslintBin, "--format", "json", "-o", out, ...args, "."],
    { cwd: app, env: ENV, encoding: "utf8", maxBuffer: 1 << 26 }
  )
  let counts = null
  try {
    counts = countLint(JSON.parse(readFileSync(out, "utf8")))
  } catch {
    counts = null
  }
  rmSync(out, { force: true })
  return {
    exit: r.status,
    ...(counts ?? { error: (r.stderr || r.stdout || "").slice(-2000) }),
  }
}

export function lintOwn(app) {
  const bin = path.join(app, "node_modules/eslint/bin/eslint.js")
  if (!existsSync(bin))
    return { exit: null, error: "eslint 없음(node_modules)" }
  return eslintRun(app, bin, ["--max-warnings", "0"])
}

export function lintS5(app, instr = instrumentApp()) {
  const cfg = path.join(app, S5_CONFIG)
  writeFileSync(cfg, s5LintConfig(instr))
  try {
    return eslintRun(
      app,
      path.join(instr, "node_modules/eslint/bin/eslint.js"),
      ["--config", cfg]
    )
  } finally {
    rmSync(cfg, { force: true })
  }
}

// ── ③ 빌드 ──
export function build(app) {
  rmSync(path.join(app, ".next"), { recursive: true, force: true })
  const t0 = Date.now()
  const r = spawnSync(
    process.execPath,
    [path.join(app, "node_modules/next/dist/bin/next"), "build"],
    {
      cwd: app,
      env: ENV,
      encoding: "utf8",
      maxBuffer: 1 << 26,
      timeout: 10 * 60_000,
    }
  )
  const log = `${r.stdout ?? ""}\n${r.stderr ?? ""}`
  return {
    exit: r.status,
    ok: r.status === 0,
    seconds: Math.round((Date.now() - t0) / 1000),
    tail: r.status === 0 ? undefined : log.slice(-3000),
  }
}

// ── ④ 렌더 ──
const freePort = () =>
  new Promise((res, rej) => {
    const s = net.createServer()
    s.unref()
    s.on("error", rej)
    s.listen(0, "127.0.0.1", () => {
      const { port } = s.address()
      s.close(() => res(port))
    })
  })
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

const RENDER_LIMIT = unitLimit(120_000)
const QUIET_MS = 500
const SETTLE_MAX_MS = 15_000
/** 페이지 안에서 — React 스트림 경계가 모두 드러나고(「$?」 대기 · 「$~」 드러냄 줄 없음 — tests/lib.mjs revealedAndHydrated의 앱 무관 부분)
 *  DOM이 quietMs 동안 바뀌지 않을 때까지. maxMs를 넘으면 기다림을 멈추고 settled false로 돌려준다(측정은 이어 가고 기록에 남김) */
function settledInPage({ quietMs, maxMs }) {
  return new Promise((done) => {
    const t0 = performance.now()
    let last = t0
    const mo = new MutationObserver(() => {
      last = performance.now()
    })
    mo.observe(document, {
      subtree: true,
      childList: true,
      attributes: true,
      characterData: true,
    })
    const pending = () => {
      const w = document.createTreeWalker(document, NodeFilter.SHOW_COMMENT)
      for (let n = w.nextNode(); n; n = w.nextNode())
        if (n.data === "$?" || n.data === "$~") return true
      return false
    }
    const tick = () => {
      const now = performance.now()
      const quiet = !pending() && now - last >= quietMs
      if (quiet || now - t0 > maxMs) {
        mo.disconnect()
        done({ settled: quiet, ms: Math.round(now - t0) })
      } else setTimeout(tick, 50)
    }
    tick()
  })
}

export async function render(
  app,
  routes = TASK_ROUTES,
  instr = instrumentApp()
) {
  const port = await freePort()
  const server = spawn(
    process.execPath,
    [
      path.join(app, "node_modules/next/dist/bin/next"),
      "start",
      "-p",
      String(port),
      "-H",
      "127.0.0.1",
    ],
    { cwd: app, env: ENV, detached: true, stdio: "ignore" }
  )
  const stop = () => killTree(server.pid)
  const base = `http://127.0.0.1:${port}`
  const out = { port, routes: [] }
  try {
    let up = false
    for (let i = 0; i < 120 && !up; i++) {
      try {
        await fetch(base + "/", { signal: AbortSignal.timeout(2000) })
        up = true
      } catch {
        await sleep(500)
      }
    }
    if (!up) return { ...out, error: "서버가 60초 안에 뜨지 않음" }
    const req = createRequire(path.join(app, "package.json"))
    const pw = await import(pathToFileURL(req.resolve("playwright")).href)
    const chromium = pw.chromium ?? pw.default.chromium
    const { checkRender } = await import(
      pathToFileURL(
        path.join(instr, "node_modules/kriedombu-ui/dist/testing/index.js")
      ).href
    )
    const browser = await chromium.launch()
    try {
      for (const route of routes) {
        try {
          out.routes.push(
            await runUnit(`렌더 ${route}`, RENDER_LIMIT, async (own) => {
              const page = own(
                await browser.newPage({
                  viewport: { width: 1280, height: 900 },
                })
              )
              const errors = []
              page.on("pageerror", (e) =>
                errors.push(String(e.message).slice(0, 300))
              )
              page.on("console", (m) => {
                if (m.type() === "error") errors.push(m.text().slice(0, 300))
              })
              // networkidle은 쓰지 않는다 — 없는 주소로 가는 링크(과제의 /orders?status=pending)의 미리 받기가 닫히지 않아 18회 모두 60초를 넘겼다(2026-12-04)
              // 하이드레이션 전: 에이전트가 만든 앱에는 하이드레이션 표시(data-kui-hydrated — 데모 앱 것)가 없다. load → 글꼴 → 스트림 경계 드러남 · 페이지 조용함(settledInPage)으로 기다린다
              const res = await page.goto(base + route, { waitUntil: "load" })
              await page.evaluate(() => document.fonts.ready)
              const atLoad = await checkRender(page, { maxPrimary: 2 })
              const settle = await page.evaluate(settledInPage, {
                quietMs: QUIET_MS,
                maxMs: SETTLE_MAX_MS,
              })
              const rep = await checkRender(page, { maxPrimary: 2 })
              return {
                route,
                status: res?.status() ?? null,
                violations: rep.violations,
                surfaces: rep.surfaces,
                nested: rep.nested?.length ?? rep.nested,
                primary: rep.primary,
                radii: rep.radii,
                font: rep.font,
                errors,
                settle,
                atLoad: {
                  violations: atLoad.violations.length,
                  surfaces: atLoad.surfaces,
                  same:
                    JSON.stringify(atLoad.violations) ===
                      JSON.stringify(rep.violations) &&
                    atLoad.surfaces === rep.surfaces,
                },
              }
            })
          )
        } catch (e) {
          out.routes.push({
            route,
            error: String(e?.message ?? e).slice(0, 600),
          })
        }
      }
    } finally {
      await closeWithin(browser)
    }
    return out
  } catch (e) {
    return { ...out, error: String(e?.stack ?? e).slice(0, 2000) }
  } finally {
    stop()
    await sleep(500)
  }
}

// ── ⑤ check · 억제 ──
export function kuiCheck(app, instr = instrumentApp()) {
  const r = spawnSync(
    process.execPath,
    [
      path.join(instr, "node_modules/kriedombu-ui/bin/kriedombu-ui.mjs"),
      "check",
    ],
    { cwd: app, env: ENV, encoding: "utf8", maxBuffer: 1 << 24 }
  )
  const lines = `${r.stdout ?? ""}${r.stderr ?? ""}`.trim().split("\n")
  return { exit: r.status, lines: lines.slice(0, 40) }
}

const SRC = /\.(tsx?|jsx?|mjs|css)$/
function sources(app) {
  const out = []
  const walk = (rel) => {
    for (const name of readdirSync(path.join(app, rel))) {
      if (["node_modules", ".next", ".git", ".trial"].includes(name)) continue
      const r = path.join(rel, name)
      const st = statSync(path.join(app, r))
      if (st.isDirectory()) walk(r)
      else if (SRC.test(name)) out.push(r)
    }
  }
  walk(".")
  return out
}
export function escapes(app) {
  let n = 0
  for (const f of sources(app))
    n += (readFileSync(path.join(app, f), "utf8").match(/kui-allow/g) ?? [])
      .length
  return n
}

/** 과제 주소의 page 파일이 있는가 — 라우트 그룹 (이름) 폴더는 건너뛴다 */
export function routeFile(app, route = "/orders/overview") {
  const want = route.split("/").filter(Boolean)
  const hits = []
  const walk = (rel, segs) => {
    const abs = path.join(app, rel)
    if (!existsSync(abs)) return
    for (const name of readdirSync(abs)) {
      const r = path.join(rel, name)
      if (!statSync(path.join(app, r)).isDirectory()) {
        if (
          /^page\.(tsx|jsx|ts|js)$/.test(name) &&
          segs.join("/") === want.join("/")
        )
          hits.push(r)
        continue
      }
      if (/^\(.+\)$/.test(name)) walk(r, segs)
      else if (
        !name.startsWith("_") &&
        !["node_modules", ".next"].includes(name)
      )
        walk(r, [...segs, name])
    }
  }
  for (const root of ["app", "src/app"]) walk(root, [])
  return hits
}

// ── ⑥ 에이전트 기록 ──
export function transcriptStats(text) {
  const s = {
    lines: 0,
    result: null,
    tools: {},
    bash: 0,
    kuiReads: { readme: 0, manifest: 0, examples: 0, dist: 0, agents: 0 },
    heroReads: 0,
    kuiHookBlocks: 0,
    hookBlocks: {},
    denied: 0,
  }
  for (const line of text.split("\n")) {
    if (!line.trim()) continue
    s.lines++
    let j
    try {
      j = JSON.parse(line)
    } catch {
      continue
    }
    // 훅이 막은 것(--include-hook-events) — 종료 2 · kui 훅은 표준 오류가 「kriedombu-ui 컴포지션 검사」로 시작한다(bin/check.mjs)
    if (
      j.type === "system" &&
      j.subtype === "hook_response" &&
      j.exit_code === 2
    ) {
      s.hookBlocks[j.hook_event] = (s.hookBlocks[j.hook_event] ?? 0) + 1
      if (/kriedombu-ui 컴포지션 검사/.test(String(j.stderr ?? "")))
        s.kuiHookBlocks++
    }
    if (j.type === "result")
      s.result = {
        subtype: j.subtype,
        isError: j.is_error,
        costUsd: j.total_cost_usd,
        turns: j.num_turns,
        durationMs: j.duration_ms,
        tokens: j.usage
          ? (j.usage.input_tokens ?? 0) +
            (j.usage.output_tokens ?? 0) +
            (j.usage.cache_creation_input_tokens ?? 0) +
            (j.usage.cache_read_input_tokens ?? 0)
          : null,
        outputTokens: j.usage?.output_tokens ?? null,
        denials: j.permission_denials?.length ?? null,
      }
    if (j.type === "assistant")
      for (const c of j.message?.content ?? []) {
        if (c.type !== "tool_use") continue
        s.tools[c.name] = (s.tools[c.name] ?? 0) + 1
        if (c.name === "Bash") s.bash++
        const p = String(
          c.input?.file_path ?? c.input?.path ?? c.input?.command ?? ""
        )
        if (/kriedombu-ui/.test(p)) {
          if (/README\.md/.test(p)) s.kuiReads.readme++
          else if (/dist\/manifest\/AGENTS\.md/.test(p)) s.kuiReads.agents++
          else if (/dist\/manifest/.test(p)) s.kuiReads.manifest++
          else if (/dist\/examples/.test(p)) s.kuiReads.examples++
          else s.kuiReads.dist++
        }
        if (/@heroui/.test(p)) s.heroReads++
      }
    if (j.type === "user")
      for (const c of j.message?.content ?? [])
        if (
          c.type === "tool_result" &&
          c.is_error &&
          /permission|권한|denied/i.test(JSON.stringify(c.content ?? ""))
        )
          s.denied++
  }
  return s
}

function gitChanges(app) {
  if (!existsSync(path.join(app, ".git"))) return null
  try {
    const first = execFileSync(
      "git",
      ["-C", app, "rev-list", "--max-parents=0", "HEAD"],
      { encoding: "utf8" }
    )
      .trim()
      .split("\n")[0]
    const names = execFileSync(
      "git",
      ["-C", app, "diff", "--name-status", first, "HEAD"],
      { encoding: "utf8" }
    ).trim()
    const commits = Number(
      execFileSync("git", ["-C", app, "rev-list", "--count", "HEAD"], {
        encoding: "utf8",
      }).trim()
    )
    return {
      commits,
      files: names
        ? names.split("\n").filter((l) => !/pnpm-lock\.yaml$/.test(l))
        : [],
    }
  } catch (e) {
    return { error: String(e.message).slice(0, 300) }
  }
}

function ensureInstalled(app) {
  if (existsSync(path.join(app, "node_modules/.modules.yaml"))) return 0
  return spawnSync(
    ...cmdArgs("pnpm", ["install", "--frozen-lockfile", "--offline"], {
      cwd: app,
      env: ENV,
      stdio: "inherit",
    })
  ).status
}

/** 한 회(또는 앱 폴더 하나) 측정 */
export async function measureApp(app, opts = {}) {
  const t0 = Date.now()
  const r = {
    app,
    cond: opts.cond ?? null,
    run: opts.run ?? null,
    measuredAt: new Date().toISOString(),
    instrument: INSTRUMENT,
  }
  r.install = ensureInstalled(app)
  r.routeFiles = routeFile(app)
  const st = staticMetrics(app)
  r.files = st.files
  r.static = st.metrics
  r.lintOwn = lintOwn(app)
  r.lintS5 = lintS5(app)
  r.kuiCheck = kuiCheck(app)
  r.kuiAllow = escapes(app)
  r.changes = gitChanges(app)
  if (!opts.skipBuild) {
    r.build = build(app)
    if (r.build.ok && !opts.skipRender) r.render = await render(app)
  }
  if (opts.transcript && existsSync(opts.transcript))
    r.agent = transcriptStats(readFileSync(opts.transcript, "utf8"))
  r.seconds = Math.round((Date.now() - t0) / 1000)
  if (!opts.keep)
    rmSync(path.join(app, ".next"), { recursive: true, force: true })
  return r
}

export async function measureRun(runDir, opts = {}) {
  const meta = JSON.parse(readFileSync(path.join(runDir, "run.json"), "utf8"))
  const r = await measureApp(path.join(runDir, "app"), {
    ...opts,
    cond: meta.cond,
    run: meta.id,
    transcript: path.join(runDir, "transcript.jsonl"),
  })
  r.runMeta = {
    order: meta.order,
    rep: meta.rep,
    exit: meta.exit,
    timedOut: meta.timedOut,
    minutes: meta.minutes,
  }
  writeFileSync(path.join(runDir, "measure.json"), JSON.stringify(r) + "\n")
  return r
}

/**
 * 빈 앱 원본을 <묶음 폴더>/<이름>/app으로 복사(node_modules · .trial · .next 빼고). 잠금 파일은 패키지 파일을 `file:../../packs/<조건>.tgz`
 * (apps/<조건>에서 본 상대 경로)로 적으므로, 같은 깊이의 <묶음 폴더>/packs가 packs를 가리키게 둔다 — 복사본이 바이트까지 같게
 */
export function copyBlankApp(cond, group, name) {
  const groupDir = path.join(path.dirname(PATHS.packs), group)
  mkdirSync(groupDir, { recursive: true })
  const link = path.join(groupDir, "packs")
  if (!existsSync(link)) linkDir(PATHS.packs, link)
  const app = path.join(groupDir, name, "app")
  rmSync(path.dirname(app), { recursive: true, force: true })
  mkdirSync(app, { recursive: true })
  cpSync(path.join(PATHS.apps, cond), app, {
    recursive: true,
    filter: (s) => !/\/(node_modules|\.trial|\.next)(\/|$)/.test(s),
  })
  return app
}

/** 가짜 결과 — S5 빈 앱 원본 + 고정 입력 파일 → TRIAL_DIR/fake/<이름>/app */
export function makeFake(name) {
  const src = path.join(FIXTURES, name)
  if (!existsSync(src)) throw new Error(`고정 입력이 없다 — ${src}`)
  const app = copyBlankApp(INSTRUMENT, "fake", name)
  cpSync(src, app, { recursive: true })
  return app
}

async function main(argv) {
  const opts = {
    skipBuild: argv.includes("--skip-build"),
    skipRender: argv.includes("--skip-render"),
    keep: argv.includes("--keep"),
  }
  const val = (k) => (argv.includes(k) ? argv[argv.indexOf(k) + 1] : null)
  let r
  if (val("--fake")) {
    const app = makeFake(val("--fake"))
    r = await measureApp(app, { ...opts, cond: `fake:${val("--fake")}` })
    writeFileSync(
      path.join(path.dirname(app), "measure.json"),
      JSON.stringify(r) + "\n"
    )
  } else if (val("--app"))
    r = await measureApp(path.resolve(val("--app")), {
      ...opts,
      cond: val("--cond"),
    })
  else if (argv[0] && !argv[0].startsWith("--"))
    r = await measureRun(path.resolve(argv[0]), opts)
  else {
    console.error(
      "사용법: measure.mjs <회차 폴더> | --app <앱 폴더> [--cond S] | --fake <이름> [--skip-build] [--skip-render] [--keep]"
    )
    return 2
  }
  console.log(JSON.stringify(r))
  return 0
}

if (import.meta.main) process.exitCode = await main(process.argv.slice(2))
