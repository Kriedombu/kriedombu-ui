// 용어 바꾸기(결정 200) — scripts/lib/term-map.mjs FIXED를 레포 글에 적용한다. 조사(을/를 · 이/가 · 은/는 · 과/와 · 으로/로)는 새 말의 받침에 맞춘다.
//   node scripts/terms-rewrite.mjs            — 바꿀 곳을 세기만(남은 곳이 있으면 1)
//   node scripts/terms-rewrite.mjs --write    — 글을 바꾸고 이름이 바뀌는 파일은 git mv
//   node scripts/terms-rewrite.mjs --list f   — 바꿀 곳을 「파일:줄 옛 → 새」로 f에 적음
// 식별자 · JSON 키도 같은 표로 바꿈(조사 없이 — 문자열 · 키 · 식별자가 짝을 이룸). 건너뜀: 주소 · KEEP · 사용자 인용(앞 40자 안에 「사용자」가 있는 「…」) ·
//   낭독 기록의 「…」(research/낭독기 · docs/낭독기-고칠것.md — 측정 원자료) · 용어를 정하는 줄(결정 112 · 200) · SKIP_FILES
import { execFileSync } from "node:child_process"
import { readFileSync, writeFileSync } from "node:fs"
import path from "node:path"
import { pathToFileURL } from "node:url"

import ts from "typescript"

import { FIXED, KEEP } from "./lib/term-map.mjs"

const args = process.argv.slice(2)
const WRITE = args.includes("--write")
const LIST = args.includes("--list") ? args[args.indexOf("--list") + 1] : null

/** 용어를 정의 · 검사하는 파일 — 옛 말이 데이터라서 건너뜀 */
export const SKIP_FILES = new Set([
  "scripts/lib/term-map.mjs",
  "scripts/terms-rewrite.mjs",
  "scripts/check-terms.mjs",
  "scripts/terms-rewrite.test.mjs",
  "docs/용어-개발자글.md",
  "research/용어-판정/용어-판정-200.html",
  "research/기준-그림/기준.sha256.json",
  "research/기준-이미지/기준.sha256.json",
  "docs/디자인-게이트.md", // 전역 훅 design-gate.py가 사용자 말 원문을 대화 기록과 맞춰 봄
  "docs/워크플로-게이트-걷음.md", // 전역 훅 workflow-gate.py가 읽음
  "pnpm-lock.yaml",
  "LICENSE",
])
const TEXT_EXT = /\.(md|json|mjs|cjs|js|jsx|ts|tsx|css|html|py|sh|txt|ya?ml)$/
const CODE_EXT = /\.(mjs|cjs|js|jsx|ts|tsx)$/
const SPEECH = (f) =>
  /^research\/(낭독기|스크린-리더)\//.test(f) ||
  /^docs\/(낭독기|스크린-리더)-고칠것\.md$/.test(f)
const TERM_LINE = /결정 (112|200)(?!\d)/
/** ①② — 패키지로 나가는 글 · 코드(scope: "dev" 말이 걸리는 곳). ③ 레포 기록 = docs의 한글 이름 문서 · research · reports · CLAUDE.md */
const EN_DOCS =
  /^docs\/(ai-agents|api|checks|composition|development|getting-started|intro|support|templates|theming)\.md$/
