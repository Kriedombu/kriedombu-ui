// 시스템 검사가 함께 쓰는 CSS 읽기 — 선언마다 { file, line, selector, rule, at, prop, value }
//   주석과 문자열은 같은 길이의 빈칸으로 가려 줄 번호를 지킨다. 중첩(@layer · @container · @media · @supports · 중첩 선택자)은 쌓아서 넘긴다
//   selector = 가장 안쪽 선택자 블록의 선택자, rule = 바깥까지 이은 선택자들, at = 감싼 @규칙들
import { readdirSync, readFileSync, statSync } from "node:fs"
import path from "node:path"

// mask · selectors · maskJsComments · lineOf는 패키지 쪽 원본 하나(앱이 돌리는 `kriedombu-ui check`와 같은 몸 — D10 ②)
import {
  lineOf,
  mask,
  maskJsComments,
  selectors,
} from "../../components/lint/source-text.ts"

export { lineOf, mask, maskJsComments, selectors }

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

/** 폴더 아래 파일(확장자 정규식) — node_modules · .next · .next-*(검토 서버 · 공개 미리보기 빌드) 제외 */
export function walk(
  dir,
  ext,
  skip = /(^|\/)(node_modules|\.next(?:-[\w-]+)?)(\/|$)/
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
