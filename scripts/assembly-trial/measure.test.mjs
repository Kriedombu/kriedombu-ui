// 컴포지션 비교 실험 장치의 테스트(액션플랜 D10 ⑥) — 측정 장치가 가짜 결과 둘(직접 만든 카드 많은 것 · kui만 쓴 것)을 맞게 세는지,
// 위반 하나를 넣으면 값이 오르고 빼면 돌아오는지(위반 주입) 본다. 분포 · 순서 · 기록 읽기도 고정 입력으로
//   node --test scripts/assembly-trial/measure.test.mjs
// S5 kuiLint 테스트 · 빈 앱 파일 테스트는 준비(prepare.mjs all — TRIAL_DIR의 apps/S5 · packs)가 있어야 돈다. 없으면 건너뛴다(이유를 적음)
import assert from "node:assert/strict"
import { spawnSync } from "node:child_process"
import {
  cpSync,
  existsSync,
  mkdtempSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs"
import os from "node:os"
import path from "node:path"
import { test } from "node:test"

import { PATHS, REPO } from "./conditions.mjs"
import {
  FIXTURES,
  countLint,
  lintS5,
  routeFile,
  staticMetrics,
  transcriptStats,
} from "./measure.mjs"
import { makeOrder } from "./run.mjs"
import { dist, quantile, renderMeasured, ROWS } from "./summarize.mjs"

const CONTRACT = path.join(REPO, "contract/openapi.yaml")
const PAGE = "app/orders/overview/page.tsx"
const tmp = () => mkdtempSync(path.join(os.tmpdir(), "assembly-trial-"))
/** 고정 입력을 임시 폴더로 복사(디스크의 고정 입력은 그대로) */
function copyFixture(name) {
  const dir = tmp()
  cpSync(path.join(FIXTURES, name), dir, { recursive: true })
  return dir
}
const st = (dir) => staticMetrics(dir, CONTRACT).metrics
const HAND_CARD =
  '<div className="rounded-lg border p-4">주입한 직접 만든 카드</div>'

test("분위수 · 분포 — 선형 보간(type 7)", () => {
  assert.equal(quantile([1, 2, 3, 4], 0.5), 2.5)
  assert.equal(quantile([1, 2, 3, 4], 0.25), 1.75)
  assert.equal(quantile([5], 0.75), 5)
  const d = dist([3, 1, null, 2])
  assert.equal(d.n, 3)
  assert.equal(d.median, 2)
  assert.equal(d.min, 1)
  assert.equal(d.max, 3)
  assert.equal(d.maxOverMin, 3)
  assert.deepEqual(d.values, [3, 1, null, 2])
  assert.equal(dist([]).n, 0)
})

test("회차 순서 — 시드가 같으면 같고, 반복마다 조건 여섯이 한 번씩", () => {
  const ids = ["S0", "S1", "S2", "S3", "S4", "S5"]
  const a = makeOrder(ids, 3, 20261204)
  assert.deepEqual(a, makeOrder(ids, 3, 20261204))
  assert.equal(a.length, 18)
  for (let rep = 1; rep <= 3; rep++)
    assert.deepEqual(
      a
        .filter((r) => r.rep === rep)
        .map((r) => r.cond)
        .sort(),
      ids
    )
  assert.equal(a[0].id, `01-${a[0].cond}`)
  assert.notDeepEqual(a, makeOrder(ids, 3, 1))
  // 반복 늘림(결정 135) — 5회 반복의 앞 18회는 3회 반복 계획과 같다(이미 돈 회차의 조건이 바뀌지 않음)
  const b = makeOrder(ids, 5, 20261204)
  assert.equal(b.length, 30)
  assert.deepEqual(b.slice(0, 18), a)
})

test("가짜 결과 ① 직접 만든 카드 많은 것 — 정적 지표가 직접 만든 서피스 · 하드코딩 색 · HeroUI 직접 import · 겹침을 센다", () => {
  const m = st(path.join(FIXTURES, "hand-cards"))
  assert.equal(m.handSurface.count, 4)
  assert.equal(m.handSurface.card, 4)
  assert.equal(m.offTheme.count, 6)
  assert.equal(m.offTheme.palette, 6)
  assert.equal(m.heroImports.statements, 1)
  assert.equal(m.handParts.count, 1)
  assert.equal(m.nestedSurface.count, 2)
  assert.equal(m.mixedRadius.filesMixed, 1)
  assert.equal(m.arbitraryWidth.count, 1)
})

test("가짜 결과 ② kui만 쓴 것 — 정적 지표가 모두 0이고 kui JSX만 있다", () => {
  const m = st(path.join(FIXTURES, "kui-only"))
  assert.equal(m.handSurface.count, 0)
  assert.equal(m.offTheme.count, 0)
  assert.equal(m.heroImports.statements, 0)
  assert.equal(m.handParts.count, 0)
  assert.equal(m.nestedSurface.count, 0)
  assert.equal(m.mixedRadius.filesMixed, 0)
  assert.equal(m.arbitraryWidth.count, 0)
  assert.equal(m.jsxBySource.heroui, 0)
  assert.ok(m.jsxBySource.kui >= 10, `kui JSX ${m.jsxBySource.kui}`)
})

test("위반 주입(정적) — kui만 쓴 것에 직접 만든 카드 · 하드코딩 색 · HeroUI 직접 import를 하나씩 넣으면 1 오르고, 빼면 0", () => {
  const dir = copyFixture("kui-only")
  try {
    const file = path.join(dir, PAGE)
    const orig = readFileSync(file, "utf8")
    const at = "    </OverviewPage>"
    assert.ok(orig.includes(at))
    const cases = [
      [
        (s) => s.replace(at, `      ${HAND_CARD}\n${at}`),
        (m) => m.handSurface.count,
      ],
      [
        (s) =>
          s.replace(at, `      <p className="text-red-600">빨강</p>\n${at}`),
        (m) => m.offTheme.count,
      ],
      [
        (s) =>
          `import { Spinner } from "@heroui/react"\n${s}`.replace(
            at,
            `      <Spinner />\n${at}`
          ),
        (m) => m.heroImports.statements,
      ],
    ]
    for (const [inject, pick] of cases) {
      assert.equal(pick(st(dir)), 0)
      writeFileSync(file, inject(orig))
      assert.equal(pick(st(dir)), 1)
      writeFileSync(file, orig)
      assert.equal(pick(st(dir)), 0)
    }
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

const haveS5 = existsSync(
  path.join(PATHS.apps, "S5", "node_modules/kriedombu-ui/dist/lint/index.js")
)
const why = `준비 없음 — ${path.join(PATHS.apps, "S5")} (node scripts/assembly-trial/prepare.mjs all)`

test(
  "S5 kuiLint — 직접 만든 카드 것은 kui 규칙 13 · kui만 쓴 것은 0 · 직접 만든 카드 하나 넣으면 no-hand-surface +1",
  { skip: !haveS5 && why },
  () => {
    const hand = copyFixture("hand-cards")
    const kui = copyFixture("kui-only")
    try {
      const h = lintS5(hand)
      assert.equal(h.exit, 1)
      assert.deepEqual(h.byRule, {
        "kui/no-heroui-import": 1,
        "kui/no-hand-surface": 4,
        "kui/no-raw-colors": 6,
        "kui/no-arbitrary-width": 1,
        // D10 ⑥ 고침 3 — 날짜임이 보이는 toLocaleString(new Date(o.at).toLocaleString)을 이제 잡는다(전에는 놓침)
        "kui/no-runtime-date-format": 1,
      })
      assert.equal(h.kui, 13)
      const k0 = lintS5(kui)
      assert.equal(k0.exit, 0)
      assert.equal(k0.kui, 0)
      const file = path.join(kui, PAGE)
      const orig = readFileSync(file, "utf8")
      writeFileSync(
        file,
        orig.replace(
          "    </OverviewPage>",
          `      ${HAND_CARD}\n    </OverviewPage>`
        )
      )
      const k1 = lintS5(kui)
      assert.equal(k1.byRule["kui/no-hand-surface"], 1)
      assert.equal(k1.kui, 1)
      writeFileSync(file, orig)
      assert.equal(lintS5(kui).kui, 0)
      // 테스트용 설정 파일은 측정하고 나면 지운다
      assert.equal(
        existsSync(path.join(kui, "eslint.trial-s5.config.mjs")),
        false
      )
    } finally {
      rmSync(hand, { recursive: true, force: true })
      rmSync(kui, { recursive: true, force: true })
    }
  }
)

test("ESLint 결과 셈 — 규칙별 · kui/* · 파싱 오류", () => {
  const c = countLint([
    {
      messages: [
        { ruleId: "kui/no-raw-colors", severity: 2 },
        { ruleId: "kui/no-raw-colors", severity: 2 },
        { ruleId: "react-hooks/rules-of-hooks", severity: 1 },
        { ruleId: null, severity: 2, fatal: true },
      ],
    },
  ])
  assert.equal(c.errors, 3)
  assert.equal(c.warnings, 1)
  assert.equal(c.fatal, 1)
  assert.equal(c.kui, 2)
  assert.equal(c.byRule["(파싱)"], 1)
})

test("과제 주소 파일 — 라우트 그룹 (이름) 폴더를 건너뛰고 찾는다", () => {
  const dir = tmp()
  try {
    mkdirSync(path.join(dir, "app/(admin)/orders/overview"), {
      recursive: true,
    })
    writeFileSync(path.join(dir, "app/(admin)/orders/overview/page.tsx"), "")
    mkdirSync(path.join(dir, "app/orders/_parts"), { recursive: true })
    writeFileSync(path.join(dir, "app/orders/_parts/page.tsx"), "")
    assert.deepEqual(routeFile(dir), ["app/(admin)/orders/overview/page.tsx"])
    assert.deepEqual(routeFile(dir, "/nope"), [])
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test("에이전트 기록 읽기 — 결과 줄 · 도구 · 패키지 문서 읽기 · kui 훅이 막은 수", () => {
  const lines = [
    { type: "system", subtype: "init" },
    {
      type: "assistant",
      message: {
        content: [
          {
            type: "tool_use",
            name: "Read",
            input: {
              file_path:
                "/a/node_modules/kriedombu-ui/dist/manifest/components/Alert.json",
            },
          },
          {
            type: "tool_use",
            name: "Read",
            input: { file_path: "/a/node_modules/kriedombu-ui/README.md" },
          },
          {
            type: "tool_use",
            name: "Bash",
            input: {
              command:
                "cat node_modules/kriedombu-ui/dist/examples/overview-page.tsx",
            },
          },
          {
            type: "tool_use",
            name: "Read",
            input: { file_path: "/a/node_modules/@heroui/react/README.md" },
          },
        ],
      },
    },
    {
      type: "system",
      subtype: "hook_response",
      hook_event: "PostToolUse",
      exit_code: 2,
      stderr: "kriedombu-ui 컴포지션 검사 — app/x.tsx를 고칩니다",
    },
    {
      type: "system",
      subtype: "hook_response",
      hook_event: "Stop",
      exit_code: 2,
      stderr: "한국어로 다시",
    },
    {
      type: "system",
      subtype: "hook_response",
      hook_event: "Stop",
      exit_code: 0,
      stderr: "kriedombu-ui 컴포지션 검사",
    },
    {
      type: "result",
      subtype: "success",
      is_error: false,
      total_cost_usd: 1.5,
      num_turns: 12,
      duration_ms: 60000,
      usage: {
        input_tokens: 10,
        output_tokens: 20,
        cache_creation_input_tokens: 30,
        cache_read_input_tokens: 40,
      },
      permission_denials: [{}],
    },
  ]
  const s = transcriptStats(
    lines.map((l) => JSON.stringify(l)).join("\n") + "\n(JSON 아님)\n"
  )
  assert.equal(s.lines, 7)
  assert.deepEqual(s.tools, { Read: 3, Bash: 1 })
  assert.deepEqual(s.kuiReads, {
    readme: 1,
    manifest: 1,
    examples: 1,
    dist: 0,
    agents: 0,
  })
  assert.equal(s.heroReads, 1)
  assert.equal(s.kuiHookBlocks, 1)
  assert.deepEqual(s.hookBlocks, { PostToolUse: 1, Stop: 1 })
  assert.equal(s.result.tokens, 100)
  assert.equal(s.result.turns, 12)
  assert.equal(s.result.denials, 1)
})

const fakes = ["hand-cards", "kui-only"].map((n) =>
  path.join(path.dirname(PATHS.packs), "fake", n, "measure.json")
)
test(
  "요약 — 가짜 결과 둘을 두 조건의 회차로 두면 조건 열에 그 값이 나온다",
  {
    skip:
      !fakes.every((f) => existsSync(f)) &&
      `가짜 결과 잰 것 없음 — node scripts/assembly-trial/measure.mjs --fake hand-cards · kui-only`,
  },
  () => {
    const dir = tmp()
    try {
      for (const [i, f] of fakes.entries()) {
        const id = i === 0 ? "01-S0" : "02-S5"
        const m = JSON.parse(readFileSync(f, "utf8"))
        m.cond = id.slice(3)
        m.run = id
        mkdirSync(path.join(dir, "runs", id), { recursive: true })
        writeFileSync(
          path.join(dir, "runs", id, "measure.json"),
          JSON.stringify(m)
        )
      }
      const r = spawnSync(
        process.execPath,
        [path.join(import.meta.dirname, "summarize.mjs")],
        {
          env: { ...process.env, TRIAL_DIR: dir },
          encoding: "utf8",
        }
      )
      assert.equal(r.status, 0, r.stderr)
      const s = JSON.parse(
        readFileSync(path.join(dir, "summary/summary.json"), "utf8")
      )
      assert.equal(s.done, 2)
      assert.equal(s.table.handSurface.S0.median, 4)
      assert.equal(s.table.handSurface.S5.median, 0)
      assert.equal(s.table.lintS5Kui.S0.median, 13) // 날짜 1 더함(D10 ⑥ 고침 3)
      assert.equal(s.table.renderViol.S5.median, 0)
      assert.ok(s.table.renderViol.S0.median > 0)
      assert.equal(s.table.handSurface.S1.n, 0)
      assert.match(
        readFileSync(path.join(dir, "summary/요약.md"), "utf8"),
        /기준선 대비/
      )
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  }
)

test("요약 — 렌더 재기가 실패한 회는 0이 아니라 확인 못 함(null)", () => {
  // 2026-12-04 첫 실행: 18회 모두 networkidle 60초 넘김 → render.routes가 빈 배열인 채 「위반 0 · 200 수 0」으로 셈
  const get = (key) => ROWS.find(([k]) => k === key)[2]
  const viol = get("renderViol")
  const ok200 = get("routes200")
  const route = (r, n = 0) => ({
    route: r,
    status: 200,
    violations: Array(n).fill("v"),
  })
  const full = { render: { routes: [route("/a", 1), route("/b", 2)] } }
  assert.equal(renderMeasured(full), true)
  assert.equal(viol(full), 3)
  assert.equal(ok200(full), 2)
  const cases = {
    "재기 오류 · 빈 목록": {
      render: { routes: [], error: "page.goto: Timeout" },
    },
    "주소 하나 빠짐": { render: { routes: [route("/a")] } },
    "주소 하나 오류": {
      render: {
        routes: [
          route("/a"),
          { route: "/b", error: "렌더 /b — 120초 안에 끝나지 않음" },
        ],
      },
    },
    "렌더 안 함": {},
  }
  for (const [name, m] of Object.entries(cases)) {
    assert.equal(renderMeasured(m), false, name)
    assert.equal(viol(m), null, name)
    assert.equal(ok200(m), null, name)
  }
})
