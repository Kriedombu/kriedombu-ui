// 앱이 돌리는 조립 검사(액션플랜 D10 ②) — bin/kriedombu-ui.mjs의 check · render · hook 하위 명령의 몸
//   check [폴더 · 파일…] [--max-allow n]  덮기 검사(components/lint/overrides.ts) · 뿌리에만 묶인 테마 블록(components/lint/theme-root.ts — 빈틈 G12-6) · 탈출 표기 장부 · Pretendard 판
//   render <주소…> [--max-primary n] [--allow "바깥 › 안쪽"] [--no-font] [--setup 모듈]  그린 쪽 검사(kriedombu-ui/testing checkRender) — 앱의 playwright로.
//               --setup: 재기 전에 한 번 부르는 준비 모듈(앱 폴더 기준 경로 · export default async (page, { baseURL }) => …) — 로그인 뒤 화면을 잰다.
//               같은 브라우저 문맥이라 준비가 남긴 쿠키 · 저장소가 이어진다(Playwright 인증 문서의 setup 꼴 · D10 F4). 준비가 실패하면 재지 못함
//   hook lint   Claude Code PostToolUse — 고친 파일 하나에 앱의 ESLint(kriedombu-ui/eslint 포함 · 앱 설정 그대로) · 덮기 검사(잴 폴더 checkDirs 안 파일만 — hook stop과 같은 풀이 · 결함 F16). 걸리면 종료 2(표준 오류가 에이전트에게)
//   hook stop   Claude Code Stop — check 전체 · render(package.json "kriedombu-ui".render.paths 또는 KUI_RENDER_URLS · 준비 모듈 render.setup). 걸리면 종료 2(끝내지 못함)
//               잴 서버는 이 앱의 것만(appServer — 떠 있는 이 앱의 next dev(.next/dev/lock) · 없으면 next build → 빈 포트 next start).
//               render.env(이름 → 글)는 그 next build · next start에 함께 넘김 — 검토 · 시험 빌드에서만 로그인을 여는 앱(결정 159)
//               옛 render.baseURL은 쓰지 않는다 — 그 주소에 떠 있는 서버가 이 앱인지 알 수 없다(D10 ⑥ 둘째 묶음 #7 · 결정 137)
// 판정 자료는 패키지의 것(dist/lint · 레포에서는 components/lint 원본) — 린트 · 조립 측정기와 같은 곳
// 훅 형식: Claude Code hooks 문서(code.claude.com/docs/en/hooks) — 표준 입력 JSON의 tool_input.file_path · stop_hook_active, 종료 2 = 표준 오류를 되돌림
import { spawn, spawnSync } from "node:child_process"
import { createHash } from "node:crypto"
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  statSync,
  writeFileSync,
} from "node:fs"
import { createRequire } from "node:module"
import net from "node:net"
import os from "node:os"
import path from "node:path"
import { pathToFileURL } from "node:url"

import { diskPath } from "./disk-path.mjs"

const PKG_ROOT = path.resolve(import.meta.dirname, "..")
// 레포(원본이 있음)에서는 원본 .ts를, 묶음에서는 dist를 — Node는 node_modules 밖의 .ts만 형을 지우고 돈다
const SRC = existsSync(path.join(PKG_ROOT, "components/lint/overrides.ts"))
const at = (rel) =>
  pathToFileURL(
    path.join(PKG_ROOT, SRC ? `components/${rel}.ts` : `dist/${rel}.js`)
  ).href
const NAMES = JSON.parse(
  readFileSync(
    path.join(PKG_ROOT, SRC ? "components" : "dist", "lint/kui-names.json"),
    "utf8"
  )
)
const SOURCE = /\.(css|tsx|ts|jsx|js|mjs|cjs|mts|cts)$/
const SKIP =
  /(^|\/)(node_modules|\.next|\.next-review|dist|out|build|coverage|\.git)(\/|$)/
const DEFAULT_DIRS = ["app", "src", "components", "lib", "hooks"]

function filesUnder(root, targets) {
  const out = []
  const go = (p) => {
    if (SKIP.test(path.relative(root, p))) return
    const st = statSync(p)
    if (st.isDirectory())
      for (const n of readdirSync(p).sort()) go(path.join(p, n))
    else if (SOURCE.test(p)) out.push(p)
  }
  for (const t of targets) {
    // 인자가 다른 표기(NFC)의 절대 경로여도 루트와 같은 표기로(결정 158)
    const p = diskPath(path.resolve(root, t))
    if (existsSync(p)) go(p)
  }
  return out
}

