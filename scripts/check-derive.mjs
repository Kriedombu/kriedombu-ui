// 파생 시험(backlog 60) — 파생 체크리스트 6대로 템플릿 전용을 지운 빈 잎이 컴파일 · 린트를 통과하는가
// 작업 트리(추적 + 무시되지 않은 새 파일)를 임시 폴더에 옮겨 scripts/lib/template-only.mjs의 두 목록을 지운 뒤
// next typegen → tsc --noEmit(부수 효과 import까지) → eslint --max-warnings 0 을 돈다. 남은 코드가 지운 견본을 부르면 여기서 깨진다.
// 지우기 전에 개발 서버를 한 번 띄운 잎을 흉내 낸다 — 지우기 전 판의 타입(typegen 결과 — validator.ts가 모든 페이지 · 라우트를 가리킨다)을
// `.next/dev/types`에 남긴 채 지운다. 개발 서버 타입이 타입 검사에 걸리면 지운 페이지를 찾지 못해 TS2307로 깨진다(backlog 76 — 잎 158766 실측)
// node_modules는 이 레포 것을 링크로 쓴다(pnpm은 거치지 않는다 — 링크한 node_modules를 다시 깔려 든다). 임시 폴더는 끝에 지운다
// 템플릿 모드(package.json name이 템플릿 이름)에서만 — 잎은 이미 지웠으므로 건너뛴다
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
  symlinkSync,
  writeFileSync,
} from "node:fs"
import os from "node:os"
import path from "node:path"

import { SAMPLE_CONTRACT, TEMPLATE_ONLY } from "./lib/template-only.mjs"

const pkg = JSON.parse(readFileSync("package.json", "utf8"))
if (pkg.name !== "fullstack-boilerplate-user-web") {
  console.log("파생 시험 건너뜀 — 잎 모드(템플릿 전용은 이미 지웠다)")
  process.exit(0)
}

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
  symlinkSync(path.join(root, "node_modules"), path.join(dir, "node_modules"))

  const bin = (name) => path.join(root, "node_modules", ".bin", name)
  // 지우기 전 판의 개발 서버 타입(backlog 76) — typegen이 만든 .next/types를 .next/dev/types로 옮겨 둔다
  const before = spawnSync(bin("next"), ["typegen"], {
    cwd: dir,
    encoding: "utf8",
  })
  if (before.status !== 0)
    throw new Error(`지우기 전 next typegen exit ${before.status}`)
  // 한 층 깊어지므로 상대 경로를 개발 서버가 쓰는 꼴("../../../app/…")로 고친다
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

  const removed = [...TEMPLATE_ONLY, ...SAMPLE_CONTRACT].filter((f) =>
    existsSync(path.join(dir, f))
  )
  for (const f of removed)
    rmSync(path.join(dir, f), { recursive: true, force: true })

  const steps = [
    ["next typegen", bin("next"), ["typegen"]],
    // 부수 효과 import(`import "…"`)도 풀리는지 본다 — tsc는 기본으로 보지 않는다(지운 모듈을 그렇게 부르면 놓친다)
    [
      "tsc --noEmit --noUncheckedSideEffectImports",
      bin("tsc"),
      ["--noEmit", "--noUncheckedSideEffectImports"],
    ],
    ["eslint --max-warnings 0", bin("eslint"), ["--max-warnings", "0"]],
  ]
  for (const [name, cmd, args] of steps) {
    const r = spawnSync(cmd, args, { cwd: dir, encoding: "utf8" })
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
      `파생 시험 통과 — 템플릿 전용 ${removed.length}곳을 지운 빈 잎(지우기 전 개발 서버 타입이 남은 채)에서 typegen · tsc · eslint(경고 0) 초록`
    )
} catch (e) {
  failures.push(`실행 오류: ${e.message.split("\n")[0]}`)
} finally {
  rmSync(dir, { recursive: true, force: true })
}

if (failures.length) {
  console.error(
    `파생 시험 실패 — 체크리스트 6대로 지운 빈 잎이 깨진다(남은 코드가 지운 견본을 부른다 — 목록은 scripts/lib/template-only.mjs)\n- ${failures.join("\n- ")}`
  )
  process.exit(1)
}
