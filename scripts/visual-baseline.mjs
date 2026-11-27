// 그림 비교의 기준 그림(첫 일 3절 표 12) — 승인한 견본(맨 위 부품-견본.html)을 부품 × 상태 × 밀도 × 테마 × 폭 × 모서리로 찍는다
// 사용: `pnpm visual:baseline` → research/기준-그림/찍음/<번호>-<slug>/<상태>-<밀도>-<테마>-<폭>-<모서리>.png + 목록.json(.gitignore — 커밋하지 않음)
//   찍은 뒤 커밋한 sha256 목록(research/기준-그림/기준.sha256.json)과 바이트까지 같은지 대조한다 — 다르면 「기준이 흔들림」(1)
//   VISUAL_APPROVE=1이면 대조하지 않고 이번 조합의 줄을 목록에 새로 쓴다 — 사람이 견본을 승인했을 때만
//   VISUAL_OUT=<폴더>면 그 폴더에 찍는다 · DENSITY · THEME · WIDTH · RADIUS · COMBOS로 조합을 좁힌다(길면 묶음으로 나눠 돌린다) ·
//   PARTS=<slug,…>이면 그 부품의 짝만(절 통째 그림 빼고) 찍고 그 줄만 대조 · 승인한다 ·
//   VISUAL_PART=<k>/<n>이면 일감 목록의 k번째 토막만 찍고 그 줄만 대조 · 승인한다(기계가 바빠 한 조합도 한 명령에 다 못 찍을 때) ·
//   VISUAL_JOBS=<n>이면 n개 페이지가 조합을 나눠 찍는다(기본 1) · VISUAL_SPLIT=<n>이면 한 조합의 일감도 n토막으로 나눈다(폭 360처럼 한 조합이 길 때)
// 찍는 법 · 조합(48)은 scripts/lib/visual.mjs 머리, 굽기 · 대조 · 승인은 scripts/lib/visual-bake.mjs 머리에 있다
// - 견본에 없는 그림(올림 · 초점 · 누름 · 열린 창 · 우리 테마 19 가운데 뽑은 15)은 찍지 않는다 — 기준이 될 수 없다
// - 견본 선택자가 요소 하나를 가리키지 않으면 실패(1). 찍기 전에 이번 조합의 지난 그림(*-<조합>.png)을 지운다
import {
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs"
import path from "node:path"

import {
  approve,
  bake,
  partOf,
  reportVerify,
  verify,
} from "./lib/visual-bake.mjs"
import {
  BAKE_DIR,
  DENSITIES,
  JOBS,
  MANIFEST,
  RADII,
  SAMPLE_HTML,
  THEMES,
  WIDTHS,
  comboKey,
  combos,
  sha,
} from "./lib/visual.mjs"

const OUT = process.env.VISUAL_OUT
  ? path.resolve(process.env.VISUAL_OUT)
  : BAKE_DIR
const APPROVE = process.env.VISUAL_APPROVE === "1"
/** PARTS=<slug,…> — 그 부품의 짝만 찍고 그 줄만 대조 · 승인(절 통째 그림은 빼고) */
const PARTS = process.env.PARTS?.split(",").filter(Boolean)
const list = combos()
const ALL = DENSITIES.length * THEMES.length * WIDTHS.length * RADII.length
const all = list.length === ALL

// 지난 그림 지우기 — 이번 조합만
const tails = list.map((c) => `-${comboKey(c)}.png`)
mkdirSync(OUT, { recursive: true })
for (const dir of readdirSync(OUT)) {
  const p = path.join(OUT, dir)
  if (!statSync(p).isDirectory()) continue
  for (const f of readdirSync(p))
    if (tails.some((x) => f.endsWith(x))) rmSync(path.join(p, f))
}

console.log(
  `기준 굽기: 조합 ${list.length}/${ALL}${partOf() ? ` · 일감 토막 ${partOf().k}/${partOf().n}` : ""} · 페이지 ${JOBS} → ${OUT}${APPROVE ? " · 승인" : ""}`
)
const b = await bake({ out: OUT, list, slugs: PARTS })
writeFileSync(
  path.join(OUT, MANIFEST),
  JSON.stringify(
    {
      설명: "pnpm visual:baseline이 이번에 찍은 것 — 커밋하지 않는다(승인한 값은 research/기준-그림/기준.sha256.json)",
      견본: {
        파일: path.basename(SAMPLE_HTML),
        sha256: sha(readFileSync(SAMPLE_HTML)),
      },
      크로미엄: b.chromium,
      조합: list.map(comboKey),
      그림: b.files,
      글: b.texts,
    },
    null,
    1
  ) + "\n"
)
const n = Object.keys(b.files).length
const bytes = Object.values(b.files).reduce((s, v) => s + (v.바이트 ?? 0), 0)
console.log(
  `찍음 ${n}장 · ${(bytes / 1024 / 1024).toFixed(1)}MB · ${(b.ms / 1000).toFixed(0)}초`
)

let bad = b.fail.length > 0
if (APPROVE) {
  if (b.fail.length) console.error("찍기 실패가 있어 승인하지 않는다")
  else {
    const r = approve({
      files: b.files,
      list,
      slugs: PARTS,
      chromium: b.chromium,
      all,
    })
    console.log(`승인: sha256 목록 ${r.장}장 · 조합 ${r.조합}`)
  }
} else {
  const v = verify({ files: b.files, list, slugs: PARTS })
  reportVerify(v, n)
  if (!v.ok) bad = true
}
if (b.fail.length) {
  for (const f of b.fail) console.error(`  - ${f}`)
  console.error(`실패 ${b.fail.length}건`)
}
process.exit(bad ? 1 : 0)
