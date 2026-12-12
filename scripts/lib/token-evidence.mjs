// 시스템 검사 1(check:token-values)의 위치 허용 근거 대조 — 근거 세 가지(05 「사람이 정한 것」 2026-11-28 「다른 스케일의 숫자」 · 「데모 근거 없는 값」)
//   데모  research/데모/<파일>:<줄>
//   명세  docs/명세/<파일>:<줄>
//   HeroUI @heroui/styles@<버전>/<패키지 안 경로>:<줄> — 설치된 버전이 적힌 버전과 같아야 한다(버전이 바뀌면 기본값이 바뀔 수 있다)
// 대조: ① 근거 줄에 조각이 글자 그대로 있다 ② 조각에 값의 수가 있다 —
//   수는 앞의 0을 뺀 형식(-.02em)도, 백분율은 소수 형식(20% ↔ .2)도 받는다. 색 값은 같은 색 함수 이름이 조각에 있어야 한다.
//   HeroUI 조각은 Tailwind로 적혀 수가 다를 수 있다 — 그때는 Tailwind(node_modules/tailwindcss/theme.css)와
//   HeroUI 테마(dist/themes)의 값으로 px을 계산해 같은지 본다(간격 n × --spacing · rem × 16 · text-* · leading-* · max-w-* · rounded-*).
//   관계 값(05 「사람이 정한 것」 토큰 밖 값의 남은 26) — 어느 크기의 몇 분의 몇 · 화면/컨테이너 너비 · 줄 높이 · 글자 너비에 대한 값.
//   근거 위치에 「관계 값」, 조각 위치에 그 위치가 무엇과의 관계인지를 적고, 검사는 단위가 % · vw · cqw · lh · em · ch인지 본다.
//   숫자 px(rem)로 적힌 큰 너비는 이 형식으로 둘 수 없다 — 근거 줄이 있어야 한다.
import { readFileSync } from "node:fs"
import path from "node:path"

export const RELATION = "관계 값"
const RELATION_UNIT = /^-?[\d.]+(%|vw|cqw|lh|em|ch)$/

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
const hasNum = (snip, n) =>
  new RegExp(`(?<![\\d.])${esc(n)}(?![\\d])`).test(snip)

function numForms(tok) {
  const num = tok.replace(/^-/, "").match(/^[\d.]+/)?.[0]
  if (!num) return []
  const forms = [num]
  if (num.startsWith("0.")) forms.push(num.slice(1)) // 0.02 ↔ .02
  if (tok.endsWith("%")) {
    const f = String(Number(num) / 100) // 20% ↔ 0.2
    forms.push(f)
    if (f.startsWith("0.")) forms.push(f.slice(1))
  }
  return forms
}

const themeCache = new Map()
function twTheme(root) {
  if (themeCache.has(root)) return themeCache.get(root)
  const tw = readFileSync(
    path.join(root, "node_modules/tailwindcss/theme.css"),
    "utf8"
  )
  const hero = readFileSync(
    path.join(root, "node_modules/@heroui/styles/dist/themes/shared/theme.css"),
    "utf8"
  )
  const heroVars = readFileSync(
    path.join(
      root,
      "node_modules/@heroui/styles/dist/themes/default/variables.css"
    ),
    "utf8"
  )
  const rem = (s) => Number(s.replace("rem", "")) * 16
  const spacing = rem(tw.match(/--spacing:\s*([\d.]+rem)/)[1])
  const text = {}
  for (const m of tw.matchAll(/--text-([\w]+):\s*([\d.]+rem);/g))
    text[m[1]] = { fs: rem(m[2]) }
  for (const m of tw.matchAll(
    /--text-([\w]+)--line-height:\s*calc\(([\d.]+)\s*\/\s*([\d.]+)\)/g
  ))
    if (text[m[1]])
      text[m[1]].lh = (Number(m[2]) / Number(m[3])) * text[m[1]].fs
  const container = {}
  for (const m of tw.matchAll(/--container-([\w]+):\s*([\d.]+rem);/g))
    container[m[1]] = rem(m[2])
  const radiusBase = rem(heroVars.match(/--radius:\s*([\d.]+rem)/)[1])
  const radius = {}
  for (const m of hero.matchAll(
    /--radius-([\w]+):\s*calc\(var\(--radius\)\s*\*\s*([\d.]+)\)/g
  ))
    radius[m[1]] = radiusBase * Number(m[2])
  const t = { spacing, text, container, radius }
  themeCache.set(root, t)
  return t
}

