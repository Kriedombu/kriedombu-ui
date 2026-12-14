// 패키지 앱(첫 일 3절 7 · 8 — 기준 주소의 「묶음」 = `pnpm pack`을 설치한 앱) — 레포 밖 KUI_PACK_DIR에 데모 앱을 옮기고
// components/ 대신 tgz를 설치해 빌드한다. 띄우기 · 테스트는 스위치 하나: KUI_SOURCE=pack pnpm check:parts (scripts/lib/source.mjs)
//   ① pnpm pack(prepack이 pnpm pkg:build) → tgz  ② 데모 앱 파일을 옮김 — components/는 옮기지 않는다
//   ③ 데모 앱이 components/를 import하는 위치는 CSS 셋뿐(JS는 이미 kriedombu-ui · kriedombu-ui/next로 import한다 — 린트) → 패키지 이름으로.
//      그 밖에 components/를 import하는 곳이 있으면 멈춘다  ④ tsconfig의 kriedombu-ui paths를 뺀다(node_modules의 exports로 찾게)
//   ⑤ package.json = 레포의 dependencies · devDependencies + kriedombu-ui(tgz). 잠금 파일도 레포 것을 옮겨 같은 버전으로 푼다 —
//      사본과 패키지의 차이가 패키지 경계 하나뿐이게(잠금 없이 새로 풀면 @adobe/react-spectrum 3.47.7이 react-aria-components 1.22.1을
//      하나 더 들여 check:copies가 실패한다 — 2026-11-27 측정. 빈 앱(W4a)이 볼 일)  ⑥ pnpm install → next build
// 환경: NEXT_PUBLIC_REVIEW(기본 1 — 검토 빌드. 0이면 일반 빌드) · KUI_PACK_DIR(없으면 레포 경로마다 다른 임시 폴더 — scripts/lib/source.mjs)
import { execFileSync } from "node:child_process"
import {
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs"
import path from "node:path"

import { PACK_DIR, REPO } from "./lib/source.mjs"
import { cmdArgs, relPath } from "../bin/platform.mjs"

const MARK = ".kui-pack-app"
const run = (cmd, args, opts = {}) =>
  execFileSync(...cmdArgs(cmd, args, { stdio: "inherit", ...opts }))

// 지우기 전에 우리가 만든 폴더인지 본다 — 남의 폴더를 지우지 않는다
if (
  existsSync(PACK_DIR) &&
  readdirSync(PACK_DIR).length &&
  !existsSync(path.join(PACK_DIR, MARK))
) {
  console.error(
    `${PACK_DIR}에 패키지 앱이 아닌 파일이 있다 — 지우지 않고 멈춘다(KUI_PACK_DIR를 바꾸거나 비운다)`
  )
  process.exit(2)
}
rmSync(PACK_DIR, { recursive: true, force: true })
mkdirSync(PACK_DIR, { recursive: true })
writeFileSync(path.join(PACK_DIR, MARK), "pnpm pkg:app이 만든 폴더\n")

// ① 패키지 파일
run("pnpm", ["pack", "--pack-destination", PACK_DIR], { cwd: REPO })
const tgz = readdirSync(PACK_DIR).find((f) => f.endsWith(".tgz"))
if (!tgz) throw new Error("tgz가 없다")

// ② 데모 앱 파일
const COPY = [
  "app",
  "lib",
  "hooks",
  "public",
  "next.config.ts",
  "postcss.config.mjs",
  "pnpm-workspace.yaml",
  "pnpm-lock.yaml",
  // 판정 목차(검토 빌드의 / — app/(kui)/review-index.tsx)가 읽는 W2 판정
  "docs/W2-컴포넌트판정.json",
  // 예제 페이지(D10 ⑤ — app/examples/[slug]가 그림). 앱 형태 파일이라 패키지 앱에서는 설치한 패키지로 빌드된다(앱이 dist/examples를 옮겨 쓴 모습)
  "examples",
]
for (const f of COPY)
  if (existsSync(path.join(REPO, f))) {
    mkdirSync(path.dirname(path.join(PACK_DIR, f)), { recursive: true })
    cpSync(path.join(REPO, f), path.join(PACK_DIR, f), { recursive: true })
  }

// ③ components/를 import하는 위치
const CSS = [
  [/(?:\.\.\/)+components\/styles\/layers\.css/g, "kriedombu-ui/layers.css"],
  [/(?:\.\.\/)+components\/styles\.css/g, "kriedombu-ui/styles.css"],
  [
    /(?:\.\.\/)+components\/themes\/([\w-]+)\.css/g,
    "kriedombu-ui/theme/$1.css",
  ],
]
const walk = (dir) =>
  readdirSync(dir).flatMap((n) => {
    const p = path.join(dir, n)
    return statSync(p).isDirectory() ? walk(p) : [p]
  })
const left = []
for (const f of walk(PACK_DIR).filter((x) => /\.(css|tsx?|mjs)$/.test(x))) {
  let text = readFileSync(f, "utf8")
  if (f.endsWith(".css"))
    for (const [re, to] of CSS) text = text.replace(re, to)
  writeFileSync(f, text)
  for (const [, spec] of text.matchAll(
    /(?:from|import)\s*\(?\s*["']([^"']*components\/[^"']*)["']/g
  ))
    if (/^(?:\.\.?\/|@\/)/.test(spec))
      left.push(`${relPath(PACK_DIR, f)} — ${spec}`)
}
if (left.length) {
  console.error(
    `패키지 앱 실패 — 데모 앱이 패키지 이름이 아닌 경로로 components/를 import한다\n- ${left.join("\n- ")}`
  )
  process.exit(1)
}

// ④ tsconfig
const ts = JSON.parse(readFileSync(path.join(REPO, "tsconfig.json"), "utf8"))
for (const k of Object.keys(ts.compilerOptions.paths))
  if (k.startsWith("kriedombu-ui")) delete ts.compilerOptions.paths[k]
writeFileSync(
  path.join(PACK_DIR, "tsconfig.json"),
  JSON.stringify(ts, null, 2) + "\n"
)

// ⑤ package.json
const pkg = JSON.parse(readFileSync(path.join(REPO, "package.json"), "utf8"))
writeFileSync(
  path.join(PACK_DIR, "package.json"),
  JSON.stringify(
    {
      name: "kriedombu-ui-pack-app",
      private: true,
      type: "module",
      dependencies: { ...pkg.dependencies, "kriedombu-ui": `file:./${tgz}` },
      devDependencies: pkg.devDependencies,
      packageManager: pkg.packageManager,
      engines: pkg.engines,
    },
    null,
    2
  ) + "\n"
)

// ⑥ 설치 · 빌드
run("pnpm", ["install", "--prefer-offline", "--no-frozen-lockfile"], {
  cwd: PACK_DIR,
})
// 설치한 위치의 피어 하나(00-공통 7 · UC-다-03) — 패키지 설치에서도 check:copies가 맞는가
run(process.execPath, [path.join(REPO, "scripts/check-copies.mjs"), PACK_DIR])
const review = process.env.NEXT_PUBLIC_REVIEW ?? "1"
run("pnpm", ["exec", "next", "build"], {
  cwd: PACK_DIR,
  env: { ...process.env, NEXT_PUBLIC_REVIEW: review },
})
console.log(
  `패키지 앱 — ${PACK_DIR} · ${tgz} · ${review === "1" ? "검토" : "일반"} 빌드. 테스트: KUI_SOURCE=pack pnpm check:parts`
)
