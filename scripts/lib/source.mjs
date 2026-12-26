// 사본 ↔ 패키지 스위치(첫 일 3절 7 · 1절 6 「기본값은 사본」) — 환경 변수 하나 KUI_SOURCE
//   copy(기본) = 레포의 데모 앱이 components/를 바로 import한다(tsconfig paths)
//   pack       = `pnpm pkg:app`이 pnpm pack으로 만든 tgz를 설치한 데모 앱(패키지 앱)에서 띄운다 — 기준 주소의 「묶음」(첫 일 1절 10)
// 패키지 앱의 위치는 KUI_PACK_DIR(기본 사용자 캐시 폴더/kriedombu-ui/pack-<레포 경로의 sha256 앞 12자> — OS 임시 폴더는 macOS가 3일 넘게 열지 않은 파일을 지워
//   표지 파일만 사라진 반쪽 폴더를 pkg:app이 남의 폴더로 보고 멈춘 일 · scripts/lib/cache-dir.mjs). 레포 밖이어야 한다 — 레포 안이면 위로 올라가며
// 레포의 node_modules를 찾아 tgz에 빠진 의존성을 가리고, 레포의 tsc · eslint · prettier가 패키지 앱의 사본 파일까지 훑는다
// 기본 위치를 레포(worktree) 경로마다 달리 한다 — 한 위치를 함께 쓰면 다른 worktree의 pkg:app이 이 worktree의 패키지 앱을 지우고 새로 만들어
// check:judgement(KUI_SOURCE=pack)가 남의 패키지를 검사한다(2026-11-30 D2). pkg:app · 서버(check:judgement · KUI_SOURCE=pack)는 모두 이 PACK_DIR 하나를 읽는다
import { createHash } from "node:crypto"
import path from "node:path"

import { underTmp, userCache } from "./cache-dir.mjs"

const raw = process.env.KUI_SOURCE ?? "copy"
if (raw !== "copy" && raw !== "pack") {
  console.error(`KUI_SOURCE는 copy(기본) 또는 pack — 받은 값 「${raw}」`)
  process.exit(2)
}
export const SOURCE = raw
export const REPO = path.resolve(import.meta.dirname, "../..")
export const PACK_DIR = path.resolve(
  process.env.KUI_PACK_DIR ??
    userCache(
      `pack-${createHash("sha256").update(REPO).digest("hex").slice(0, 12)}`
    )
)
// 기본 자리가 OS 임시 폴더로 돌아가면 매일 청소에 반쪽이 된다 — 환경 변수로 일부러 준 것만 허용
if (!process.env.KUI_PACK_DIR && underTmp(PACK_DIR)) {
  console.error(
    `패키지 앱의 기본 자리는 OS 임시 폴더가 아니다(3일 지난 파일을 지움) — ${PACK_DIR}`
  )
  process.exit(2)
}
if (PACK_DIR === REPO || PACK_DIR.startsWith(REPO + path.sep)) {
  console.error(`패키지 앱은 레포 밖에 둔다 — KUI_PACK_DIR ${PACK_DIR}`)
  process.exit(2)
}
/** 서버를 띄울 폴더 — 사본이면 레포(지금 폴더), 패키지면 패키지 앱 */
export const appDir = () => (SOURCE === "pack" ? PACK_DIR : process.cwd())
