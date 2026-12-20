#!/usr/bin/env node
// 릴리스(D7) — 패키지 파일(`pnpm pack` 결과)만 담은 커밋을 `release` 줄기에 쌓고 `v<판>` 태그를 붙인다.
// 앱은 `pnpm add github:Kriedombu/kriedombu-ui#v<판>`으로 설치한다 — 태그 커밋에 빌드된 dist가 들어 있어
// 설치할 때 이 레포의 개발 도구(Next · Playwright …)를 받거나 빌드하지 않는다(비공개 git 레포를 패키지로 나누는 흔한 패턴 —
// cloudfour 「How to Distribute a Pattern Library as an npm Package from a Private Git Repo」 · npm 문서 「scripts」의 git 의존성).
// 패키지 package.json에는 scripts가 없다(scripts/lib/pkg-manifest.mjs) — 설치 때 도는 것이 없다.
//
// 순서: 버전 올리기는 Changesets(`pnpm changeset` → `pnpm changeset version`(버전 번호만 — CHANGELOG는 쓰지 않음 · 결정 196) →
//   CHANGELOG.md 맨 위에 「## [<판>](…/tree/v<판>) — 날짜」 섹션을 직접(소비한 changeset 글을 Breaking · Features · Fixes · Migration 형식으로) →
//   `pnpm contract:kui` → 커밋) · 그 뒤 `pnpm release`(만들기만) → 확인 → `pnpm release --push`(태그 뒤 GitHub 릴리스까지 — scripts/release-notes.mjs)
// 지키는 것: 작업 트리 깨끗 · master 또는 유지 줄기 · 그 태그가 아직 없음(이 컴퓨터 · 원격) · 태그 트리 = 패키지 파일 목록(바이트까지)
// 유지 줄기: `v<major>.<minor>.x`(예 v0.1.x) — 이전 버전 줄에 고침만 내는 흔한 패턴(semantic-release 「Workflow configuration」의
// maintenance branch `N.N.x` — 그 줄기는 범위 안 버전만 낸다 · Node.js `v20.x` 줄). package.json 버전의 major.minor가 줄기 이름과 같을 때만
import { execFileSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { cmdArgs, extractTar, relPath } from "../bin/platform.mjs"

const root = path.resolve(import.meta.dirname, "..")
const push = process.argv.includes("--push")
// stdio를 "inherit"로 넘기면 execFileSync는 null을 돌려준다 — 그때 .trim()이 던져, 다 된 릴리스 노트를 「실패」로 알렸다(v0.12.1 · 2026-12-21)
const sh = (cmd, args, o = {}) =>
  (
    execFileSync(
      ...cmdArgs(cmd, args, {
        cwd: root,
        encoding: "utf8",
        stdio: ["ignore", "pipe", "pipe"],
        ...o,
      })
    ) ?? ""
  ).trim()
const git = (args, o) => sh("git", args, o)
const die = (m) => {
  console.error(`릴리스 실패 — ${m}`)
  process.exit(1)
}

const pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"))
const tag = `v${pkg.version}`
// 계약(contract/openapi.yaml)의 버전이 package.json 버전을 따라왔는가 — `changeset version`은 계약을 다시 만들지 않는다
// (v0.1.1 · v0.2.0 두 번 계약이 이전 버전에 남은 채 태그가 나감). 태그 전에 막는다
try {
  sh("node", ["scripts/contract-kui.mjs", "--check"])
} catch (e) {
  die(
    `계약 검사 실패 — pnpm contract:kui 뒤 커밋\n${String(e.stderr ?? "").trim()}`
  )
}
// CHANGELOG 맨 위 버전 섹션이 이 버전인가 — Changesets가 CHANGELOG를 쓰지 않으므로(결정 196) 직접 쓴 섹션이 빠지면 막는다
const topLog = /^## \[(\d+\.\d+\.\d+[^\]]*)\]/m.exec(
  fs.readFileSync(path.join(root, "CHANGELOG.md"), "utf8")
)?.[1]
if (topLog !== pkg.version)
  die(
    `CHANGELOG.md 맨 위 버전 섹션이 ${topLog ?? "(없음)"} — package.json ${pkg.version}의 섹션을 먼저 쓴다`
  )
