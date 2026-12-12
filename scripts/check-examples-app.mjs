// 예제 페이지를 독립 실행 앱에 넣어 next build(D10 ⑥ 고침 2 — 결정 후보 2).
// 원인 패턴: 예제 페이지가 레포 데모 앱(app/examples/[slug] — 요청마다 그림 · 데모 레이아웃)에서만 테스트돼, 그 경계가 문제를 가린다
//   (AdminFrame 예제 페이지를 새 앱 레이아웃에 옮기면 NextNavLocation의 useSearchParams가 Suspense 밖 → next build 실패 missing-suspense-with-csr-bailout)
//  ① 패키지 원본(components/**)에서 useSearchParams를 호출하는 파일은 제 Suspense 경계를 둔다(<Suspense) — 훅이라 둘 수 없으면
//     내보낸 훅의 JSDoc에 Suspense를 적는다(앱이 경계를 둘 위치를 앎). 앱은 경계를 몰라도 된다(원칙 1)
//  ② 패키지 앱(pkg:app — pnpm pack을 설치한 node_modules)을 빌려 그 옆에 독립 실행 앱(<패키지 앱 위치>-examples)을 만든다:
//     postcss = docs/getting-started.md 2절 · 앱 CSS = 4절 · 루트 레이아웃 = 5절 코드 예(그대로 래퍼 · 결정 196) ·
//     셸 템플릿 레이아웃 = 패키지의 dist/examples/<셸>.tsx · 페이지 = dist/examples/<페이지>.tsx(레지스트리 examples/examples.json의 frame 아래 경로 그룹)
//     → next build 0이어야 한다. 데모 앱의 레이아웃 · 경계 · 요청마다 그림은 하나도 없다(앱이 예제 페이지를 옮겨 쓴 첫날 모습)
//  ④ (D10 ⑥ 둘째 묶음 #7 · 결정 137) 빌드는 패키지 bin의 `hook stop`이 한다 — 앱 check · next build · 빈 포트 next start · 예제 페이지마다 render 위반 0.
//     Stop 훅이 떠 있는 남의 서버(localhost:3000)를 검사하던 패턴을 막고, 스스로 띄워 검사하는 길을 실제 앱에서 끝까지 돈다
//  ⑤ (결정 158) 독립 실행 앱 위치는 한글 이름(디스크에 NFD로 만듦)이고, 훅에는 Claude Code처럼 NFC 경로(CLAUDE_PROJECT_DIR)를 전달한다 —
//     맥 「외주」 폴더 아래 앱에서 hook stop의 next build가 React 중복 설치(「reading 'useContext'」)로 깨졌다(사용자 웹 D11 · 2026-12-07).
//     NFC가 같은 폴더로 열리지 않는 파일 시스템(리눅스 ext4 — 표기가 다르면 다른 이름)에서는 디스크 표기 그대로 전달한다
// 사용: pnpm check:examples-app(pkg:app 뒤 — 게이트 사슬에서 pkg:app 다음). 다 돌면 그 폴더를 지운다(KEEP=1이면 .next만 지우고 남김)
// 환경: KUI_PACK_DIR(패키지 앱 위치 — scripts/lib/source.mjs) · EXAMPLES_FROM(예제 페이지 파일을 읽을 폴더 — 위반 주입 테스트용 · 기본 패키지의 dist/examples)
//       SRC_ROOT(① · ③ 원본 위치 — 위반 주입 테스트용 · 기본 components)
//  ⑥ (결정 198 · D18) 번들 크기 예산 — hook stop이 빌드한 이 앱(일반 빌드)을 띄워 빈 페이지(루트 레이아웃만 · scripts/lib/size.mjs EMPTY_ROUTE) ·
//     예제 페이지마다 첫 로드 JS · CSS(전송 바이트)를 재 docs/명세/번들-크기-예산.json 한도와 견줌. 빈 페이지는 render · check 대상이 아님(null을 그림)
//  ⑦ (결정 198 ④ E2) 예제 오류 화면 셋(레지스트리 errors — error · global-error · not-found)을 앱 루트 그 위치(file)에 넣고, 던지는 경로(THROW_ROUTE)를 더해
//     빌드 뒤 없는 주소(404) · 던지는 경로(error.tsx)를 열어 ErrorState · h1 · 다시 시도 · 제목 포커스를 검사한다(scripts/lib/example-errors.mjs).
//     global-error는 루트 레이아웃을 바꿔 그리므로 5절 루트 레이아웃과 같은 <html> 속성 · 글꼴(localFont) · THEME · 전역 CSS · ThemeScript ·
//     ThemeConfigProvider · <title>을 가졌는지 글로 대조(실행은 데모 앱 테스트 — 루트 레이아웃이 던지는 길이 독립 실행 앱에는 없다)
//  ⑧ (결정 198 ④ E5) 페이지 옆 도우미(레지스트리 helpers — 패널 에러 바운더리 panel-boundary)를 그 페이지(beside)와 같은 폴더에 넣고, 패널 안에서 서버 컴포넌트가
//     던지는 경로(PANEL_ROUTE)를 열어 응답 200 · 페이지 h1 그대로 · 그 패널 안만 ErrorState block(h3 · 다시 시도) · 오류 글 안 보임을 검사한다
//  ③ (D10 ⑥ 다시 측정 — 103-02 두 번 받음) 경계 안 컴포넌트는 늦게 하이드레이션되어 크로뮴에서 popstate를 Next 라우터 뒤에 듣는다 — React는 그 사건 안에서
//     새 주소를 곧바로 그려 경로 효과가 컴포넌트의 듣기보다 먼저 온다. next/navigation을 import하며 popstate를 듣는 원본은 효과에서 popstateNow()로
//     「지금 popstate 안인가」도 본다(components/next/popstate.ts — 듣는 순서와 상관없이 같은 길)
import { setupSection, SETUP_DOC } from "./lib/docs.mjs"
import { spawnSync } from "node:child_process"
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  realpathSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs"
import path from "node:path"

