#!/usr/bin/env node
// npx kriedombu-ui theme --seed "#2d76c5" [--info "#…"] [--ink "#…"] [--override 역할=값 | 역할.light=값] [--allow 역할=이유] [--name 이름 | --root 루트 선택자] [--extra 이름=값 | 이름.dark=값] > theme.css
// npx kriedombu-ui copies [앱 폴더] — 중복 설치 검사(명세 00-공통 7 · UC-다-03 · D6): 저장소 · 컨텍스트를 나눠 가지면 깨지는 패키지가 앱의 node_modules에 하나씩인가.
//   중복 설치면 1(이름 · 버전 · 위치). 레포의 scripts/check-copies.mjs도 이 길로 돈다(본체는 여기 하나)
// npx kriedombu-ui check [폴더 · 파일…] [--max-allow n] — 오버라이드 검사 · 억제 목록 · Pretendard 버전. 레포의 scripts/check-overrides.mjs도 이 길(app/)
// npx kriedombu-ui render <주소…> [--max-primary n] [--allow "바깥 › 안쪽"] [--no-font] [--setup 모듈] — 그린 페이지 검사(kriedombu-ui/testing)
// kriedombu-ui hook lint · hook stop — Claude Code 훅(PostToolUse · Stop) 몸. 몸은 bin/check.mjs
import { existsSync, readdirSync, readFileSync } from "node:fs"
import path from "node:path"

import { diskPath } from "./disk-path.mjs"

const [cmd, ...rest] = process.argv.slice(2)
const USAGE =
  '사용법: kriedombu-ui theme --seed "#2d76c5" [--info 색] [--ink 색] [--override 역할=색] [--allow 역할=이유] [--name 이름 | --root 루트 선택자] [--extra 이름=값]\n       kriedombu-ui copies [앱 폴더]\n       kriedombu-ui check [폴더 · 파일…] [--max-allow n]\n       kriedombu-ui render <주소…> [--max-primary n] [--allow "바깥 › 안쪽"] [--no-font] [--setup 모듈]\n       kriedombu-ui hook lint | hook stop'
const die = (m) => {
  console.error(m)
  process.exit(1)
}

if (cmd === "copies") copies(rest[0])
else if (cmd === "theme") await theme(rest)
else if (cmd === "check" || cmd === "render" || cmd === "hook")
  await kit(cmd, rest)
else die(USAGE)

// check · render · hook — dist(패키지) · components(레포 원본)의 판정 데이터를 쓴다. copies처럼 빌드 없이 레포에서도 돈다
async function kit(name, args) {
  const { runCheck, runRender, hook } = await import("./check.mjs")
  try {
    if (name === "hook") process.exit(await hook(args[0]))
    const r = name === "check" ? await runCheck(args) : await runRender(args)
    for (const l of r.lines) (r.ok ? console.log : console.error)(l)
    if (r.unreachable?.length) {
      console.error(`응답 없는 주소 — ${r.unreachable.join(" · ")}`)
      process.exit(1)
    }
    process.exit(r.ok ? 0 : 1)
  } catch (e) {
    die(e.message)
  }
}

async function theme(args) {
  const o = { overrides: {}, allow: {} }
  const css = {}
  for (let i = 0; i < args.length; i += 2) {
    const [k, v] = [args[i], args[i + 1]]
    if (v === undefined) die(`값이 없습니다 — ${k}`)
    if (k === "--seed" || k === "--info" || k === "--ink") o[k.slice(2)] = v
    else if (k === "--name" || k === "--root") css[k.slice(2)] = v
    else if (k === "--override" || k === "--allow" || k === "--extra") {
      const at = v.indexOf("=")
      if (at < 1) die(`${k}는 이름=값 형식입니다 — ${v}`)
      const [role, mode] = v.slice(0, at).split(".")
      const val = v.slice(at + 1)
      if (k === "--allow") o.allow[role] = val
      else {
        const to = k === "--extra" ? (css.extra ??= {}) : o.overrides
        to[role] = mode ? { ...(to[role] ?? {}), [mode]: val } : val
      }
    } else die(`모르는 옵션 — ${k}`)
  }
  if (!o.seed) die("--seed가 필요합니다")
  // 패키지 빌드(dist)가 있어야 하는 것은 theme뿐 — copies는 dist 없이 돈다(레포의 정적 검사가 빌드 전에 호출한다)
  const { createTheme, themeToCss } = await import("../dist/theme/index.js")
  try {
    process.stdout.write(themeToCss(createTheme(o), css))
  } catch (e) {
    die(e.message)
  }
}

