// 시스템 검사가 함께 쓰는 CSS 읽기 — 선언마다 { file, line, selector, rule, at, prop, value }
//   주석과 문자열은 같은 길이의 빈칸으로 가려 줄 번호를 지킨다. 중첩(@layer · @container · @media · @supports · 중첩 선택자)은 쌓아서 넘긴다
//   selector = 가장 안쪽 선택자 블록의 선택자, rule = 바깥까지 이은 선택자들, at = 감싼 @규칙들
import { readdirSync, readFileSync, statSync } from "node:fs"
import path from "node:path"

/** 주석 · 문자열을 빈칸으로(줄바꿈은 남김) */
export function mask(css, { strings = true } = {}) {
  let out = css.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " "))
  if (strings)
    out = out.replace(/"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'/g, (m) =>
      m.length > 2 ? m[0] + " ".repeat(m.length - 2) + m[0] : m
    )
  return out
}

/** CSS 글 하나를 선언 목록으로 */
export function declarations(source, file = "") {
  const css = mask(source)
  const shown = mask(source, { strings: false }) // 선택자는 문자열을 살려 보인다
  const out = []
  const stack = [] // { kind: "at" | "rule", text }
  let buf = ""
  let bufStart = 0
  let line = 1
  const lineAt = []
  for (let i = 0, l = 1; i < css.length; i++) {
    lineAt[i] = l
    if (css[i] === "\n") l++
  }
  const flushDecl = (text, start) => {
    const t = text.trim()
    if (!t) return
    const m = t.match(/^(--[\w-]+|[a-zA-Z-]+)\s*:\s*([\s\S]*)$/)
    if (!m) return
    const lead = text.length - text.trimStart().length
    const rules = stack.filter((s) => s.kind === "rule").map((s) => s.text)
    out.push({
      file,
      line: lineAt[start + lead] ?? line,
      selector: rules.at(-1) ?? "",
      rule: rules.join(" » "),
      at: stack.filter((s) => s.kind === "at").map((s) => s.text),
      prop: m[1].toLowerCase(),
      value: m[2].trim().replace(/\s*!important$/, ""),
      important: /!important\s*$/.test(m[2]),
      raw: source.slice(start + lead, start + text.length).trim(),
    })
  }
  let depthParen = 0
  for (let i = 0; i < css.length; i++) {
    const c = css[i]
    if (c === "(") depthParen++
    else if (c === ")") depthParen = Math.max(0, depthParen - 1)
    if (depthParen) {
      buf += c
      continue
    }
    if (c === "{") {
      const head = shown.slice(bufStart, i).trim().replace(/\s+/g, " ")
      stack.push({ kind: head.startsWith("@") ? "at" : "rule", text: head })
      buf = ""
      bufStart = i + 1
    } else if (c === "}") {
      flushDecl(buf, bufStart)
      stack.pop()
      buf = ""
      bufStart = i + 1
    } else if (c === ";") {
      // @import · @layer a, b; 같은 문장은 선언이 아니다
      if (!buf.trim().startsWith("@")) flushDecl(buf, bufStart)
      buf = ""
      bufStart = i + 1
    } else buf += c
  }
  return out
}

/** 선택자 블록 목록(선택자 · 줄) — 선언이 없는 블록도 */
export function selectors(source, file = "") {
  const css = mask(source)
  const out = []
  for (const m of css.matchAll(/([^{};]+)\{/g)) {
    const text = m[1].trim().replace(/\s+/g, " ")
    if (!text || text.startsWith("@")) continue
    const lead = m[1].length - m[1].trimStart().length
    // text는 문자열을 가린 글(클래스 찾기용), shown은 문자열을 살린 글(보이기용)
    const shown = mask(source, { strings: false })
      .slice(m.index, m.index + m[1].length)
      .trim()
      .replace(/\s+/g, " ")
    out.push({ file, line: lineOf(css, m.index + lead), text, shown })
  }
  return out
}

/** 폴더 아래 파일(확장자 정규식) — node_modules · .next · .next-review(검토 서버 빌드) 제외 */
export function walk(
  dir,
  ext,
  skip = /(^|\/)(node_modules|\.next|\.next-review)(\/|$)/
) {
  const files = []
  const go = (d) => {
    for (const name of readdirSync(d)) {
      const p = path.join(d, name)
      if (skip.test(p)) continue
      if (statSync(p).isDirectory()) go(p)
      else if (ext.test(name)) files.push(p)
    }
  }
  go(dir)
  return files.sort()
}

export const read = (f) => readFileSync(f, "utf8")

/** JS · TS 글에서 주석을 빈칸으로(문자열 · 템플릿 · 정규식 글자 안은 그대로). 길이와 줄은 지킨다 */
export function maskJsComments(src) {
  const out = src.split("")
  const blank = (from, to) => {
    for (let k = from; k < to; k++) if (out[k] !== "\n") out[k] = " "
  }
  // 앞 글자가 이것이면 「/」는 나눗셈이 아니라 정규식의 시작
  const REGEX_BEFORE = /[(,=:[!&|?{};+\-*%<>~^]|^$|\breturn$|\btypeof$/
  let i = 0
  let prev = ""
  while (i < src.length) {
    const c = src[i]
    const n = src[i + 1]
    if (c === "/" && n === "/") {
      const end = src.indexOf("\n", i)
      const to = end < 0 ? src.length : end
      blank(i, to)
      i = to
    } else if (c === "/" && n === "*") {
      const end = src.indexOf("*/", i + 2)
      const to = end < 0 ? src.length : end + 2
      blank(i, to)
      i = to
    } else if (c === '"' || c === "'" || c === "`") {
      let j = i + 1
      while (j < src.length && src[j] !== c) j += src[j] === "\\" ? 2 : 1
      i = j + 1
      prev = c
    } else if (c === "/" && REGEX_BEFORE.test(prev)) {
      let j = i + 1
      let inClass = false
      while (j < src.length && src[j] !== "\n") {
        if (src[j] === "\\") j += 2
        else {
          if (src[j] === "[") inClass = true
          else if (src[j] === "]") inClass = false
          else if (src[j] === "/" && !inClass) break
          j++
        }
      }
      i = j + 1
      prev = "/"
    } else {
      if (!/\s/.test(c)) {
        const word = src.slice(Math.max(0, i - 6), i + 1).match(/\w+$/)
        prev = word && /\w/.test(c) ? word[0] : c
      }
      i++
    }
  }
  return out.join("")
}

/** 글 안 위치 → 줄 번호 */
export const lineOf = (text, index) => text.slice(0, index).split("\n").length
