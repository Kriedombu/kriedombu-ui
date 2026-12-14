#!/usr/bin/env node
// 문서 사이트를 공개 미리보기 레포(Kriedombu/kriedombu-ui-readme-preview)로 내보낸다(결정 223).
// 원본은 이 레포(비공개)다 — 공개 레포는 여기서 복사한 것이고 거기서 고치지 않는다.
//   node scripts/site-export.mjs <공개 레포 작업 폴더>
// 하는 일: ① 공개 빌드에 필요한 파일만 옮김(git이 아는 파일만) ② 옮기면서 고객사 · 프로젝트 이름과 사용자 말 인용을 바꿈
//          ③ 공개 레포용 package.json · .gitignore를 씀 ④ 옮긴 결과를 다시 훑어 남은 것이 있으면 종료 코드 1
// 손대지 않는 것: 대상 폴더의 README.md · .git · .vercel · node_modules · .next
import { execFileSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"

const ROOT = path.join(import.meta.dirname, "..")
const OUT = process.argv[2] && path.resolve(process.argv[2])
if (!OUT || !fs.existsSync(path.join(OUT, ".git"))) {
  console.error(
    "사용법: node scripts/site-export.mjs <공개 레포 작업 폴더(.git이 있는 곳)>"
  )
  process.exit(2)
}

/** 통째로 옮기는 폴더 — 대상의 같은 폴더는 먼저 비운다(지운 파일이 남지 않게) */
const DIRS = ["app", "components", "examples", "lib", "public", "docs/명세"]
/** 하나씩 옮기는 파일 */
const FILES = [
  "docs/intro.md",
  "docs/getting-started.md",
  "docs/composition.md",
  "docs/templates.md",
  "docs/theming.md",
  "docs/checks.md",
  "docs/ai-agents.md",
  "docs/api.md",
  "docs/support.md",
  "docs/development.md",
  "docs/W2-컴포넌트판정.json",
  "pnpm-lock.yaml",
  "pnpm-workspace.yaml",
  "postcss.config.mjs",
  "next.config.ts",
  "tsconfig.json",
  "LICENSE",
  "CHANGELOG.md",
  ".prettierrc",
]
const TEXT = /\.(ts|tsx|mts|mjs|js|json|md|css|txt|yaml|yml|svg)$/

/** 옮기면서 바꾸는 것 — [정규식, 바꿀 글, 걸 파일(없으면 모두)]. 순서대로 */
const REWRITE = [
  // 데모 화면 속 데모 글(프로젝트 이름이 아니라 상품 말로 쓰인 자리)
  [/사케 병/g, "병"],
  [/사케 상세/g, "상품 상세"],
  // 프로젝트 이름
  [/사케/g, "프로젝트 B"],
  [/\bsake\b/g, "project-b"],
  [/대관/g, "프로젝트 C", /^docs\/명세\//],
  [/trade-doc-ai/g, "프로젝트 D"],
  [/ddd-b2b-order-web/g, "darren-web"],
  [/ddd-b2b-order-admin/g, "darren-admin"],
  // 사용자 말 인용 — 인용문만 지우고 날짜 · 결정은 남긴다
  [
    /(사용자(?:가| 말| 판정)?(?: [0-9A-Z][0-9A-Za-z-]*)?) 「[^」]{0,300}」(?:(?: · | )「[^」\n]*」)*/g,
    (_, head) => (/말|판정/.test(head) ? head : `${head} 요청`),
  ],
  // 비공개 레포로 가는 링크 — 릴리스 링크는 공개 레포로(앞서 공개 레포가 쓰던 꼴), 읽을 수 없는 곳은 그렇다고 적는다
  [
    /github\.com\/Kriedombu\/kriedombu-ui\/releases\/tag\/(v[\d.]+)/g,
    "github.com/Kriedombu/kriedombu-ui-readme-preview/releases/tag/$1",
    /^CHANGELOG\.md$/,
  ],
  [
    /\*\*전체 변경 기록:\*\* (https:\/\/github\.com\/Kriedombu\/kriedombu-ui\/compare\/)/g,
    "**전체 변경 기록(kriedombu-ui 저장소 읽기 권한 필요):** $1",
    /^CHANGELOG\.md$/,
  ],
  [
    /\[([^\]]+)\]\(https:\/\/github\.com\/Kriedombu\/kriedombu-ui\/(?:blob|tree)\/master\/[^)]+\)/g,
    (_, name) => `레포의 \`${name}\``,
    /^docs\/development\.md$/,
  ],
]
/** 옮긴 뒤 남아 있으면 안 되는 것 */
const FORBID = [
  /사케|\bsake\b|trade-doc|ddd-b2b/,
  /(사용자(?:가| 말| 판정)?(?: [0-9A-Z][0-9A-Za-z-]*)?) 「/,
  /\/Users\/|C:\\Users|@gmail\.com|clarko|cheonaru|PanicBear/i,
]

