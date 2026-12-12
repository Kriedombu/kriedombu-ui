// 문서 코드 예를 실제 타입으로 컴파일한다(D5 찾은 것 1 · 2 — 정규식 대조가 형이 틀린 코드 예를 넘겼다)
//   코드 예마다 레포 밖 임시 폴더에 파일로 뽑고, kriedombu-ui 진입점(package.json exports)을 레포 원본(components/)에 잇는
//   설정으로 tsc(컴파일러 API)를 돌린다 — 업계의 typescript-docs-verifier(BBC) · twoslash와 같은 길(코드 예 = 파일 하나 · 컴파일만, 실행 안 함)
//   코드 예이라 생기는 오류(정의 안 한 이름 — 코드 예 밖 데이터 · 상태)만 거르고 나머지는 모두 돌려준다
//   import하는 바깥 모듈(import "x")의 패키지 이름도 돌려준다 — 설치 줄 대조는 호출하는 쪽(check-usage)이 한다
import {
  copyFileSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs"
import os from "node:os"
import path from "node:path"

import ts from "typescript"

import { slash } from "../../bin/platform.mjs"

const root = path.resolve(import.meta.dirname, "../..")

/** 정의 안 한 이름 — 코드 예는 앞뒤 코드(데이터 · 상태 · 처리기)를 적지 않으므로 이 셋만 거른다 */
export const SNIPPET_ONLY = new Set([
  2304, // Cannot find name 'x'
  2552, // Cannot find name 'x'. Did you mean 'y'?
  18004, // No value exists in scope for the shorthand property 'x'
])

/**
 * 코드 예의 형식(문서 약속): import 줄 · 문장(const · 호출) · JSX 덩어리가 섞인다. JSX 덩어리 = 맨 앞 열의 「<」로 시작하는 줄부터,
 * 들여 쓴 줄 · 「<」 · 「{」 · 「/」 · 「>」로 시작하는 줄이 이어지는 데까지. 형제가 여럿일 수 있으므로 덩어리마다 조각(<>…</>)으로 감싼 식 하나로
 * 컴파일한다 — 줄 번호는 그대로(첫 줄 앞에 「;<>」 · 끝 줄 뒤에 「</>」)
 */
export function asModule(code) {
  const lines = code.split("\n")
  let open = -1
  const close = (k) => {
    lines[k] = `${lines[k]}</>`
    open = -1
  }
  for (let k = 0; k < lines.length; k++) {
    const l = lines[k]
    if (open >= 0 && !/^[\s<{/>]/.test(l)) close(k - 1)
    if (open < 0 && /^<[A-Za-z>]/.test(l)) {
      lines[k] = `;<>${l}`
      open = k
    }
  }
  if (open >= 0) close(lines.length - 1)
  return lines.join("\n")
}

/** package.json exports(타입 있는 진입점) → 레포 원본 파일 */
function entryPaths() {
  const pkg = JSON.parse(
    ts.sys.readFile(path.join(root, "package.json")) ?? "{}"
  )
  const out = {}
  for (const [key, val] of Object.entries(pkg.exports ?? {})) {
    if (typeof val !== "object" || !val.types) continue
    const base = val.types
      .replace(/^\.\/dist\//, "components/")
      .replace(/\.d\.ts$/, "")
    const src = [`${base}.ts`, `${base}.tsx`].find((f) =>
      ts.sys.fileExists(path.join(root, f))
    )
    if (src)
      out[key === "." ? "kriedombu-ui" : `kriedombu-ui/${key.slice(2)}`] = [
        path.join(root, src),
      ]
  }
  return out
}

/** 바깥 모듈의 패키지 이름 — "next/link" → next · "@a/b/c" → @a/b · 상대 경로 · kriedombu-ui는 null */
export const packageOf = (mod) => {
  if (mod.startsWith(".") || mod.startsWith("/")) return null
  const p = mod.split("/")
  const name = mod.startsWith("@") ? p.slice(0, 2).join("/") : p[0]
  return name === "kriedombu-ui" ? null : name
}

/**
 * snippets: { where, code }[] → { errors: { where, code, line, text }[], modules: Map(패키지 → where[]) }
 * 코드 예는 모두 .tsx 파일 하나(JSX가 없는 코드 예도 같다). 형 · 속성 · import 이름 · 필수 속성 · 형태가 틀리면 errors
 * ignore: SNIPPET_ONLY에 더해 거를 오류 번호 — 컴포넌트 매니페스트(scripts/manifest.mjs)는 데모에서 잘라 낸 조각이라 TS7006(정의 안 한 이름의 되부름 인자가 암묵 any)을 더 거른다
 */
export function compileSnippets(snippets, { ignore = [] } = {}) {
  const skip = new Set([...SNIPPET_ONLY, ...ignore])
  const dir = mkdtempSync(path.join(os.tmpdir(), "kui-snippets-"))
  try {
    const files = snippets.map((s, i) => {
      const f = path.join(dir, `s${String(i).padStart(3, "0")}.tsx`)
      writeFileSync(f, `${asModule(s.code.replace(/\n+$/, ""))}\n`)
      return f
    })
    // CSS · 그림 import(앱 쪽 파일 · 글꼴 CSS)는 형이 없다 — 모듈로만 받는다
    const env = path.join(dir, "env.d.ts")
    writeFileSync(env, 'declare module "*.css"\n')
    // 예제 페이지 옆 도우미(examples/examples.json helpers — 결정 198 ④ E5)는 문서 코드 예가 ./<slug>로 import한다 — 임시 폴더에
    // 같은 이름으로 두어 실제 파일의 형으로 검사한다(앱도 쓰는 페이지 옆에 옮겨 둠)
    const examples = JSON.parse(
      readFileSync(path.join(root, "examples/examples.json"), "utf8")
    )
    for (const h of examples.helpers ?? [])
      copyFileSync(
        path.join(root, `examples/${h.slug}.tsx`),
        path.join(dir, `${h.slug}.tsx`)
      )
    const options = {
      target: ts.ScriptTarget.ES2017,
      lib: ["lib.dom.d.ts", "lib.dom.iterable.d.ts", "lib.esnext.d.ts"],
      module: ts.ModuleKind.ESNext,
      moduleResolution: ts.ModuleResolutionKind.Bundler,
      jsx: ts.JsxEmit.ReactJSX,
      strict: true,
      skipLibCheck: true,
      noEmit: true,
      esModuleInterop: true,
      isolatedModules: true,
      resolveJsonModule: true,
      allowImportingTsExtensions: true,
      typeRoots: [path.join(root, "node_modules/@types")],
      // 임시 폴더는 레포 밖 — 바깥 모듈은 레포의 node_modules에서(형 패키지 먼저)
      paths: {
        ...entryPaths(),
        "*": [
          path.join(root, "node_modules/@types/*"),
          path.join(root, "node_modules/*"),
        ],
      },
    }
    const program = ts.createProgram([...files, env], options)
    // 컴파일러는 파일 이름을 「/」 표기로 돌려준다(Windows) — 열쇠도 같은 표기로
    const byFile = new Map(files.map((f, i) => [slash(f), snippets[i]]))
    const errors = []
    const diags = [
      ...program.getOptionsDiagnostics(),
      ...program.getGlobalDiagnostics(),
      ...program.getSyntacticDiagnostics(),
      ...program.getSemanticDiagnostics(),
    ]
    for (const d of diags) {
      if (skip.has(d.code) && d.file && byFile.has(d.file.fileName)) continue
      const s = d.file && byFile.get(d.file.fileName)
      const line =
        d.file && d.start !== undefined
          ? d.file.getLineAndCharacterOfPosition(d.start).line + 1
          : 0
      errors.push({
        where: s
          ? s.where
          : (d.file?.fileName.replace(`${slash(root)}/`, "") ?? "설정"),
        code: d.code,
        line,
        text: ts.flattenDiagnosticMessageText(d.messageText, " "),
      })
    }
    const modules = new Map()
    for (const [f, s] of byFile) {
      const sf = program.getSourceFile(f)
      for (const st of sf?.statements ?? []) {
        if (
          !ts.isImportDeclaration(st) ||
          !ts.isStringLiteral(st.moduleSpecifier)
        )
          continue
        const p = packageOf(st.moduleSpecifier.text)
        if (p) (modules.get(p) ?? modules.set(p, []).get(p)).push(s.where)
      }
    }
    return { errors, modules }
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}
