// 레포 검사 도구가 OS 임시 폴더에 고정 이름 자리를 두지 않는다 — macOS는 $TMPDIR에서 3일 넘게 열지 않은 파일을 지운다(dirhelper)
//   표지 파일만 지워진 반쪽 패키지 앱 폴더를 pkg:app이 남의 폴더로 보고 멈춘 일 · scripts/lib/cache-dir.mjs
// 허용: 실행마다 새로 만드는 mkdtemp · 임시 폴더인지 판정하는 cache-dir.mjs · 이유를 단 줄(`kui-allow tmpdir: <이유>`)
// 오래 남길 자리는 userCache(…)로. 환경: TMP_DIRS_ROOTS(쉼표 — 위반 주입용. 기본 scripts,tests,bin)
import assert from "node:assert/strict"
import { existsSync, readFileSync } from "node:fs"
import path from "node:path"
import { test } from "node:test"

import { walk } from "./lib/css-walk.mjs"

const ROOTS = (process.env.TMP_DIRS_ROOTS ?? "scripts,tests,bin")
  .split(",")
  .filter(Boolean)

test("OS 임시 폴더의 고정 이름 자리 없음(mkdtemp · 이유 단 줄만)", () => {
  const bad = []
  for (const file of ROOTS.filter(existsSync).flatMap((r) =>
    walk(r, /\.(mjs|js|ts)$/)
  )) {
    if (path.basename(file) === "cache-dir.mjs") continue
    if (file.endsWith("tmp-dirs.test.mjs")) continue
    const lines = readFileSync(file, "utf8").split("\n")
    lines.forEach((line, i) => {
      if (!/\btmpdir\(\)/.test(line)) return
      if (/^\s*\/\//.test(line)) return
      if (/mkdtemp/.test(line)) return
      if (
        /kui-allow tmpdir: \S/.test(
          lines.slice(Math.max(0, i - 2), i + 1).join("\n")
        )
      )
        return
      bad.push(`${file}:${i + 1} ${line.trim().slice(0, 100)}`)
    })
  }
  assert.deepEqual(
    bad,
    [],
    `OS 임시 폴더의 고정 이름 자리 — 오래 남길 것은 userCache(…) · 실행마다 새것은 mkdtemp:\n${bad.join("\n")}`
  )
})
