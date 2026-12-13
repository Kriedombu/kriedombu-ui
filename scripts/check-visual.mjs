// 스크린샷 비교 검사(명세 00-공통 10.7 · 액션플랜-디자인시스템 D3 · 05 「D3 스크린샷 비교 기준 바꿈」) — 컴포넌트 페이지 요소 스크린샷을 마지막으로 승인한 기준과 견준다
// 사용: `pnpm build:review` 뒤 `pnpm check:visual` — 실패면 차이 그림을 보고, 바뀐 모양이 맞으면 `pnpm visual:approve`(사람이 본 뒤에만)
//   ① 찍기: 컴포넌트 목록의 페이지마다 /parts/<slug>(캔버스 보기 — x-kui-view: canvas)를 조합 16(촘촘 × 테마 4 × 너비 2 × radius 2)으로 조각마다 찍는다
//      (찍는 법 · 조각 · 조합은 scripts/lib/visual.mjs 머리 · 찍기는 scripts/lib/visual-shots.mjs)
//   ② 대조: 조각마다 커밋한 기준 목록(research/기준-이미지/기준.sha256.json)의 항목과 견준다
//      - 바이트까지 같음(sha256) → 같음
//      - 다름 → 캐시의 기준 이미지(레포 밖 BASE_CACHE/<sha256>.png)와 화소 비교: 임계값을 넘으면 「넘음」(실패 · 차이 그림), 안이면 「임계값 안」(통과 · 세기만)
//        임계값: 화소 PIXEL(기본 0.1 — pixelmatch 기본값과 같은 YIQ 거리) · 다른 화소 비율 RATIO(기본 0.002) · 크기 차 SIZE(기본 0px)
//        🔴 RATIO · SIZE는 명세에 근거가 없다(00-공통 10.7) — 만든 쪽 제안이고 사람이 정할 것(D3에서도 그대로)
//      - 기준 이미지가 캐시에 없음 → 「기준 이미지 없음」(실패 — 견줄 수 없다. `pnpm visual:restore`로 승인 버전을 다시 찍어 캐시를 채운다)
//      - 보임이 갈림(한쪽만 「안 보임」) → 넘음 · 목록에 없는 조각 → 「새 조각」 · 목록에 있는데 안 찍힘 → 「없어진 조각」(둘 다 실패 — 승인하면 목록에 들어가고 빠진다)
//   좁히기(한 명령이 길면 샤드로): PARTS=<slug,…> · VISUAL_PART=<k>/<n>(컴포넌트 페이지 목록의 코드 예) · THEME · WIDTH · RADIUS · COMBOS=<처음>-<끝>(16 조합 순서) ·
//   VISUAL_JOBS=<n>(한 브라우저 안 동시 페이지 수 · 기본 4). 샤드로 돌리면 이번에 찍은 조합 × 페이지의 항목만 대조한다
//   VISUAL_TMP(기본 사용자 캐시 폴더/kriedombu-ui/visual-run-<레포 경로 해시> — scripts/lib/cache-dir.mjs)에 이번 그림(바뀐 것 · 새것 — VISUAL_KEEP=all이면 모두) · 차이 그림 · 결과.json을 남긴다 —
//   돌 때마다 그 폴더를 비우므로 샤드로 나눠 돌리며 나중에 승인할 것은 샤드마다 VISUAL_TMP를 달리 준다
// - 실패(1): 넘음 · 기준 이미지 없음 · 새 조각 · 없어진 조각 · 찍기 실패 · 페이지 오류 · 기준 목록 없음. 서버는 scripts/lib/server.mjs가 빈 포트에 띄우고 끈다
import { execFileSync } from "node:child_process"
import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs"
import path from "node:path"
import { chromium } from "playwright"

import {
  closeWithin,
  failLine,
  runUnit,
  unitLimit,
} from "./lib/line-timeout.mjs"
import { startServer } from "./lib/server.mjs"
import {
  JOBS,
  RUN_DIR,
  SHA_FILE,
  comboKey,
  combos,
  comparePng,
  launchOptions,
} from "./lib/visual.mjs"
import {
  cachePath,
  inScope,
  parseEntry,
  readShaList,
  shootAll,
  slugsInScope,
  splitRel,
} from "./lib/visual-shots.mjs"
import { folderOf } from "./lib/visual.mjs"
import { relPath } from "../bin/platform.mjs"

