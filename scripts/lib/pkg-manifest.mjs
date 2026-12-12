// 패키지 파일(pnpm pack)에 들어가는 package.json — 레포의 package.json 하나를 데모 앱과 패키지가 함께 쓰므로(첫 일 1A) 묶을 때 패키지 부분만 남긴다.
// .pnpmfile.mjs의 beforePacking이 호출하고, `pnpm check:pkg`가 같은 함수로 tgz 안의 것과 대조한다.
//   - dependencies = dist가 import하는 바깥 패키지 − 피어. 버전은 레포 package.json의 것 그대로(데모 앱만 쓰는 next · Sentry · 글꼴 … 은 빠진다)
//   - 피어(react · HeroUI · react-aria · Tailwind · next)는 peerDependencies로만 — 둘이 깔리면 저장소 · 컨텍스트가 갈린다(00-공통 7)
//   - devDependencies · scripts · packageManager는 데모 앱의 것이라 뺀다
// 레포 package.json의 dependencies를 그대로 두는 이유: `pnpm check:audit`(pnpm audit --prod)가 데모 앱의 next 등을 계속 재게
//   - "private": true는 둔다(D5 권고 27) — 패키지는 비공개 GitHub 레포 · tgz로 나누고 레지스트리에 publish하지 않는다. 레지스트리로 나누게 되면 여기서 뺀다
//   - engines(node 26)도 그대로 — 테스트한 버전만 적는다(README 1 · 피어와 같은 원칙 · D5 권고 28)
//   - "sideEffects": CSS만(결정 198 · D18) — 없으면 번들러가 dist/index.js의 export * 묶음을 통째로 남겨 안 쓰는 컴포넌트까지 앱에 포함된다
//     (예제 앱 빈 페이지 JS 334.8KB → 254.6KB). 레포 package.json에는 두지 않는다 — 데모 앱 파일까지 부작용 없음이 되므로 묶을 때만
import fs from "node:fs"
import path from "node:path"
import { relPath } from "../../bin/platform.mjs"

// tsc가 낸 문장 머리의 import · export … from, 가져오기만 하는 import "x", 늦게 가져오는 import("x")
const IMPORT =
  /^\s*(?:(?:import|export)\b[^;"'`]*?\bfrom\s*|import\s*)["']([^"']+)["']|\bimport\(\s*["']([^"']+)["']\s*\)/gm

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => {
    const p = path.join(dir, d.name)
    return d.isDirectory() ? walk(p) : [p]
  })
}

/** dist의 .js가 import하는 바깥 패키지 이름들(node: 내장 · 상대 경로 제외) → Map(이름 → import한 파일들) */
export function bareImports(dist) {
  const out = new Map()
  for (const f of walk(dist).filter((x) => x.endsWith(".js")))
    for (const [, a, b] of fs.readFileSync(f, "utf8").matchAll(IMPORT)) {
      const spec = a ?? b
      if (
        spec.startsWith(".") ||
        spec.startsWith("/") ||
        spec.startsWith("node:")
      )
        continue
      const parts = spec.split("/")
      const name = spec.startsWith("@") ? parts.slice(0, 2).join("/") : parts[0]
      if (!out.has(name)) out.set(name, new Set())
      out.get(name).add(relPath(dist, f))
    }
  return out
}

/** 패키지가 부작용 있다고 알리는 파일 — CSS만. dist의 JS는 맨 import(가져오기만 하는 import "x")를 두지 않는다(check:pkg ⑪) */
export const SIDE_EFFECTS = ["**/*.css"]

export function packedManifest(pkg, dist) {
  const peers = new Set(Object.keys(pkg.peerDependencies ?? {}))
  const deps = {}
  for (const name of [...bareImports(dist).keys()].sort()) {
    if (peers.has(name)) continue
    const v = pkg.dependencies?.[name]
    if (!v)
      throw new Error(
        `패키지 파일 실패 — dist가 import하는 ${name}이 dependencies · peerDependencies 어디에도 없다`
      )
    deps[name] = v
  }
  const out = { ...pkg, sideEffects: SIDE_EFFECTS, dependencies: deps }
  delete out.devDependencies
  delete out.scripts
  delete out.packageManager
  return out
}
