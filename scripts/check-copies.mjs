// 피어 설치 검사(명세 00-공통 7 · UC-다-03) — 앱 폴더의 node_modules에 저장소 · 문맥을 나눠 가지면 깨지는 패키지가 하나씩만 있는가
// 쓰는 법: node scripts/check-copies.mjs [앱 폴더]. 사본은 실제 경로(심링크를 푼 자리)로 센다 — pnpm · npm 둘 다
import { existsSync, readdirSync, readFileSync, realpathSync } from "node:fs"
import path from "node:path"

// kriedombu-ui는 모듈 자리의 저장소를 품는다 — 두 벌이면 갈린다: 64 토스트 큐(전역 열쇠로 버티지만 개발 오류) ·
// 76 SetCrumb의 마지막 칸 글(상단바와 화면이 다른 사본을 보면 글이 안 바뀜). 저장소는 패키지 이름 단위로 한 번에 센다
const NAMES = [
  "kriedombu-ui",
  "@heroui/react",
  "react-aria-components",
  "react",
  "react-dom",
]
const root = path.resolve(process.argv[2] ?? ".")
/** 이름 → 실제 경로들 */
const found = new Map(NAMES.map((n) => [n, new Set()]))
const seen = new Set()

function visit(dir) {
  if (!existsSync(dir)) return
  const real = realpathSync(dir)
  if (seen.has(real)) return
  seen.add(real)
  for (const name of readdirSync(dir)) {
    if (name === ".pnpm")
      for (const d of readdirSync(path.join(dir, name)))
        visit(path.join(dir, name, d, "node_modules"))
    if (name.startsWith(".")) continue
    const at = path.join(dir, name)
    if (name.startsWith("@")) {
      for (const sub of readdirSync(at))
        pkg(`${name}/${sub}`, path.join(at, sub))
      continue
    }
    pkg(name, at)
  }
}
function pkg(name, at) {
  if (!existsSync(path.join(at, "package.json"))) return
  const real = realpathSync(at)
  found.get(name)?.add(real)
  visit(path.join(real, "node_modules"))
}

visit(path.join(root, "node_modules"))
const bad = [...found].filter(([, s]) => s.size > 1)
if (bad.length) {
  console.error(
    `피어 설치 검사 실패 — 한 벌이어야 하는 패키지가 여럿\n${bad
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
  process.exit(1)
}
console.log(
  `피어 설치 검사 통과 — ${[...found]
    .filter(([, s]) => s.size)
    .map(([n]) => n)
    .join(" · ")} 한 벌씩`
)
