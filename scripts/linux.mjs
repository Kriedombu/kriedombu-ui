// 리눅스 브라우저 재현 템플릿 — 맥 Docker 안 Playwright 공식 리눅스 이미지에서 이 레포의 단계를 돈다(리눅스 기계에 가기 전 리눅스 차이를 먼저 잡는 길)
//   pnpm linux setup              처음 한 번 — 볼륨에 Node(공식 nodejs.org 바이너리 · engines 버전) · pnpm(packageManager 버전)을 받는다
//   pnpm linux sync               지금 작업 트리(추적 파일 + 커밋 안 한 고침 — `git stash create`)를 볼륨에 풀고 pnpm install --frozen-lockfile
//                                 (node_modules · 빌드 폴더는 둔다. 새로 만든 파일은 git add 뒤에 포함된다)
//   pnpm linux run [이름=값 …] <명령 …>   예: pnpm linux run ENGINES=webkit ONLY=time-field pnpm check:judgement
//   pnpm linux shell              볼륨을 건 채 bash(직접 볼 때)
// 지킴: 컨테이너는 호출마다 `docker run --rm`(떼어 두지 않음) · CPU 4 이하(LINUX_CPUS · 기본 4) · 메모리 LINUX_MEM(기본 5g) ·
//   맥 node_modules를 걸지 않는다(네이티브 바이너리가 다름) · 비밀(.env · 토큰)을 넣지 않는다 — 포함되는 것은 git 추적 파일뿐 ·
//   이미지는 Playwright 공식(mcr.microsoft.com/playwright — 레포의 playwright 버전과 같은 태그)
// 볼륨은 레포(worktree) 경로마다 따로(kui-linux-<경로 sha256 앞 12자>) — 다른 worktree의 템플릿과 섞이지 않게.
// LINUX_ARCH=amd64면 x86_64 이미지(맥 arm64에서는 에뮬레이션 — 느림 · 리눅스 기계과 같은 아키텍처)로 · 볼륨도 따로(-amd64).
// 패키지 앱(KUI_PACK_DIR)은 볼륨 안 /work/pack · 시간대는 맥의 TZ(기본 Asia/Seoul — 맥 gate와 같은 조건, LINUX_TZ로 바꿈)
import { execFileSync, spawnSync } from "node:child_process"
import { createHash } from "node:crypto"
import { readFileSync } from "node:fs"
import path from "node:path"

const REPO = path.resolve(import.meta.dirname, "..")
const pkg = JSON.parse(readFileSync(path.join(REPO, "package.json"), "utf8"))
const NODE = pkg.engines.node.match(/(\d+\.\d+\.\d+)/)[1]
const PNPM = pkg.packageManager.replace(/^pnpm@/, "")
const PW = pkg.devDependencies?.playwright ?? pkg.dependencies?.playwright
const IMAGE = `mcr.microsoft.com/playwright:v${PW}-noble`
const ARCH = process.env.LINUX_ARCH ?? ""
if (ARCH && !["amd64", "arm64"].includes(ARCH)) {
  console.error(
    `LINUX_ARCH ${ARCH} — amd64 · arm64 가운데 하나(비우면 맥과 같은 아키텍처)`
  )
  process.exit(2)
}
const VOLUME = `kui-linux-${createHash("sha256").update(REPO).digest("hex").slice(0, 12)}${ARCH ? `-${ARCH}` : ""}`
const CPUS = process.env.LINUX_CPUS ?? "4"
const MEM = process.env.LINUX_MEM ?? "5g"
const TZ = process.env.LINUX_TZ ?? process.env.TZ ?? "Asia/Seoul"
// 컨테이너 안 상한(초) — 바깥 호출이 먼저 끊겨도 컨테이너가 남지 않게 안에서 스스로 끝낸다(124 = 상한)
const LIMIT = Number(process.env.LINUX_TIMEOUT ?? 165)

if (Number(CPUS) > 4) {
  console.error(`LINUX_CPUS ${CPUS} — 4 이하로(같은 맥에서 다른 gate가 돈다)`)
  process.exit(2)
}

/** 컨테이너 안 PATH — 볼륨의 node · pnpm이 이미지의 node보다 앞 */
const ENV_PATH =
  "/work/node/bin:/work/pnpm/bin:/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin"

function docker(args, opts = {}) {
  const r = spawnSync("docker", args, { stdio: "inherit", ...opts })
  if (r.error) throw r.error
  return r.status ?? 1
}

