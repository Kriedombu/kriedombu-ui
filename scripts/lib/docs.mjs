// 패키지 문서 세트 — README.md와 docs/의 영어 이름 문서 10(README 초안 2 · Material Web 형식 · 결정 196).
// 패키지 파일(tarball)에 포함되고, README를 읽던 검사(check:usage · check:manifest · check:examples-app · check:pkg · check:terms ·
// 컴포넌트 테스트 guide)는 이 목록 하나를 읽는다 — 문서가 늘거나 이름이 바뀌면 여기만 고친다.
// docs/의 한국어 이름 문서(결정 · 규칙 · 명세 …)는 레포 안 기록이라 패키지에 포함하지 않는다.
import { readFileSync } from "node:fs"
import path from "node:path"

export const PKG_DOCS = [
  "docs/intro.md",
  "docs/getting-started.md",
  "docs/composition.md",
  "docs/templates.md",
  "docs/theming.md",
  "docs/checks.md",
  "docs/ai-agents.md",
  "docs/api.md",
  "docs/support.md",
  "docs/development.md",
]

/** README.md + PKG_DOCS(레포 기준 경로) */
export const DOC_FILES = ["README.md", ...PKG_DOCS]

/** 설치 · 루트 레이아웃 번호 섹션(「## 1.」 – 「## 5.」)이 있는 문서 */
export const SETUP_DOC = "docs/getting-started.md"

/** 문서 세트를 글 하나로 — 파일 사이는 빈 줄 둘(울타리 · 표가 파일 경계를 넘지 않음).
 *  DOCS_FILE(위반 주입 테스트용)을 주면 그 파일 하나만 읽는다 */
export function readDocs(root, only = process.env.DOCS_FILE) {
  const files = only ? [only] : DOC_FILES
  return files
    .map((f) => readFileSync(path.resolve(root, f), "utf8"))
    .join("\n\n")
}

/** 설치 문서의 「## n. 」 섹션(다음 「## 」 앞까지) — 없으면 "" */
export function setupSection(root, n) {
  const text = readFileSync(path.resolve(root, SETUP_DOC), "utf8")
  return text.split(new RegExp(`^## ${n}\\. `, "m"))[1]?.split(/^## /m)[0] ?? ""
}
