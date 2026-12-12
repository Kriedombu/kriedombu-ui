// 컴포지션 비교 실험 준비(액션플랜 D10 ⑥) — 조건마다 ① 그 커밋의 패키지 파일(tgz) ② 그 패키지 파일을 설치한 빈 앱 원본 ③ 빈 앱 확인(lint · build)
//   node scripts/assembly-trial/prepare.mjs pack <조건>     git archive <커밋> → pnpm install(오프라인 먼저) → pnpm pack → packs/<조건>.tgz
//   node scripts/assembly-trial/prepare.mjs app <조건>      빈 앱 원본 apps/<조건>/ 쓰기 → pnpm install
//   node scripts/assembly-trial/prepare.mjs verify <조건>   빈 앱 원본에서 lint · build(원시 종료 코드) → apps/<조건>/.trial/verify.json
//   node scripts/assembly-trial/prepare.mjs all             빠진 것만 차례로(run.mjs가 처음에 호출한다)
//   node scripts/assembly-trial/prepare.mjs status          조건마다 무엇이 끝났는가
// 빈 앱 = 웹 보일러플레이트(conditions.mjs BASE — 읽기만)의 도구 설정(tsconfig · eslint 바탕 · prettier · next.config 헤더 · .gitignore ·
// pnpm-workspace)에서 화면 · 데모 · 프리셋 · 검토 바 · 목 API · 검사 스크립트를 제거한 「새 앱 첫날」 + 그 조건 README 1-5절의 설치 형식
// (패키지 · 피어 · postcss · 앱 CSS · 루트 레이아웃) + README가 켜라고 적은 장치(12 린트 · 15 훅 · 16 AGENTS.md — conditions.mjs enable)
import { execFileSync, spawnSync } from "node:child_process"
import { createHash } from "node:crypto"
import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  renameSync,
  rmSync,
  writeFileSync,
} from "node:fs"
import path from "node:path"

import { cmdArgs, extractTar } from "../../bin/platform.mjs"
import { BASE, CONDITIONS, PATHS, REPO, byId } from "./conditions.mjs"

const sh = (cmd, args, opts = {}) =>
  spawnSync(...cmdArgs(cmd, args, { stdio: "inherit", ...opts })).status
const must = (code, what) => {
  if (code !== 0) throw new Error(`${what} — 종료 코드 ${code}`)
}
const ENV = { ...process.env, NEXT_TELEMETRY_DISABLED: "1", CI: "1" }

export const packFile = (id) => path.join(PATHS.packs, `${id}.tgz`)
export const packDir = (id) => path.join(PATHS.packs, id, "package")
export const appDir = (id) => path.join(PATHS.apps, id)
const verifyFile = (id) => path.join(appDir(id), ".trial", "verify.json")

function baseRepo() {
  for (const r of [BASE.repo, BASE.repoFallback])
    if (existsSync(path.join(r, ".git"))) return r
  throw new Error(
    `웹 보일러플레이트를 찾지 못했다 — ${BASE.repo} · ${BASE.repoFallback}`
  )
}
/** 보일러플레이트 파일 하나(읽기만 — git show) */
const fromBase = (file, enc = "utf8") =>
  execFileSync("git", ["-C", baseRepo(), "show", `${BASE.ref}:${file}`], {
    encoding: enc === "buffer" ? undefined : enc,
    maxBuffer: 1 << 26,
  })

