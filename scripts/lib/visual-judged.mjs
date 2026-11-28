// 그림 비교의 판정된 차이 목록(research/기준-그림/판정된-차이.json) — check:visual이 문턱을 넘은 짝을 이 목록과 대조한다
// (05 「그림 비교 판정된 차이」 2026-11-28 [권고] · 결정 95)
//
// 목록 한 줄 = 짝 · 상태 하나(키 `<번호>-<slug>/<상태>` — check-visual.mjs keyOf와 같음):
//   분류(CLASSES 다섯 가운데 하나) · 근거(문서:줄 또는 05 줄) · 가림 갈래(결함 후보 가림 문서의 갈래 글 그대로 — 없으면 빈칸) ·
//   W2 판정(빈칸 — W2에서 새 모양 후보 · 배치·내용을 하나씩 판정하면 채움 · docs/검토-패키지.md) ·
//   조합(문턱을 넘은 조합만): { <조합 이름>: { 비율, 화소, 크기차: [우리 폭 − 견본 폭, 우리 높이 − 견본 높이] } }
// 목록은 손으로 적지 않는다 — `node scripts/visual-judged.mjs <VISUAL_TMP 폴더…>`가 돌린 결과(결과.json)로 조합 값을 다시 쓴다
//
// 판정(judge) — 이번에 잰 장마다:
//   ① 문턱을 넘었는데 목록에 그 짝 · 조합이 없음 → 빨강(「목록 밖」)
//   ② 목록에 있어도 비율 · 화소가 적힌 값 + 허용(TOL_PX)보다 커짐 → 빨강(「커짐」) · 크기 차가 적힌 값과 다름 → 빨강(「크기 달라짐」)
//   ③ 목록에 있는데 이제 문턱 안 → 빨강(「목록에서 걷을 줄」 — 목록이 실물보다 커지지 않게)
//   ④ 그 밖에 0. 문턱(RATIO · SIZE · PIXEL)은 check-visual.mjs 그대로 — 이 목록은 문턱을 바꾸지 않는다
import { existsSync, readFileSync } from "node:fs"
import path from "node:path"

import { BASE_DIR, DENSITIES, RADII, THEMES, WIDTHS } from "./visual.mjs"

export const JUDGED_FILE = path.join(BASE_DIR, "판정된-차이.json")

/** 분류 다섯 — 새 모양 후보 · 배치·내용은 W2에서 하나씩 판정 · 갈래 2(정한 대로 다름) · 갈래 3(찍는 법 탓) · 멈춤(사람이 정할 것) */
export const CLASSES = ["새 모양 후보", "배치·내용", "갈래 2", "갈래 3", "멈춤"]

/**
 * 허용 폭 — 적힌 화소 수보다 이만큼까지 많아도 「커짐」으로 보지 않는다(줄어든 것은 늘 통과 · 크기 차는 허용 없음).
 * 잰 값(2026-11-28): 60-sticky-bar/pick-open(sticky + backdrop-filter blur)은 기준 굽기에서 부하 아래 ±1화소 흔들린다(05 「남은 흔들림」) —
 * 그 흔들림은 sha256 대조가 먼저 막는다(「기준이 흔들림」). 우리 그림은 sticky-bar 두 짝 × 48조합을 네 번 찍어 화소 수가 모두 같았고
 * 48조합 전체 두 번(목록 만든 회차 · 다시 돌린 회차)도 14,256장 모두 같았다 — 같은 막대가 우리 그림에서도 ±1 흔들릴 몫으로 1.
 * docs/게이트-기록.md 「check:visual 판정된 차이」 줄. 만든 쪽 제안 [권고] — 사람이 정할 것
 */
export const TOL_PX = 1

/** 조합 이름 전부(48) — 목록의 조합 이름이 이 가운데 하나인지 본다 */
const COMBO_NAMES = new Set(
  DENSITIES.flatMap((d) =>
    THEMES.flatMap((t) =>
      WIDTHS.flatMap((w) =>
        RADII.map((r) => `${d.name}-${t.id}-${w.id}-${r.id}`)
      )
    )
  )
)

export const keyOf = (r) => `${r.번호}-${r.slug}/${r.상태}`

/** 크기 차 — 우리 − 견본(폭 · 높이) */
export const sizeDiff = (r) => [r.우리[0] - r.견본[0], r.우리[1] - r.견본[1]]

/**
 * 목록을 읽고 꼴을 본다. 돌려줌: { list, byKey: Map<키, 줄>, problems: [글] }
 * pairs = 짝 표의 짝(「우리」가 있는 것) — 목록의 키가 짝 표에 없으면 문제
 */