export const isRecord = (f) =>
  (/^docs\//.test(f) && !EN_DOCS.test(f)) ||
  /^(research|research_notes|reports)\//.test(f) ||
  f === "CLAUDE.md"

const HANGUL = /[가-힣]/
const PARTICLE_START = new Set([
  ..."이가을를은는과와으로도만에의까부처보마랑엔게께서며고나라란야인일입",
])
const RULES = FIXED.map(([o, n, opt = {}]) => ({
  src: o,
  re: new RegExp(o, "gu"),
  n,
  opt,
}))

/** 받침: 0 없음 · 1 있음 · 2 ㄹ */
function batchim(word) {
  const w = word.replace(/[\s.,·)」』\]"'`]+$/u, "")
  const c = w.at(-1) ?? ""
  if (HANGUL.test(c)) {
    const j = (c.charCodeAt(0) - 0xac00) % 28
    return j === 0 ? 0 : j === 8 ? 2 : 1
  }
  if (/\d/.test(c)) return { 0: 1, 1: 2, 3: 1, 6: 1, 7: 2, 8: 2 }[c] ?? 0
  const l = c.toLowerCase()
  if (l === "l") return 2
  if ("mnbp".includes(l) || /ng$/i.test(w)) return 1
  return 0
}
const PAIRS = {
  을: ["을", "를"],
  를: ["을", "를"],
  이: ["이", "가"],
  가: ["이", "가"],
  은: ["은", "는"],
  는: ["은", "는"],
  과: ["과", "와"],
  와: ["과", "와"],
}
/** 새 말 뒤 조사 맞추기 — { at(새 말 끝에서 떨어진 자리), len(옛 조사 길이), to(새 조사) } 또는 null */
function particle(newWord, rest, oldWord = "") {
  const b = batchim(newWord)
  // 「말(설명)을」처럼 괄호 하나를 건너 조사를 봄 — 괄호 안 글은 그대로 두고 계속 훑음
  const at = rest.match(/^\([^()\n]{0,60}\)/u)?.[0].length ?? 0
  const r = rest.slice(at)
  // 서술격 조사 「이」 — 받침 없는 옛 말 뒤에서 빠졌던 것(단추면 · 단추다 · 단추라는)은 새 말에 받침이 있으면 되살린다(버튼이면)
  let m =
    batchim(oldWord) === 0 && b !== 0
      ? r.match(
          /^(?:면|라는|라고|라서|라면|라도|라|나|며|다|지만|므로|든지|든|야)(?=[^가-힣]|$)/u
        )
      : null
  if (m) return { at, len: 0, to: "이" }
  m = r.match(/^(으로|로)(?=[^가-힣]|$|는|도|만|서|써|부터|의|까지)/u)
  if (m) return { at, len: m[1].length, to: b === 1 ? "으로" : "로" }
  m = r.match(/^(을|를|이|가|은|는|과|와)(?=[^가-힣]|$)/u)
  if (m) return { at, len: 1, to: PAIRS[m[1]][b ? 0 : 1] }
  return null
}

const DEFAULT_BOUND = "word"

/** 낱말 뒤에 붙어도 같은 낱말로 보는 것 — 조사 · 어미 · 흔한 파생 접미사(테스트용 · 컴포넌트별 · 구성하다) */
const WORD_TAIL = new Set([
  ...PARTICLE_START,
  ..."면다므든지대끼뿐용별형들성적화상식간측색안짝하해한할했합되된될됨음돼",
])

/**
 * 낱말 경계 — 기본은 "word"(앞이 한글이 아니고, 뒤는 한글이 아니거나 조사 · 어미 · 접미사).
 * 경계를 보지 않던 옛 기본은 합성어 안까지 바꿨다(머리글자 → 헤더자 · 글쇠판 → 키버전).
 * 경로 · 식별자(pathMode)는 앞만 본다 — 뒤에 붙은 합성어는 이름이라 바꾸고(W2-컴포넌트판정.json) 앞이 한글이면 둔다(파이어폭스). 규칙이 bound: false로 끄거나 "start"(앞만) · true(= "word")로 정할 수 있다
 */
function boundOk(text, i, len, bound) {
  if (bound === false) return true
  if (HANGUL.test(text[i - 1] ?? "")) return false
  if (bound === "start") return true
  const next = text[i + len] ?? ""
  return (
    !HANGUL.test(next) ||
    (bound === true ? PARTICLE_START : WORD_TAIL).has(next)
  )
}

/** 글 조각 하나에 FIXED를 적용 — 보호 구간(KEEP · 주소 · 인용)은 그대로 */
function mapText(text, { dev, speech, pathMode, hits }) {
  let s = text
  for (const r of RULES) {
    if (r.opt.scope === "dev" && !dev) continue
    r.re.lastIndex = 0
    let m
    let p = protOf(s)
    while ((m = r.re.exec(s))) {
      const i = m.index
      const len = m[0].length
      if (!len) {
        r.re.lastIndex++
        continue
      }
      if (
        !boundOk(
          s,
          i,
          len,
          r.opt.bound ?? (pathMode ? "start" : DEFAULT_BOUND)
        ) ||
        p.some(([a, b]) => i < b && i + len > a)
      )
        continue
      const rep = r.n.replace(/\$(\d)/g, (_, d) => m[+d] ?? "")
      const rest = s.slice(i + len)
      const pt = pathMode ? null : particle(rep, rest, m[0])
      // 그 자리에서 바꿈 — 새 말, 그리고 (괄호 뒤일 수 있는) 조사
      let tail = rest
      if (pt && rest.slice(pt.at, pt.at + pt.len) !== pt.to)
        tail = rest.slice(0, pt.at) + pt.to + rest.slice(pt.at + pt.len)
      hits?.push([m[0], rep])
      s = s.slice(0, i) + rep + tail
      r.re.lastIndex = i + rep.length
      p = protOf(s)
    }
  }
  return s

  function protOf(t) {
    const p = []
    for (const re of [
      /https?:\/\/[^\s)"'`>\]]+/gu,
      ...KEEP.map((k) => new RegExp(k, "gu")),
    ])
      for (const m of t.matchAll(re)) p.push([m.index, m.index + m[0].length])
    // 사용자 인용 — 앞 40자 안에 「사용자」가 있는 「…」, 그리고 보호한 인용 뒤에 이음표(공백 · 가운뎃점 · 줄표 · 쉼표)만 두고
    // 이어진 「…」(「사용자 요청 — 「b」」의 b — 결정 200에서 b가 바뀐 사고)
    let chainEnd = -1
    for (const m of t.matchAll(/「[^」\n]*」/gu)) {
      const before = t.slice(Math.max(0, m.index - 40), m.index)
      const chained =
        chainEnd >= 0 && /^[\s·—,]*$/u.test(t.slice(chainEnd, m.index))
      if (
        speech ||
        chained ||
        /사용자/.test(before.slice(before.lastIndexOf("」") + 1))
      ) {
        p.push([m.index, m.index + m[0].length])
        chainEnd = m.index + m[0].length
      } else chainEnd = -1
    }
    return p
  }
}

/** 경로 하나 바꾸기 — 하이픈으로 이은 조각은 띄어 쓴 말로 보고 바꾼 뒤 다시 하이픈으로 */
export function mapPath(p, dev = true) {
  return p
    .split("/")
    .map((seg) => {
      if (!HANGUL.test(seg) || KEEP.some((k) => seg.includes(k))) return seg
      if (seg.includes(" ")) return mapText(seg, { dev, pathMode: true })
      const ext = seg.match(/(\.[A-Za-z0-9.]+)$/)?.[1] ?? ""
      const base = ext ? seg.slice(0, -ext.length) : seg
      return (
        mapText(base.replaceAll("-", " "), { dev, pathMode: true }).replaceAll(
          " ",
          "-"
        ) + ext
      )
    })
    .join("/")
}

const PATH_TOKEN =
  /(?:[\w가-힣@()[\]~.+-]+\/)+[\w가-힣@()[\]~.+-]*|[\w가-힣()~+-]+\.(?:md|json|mjs|js|ts|tsx|jsx|css|html|py|sh|txt|ya?ml|png|svg)(?![\w])/gu

/**
 * 옛 말을 일부러 인용하는 구간 — 변경 기록의 「전 → 뒤」 표처럼 옛 글을 그대로 보여야 하는 곳.
 * Markdown 주석 한 쌍으로 연다(산문 린트 Vale의 `<!-- vale off -->` · `<!-- vale on -->`와 같은 방식).
 * 남용을 막는 것은 check:terms ⑧ — CHANGELOG.md에서만 · 열고 닫는 짝이 맞아야 함
 */
export const TERMS_OFF = /^\s*<!-- terms off -->\s*$/
export const TERMS_ON = /^\s*<!-- terms on -->\s*$/
export const TERMS_OFF_FILES = new Set(["CHANGELOG.md"])

/** 줄 단위 글 바꾸기 — 경로 조각은 mapPath, 용어를 정하는 줄 · 인용 구간은 그대로 */
function mapProse(text, ctx) {
  let off = false
  return text
    .split("\n")
    .map((line) => {
      if (TERMS_OFF.test(line)) off = true
      if (TERMS_ON.test(line)) off = false
      if (off) return line
      if (ctx.termLines && TERM_LINE.test(line)) return line
      let out = ""
      let last = 0
      for (const m of line.matchAll(PATH_TOKEN)) {
        if (!HANGUL.test(m[0])) continue
        out += mapText(line.slice(last, m.index), ctx) + mapPath(m[0], ctx.dev)
        last = m.index + m[0].length
      }
      return out + mapText(line.slice(last), ctx)
    })
    .join("\n")
}

/** 코드 파일 — 주석 · 문자열 · JSX 글은 글로, 한글 식별자는 같은 표로(조사 없이) 바꿈. 식별자 · JSON 키 · 문자열이 서로 짝을 이루므로 모두 함께 바꾼다 */
function mapCode(file, text, ctx) {
  const kind = /\.tsx$/.test(file)
    ? ts.ScriptKind.TSX
    : /\.jsx$/.test(file)
      ? ts.ScriptKind.JSX
      : /\.ts$/.test(file)
        ? ts.ScriptKind.TS
        : ts.ScriptKind.JS
  const sf = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, kind)
  const ids = []
  const walk = (n) => {
    if (
      (ts.isIdentifier(n) || ts.isPrivateIdentifier(n)) &&
      HANGUL.test(n.text)
    )
      ids.push([n.getStart(sf), n.end])
    ts.forEachChild(n, walk)
  }
  walk(sf)
  ids.sort((a, b) => a[0] - b[0])
  let out = ""
  let last = 0
  for (const [s, e] of ids) {
    if (s < last) continue
    const id = mapText(text.slice(s, e), { ...ctx, pathMode: true })
    if (!/^[\p{L}_$][\p{L}\p{N}_$]*$/u.test(id))
      throw new Error(
        `${file}: 식별자 「${text.slice(s, e)}」 → 「${id}」가 식별자가 아님`
      )
    out += mapProse(text.slice(last, s), ctx) + id
    last = e
  }
  return out + mapProse(text.slice(last), ctx)
}

