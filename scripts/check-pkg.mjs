// 패키지 검사(첫 일 3절 1 · 3 · 8 · UC-103-06 · UC-다-03) — 패키지 파일(tgz)을 새로 만들어 임시 폴더에 풀고 검사한다(레포의 dist가 아니라 나가는 것을)
//  ① 패키지에 든 파일 = package.json · README.md · CHANGELOG.md(버전 기록) · LICENSE · 패키지 문서 docs/ 10(scripts/lib/docs.mjs PKG_DOCS · 결정 196) · bin · dist(.js · .d.ts · .css · .json)뿐 — 데모 앱 · 테스트 · 목 · 비밀 · 이 컴퓨터 경로 0
//  ② 패키지의 package.json = 패키지 전용(scripts/lib/pkg-manifest.mjs) — 데모 앱 의존성 · scripts 없음 · dist가 import하는 것 ⊆ 의존성 ∪ 피어 · 둘이 겹치지 않음
//  ③ exports의 모든 진입점이 열린다(설치한 위치에서 이름으로) — JS는 import해 보고, CSS · JSON은 원본과 같은지
//  ④ 내보낸 이름 = 원본(components/index.ts · next/index.ts · app-common/index.ts · app-common/next/index.ts · theme/index.ts) — 타입까지(.d.ts) · 실행 값(import)
//  ⑤ 컴포넌트 파일 머리의 "use client"가 dist에도 같은 파일에 남는다
//  ⑥ kriedombu-ui · /app · /theme에서 닿는 파일에 next/* 0(Next가 아닌 앱 — UC-103-06). next를 import하는 곳은 dist/next/만(/app/next는 그 파일을 다시 내보냄 — 결정 104 ②)
//  ⑦ CLI(패키지의 bin) = 원본 createTheme · themeToCss · `build-themes`가 만든 데모 테마 15종(app/_themes/seeds.css)과 같은 글자
//  ⑧ 사본 판정(import.meta.url)이 패키지에서도 — 중복 설치하면 저장소 하나 · 개발 오류 한 번 · 운영 조용, 패키지의 bin `copies`(앱이 돌리는 중복 설치 검사 · D6)가 ×2로 실패
//  ⑨ 컴포지션 검사(D10 ②)가 패키지에서도 — bin `check`가 dist의 판정 데이터로 돌고(오버라이드 하나를 심으면 1 · 억제 주석이면 0 · Pretendard 버전이 다르면 1),
//     kriedombu-ui/eslint의 kuiLint가 원본 규칙(components/lint/rules.ts RULES) 모두를 오류로 · kriedombu-ui/testing의 checkRender가 함수
//  ⑩ 에이전트 지식(D10 ⑤)이 패키지에 — 컴포넌트 매니페스트 dist/manifest/index.json · components/<이름>.json(계약 컴포넌트마다 · 원본과 같은 글자) ·
//     예제 페이지 dist/examples/<slug>.tsx(examples/examples.json마다 · 원본과 같은 글자) · 앱 AGENTS.md 샘플 dist/manifest/AGENTS.md의 경로(node_modules/kriedombu-ui/…)가 설치한 위치에 있음
//  ⑫ 패키지 앱(pkg:app)의 package.json에 데모 앱이 레포 package.json에서 읽는 칸이 모두 있다 — app/의 `import <이름> from "…/package.json"` 뒤 `<이름>.<칸>`
//     (쇼케이스가 version · peerDependencies를 읽기 시작했는데 패키지 앱에 그 칸이 없어 브라우저 게이트의 pkg:app 빌드에서야 걸림 — 2026-12-20)
//  ⑬ 데모 앱(문서 사이트)이 빌드 때 fs로 읽는 레포 경로(`path.join(process.cwd() | ROOT, "…")`)가 패키지 앱에 옮긴 것(APP_COPY ∪ SHOWCASE_DATA) 안 —
//     existsSync로 없음을 받는 자리는 뺀다(문서 사이트의 매니페스트 · 토큰 · 명세 읽기가 패키지 앱 빌드에서 ENOENT — 2026-12-20)
//  ⑪ (결정 198 · D18) 트리 셰이킹 — 패키지 package.json의 sideEffects = CSS만 · dist의 .js에 맨 import(가져오기만 하는 import "x" — sideEffects가 지우는 것) 0
import { PKG_DOCS } from "./lib/docs.mjs"
import { spawnSync } from "node:child_process"
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from "node:fs"
import os from "node:os"
import path from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"
import ts from "typescript"