const tracked = (p) =>
  execFileSync("git", ["ls-files", "-z", "--", p], {
    cwd: ROOT,
    encoding: "utf8",
  })
    .split("\0")
    .filter(Boolean)

for (const d of DIRS)
  fs.rmSync(path.join(OUT, d), { recursive: true, force: true })
const files = [...DIRS.flatMap(tracked), ...FILES]
let changed = 0
for (const rel of files) {
  const to = path.join(OUT, rel)
  fs.mkdirSync(path.dirname(to), { recursive: true })
  if (!TEXT.test(rel)) {
    fs.copyFileSync(path.join(ROOT, rel), to)
    continue
  }
  const src = fs.readFileSync(path.join(ROOT, rel), "utf8")
  let text = src
  for (const [re, by, only] of REWRITE)
    if (!only || only.test(rel)) text = text.replace(re, by)
  // 잠금 파일 — 공개 레포에는 .pnpmfile.mjs(패키지 묶을 때만 쓰는 훅)가 없으므로 그 체크섬 줄을 뺀다(있으면 frozen 설치가 멈춤)
  if (rel === "pnpm-lock.yaml")
    text = text.replace(/^pnpmfileChecksum: .*\n\n?/m, "")
  if (text !== src) changed++
  fs.writeFileSync(to, text)
}

// 공개 레포용 package.json — 의존성은 그대로(잠금 파일과 맞아야 함), 스크립트는 사이트를 띄우는 것만
const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, "package.json"), "utf8"))
const site = {
  name: "kriedombu-ui-site",
  version: pkg.version,
  private: true,
  type: pkg.type,
  license: pkg.license,
  description: "kriedombu-ui 문서 사이트 — 원본 레포에서 내보낸 사본입니다.",
  scripts: {
    dev: "next dev -p 3000",
    build: "NEXT_PUBLIC_REVIEW=0 next build",
    start: "next start",
  },
  dependencies: pkg.dependencies,
  devDependencies: pkg.devDependencies,
  packageManager: pkg.packageManager,
  // Vercel은 범위 꼴(>=26.13.1 <27)을 받지 않고 경고한다 — 메이저 버전 꼴로 적는다
  engines: { node: "26.x" },
  // 소개 페이지가 「테스트한 버전」을 여기서 읽는다
  peerDependencies: pkg.peerDependencies,
  peerDependenciesMeta: pkg.peerDependenciesMeta,
}
fs.writeFileSync(
  path.join(OUT, "package.json"),
  JSON.stringify(site, null, 2) + "\n"
)
fs.writeFileSync(
  path.join(OUT, ".gitignore"),
  [
    "node_modules/",
    ".next/",
    ".next-*/",
    ".vercel/",
    ".env*",
    "next-env.d.ts",
    ".DS_Store",
    "*.tsbuildinfo",
    "",
  ].join("\n")
)

// 다시 훑기 — 옮긴 파일에 남은 것
const left = []
for (const rel of [...files, "package.json"]) {
  if (!TEXT.test(rel) || rel === "pnpm-lock.yaml") continue
  const lines = fs.readFileSync(path.join(OUT, rel), "utf8").split("\n")
  lines.forEach((l, i) => {
    for (const re of FORBID)
      if (re.test(l)) left.push(`${rel}:${i + 1} ${l.trim().slice(0, 120)}`)
  })
}
console.log(
  `옮긴 파일 ${files.length + 2} · 바꾼 파일 ${changed} · 남은 것 ${left.length}`
)
if (left.length) {
  console.log(left.join("\n"))
  process.exit(1)
}
