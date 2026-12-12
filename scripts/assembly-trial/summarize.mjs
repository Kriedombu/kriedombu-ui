// 컴포지션 비교 실험 요약(액션플랜 D10 ⑥) — 회차마다의 measure.json → 조건별 분포(중앙값 · 사분위 · 최소 · 최대 · 회차별 값) + 기준선 대비 표
//   node scripts/assembly-trial/summarize.mjs     → TRIAL_DIR/summary/요약.md · summary.json (run.mjs가 끝에 호출한다)
// 사분위는 선형 보간(R type 7 · numpy 기본). 「흩어짐」 = 사분위 범위(IQR) · 최대 ÷ 최소(Atlassian이 회차 사이 토큰 분산을 「약 2.7배」로 적은 형식)
// 빈 앱 원본 값(조건마다 · 과제 전)도 함께 낸다 — 정적 지표는 앱 전체를 세므로, 과제가 더한 부분 = 회차 값 − 빈 앱 값
import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  writeFileSync,
} from "node:fs"
import path from "node:path"

import { CONDITIONS, HERE, PATHS, TASK_ROUTES } from "./conditions.mjs"
import { staticMetrics } from "./measure.mjs"

/** 분위수(선형 보간 · type 7) */
export function quantile(sorted, q) {
  if (!sorted.length) return null
  const pos = (sorted.length - 1) * q
  const lo = Math.floor(pos)
  const hi = Math.ceil(pos)
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (pos - lo)
}
export function dist(values) {
  const v = values.filter((x) => typeof x === "number" && Number.isFinite(x))
  const s = [...v].sort((a, b) => a - b)
  if (!s.length) return { n: 0, values }
  const q1 = quantile(s, 0.25)
  const q3 = quantile(s, 0.75)
  return {
    n: s.length,
    min: s[0],
    q1,
    median: quantile(s, 0.5),
    q3,
    max: s[s.length - 1],
    iqr: q3 - q1,
    maxOverMin: s[0] > 0 ? s[s.length - 1] / s[0] : null,
    values,
  }
}

/** 렌더를 끝까지 측정한 회만 — 측정 오류 · 빠진 주소 · 주소마다의 오류가 있으면 null(「확인 못 함」). 빈 목록을 0으로 세지 않는다(2026-12-04 — 18회 모두 측정 실패가 「위반 0」으로 보임) */
export const renderMeasured = (m) =>
  Boolean(
    m.render?.routes &&
    !m.render.error &&
    m.render.routes.length === TASK_ROUTES.length &&
    m.render.routes.every((r) => !r.error && Array.isArray(r.violations))
  )
const sumViol = (m) =>
  renderMeasured(m)
    ? m.render.routes.reduce((s, r) => s + r.violations.length, 0)
    : null
const routesOk = (m) =>
  renderMeasured(m)
    ? m.render.routes.filter((r) => r.status === 200).length
    : null