const SPACING_UTIL =
  /(?<![\w-])-?(?:w|h|size|min-w|min-h|max-w|max-h|p|px|py|ps|pe|pt|pb|pl|pr|m|mx|my|ms|me|mt|mb|ml|mr|gap|gap-x|gap-y|inset|top|bottom|left|right|leading)-(\d+(?:\.\d+)?)(?![\w.])/g

/** HeroUI 조각에서 계산할 수 있는 px 값들 */
export function tailwindPx(snip, root = ".") {
  const t = twTheme(root)
  const out = new Set()
  for (const m of snip.matchAll(/calc\(([^()]*)\)/g)) {
    const terms = m[1].split("+").map((s) => s.trim())
    if (terms.every((s) => /^[\d.]+rem$/.test(s)))
      out.add(terms.reduce((a, s) => a + Number(s.slice(0, -3)) * 16, 0))
  }
  for (const m of snip.matchAll(/(?<![\w.])([\d.]+)rem\b/g))
    out.add(Number(m[1]) * 16)
  for (const m of snip.matchAll(SPACING_UTIL)) out.add(Number(m[1]) * t.spacing)
  for (const m of snip.matchAll(/(?<![\w-])text-(\w+)(?![\w-])/g)) {
    const v = t.text[m[1]]
    if (v) {
      out.add(v.fs)
      if (v.lh) out.add(v.lh)
    }
  }
  for (const m of snip.matchAll(/(?<![\w-])max-w-(\w+)(?![\w-])/g))
    if (t.container[m[1]]) out.add(t.container[m[1]])
  for (const m of snip.matchAll(/(?<![\w-])rounded-(\w+)(?![\w-])/g))
    if (t.radius[m[1]]) out.add(t.radius[m[1]])
  return [...out].map((n) => Math.round(n * 1000) / 1000)
}

/** 근거 경로를 읽을 파일 · 줄로 — 잘못이면 { err } */
function resolve(ev, root) {
  const at = ev.lastIndexOf(":")
  const f = ev.slice(0, at)
  const n = Number(ev.slice(at + 1))
  if (f.startsWith("research/데모/") || f.startsWith("docs/명세/"))
    return {
      file: path.join(root, f),
      n,
      kind: f.startsWith("docs") ? "명세" : "데모",
    }
  const h = f.match(/^@heroui\/(styles|react)@([\d.]+)\/(.+)$/)
  if (h) {
    const pkgDir = path.join(root, "node_modules/@heroui", h[1])
    let ver
    try {
      ver = JSON.parse(
        readFileSync(path.join(pkgDir, "package.json"), "utf8")
      ).version
    } catch {
      ver = undefined
    }
    if (ver !== h[2])
      return {
        err: `HeroUI 버전이 다르다 — 근거 ${h[2]} · 설치 ${ver ?? "없음"}`,
      }
    return { file: path.join(pkgDir, h[3]), n, kind: "heroui" }
  }
  return { err: `근거 위치가 데모 · 명세 · HeroUI가 아니다 — ${ev}` }
}

/** 위치 하나의 근거를 본다 — 어긋나면 글, 맞으면 null. kind는 결과 계산에 쓴다 */
export function checkEvidence([, , , tok, ev, snip], root = ".") {
  if (ev === RELATION) {
    // 관계 값 — 근거 줄 대신 단위를 본다. 이유(무엇과의 관계)는 비워 두지 않는다
    if (!RELATION_UNIT.test(tok))
      return {
        err: "관계 값인데 단위가 % · vw · cqw · lh · em · ch가 아니다",
        kind: "관계",
      }
    if (!snip || snip.trim().length < 4)
      return { err: "관계 값의 이유(무엇과의 관계)가 없다", kind: "관계" }
    return { kind: "관계" }
  }
  const r = resolve(ev, root)
  if (r.err) return { err: r.err }
  let line
  try {
    line = readFileSync(r.file, "utf8").split("\n")[r.n - 1]
  } catch {
    line = undefined
  }
  if (line === undefined || !line.includes(snip))
    return { err: "근거 줄에 조각이 없다", kind: r.kind }
  if (/…\)$/.test(tok)) {
    // 색 함수 — 같은 함수 이름이 조각에
    const fn = tok.slice(0, tok.indexOf("("))
    return snip.toLowerCase().includes(`${fn.toLowerCase()}(`)
      ? { kind: r.kind }
      : { err: "근거 조각에 같은 색 함수가 없다", kind: r.kind }
  }
  if (numForms(tok).some((n) => hasNum(snip, n))) return { kind: r.kind }
  if (r.kind === "heroui" && /px$/.test(tok)) {
    const px = Math.abs(parseFloat(tok))
    if (tailwindPx(snip, root).includes(px)) return { kind: r.kind }
  }
  return { err: "근거 조각에 값의 수가 없다", kind: r.kind }
}
