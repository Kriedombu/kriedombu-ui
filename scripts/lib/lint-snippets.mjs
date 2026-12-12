// 문서 코드 예를 쓰는 앱의 린트 형식으로 건다(D10 ⑥ 고침 1 — README 12절 예시가 next 린트 경고 1이던 것: 코드 예가 컴파일(compile-snippets)은
// 거치지만 앱 린트 설정은 거치지 않았다). 앱의 형식 = scripts/fixtures/kit-app(eslint-config-next core-web-vitals · typescript 뒤에 kuiLint)
// 코드 예 = 파일 하나(compile-snippets와 같은 asModule 형식). js 코드 예는 .mjs(설정 파일 형식), 그 밖은 .tsx
// 코드 예이라 생기는 것만 거른다(snippetOnly — 이유를 적음). 나머지 규칙의 오류 · 경고는 모두 돌려준다(앱의 --max-warnings 0과 같게)
// 쓰는 곳: check:usage ⑭(사용법 · 가이드 · README · 추가 코드 예) · manifest(매니페스트 코드 예 후보 — 걸리면 버림)
import path from "node:path"

import { ESLint } from "eslint"

import { asModule } from "./compile-snippets.mjs"

const root = path.resolve(import.meta.dirname, "../..")
export const KIT_APP = path.join(root, "scripts/fixtures/kit-app")

/** 코드 예이라 생기는 것 — 코드 예는 정의 하나만 보이거나(쓰는 곳이 코드 예 밖) 컴포넌트 몸통을 적지 않는다(asModule은 모듈 맨 위에 둔다)
 *  ① @typescript-eslint/no-unused-vars — 코드 예가 만든 값을 쓰는 곳은 코드 예 밖(「const { full } = …」 형식)
 *  ② react-hooks/rules-of-hooks 중 「at the top level」만 — 훅 호출하는 줄을 컴포넌트 몸통 없이 적은 형태. 조건 · 되풀이 안의 훅 같은 다른 위반은 그대로 걸림 */
export function snippetOnly(m) {
  if (m.fatal) return false
  if (m.ruleId === "@typescript-eslint/no-unused-vars") return true
  return (
    m.ruleId === "react-hooks/rules-of-hooks" &&
    /cannot be called at the top level/.test(m.message)
  )
}

/** 컴포넌트 자기 페이지 사용법의 자기 뼈대(allowSkeleton — 이름 앞부분) — /parts/<slug>는 템플릿을 짜는 쪽(패키지)의 참조라 그 뼈대를 보인다.
 *  앱이 옮겨 쓰는 글(매니페스트)은 그 뼈대를 대신하는 템플릿의 코드 예로 바뀐다(manifest.mjs) */
const ownSkeleton = (m, allow = []) => {
  if (m.ruleId !== "kui/no-page-skeleton") return false
  const n = m.message.match(/페이지 레이아웃 ([\w.]+?)(?:를|을) /)?.[1]
  return !!n && allow.some((a) => n.split(".")[0].startsWith(a))
}

const isJs = (s) => s.lang === "js" || s.lang === "mjs"

/** 코드 예 하나를 린트할 글과 파일 이름 */
export function snippetSource(s) {
  const code = s.code.replace(/\n+$/, "")
  return isJs(s)
    ? { text: `${code}\n`, file: "app/snippet.mjs" }
    : { text: `${asModule(code)}\n`, file: "app/snippet.tsx" }
}

let shared
const eslintOf = (cwd) =>
  cwd === KIT_APP
    ? (shared ??= new ESLint({ cwd: KIT_APP }))
    : new ESLint({ cwd })

/** 코드 예 하나 → 걸린 것 [{ line, ruleId, severity, message }] (코드 예이라 생기는 것은 뺌) */
export async function lintSnippet(s, { cwd = KIT_APP } = {}) {
  const eslint = eslintOf(cwd)
  const { text, file } = snippetSource(s)
  const [r] = await eslint.lintText(text, { filePath: path.join(cwd, file) })
  return r.messages
    .filter((m) => !snippetOnly(m) && !ownSkeleton(m, s.allowSkeleton))
    .map((m) => ({
      line: m.line,
      ruleId: m.ruleId ?? "구문",
      severity: m.severity,
      message: m.message.split("\n")[0],
    }))
}

/** snippets: [{ where, code, lang?, allowSkeleton? }] → [{ where, line, ruleId, severity, message }] */
export async function lintSnippets(snippets, opts = {}) {
  const out = []
  for (const s of snippets)
    for (const h of await lintSnippet(s, opts))
      out.push({ where: s.where, ...h })
  return out
}