/** HeroUI 클래스 이름 — 앱에 깔린 @heroui/styles(없으면 패키지에서 닿는 것)의 CSS */
async function heroClasses(root) {
  const { mask } = await import(at("lint/source-text"))
  let dir = path.join(root, "node_modules/@heroui/styles/dist")
  if (!existsSync(dir))
    try {
      dir = path.join(
        path.dirname(
          createRequire(import.meta.url).resolve("@heroui/styles/package.json")
        ),
        "dist"
      )
    } catch {
      return new Set()
    }
  const out = new Set()
  for (const d of ["components", "themes", "utilities", "variants"]) {
    const sub = path.join(dir, d)
    if (!existsSync(sub)) continue
    for (const f of filesUnder(sub, ["."]).filter((x) => x.endsWith(".css")))
      for (const m of mask(readFileSync(f, "utf8")).matchAll(
        /\.(-?[_a-zA-Z][\w-]*)/g
      ))
        out.add(m[1])
  }
  for (const k of ["light", "dark"]) out.delete(k)
  return out
}

/** 잴 폴더(hook stop · hook lint 공용 — 결함 F16) — KUI_CHECK_DIRS(쉼표) · package.json "kriedombu-ui".check · 없으면 check의 기본(있는 app · src · components · lib · hooks).
 *  돌려줌: 앱 폴더 기준 상대 경로(「./」 · 끝 「/」 뗌) */
export function checkDirs(root) {
  let conf = []
  if (process.env.KUI_CHECK_DIRS)
    conf = process.env.KUI_CHECK_DIRS.split(",").filter(Boolean)
  else
    try {
      const pkg = JSON.parse(
        readFileSync(path.join(root, "package.json"), "utf8")
      )
      conf = pkg["kriedombu-ui"]?.check ?? []
    } catch {
      // package.json 없음 · 읽지 못함 — 기본 폴더
    }
  const dirs = conf.length
    ? conf
    : DEFAULT_DIRS.filter((d) => existsSync(path.join(root, d)))
  return dirs.map((d) =>
    path.relative(root, path.resolve(root, d)).split(path.sep).join("/")
  )
}
/** 앱 폴더 기준 상대 경로가 잴 폴더(파일 · 폴더) 안인가 */
export const inCheckDirs = (relPath, dirs) => {
  const r = relPath.split(path.sep).join("/")
  return dirs.some((d) => d === "" || r === d || r.startsWith(`${d}/`))
}

