// 컴포지션 비교 실험(액션플랜 D10 ⑥ 「효과 측정」)의 조건 표 · 위치 — prepare · run · measure · summarize가 같이 읽는다
// 조건 = D10 단계마다 master의 한 커밋. 그 커밋을 git archive로 꺼내 pnpm pack한 패키지 파일(tgz)을 같은 빈 앱에 설치하고,
// 그 버전의 README가 「앱에서 이렇게 켠다」고 적은 만큼만 켠다(enable). 과제 글(task.txt)은 조건 사이에 바이트까지 같다
// 위치: TRIAL_DIR(기본 ~/Library/Caches/kriedombu-ui/assembly-trial — 레포 밖 · 재부팅에 지워지지 않는 곳)
import os from "node:os"
import path from "node:path"

export const REPO = path.resolve(import.meta.dirname, "../..")
export const HERE = import.meta.dirname
export const TRIAL_DIR = path.resolve(
  process.env.TRIAL_DIR ??
    path.join(os.homedir(), "Library/Caches/kriedombu-ui/assembly-trial")
)
export const PATHS = {
  packs: path.join(TRIAL_DIR, "packs"), // <조건>.tgz · <조건>.json(버전 · sha256) · <조건>/package(풀어 둔 패키지 파일 — README 읽기)
  contracts: path.join(TRIAL_DIR, "contracts"), // <조건>.yaml — 그 커밋의 contract/openapi.yaml
  work: path.join(TRIAL_DIR, "work"), // git archive를 풀고 묶는 임시 위치(묶은 뒤 지움)
  apps: path.join(TRIAL_DIR, "apps"), // <조건>/ — 빈 앱 원본(설치 · 확인까지)
  runs: path.join(TRIAL_DIR, "runs"), // <회차>-<조건>/ — 한 회의 앱 · 기록 · 측정값
  plan: path.join(TRIAL_DIR, "plan.json"),
  summary: path.join(TRIAL_DIR, "summary"),
}

// 빈 앱의 바탕 — 웹 보일러플레이트(읽기만). kui 0.2 줄을 이미 쓰는 줄기(d9-kui-0.2.0)라 조건 패키지 파일(0.2.1)과 버전 줄이 같다
export const BASE = {
  repo: path.resolve(REPO, "../fullstack-boilerplate-user-web"),
  // worktree에서 돌 때는 REPO가 .claude/worktrees/… 아래다 — 외주/ 바로 아래를 찾는다
  repoFallback: path.join(
    os.homedir(),
    "Documents/외주/fullstack-boilerplate-user-web"
  ),
  ref: "ebf83d3",
  label: "fullstack-boilerplate-user-web d9-kui-0.2.0 @ ebf83d3",
}

/**
 * 조건 여섯 — commit은 master 첫 부모 줄의 커밋(합침이면 합침 커밋).
 * enable: 그 버전 README가 앱에 켜라고 적은 것
 *   font: "subset"(README 5 — dynamic-subset CSS) | "local"(README 5 — next/font/local · --kui-font-body)
 *   lint: README 12 kuiLint를 eslint.config.mjs 끝에 · hooks: README 15 .claude/settings.json · "kriedombu-ui" 필드
 *   agents: README 16 dist/manifest/AGENTS.md를 앱 AGENTS.md에
 */
