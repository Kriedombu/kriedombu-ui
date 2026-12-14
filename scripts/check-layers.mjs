// 단계 검사(액션플랜-디자인시스템 D2 · Atomic Design — Brad Frost 2장) — 서버 없이 돈다
//  ① 컴포넌트 목차(app/(kui)/parts/_registry/*.ts)와 샘플 화면 레지스트리(app/(sample)/_sample/registry.ts)의 항목마다 layer가 하나 있고, 그 값이 단계 다섯
//     (app/(kui)/parts/layers.ts) 가운데 하나다 — 새 항목에 단계를 안 붙이면 실패
//  ② 레지스트리 글의 항목(slug가 있는 객체) 수 = 단계가 붙은 항목 수 — 글에서 읽는 패턴이 항목을 놓치지 않는다
//  ③ 한 slug가 두 번 나오지 않는다(두 단계 0) · 단계 다섯이 모두 한 항목 이상
//  ④ 샘플 화면 = 페이지 · 화면 템플릿 = 템플릿(레지스트리의 group과 layer가 어긋나지 않음) · 컴포넌트 페이지는 페이지 단계가 아님(화면 레지스트리가 맡음)
//     컴포넌트 페이지의 템플릿은 패키지 templates 단계의 템플릿만(group 「템플릿」 — D10 ④) — 템플릿 그룹 항목은 모두 템플릿, 다른 그룹은 템플릿이 아님
//  ⑥ 패키지 templates 단계(components/templates/index.ts)이 내보낸 컴포넌트(값)마다 템플릿 그룹 항목이 있다(이름 필드에) — 새 템플릿을 레지스트리 없이 내보내면 실패
//  ⑦ 템플릿의 컨테이너 쿼리 이름(components/styles/templates.css의 container)은 kui가 아니다 — 컴포넌트가 쓰는 이름 kui를 템플릿이 가지면
//     안쪽 컴포넌트의 @container kui 쿼리가 템플릿 너비를 측정한다(D10 ④ 데모 3A 너비 360에서 패널 버튼이 꽉 참으로 바뀐 것)
//  ⑧ 패키지 컴포넌트 · 템플릿의 뒤로 주소(`back`이 든 href 식)는 BackButton으로만 그린다(규칙 4.7 「뒤로 자리」 · 결정 139) — COMPONENTS_DIR로 바꿈(위반 주입)
//  ⑨ 데모 앱 코드(app/)의 컴포넌트 페이지 링크(「"/parts/<slug>」 · 쇼케이스 칸 slug="…")는 레지스트리 slug — 없는 slug는 404(결정 208)
//  ⑤ docs/W2-컴포넌트판정.json — 열쇠가 모두 레지스트리의 slug · status는 좋음 · 다시 · 판정 안 됨 · date는 YYYY-MM-DD · 좋음 · 다시는 ref · words가 있음
import { globSync, readdirSync, readFileSync } from "node:fs"
import path from "node:path"

import { judgements, layers, parts, screens } from "./lib/paths.mjs"

const failures = []
const names = layers().map((l) => l.name)
if (names.join(",") !== "원자,분자,유기체,템플릿,페이지")
  failures.push(
    `단계 이름 · 순서가 Atomic Design 다섯과 다르다 — ${names.join(" · ")}`
  )

const P = parts()
const S = screens()
// ② 레지스트리 글의 항목 수(layer와 상관없이 slug가 있는 객체)
const PART_DIR = "app/(kui)/parts/_registry"
const rawParts = readdirSync(PART_DIR)
  .filter((f) => f.endsWith(".ts"))
  .flatMap((f) => [
    ...readFileSync(path.join(PART_DIR, f), "utf8").matchAll(
      /\{[^{}]*\bslug:\s*"[^"]*"[^{}]*\}/g
    ),
  ]).length
if (rawParts !== P.length)
  failures.push(
    `컴포넌트 목록 글의 행 ${rawParts} ≠ 읽은 행 ${P.length} — 목차(registry.ts)에 들지 않은 그룹 파일이 있는가`
  )

