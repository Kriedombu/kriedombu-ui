// 컴포지션 지표 측정기의 테스트 — 고정 입력(fixtures/measure-assembly)에서 기대 수가 나오는지, 지표마다 위반을 하나 넣으면 1 오르고
// 빼면(원래 입력) 돌아오는지(위반 주입) 본다. 주입은 메모리 안 사본에만 한다(디스크의 고정 입력은 그대로)
//   node --test scripts/measure-assembly.test.mjs(pnpm check:kit)
import assert from "node:assert/strict"
import { spawnSync } from "node:child_process"
import path from "node:path"
import { test } from "node:test"

import { NESTING_ALLOWED_PAIRS } from "../components/lint/assembly-fields.ts"
import { NESTING_ALLOWED, slotOf } from "../components/lint/assembly.ts"
import {
  collectFiles,
  measureFiles,
  readContract,
  surfaceOf,
  utilityOf,
  radiusOf,
} from "./measure-assembly.mjs"

const HERE = import.meta.dirname
const FIX = path.join(HERE, "fixtures/measure-assembly")
const APP = path.join(FIX, "app")
const contract = readContract(path.join(FIX, "contract.yaml"))
const base = () => collectFiles(APP, ["app", "components"])
const run = (files) => measureFiles(files, contract).metrics

const PAGE = "app/page.tsx"
const MARK = "{/*@*/}"
/** page.tsx의 표시 위치에 JSX를 넣고, head가 있으면 파일 맨 위에 붙인다 · extra는 더할 파일 */
function inject({ jsx = "", head = "", extra = {}, css = "" } = {}) {
  const f = base()
  assert.ok(f[PAGE].includes(MARK), "고정 입력에 표시 위치가 없다")
  f[PAGE] = head + f[PAGE].replace(MARK, jsx)
  Object.assign(f, extra)
  if (css) f["app/globals.css"] += css
  return f
}

// 위반 하나 → +1, 원래 입력 → 기준 수(빼면 돌아옴)
function injected(pick, change, delta = 1) {
  const before = pick(run(base()))
  const after = pick(run(inject(change)))
  const back = pick(run(base()))
  assert.equal(
    after,
    before + delta,
    `넣은 뒤 ${after} — 기대 ${before + delta}`
  )
  assert.equal(back, before, `뺀 뒤 ${back} — 기대 ${before}`)
}

test("계약 읽기 — 테스트 계약 · 이 레포 계약", () => {
  assert.deepEqual([...contract.components].sort(), [
    "Alert",
    "AsidePanel",
    "BottomSheet",
    "Button",
    "ConfirmDialog",
    "Drawer",
    "EmptyState",
    "ErrorState",
    "ErrorSummary",
    "FormDialog",
    "LinkCard",
    "NextRouter",
    "Panel",
    "StatusBadge",
  ])
  assert.deepEqual([...contract.roles].sort(), [
    "accent",
    "border",
    "foreground",
    "muted",
    "separator",
    "surface",
  ])
  // AsidePanel은 늘 서피스가 아니라(assembly.ts NOT_SURFACE) 서피스 목록에서 빠진다 — 판정은 이전 버전과 같다(측정기 kuiSurface)
  assert.deepEqual([...contract.surfaces].sort(), [
    "Alert",
    "EmptyState",
    "ErrorState",
    "ErrorSummary",
    "LinkCard",
    "Panel",
  ])
  const real = readContract(path.join(HERE, "../contract/openapi.yaml"))
  assert.ok(
    real.components.size > 150 &&
      real.components.has("Panel") &&
      real.components.has("NextRouter")
  )
  assert.ok(real.roles.has("accent") && real.roles.has("surface-secondary"))
  for (const n of ["CardGrid", "LineCardList", "AlertList", "AlertActions"])
    assert.ok(!real.surfaces.has(n), n)
})