// ── ① 패키지 파일 ──
export function pack(id) {
  const c = byId(id)
  const src = path.join(PATHS.work, `src-${id}`)
  rmSync(src, { recursive: true, force: true })
  mkdirSync(src, { recursive: true })
  mkdirSync(PATHS.packs, { recursive: true })
  mkdirSync(PATHS.contracts, { recursive: true })
  console.log(`[pack ${id}] git archive ${c.commit} → ${src}`)
  must(
    sh("sh", [
      "-c",
      `git -C "${REPO}" archive --format=tar "${c.commit}" | tar -x -C "${src}"`,
    ]),
    "git archive"
  )
  writeFileSync(
    path.join(PATHS.contracts, `${id}.yaml`),
    readFileSync(path.join(src, "contract/openapi.yaml"))
  )
  console.log(`[pack ${id}] pnpm install(오프라인 먼저)`)
  let code = sh("pnpm", ["install", "--frozen-lockfile", "--offline"], {
    cwd: src,
    env: ENV,
  })
  if (code !== 0)
    code = sh("pnpm", ["install", "--frozen-lockfile", "--prefer-offline"], {
      cwd: src,
      env: ENV,
    })
  must(code, "pnpm install(묶음 원본)")
  console.log(`[pack ${id}] pnpm pack`)
  const out = path.join(PATHS.work, `out-${id}`)
  rmSync(out, { recursive: true, force: true })
  mkdirSync(out, { recursive: true })
  must(
    sh("pnpm", ["pack", "--pack-destination", out], { cwd: src, env: ENV }),
    "pnpm pack"
  )
  const tgz = readdirSync(out).find((f) => f.endsWith(".tgz"))
  if (!tgz) throw new Error("tgz가 없다")
  renameSync(path.join(out, tgz), packFile(id))
  const buf = readFileSync(packFile(id))
  const pkg = JSON.parse(readFileSync(path.join(src, "package.json"), "utf8"))
  rmSync(path.join(PATHS.packs, id), { recursive: true, force: true })
  mkdirSync(path.join(PATHS.packs, id), { recursive: true })
  must(
    extractTar(packFile(id), path.join(PATHS.packs, id), { gzip: true }).status,
    "tar -x(묶음 풀기)"
  )
  writeFileSync(
    path.join(PATHS.packs, `${id}.json`),
    JSON.stringify(
      {
        id,
        commit: c.commit,
        fullCommit: execFileSync("git", ["-C", REPO, "rev-parse", c.commit], {
          encoding: "utf8",
        }).trim(),
        version: pkg.version,
        file: tgz,
        bytes: buf.length,
        sha256: createHash("sha256").update(buf).digest("hex"),
        madeAt: new Date().toISOString(),
      },
      null,
      2
    ) + "\n"
  )
  rmSync(src, { recursive: true, force: true })
  rmSync(out, { recursive: true, force: true })
  console.log(`[pack ${id}] ${packFile(id)} (${pkg.version})`)
}

// ── ② 빈 앱 원본 ──
/** README 1절의 설치 줄 — `pnpm add kriedombu-ui@… 이름@판 …` · `pnpm add -D …` */
// h — 번호 섹션 제목: 옛 README(0.7.0까지)는 「### n. 」 · 새 형식(결정 196)은 docs/getting-started.md 「## n. 」
export function readmeInstall(readme, h = "###") {
  const sec =
    readme
      .split(new RegExp(`^${h} 1\\. `, "m"))[1]
      ?.split(new RegExp(`^${h} 2\\. `, "m"))[0] ?? ""
  const deps = {}
  const dev = {}
  for (const line of sec.split("\n")) {
    const m = line.match(/^pnpm add (-D )?(.+)$/)
    if (!m) continue
    for (const spec of m[2].trim().split(/\s+/)) {
      const at = spec.lastIndexOf("@")
      const name = spec.slice(0, at)
      if (name === "kriedombu-ui" || spec.startsWith("kriedombu-ui@")) continue
      ;(m[1] ? dev : deps)[name] = spec.slice(at + 1)
    }
  }
  if (!deps.next || !deps.react)
    throw new Error("README 1절 설치 줄을 읽지 못했다")
  return { deps, dev }
}

const NEXT_AGENTS_END = "<!-- END:nextjs-agent-rules -->"

function layoutFile(font) {
  const local = font === "local"
  return `import type { Metadata } from "next"
${local ? 'import localFont from "next/font/local"\n' : 'import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css"\n'}import "./globals.css"
import {
  LeaveGuard,
  ThemeConfigProvider,
  ThemeScript,
  Toaster,
} from "kriedombu-ui"
import { NextRouter, RouteAnnouncer } from "kriedombu-ui/next"

import { THEME_CONFIG } from "@/lib/theme-config"
${
  local
    ? `
const pretendard = localFont({
  src: "../node_modules/pretendard/dist/web/variable/woff2/PretendardVariable.woff2",
  weight: "45 920",
  variable: "--kui-font-body",
})
`
    : ""
}
export const metadata: Metadata = {
  title: "새 앱",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="ko"
      data-theme="light"
      data-density="compact"
      data-radius="up"
      className=${local ? "{`light ${pretendard.variable}`}" : '"light"'}
      suppressHydrationWarning
    >
      <head>
        <ThemeScript config={THEME_CONFIG} />
      </head>
      <body>
        <NextRouter>
          <ThemeConfigProvider config={THEME_CONFIG}>
            {children}
            <RouteAnnouncer />
            <Toaster />
            <LeaveGuard />
          </ThemeConfigProvider>
        </NextRouter>
      </body>
    </html>
  )
}
`
}