/** 볼륨을 건 컨테이너 하나에서 bash 글을 돈다 — 끝나면 지워진다 */
function inContainer(
  script,
  { env = {}, input, tty = false, stdin = false } = {}
) {
  const envArgs = Object.entries({
    HOME: "/work/home",
    PATH: ENV_PATH,
    TZ,
    KUI_PACK_DIR: "/work/pack",
    CI: "",
    ...env,
  }).flatMap(([k, v]) => ["-e", `${k}=${v}`])
  return docker(
    [
      "run",
      "--rm",
      "--init",
      "--ipc=host",
      ...(ARCH ? ["--platform", `linux/${ARCH}`] : []),
      `--cpus=${CPUS}`,
      `--memory=${MEM}`,
      "-v",
      `${VOLUME}:/work`,
      "-w",
      "/work/repo",
      ...(input || stdin ? ["-i"] : []),
      ...(tty ? ["-it"] : []),
      ...envArgs,
      IMAGE,
      "timeout",
      "-k",
      "5",
      String(LIMIT),
      "bash",
      "-c",
      script,
    ],
    input ? { input, stdio: ["pipe", "inherit", "inherit"] } : {}
  )
}

const [cmd, ...rest] = process.argv.slice(2).filter((a) => a !== "--")

if (cmd === "setup") {
  // 공식 바이너리 — SHASUMS256.txt로 확인. 아키텍처는 컨테이너의 uname(맥 arm64 → linux-arm64 · x86_64 → linux-x64)
  const script = `set -euo pipefail
mkdir -p /work/home /work/repo /work/pack
arch=$(uname -m); case $arch in aarch64) a=arm64;; x86_64) a=x64;; *) echo "모르는 아키텍처 $arch"; exit 2;; esac
want=v${NODE}
if [ "$(/work/node/bin/node -v 2>/dev/null || true)" != "$want" ]; then
  tmp=$(mktemp -d); cd "$tmp"
  f=node-$want-linux-$a.tar.gz
  curl -fsSLO https://nodejs.org/dist/$want/$f
  curl -fsSLO https://nodejs.org/dist/$want/SHASUMS256.txt
  grep " $f\\$" SHASUMS256.txt | sha256sum -c -
  rm -rf /work/node && mkdir -p /work/node && tar -xzf $f -C /work/node --strip-components=1
fi
if [ "$(/work/pnpm/bin/pnpm -v 2>/dev/null || true)" != "${PNPM}" ]; then
  rm -rf /work/pnpm && /work/node/bin/npm install -g --prefix /work/pnpm pnpm@${PNPM} --no-fund --no-audit
fi
echo "node $(node -v) · ICU $(node -p process.versions.icu) · CLDR $(node -p process.versions.cldr) · pnpm $(pnpm -v) · $(uname -m)"`
  process.exit(inContainer(script))
}

if (cmd === "sync") {
  // 커밋 안 한 고침까지 — `git stash create`는 stash 목록에 넣지 않고 커밋 개체만 만든다(없으면 빈 글 → HEAD)
  const ref =
    execFileSync("git", ["stash", "create"], {
      cwd: REPO,
      encoding: "utf8",
    }).trim() || "HEAD"
  const tar = execFileSync("git", ["archive", "--format=tar", ref], {
    cwd: REPO,
    maxBuffer: 1 << 30,
  })
  const head = execFileSync("git", ["rev-parse", "--short", "HEAD"], {
    cwd: REPO,
    encoding: "utf8",
  }).trim()
  const script = `set -euo pipefail
cd /work/repo
find . -mindepth 1 -maxdepth 1 ! -name node_modules ! -name '.next' ! -name '.next-*' -exec rm -rf {} +
tar -xf -
echo "${head}${ref === "HEAD" ? "" : " + 커밋 안 한 고침"}" > .linux-src
pnpm install --frozen-lockfile --reporter=append-only 2>&1 | tail -3`
  process.exit(inContainer(script, { input: tar }))
}

if (cmd === "run") {
  const env = {}
  while (rest.length && /^[A-Z_][A-Z0-9_]*=/.test(rest[0])) {
    const [k, ...v] = rest.shift().split("=")
    env[k] = v.join("=")
  }
  if (!rest.length) {
    console.error("pnpm linux run [이름=값 …] <명령 …>")
    process.exit(2)
  }
  const quoted = rest.map((a) => `'${a.replaceAll("'", `'\\''`)}'`).join(" ")
  // 표준 입력은 그대로 전달한다 — 볼륨 밖 탐침 글을 `pnpm linux run node - < 탐침.cjs`로
  process.exit(
    inContainer(
      `echo "[linux $(uname -m) · 커밋 $(cat .linux-src 2>/dev/null)]" >&2; ${quoted}`,
      { env, stdin: !process.stdin.isTTY }
    )
  )
}

if (cmd === "shell") process.exit(inContainer("bash", { tty: true }))

console.error(
  "pnpm linux setup | sync | run [이름=값 …] <명령 …> | shell — 헤더 참고"
)
process.exit(2)