test("코드 예 풀기 — 변형 접두 · 괄호 안 콜론 · radius 값", () => {
  assert.equal(utilityOf("md:hover:p-4"), "p-4")
  assert.equal(
    utilityOf("lg:top-[calc(var(--x)+2rem)]"),
    "top-[calc(var(--x)+2rem)]"
  )
  assert.equal(utilityOf("[&>a]:rounded-lg"), "rounded-lg")
  assert.equal(radiusOf("rounded"), "DEFAULT")
  assert.equal(radiusOf("rounded-tl-lg"), "lg")
  assert.equal(radiusOf("rounded-(--card-radius)"), "(--card-radius)")
  assert.equal(radiusOf("rounded-b"), "DEFAULT")
  assert.equal(surfaceOf(["rounded-lg", "border", "p-4"]).kind, "카드")
  assert.equal(surfaceOf(["rounded-lg", "border-separator", "p-4"]), null) // 색만 있고 너비가 없는 테두리
  assert.equal(surfaceOf(["rounded-none", "border", "p-4"]), null)
  // D10 F1 — 테마 그림자 이름 · ring 너비(웹 직접 만든 카드 6곳을 놓친 패턴)
  const R = new Set(["surface", "separator"])
  const S = new Set(["surface", "field", "overlay"])
  const card = (c) => surfaceOf(c, R, S)?.kind ?? null
  assert.equal(
    card(["rounded-(--card-radius)", "bg-surface", "p-5", "shadow-surface"]),
    "카드"
  ) // 색 역할과 겹친 그림자 이름
  assert.equal(card(["rounded-lg", "p-4", "shadow-card"]), "카드") // 앱이 @theme에 더한 그림자 이름
  assert.equal(card(["rounded-lg", "p-4", "inset-shadow-sm"]), "카드")
  assert.equal(card(["rounded-lg", "p-4", "ring-1", "ring-separator"]), "카드")
  assert.equal(card(["rounded-lg", "p-4", "ring"]), "카드")
  assert.equal(card(["rounded-lg", "p-4", "inset-ring"]), "카드")
  assert.equal(card(["rounded-full", "px-2", "ring-1"]), "필")
  assert.equal(card(["rounded-lg", "p-4", "ring-0"]), null) // 너비 0
  assert.equal(card(["rounded-lg", "p-4", "border-0"]), null)
  assert.equal(card(["rounded-lg", "p-4", "shadow-none"]), null)
  assert.equal(card(["rounded-lg", "p-4", "ring-separator"]), null) // 색만
  assert.equal(card(["rounded-lg", "p-4", "shadow-separator"]), null) // 그림자 색(역할)
  assert.equal(card(["rounded-lg", "p-4", "shadow-red-500/20"]), null) // 그림자 색(팔레트)
  assert.equal(card(["rounded-lg", "p-4", "shadow-[#000]"]), null)
  assert.equal(card(["rounded-lg", "p-4", "shadow-(color:--x)"]), null)
  // 누락 기능 F13 — 테두리 · 그림자 없이 둥근 radius + 패널 바탕 + 여백은 직접 만든 패널(웹 d-l3 · 채움으로 넘어가던 패턴). 다른 바탕 · rounded-full뿐 · 여백 없음은 그대로
  const F = new Set(["surface", "panel", "accent-soft"])
  const fill = (c) => surfaceOf(c, F, S)?.kind ?? null
  assert.equal(fill(["rounded-(--card-radius)", "bg-surface", "p-4"]), "패널")
  assert.equal(
    fill(["rounded-(--panel-radius)", "bg-(--panel)", "p-6"]),
    "패널"
  )
  assert.equal(
    fill(["rounded-lg", "bg-[var(--surface-secondary)]", "px-3"]),
    "패널"
  )
  assert.equal(fill(["md:rounded-xl", "bg-surface/80", "py-2"]), "패널")
  assert.equal(fill(["rounded-lg", "bg-accent-soft", "p-4"]), "채움")
  assert.equal(fill(["rounded-full", "bg-surface", "px-2"]), "채움")
  assert.equal(fill(["rounded-lg", "bg-surface"]), null)
  assert.equal(fill(["bg-surface", "p-4"]), null)
})

test("고정 입력의 기준 수", () => {
  const m = run(base())
  assert.deepEqual(
    {
      n: m.handSurface.count,
      pill: m.handSurface.pill,
      ctl: m.handSurface.controls,
      fill: m.handSurface.fill,
    },
    { n: 1, pill: 1, ctl: 0, fill: 0 }
  )
  assert.equal(m.heroImports.statements, 0)
  assert.deepEqual(
    {
      kui: m.jsxBySource.kui,
      html: m.jsxBySource.html,
      app: m.jsxBySource.app,
      heroui: m.jsxBySource.heroui,
    },
    { kui: 7, html: 5, app: 2, heroui: 0 }
  )
  assert.deepEqual(
    {
      n: m.handParts.count,
      wrap: m.handParts.kuiWrappers,
      all: m.handParts.appComponents,
    },
    { n: 0, wrap: 2, all: 5 }
  ) // 감싸기 = OrderCard(LinkCard) · Page(AsidePanel)
  assert.deepEqual(
    { n: m.offTheme.count, defs: m.offTheme.cssThemeDefs },
    { n: 0, defs: 1 }
  )
  assert.equal(m.nestedSurface.count, 0) // AsidePanel 안 Panel · Panel 안 필 · Panel 안 ErrorState page는 중첩이 아니다
  assert.deepEqual(
    {
      routes: m.mixedRadius.routes,
      mixed: m.mixedRadius.routesMixed,
      noFull: m.mixedRadius.routesMixedNoFull,
      shell: m.mixedRadius.routesMixedWithShell,
    },
    { routes: 2, mixed: 1, noFull: 1, shell: 2 } // "/" = (--kui-card-r) · full · xl(쓰지 않은 상수 card도 글 조각) · "/b" = full · 껍데기 md
  )
  assert.equal(m.kuiOverride.count, 0)
  assert.equal(m.suppressions.count, 0) // 글 조각 · JSX 글 안의 eslint-disable은 세지 않는다
  assert.deepEqual(
    { n: m.arbitraryWidth.count, tok: m.arbitraryWidth.tokenBacked },
    { n: 0, tok: 1 }
  )
})