import { PACK_DIR, REPO } from "./lib/source.mjs"
import { EMPTY_PAGE, EMPTY_ROUTE, firstLoad, judgeSize } from "./lib/size.mjs"
import {
  exampleErrors,
  PANEL_ROUTE,
  panelThrowPage,
  THROW_PAGE,
  THROW_ROUTE,
} from "./lib/example-errors.mjs"
import { cmdArgs, relPath } from "../bin/platform.mjs"

const fails = []
const fail = (m) => fails.push(m)

// ① 패키지 원본의 useSearchParams
const SRC_ROOT = path.resolve(REPO, process.env.SRC_ROOT ?? "components")
const walk = (d) =>
  readdirSync(d).flatMap((n) => {
    const p = path.join(d, n)
    return statSync(p).isDirectory()
      ? walk(p)
      : /\.(tsx?|mts)$/.test(n)
        ? [p]
        : []
  })
let readers = 0
for (const f of walk(SRC_ROOT)) {
  const src = readFileSync(f, "utf8")
  const code = src.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, "")
  if (!/\buseSearchParams\s*\(/.test(code)) continue
  readers++
  if (/<Suspense\b/.test(code)) continue
  const hookDoc = [
    ...src.matchAll(/\/\*\*([\s\S]*?)\*\/\s*export\s+function\s+(use\w+)/g),
  ].some((m) => /Suspense/.test(m[1]))
  if (!hookDoc)
    fail(
      `${relPath(REPO, f)} — useSearchParams를 부르는데 제 Suspense 경계가 없다(훅이면 내보낸 훅 JSDoc에 Suspense를 적는다)`
    )
}

