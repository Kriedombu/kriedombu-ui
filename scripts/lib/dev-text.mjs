// 개발자 글의 위치(결정 112 · docs/용어-개발자글.md) — 가이드 · README · 컴포넌트 목록 · 컴포넌트 페이지(사용법 · 데모 섹션 제목 · 설명)에서
// 개발자가 읽는 글 조각만 뽑는다. 화면 문구(components/copy · lib/screens)와 데모 안에서 흉내 낸 앱 UI 문구 · 코드 예 · 코드 식별자 · 주석은 뺀다
//   README.md — 코드 울타리(```) 밖 줄에서 인라인 코드(`…`) · 링크 주소를 뺀 글
//   app/(kui)/guide/data.ts — 속성 title · note · text · label · when · what · part의 글과 글 목록(steps · PART_PICK 등) — code · id · token · word(근거 낱말 — 화면에 안 나옴) 등은 뺌
//   app/(kui)/guide/*.tsx · app/(kui)/review-index.tsx · app/(kui)/layout.tsx · app/(kui)/parts/[slug]/*.tsx — JSX 글 · 글 값(className · data-* · id · href 등 코드 값과 형은 뺌)
//   app/(kui)/parts/layers.ts — 단계 뜻(meaning)
//   app/(kui)/parts/_usage/*.ts — when · avoid · note · propsNote
//   app/(kui)/parts/_registry/*.ts — title(컴포넌트 목록 제목)
//   app/(kui)/parts/_demos/*.tsx — <Section>의 title · note
// 돌려주는 것: { file(레포 기준), start, end(파일 안 글자 위치), text }
import { DOC_FILES } from "./docs.mjs"
import { readdirSync, readFileSync } from "node:fs"
import path from "node:path"

import ts from "typescript"

const KUI = "app/(kui)"
const DATA_KEYS = new Set([
  "title",
  "note",
  "text",
  "label",
  "when",
  "what",
  "part",
])
const DATA_LISTS = new Set([
  "steps",
  "PRINCIPLES",
  "PART_PICK",
  "PART_QUESTIONS",
  "PALETTE_RULES",
  "NEW_PART",
  "DEPRECATE",
])
const CODE_ATTRS =
  /^(className|id|href|key|style|lang|name|type|value|defaultValue|variant|tone|size|width|layout|orientation|mark|headingLevel|density|radius|theme|mode|scope|role|tabIndex|data-.*|aria-(labelledby|describedby|controls|current|hidden))$/

const ls = (dir, re) =>
  readdirSync(dir)
    .filter((f) => re.test(f))
    .sort()
    .map((f) => path.join(dir, f))

/** 범위 파일 목록(레포 기준 경로) */
export function devTextFiles() {
  return [
    ...DOC_FILES,
    `${KUI}/guide/data.ts`,
    ...ls(`${KUI}/guide`, /\.tsx$/),
    `${KUI}/review-index.tsx`,
    `${KUI}/layout.tsx`,
    ...ls(`${KUI}/parts/[slug]`, /\.tsx$/),
    `${KUI}/parts/layers.ts`,
    ...ls(`${KUI}/parts/_usage`, /\.ts$/),
    ...ls(`${KUI}/parts/_registry`, /\.ts$/),
    ...ls(`${KUI}/parts/_demos`, /\.tsx$/),
  ]
}

const propName = (n) =>
  n && (ts.isIdentifier(n) || ts.isStringLiteral(n)) ? n.text : null

/** 글 노드(문자열 · 템플릿의 글 조각 · JSX 글)를 그 글자 위치와 함께 */
function textNodes(node, sf, out) {
  const visit = (n) => {
    if (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n)) {
      out.push({
        start: n.getStart(sf) + 1,
        end: n.getEnd() - 1,
        text: n.text,
      })
      return
    }
    if (ts.isTemplateExpression(n)) {
      const parts = [n.head, ...n.templateSpans.map((s) => s.literal)]
      for (const p of parts) {
        const s = p.getStart(sf)
        const raw = sf.text.slice(s, p.getEnd())
        // ` 또는 } 로 시작 · ${ 또는 ` 로 끝
        const a = s + 1
        const b = p.getEnd() - (raw.endsWith("${") ? 2 : 1)
        out.push({ start: a, end: b, text: sf.text.slice(a, b) })
      }
      for (const sp of n.templateSpans) visit(sp.expression)
      return
    }
    if (ts.isJsxText(n)) {
      out.push({ start: n.getStart(sf), end: n.getEnd(), text: n.text })
      return
    }
    ts.forEachChild(n, visit)
  }
  visit(node)
}

