// 레포 밖에 오래 남겨야 하는 것(게이트 결과 · 스크린샷 비교 기준 캐시 · 승인을 기다리는 회차)의 자리 — 사용자 캐시 폴더.
// OS 임시 폴더(os.tmpdir())는 쓰지 않는다: macOS는 $TMPDIR에서 3일 넘게 열지 않은 파일을 지운다(dirhelper — 부팅 때와 매일).
// 재시동 뒤 승인 기준 그림이 사라져 check:visual이 「기준 이미지 없음」 5,402장으로 비교하지 못한 일(결정 200 그림 비교)
import os from "node:os"
import path from "node:path"

/** 사용자 캐시 폴더 아래 kriedombu-ui/<이름> — 맥 ~/Library/Caches · 그 밖 ~/.cache */
export function userCache(...parts) {
  const root =
    process.platform === "darwin"
      ? path.join(os.homedir(), "Library/Caches")
      : path.join(os.homedir(), ".cache")
  return path.join(root, "kriedombu-ui", ...parts)
}

/** 임시 폴더 아래인가 — 오래 남길 자리가 그리로 돌아가지 않게 막는 데 쓴다 */
export function underTmp(dir) {
  const t = path.resolve(os.tmpdir())
  const d = path.resolve(dir)
  return d === t || d.startsWith(t + path.sep)
}