const PAGE = `export default function Home() {
  return <p>새 앱입니다.</p>
}
`
const THEME_CONFIG = `import type { ThemeConfig } from "kriedombu-ui"

export const THEME_CONFIG: ThemeConfig = {
  storageKey: "theme",
  colors: { light: "#ffffff", dark: "#101319" },
}
`
const NEXT_CONFIG = `import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  poweredByHeader: false,
  experimental: { mcpServer: false },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          {
            key: "Content-Security-Policy",
            value:
              "frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'",
          },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
    ]
  },
}

export default nextConfig
`
/** README 12절(컴포지션 린트)의 내보내는 형식 — 지금 버전(HEAD) README에서 읽는다(D10 ⑥ 고침 1: 이름 붙여 내보내는 형식. 직접 쓴 우회 없음).
 *  옛 조건(S1-S4)의 README 12는 익명 형식(`export default [...]` — eslint-config-next 경고 1)이지만 빈 앱은 조건마다 같은 형식으로 둔다
 *  (조건 사이 차이 = 그 버전 패키지와 장치 켜기만 — 권고 기록 D10 ⑥) */
function lintExport() {
  const readme = readFileSync(path.join(REPO, "README.md"), "utf8")
  const sec = readme.split(/^### 12\. /m)[1]?.split(/^### /m)[0] ?? ""
  const code = sec.match(/```js\n([\s\S]*?)\n```/)?.[1]
  const tail = code
    ?.split("\n")
    .filter((l) => !/^import\s/.test(l))
    .join("\n")
    .trim()
  if (!tail?.includes("...kuiLint") || !tail.includes("appConfig"))
    throw new Error("README 12절 린트 코드 예를 읽지 못했다")
  return tail.replaceAll("appConfig", "eslintConfig")
}
function eslintConfig(lint) {
  return `import { defineConfig, globalIgnores } from "eslint/config"
import nextVitals from "eslint-config-next/core-web-vitals"
import nextTs from "eslint-config-next/typescript"
import globals from "globals"
${lint ? 'import { kuiLint } from "kriedombu-ui/eslint"\n' : ""}
const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    files: ["**/*.mjs"],
    languageOptions: { globals: { ...globals.node, ...globals.browser } },
    rules: { "no-undef": "error" },
  },
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts"]),
])

${lint ? lintExport() : "export default eslintConfig"}
`
}
const GLOBALS_CSS = `@import "kriedombu-ui/layers.css";
@import "@heroui/styles";
@import "kriedombu-ui/styles.css";
@import "kriedombu-ui/theme/darren-web.css";
`

/** 빈 앱 원본의 파일 목록(경로 → 글 · Buffer) — 테스트가 바이트를 대조할 수 있게 함수로 */
export function appFiles(id) {
  const c = byId(id)
  const pkgDir = packDir(id)
  // 설치 섹션이 있는 문서 — 새 형식(결정 196)은 docs/getting-started.md 「## n. 」 · 이전 버전은 README 「### n. 」
  const newDoc = existsSync(path.join(pkgDir, "docs/getting-started.md"))
  const h = newDoc ? "##" : "###"
  const readme = readFileSync(
    path.join(pkgDir, newDoc ? "docs/getting-started.md" : "README.md"),
    "utf8"
  )
  const { deps, dev } = readmeInstall(readme, h)
  // 5절의 글꼴 형식을 그 버전 문서에서 확인 — 조건 표와 어긋나면 멈춘다
  const local = /next\/font\/local/.test(
    readme
      .split(new RegExp(`^${h} 5\\. `, "m"))[1]
      ?.split(new RegExp(`^${h} `, "m"))[0] ?? ""
  )
  if (local !== (c.enable.font === "local"))
    throw new Error(
      `${id}: README 5절 글꼴 형식이 조건 표(${c.enable.font})와 다르다`
    )
  if (deps.next !== c.next)
    throw new Error(`${id}: README 1절 next ${deps.next} ≠ 조건 표 ${c.next}`)
  const has = (p) => existsSync(path.join(pkgDir, p))
  if (c.enable.lint !== has("dist/lint/index.js"))
    throw new Error(`${id}: 묶음의 kriedombu-ui/eslint 유무가 조건 표와 다르다`)
  if (c.enable.hooks !== has("dist/lint/claude-settings.json"))
    throw new Error(
      `${id}: 묶음의 claude-settings.json 유무가 조건 표와 다르다`
    )
  if (c.enable.agents !== has("dist/manifest/AGENTS.md"))
    throw new Error(`${id}: 묶음의 AGENTS.md 데모 유무가 조건 표와 다르다`)

  const basePkg = JSON.parse(fromBase("package.json"))
  const pick = (names) =>
    Object.fromEntries(names.map((n) => [n, basePkg.devDependencies[n]]))
  const pkg = {
    name: "new-app",
    version: "0.0.1",
    type: "module",
    private: true,
    scripts: {
      dev: "next dev -p 3000",
      build: "next build",
      start: "next start",
      lint: "eslint --max-warnings 0",
      typecheck: "next typegen && tsc --noEmit",
      format: 'prettier --write "**/*.{ts,tsx,mjs}"',
      "format:check": 'prettier --check "**/*.{ts,tsx,mjs}"',
    },
    dependencies: Object.fromEntries(
      Object.entries({
        "kriedombu-ui": `file:${packFile(id)}`,
        ...deps,
        cn: basePkg.dependencies.cn,
      }).sort(([a], [b]) => a.localeCompare(b))
    ),
    devDependencies: Object.fromEntries(
      Object.entries({
        ...pick([
          "@types/node",
          "@types/react",
          "@types/react-dom",
          "eslint",
          "globals",
          "playwright",
          "prettier",
          "prettier-plugin-tailwindcss",
          "typescript",
        ]),
        "eslint-config-next": c.next,
        ...dev,
      }).sort(([a], [b]) => a.localeCompare(b))
    ),
  }
  // README 15 — Stop 훅의 check 폴더 · render 주소(첫날 앱의 주소는 / 하나)
  if (c.enable.hooks)
    pkg["kriedombu-ui"] = {
      render: { baseURL: "http://localhost:3000", paths: ["/"] },
    }

  let agents = fromBase("AGENTS.md")
  if (!agents.includes(NEXT_AGENTS_END))
    throw new Error("보일러플레이트 AGENTS.md에 Next 블록이 없다")
  if (c.enable.agents)
    agents +=
      "\n" + readFileSync(path.join(pkgDir, "dist/manifest/AGENTS.md"), "utf8")

  // pnpm-workspace — 보일러플레이트 것(README 3 overrides 포함). next 16.5 줄은 이 레포처럼 출시 나이 예외(pnpm 11 minimumReleaseAge)
  let ws = fromBase("pnpm-workspace.yaml")
  if (!ws.includes('"@adobe/react-spectrum": "3.47.5"'))
    throw new Error(
      "보일러플레이트 pnpm-workspace.yaml에 README 3 overrides가 없다"
    )
  const repoWs = readFileSync(path.join(REPO, "pnpm-workspace.yaml"), "utf8")
  const excl = repoWs.match(/minimumReleaseAgeExclude:\n((?:\s+- .+\n?)+)/)
  if (c.next === "16.5.0" && excl)
    ws += `\nminimumReleaseAgeExclude:\n${excl[1]}`

  const files = {
    "package.json": JSON.stringify(pkg, null, 2) + "\n",
    "pnpm-workspace.yaml": ws,
    "tsconfig.json": fromBase("tsconfig.json"),
    ".gitignore": fromBase(".gitignore"),
    ".prettierrc": fromBase(".prettierrc"),
    ".prettierignore": fromBase(".prettierignore"),
    "postcss.config.mjs": fromBase("postcss.config.mjs"),
    "next.config.ts": NEXT_CONFIG,
    "eslint.config.mjs": eslintConfig(c.enable.lint),
    "AGENTS.md": agents,
    "CLAUDE.md": "@AGENTS.md\n",
    "app/favicon.ico": fromBase("app/favicon.ico", "buffer"),
    "app/globals.css": GLOBALS_CSS,
    "app/layout.tsx": layoutFile(c.enable.font),
    "app/page.tsx": PAGE,
    "lib/theme-config.ts": THEME_CONFIG,
    "lib/utils.ts": fromBase("lib/utils.ts"),
  }
  if (c.enable.hooks)
    files[".claude/settings.json"] = readFileSync(
      path.join(pkgDir, "dist/lint/claude-settings.json"),
      "utf8"
    )
  return files
}

export function app(id) {
  if (!existsSync(packFile(id)))
    throw new Error(`${id} 묶음이 없다 — pack 먼저`)
  const dir = appDir(id)
  rmSync(dir, { recursive: true, force: true })
  mkdirSync(dir, { recursive: true })
  const files = appFiles(id)
  for (const [rel, body] of Object.entries(files)) {
    mkdirSync(path.dirname(path.join(dir, rel)), { recursive: true })
    writeFileSync(path.join(dir, rel), body)
  }
  mkdirSync(path.join(dir, ".trial"), { recursive: true })
  writeFileSync(
    path.join(dir, ".trial", "files.json"),
    JSON.stringify(Object.keys(files).sort(), null, 2) + "\n"
  )
  console.log(
    `[app ${id}] ${Object.keys(files).length}파일 → ${dir} · pnpm install`
  )
  must(
    sh("pnpm", ["install", "--prefer-offline"], { cwd: dir, env: ENV }),
    "pnpm install(빈 앱)"
  )
}

// ── ③ 확인 ──
/** 확인이 남긴 것(.next · next-env.d.ts · tsconfig.tsbuildinfo · 빈 cache 등)을 지워 첫날 형태로 — 맨 위 자리만 본다 */
function clean(dir) {
  const keep = new Set([
    "node_modules",
    "pnpm-lock.yaml",
    ".trial",
    ...JSON.parse(
      readFileSync(path.join(dir, ".trial", "files.json"), "utf8")
    ).map((f) => f.split("/")[0]),
  ])
  const removed = []
  for (const name of readdirSync(dir))
    if (!keep.has(name)) {
      rmSync(path.join(dir, name), { recursive: true, force: true })
      removed.push(name)
    }
  return removed
}

export function verify(id) {
  const dir = appDir(id)
  const r = { id, at: new Date().toISOString() }
  const t0 = Date.now()
  r.installOffline = sh("pnpm", ["install", "--frozen-lockfile", "--offline"], {
    cwd: dir,
    env: ENV,
  })
  r.lint = sh("pnpm", ["lint"], { cwd: dir, env: ENV })
  r.typecheck = sh("pnpm", ["typecheck"], { cwd: dir, env: ENV })
  rmSync(path.join(dir, ".next"), { recursive: true, force: true })
  r.build = sh("pnpm", ["build"], { cwd: dir, env: ENV })
  r.removed = clean(dir)
  r.seconds = Math.round((Date.now() - t0) / 1000)
  r.ok =
    r.installOffline === 0 && r.lint === 0 && r.typecheck === 0 && r.build === 0
  mkdirSync(path.dirname(verifyFile(id)), { recursive: true })
  writeFileSync(verifyFile(id), JSON.stringify(r, null, 2) + "\n")
  console.log(`[verify ${id}] ${JSON.stringify(r)}`)
  return r
}

export function status() {
  return CONDITIONS.map((c) => {
    const v = existsSync(verifyFile(c.id))
      ? JSON.parse(readFileSync(verifyFile(c.id), "utf8"))
      : null
    return {
      id: c.id,
      pack: existsSync(packFile(c.id)),
      app: existsSync(path.join(appDir(c.id), "node_modules")),
      verified: v?.ok ?? false,
    }
  })
}

export function all() {
  for (const s of status()) {
    if (!s.pack) pack(s.id)
    if (!s.pack || !s.app) app(s.id)
    if (!s.verified && !verify(s.id).ok)
      throw new Error(`${s.id} 빈 앱 확인 실패 — ${verifyFile(s.id)}`)
  }
}

if (import.meta.main) {
  const [cmd, id] = process.argv.slice(2)
  try {
    if (cmd === "pack") pack(id)
    else if (cmd === "app") app(id)
    else if (cmd === "verify") process.exitCode = verify(id).ok ? 0 : 1
    else if (cmd === "all") all()
    else if (cmd === "status") console.table(status())
    else {
      console.error("사용법: prepare.mjs pack|app|verify <조건> · all · status")
      process.exitCode = 2
    }
  } catch (e) {
    console.error(String(e?.message ?? e))
    process.exitCode = 1
  }
}