/** JSON — 값은 글로, 키는 같은 표로(조사 없이) */
function mapJson(text, ctx) {
  let out = ""
  let last = 0
  for (const m of text.matchAll(/"((?:[^"\\\n]|\\.)*)"(\s*:)?/gu)) {
    const body = m[2]
      ? mapText(m[1], { ...ctx, pathMode: true })
      : mapProse(m[1], ctx)
    out += text.slice(last, m.index) + '"' + body + '"' + (m[2] ?? "")
    last = m.index + m[0].length
  }
  return out + text.slice(last)
}

export function rewrite(file, text, hits) {
  const ctx = {
    dev: !isRecord(file),
    speech: SPEECH(file),
    termLines: true,
    hits,
  }
  if (CODE_EXT.test(file)) return mapCode(file, text, ctx)
  if (/\.json$/.test(file)) return mapJson(text, ctx)
  return mapProse(text, ctx)
}

/** 걸릴 수 있는 파일만 고르는 거름 — FIXED를 합친 정규식. rewrite는 FIXED가 맞은 곳에서만 글을 바꾸므로(조사도 그 뒤만) 이 거름은 결과를 바꾸지 않는다 */
const ANY = new RegExp(FIXED.map(([o]) => `(?:${o})`).join("|"), "u")

/** 레포 전체 셈(막는 검사 check:terms ⑤도 부름) — { changed, count, lines: [「파일:줄」 · 옛 · 새], renames } */
export function scanRepo({ write = false } = {}) {
  const all = execFileSync(
    "git",
    [
      "-c",
      "core.quotepath=false",
      "ls-files",
      "--cached",
      "--others",
      "--exclude-standard",
    ],
    {
      encoding: "utf8",
    }
  )
    .trim()
    .split("\n")
  const files = all.filter((f) => TEXT_EXT.test(f) && !SKIP_FILES.has(f))
  let changed = 0
  let count = 0
  const lines = []
  const renames = []
  for (const f of files) {
    let text
    try {
      text = readFileSync(f, "utf8")
    } catch {
      continue // 지운 파일(작업 트리에 없음)
    }
    if (!ANY.test(text)) continue
    const hits = []
    const next = rewrite(f, text, hits)
    if (next === text) continue
    changed++
    count += hits.length
    const a = text.split("\n")
    const b = next.split("\n")
    a.forEach((line, i) => {
      if (line !== b[i])
        lines.push({
          at: `${f}:${i + 1}`,
          old: line.trim(),
          new: (b[i] ?? "").trim(),
        })
    })
    if (write) writeFileSync(f, next)
  }
  // 이름 바꾸기는 올라간 파일 모두(글이 아닌 파일 · 건너뛰는 파일도 폴더와 함께 옮김)
  for (const f of all) {
    if (!HANGUL.test(f) || !ANY.test(f.replaceAll("-", " "))) continue
    const np = mapPath(f, !isRecord(f))
    if (np !== f) renames.push([f, np])
  }
  if (write)
    for (const [a, b] of renames) {
      execFileSync("mkdir", ["-p", path.dirname(b)])
      execFileSync("git", ["mv", a, b])
    }
  return { changed, count, lines, renames }
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  const { changed, count, lines, renames } = scanRepo({ write: WRITE })
  if (LIST)
    writeFileSync(
      LIST,
      lines
        .map(
          (l) =>
            `${l.at}\n  - ${l.old.slice(0, 300)}\n  + ${l.new.slice(0, 300)}`
        )
        .concat(renames.map(([a, b]) => `${a} → ${b}`))
        .join("\n") + "\n"
    )
  console.log(
    `용어 바꾸기 ${WRITE ? "함" : "셈"} — 파일 ${changed} · 바꿀 곳 ${count} · 이름 바뀌는 파일 ${renames.length}`
  )
  if (!WRITE && (changed || renames.length)) process.exitCode = 1
}