// kriedombu-ui는 모듈 스코프의 저장소를 품는다 — 중복 설치되면 갈린다: 64 토스트 큐(전역 열쇠로 버티지만 개발 오류) ·
// 76 SetCrumb의 마지막 항목 글(상단 바와 화면이 다른 사본을 보면 글이 안 바뀜). HeroUI · react-aria-components · React는 컨텍스트를 나눠 가진다.
// 사본은 실제 경로(심링크를 푼 위치)로 센다. 세는 것은 앱에서 닿는 것만 — 앱 node_modules에서 시작해 패키지마다 제 node_modules(npm 중첩)와
// 제가 놓인 node_modules(pnpm은 의존성을 같은 폴더의 형제 심링크로 둔다 — pnpm 문서 「symlinked node_modules structure」)를 따라간다.
// .pnpm 가상 저장소를 통째로 훑지 않는다 — 버전을 바꾼 뒤 이전 버전이 한동안 남아(modules-cache-max-age 기본 7일) 닿지 않는 사본을 중복으로 셌다(D6 빈 앱)
function copies(dir) {
  const NAMES = [
    "kriedombu-ui",
    "@heroui/react",
    "react-aria-components",
    // RouterProvider · useRouter · 알림 영역의 컨텍스트가 여기 있다(D5 찾은 것 26)
    "react-aria",
    "react",
    "react-dom",
  ]
  const root = diskPath(path.resolve(dir ?? "."))
  if (!existsSync(path.join(root, "node_modules")))
    die(
      `중복 설치 검사 — ${root}에 node_modules가 없습니다(설치한 뒤 돌립니다)`
    )
  /** 이름 → 실제 경로들 */
  const found = new Map(NAMES.map((n) => [n, new Set()]))
  const seen = new Set()
  const visit = (at) => {
    if (!existsSync(at)) return
    const real = diskPath(at)
    if (seen.has(real)) return
    seen.add(real)
    for (const name of readdirSync(at)) {
      if (name.startsWith(".")) continue
      const p = path.join(at, name)
      if (name.startsWith("@")) {
        for (const sub of readdirSync(p))
          pkg(`${name}/${sub}`, path.join(p, sub))
        continue
      }
      pkg(name, p)
    }
  }
  const pkg = (name, at) => {
    if (!existsSync(path.join(at, "package.json"))) return
    const real = diskPath(at)
    found.get(name)?.add(real)
    visit(path.join(real, "node_modules"))
    // 제가 놓인 node_modules — 이름에 @범위가 있으면 두 단 위
    const home = path.dirname(name.includes("/") ? path.dirname(real) : real)
    if (path.basename(home) === "node_modules") visit(home)
  }
  visit(path.join(root, "node_modules"))
  const bad = [...found].filter(([, s]) => s.size > 1)
  if (bad.length)
    die(
      `피어 설치 검사 실패 — 하나만 설치돼야 하는 패키지가 여럿(앱의 overrides — npm은 package.json · pnpm은 pnpm-workspace.yaml — 로 한 버전에 맞춥니다)\n${bad
        .map(
          ([n, s]) =>
            `- ${n} ×${s.size}\n${[...s]
              .map((p) => {
                const { version } = JSON.parse(
                  readFileSync(path.join(p, "package.json"), "utf8")
                )
                return `    ${version} ${p}`
              })
              .join("\n")}`
        )
        .join("\n")}`
    )
  console.log(
    `피어 설치 검사 통과 — ${[...found]
      .filter(([, s]) => s.size)
      .map(([n]) => n)
      .join(" · ")} 하나씩`
  )
}