export const CONDITIONS = [
  {
    id: "S0",
    commit: "f59241e",
    label: "D10 전(① 첫 커밋 aec2275의 부모)",
    next: "16.4.5",
    enable: { font: "subset", lint: false, hooks: false, agents: false },
  },
  {
    id: "S1",
    commit: "1aa2dc0",
    label: "D10 ① 끝 — 패키지 누락 기능 셋",
    next: "16.4.5",
    enable: { font: "subset", lint: false, hooks: false, agents: false },
  },
  {
    id: "S2",
    commit: "5dc7588",
    label: "D10 ② 합친 뒤 — 컴포지션 린트 · check · render · 훅",
    next: "16.5.0",
    enable: { font: "local", lint: true, hooks: true, agents: false },
  },
  {
    id: "S3",
    commit: "f2df099",
    label: "D10 ③ — 배치 컴포넌트 마감",
    next: "16.5.0",
    enable: { font: "local", lint: true, hooks: true, agents: false },
  },
  {
    id: "S4",
    commit: "def1a59",
    label: "D10 ④ 합침 — 슬롯 템플릿 · no-page-skeleton",
    next: "16.5.0",
    enable: { font: "local", lint: true, hooks: true, agents: false },
  },
  {
    id: "S5",
    // D10 ⑥ 고침 넷 + 다시 측정 고침 뒤 줄기 d10-6 머리(2026-12-04 — 처음 패키지 파일은 62b00f8 · 결정 후보 1-4를 고쳐 5ac6694로 다시 묶음 ·
    // 다시 측정에서 고침 2의 경계가 부른 popstate 순서 결함을 고쳐 0ba5a71로 또 묶음)
    commit: "0ba5a71",
    label:
      "D10 ⑤ 합침 + ⑥ 고침 넷 — 매니페스트 · 예제 페이지 · AGENTS.md 데모 · 코드 예 앱 린트 · 셸 Suspense · 날짜 길 · 겹침 짝 · popstate 순서",
    next: "16.5.0",
    enable: { font: "local", lint: true, hooks: true, agents: true },
  },
]
export const byId = (id) => {
  const c = CONDITIONS.find((x) => x.id === id)
  if (!c)
    throw new Error(
      `모르는 조건 「${id}」 — ${CONDITIONS.map((x) => x.id).join(" · ")}`
    )
  return c
}

// 측정 도구는 조건마다 바꾸지 않는다 — 계약 · S5 린트 · 렌더 검사는 모두 마지막 조건(S5)의 것
export const INSTRUMENT = "S5"

// 반복 수 — 첫 실행 3회 × 6조건(2026-12-04) 분산을 보고 5회로 늘림(결정 135 — 조건 둘이 한 회 뒤바뀌어도 순위 검정 양쪽 p < 0.05인 가장 작은 수).
// 시드가 같아 앞 반복의 순서는 그대로이고 뒤에 반복이 붙는다(run.mjs loadPlan이 앞 회차가 같은지 본다)
export const ROUND = { reps: 5, seed: 20261204 }

// 한 회의 상한 — 시간 · 돈(claude -p --max-budget-usd). 최대 턴은 아래 CLAUDE_ARGS
export const LIMITS = { minutes: 45, budgetUsd: 30, maxTurns: 200 }

// 과제 화면 — 측정하는 주소(렌더 검사). 과제 글이 이 주소를 적는다
export const TASK_ROUTES = ["/orders/overview", "/orders/overview?empty=1"]

export const CLAUDE_BIN =
  process.env.CLAUDE_BIN ?? path.join(os.homedir(), ".local/bin/claude")
export const MODEL = "claude-opus-5-5"

// 빈 앱 폴더 안에서만 쓰게 — 편집은 acceptEdits(작업 폴더 안), 명령은 아래 패턴만 허용, 그 밖에 묻는 것은 모두 거절(--permission-prompts none)
export const ALLOWED_TOOLS = [
  "Read",
  "Edit",
  "Write",
  "Glob",
  "Grep",
  "TodoWrite",
  "Bash(pnpm *)",
  "Bash(npx kriedombu-ui *)",
  "Bash(node *)",
  "Bash(ls *)",
  "Bash(cat *)",
  "Bash(head *)",
  "Bash(tail *)",
  "Bash(grep *)",
  "Bash(find *)",
  "Bash(wc *)",
  "Bash(mkdir *)",
  "Bash(git status*)",
  "Bash(git diff*)",
  "Bash(git log*)",
  "Bash(git add *)",
  "Bash(git commit *)",
]
export const DISALLOWED_TOOLS = ["Bash(git push*)", "Bash(rm -rf /*)"]

/** claude -p 인자(과제 글 앞까지) */
export function claudeArgs(task) {
  return [
    "-p",
    task,
    "--model",
    MODEL,
    "--output-format",
    "stream-json",
    "--verbose",
    "--include-hook-events",
    "--permission-mode",
    "acceptEdits",
    "--permission-prompts",
    "none",
    "--max-turns",
    String(LIMITS.maxTurns),
    "--max-budget-usd",
    String(LIMITS.budgetUsd),
    "--allowedTools",
    ...ALLOWED_TOOLS,
    "--disallowedTools",
    ...DISALLOWED_TOOLS,
  ]
}