test("1 직접 만든 서피스 — 주입", () => {
  injected((m) => m.handSurface.count, {
    jsx: `<div className="rounded-lg border p-4">손</div>`,
  })
  injected((m) => m.handSurface.count, {
    jsx: `<section className={cn("flex", card)}>상수로</section>`,
  })
  injected((m) => m.handSurface.count, {
    jsx: `<div className="md:rounded-2xl border-2 px-3">변형 접두</div>`,
  })
  // 버튼은 직접 만든 서피스가 아니라 직접 만든 컨트롤
  injected(
    (m) => m.handSurface.count,
    { jsx: `<button className="rounded border px-2">버튼</button>` },
    0
  )
  injected((m) => m.handSurface.controls, {
    jsx: `<button className="rounded border px-2">버튼</button>`,
  })
  // kui 컴포넌트에 붙은 조합은 덧칠
  injected((m) => m.handSurface.onComponents, {
    jsx: `<Button className="rounded-lg border p-4">덧칠</Button>`,
  })
  injected((m) => m.handSurface.fill, {
    jsx: `<div className="rounded-lg bg-accent p-4">채움</div>`,
  })
  // 누락 기능 F13 — 패널 바탕은 채움이 아니라 직접 만든 패널(린트 no-hand-surface와 같은 수)
  injected((m) => m.handSurface.count, {
    jsx: `<div className="rounded-(--card-radius) bg-surface p-4">판</div>`,
  })
  injected(
    (m) => m.handSurface.fill,
    { jsx: `<div className="rounded-(--card-radius) bg-surface p-4">판</div>` },
    0
  )
})

test("2 직접 HeroUI import — 주입", () => {
  const chip = {
    head: `import { Chip } from "@heroui/react"\n`,
    jsx: `<Chip>칩</Chip>`,
  }
  injected((m) => m.heroImports.statements, chip)
  injected((m) => m.heroImports.jsx, chip)
  injected((m) => m.jsxBySource.heroui, chip)
  injected(
    (m) => m.heroImports.statements,
    { head: `import type { CardProps } from "@heroui/react"\n` },
    0
  )
  injected((m) => m.heroImports.typeOnlyStatements, {
    head: `import type { CardProps } from "@heroui/react"\n`,
  })
})

test("3 직접 만든 컴포넌트 — 주입(이름 · 마크업 · kui 감싸기)", () => {
  const stat = `export function OrderStats() {\n  return <div><b>1</b></div>\n}\n`
  injected((m) => m.handParts.count, {
    extra: { "components/stats.tsx": stat },
  })
  const promo = `export function Promo() {\n  return <div className="rounded-lg border p-4">직접 만든 카드</div>\n}\n`
  injected((m) => m.handParts.count, {
    extra: { "components/promo.tsx": promo },
  })
  const list = `export function Rows({ xs }: { xs: string[] }) {\n  return <ul>{xs.map((x) => <li key={x} className="rounded border p-2">{x}</li>)}</ul>\n}\n`
  injected(
    (m) => m.handParts.count,
    { extra: { "components/rows.tsx": list } },
    0
  ) // 바깥 요소가 ul — 이름 · 마크업 둘 다 아님
  const wrap = `import { Panel } from "kriedombu-ui"\nexport function InfoPanel() {\n  return <Panel title="t">x</Panel>\n}\n`
  injected(
    (m) => m.handParts.count,
    { extra: { "components/info.tsx": wrap } },
    0
  )
  injected((m) => m.handParts.kuiWrappers, {
    extra: { "components/info.tsx": wrap },
  })
  // 분모 — kui 사용 수
  injected((m) => m.handParts.kuiUses, { jsx: `<Button>둘째</Button>` })
})

