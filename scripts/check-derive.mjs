// 파생 테스트(backlog 60) — 샘플 화면을 제거한 빈 데모 앱(패키지 + 컴포넌트 목록 + 검토 바)이 컴파일 · 린트를 통과하는가
// 보일러플레이트의 파생 테스트는 「체크리스트 6대로 템플릿 전용을 지운 빈 사용하는 앱」을 쟀다(템플릿 모드에서만 — 이 레포는 사용하는 앱이라 늘 건너뛰었다).
// 이 레포에서 같은 목적: 샘플 화면(템플릿 몫 — 웹 · 어드민 사용하는 앱이 각자 제 화면으로 바꿀 것)을 지워도 남는 것(components/ · 컴포넌트 목록 app/(kui) ·
// 검토 바 app/_review · 앱 루트)이 샘플 화면 · 데모 데이터를 import하지 않는가. 지우는 목록은 SAMPLE_SCREENS(아래) — 레지스트리 registry.ts는 목차가
// import하므로 남기고 SCREENS를 빈 배열로 바꾼다(빈 사용하는 앱의 레지스트리)
// 작업 트리(추적 + 무시되지 않은 새 파일)를 임시 폴더에 옮겨 지운 뒤 next typegen → tsc --noEmit(부수 효과 import까지) → eslint --max-warnings 0.
// 지우기 전에 개발 서버를 한 번 띄운 사용하는 앱을 흉내 낸다 — 지우기 전 버전의 타입(typegen 결과)을 `.next/dev/types`에 남긴 채 지운다(backlog 76)
// node_modules는 이 레포 것을 링크로 쓴다. 임시 폴더는 끝에 지운다
// 사용: pnpm check:derive (gate에 들어 있다)
import { execFileSync, spawnSync } from "node:child_process"
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  renameSync,
  rmSync,
  writeFileSync,
} from "node:fs"
import os from "node:os"
import path from "node:path"

import { WIN, cmdArgs, linkDir } from "../bin/platform.mjs"

// 샘플 화면 · 데모 데이터(템플릿 몫) — 있는 것만 지운다(결정 97로 HTTP 목 API · lib/api가 걷히면 그 줄은 저절로 빠진다)
const SAMPLE_SCREENS = [
  "app/(sample)/screens",
  "app/(sample)/_sample",
  "app/api",
  "lib/api",
  "lib/mock",
  "lib/screens",
  "tests/screens",
]
const REGISTRY = "app/(sample)/_sample/registry.ts"

const root = process.cwd()
const dir = mkdtempSync(path.join(os.tmpdir(), "derive-"))
const failures = []
try {
  const files = execFileSync(
    "git",
    ["ls-files", "-z", "--cached", "--others", "--exclude-standard"],
    { encoding: "utf8" }
  )
    .split("\0")
    .filter((f) => f && existsSync(f))
  for (const f of files) cpSync(f, path.join(dir, f))
  linkDir(path.join(root, "node_modules"), path.join(dir, "node_modules"))

  const bin = (name) =>
    path.join(root, "node_modules", ".bin", WIN ? `${name}.cmd` : name)
  // 지우기 전 버전의 개발 서버 타입(backlog 76) — typegen이 만든 .next/types를 .next/dev/types로 옮겨 둔다
  const before = spawnSync(
    ...cmdArgs(bin("next"), ["typegen"], { cwd: dir, encoding: "utf8" })
  )
  if (before.status !== 0)
    throw new Error(`지우기 전 next typegen exit ${before.status}`)
  // 한 단계 깊어지므로 상대 경로를 개발 서버가 쓰는 형식("../../../app/…")로 고친다
  const devTypes = path.join(dir, ".next", "dev", "types")
  mkdirSync(path.dirname(devTypes), { recursive: true })
  renameSync(path.join(dir, ".next", "types"), devTypes)
  for (const f of readdirSync(devTypes).filter((n) => /\.tsx?$/.test(n))) {
    const file = path.join(devTypes, f)
    writeFileSync(
      file,
      readFileSync(file, "utf8").replaceAll('"../../', '"../../../')
    )
  }

  const registry = readFileSync(path.join(dir, REGISTRY), "utf8")
  const removed = SAMPLE_SCREENS.filter((f) => existsSync(path.join(dir, f)))
  for (const f of removed)
    rmSync(path.join(dir, f), { recursive: true, force: true })
  // 빈 사용하는 앱의 레지스트리 — 형태(타입)는 그대로, 항목만 0
  const empty = registry.replace(
    /export const SCREENS: ScreenEntry\[\] = \[[\s\S]*\]\s*$/,
    "export const SCREENS: ScreenEntry[] = []\n"
  )
  if (empty === registry)
    throw new Error(`${REGISTRY}의 SCREENS를 비우지 못했다 — 형식이 바뀌었는가`)
  mkdirSync(path.dirname(path.join(dir, REGISTRY)), { recursive: true })
  writeFileSync(path.join(dir, REGISTRY), empty)
  if (removed.length < 4)
    throw new Error(`지운 곳이 ${removed.length} — 샘플 화면 위치가 바뀌었는가`)

  const steps = [
    ["next typegen", bin("next"), ["typegen"]],
    // 부수 효과 import(`import "…"`)도 풀리는지 본다 — tsc는 기본으로 보지 않는다(지운 모듈을 그렇게 import하면 놓친다)
    [
      "tsc --noEmit --noUncheckedSideEffectImports",
      bin("tsc"),
      ["--noEmit", "--noUncheckedSideEffectImports"],
    ],
    ["eslint --max-warnings 0", bin("eslint"), ["--max-warnings", "0"]],
  ]
  for (const [name, cmd, args] of steps) {
    const r = spawnSync(...cmdArgs(cmd, args, { cwd: dir, encoding: "utf8" }))
    if (r.status !== 0) {
      const out = `${r.stdout ?? ""}${r.stderr ?? ""}`
        .split("\n")
        .filter((l) => l.trim())
        .slice(0, 15)
        .join("\n  ")
      failures.push(`${name} exit ${r.status}\n  ${out}`)
      break
    }
  }
  if (!failures.length)
    console.log(
      `파생 테스트 통과 — 샘플 화면 · 데모 데이터 ${removed.length}곳(${removed.join(" · ")})을 지우고 레지스트리를 비운 빈 데모 앱(지우기 전 개발 서버 타입이 남은 채)에서 typegen · tsc · eslint(경고 0) 초록`
    )
} catch (e) {
  failures.push(`실행 오류: ${e.message.split("\n")[0]}`)
} finally {
  rmSync(dir, { recursive: true, force: true })
}

if (failures.length) {
  console.error(
    `파생 테스트 실패 — 샘플 화면을 지운 빈 데모 앱이 깨진다(패키지 · 컴포넌트 목록 · 검토 바가 샘플 화면 · 데모 데이터를 import한다 — 목록은 SAMPLE_SCREENS)\n- ${failures.join("\n- ")}`
  )
  process.exit(1)
}