export function readJudged(pairs) {
  const problems = []
  if (!existsSync(JUDGED_FILE))
    return {
      list: null,
      byKey: new Map(),
      problems: [`판정된 차이 목록이 없다: ${JUDGED_FILE}`],
    }
  const list = JSON.parse(readFileSync(JUDGED_FILE, "utf8"))
  const known = new Set(pairs.filter((p) => p.우리).map(keyOf))
  const byKey = new Map()
  for (const [i, x] of (list.차이 ?? []).entries()) {
    const at = `목록 ${i + 1}번째 줄(${x.짝 ?? "키 없음"})`
    if (!x.짝 || !known.has(x.짝))
      problems.push(`${at}: 짝 표(「우리」가 있는 짝)에 없는 키`)
    if (byKey.has(x.짝)) problems.push(`${at}: 같은 키가 두 번`)
    if (!CLASSES.includes(x.분류))
      problems.push(
        `${at}: 분류 「${x.분류}」는 ${CLASSES.join(" · ")} 가운데 하나가 아님`
      )
    if (!x.근거 || typeof x.근거 !== "string")
      problems.push(`${at}: 근거가 비었다`)
    if (typeof x["W2 판정"] !== "string")
      problems.push(`${at}: 「W2 판정」 자리(글 — 빈칸 가능)가 없다`)
    const cs = Object.entries(x.조합 ?? {})
    if (!cs.length)
      problems.push(`${at}: 조합이 없다(넘은 조합이 없으면 줄을 걷는다)`)
    for (const [c, v] of cs) {
      if (!COMBO_NAMES.has(c)) problems.push(`${at}: 없는 조합 이름 ${c}`)
      if (
        typeof v?.비율 !== "number" ||
        !(v.화소 === null || Number.isInteger(v.화소)) ||
        !Array.isArray(v.크기차) ||
        v.크기차.length !== 2
      )
        problems.push(`${at} ${c}: 비율 · 화소 · 크기차 꼴이 아님`)
    }
    byKey.set(x.짝, x)
  }
  return { list, byKey, problems }
}

/**
 * 이번에 잰 장(results — check-visual.mjs의 결과 줄)을 목록과 대조한다.
 * 돌려줌: { 목록밖: [], 커짐: [], 크기달라짐: [], 걷을줄: [], 목록안: n(넘었고 목록대로인 장), 줄어듦: n(통과 · 알림만) }
 */
export function judge(results, byKey) {
  const out = {
    목록밖: [],
    커짐: [],
    크기달라짐: [],
    걷을줄: [],
    목록안: 0,
    줄어듦: 0,
  }
  for (const r of results) {
    const k = keyOf(r)
    const c = `${r.밀도}-${r.테마}-${r.폭}-${r.모서리}`
    const id = `${k} ${c}`
    const want = byKey.get(k)?.조합?.[c]
    const dSize = sizeDiff(r)
    if (!r.넘음) {
      if (want)
        out.걷을줄.push(
          `${id}: 목록에 있는데 문턱 안(비율 ${fmt(r.비율)} · 크기차 ${dSize.join(",")}) — 목록에서 걷는다`
        )
      continue
    }
    if (!want) {
      out.목록밖.push(
        `${id}: 문턱을 넘었는데 목록에 없다(비율 ${fmt(r.비율)} · 견본 ${r.견본.join("x")} · 우리 ${r.우리.join("x")})`
      )
      continue
    }
    let bad = false
    if (dSize[0] !== want.크기차[0] || dSize[1] !== want.크기차[1]) {
      out.크기달라짐.push(
        `${id}: 크기차 ${dSize.join(",")} — 목록 ${want.크기차.join(",")}`
      )
      bad = true
    }
    const area =
      Math.max(r.견본[0], r.우리[0]) * Math.max(r.견본[1], r.우리[1]) || 1
    const grown =
      (r.화소 != null && want.화소 != null && r.화소 > want.화소 + TOL_PX) ||
      r.비율 > want.비율 + TOL_PX / area + 1e-12
    if (grown) {
      out.커짐.push(
        `${id}: 비율 ${fmt(r.비율)} · 화소 ${r.화소} — 목록 ${fmt(want.비율)} · 화소 ${want.화소}(허용 +${TOL_PX}화소)`
      )
      bad = true
    }
    if (!bad) {
      out.목록안++
      if (r.비율 < want.비율) out.줄어듦++
    }
  }
  return out
}

/** 분류별 줄 수 — 출력 「판정된 차이 n · 그중 새 모양 후보 n …」 */
export function countByClass(byKey) {
  const n = Object.fromEntries(CLASSES.map((c) => [c, 0]))
  for (const x of byKey.values()) if (x.분류 in n) n[x.분류]++
  return n
}

const fmt = (v) => `${(v * 100).toFixed(4)}%`