import { createTheme, themeToCss } from "../components/theme/create-theme.ts"
import { SEEDS } from "../components/theme/generate.ts"
import { RULES } from "../components/lint/rules.ts"
import {
  bareImports,
  packedManifest,
  SIDE_EFFECTS,
} from "./lib/pkg-manifest.mjs"
import {
  APP_COPY,
  appPackageFields,
  appReadPaths,
  coveredBy,
  packAppPackageJson,
  SHOWCASE_DATA,
} from "./lib/pack-app-pkg.mjs"
import { cmdArgs, extractTar, linkDir, relPath } from "../bin/platform.mjs"

const fail = []
const REPO = process.cwd()
const tmp = mkdtempSync(path.join(os.tmpdir(), "kui-pkg-"))
const node = (code, { cwd, env = {} } = {}) =>
  spawnSync(process.execPath, ["--input-type=module", "-e", code], {
    cwd,
    encoding: "utf8",
    env: { ...process.env, ...env },
  })
// 번들러처럼 next의 확장자 없는 하위 경로(next/navigation)를 .js로 — Node ESM은 next에 exports가 없어 못 찾는다
const NEXT_HOOK = `import { registerHooks } from "node:module"
registerHooks({ resolve(s, c, n) { try { return n(s, c) } catch (e) { if (/^next\\/[\\w-]+$/.test(s)) return n(s + ".js", c); throw e } } })
`
const walk = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((d) =>
    d.isDirectory() ? walk(path.join(dir, d.name)) : [path.join(dir, d.name)]
  )

