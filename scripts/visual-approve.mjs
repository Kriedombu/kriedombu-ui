// 스크린샷 비교 승인 — check:visual 회차(VISUAL_TMP 폴더)가 찍은 그림을 새 기준으로 쓴다(액션플랜-디자인시스템 D3 · 05 「D3 스크린샷 비교 기준 바꿈」)
// 🔴 사람이 차이 그림(<폴더>/그림/**/*.diff.png)과 지금 그림을 본 뒤에만 실행한다 — 이 명령은 「본 모양이 맞다」는 사람의 승인이다
//    (Storybook · Chromatic의 accept와 같은 역할). 실패를 끄려고 실행하지 않는다. 승인한 회차 · 이유는 docs/게이트-기록.md에 한 줄
// 사용: `pnpm visual:approve <VISUAL_TMP 폴더…>`(없으면 기본 VISUAL_TMP 하나) — 샤드로 나눠 돌린 회차는 폴더를 모두 준다
// - 폴더마다 결과.json의 범위(조합 × 페이지) 안 항목을 모두 지우고 그 회차가 찍은 항목으로 바꾼다(없어진 조각은 빠지고 새 조각은 들어감) · 범위 밖 항목은 그대로
// - 바뀐 · 새 그림은 기준 캐시(레포 밖 BASE_CACHE/<sha256>.png)에 넣는다 — PNG는 커밋하지 않는다(05:26)
// - 막음(2): 회차에 찍기 실패가 있음 · 회차들의 버전(커밋)이 다름 · 버전에 커밋 안 된 변경이 있었음(그 그림을 다시 찍을 버전이 없다 —
//   visual:restore가 목록의 「판」을 풀어 다시 찍는다) · 같은 페이지 × 조합을 두 회차가 다르게 찍음
// - 목록 헤더 「판」은 이번 승인 회차의 커밋, 「승인」에 회차마다 한 항목(날짜 · 판 · 범위 · 바뀐 항목 수)을 더한다
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs"
import path from "node:path"

import { RUN_DIR, SHA_FILE } from "./lib/visual.mjs"
import {
  inScope,
  parseEntry,
  playwrightVersion,
  putCache,
  readShaList,
} from "./lib/visual-shots.mjs"
import { relPath } from "../bin/platform.mjs"

const dirs = (
  process.argv.slice(2).length ? process.argv.slice(2) : [RUN_DIR]
).map((d) => path.resolve(d))
const stop = (m) => {
  console.error(m)
  process.exit(2)
}
const runs = dirs.map((d) => {
  const f = path.join(d, "결과.json")
  if (!existsSync(f))
    stop(`결과.json이 없다: ${f} — check:visual 회차 폴더를 준다`)
  return { dir: d, ...JSON.parse(readFileSync(f, "utf8")) }
})
const 판 = runs[0].판
for (const r of runs) {
  if (r.판 !== 판)
    stop(
      `회차들의 커밋이 다르다: ${runs.map((x) => `${path.basename(x.dir)} ${x.판.slice(0, 7)}`).join(" · ")} — 한 커밋에서 찍은 회차만 함께 승인한다`
    )
  if (r.바뀐파일?.length)
    stop(
      `${r.dir}: 찍을 때 커밋 안 된 변경이 있었다(${r.바뀐파일.slice(0, 3).join(" · ")}) — 커밋한 뒤 다시 찍는다`
    )
  if (r.실패?.length)
    stop(
      `${r.dir}: 찍기 실패 ${r.실패.length}건(${r.실패[0]}) — 고친 뒤 다시 찍는다`
    )
}
const prev = readShaList()
const merged = { ...(prev?.그림 ?? {}) }
const taken = {}
let changed = 0
const notes = []
for (const r of runs) {
  const scope = { combos: new Set(r.범위.조합), folders: new Set(r.범위.쪽) }
  for (const rel of Object.keys(merged))
    if (inScope(rel, scope)) delete merged[rel]
  for (const [rel, line] of Object.entries(r.그림)) {
    if (rel in taken && taken[rel] !== line)
      stop(`${rel}: 두 회차가 다르게 찍었다 — 불안정. 원인을 먼저 본다`)
    taken[rel] = line
    merged[rel] = line
    if (prev?.그림?.[rel] !== line) changed++
    if (line !== "안 보임" && prev?.그림?.[rel] !== line) {
      const file = r.남긴그림?.[rel]
      if (!file || !existsSync(file))
        stop(
          `${rel}: 바뀐 그림이 회차 폴더에 없다(${file}) — 회차 폴더를 지웠는가`
        )
      putCache(file, parseEntry(line).sha256)
    }
  }
  notes.push({
    날짜: new Date().toISOString(),
    판,
    조합: r.범위.조합.length,
    쪽: r.범위.쪽.length,
    장: Object.keys(r.그림).length,
  })
}
const removed = Object.keys(prev?.그림 ?? {}).filter(
  (k) => !(k in merged)
).length
const sorted = Object.entries(merged).sort(([a], [b]) => a.localeCompare(b))
const head = {
  설명: "스크린샷 비교의 기준 — 컴포넌트 페이지(/parts/<slug> 캔버스 보기) 요소 스크린샷마다 「바이트 수 너비x높이 sha256」(그 조합에서 숨긴 조각은 「안 보임」). PNG는 커밋하지 않고 레포 밖 캐시(<sha256>.png)에 둔다 — 캐시가 비면 pnpm visual:restore가 「판」을 풀어 다시 찍는다. 손으로 고치지 않는다 — 사람이 차이를 본 뒤 pnpm visual:approve <회차 폴더…>(scripts/visual-approve.mjs)",
  판,
  찍는곳: {
    크로미엄: runs[0].찍는곳?.크로미엄,
    playwright: playwrightVersion(),
  },
  조합: [
    ...new Set(
      sorted.map(
        ([rel]) => rel.match(/-(촘촘-[a-z]+-[a-z]+-\d+-[a-z]+)\.png$/)[1]
      )
    ),
  ].sort(),
  쪽: new Set(sorted.map(([rel]) => rel.split("/")[0])).size,
  장: sorted.length,
  승인: [...(prev?.승인 ?? []), ...notes].slice(-20),
}
const body = sorted
  .map(([rel, v]) => `  ${JSON.stringify(rel)}: ${JSON.stringify(v)}`)
  .join(",\n")
const text =
  JSON.stringify(head, null, 1).replace(/\n}$/, "") +
  `,\n "그림": {\n${body}\n }\n}\n`
JSON.parse(text)
mkdirSync(path.dirname(SHA_FILE), { recursive: true })
writeFileSync(SHA_FILE, text)
console.log(
  `승인: 기준 ${sorted.length}장(바뀜 · 새것 ${changed} · 빠짐 ${removed}) · 커밋 ${판.slice(0, 7)} · 회차 ${runs.length} → ${relPath(process.cwd(), SHA_FILE)}`
)