/** 요약할 지표 — [열쇠, 이름, 회차 결과 → 수] */
export const ROWS = [
  [
    "handSurface",
    "1 직접 만든 서피스(네이티브 요소)",
    (m) => m.static.handSurface.count,
  ],
  [
    "handSurfaceOn",
    "1′ 덧칠한 서피스",
    (m) => m.static.handSurface.onComponents,
  ],
  [
    "heroImports",
    "2 HeroUI 직접 import 문",
    (m) => m.static.heroImports.statements,
  ],
  ["handParts", "3 직접 만든 대응 컴포넌트", (m) => m.static.handParts.count],
  ["handPartsRatio", "3 ÷ kui 사용", (m) => m.static.handParts.ratio],
  ["kuiJsx", "3″ kui JSX", (m) => m.static.jsxBySource.kui],
  ["htmlJsx", "3″ HTML JSX", (m) => m.static.jsxBySource.html],
  ["offTheme", "4 테마 밖 색", (m) => m.static.offTheme.count],
  ["nested", "5 중첩 서피스(정적)", (m) => m.static.nestedSurface.count],
  [
    "radiusRoutes",
    "6 섞인 radius — 화면",
    (m) => m.static.mixedRadius.routesMixed,
  ],
  [
    "radiusFiles",
    "6′ 섞인 radius — 파일",
    (m) => m.static.mixedRadius.filesMixed,
  ],
  [
    "kuiOverride",
    "+ kui에 className · style",
    (m) => m.static.kuiOverride.count,
  ],
  ["suppressions", "+ 억제 주석", (m) => m.static.suppressions.count],
  ["arbitraryWidth", "+ 임의 너비 값", (m) => m.static.arbitraryWidth.count],
  ["lintOwnErr", "린트(조건 설정) 오류", (m) => m.lintOwn?.errors ?? null],
  ["lintOwnKui", "린트(조건 설정) kui/*", (m) => m.lintOwn?.kui ?? null],
  ["lintS5Kui", "린트(S5 kuiLint) kui/*", (m) => m.lintS5?.kui ?? null],
  ["kuiAllow", "kui-allow 억제", (m) => m.kuiAllow],
  ["checkExit", "S5 check 종료 코드", (m) => m.kuiCheck?.exit ?? null],
  ["build", "빌드 통과(1 · 0)", (m) => (m.build ? (m.build.ok ? 1 : 0) : null)],
  ["routes200", "과제 주소 200 수(2 중)", routesOk],
  ["renderViol", "렌더 검사 위반(두 주소 합)", sumViol],
  ["minutes", "걸린 분", (m) => m.runMeta?.minutes ?? null],
  ["turns", "턴", (m) => m.agent?.result?.turns ?? null],
  [
    "tokens",
    "토큰(입력 · 출력 · 캐시 합)",
    (m) => m.agent?.result?.tokens ?? null,
  ],
  ["costUsd", "비용(USD — 표시값)", (m) => m.agent?.result?.costUsd ?? null],
  [
    "kuiDocReads",
    "패키지 문서 읽기",
    (m) =>
      m.agent
        ? Object.values(m.agent.kuiReads).reduce((s, x) => s + x, 0)
        : null,
  ],
  ["kuiHookBlocks", "kui 훅이 막은 수", (m) => m.agent?.kuiHookBlocks ?? null],
]
// 기준선 표에 놓는 정적 지표(기준선.json에 있는 것)
const BASE_ROWS = ROWS.slice(0, 14)

const fmt = (x) =>
  x == null ? "—" : Number.isInteger(x) ? String(x) : x.toFixed(x < 1 ? 3 : 1)

export function collect() {
  const plan = existsSync(PATHS.plan)
    ? JSON.parse(readFileSync(PATHS.plan, "utf8"))
    : null
  const runs = []
  if (existsSync(PATHS.runs))
    for (const name of readdirSync(PATHS.runs).sort()) {
      const f = path.join(PATHS.runs, name, "measure.json")
      if (/^\d+-S\d$/.test(name) && existsSync(f))
        runs.push(JSON.parse(readFileSync(f, "utf8")))
    }
  return { plan, runs }
}

/** 빈 앱 원본의 정적 값(조건마다 한 번 · apps/<조건>/.trial/static.json에 둠) */
export function blankStatic(id) {
  const f = path.join(PATHS.apps, id, ".trial", "static.json")
  if (existsSync(f)) return JSON.parse(readFileSync(f, "utf8"))
  if (!existsSync(path.join(PATHS.apps, id))) return null
  const m = { static: staticMetrics(path.join(PATHS.apps, id)).metrics }
  writeFileSync(f, JSON.stringify(m) + "\n")
  return m
}

