// 그림 비교 기준 캐시 되살리기 — 기준 PNG는 커밋하지 않으므로(05:26) 캐시(레포 밖 BASE_CACHE)가 비면 check:visual이 차이 그림을 만들지 못한다
// (「기준 그림 없음」 빨강). 이 명령이 기준 목록의 「판」(승인 회차의 커밋)을 레포 밖에 풀어 다시 찍고, 목록과 바이트까지 같은 그림을 캐시에 넣는다
// 사용: `pnpm visual:restore` — check:visual과 같은 좁히기(PARTS · VISUAL_PART · THEME · WIDTH · RADIUS · COMBOS · VISUAL_JOBS)를 그대로 넘긴다
// 차례: ① git archive <판> → 레포 밖 임시 폴더(VISUAL_RESTORE_DIR · 기본 OS 임시 폴더/kriedombu-ui-visual-restore-<판 7자>)
//       ② 지금 레포의 기준 목록을 그 폴더에 넣음(판 커밋에는 그 판을 찍은 목록이 아직 없다) ③ pnpm install(오프라인 먼저) ④ pnpm build:review
//       ⑤ node scripts/check-visual.mjs — 목록과 같은 그림이 캐시에 들어간다. 그 회차의 빨강은 「판이 목록대로 찍히지 않음」(흔들림 · 환경 달라짐)이라 그대로 알린다
//       ⑥ 폴더를 지움(VISUAL_RESTORE_KEEP=1이면 남김)
import { execFileSync, spawnSync } from "node:child_process"
import { copyFileSync, existsSync, mkdirSync, rmSync } from "node:fs"
import os from "node:os"
import path from "node:path"

import { REPO, SHA_FILE } from "./lib/visual.mjs"
import { readShaList } from "./lib/visual-shots.mjs"

const list = readShaList()
if (!list?.판) {
  console.error(`기준 목록에 판이 없다: ${SHA_FILE}`)
  process.exit(2)
}
const dir = path.resolve(
  process.env.VISUAL_RESTORE_DIR ??
    path.join(os.tmpdir(), `kriedombu-ui-visual-restore-${list.판.slice(0, 7)}`)
)
if (dir === REPO || dir.startsWith(REPO + path.sep)) {
  console.error(`되살리기 폴더는 레포 밖에 둔다 — ${dir}`)
  process.exit(2)
}
const run = (cmd, args, opts = {}) => {
  console.log(`$ ${cmd} ${args.join(" ")}`)
  const r = spawnSync(cmd, args, { cwd: dir, stdio: "inherit", ...opts })
  return r.status ?? 1
}
if (!existsSync(path.join(dir, "package.json"))) {
  mkdirSync(dir, { recursive: true })
  const tar = execFileSync("git", ["archive", "--format=tar", list.판], {
    cwd: REPO,
    maxBuffer: 1 << 30,
  })
  const x = spawnSync("tar", ["-x", "-C", dir], { input: tar })
  if (x.status) {
    console.error(`판 ${list.판.slice(0, 7)}을 풀지 못했다`)
    process.exit(1)
  }
}
copyFileSync(SHA_FILE, path.join(dir, path.relative(REPO, SHA_FILE)))
let code =
  run("pnpm", ["install", "--frozen-lockfile", "--prefer-offline"]) ||
  (existsSync(path.join(dir, ".next/BUILD_ID")) &&
  process.env.VISUAL_RESTORE_KEEP === "1"
    ? 0
    : run("pnpm", ["build:review"]))
if (!code)
  code = run("node", ["scripts/check-visual.mjs"], {
    env: { ...process.env, VISUAL_TMP: `${dir}-회차` },
  })
if (process.env.VISUAL_RESTORE_KEEP !== "1")
  rmSync(dir, { recursive: true, force: true })
console.log(
  code
    ? `되살리기: 판 ${list.판.slice(0, 7)}에서 찍은 그림이 목록과 다른 것이 있다(위) — 그 줄은 캐시에 넣지 않았다`
    : `되살리기: 판 ${list.판.slice(0, 7)}의 그림을 캐시에 넣었다`
)
process.exit(code)