// ①
const rows = [
  ...P.map((p) => ({ ...p, kind: "컴포넌트", where: p.file })),
  ...S.map((s) => ({
    ...s,
    kind: "화면",
    where: "app/(sample)/_sample/registry.ts",
  })),
]
for (const r of rows) {
  if (!r.layer)
    failures.push(
      `단계가 없다 — ${r.where} ${r.slug}(layer: "원자" 등을 붙인다)`
    )
  else if (!names.includes(r.layer))
    failures.push(
      `없는 단계 「${r.layer}」 — ${r.where} ${r.slug}(${names.join(" · ")} 가운데 하나)`
    )
}
// ③
const count = new Map()
for (const r of rows) count.set(r.slug, (count.get(r.slug) ?? 0) + 1)
for (const [slug, n] of count)
  if (n > 1) failures.push(`slug ${slug}가 ${n}번 — 한 페이지는 한 단계에만`)
for (const n of names)
  if (!rows.some((r) => r.layer === n))
    failures.push(`단계 「${n}」에 행이 없다`)
// ④
for (const s of S) {
  // 샘플 화면 · 예제 페이지(D10 ⑤ — 템플릿에 실제 내용을 넣은 한 페이지)는 페이지, 화면 템플릿은 템플릿
  const want =
    s.group === "샘플 화면" || s.group === "예제 페이지" ? "페이지" : "템플릿"
  if (s.layer && s.layer !== want)
    failures.push(
      `샘플 화면 레지스트리 ${s.slug} — ${s.group}은 ${want}(지금 ${s.layer})`
    )
}
const FRAME_GROUP = "템플릿"
for (const p of P) {
  if (p.layer === "페이지")
    failures.push(
      `컴포넌트 페이지 ${p.slug}이 페이지 — 페이지는 샘플 화면 레지스트리의 샘플 화면`
    )
  else if (p.layer === "템플릿" && p.group !== FRAME_GROUP)
    failures.push(
      `컴포넌트 페이지 ${p.slug}이 템플릿인데 그룹이 「${p.group}」 — 컴포넌트 페이지 템플릿은 패키지 템플릿(그룹 「${FRAME_GROUP}」 · components/templates)만`
    )
  else if (p.group === FRAME_GROUP && p.layer !== "템플릿")
    failures.push(`템플릿 그룹 ${p.slug}이 ${p.layer} — 템플릿은 템플릿`)
}
// ⑥ 내보낸 템플릿마다 레지스트리 항목
const TPL_INDEX = process.env.TEMPLATES_INDEX ?? "components/templates/index.ts"
const exported = [
  ...readFileSync(TPL_INDEX, "utf8").matchAll(/export\s*\{([^}]*)\}\s*from/g),
]
  .flatMap((m) => m[1].split(","))
  .map((x) => x.trim())
  .filter((x) => x && !x.startsWith("type ") && /^[A-Z]/.test(x))
if (!exported.length)
  failures.push(`${TPL_INDEX}에서 내보낸 템플릿을 읽지 못했다`)
const frameNames = P.filter((p) => p.group === FRAME_GROUP).flatMap((p) =>
  (p.name ?? "").split("·").map((x) => x.trim())
)
for (const n of exported)
  if (!frameNames.includes(n))
    failures.push(
      `템플릿 ${n}이 내보내졌는데 컴포넌트 목록 템플릿 그룹(app/(kui)/parts/_registry/frame.ts)의 이름 열에 없다`
    )
// ⑦ 템플릿의 컨테이너 쿼리 이름
const TPL_CSS = process.env.TEMPLATES_CSS ?? "components/styles/templates.css"
for (const m of readFileSync(TPL_CSS, "utf8").matchAll(
  /container(?:-name)?\s*:\s*([^;/]+)/g
))
  if (m[1].trim().split(/\s+/).includes("kui"))
    failures.push(
      `${TPL_CSS} — 템플릿의 컨테이너 쿼리 이름에 kui(「${m[0].trim()}」) — 템플릿은 kui-page · kui-list처럼 제 이름을 쓴다(안쪽 컴포넌트의 @container kui를 가로챔)`
    )
// ⑧ 뒤로는 BackButton으로만(규칙 4.7 「뒤로 자리」 · 결정 139) — 패키지 컴포넌트 · 템플릿에서 뒤로 주소(`back`이 든 href 식)를 받은 요소는 BackButton이다.
//    글 링크(TextLink) · AppLink · 네이티브 a로 그리면 실패 — 앞의 문서 템플릿이 작은 글 링크로 제목 앞에 둔 것(판정 C3-23 · 24)이 다시 생기지 않게
const COMP_DIR = process.env.COMPONENTS_DIR ?? "components"
const tsxFiles = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory()
      ? tsxFiles(path.join(dir, e.name))
      : e.name.endsWith(".tsx")
        ? [path.join(dir, e.name)]
        : []
  )
