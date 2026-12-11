// 맥 · 리눅스 · 네이티브 Windows에서 같게 도는 프로세스 · 경로 도우미(결정 176 — 2026-12-10 스팀덱 Windows에서 gate:fast 7단계가 환경 탓으로 빨강).
// bin(묶음에 실림 — 앱 쪽 Windows에서도 돈다)과 레포 scripts · tests가 이 파일 하나를 쓴다. 꼴 다섯:
//   ① 경로 표기 — path.relative · path.join은 Windows에서 「\」를 낸다. 열쇠 · 대조 · 정규식(「/」)에 쓰는 경로는 slash · relPath로 「/」 하나로
//   ② .cmd 묶음 — pnpm · npx · node_modules/.bin/*는 Windows에서 .cmd다. Node는 .cmd · .bat을 셸 없이 띄우지 않는다
//      (CVE-2024-27980 · https://nodejs.org/en/blog/vulnerability/april-2024-security-releases-2 · Node 문서 child_process 「Spawning .bat and .cmd files on Windows」).
//      cmdArgs가 Windows에서만 셸 한 줄로 묶는다(인자 배열 + shell은 DEP0190 — 한 줄로 넘긴다)
//   ③ 프로세스 묶음 끄기 — process.kill(-pid)(POSIX 프로세스 묶음)은 Windows에 없다 → taskkill /T(자식까지)
//   ④ 폴더 링크 — Windows symlink는 개발자 모드 · 관리자 권한이 있어야 만든다(EPERM) → junction(권한 없이 됨 · 절대 경로만)
//   ⑤ tar 풀기 — Git Bash의 GNU tar는 「C:」를 원격 호스트로 읽는다(「Cannot connect to C: resolve failed」) · System32 bsdtar는 --force-local이 없다
//      → 풀 자리를 cwd로, 묶음은 거기서 본 상대 경로로(extractTar)
// 다시 생기지 않게: eslint.config.mjs 「Windows에서도 도는 스크립트」 절 — path.relative · 글자 그대로의 pnpm · tar 띄우기 · kill(-pid) · symlinkSync ·
//   import(path.…())를 막는다
import { spawnSync } from "node:child_process"
import { symlinkSync } from "node:fs"
import path from "node:path"

export const WIN = process.platform === "win32"

/** 경로를 「/」 표기로 — 맥 · 리눅스는 받은 그대로 */
export const slash = (p) => (WIN ? String(p).replaceAll("\\", "/") : p)

/** path.relative를 「/」 표기로 */
export const relPath = (from, to) => slash(path.relative(from, to))

// cmd.exe 한 줄의 인자 — 빈칸 · 셸 기호가 있으면 따옴표로(따옴표는 겹침)
const quote = (a) => {
  const s = String(a)
  return s && !/[\s"&|<>^()%!,;=]/.test(s) ? s : `"${s.replaceAll('"', '""')}"`
}

/**
 * spawn · spawnSync · execFile · execFileSync에 펼쳐 넘길 [명령, 인자, 옵션] — Windows에서만 셸 한 줄로 묶는다.
 * 쓰는 꼴: spawnSync(...cmdArgs("pnpm", ["pack"], { encoding: "utf8" }))
 */
export const cmdArgs = (cmd, args = [], opts = {}) =>
  WIN
    ? [
        [cmd, ...args].map(quote).join(" "),
        [],
        { windowsHide: true, ...opts, shell: true },
      ]
    : [cmd, args, opts]

/** detached로 띄운 프로세스와 그 자식을 끈다 — 이미 끝났으면 조용히 */
export function killTree(pid, signal = "SIGTERM") {
  if (!pid) return
  if (WIN) {
    spawnSync("taskkill", ["/pid", String(pid), "/T", "/F"], {
      stdio: "ignore",
      windowsHide: true,
    })
    return
  }
  try {
    process.kill(-pid, signal)
  } catch (e) {
    if (e.code !== "ESRCH") throw e
  }
}

/** 폴더를 가리키는 링크 — Windows는 junction(권한 없이 · 절대 경로) */
export const linkDir = (target, at) =>
  symlinkSync(path.resolve(target), at, WIN ? "junction" : "dir")

/**
 * tar 묶음을 into에 푼다 — archive가 없으면 input(표준 입력)을. 결과는 spawnSync의 것(status로 판정)
 * gzip: .tgz · extra: 더 줄 선택지(예: ["--strip-components=1"])
 */
export const extractTar = (
  archive,
  into,
  { gzip = false, extra = [], input } = {}
) =>
  spawnSync(
    "tar",
    [
      gzip ? "-xz" : "-x",
      ...(archive ? ["-f", relPath(into, archive)] : []),
      ...extra,
    ],
    {
      cwd: into,
      input,
      encoding: "utf8",
      maxBuffer: 1 << 26,
      windowsHide: true,
    }
  )