/** 덮기 · 장부 · 글꼴 판 — { ok, lines } */
export async function runCheck(args, root = process.cwd()) {
  root = diskPath(root)
  let maxAllow = Infinity
  const targets = []
  for (let i = 0; i < args.length; i++)
    if (args[i] === "--max-allow") maxAllow = Number(args[++i])
    else targets.push(args[i])
  const dirs = targets.length
    ? targets
    : DEFAULT_DIRS.filter((d) => existsSync(path.join(root, d)))
  const files = filesUnder(root, dirs)
  const { findOverrides } = await import(at("lint/overrides"))
  const { commentsOf } = await import(at("lint/source-text"))
  const { ESCAPE } = await import(at("lint/assembly"))
  const rel = (f) => path.relative(root, f).split(path.sep).join("/")
  const texts = files.map((f) => ({
    file: rel(f),
    text: readFileSync(f, "utf8"),
  }))
  const hero = await heroClasses(root)
  const { bad, allowed, plain } = findOverrides(texts, {
    slots: new Set(NAMES.slots),
    hero,
    roles: new Set(NAMES.roles),
  })
  // 뿌리(<html>)에만 묶인 테마 블록(빈틈 G12-6 — components/lint/theme-root.ts)
  const { findRootThemeBlocks } = await import(at("lint/theme-root"))
  const rootThemes = findRootThemeBlocks(texts, new Set(NAMES.roles))
  const lines = []
  let ok = true
  if (bad.length) {
    ok = false
    lines.push(`덮기 검사 실패 ${bad.length}건`)
    for (const b of bad) lines.push(`- ${b.kind} ${b.file}:${b.line} ${b.text}`)
  }
  if (rootThemes.bad.length) {
    ok = false
    lines.push(`테마 블록 검사 실패 ${rootThemes.bad.length}건`)
    for (const b of rootThemes.bad)
      lines.push(`- ${b.file}:${b.line} ${b.text}`)
  }
  // 장부 — 탈출 표기 모두
  const ledger = []
  const noReason = []
  for (const { file, text } of texts)
    for (const c of commentsOf(text, file.endsWith(".css"))) {
      const m = c.text.match(ESCAPE)
      if (!m) continue
      ;(m[2] ? ledger : noReason).push(
        `${file}:${c.line} ${m[1]}${m[2] ? ` — ${m[2]}` : ""}`
      )
    }
  if (noReason.length) {
    ok = false
    lines.push(
      `이유 없는 탈출 ${noReason.length}건 — 「kui-allow 규칙이름: 이유」로 적습니다`,
      ...noReason.map((x) => `- ${x}`)
    )
  }
  if (ledger.length > maxAllow) {
    ok = false
    lines.push(`탈출 ${ledger.length}건이 상한 ${maxAllow}을 넘습니다`)
  }
  // 글꼴 판 — 패키지가 정한 Pretendard 판(peerDependencies)과 앱에 깔린 판
  const want = JSON.parse(
    readFileSync(path.join(PKG_ROOT, "package.json"), "utf8")
  ).peerDependencies?.pretendard
  // 앱 폴더에서 위로 — 모노레포 · 레포 밖 시험 앱도 Node가 찾는 자리와 같게
  let has = null
  for (let d = path.resolve(root); ; d = path.dirname(d)) {
    const f = path.join(d, "node_modules/pretendard/package.json")
    if (existsSync(f)) {
      has = f
      break
    }
    if (path.dirname(d) === d) break
  }
  const got = has ? JSON.parse(readFileSync(has, "utf8")).version : null
  if (want && got !== want) {
    ok = false
    lines.push(
      got
        ? `Pretendard ${got} — kriedombu-ui는 ${want}를 씁니다(pnpm add pretendard@${want})`
        : `Pretendard가 앱에 없습니다 — pnpm add pretendard@${want}(글꼴은 README 5대로 next/font/local로 싣습니다)`
    )
  }
  const byRule = {}
  for (const l of ledger) {
    const r = l.split(" ")[1]
    byRule[r] = (byRule[r] ?? 0) + 1
  }
  lines.push(
    `${ok ? "조립 검사 통과" : "조립 검사 실패"} — ${dirs.join(" · ")} 파일 ${files.length} · 부품 자리 ${NAMES.slots.length} · HeroUI 클래스 ${hero.size} · Pretendard ${got ?? "없음"}${want ? `(요구 ${want})` : ""}`,
    `탈출 장부 ${ledger.length}건${
      ledger.length
        ? ` (${Object.entries(byRule)
            .map(([k, v]) => `${k} ${v}`)
            .join(" · ")})`
        : ""
    }${allowed.length ? ` · 덮기 탈출 ${allowed.length}` : ""}${
      rootThemes.allowed.length
        ? ` · 테마 블록 탈출 ${rootThemes.allowed.length}`
        : ""
    }${
      Object.keys(plain).length
        ? ` · 모양 없는 부품 ${Object.entries(plain)
            .map(([k, v]) => `${k} ×${v}`)
            .join(" · ")}`
        : ""
    }`,
    ...ledger.map((x) => `  · ${x}`)
  )
  return { ok, lines }
}

/** 앱에서 닿는 playwright(없으면 @playwright/test) */
async function playwrightOf(root) {
  const req = createRequire(path.join(root, "package.json"))
  for (const n of ["playwright", "@playwright/test"])
    try {
      // require로 찾은 자리는 CJS — 이름은 default 아래에 있다
      const m = await import(pathToFileURL(req.resolve(n)).href)
      return m.chromium ? m : m.default
    } catch {}
  throw new Error(
    "render — 앱에 playwright가 없습니다(pnpm add -D playwright · pnpm exec playwright install chromium)"
  )
}

