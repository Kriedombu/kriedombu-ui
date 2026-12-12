// 시스템 검사 2 — 오버라이드(W1-첫일 3절 11 · CLAUDE.md 원칙 1 「시스템이 정하고 화면이 따른다 — 사용하는 앱은 컴포넌트 모양을 덮지 않는다」 ·
//   00-공통 1-4 「className으로 모양을 덮는 길을 열지 않는다」 · 컴포넌트-사용법 규칙 「className · style을 받지 않는다」 ·
//   W1-첫일 4절 :99 「데모 관례 0(데모 앱에만 있고 공개 API에 없는 동작 — 모양 오버라이드 · 안쪽 파일 부르기)」)
// 몸은 앱이 돌리는 `kriedombu-ui check`(bin/check.mjs → components/lint/overrides.ts — D10 ②) 하나다. 여기서는 데모 앱을 그 길로 검사한다
//   가-바 종류 · 허용(demo-* · 토큰 읽기 · 테마 컨텍스트 · 모양 없는 컴포넌트)은 components/lint/overrides.ts 머리.
//   정상 예외는 그 줄 위 `kui-allow overrides: 이유`(옛 ALLOW 표 — save-form.tsx 05 「105」를 옮김) — 장부에 센다
// 환경: OVERRIDE_ROOTS(쉼표 — 기본 app)
import { spawnSync } from "node:child_process"
import path from "node:path"

const ROOTS = (process.env.OVERRIDE_ROOTS ?? "app").split(",").filter(Boolean)
const r = spawnSync(
  process.execPath,
  [
    path.join(import.meta.dirname, "../bin/kriedombu-ui.mjs"),
    "check",
    ...ROOTS,
  ],
  { stdio: "inherit" }
)
process.exit(r.status ?? 1)