function fromTs(file, src) {
  const kind = file.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS
  const sf = ts.createSourceFile(file, src, ts.ScriptTarget.Latest, true, kind)
  const out = []
  const take = (n) => textNodes(n, sf, out)
  const rel = file.replace(/\\/g, "/")
  const isDemo = rel.includes("/parts/_demos/")
  const isUsage = rel.includes("/parts/_usage/")
  const isRegistry = rel.includes("/parts/_registry/")
  const isLayers = rel.endsWith("/parts/layers.ts")
  const isData = rel.endsWith("/guide/data.ts")
  const visit = (n) => {
    if (isDemo) {
      if (
        (ts.isJsxOpeningElement(n) || ts.isJsxSelfClosingElement(n)) &&
        n.tagName.getText(sf) === "Section"
      )
        for (const a of n.attributes.properties)
          if (
            ts.isJsxAttribute(a) &&
            ["title", "note"].includes(a.name.getText(sf)) &&
            a.initializer
          )
            take(a.initializer)
    } else if (isUsage || isRegistry || isLayers || isData) {
      if (ts.isPropertyAssignment(n)) {
        const k = propName(n.name)
        const keys = isUsage
          ? ["when", "avoid", "note", "propsNote"]
          : isRegistry
            ? ["title"]
            : isLayers
              ? ["meaning"]
              : [...DATA_KEYS]
        if (keys.includes(k)) {
          take(n.initializer)
          return
        }
        if (isData && DATA_LISTS.has(k)) {
          take(n.initializer)
          return
        }
      }
      if (
        isData &&
        ts.isVariableDeclaration(n) &&
        DATA_LISTS.has(n.name.getText(sf)) &&
        n.initializer &&
        ts.isArrayLiteralExpression(n.initializer) &&
        n.initializer.elements.every((e) => ts.isStringLiteral(e))
      ) {
        take(n.initializer)
        return
      }
    } else {
      // 화면 파일 — JSX 글 · 글 값. 형 · import · 코드 값 속성 · 객체 키 · 비교 값은 뺀다
      if (
        ts.isImportDeclaration(n) ||
        ts.isTypeNode(n) ||
        ts.isTypeAliasDeclaration(n)
      )
        return
      if (ts.isJsxAttribute(n)) {
        if (CODE_ATTRS.test(n.name.getText(sf))) return
        if (n.initializer) take(n.initializer)
        return
      }
      if (ts.isJsxText(n)) return take(n)
      if (ts.isStringLiteral(n) || ts.isTemplateExpression(n)) {
        const p = n.parent
        if (ts.isPropertyAssignment(p) && p.name === n) return
        if (ts.isElementAccessExpression(p)) return
        if (ts.isBinaryExpression(p)) return
        if (ts.isCallExpression(p) && !/^[A-Z]/.test(p.expression.getText(sf)))
          return
        if (!/[가-힣]/.test(n.getText(sf))) return
        return take(n)
      }
    }
    ts.forEachChild(n, visit)
  }
  visit(sf)
  return out
}

function fromMarkdown(src) {
  const out = []
  let fence = false
  let off = 0
  for (const line of src.split("\n")) {
    if (/^```/.test(line)) fence = !fence
    else if (!fence) {
      // 인라인 코드 · 링크 주소를 같은 길이의 빈칸으로 가려 위치를 지킨다
      const masked = line
        .replace(/`[^`]*`/g, (m) => " ".repeat(m.length))
        .replace(/\]\([^)]*\)/g, (m) => "]" + " ".repeat(m.length - 1))
      for (const m of masked.matchAll(/[^ ]+(?: +[^ ]+)*/g))
        out.push({
          start: off + m.index,
          end: off + m.index + m[0].length,
          text: m[0],
        })
    }
    off += line.length + 1
  }
  return out
}

/** 범위 파일마다 개발자 글 조각 — root는 레포 절대 경로 */
export function devTexts(root, files = devTextFiles()) {
  const all = []
  for (const file of files) {
    const src = readFileSync(path.join(root, file), "utf8")
    const pieces = file.endsWith(".md") ? fromMarkdown(src) : fromTs(file, src)
    for (const p of pieces) all.push({ file, ...p, src })
  }
  return all
}

/** 글자 위치 → 줄 번호(1부터) */
export const lineOf = (src, at) => src.slice(0, at).split("\n").length