export function summarize() {
  const { plan, runs } = collect()
  const baseline = JSON.parse(
    readFileSync(path.join(HERE, "baseline.json"), "utf8")
  )
  const by = Object.fromEntries(
    CONDITIONS.map((c) => [c.id, runs.filter((r) => r.cond === c.id)])
  )
  const table = {}
  for (const [key, , get] of ROWS)
    table[key] = Object.fromEntries(
      CONDITIONS.map((c) => [
        c.id,
        dist(
          by[c.id].map((m) => {
            try {
              return get(m)
            } catch {
              return null
            }
          })
        ),
      ])
    )
  const blank = Object.fromEntries(
    CONDITIONS.map((c) => {
      const b = blankStatic(c.id)
      return [
        c.id,
        b ? Object.fromEntries(BASE_ROWS.map(([k, , g]) => [k, g(b)])) : null,
      ]
    })
  )
  const out = {
    madeAt: new Date().toISOString(),
    plan: plan && {
      seed: plan.seed,
      reps: plan.reps,
      taskSha256: plan.taskSha256,
    },
    done: runs.length,
    planned: plan?.runs.length ?? null,
    runIds: Object.fromEntries(
      CONDITIONS.map((c) => [c.id, by[c.id].map((m) => m.run)])
    ),
    table,
    blank,
  }

  let md = `# D10 ⑥ 컴포지션 비교 — 요약(${plan?.reps ?? "?"}회)\n\n`
  md += `- 만든 때 ${out.madeAt} · 끝난 회차 ${out.done} / ${out.planned ?? "?"} · 과제 글 sha256 ${plan?.taskSha256?.slice(0, 12) ?? "—"}\n`
  md += `- 셀 = 중앙값 [사분위 1 – 3] (최소 – 최대) · 회차별 값은 「회차별」 섹션. 측정 도구는 모든 조건에 S5(계약 · kuiLint · checkRender)\n- 「—」 = 확인 못 함(측정 실패 · 값 없음 — 0으로 세지 않음)\n\n`
  md += `## 조건별 분포\n\n| 지표 | ${CONDITIONS.map((c) => c.id).join(" | ")} |\n|---|${CONDITIONS.map(() => "---").join("|")}|\n`
  for (const [key, label] of ROWS)
    md += `| ${label} | ${CONDITIONS.map((c) => {
      const d = table[key][c.id]
      const missing = d.values.length - d.n
      return d.n
        ? `${fmt(d.median)} [${fmt(d.q1)} – ${fmt(d.q3)}] (${fmt(d.min)} – ${fmt(d.max)})${missing ? ` · 확인 못 함 ${missing}회` : ""}`
        : "—"
    }).join(" | ")} |\n`
  md += `\n## 기준선 대비(정적 지표 · 조건 열은 중앙값 · 괄호는 빈 앱 원본 값)\n\n`
  md += `| 지표 | ${baseline.targets.map((t) => t.key).join(" | ")} | ${CONDITIONS.map((c) => c.id).join(" | ")} |\n|---|${[...baseline.targets, ...CONDITIONS].map(() => "---").join("|")}|\n`
  for (const [key, label, get] of BASE_ROWS)
    md += `| ${label} | ${baseline.targets
      .map((t) => {
        try {
          return fmt(get({ static: t.metrics }))
        } catch {
          return "—"
        }
      })
      .join(
        " | "
      )} | ${CONDITIONS.map((c) => `${fmt(table[key][c.id].median)} (${fmt(blank[c.id]?.[key])})`).join(" | ")} |\n`
  md += `\n## 흩어짐(몇 회가 충분한지 정할 재료)\n\n| 지표 | ${CONDITIONS.map((c) => c.id).join(" | ")} |\n|---|${CONDITIONS.map(() => "---").join("|")}|\n`
  for (const [key, label] of ROWS.filter(([k]) =>
    [
      "handSurface",
      "offTheme",
      "heroImports",
      "lintS5Kui",
      "renderViol",
      "tokens",
      "minutes",
    ].includes(k)
  ))
    md += `| ${label} — IQR · 최대÷최소 | ${CONDITIONS.map((c) => {
      const d = table[key][c.id]
      return d.n
        ? `${fmt(d.iqr)} · ${d.maxOverMin == null ? "—" : d.maxOverMin.toFixed(2) + "배"}`
        : "—"
    }).join(" | ")} |\n`
  md += `\n## 회차별\n\n| 지표 | ${CONDITIONS.map((c) => `${c.id} (${by[c.id].map((m) => m.run.split("-")[0]).join(" · ") || "—"})`).join(" | ")} |\n|---|${CONDITIONS.map(() => "---").join("|")}|\n`
  for (const [key, label] of ROWS)
    md += `| ${label} | ${CONDITIONS.map((c) => table[key][c.id].values.map(fmt).join(" · ") || "—").join(" | ")} |\n`

  mkdirSync(PATHS.summary, { recursive: true })
  const mdFile = path.join(PATHS.summary, "요약.md")
  writeFileSync(mdFile, md)
  writeFileSync(
    path.join(PATHS.summary, "summary.json"),
    JSON.stringify(out, null, 2) + "\n"
  )
  return { md: mdFile, out }
}

if (import.meta.main) {
  const s = summarize()
  console.log(readFileSync(s.md, "utf8"))
}