const PIXEL = Number(process.env.PIXEL ?? 0.1)
const RATIO = Number(process.env.RATIO ?? 0.002)
const SIZE = Number(process.env.SIZE ?? 0)
const KEEP_ALL = process.env.VISUAL_KEEP === "all"
// ② 대조의 시간 제한 단위 = 요소 스크린샷 하나(기준 ↔ 지금 화소 비교). 상한 = 60초 — 조각 하나의 대조는 1초 안(추정 · 2026-12-01 샤드에서는 다른 그림이 없어 대조가 돌지 않아 못 측정)의 60배 넘게 · LINE_TIMEOUT_MS로 오버라이드
//   (① 찍기의 단위 · 상한은 scripts/lib/visual-shots.mjs)
const LIMIT = unitLimit(60_000)

// ⓪ 찍는 차례에 매인 값 — 서버 데모(_demos의 "use client" 없는 파일)가 모듈 세기(맨 앞 `let`)를 그리면 그 출력에 data-visual-mask가 있어야 한다.
//    서버 프로세스의 세기는 조합을 동시에 찍는 차례에 따라 바뀌어 그림이 찍을 때마다 갈린다(103 「서버가 그린 번호」 360너비 8장 · 2026-12-03 —
//    visual:restore가 승인 그림을 복원하지 못해 「기준 이미지 없음」). 가리는 법은 scripts/lib/visual.mjs FREEZE_CSS
const DEMOS = path.resolve(
  import.meta.dirname,
  process.env.VISUAL_DEMOS ?? "../app/(kui)/parts/_demos"
)
const unmasked = readdirSync(DEMOS)
  .filter((f) => f.endsWith(".tsx"))
  .filter((f) => {
    const src = readFileSync(path.join(DEMOS, f), "utf8")
    return (
      !/^["']use client["']/m.test(src) &&
      /^let \w+/m.test(src) &&
      !/data-visual-mask/.test(src)
    )
  })
if (unmasked.length) {
  console.error(
    `스크린샷 비교 실패 — 서버 데모가 모듈 세기(let)를 그리는데 data-visual-mask가 없다(찍는 차례에 따라 그림이 갈림): ${unmasked.join(" · ")}`
  )
  process.exit(1)
}

const list = combos()
const slugs = slugsInScope()
if (!list.length || !slugs.length) {
  console.error(
    `검사할 것이 없다 — 조합 ${list.length} · 컴포넌트 페이지 ${slugs.length}(좁히기 값을 본다)`
  )
  process.exit(2)
}
const scope = {
  combos: new Set(list.map(comboKey)),
  folders: new Set(slugs.map((p) => folderOf(p.no, p.slug))),
}
const shaList = readShaList()
const want = Object.fromEntries(
  Object.entries(shaList?.그림 ?? {}).filter(([rel]) => inScope(rel, scope))
)
rmSync(RUN_DIR, { recursive: true, force: true })
mkdirSync(RUN_DIR, { recursive: true })
const git = (...a) => execFileSync("git", a, { encoding: "utf8" }).trim()
// 버전 — 이번에 찍은 커밋. visual:restore는 git이 없는 풀어 낸 폴더에서 돌므로 VISUAL_REV로 버전을 주고, 그 회차는 승인할 수 없게 「바뀐 파일」을 채운다
const 판 = process.env.VISUAL_REV ?? git("rev-parse", "HEAD")
const 바뀐파일 = process.env.VISUAL_REV
  ? ["(visual:restore — 풀어 낸 버전이라 승인하지 않는다)"]
  : git(
      "-c",
      "core.quotePath=false",
      "status",
      "--porcelain",
      "--untracked-files=no"
    )
      .split("\n")
      .filter(Boolean)
      .filter((l) => !l.endsWith(relPath(process.cwd(), SHA_FILE)))
const t0 = Date.now()
console.log(
  `스크린샷 비교: 조합 ${list.length} · 컴포넌트 페이지 ${slugs.length} · 페이지 ${JOBS} · 기준 항목 ${Object.keys(want).length}(${shaList ? `승인 커밋 ${shaList.판?.slice(0, 7)}` : "목록 없음"}) → ${RUN_DIR}`
)

const srv = await startServer("VISUAL_PORT")
let shots
try {
  shots = await shootAll({
    base: srv.base,
    list,
    slugs,
    out: path.join(RUN_DIR, "그림"),
    want,
    keepAll: KEEP_ALL,
  })
} finally {
  srv.stop()
}
const t1 = Date.now()

// ② 대조
const results = []
const fail = [...shots.fail]
const browser = await chromium.launch(launchOptions())
try {
  const cmp = await browser.newPage()
  const rels = [
    ...new Set([...Object.keys(want), ...Object.keys(shots.files)]),
  ].sort()
  for (const rel of rels) {
    const now = shots.files[rel]
    const was = want[rel]
    const s = splitRel(rel)
    const row = {
      경로: rel,
      쪽: s.folder,
      조각: s.unit,
      조합: s.combo,
      지금: now ?? null,
      기준: was ?? null,
    }
    if (now === was) row.판정 = "같음"
    else if (now === undefined) row.판정 = "없어진 조각"
    else if (was === undefined) row.판정 = "새 조각"
    else if (now === "안 보임" || was === "안 보임") row.판정 = "넘음"
    else {
      const b = parseEntry(was)
      const cp = cachePath(b.sha256)
      if (!existsSync(cp)) row.판정 = "기준 이미지 없음"
      else {
        const ours = readFileSync(shots.kept[rel])
        // 조각 하나가 시간 제한 단위(scripts/lib/line-timeout.mjs) — 멈추면 그 경로 이름으로 대조 실패
        const r = await runUnit(rel, LIMIT, () =>
          comparePng(
            cmp,
            readFileSync(cp).toString("base64"),
            ours.toString("base64"),
            PIXEL
          )
        ).catch((e) => {
          fail.push(failLine(`대조 ${rel}`, e))
          return null
        })
        if (!r) {
          results.push({ ...row, 판정: "넘음" })
          continue
        }
        const over =
          r.ratio > RATIO ||
          Math.abs(r.b[0] - r.a[0]) > SIZE ||
          Math.abs(r.b[1] - r.a[1]) > SIZE
        row.판정 = over ? "넘음" : "임계값 안"
        row.비율 = Number(r.ratio.toFixed(6))
        row.화소 = r.diff
        row.크기 = { 기준: r.a, 지금: r.b }
        row.기준그림 = cp
        row.지금그림 = shots.kept[rel]
        const d = shots.kept[rel].replace(/\.png$/, ".diff.png")
        writeFileSync(d, Buffer.from(r.png, "base64"))
        row.차이그림 = d
      }
    }
    if (row.판정 !== "같음" && shots.kept[rel]) row.지금그림 = shots.kept[rel]
    results.push(row)
  }
} finally {
  await closeWithin(browser)
}

const count = (k) => results.filter((r) => r.판정 === k).length
const BAD = ["넘음", "기준 이미지 없음", "새 조각", "없어진 조각"]
writeFileSync(
  path.join(RUN_DIR, "결과.json"),
  JSON.stringify(
    {
      설명: "check:visual 한 회차 — visual:approve가 이 폴더를 읽어 기준 목록을 쓴다(scripts/visual-approve.mjs)",
      판,
      바뀐파일,
      찍는곳: { 크로미엄: shots.chromium },
      임계값: { PIXEL, RATIO, SIZE },
      범위: { 조합: [...scope.combos], 쪽: [...scope.folders] },
      초: {
        찍기: Math.round(shots.ms / 1000),
        대조: Math.round((Date.now() - t1) / 1000),
      },
      실패: fail,
      그림: shots.files,
      남긴그림: shots.kept,
      결과: results.filter((r) => r.판정 !== "같음"),
    },
    null,
    1
  )
)
for (const r of results.filter((r) => BAD.includes(r.판정)).slice(0, 40))
  console.error(
    `  - ${r.판정}: ${r.경로}${r.비율 != null ? ` · 비율 ${(r.비율 * 100).toFixed(3)}% · 화소 ${r.화소} · 기준 ${r.크기.기준.join("x")} 지금 ${r.크기.지금.join("x")} · 차이 ${r.차이그림}` : ""}${r.판정 !== "없어진 조각" && r.지금그림 ? ` · 지금 ${r.지금그림}` : ""}`
  )
for (const f of fail.slice(0, 40)) console.error(`  - ${f}`)
if (!shaList)
  console.error(
    `기준 목록이 없다: ${relPath(process.cwd(), SHA_FILE)} — 그림을 본 뒤 pnpm visual:approve ${RUN_DIR}`
  )
const nBad = BAD.reduce((s, k) => s + count(k), 0)
console.log(
  `스크린샷 비교: 요소 스크린샷 ${results.length} · 같음 ${count("같음")} · 임계값 안 ${count("임계값 안")} · 넘음 ${count("넘음")} · 기준 이미지 없음 ${count("기준 이미지 없음")} · 새 조각 ${count("새 조각")} · 없어진 조각 ${count("없어진 조각")} · 찍기 실패 ${fail.length} · 찍기 ${(shots.ms / 1000).toFixed(0)}초 + 대조 ${((Date.now() - t1) / 1000).toFixed(0)}초 = ${((Date.now() - t0) / 1000).toFixed(0)}초 → ${RUN_DIR}`
)
if (nBad && !fail.length)
  console.error(
    `차이를 본 뒤 바뀐 모양이 맞으면: pnpm visual:approve ${RUN_DIR}`
  )
process.exit(nBad || fail.length || !shaList ? 1 : 0)
