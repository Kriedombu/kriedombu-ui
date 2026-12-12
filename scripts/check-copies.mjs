// 피어 설치 검사(명세 00-공통 7 · UC-다-03) — 앱 폴더의 node_modules에 저장소 · 컨텍스트를 나눠 가지면 깨지는 패키지가 하나씩만 있는가
// 사용법: node scripts/check-copies.mjs [앱 폴더]. 본체는 패키지에 포함되는 bin(`kriedombu-ui copies` — 앱이 스스로 돌린다 · D6)이고
// 레포 · 테스트 · pkg-app이 호출하던 이 길은 그 bin을 그대로 돈다(검사가 두 벌로 갈리지 않게)
import { spawnSync } from "node:child_process"
import { fileURLToPath } from "node:url"

const bin = fileURLToPath(new URL("../bin/kriedombu-ui.mjs", import.meta.url))
const r = spawnSync(
  process.execPath,
  [bin, "copies", ...process.argv.slice(2)],
  { stdio: "inherit" }
)
process.exit(r.status ?? 1)