let backHrefs = 0
for (const f of tsxFiles(COMP_DIR)) {
  const src = readFileSync(f, "utf8")
  for (const m of src.matchAll(
    /<([A-Za-z][\w.]*)\s((?:[^<>{}]|\{[^{}]*\})*?)\bhref=\{([^{}]*\bback\b[^{}]*)\}/g
  )) {
    backHrefs++
    if (m[1] !== "BackButton") {
      const line = src.slice(0, m.index).split("\n").length
      failures.push(
        `${f}:${line} — 뒤로 주소(href={${m[3].trim()}})를 <${m[1]}>로 그림 — 뒤로는 BackButton(규칙 4.7 「뒤로 자리」 · 좁은 앱 바는 iconOnly)`
      )
    }
  }
}
if (backHrefs === 0)
  failures.push(
    `${COMP_DIR} — 뒤로 주소를 받는 요소를 하나도 못 찾음(PageHead · DocumentPage가 있어야 함 — 찾는 패턴이 낡았음)`
  )
// ⑨ 데모 앱 코드의 컴포넌트 페이지 링크 — 따옴표 · 백틱 바로 뒤의 `/parts/<slug>`와 쇼케이스 칸의 `slug="…"` — 는 레지스트리 slug다
// (결정 208 — 쇼케이스 갤러리 progress-bar · donut-chart가 404였음). LAYERS_APP_DIR로 바꿈(위반 주입)
const APP_DIR = process.env.LAYERS_APP_DIR ?? "app"
const knownSlugs = new Set(P.map((p) => p.slug))
let partLinks = 0
for (const f of globSync(`${APP_DIR}/**/*.{ts,tsx}`)) {
  const src = readFileSync(f, "utf8")
  for (const m of src.matchAll(
    /["'`]\/parts\/([a-z0-9-]+)\b|\bslug="([a-z0-9-]+)"/g
  )) {
    const slug = m[1] ?? m[2]
    partLinks++
    if (!knownSlugs.has(slug))
      failures.push(
        `${f} — 컴포넌트 페이지 링크 slug 「${slug}」가 레지스트리에 없다(404)`
      )
  }
}
if (partLinks === 0)
  failures.push(
    `${APP_DIR} — 컴포넌트 페이지 링크를 하나도 못 찾음(찾는 패턴이 낡았음)`
  )
// ⑤
const J = judgements()
const STATUS = ["좋음", "다시", "판정 안 됨"]
for (const [slug, j] of Object.entries(J)) {
  if (!count.has(slug))
    failures.push(`docs/W2-컴포넌트판정.json — 레지스트리에 없는 slug ${slug}`)
  if (!STATUS.includes(j?.status))
    failures.push(
      `docs/W2-컴포넌트판정.json ${slug} — status 「${j?.status}」(${STATUS.join(" · ")})`
    )
  if (!/^\d{4}-\d{2}-\d{2}$/.test(j?.date ?? ""))
    failures.push(`docs/W2-컴포넌트판정.json ${slug} — date 「${j?.date}」`)
  if (j?.status !== "판정 안 됨" && (!j?.ref || !j?.words))
    failures.push(`docs/W2-컴포넌트판정.json ${slug} — ref · words가 없다`)
}

if (failures.length) {
  console.error(`단계 검사 실패 ${failures.length}\n- ${failures.join("\n- ")}`)
  process.exit(1)
}
const by = names.map((n) => `${n} ${rows.filter((r) => r.layer === n).length}`)
const good = Object.values(J).filter((j) => j.status === "좋음").length
console.log(
  `단계 검사 통과 — ${rows.length}행(컴포넌트 ${P.length} · 화면 ${S.length}) · ${by.join(" · ")} · W2 판정 ${Object.keys(J).length}행(좋음 ${good}) · 뒤로 주소 ${backHrefs}곳 BackButton · 컴포넌트 페이지 링크 ${partLinks}곳`
)
