// 패키지 빌드(첫 일 3절 1) — components/ → dist/. 들이는 도구 없이 tsc(이미 있음)로 ESM · 타입을 내고 CSS · 테마 · 토큰은 그대로 옮긴다
//   - tsconfig.pkg.json: 상대 경로의 .ts · .tsx를 .js로 바꿔 적고(rewriteRelativeImportExtensions) 파일 머리의 "use client"는 그대로 남는다
//   - CSS: styles.css · styles/*.css → dist 같은 위치 · 프리셋 테마 components/themes/*.css → dist/themes(내보내기 ./theme/*.css)
//   - 토큰: tokens/tokens.json(DTCG) 등 JSON은 원본 글자 그대로. 원본 tokens/source.mjs는 빌드 도구의 것이라 넣지 않는다
//   - 에이전트 지식(D10 ⑤): 컴포넌트 매니페스트 components/manifest/**/*.json(위 JSON과 같은 길) · 앱 AGENTS.md 샘플 components/manifest/AGENTS.md →
//     dist/manifest/ · 예제 페이지 examples/*.tsx → dist/examples/(앱이 옮겨 쓰는 원본 글 — 컴파일하지 않는다)
// 검사는 `pnpm check:pkg`(scripts/check-pkg.mjs)
import { execFileSync } from "node:child_process"
import { cpSync, mkdirSync, readdirSync, rmSync } from "node:fs"
import path from "node:path"

import { cmdArgs } from "../bin/platform.mjs"

rmSync("dist", { recursive: true, force: true })
execFileSync(
  ...cmdArgs("pnpm", ["exec", "tsc", "-p", "tsconfig.pkg.json"], {
    stdio: "inherit",
  })
)
cpSync("components/styles.css", "dist/styles.css")
// tsc는 JSON을 다시 써서(들여쓰기 4) 원본과 글자가 달라진다 — 원본 그대로 덮는다(tokens.json은 내보내기 ./tokens.json)
for (const f of readdirSync("components", { recursive: true }))
  if (f.endsWith(".json") || f === path.join("manifest", "AGENTS.md")) {
    mkdirSync(path.dirname(`dist/${f}`), { recursive: true })
    cpSync(`components/${f}`, `dist/${f}`)
  }
mkdirSync("dist/examples", { recursive: true })
for (const f of readdirSync("examples").filter((x) => x.endsWith(".tsx")))
  cpSync(`examples/${f}`, `dist/examples/${f}`)
for (const dir of ["styles", "themes"]) {
  mkdirSync(`dist/${dir}`, { recursive: true })
  for (const f of readdirSync(`components/${dir}`).filter((x) =>
    x.endsWith(".css")
  ))
    cpSync(`components/${dir}/${f}`, `dist/${dir}/${f}`)
}
console.log("패키지 빌드 — dist/")