test("4 테마 밖 색 — 주입", () => {
  injected((m) => m.offTheme.palette, {
    jsx: `<p className="bg-red-500">팔레트</p>`,
  })
  injected((m) => m.offTheme.palette, {
    jsx: `<p className="hover:text-white/80">흰색</p>`,
  })
  injected((m) => m.offTheme.arbitrary, {
    jsx: `<p className="text-[#ff0000]">임의</p>`,
  })
  injected((m) => m.offTheme.inlineStyle, {
    jsx: `<p style={{ color: "#fff" }}>인라인</p>`,
  })
  injected((m) => m.offTheme.svgAttr, {
    jsx: `<svg><path fill="#000" /></svg>`,
  })
  injected((m) => m.offTheme.css, { css: `.y { color: rgb(0 0 0); }\n` })
  injected(
    (m) => m.offTheme.count,
    {
      jsx: `<p className="bg-[var(--accent)] text-foreground border-separator">역할</p>`,
    },
    0
  )
  injected(
    (m) => m.offTheme.count,
    { jsx: `<p style={{ color: "var(--accent)" }}>변수</p>` },
    0
  )
  injected(
    (m) => m.offTheme.count,
    { css: `:root { --surface: oklch(0.9 0 0); }\n` },
    0
  )
  injected((m) => m.offTheme.cssThemeDefs, {
    css: `:root { --surface: oklch(0.9 0 0); }\n`,
  })
  // className 밖의 변형 표(상수)도 센다
  injected((m) => m.offTheme.palette, {
    head: `const TONE = { danger: "text-rose-600" }\n`,
  })
})

// 5′ 겹침 허용 짝(D10 ⑥ 고침 4): 측정기 · 렌더 검사(NESTING_ALLOWED) · 매니페스트가 assembly-fields.ts의 목록 하나를 읽는다 —
// 렌더 검사의 data-slot 짝 = 목록 · 목록의 짝은 측정기에서 count가 아니라 allowed · 목록 밖 kui 짝(Panel 안 상자 EmptyState)은 count
test("5′ 겹침 허용 짝 — 측정기와 렌더 검사가 같은 목록", () => {
  assert.deepEqual(
    NESTING_ALLOWED,
    NESTING_ALLOWED_PAIRS.map(([o, i]) => `${slotOf(o)} › ${slotOf(i)}`)
  )
  for (const [o, i] of NESTING_ALLOWED_PAIRS) {
    const pair = {
      head: `import { ${[...new Set([o, i])].join(", ")} } from "kriedombu-ui"\n`,
      jsx: `<${o} title="밖"><${i} title="안" /></${o}>`,
    }
    injected((m) => m.nestedSurface.allowed, pair)
    injected((m) => m.nestedSurface.count, pair, 0)
  }
  const outside = {
    head: `import { EmptyState } from "kriedombu-ui"\n`,
    jsx: `<Panel title="밖"><EmptyState title="없음" /></Panel>`,
  }
  const listed = NESTING_ALLOWED_PAIRS.some(
    ([o, i]) => o === "Panel" && i === "EmptyState"
  )
  injected((m) => m.nestedSurface.count, outside, listed ? 0 : 1)
  injected((m) => m.nestedSurface.allowed, outside, listed ? 1 : 0)
})

test("5 중첩 서피스 — 주입", () => {
  injected((m) => m.nestedSurface.count, {
    jsx: `<Panel title="밖"><Alert>안</Alert></Panel>`,
    head: `import { Alert } from "kriedombu-ui"\n`,
  })
  injected((m) => m.nestedSurface.count, {
    jsx: `<div className="rounded-lg border p-4"><Panel title="안" /></div>`,
  })
  injected((m) => m.nestedSurface.count, {
    jsx: `<Panel title="밖" footer={<div className="rounded border p-2">속성으로</div>} />`,
  })
  // 앱 컴포넌트 경계 — 다른 파일의 컴포넌트가 직접 만든 서피스를 돌려준다
  const promo = `export function Promo() {\n  return <div className="rounded-lg border p-4">직접 만든 카드</div>\n}\n`
  const across = {
    head: `import { Promo } from "@/components/promo"\n`,
    jsx: `<Panel title="밖"><Promo /></Panel>`,
    extra: { "components/promo.tsx": promo },
  }
  injected((m) => m.nestedSurface.count, across)
  injected((m) => m.nestedSurface.acrossAppComponent, across)
  // 서피스가 아닌 것 — AsidePanel · EmptyState line · 필
  injected(
    (m) => m.nestedSurface.count,
    { jsx: `<AsidePanel><Panel title="안" /></AsidePanel>` },
    0
  )
  injected(
    (m) => m.nestedSurface.count,
    {
      head: `import { EmptyState } from "kriedombu-ui"\n`,
      jsx: `<Panel title="밖"><EmptyState variant="line" title="없음" /></Panel>`,
    },
    0
  )
  injected((m) => m.nestedSurface.count, {
    head: `import { EmptyState } from "kriedombu-ui"\n`,
    jsx: `<Panel title="밖"><EmptyState title="없음" /></Panel>`,
  })
})

