// 데모 앱의 TS 파일(경로 별칭 @/ · 확장자 없는 상대 경로)을 node로 바로 import하는 길 — 목 데이터 점검(check:fixtures)이 목의 생성 함수를 호출한다
// node 24는 .ts의 타입을 제거해 돌리지만(type stripping) tsconfig의 paths와 확장자 없는 경로는 풀지 않는다 — 그 둘만 여기서 푼다.
// 쓰는 쪽: `import { register } from "node:module"; register("./lib/ts-alias.mjs", import.meta.url)` 뒤에 동적 import
import { existsSync, statSync } from "node:fs"
import path from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..")
const EXTS = [".ts", ".tsx", "/index.ts", "/index.tsx"]

function find(base) {
  if (existsSync(base) && statSync(base).isFile()) return base
  for (const e of EXTS) if (existsSync(base + e)) return base + e
  return null
}

export async function resolve(specifier, context, next) {
  const fromTs =
    context.parentURL && /\.tsx?$/.test(new URL(context.parentURL).pathname)
  let base = null
  if (specifier.startsWith("@/")) base = path.join(ROOT, specifier.slice(2))
  else if (
    fromTs &&
    (specifier.startsWith("./") || specifier.startsWith("../"))
  )
    base = path.resolve(
      path.dirname(fileURLToPath(context.parentURL)),
      specifier
    )
  if (base) {
    const hit = find(base)
    if (hit) return next(pathToFileURL(hit).href, context)
  }
  return next(specifier, context)
}