/** 주소마다 그린 쪽 검사 — { ok, lines, unreachable } */
export async function runRender(args, root = process.cwd()) {
  root = diskPath(root)
  const urls = []
  const options = {}
  let setup = null
  for (let i = 0; i < args.length; i++) {
    const a = args[i]
    if (a === "--max-primary") options.maxPrimary = Number(args[++i])
    else if (a === "--allow") (options.allowNested ??= []).push(args[++i])
    else if (a === "--no-font") options.font = false
    else if (a === "--font") options.font = args[++i]
    else if (a === "--setup") setup = args[++i]
    else urls.push(a)
  }
  if (!urls.length) throw new Error("render — 잴 주소가 없습니다")
  let prepare = null
  if (setup) {
    const file = path.resolve(root, setup)
    if (!existsSync(file))
      throw new Error(`render — 준비 모듈이 없습니다: ${setup}`)
    const m = await import(pathToFileURL(file).href)
    prepare = m.default ?? m.setup
    if (typeof prepare !== "function")
      throw new Error(
        `render — 준비 모듈 ${setup}이 함수를 내보내지 않습니다(export default async (page, { baseURL }) => …)`
      )
  }
  const { checkRender } = await import(at("testing/index"))
  const pw = await playwrightOf(root)
  const browser = await pw.chromium.launch()
  const lines = []
  let ok = true
  const unreachable = []
  try {
    const page = await browser.newPage()
    if (prepare) {
      const baseURL = new URL(urls[0]).origin
      try {
        await prepare(page, { baseURL })
      } catch (e) {
        throw new Error(
          `render — 준비 모듈 ${setup}이 실패했습니다: ${String(e?.message ?? e).split("\n")[0]}`
        )
      }
    }
    for (const url of urls) {
      try {
        await page.goto(url, { waitUntil: "load" })
      } catch (e) {
        unreachable.push(`${url} — ${String(e.message).split("\n")[0]}`)
        continue
      }
      const r = await checkRender(page, options)
      if (r.violations.length) {
        ok = false
        lines.push(
          `${url} — ${r.violations.length}건`,
          ...r.violations.map((v) => `- ${v}`)
        )
      } else
        lines.push(
          `${url} — 통과(표면 ${r.surfaces} · 주 동작 ${r.primary.map((p) => p.count).join("/")} · 모서리 ${Object.keys(r.radii).join(" ") || "없음"}${r.font ? ` · 글꼴 ${r.font.body}` : ""})`
        )
    }
  } finally {
    await browser.close()
  }
  return { ok, lines, unreachable }
}

const stdin = async () => {
  let s = ""
  for await (const c of process.stdin) s += c
  try {
    return JSON.parse(s || "{}")
  } catch {
    return {}
  }
}

/** 훅의 프로젝트 폴더 — Claude Code가 넘긴 표기(NFC)가 아니라 디스크 표기로(결정 158 · bin/disk-path.mjs) */
const projectRoot = (input) =>
  diskPath(process.env.CLAUDE_PROJECT_DIR || input.cwd || process.cwd())

