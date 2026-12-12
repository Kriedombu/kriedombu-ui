#!/usr/bin/env node
// GitHub 릴리스 = CHANGELOG.md의 버전 섹션(결정 196 후속 — 사용자 「릴리즈 정보는 왜 업데이트 안해?」).
// `pnpm release --push`가 태그를 올린 뒤 이것을 호출한다. 이전 버전을 채우거나 글을 고칠 때는 직접:
//   pnpm release:notes v0.7.0            — 그 태그의 릴리스를 만들거나(없으면) 본문을 CHANGELOG 섹션으로 바꿈(있으면)
//   pnpm release:notes --all             — CHANGELOG의 모든 버전 섹션
// 본문 = 「## [<판>](…) — 날짜」 헤더 행을 뺀 섹션 그대로(미리보기 레포 릴리스와 같은 형식). 「Latest」는 가장 높은 버전 하나.
// 태그가 원격에 없으면 만들지 않는다(--verify-tag) · gh는 이 컴퓨터의 활성 계정(레포 쓰기 권한)으로
import { execFileSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { changelogSections } from "./lib/changelog.mjs"

const root = path.resolve(import.meta.dirname, "..")
const REPO = "Kriedombu/kriedombu-ui"

const BLOB = `https://github.com/${REPO}/blob/master/`
// 상대 링크(./ · 맨 이름)를 절대 주소로(../는 CHANGELOG가 레포 루트라 틀린 링크 — 멈춤) · #앵커 · http(s) · mailto는 그대로 · 바꾼 뒤 남은 상대 링크는 멈춤
const releaseBody = (body) => {
  const out = body.replace(
    /\]\((?!https?:|mailto:|#|\.\.\/)(?:\.\/)?([^)\s]+)\)/g,
    (_, p) => `](${BLOB}${p})`
  )
  const left = out.match(/\]\((?!https?:|mailto:|#)[^)]*\)/g)
  if (left) throw new Error(`릴리스 본문에 상대 링크가 남음: ${left.join(" ")}`)
  return out
}

const cmp = (a, b) => {
  const x = a.split(".").map(Number)
  const y = b.split(".").map(Number)
  for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] - y[i]
  return 0
}

{
  const args = process.argv.slice(2)
  const sections = changelogSections(
    fs.readFileSync(path.join(root, "CHANGELOG.md"), "utf8")
  )
  if (!sections.length) {
    console.error("CHANGELOG.md에 버전 섹션(「## [x.y.z]」)이 없다")
    process.exit(1)
  }
  const want = args.includes("--all")
    ? sections.map((s) => s.version)
    : args.map((a) => a.replace(/^v/, ""))
  if (!want.length) {
    console.error("사용법: pnpm release:notes v<버전>… | --all")
    process.exit(1)
  }
  const top = sections
    .map((s) => s.version)
    .sort(cmp)
    .at(-1)
  const gh = (a, opt = {}) =>
    execFileSync("gh", a, { cwd: root, encoding: "utf8", ...opt }).trim()
  const exists = (tag) => {
    try {
      gh(["release", "view", tag, "--repo", REPO, "--json", "tagName"], {
        stdio: "pipe",
      })
      return true
    } catch {
      return false
    }
  }
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "kui-notes-"))
  let bad = 0
  try {
    // 오래된 버전부터 — 목록 순서가 버전 순서와 같게
    for (const v of [...want].sort(cmp)) {
      const s = sections.find((x) => x.version === v)
      if (!s) {
        console.error(`CHANGELOG.md에 ${v} 절이 없다`)
        bad++
        continue
      }
      const tag = `v${v}`
      const file = path.join(tmp, `${tag}.md`)
      // 릴리스 페이지에서는 상대 링크가 …/releases/tag/ 아래로 풀려 깨진다 → master의 파일 주소로(태그 커밋엔 문서가 없음)
      const body = releaseBody(s.body)
      fs.writeFileSync(file, `${body}\n`)
      const latest = `--latest=${v === top}`
      try {
        if (exists(tag)) {
          gh(
            [
              "release",
              "edit",
              tag,
              "--repo",
              REPO,
              "--title",
              tag,
              "--notes-file",
              file,
              latest,
            ],
            { stdio: "pipe" }
          )
          console.log(`고침 — ${tag}${v === top ? " (Latest)" : ""}`)
        } else {
          gh(
            [
              "release",
              "create",
              tag,
              "--repo",
              REPO,
              "--verify-tag",
              "--title",
              tag,
              "--notes-file",
              file,
              latest,
            ],
            { stdio: "pipe" }
          )
          console.log(`만듦 — ${tag}${v === top ? " (Latest)" : ""}`)
        }
      } catch (e) {
        console.error(`${tag} 실패 — ${String(e.stderr ?? e.message).trim()}`)
        bad++
      }
    }
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true })
  }
  process.exit(bad ? 1 : 0)
}