try {
  // 패키지 파일 — prepack이 pnpm pkg:build를 돈다. 만들지 못하면(빌드 오류 · 선언 안 된 패키지를 import함) 거기서 멈춘다
  const packed = spawnSync(
    ...cmdArgs("pnpm", ["pack", "--pack-destination", tmp], {
      encoding: "utf8",
    })
  )
  if (packed.status !== 0) {
    const why = `${packed.stderr}\n${packed.stdout}`
      .split("\n")
      .filter((l) => /실패|error|Error/.test(l))
      .slice(0, 3)
      .join(" · ")
    console.error(`패키지 검사 실패 — 패키지 파일을 만들지 못한다: ${why}`)
    rmSync(tmp, { recursive: true, force: true })
    process.exit(1)
  }
  const tgz = path.join(
    tmp,
    readdirSync(tmp).find((f) => f.endsWith(".tgz"))
  )
  const app = path.join(tmp, "app")
  const at = path.join(app, "node_modules", "kriedombu-ui")
  mkdirSync(at, { recursive: true })
  const untar = extractTar(tgz, at, {
    gzip: true,
    extra: ["--strip-components=1"],
  })
  if (untar.status !== 0)
    throw new Error(`패키지 파일을 풀지 못했다 — ${untar.stderr}`)
  const files = walk(at).map((f) => relPath(at, f))

  // ① 파일
  const OK =
    /^(package\.json|README\.md|CHANGELOG\.md|LICENSE|bin\/(kriedombu-ui|check|disk-path|platform)\.mjs|dist\/.+\.(js|d\.ts|css|json)|dist\/examples\/[\w-]+\.tsx|dist\/manifest\/AGENTS\.md)$/
  const BAD_PATH =
    /(^|\/)(app|tests?|mock|_base|_review|review|research|docs|외부검토|node_modules)(\/|$)|\.env|\.pem$|계정|PROJECT\.md|\.map$/i
  for (const f of files) {
    if (PKG_DOCS.includes(f)) continue // 패키지 문서(영어 이름 10)만 docs/에서 포함한다
    if (!OK.test(f)) fail.push(`패키지 파일에 들어가면 안 되는 파일 — ${f}`)
    if (BAD_PATH.test(f)) fail.push(`데모 앱 · 테스트 · 비밀 위치 — ${f}`)
  }
  const BAD_TEXT = [
    // 절대 경로만 — 주석의 「components/home/…」 같은 상대 경로는 아니다
    [
      /(?<![\w./-])\/(?:Users|home)\/[\w.-]+\/|[A-Z]:\\\\Users/,
      "이 컴퓨터의 경로",
    ],
    [
      /BEGIN [A-Z ]*PRIVATE KEY|ghp_[A-Za-z0-9]{20}|sk-[A-Za-z0-9_-]{20}|AKIA[0-9A-Z]{16}|xox[bp]-/,
      "비밀 패턴",
    ],
    [
      /lib\/mock|@\/(app|lib|components)\/|NEXT_PUBLIC_REVIEW|__review|\?state=/,
      "데모 앱 · 목 · 검토 장치",
    ],
  ]
  for (const f of files.filter(
    (x) => x.startsWith("dist/") || x.startsWith("bin/")
  )) {
    const text = readFileSync(path.join(at, f), "utf8")
    for (const [re, what] of BAD_TEXT)
      if (re.test(text)) fail.push(`${what} — ${f}: ${text.match(re)[0]}`)
  }
  const dist = path.join(at, "dist")
  for (const need of [
    "dist/index.js",
    "dist/next/index.js",
    "dist/app-common/index.js",
    "dist/app-common/next/index.js",
    "dist/theme/index.js",
    "dist/styles.css",
    "bin/kriedombu-ui.mjs",
    "bin/check.mjs",
    "bin/disk-path.mjs",
    "bin/platform.mjs",
    "dist/lint/kui-names.json",
    "CHANGELOG.md",
    "LICENSE",
    ...PKG_DOCS,
  ])
    if (!files.includes(need)) fail.push(`패키지 파일에 없다 — ${need}`)

  // ② package.json
  const pkg = JSON.parse(readFileSync(path.join(at, "package.json"), "utf8"))
  const repoPkg = JSON.parse(readFileSync("package.json", "utf8"))
  const want = packedManifest(repoPkg, path.join(REPO, "dist"))
  if (JSON.stringify(pkg) !== JSON.stringify(want))
    fail.push(
      "패키지 파일의 package.json이 패키지 몫(pkg-manifest)과 다르다 — .pnpmfile.mjs가 돌았나"
    )
  // ⑪ 트리 셰이킹
  if (JSON.stringify(pkg.sideEffects) !== JSON.stringify(SIDE_EFFECTS))
    fail.push(
      `패키지 파일 package.json의 sideEffects가 ${JSON.stringify(SIDE_EFFECTS)}가 아니다 — 안 쓰는 컴포넌트까지 앱에 포함된다`
    )
  for (const f of walk(path.join(at, "dist")).filter((x) => x.endsWith(".js")))
    for (const m of readFileSync(f, "utf8").matchAll(
      /^\s*import\s*["']([^"']+)["']/gm
    ))
      fail.push(
        `dist에 맨 import — ${relPath(at, f)}: import "${m[1]}" (sideEffects가 지운다 · 이름을 받아 쓰거나 CSS는 앱이 부름)`
      )
  for (const k of ["scripts", "devDependencies"])
    if (pkg[k]) fail.push(`패키지 파일 package.json에 ${k}가 있다`)
  const deps = Object.keys(pkg.dependencies ?? {})
  const peers = Object.keys(pkg.peerDependencies ?? {})
  for (const d of deps.filter((d) => peers.includes(d)))
    fail.push(`의존성과 피어에 둘 다 — ${d}`)
  for (const d of deps.filter((d) => !(d in (repoPkg.dependencies ?? {}))))
    fail.push(`레포에 없는 의존성 — ${d}`)
  const used = bareImports(dist)
  for (const [name, from] of used) {
    if (!deps.includes(name) && !peers.includes(name))
      fail.push(
        `dist가 부르는데 의존성 · 피어에 없다 — ${name} (${[...from][0]})`
      )
    if (name === "next")
      for (const f of from)
        if (!f.startsWith("next/"))
          fail.push(`next를 부르는 곳이 dist/next/ 밖 — ${f}`)
  }
  for (const d of deps)
    if (!used.has(d)) fail.push(`dist가 부르지 않는 의존성 — ${d}`)
  const binFile = pkg.bin?.["kriedombu-ui"]
  if (!binFile || !files.includes(binFile))
    fail.push(`bin이 패키지 파일에 없다 — ${binFile}`)

  // 설치 위치 — 의존성 · 피어는 레포의 것을 잇는다(설치한 앱처럼 이름으로 찾게)
  for (const d of new Set([...deps, ...peers])) {
    const src = path.join(REPO, "node_modules", d)
    if (!existsSync(src)) {
      fail.push(`레포에 설치되지 않은 의존성 · 피어 — ${d}`)
      continue
    }
    mkdirSync(path.dirname(path.join(app, "node_modules", d)), {
      recursive: true,
    })
    linkDir(realpathSync(src), path.join(app, "node_modules", d))
  }

  // ③ 진입점
  const JS = [
    [".", "components/index.ts"],
    ["./next", "components/next/index.ts"],
    ["./app", "components/app-common/index.ts"],
    ["./app/next", "components/app-common/next/index.ts"],
    ["./theme", "components/theme/index.ts"],
    ["./eslint", "components/lint/index.ts"],
    ["./testing", "components/testing/index.ts"],
  ]
  const ASSET = {
    "./styles.css": "components/styles.css",
    "./layers.css": "components/styles/layers.css",
    "./tokens.json": "components/tokens/tokens.json",
    "./claude-settings.json": "components/lint/claude-settings.json",
    "./package.json": null,
  }
  const themeCss = readdirSync("components/themes").filter((f) =>
    f.endsWith(".css")
  )
  for (const key of Object.keys(pkg.exports ?? {}))
    if (
      !JS.some(([k]) => k === key) &&
      !(key in ASSET) &&
      key !== "./theme/*.css"
    )
      fail.push(`검사가 모르는 진입점 — ${key}(이 검사에 더한다)`)
  for (const [key] of [...JS, ...Object.entries(ASSET)])
    if (!pkg.exports?.[key]) fail.push(`exports에 없다 — ${key}`)
  const specs = [
    ...Object.entries(ASSET).map(([k, src]) => [k, src]),
    ...themeCss.map((f) => [`./theme/${f}`, `components/themes/${f}`]),
  ]
  const r = node(
    `for (const s of ${JSON.stringify(specs.map(([k]) => "kriedombu-ui" + k.slice(1)))}) console.log(import.meta.resolve(s))`,
    { cwd: app }
  )
  if (r.status)
    fail.push(
      `진입점을 찾지 못한다 — ${r.stderr.split("\n").find((l) => /Error/.test(l))}`
    )
  else
    r.stdout
      .trim()
      .split("\n")
      .forEach((url, i) => {
        const [key, src] = specs[i]
        const file = fileURLToPath(url)
        if (!existsSync(file)) fail.push(`진입점 파일이 없다 — ${key}`)
        else if (
          src &&
          readFileSync(file, "utf8") !== readFileSync(src, "utf8")
        )
          fail.push(`진입점이 원본과 다르다 — ${key} ≠ ${src}`)
      })

  // ④ 이름 — 원본의 타입 검사기 · 패키지의 .d.ts · 실행 값
  const names = (roots, options) => {
    const program = ts.createProgram(roots, {
      noEmit: true,
      skipLibCheck: true,
      jsx: ts.JsxEmit.ReactJSX,
      module: ts.ModuleKind.ESNext,
      moduleResolution: ts.ModuleResolutionKind.Bundler,
      allowImportingTsExtensions: true,
      resolveJsonModule: true,
      ...options,
    })
    const checker = program.getTypeChecker()
    return roots.map((f) => {
      const sf = program.getSourceFile(f)
      const sym = sf && checker.getSymbolAtLocation(sf)
      const all = sym ? checker.getExportsOfModule(sym) : []
      const value = all.filter((s) => {
        const t =
          s.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(s) : s
        return t.flags & ts.SymbolFlags.Value
      })
      return {
        all: all.map((s) => s.name).sort(),
        value: value.map((s) => s.name).sort(),
      }
    })
  }
  const src = names(JS.map(([, f]) => path.resolve(f)))
  const dts = names(
    // 타입 위치는 exports의 types(./app → dist/app-common — 패키지에 「app」 폴더를 두지 않는다 · 결정 104 ②)
    JS.map(([k]) => path.join(at, pkg.exports[k].types))
  )
  const run = node(
    `${NEXT_HOOK}for (const s of ${JSON.stringify(JS.map(([k]) => "kriedombu-ui" + k.slice(1)))}) console.log(JSON.stringify(Object.keys(await import(s)).sort()))`,
    { cwd: app, env: { NODE_ENV: "production" } }
  )
  const runtime = run.status
    ? []
    : run.stdout
        .trim()
        .split("\n")
        .map((l) => JSON.parse(l))
  if (run.status)
    fail.push(
      `진입점을 불러오지 못한다 — ${run.stderr
        .split("\n")
        .filter((l) => /Error/.test(l))
        .slice(0, 2)
        .join(" ")}`
    )
  const diff = (a, b) => [
    a.filter((x) => !b.includes(x)),
    b.filter((x) => !a.includes(x)),
  ]
  JS.forEach(([key, file], i) => {
    if (!src[i].all.length) fail.push(`원본 이름을 읽지 못했다 — ${file}`)
    const [lost, extra] = diff(src[i].all, dts[i].all)
    if (lost.length || extra.length)
      fail.push(
        `타입(.d.ts) 이름이 원본과 다르다 — ${key}: 빠짐 ${lost.join(" ") || "0"} · 더함 ${extra.join(" ") || "0"}`
      )
    if (runtime[i]) {
      const [l2, e2] = diff(src[i].value, runtime[i])
      if (l2.length || e2.length)
        fail.push(
          `실행 이름이 원본과 다르다 — ${key}: 빠짐 ${l2.join(" ") || "0"} · 더함 ${e2.join(" ") || "0"}`
        )
    }
  })

  // ⑤ "use client"
  const DIRECTIVE =
    /^(?:\s*(?:\/\/[^\n]*\n|\/\*[\s\S]*?\*\/))*\s*["']use client["']/
  let clients = 0
  for (const f of walk("components").filter(
    (x) => /\.tsx?$/.test(x) && !x.endsWith(".d.ts")
  )) {
    const out = path.join(
      dist,
      relPath("components", f).replace(/\.tsx?$/, ".js")
    )
    if (!existsSync(out)) {
      fail.push(`dist에 없다 — ${f}`)
      continue
    }
    const a = DIRECTIVE.test(readFileSync(f, "utf8"))
    const b = /^["']use client["'];?\n/.test(readFileSync(out, "utf8"))
    if (a) clients++
    if (a !== b)
      fail.push(
        `"use client"가 ${a ? "빠졌다" : "생겼다"} — ${relPath(at, out)}`
      )
  }

  // ⑥ next/*에 닿지 않는 진입점(UC-103-06)
  for (const entry of ["index.js", "app-common/index.js", "theme/index.js"]) {
    const seen = new Set()
    const todo = [path.join(dist, entry)]
    while (todo.length) {
      const f = todo.pop()
      if (seen.has(f)) continue
      seen.add(f)
      const text = readFileSync(f, "utf8")
      for (const [, a, b] of text.matchAll(
        /^\s*(?:(?:import|export)\b[^;"'`]*?\bfrom\s*|import\s*)["']([^"']+)["']|\bimport\(\s*["']([^"']+)["']\s*\)/gm
      )) {
        const s = a ?? b
        if (s === "next" || s.startsWith("next/"))
          fail.push(
            `${entry}에서 닿는 ${relPath(dist, f)}가 ${s}를 부른다(UC-103-06)`
          )
        if (s.startsWith(".") && s.endsWith(".js"))
          todo.push(path.resolve(path.dirname(f), s))
      }
    }
    if (seen.size < 2) fail.push(`${entry}의 파일 묶음을 따라가지 못했다`)
  }

  // ⑦ CLI = 원본
  const bin = path.join(at, binFile ?? "bin/kriedombu-ui.mjs")
  const cli = (args) =>
    spawnSync(process.execPath, [bin, ...args], { cwd: app, encoding: "utf8" })
  const head = "/* 만들어진 파일 — pnpm themes:build */\n"
  const seedsCss = readFileSync("app/_themes/seeds.css", "utf8")
  const fromCli = SEEDS.map(([, seed], i) =>
    cli(["theme", "--seed", seed, "--name", `seed-${i + 1}`])
  )
  if (fromCli.some((x) => x.status))
    fail.push(
      `CLI가 데모 시드에서 실패 — ${fromCli.find((x) => x.status).stderr}`
    )
  else if (head + fromCli.map((x) => x.stdout).join("") !== seedsCss)
    fail.push(
      "CLI가 만든 데모 테마 15종이 build-themes의 app/_themes/seeds.css와 다르다"
    )
  const CASES = [
    [["--seed", "#2d76c5"], { seed: "#2d76c5" }],
    [
      ["--seed", "#2D76C5", "--name", "brand"],
      { seed: "#2D76C5" },
      { name: "brand" },
    ],
    // 누락 기능 G12-2 — 루트 선택자 · 역할 밖 앱 값(모드마다) · name과 함께면 던짐 · 루트 형식이 아니면 던짐
    [
      [
        "--seed",
        "#dc284c",
        "--root",
        ':root[data-preset="d-l1"]',
        "--extra",
        "hero=#222f3f",
        "--extra",
        "hero-muted.dark=#b8c4d4",
      ],
      { seed: "#dc284c" },
      {
        root: ':root[data-preset="d-l1"]',
        extra: { hero: "#222f3f", "hero-muted": { dark: "#b8c4d4" } },
      },
    ],
    [
      ["--seed", "#dc284c", "--name", "x", "--root", ":root"],
      { seed: "#dc284c" },
      { name: "x", root: ":root" },
    ],
    [
      ["--seed", "#dc284c", "--root", "body .app"],
      { seed: "#dc284c" },
      { root: "body .app" },
    ],
    // 한 값의 info는 다크 대비에 걸린다(던짐) — 이유를 주면 통과하고 이유가 머리 주석에
    [
      ["--seed", "#2d76c5", "--info", "#1d4ed8"],
      { seed: "#2d76c5", info: "#1d4ed8" },
    ],
    [
      [
        "--seed",
        "#2d76c5",
        "--info",
        "#1d4ed8",
        "--allow",
        "info-foreground=브랜드 파랑",
      ],
      {
        seed: "#2d76c5",
        info: "#1d4ed8",
        allow: { "info-foreground": "브랜드 파랑" },
      },
    ],
    [
      ["--seed", "#c2410c", "--ink", "#1f2937"],
      { seed: "#c2410c", ink: "#1f2937" },
    ],
    [
      [
        "--seed",
        "#2d76c5",
        "--override",
        "muted.light=#cccccc",
        "--allow",
        "muted=테스트",
      ],
      {
        seed: "#2d76c5",
        overrides: { muted: { light: "#cccccc" } },
        allow: { muted: "테스트" },
      },
    ],
    [
      ["--seed", "#2d76c5", "--override", "muted=#cccccc"],
      { seed: "#2d76c5", overrides: { muted: "#cccccc" } },
    ],
    [
      ["--seed", "#2d76c5", "--override", "nope=#000000"],
      { seed: "#2d76c5", overrides: { nope: "#000000" } },
    ],
    [["--seed", "red"], { seed: "red" }],
  ]
  let thrown = 0
  for (const [args, o, css = {}] of CASES) {
    let want
    try {
      want = { status: 0, out: themeToCss(createTheme(o), css) }
    } catch (e) {
      thrown++
      want = { status: 1, out: e.message }
    }
    const got = cli(["theme", ...args])
    const out = got.status ? got.stderr.trim() : got.stdout
    if (got.status !== want.status || out !== want.out)
      fail.push(
        `CLI ${args.join(" ")} — 원본 createTheme과 다르다(종료 ${got.status} · 원본 ${want.status})`
      )
  }
  if (thrown < 3)
    fail.push(
      `던지는 경우가 ${thrown}개 — 잘못된 시드 · 없는 역할 · 대비에 걸리는 오버라이드 셋을 재야 한다`
    )
  if (
    !cli([
      "theme",
      "--seed",
      "#2d76c5",
      "--override",
      "muted.light=#cccccc",
      "--allow",
      "muted=테스트",
    ]).stdout.includes("통과 muted — 테스트")
  )
    fail.push("CLI의 --allow 이유가 CSS 머리 주석에 없다")
  for (const args of [
    [],
    ["theme"],
    ["theme", "--seed"],
    ["theme", "--seed", "#2d76c5", "--what", "x"],
    ["theme", "--seed", "#2d76c5", "--override", "muted"],
    ["copies", path.join(tmp, "없는-앱")],
  ])
    if (cli(args).status !== 1)
      fail.push(
        `CLI가 잘못된 입력에 종료 1이 아니다 — ${args.join(" ") || "(빈 것)"}`
      )

  // ⑧ 사본 판정 — 두 벌을 깐다
  const two = path.join(
    app,
    "node_modules",
    "other",
    "node_modules",
    "kriedombu-ui"
  )
  // 패키지의 bin으로 — 앱이 `npx kriedombu-ui copies`로 돌리는 그것(D6). dist 없이 도는지도 본다(theme만 dist를 import한다)
  const copies = () => cli(["copies", app])
  const one = copies()
  if (one.status !== 0)
    fail.push(
      `하나만 설치했는데 bin copies가 실패 — ${one.stderr.split("\n").slice(0, 3).join(" ")}`
    )
  // 닿지 않는 이전 버전(pnpm은 버전을 바꾼 뒤 .pnpm에 한동안 남긴다 — D6 빈 앱)은 세지 않는다
  const orphan = path.join(
    app,
    "node_modules",
    ".pnpm",
    "kriedombu-ui@0.0.0-old",
    "node_modules",
    "kriedombu-ui"
  )
  mkdirSync(orphan, { recursive: true })
  cpSync(path.join(at, "package.json"), path.join(orphan, "package.json"))
  const old = copies()
  if (old.status !== 0)
    fail.push(
      `닿지 않는 이전 버전을 중복 설치로 센다(.pnpm 안) — ${old.stderr.split("\n").slice(0, 2).join(" ")}`
    )
  cpSync(at, two, { recursive: true })
  cpSync(
    path.join(at, "package.json"),
    path.join(app, "node_modules", "other", "package.json")
  )
  const both = copies()
  if (both.status !== 1 || !/kriedombu-ui ×2/.test(both.stderr))
    fail.push(`두 벌인데 bin copies가 잡지 못한다(종료 ${both.status})`)
  const store = (env) =>
    node(
      `globalThis.window = globalThis
       const a = await import(${JSON.stringify(pathToFileURL(path.join(at, "dist/notice/toast-store.js")).href)})
       const b = await import(${JSON.stringify(pathToFileURL(path.join(two, "dist/notice/toast-store.js")).href)})
       a.notify.success("가"); b.notify.success("나"); b.notify.danger("다")
       console.log(a.toastQueue() === b.toastQueue(), a.toastQueue().visibleToasts.length)`,
      { cwd: app, env: { NODE_ENV: env } }
    )
  const dev = store("development")
  if (dev.stdout.trim() !== "true 3")
    fail.push(
      `두 벌의 토스트 저장소가 하나가 아니다 — ${dev.stdout.trim() || dev.stderr.split("\n")[0]}`
    )
  if (dev.stderr.split("패키지가 중복으로 로드되어").length - 1 !== 1)
    fail.push(
      "중복 설치일 때 개발 오류가 한 번이 아니다(사본 판정 import.meta.url)"
    )
  const prod = store("production")
  if (prod.stdout.trim() !== "true 3" || /두 벌/.test(prod.stderr))
    fail.push("운영에서 두 벌 처리가 다르다")
  const single = node(
    `globalThis.window = globalThis
     const a = await import(${JSON.stringify(pathToFileURL(path.join(at, "dist/notice/toast-store.js")).href)})
     a.notify.success("가"); console.log(a.toastQueue().visibleToasts.length)`,
    { cwd: app, env: { NODE_ENV: "development" } }
  )
  if (single.stdout.trim() !== "1" || /두 벌/.test(single.stderr))
    fail.push("하나만 설치했는데 사본 오류가 난다")

  // ⑨ 컴포지션 검사 — 패키지의 bin check · eslint · testing
  const appSrc = path.join(app, "app")
  mkdirSync(appSrc, { recursive: true })
  // 피어로 이은 pretendard는 레포의 것(심링크) — 버전을 바꿔 보려고 사본으로 갈아 끼운다(레포의 것은 건드리지 않는다)
  const fontAt = path.join(app, "node_modules/pretendard")
  rmSync(fontAt, { force: true })
  mkdirSync(fontAt, { recursive: true })
  const fontPkg = JSON.parse(
    readFileSync(
      path.join(REPO, "node_modules/pretendard/package.json"),
      "utf8"
    )
  )
  const setFont = (version) =>
    writeFileSync(
      path.join(fontAt, "package.json"),
      JSON.stringify({ ...fontPkg, version })
    )
  setFont(fontPkg.version)
  const page = path.join(appSrc, "page.tsx")
  const writePage = (jsx) =>
    writeFileSync(
      page,
      `import { Panel } from "kriedombu-ui"\nexport default function P() {\n  return (\n    ${jsx}\n  )\n}\n`
    )
  const kit = () => cli(["check", appSrc])
  writePage('<Panel title="x" />')
  const clean = kit()
  if (clean.status !== 0)
    fail.push(
      `패키지 파일의 bin check가 깨끗한 앱에서 실패 — ${clean.stderr.split("\n").slice(0, 3).join(" ")}`
    )
  writePage('<Panel title="x" className="mt-2" />')
  const dirty = kit()
  if (dirty.status !== 1 || !/나\. 컴포넌트에 전달함/.test(dirty.stderr))
    fail.push(
      `패키지 파일의 bin check가 컴포넌트 오버라이드를 잡지 못한다(종료 ${dirty.status})`
    )
  writePage(
    '<Panel\n      title="x"\n      // kui-allow overrides: 테스트\n      className="mt-2"\n    />'
  )
  const allow = kit()
  if (allow.status !== 0 || !/억제 목록 1건/.test(allow.stdout))
    fail.push(
      `패키지 파일의 bin check가 억제 주석을 장부에 세지 않는다(종료 ${allow.status})`
    )
  setFont("0.0.1")
  const oldFont = kit()
  if (oldFont.status !== 1 || !/Pretendard 0\.0\.1/.test(oldFont.stderr))
    fail.push(
      `패키지 파일의 bin check가 Pretendard 버전 차이를 잡지 못한다(종료 ${oldFont.status})`
    )
  setFont(fontPkg.version)
  const lintEntry = node(
    `const { kuiLint, kuiPlugin } = await import("kriedombu-ui/eslint")
     const t = await import("kriedombu-ui/testing")
     console.log(JSON.stringify([Object.keys(kuiPlugin.rules).length, Object.values(kuiLint[0].rules).filter((x) => x === "error").length, kuiLint[0].linterOptions.noInlineConfig, typeof t.checkRender]))`,
    { cwd: app }
  )
  // 규칙 수는 원본 RULES에서 — 직접 적은 수(옛 14)는 규칙을 더할 때마다 어긋났다(누락 기능 F13 열넷 → 열여섯)
  const ruleCount = Object.keys(RULES).length
  if (
    lintEntry.stdout.trim() !==
    JSON.stringify([ruleCount, ruleCount, true, "function"])
  )
    fail.push(
      `패키지 파일의 kriedombu-ui/eslint · testing이 기대와 다르다 — ${lintEntry.stdout.trim() || lintEntry.stderr.split("\n").find((l) => /Error/.test(l))}`
    )

  // ⑩ 에이전트 지식 — 매니페스트 · 예제 페이지 · AGENTS.md 샘플
  const sameText = (packed, source) =>
    existsSync(path.join(at, packed)) &&
    readFileSync(path.join(at, packed), "utf8") === readFileSync(source, "utf8")
  const manifestNames = readdirSync("components/manifest/components").filter(
    (f) => f.endsWith(".json")
  )
  for (const f of [
    "index.json",
    ...manifestNames.map((n) => `components/${n}`),
  ])
    if (!sameText(`dist/manifest/${f}`, `components/manifest/${f}`))
      fail.push(
        `패키지 파일의 매니페스트가 원본과 다르거나 없다 — dist/manifest/${f}`
      )
  const examples = JSON.parse(readFileSync("examples/examples.json", "utf8"))
  const exampleSlugs = [
    ...examples.pages,
    ...examples.frames,
    ...(examples.errors ?? []),
    ...(examples.helpers ?? []),
  ].map((g) => g.slug)
  for (const g of exampleSlugs)
    if (!sameText(`dist/examples/${g}.tsx`, `examples/${g}.tsx`))
      fail.push(
        `패키지 파일의 예제 페이지가 원본과 다르거나 없다 — dist/examples/${g}.tsx`
      )
  if (!sameText("dist/manifest/AGENTS.md", "components/manifest/AGENTS.md"))
    fail.push(
      "패키지 파일에 앱 AGENTS.md 샘플이 없다 — dist/manifest/AGENTS.md"
    )
  else {
    const md = readFileSync(path.join(at, "dist/manifest/AGENTS.md"), "utf8")
    const refs = [
      ...md.matchAll(/node_modules\/kriedombu-ui\/([^\s`)]+)/g),
    ].map((m) => m[1])
    for (const r of refs) {
      // 「<이름>」 · 「<slug>」 위치는 그 폴더에 파일이 하나 이상
      const ok = r.includes("<")
        ? files.some((f) =>
            new RegExp(
              `^${r.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/<[^>]+>/g, "[\\w-]+")}$`
            ).test(f)
          )
        : files.includes(r)
      if (!ok)
        fail.push(
          `AGENTS.md 샘플의 경로가 패키지 파일에 없다 — node_modules/kriedombu-ui/${r}`
        )
    }
  }

  // ⑫ 패키지 앱 package.json ⊇ 데모 앱이 읽는 칸
  {
    const walkApp = (dir) =>
      readdirSync(dir, { withFileTypes: true }).flatMap((d) =>
        d.isDirectory()
          ? walkApp(path.join(dir, d.name))
          : /\.(tsx?|mjs)$/.test(d.name)
            ? [path.join(dir, d.name)]
            : []
      )
    const repoPkg = JSON.parse(
      readFileSync(path.join(REPO, "package.json"), "utf8")
    )
    const packApp = packAppPackageJson(repoPkg, "kriedombu-ui.tgz")
    for (const [f, field] of appPackageFields(
      [
        ...walkApp(path.join(REPO, "app")),
        ...walkApp(path.join(REPO, "examples")),
      ],
      (x) => readFileSync(x, "utf8")
    ))
      if (!(field in packApp))
        fail.push(
          `패키지 앱 package.json에 「${field}」가 없다 — ${relPath(REPO, f)}가 읽는다(scripts/lib/pack-app-pkg.mjs에 더함)`
        )
    // ⑬ 빌드 때 읽는 레포 경로 ⊆ 패키지 앱에 옮긴 것
    for (const [f, p, , guarded] of appReadPaths(
      [
        ...walkApp(path.join(REPO, "app")),
        ...walkApp(path.join(REPO, "examples")),
      ],
      (x) => readFileSync(x, "utf8")
    ))
      if (!guarded && !coveredBy(p, [...APP_COPY, ...SHOWCASE_DATA]))
        fail.push(
          `패키지 앱에 옮기지 않은 레포 경로를 빌드 때 읽는다 — ${relPath(REPO, f)}: ${p}(scripts/lib/pack-app-pkg.mjs SHOWCASE_DATA에 더함)`
        )
  }

  if (fail.length) {
    console.error(
      `패키지 검사 실패 ${fail.length}건\n- ${fail.slice(0, 40).join("\n- ")}`
    )
    process.exitCode = 1
  } else
    console.log(
      `패키지 검사 통과 — 패키지 안 파일 ${files.length} · 진입점 ${Object.keys(pkg.exports).length}(이름 ${src.map((s, i) => `${JS[i][0]} ${s.all.length}/${s.value.length}`).join(" · ")}) · "use client" ${clients} · 의존성 ${deps.length} · 피어 ${peers.length} · CLI 데모 15 + 경우 ${CASES.length} · 중복 설치 판정 · 컴포지션 검사(bin check · eslint · testing) · 에이전트 지식(매니페스트 ${manifestNames.length + 1} · 예제 페이지 ${exampleSlugs.length} · AGENTS.md)`
    )
} finally {
  rmSync(tmp, { recursive: true, force: true })
}