/** PostToolUse — 고친 파일 하나 */
async function hookLint() {
  const input = await stdin()
  const root = projectRoot(input)
  const file = input.tool_input?.file_path
  if (!file || !SOURCE.test(file)) return 0
  // 고친 파일도 루트와 같은 디스크 표기로 — 표기가 섞이면 path.relative가 「..」로 빠져 조용히 건너뛴다(결정 158)
  const abs = diskPath(path.resolve(root, file))
  const relPath = path.relative(root, abs)
  if (relPath.startsWith("..") || SKIP.test(relPath) || !existsSync(abs))
    return 0
  const out = []
  if (!abs.endsWith(".css")) {
    const req = createRequire(path.join(root, "package.json"))
    const { ESLint } = await import(pathToFileURL(req.resolve("eslint")).href)
    const eslint = new ESLint({ cwd: root })
    if (!(await eslint.isPathIgnored(abs))) {
      const results = await eslint.lintFiles([abs])
      if (results.some((r) => r.errorCount + r.warningCount)) {
        const fmt = await eslint.loadFormatter("stylish")
        out.push(String(await fmt.format(results)).trim())
      }
    }
  }
  // 조립 검사는 잴 폴더 안 파일만(hook stop과 같은 풀이 — 결함 F16: 시험 스크립트의 [data-slot=…] 선택자를 「안쪽 부름」으로 봄) · ESLint는 앱 설정 그대로
  if (inCheckDirs(relPath, checkDirs(root))) {
    const c = await runCheck([relPath], root)
    if (!c.ok)
      out.push(...c.lines.filter((l) => !/^(조립 검사|탈출 장부|  · )/.test(l)))
  }
  if (!out.length) return 0
  console.error(
    `kriedombu-ui 조립 검사 — ${relPath}를 고칩니다(메시지마다 대신 쓸 부품이 있습니다)\n${out.join("\n")}`
  )
  return 2
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const alive = (pid) => {
  try {
    process.kill(pid, 0)
    return true
  } catch (e) {
    return e.code === "EPERM"
  }
}
const answers = async (url) => {
  try {
    await fetch(url, { signal: AbortSignal.timeout(3000) })
    return true
  } catch {
    return false
  }
}
const freePort = () =>
  new Promise((ok, no) => {
    const srv = net.createServer()
    srv.on("error", no)
    srv.listen(0, "127.0.0.1", () => {
      const { port } = srv.address()
      srv.close(() => ok(port))
    })
  })
/** 앱 폴더의 next 실행 파일 */
const nextBin = (root) =>
  createRequire(path.join(root, "package.json")).resolve("next/dist/bin/next")

/** 그린 쪽을 잴 서버 — 이 앱의 것만(D10 ⑥ 둘째 묶음 #7 — localhost:3000에 떠 있던 남의 서버를 재 거짓 위반으로 막음 · 꺼져 있으면 재지 않고 통과).
 *  ① 이 앱의 next dev가 떠 있으면 그것 — next dev가 .next/dev/lock에 적는 appUrl · pid(Next 16 문서 guides/ai-agents 「Runtime visibility」)
 *  ② 없으면 next build → 빈 포트(127.0.0.1) next start — next dev와 next build는 출력 폴더가 달라 함께 돌아도 된다(Next 16 cli/next)
 *  돌려줌: { base, how, stop() } 또는 { error, tail } */
export async function appServer(root, { log = () => {}, env = {} } = {}) {
  root = diskPath(root)
  // render.env — 훅이 띄우는 next build · next start에 함께 넘길 환경(검토 · 시험 빌드에서만 로그인을 여는 앱 — 어드민 D11 · 결정 159).
  //   Playwright webServer.env와 같은 꼴 · NEXT_PUBLIC_*은 빌드 때 박히므로 빌드와 시작에 같은 값을 넘긴다. 떠 있는 next dev는 그 서버 그대로 쓴다
  const bad = Object.entries(env ?? {}).filter(
    ([k, v]) => !/^[A-Za-z_][A-Za-z0-9_]*$/.test(k) || typeof v !== "string"
  )
  if (
    env === null ||
    typeof env !== "object" ||
    Array.isArray(env) ||
    bad.length
  )
    return {
      config: true,
      error: `package.json "kriedombu-ui".render.env는 { 이름: "글" } 꼴이어야 합니다${bad.length ? ` — ${bad.map(([k]) => k).join(" · ")}` : ""}`,
    }
  const runEnv = { ...process.env, NEXT_TELEMETRY_DISABLED: "1", ...env }
  const envNote = Object.keys(env).length
    ? ` · 환경 ${Object.entries(env)
        .map(([k, v]) => `${k}=${v}`)
        .join(" ")}`
    : ""
  try {
    const info = JSON.parse(
      readFileSync(path.join(root, ".next/dev/lock"), "utf8")
    )
    if (info?.appUrl && alive(info.pid) && (await answers(info.appUrl)))
      return {
        base: info.appUrl,
        how: `이 앱의 next dev(pid ${info.pid})`,
        stop: async () => {},
      }
  } catch {
    // lock 없음 · 읽지 못함 — 스스로 띄운다
  }
  let bin
  try {
    bin = nextBin(root)
  } catch {
    return {
      error:
        "next를 찾지 못했습니다 — 앱에 next가 깔려 있어야 그린 쪽을 잽니다",
    }
  }
  log(`render — 이 앱을 next build로 빌드합니다${envNote}`)
  const b = spawnSync(process.execPath, [bin, "build"], {
    cwd: root,
    encoding: "utf8",
    env: runEnv,
    maxBuffer: 1 << 26,
  })
  if (b.status !== 0) {
    // 전체 출력은 파일로 — 훅 출력은 끝 몇 줄만 보여 원인을 가르기 어렵다(사용자 웹 D11 · 결정 158)
    const logFile = path.join(
      os.tmpdir(),
      "kriedombu-ui",
      `next-build-${createHash("sha256").update(root).digest("hex").slice(0, 12)}.log`
    )
    try {
      mkdirSync(path.dirname(logFile), { recursive: true })
      writeFileSync(logFile, `${root}\n${b.stdout ?? ""}${b.stderr ?? ""}`)
    } catch {
      // 남기지 못해도 실패 줄은 그대로
    }
    return {
      error: `next build 실패(종료 ${b.status}) — 빌드가 되어야 끝낼 수 있습니다 · 전체 출력 ${logFile}`,
      tail: `${b.stdout ?? ""}${b.stderr ?? ""}`
        .split("\n")
        .filter((l) => l.trim() && !/^\s+at /.test(l))
        .slice(-15),
    }
  }
  const port = await freePort()
  const child = spawn(
    process.execPath,
    [bin, "start", "-p", String(port), "-H", "127.0.0.1"],
    {
      cwd: root,
      detached: true,
      stdio: "ignore",
      env: runEnv,
    }
  )
  const stop = async () => {
    try {
      process.kill(-child.pid, "SIGTERM")
    } catch {
      // 이미 끝남
    }
    await sleep(300)
  }
  const base = `http://127.0.0.1:${port}`
  for (let i = 0; i < 120; i++) {
    if (await answers(base))
      return { base, how: `next build · next start(${port})${envNote}`, stop }
    if (child.exitCode !== null) break
    await sleep(500)
  }
  await stop()
  return { error: "next start가 60초 안에 응답하지 않았습니다" }
}

/** Stop — 앱 전체 check · 그린 쪽 render. 못 잰 render는 통과로 두지 않는다 — 한 번 막고, 이미 Stop 훅으로 이어 가는 중(stop_hook_active)이면
 *  막지 않고 표준 출력에 남긴다(Claude Code hooks 문서 — 풀리지 않을 조건으로 끝없이 막지 않게) */
async function hookStop() {
  const input = await stdin()
  const root = projectRoot(input)
  const out = []
  const unmeasured = []
  const pkg = JSON.parse(readFileSync(path.join(root, "package.json"), "utf8"))
  // 잴 폴더 — checkDirs(hook lint와 같은 풀이)
  const c = await runCheck(checkDirs(root), root)
  if (!c.ok) out.push(...c.lines)
  const conf = pkg["kriedombu-ui"]?.render
  let urls = []
  let server = null
  if (process.env.KUI_RENDER_URLS)
    // 부른 이가 주소를 준 것 — 그 서버가 이 앱인지는 부른 이가 책임진다
    urls = process.env.KUI_RENDER_URLS.split(/[\s,]+/).filter(Boolean)
  else if (conf?.paths?.length) {
    server = await appServer(root, {
      log: (m) => console.log(m),
      env: conf.env ?? {},
    })
    if (server.error) {
      if (server.config || /^next build 실패/.test(server.error))
        out.push(server.error, ...(server.tail ?? []).map((l) => `  ${l}`))
      else unmeasured.push(server.error)
    } else {
      console.log(`render — ${server.how}`)
      urls = conf.paths.map((p) => new URL(p, server.base).href)
    }
  }
  try {
    if (urls.length) {
      const r = await runRender(
        [
          ...urls,
          ...(conf?.args ?? []),
          ...(conf?.setup ? ["--setup", conf.setup] : []),
        ],
        root
      )
      if (!r.ok) out.push(...r.lines.filter((l) => !/ — 통과/.test(l)))
      unmeasured.push(...r.unreachable)
    }
  } catch (e) {
    unmeasured.push(String(e?.message ?? e).split("\n")[0])
  } finally {
    await server?.stop?.()
  }
  if (unmeasured.length) {
    const line = `render를 재지 못했습니다: ${unmeasured.join(" · ")}`
    if (input.stop_hook_active)
      console.log(`${line} — 이미 Stop 훅으로 이어 가는 중이라 막지 않음`)
    else out.push(`${line} — 서버 · playwright를 확인한 뒤 다시 끝냅니다`)
  }
  if (!out.length) return 0
  console.error(
    `kriedombu-ui 조립 검사가 걸려 끝내지 못합니다 — 고친 뒤 다시 끝냅니다\n${out.join("\n")}`
  )
  return 2
}

export async function hook(kind) {
  if (kind === "lint") return hookLint()
  if (kind === "stop") return hookStop()
  throw new Error("hook — lint · stop 가운데 하나")
}
