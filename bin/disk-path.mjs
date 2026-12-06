// 바깥에서 받은 경로를 디스크 표기로(결정 158) — 훅 입력(CLAUDE_PROJECT_DIR · cwd · tool_input.file_path) · 명령 인자 · 앱 폴더.
// 원인 꼴: 맥(APFS)은 한글 이름을 만든 도구의 표기(NFD — 자모 분해)대로 두고, 다른 표기(NFC)로 불러도 같은 파일을 연다. Claude Code는 NFC를 넘긴다.
//   그 경로를 그대로 루트로 쓰면 Node · Next의 모듈 해석이 NFC 경로와 디스크 경로를 다른 파일로 보아 같은 React가 두 벌 실리고
//   (사용자 웹 「외주」 폴더 — hook stop의 next build 「reading 'useContext'」 · 2026-12-07), 두 표기를 견주면 path.relative가 「..」로 빠진다(hook lint가 조용히 건너뜀).
// 근거: Node 문서 「How to Work with Different Filesystems」 — 파일 시스템이 이름 표기를 바꿔 돌려줄 수 있다(버그 아님) · 저장된 표기를 그대로 쓴다.
//   디스크 표기를 돌려주는 것은 fs.realpathSync.native(맥 realpath(3))와 process.cwd()다. JS 판 fs.realpathSync는 받은 표기를 그대로 둔다(2026-12-07 맥에서 잼)
// 다시 생기지 않게: scripts/lint-kit.test.mjs ⑤ — bin이 바깥 경로를 diskPath 없이 쓰거나 JS 판 realpathSync를 부르면 빨강
import { realpathSync } from "node:fs"

/** 있으면 디스크 표기(심볼 링크도 풂) · 없으면 받은 그대로 */
export function diskPath(p) {
  try {
    return realpathSync.native(p)
  } catch {
    return p
  }
}