// 설치 줄의 버전 태그(#v<버전>)가 이 버전인가 — 판 커밋에서 문서 · 가이드 설치 줄을 함께 올리지 않으면 태그 안 안내가 이전 버전을 가리킨다
// (v0.9.2 태그가 README · getting-started · 가이드에 #v0.9.1을 담아 나감 — check:usage ⑯과 같은 대조를 릴리스 앞에서도)
{
  // git이 담는 파일만(로컬 보관 기록은 태그에 들어가지 않는다)
  const docs = git(["ls-files", "README.md", "docs", "app/(kui)/guide/data.ts"])
    .split("\n")
    .filter((f) => f === "README.md" || f.endsWith(".md") || f.endsWith(".ts"))
  const stale = docs.flatMap((f) =>
    [
      ...fs
        .readFileSync(path.join(root, f), "utf8")
        .matchAll(/kriedombu-ui@github:[\w.-]+\/kriedombu-ui#v([^\s`"']+)/g),
    ]
      .filter((m) => m[1] !== pkg.version)
      .map((m) => `${f} #v${m[1]}`)
  )
  if (stale.length)
    die(
      `설치 줄의 버전 태그가 ${pkg.version}과 다르다 — ${stale.join(" · ")} (판 커밋에서 함께 올린다)`
    )
}
if (git(["status", "--porcelain"])) die("작업 트리가 깨끗하지 않다(커밋 뒤에)")
const branch = git(["branch", "--show-current"])
const line = /^v(\d+)\.(\d+)\.x$/.exec(branch)
if (branch !== "master") {
  if (!line)
    die(
      `master 또는 유지 줄기(v<major>.<minor>.x)에서만 — 지금 ${branch || "(줄기 없음)"}`
    )
  const [major, minor] = pkg.version.split(".")
  if (`${major}.${minor}` !== `${line[1]}.${line[2]}`)
    die(
      `유지 줄기 ${branch}에서는 ${line[1]}.${line[2]}.* 버전만 — package.json은 ${pkg.version}`
    )
}
if (git(["tag", "--list", tag])) die(`${tag}가 이미 있다(이 컴퓨터)`)
if (git(["ls-remote", "--tags", "origin", `refs/tags/${tag}`]))
  die(`${tag}가 이미 있다(원격)`)
const head = git(["rev-parse", "--short", "HEAD"])

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "kui-release-"))
const wt = path.join(tmp, "wt")
try {
  // ① 패키지 파일 — prepack이 dist를 다시 만들고 .pnpmfile.mjs가 package.json을 줄인다
  sh("pnpm", ["pack", "--pack-destination", tmp], { stdio: "pipe" })
  const tgz = fs.readdirSync(tmp).find((f) => f.endsWith(".tgz"))
  if (!tgz) die("패키지 tgz가 없다")
  const untar = extractTar(path.join(tmp, tgz), tmp, { gzip: true })
  if (untar.status !== 0) die(`패키지 파일을 풀지 못했다 — ${untar.stderr}`)
  const pack = path.join(tmp, "package")
  const walk = (d) =>
    fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => {
      const p = path.join(d, e.name)
      return e.isDirectory() ? walk(p) : [relPath(pack, p)]
    })
  const files = walk(pack).sort()

  // ② release 줄기 — 있으면 그 끝에 잇고(원격 것을 먼저 받음), 없으면 루트 없는 줄기로 시작
  let base = ""
  try {
    git(["fetch", "origin", "release:release"])
  } catch {
    /* 원격에 아직 없음 */
  }
  try {
    base = git(["rev-parse", "--verify", "release"])
  } catch {
    /* 첫 버전 */
  }
  if (base) git(["worktree", "add", wt, "release"])
  else {
    git(["worktree", "add", "--detach", wt])
    git(["checkout", "--orphan", "release"], { cwd: wt })
  }
  git(["rm", "-rfq", "--ignore-unmatch", "."], { cwd: wt })
  for (const f of files) {
    fs.mkdirSync(path.dirname(path.join(wt, f)), { recursive: true })
    fs.copyFileSync(path.join(pack, f), path.join(wt, f))
  }
  git(["add", "-A"], { cwd: wt })
  git(
    [
      "commit",
      "-q",
      "-m",
      `release: ${pkg.name} ${tag}\n\n패키지 파일(pnpm pack)만 — ${branch} ${head}에서 만듦 · scripts/release-git.mjs\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`,
    ],
    { cwd: wt }
  )
  git(["tag", "-a", tag, "-m", `${pkg.name} ${tag} (${branch} ${head})`], {
    cwd: wt,
  })

  // ③ 확인 — 태그 트리의 파일 목록 · 내용이 패키지 파일과 같은가
  const inTag = git(["ls-tree", "-r", "--name-only", tag]).split("\n").sort()
  if (JSON.stringify(inTag) !== JSON.stringify(files))
    die(`태그 트리 ≠ 패키지 파일(${inTag.length} ↔ ${files.length})`)
  for (const f of files) {
    const a = execFileSync("git", ["show", `${tag}:${f}`], { cwd: root })
    if (!a.equals(fs.readFileSync(path.join(pack, f))))
      die(`태그의 ${f}가 패키지 파일과 다르다`)
  }
  console.log(
    `버전 만듦 — ${tag} · release ${git(["rev-parse", "--short", "release"])} · 파일 ${files.length}(패키지 파일과 바이트까지 같음) · ${branch} ${head}`
  )
  if (push) {
    git(["push", "origin", "release"])
    git(["push", "origin", tag])
    console.log(
      `올림 — origin release · ${tag}. 앱: pnpm add github:Kriedombu/${pkg.name}#${tag}`
    )
    // GitHub 릴리스 = CHANGELOG 버전 섹션(결정 196 후속) — 실패하면 태그는 올라간 채 알림
    try {
      sh("node", ["scripts/release-notes.mjs", tag], { stdio: "inherit" })
    } catch {
      die(
        `${tag}는 올렸으나 GitHub 릴리스를 만들지 못했다 — pnpm release:notes ${tag}`
      )
    }
  } else
    console.log(
      `올리려면: git push origin release ${tag} (또는 처음부터 pnpm release --push)`
    )
} finally {
  try {
    git(["worktree", "remove", "--force", wt])
  } catch {
    /* 못 만들었으면 없음 */
  }
  fs.rmSync(tmp, { recursive: true, force: true })
}