test("6 섞인 radius — 주입(섞이지 않은 /b 화면에)", () => {
  const B = "app/b/page.tsx"
  const onB = (cls, extra = {}) => {
    const f = { ...base(), ...extra }
    f[B] = f[B].replace(`className="rounded-full"`, `className="${cls}"`)
    return f
  }
  const pick = (f) => run(f).mixedRadius
  const before = pick(base())
  // 다른 값 하나 → 섞인 화면 +1(full 빼면 아직 하나라 그대로)
  assert.equal(
    pick(onB("rounded-full sm:rounded-sm")).routesMixed,
    before.routesMixed + 1
  )
  assert.equal(
    pick(onB("rounded-full sm:rounded-sm")).routesMixedNoFull,
    before.routesMixedNoFull
  )
  // full 말고 둘 → full 뺀 줄도 +1
  assert.equal(
    pick(onB("rounded-full rounded-t-sm rounded-b-lg")).routesMixedNoFull,
    before.routesMixedNoFull + 1
  )
  // 같은 값 · 방향만 다른 같은 값 → 그대로
  assert.equal(
    pick(onB("rounded-full rounded-t-full")).routesMixed,
    before.routesMixed
  )
  // 화면이 import하는 앱 파일의 값도 화면에 든다
  const box = {
    "components/box.tsx": `export function Box() {\n  return <i className="rounded-sm" />\n}\n`,
  }
  const f = onB("rounded-full", box)
  f[B] =
    `import { Box } from "@/components/box"\n` +
    f[B].replace("</div>", "<Box /></div>")
  assert.equal(pick(f).routesMixed, before.routesMixed + 1)
  // 뺀 뒤(원래 입력) 돌아온다
  assert.deepEqual(pick(base()), before)
})

test("+ kui 덧칠 · 억제 주석 · 임의 너비 — 주입", () => {
  injected((m) => m.kuiOverride.className, {
    jsx: `<Button className="mt-2">x</Button>`,
  })
  injected((m) => m.kuiOverride.style, {
    jsx: `<Panel title="x" style={{ margin: 0 }} />`,
  })
  injected(
    (m) => m.kuiOverride.count,
    { jsx: `<div className="mt-2">날 요소는 아님</div>` },
    0
  )
  injected((m) => m.suppressions.count, {
    head: `// eslint-disable-next-line no-console\n`,
  })
  injected((m) => m.suppressions.count, {
    head: `// @ts-expect-error 테스트\n`,
  })
  injected((m) => m.suppressions.count, { jsx: `{/* @ts-ignore */}` })
  injected((m) => m.suppressions.count, { css: `/* stylelint-disable */\n` })
  injected((m) => m.arbitraryWidth.count, {
    jsx: `<div className="w-[17rem]" />`,
  })
  injected((m) => m.arbitraryWidth.count, {
    jsx: `<div className="md:max-w-[480px]" />`,
  })
  injected(
    (m) => m.arbitraryWidth.count,
    { jsx: `<div className="max-w-[var(--kui-form-max)]" />` },
    0
  )
})

test("명령 — 고정 입력에서 0으로 끝나고 JSON을 낸다", () => {
  const r = spawnSync(
    process.execPath,
    [
      path.join(HERE, "measure-assembly.mjs"),
      APP,
      "--only",
      "app",
      "--only",
      "components",
      "--contract",
      path.join(FIX, "contract.yaml"),
      "--json",
    ],
    { encoding: "utf8" }
  )
  assert.equal(r.status, 0, r.stderr)
  const j = JSON.parse(r.stdout)
  assert.equal(j.metrics.handSurface.count, 1)
  assert.equal(j.evidence.handSurface[0].file, "app/page.tsx")
  assert.ok(j.evidence.handSurface[0].line > 0)
  const bad = spawnSync(
    process.execPath,
    [path.join(HERE, "measure-assembly.mjs")],
    { encoding: "utf8" }
  )
  assert.equal(bad.status, 2)
})