// ③ Next 라우터 곁의 popstate 듣기 — popstateNow()로 두 순서를 받음
let poppers = 0
for (const f of walk(SRC_ROOT)) {
  const code = readFileSync(f, "utf8").replace(
    /\/\*[\s\S]*?\*\/|\/\/[^\n]*/g,
    ""
  )
  if (!/from\s+["']next\/navigation["']/.test(code)) continue
  if (!/addEventListener\s*\(\s*["'`]popstate["'`]/.test(code)) continue
  poppers++
  if (!/\bpopstateNow\s*\(/.test(code))
    fail(
      `${relPath(REPO, f)} — Next 라우터 곁에서 popstate를 듣는데 popstateNow()를 보지 않는다(크로뮴은 붙은 순서 — 늦게 붙으면 경로 효과가 듣기보다 먼저 온다 · components/next/popstate.ts)`
    )
}

// ② 독립 실행 앱
/** 설치 문서(docs/getting-started.md) 「## n.」 섹션의 첫 lang 울타리 */
function fence(n, lang) {
  const sec = setupSection(REPO, n)
  const code = sec?.match(
    new RegExp("```" + lang + "\\n([\\s\\S]*?)\\n```")
  )?.[1]
  if (!code)
    throw new Error(`${SETUP_DOC} ${n}절 ${lang} 코드 예를 읽지 못했다`)
  return code
}
/** 설치 문서 5절 코드 예(import · 상수 · <html> JSX) → 루트 레이아웃 파일 — 코드 예 글은 바꾸지 않고 감싸기만 */
function rootLayout(code) {
  const lines = code.split("\n")
  const at = lines.findIndex((l) => /^<html\b/.test(l))
  if (at < 0) throw new Error(`${SETUP_DOC} 5절 코드 예에 <html>이 없다`)
  return [
    'import type { ReactNode } from "react"',
    ...lines.slice(0, at),
    "",
    "export default function RootLayout({ children }: { children: ReactNode }) {",
    "  return (",
    ...lines.slice(at).map((l) => `    ${l}`),
    "  )",
    "}",
    "",
  ].join("\n")
}

const KUI = path.join(PACK_DIR, "node_modules/kriedombu-ui")
const EXAMPLES_FROM = process.env.EXAMPLES_FROM
  ? path.resolve(REPO, process.env.EXAMPLES_FROM)
  : path.join(KUI, "dist/examples")
// 패키지 앱 옆(안에 두면 Next가 패키지 앱의 instrumentation.ts를 집어 데모 앱이 섞인다) — node_modules는 패키지 앱 것을 링크로
// 이름 끝 「한글」은 NFD(자모 분해)로 만든다 — 맥 파인더 · 옛 도구가 만든 한글 폴더와 같은 형식(⑤ · 결정 158)
const APP = `${PACK_DIR}-examples-${"한글".normalize("NFD")}`
/** 훅에 전달할 프로젝트 경로 — NFC가 같은 폴더로 열리면 NFC(Claude Code가 전달하는 형식), 아니면 디스크 표기 */
const hookDir = () => {
  const nfc = APP.normalize("NFC")
  try {
    return realpathSync.native(nfc) === realpathSync.native(APP) ? nfc : APP
  } catch {
    return APP
  }
}
let built = null
if (!existsSync(path.join(KUI, "package.json")))
  fail(`패키지 앱이 없다 — ${PACK_DIR}에 pnpm pkg:app 먼저`)
else {
  // 레지스트리는 레포 examples/examples.json(패키지에는 페이지 파일만 포함됨)
  const G = JSON.parse(
    readFileSync(path.join(REPO, "examples/examples.json"), "utf8")
  )
  const frameOf = Object.fromEntries(G.frames.map((f) => [f.template, f.slug]))
  // ⑤ 실제 앱처럼 제 node_modules를 둔다 — 패키지 앱의 의존성 · 잠금 파일 · tgz를 그대로 옮겨 저장소에서 설치(--offline · 같은 버전).
  //    이전 버전은 패키지 앱 node_modules를 링크로 빌리고 Turbopack 루트를 둘을 품는 폴더로 박아, 실제 앱의 경로 형식(NFC/NFD)을 검사하지 못했다(결정 158)
  const packPkg = JSON.parse(
    readFileSync(path.join(PACK_DIR, "package.json"), "utf8")
  )
  const files = {
    // ④ 앱이 쓰는 Stop 훅으로 빌드 · 렌더까지(docs/ai-agents.md 훅 형식 — render.paths만 · 서버는 훅이 스스로 띄움)
    "package.json":
      JSON.stringify(
        {
          name: "kui-examples-app",
          private: true,
          packageManager: packPkg.packageManager,
          dependencies: packPkg.dependencies,
          devDependencies: packPkg.devDependencies,
          "kriedombu-ui": {
            check: ["app"],
            render: { paths: G.pages.map((p) => `/${p.slug}`) },
          },
        },
        null,
        2
      ) + "\n",
    "tsconfig.json":
      JSON.stringify(
        {
          compilerOptions: {
            target: "ES2022",
            lib: ["dom", "dom.iterable", "esnext"],
            allowJs: false,
            skipLibCheck: true,
            strict: true,
            noEmit: true,
            esModuleInterop: true,
            module: "esnext",
            moduleResolution: "bundler",
            resolveJsonModule: true,
            isolatedModules: true,
            jsx: "react-jsx",
            plugins: [{ name: "next" }],
          },
          include: ["next-env.d.ts", "**/*.ts", "**/*.tsx"],
          exclude: ["node_modules"],
        },
        null,
        2
      ) + "\n",
    // 루트는 Next가 스스로 찾는다(이 폴더의 잠금 파일) — 실제 앱 첫날과 같게 아무것도 박지 않는다
    "next.config.ts": `import type { NextConfig } from "next"

const nextConfig: NextConfig = {}

export default nextConfig
`,
    "postcss.config.mjs": `${fence(2, "js")}\n`,
    "app/globals.css": `${fence(4, "css")}\n`,
    "app/layout.tsx": rootLayout(fence(5, "tsx")),
    // ⑥ 크기 측정용 빈 페이지 — 패키지가 모든 앱 바닥에 더하는 몫
    [`app${EMPTY_ROUTE}/page.tsx`]: EMPTY_PAGE,
    // ⑦ 그리다 던지는 경로 — 예제 error.tsx를 검사한다
    [`app${THROW_ROUTE}/page.tsx`]: THROW_PAGE,
  }
  const read = (slug) =>
    readFileSync(path.join(EXAMPLES_FROM, `${slug}.tsx`), "utf8")
  for (const f of G.frames) files[`app/(${f.slug})/layout.tsx`] = read(f.slug)
  // ⑦ 오류 화면 셋 — 앱 루트 그 위치
  for (const e of G.errors ?? []) files[e.file] = read(e.slug)
  const ge = (G.errors ?? []).find((e) => e.slug === "global-error")
  if (!ge) fail("예제 오류 화면 — 레지스트리 errors에 global-error가 없다")
  else {
    const src = read(ge.slug)
    const snippet = fence(5, "tsx")
    const flat = (s) => s.replace(/\s+/g, "")
    const htmlAttrs = (s) =>
      [...(s.match(/<html\s[\s\S]*?>/)?.[0] ?? "").matchAll(/\s([\w-]+)=/g)]
        .map((m) => m[1])
        .sort()
        .join(" ")
    if (htmlAttrs(src) !== htmlAttrs(snippet))
      fail(
        `예제 global-error — <html> 속성 ${htmlAttrs(src)}이 루트 레이아웃(${SETUP_DOC} 5절) ${htmlAttrs(snippet)}과 다르다`
      )
    for (const [what, re] of [
      ["글꼴 localFont", /const pretendard = localFont\(\{[\s\S]*?\}\)/],
      ["THEME", /const THEME = \{[\s\S]*?\}\s*\}?\n/],
    ]) {
      const a = snippet.match(re)?.[0]
      const b = src.match(re)?.[0]
      if (
        !a ||
        !b ||
        flat(a).replace(/,\}/g, "}") !== flat(b).replace(/,\}/g, "}")
      )
        fail(
          `예제 global-error — ${what}이 루트 레이아웃(${SETUP_DOC} 5절)과 다르다`
        )
    }
    for (const [what, re] of [
      ["전역 CSS", /import "\.\/globals\.css"/],
      ["ThemeScript", /<ThemeScript\b/],
      ["ThemeConfigProvider", /<ThemeConfigProvider\b/],
      ["<body>", /<body\b/],
      ["<title>", /<title>/],
    ])
      if (!re.test(src))
        fail(`예제 global-error — ${what}이 없다(루트 레이아웃을 바꿔 그림)`)
  }
  for (const p of G.pages) {
    const frame = frameOf[p.frame]
    if (!frame)
      fail(
        `예제 페이지 ${p.slug} — 셸 템플릿 ${p.frame}가 레지스트리 frames에 없다`
      )
    else files[`app/(${frame})/${p.slug}/page.tsx`] = read(p.slug)
  }
  // ⑧ 페이지 옆 도우미(결정 198 ④ E5) — 그 페이지와 같은 폴더. 패널 에러 바운더리는 던지는 패널 경로(PANEL_ROUTE)로도 검사한다
  let panelAt = null
  for (const h of G.helpers ?? []) {
    const p = G.pages.find((x) => x.slug === h.beside)
    const frame = p && frameOf[p.frame]
    if (!frame) {
      fail(
        `예제 도우미 ${h.slug} — beside ${h.beside}가 레지스트리 pages에 없다`
      )
      continue
    }
    files[`app/(${frame})/${h.beside}/${h.slug}.tsx`] = read(h.slug)
    if (h.slug === "panel-boundary")
      panelAt = `../(${frame})/${h.beside}/${h.slug}`
  }
  if (!panelAt) fail("예제 도우미 — 레지스트리 helpers에 panel-boundary가 없다")
  else files[`app${PANEL_ROUTE}/page.tsx`] = panelThrowPage(panelAt)
  // 지우기 전에 우리가 만든 폴더인지 본다 — 남의 폴더를 지우지 않는다
  const MARK = ".kui-examples-app"
  if (
    existsSync(APP) &&
    readdirSync(APP).length &&
    !existsSync(path.join(APP, MARK))
  ) {
    console.error(
      `${APP}에 이 검사가 만들지 않은 파일이 있다 — 지우지 않고 멈춘다`
    )
    process.exit(2)
  }
  rmSync(APP, { recursive: true, force: true })
  files[MARK] = "pnpm check:examples-app이 만든 폴더\n"
  for (const [rel, body] of Object.entries(files)) {
    mkdirSync(path.dirname(path.join(APP, rel)), { recursive: true })
    writeFileSync(path.join(APP, rel), body)
  }
  for (const f of readdirSync(PACK_DIR).filter(
    (x) =>
      x === "pnpm-lock.yaml" ||
      x === "pnpm-workspace.yaml" ||
      x.endsWith(".tgz")
  ))
    copyFileSync(path.join(PACK_DIR, f), path.join(APP, f))
  const inst = spawnSync(
    ...cmdArgs(
      "pnpm",
      ["install", "--frozen-lockfile", "--offline", "--reporter=append-only"],
      { cwd: APP, encoding: "utf8", maxBuffer: 1 << 26 }
    )
  )
  if (inst.status !== 0) {
    process.stdout.write(inst.stdout ?? "")
    process.stderr.write(inst.stderr ?? "")
    fail(
      `독립 실행 앱 설치 ${inst.status ?? inst.signal}(pnpm install --frozen-lockfile --offline — 패키지 앱의 잠금 파일 · 저장소)`
    )
  }
  // ④ 패키지에 포함된 bin의 hook stop — 앱 check · next build · 빈 포트 next start · 예제 페이지마다 render(D10 ⑥ 둘째 묶음 #7 · 결정 137).
  //    떠 있는 남의 서버가 아니라 이 앱을 스스로 띄워 검사하는 길을 실제 앱에서 끝까지 돈다 — 빌드는 이 한 번
  // 이 앱에 설치된 bin(node_modules/kriedombu-ui — 앱이 훅으로 호출하는 것)
  const r =
    inst.status !== 0
      ? null
      : spawnSync(
          process.execPath,
          [
            path.join(APP, "node_modules/kriedombu-ui/bin/kriedombu-ui.mjs"),
            "hook",
            "stop",
          ],
          {
            cwd: APP,
            input: JSON.stringify({
              hook_event_name: "Stop",
              stop_hook_active: false,
            }),
            encoding: "utf8",
            maxBuffer: 1 << 26,
            env: {
              ...process.env,
              CLAUDE_PROJECT_DIR: hookDir(),
              NEXT_TELEMETRY_DISABLED: "1",
            },
          }
        )
  process.stdout.write(r?.stdout ?? "")
  process.stderr.write(r?.stderr ?? "")
  if (!r) {
    // 설치가 실패함 — 위에서 적음
  } else if (r.status !== 0)
    fail(
      `독립 실행 앱의 hook stop ${r.status ?? r.signal}(빌드 · check · render) — 예제 페이지 ${G.pages.length} · 셸 템플릿 ${G.frames.length}(${APP})`
    )
  else if (!/render — next build · next start/.test(r.stdout ?? ""))
    fail(
      "hook stop이 이 앱을 스스로 빌드 · 띄워 검사하지 않았다(render — next build · next start 줄 없음)"
    )
  else built = { pages: G.pages.length, frames: G.frames.length }
  // ⑥ 번들 크기 예산 — 빌드가 남긴 .next를 그대로 띄워 측정한다(빌드는 hook stop 한 번)
  if (built) {
    const rows = await firstLoad(APP, [
      EMPTY_ROUTE,
      ...G.pages.map((p) => `/${p.slug}`),
    ])
    const s = judgeSize(REPO, rows)
    for (const m of s.fails) fail(m)
    for (const r of rows)
      console.log(`  크기 ${r.route} — JS ${r.js}KB · CSS ${r.css}KB`)
    built.size = s.values
    // ⑦ 오류 화면 — 없는 주소 · 던지는 경로
    const ef = await exampleErrors(APP)
    for (const m of ef) fail(m)
    built.errors = (G.errors ?? []).length
  }
  if (process.env.KEEP !== "1") rmSync(APP, { recursive: true, force: true })
  else rmSync(path.join(APP, ".next"), { recursive: true, force: true })
}

if (fails.length) {
  console.error(`예제 페이지 독립 실행 앱 검사 실패 ${fails.length}`)
  for (const f of fails) console.error(`- ${f}`)
  process.exit(1)
}
console.log(
  `예제 페이지 독립 실행 앱 검사 통과 — useSearchParams 호출하는 원본 ${readers}(경계 · 훅 안내) · popstate 듣기 ${poppers}(popstateNow) · hook stop 0 — next build · 빈 포트 next start · render(페이지 ${built.pages} · 셸 템플릿 ${built.frames}) · 오류 화면 ${built.errors}(not-found 404 · error 던짐 — 제목 포커스 · global-error 글 대조) · 패널 에러 바운더리(던지는 패널만 ErrorState block) · 크기(빈 페이지 JS ${built.size.emptyPageJs}KB · 예제 최대 JS ${built.size.examplePageJsMax}KB · CSS ${built.size.css}KB — 한도 안)`
)
