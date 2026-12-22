// 컴포지션 린트(kriedombu-ui/eslint) · bin check · 훅의 테스트(D10 ② — pnpm check:kit)
//  ① 규칙마다 위반 하나를 넣으면 그 규칙만 1, 빼면 0(위반 주입) · 이유 있는 억제이면 0 · 이유 없는 억제이면 규칙 그대로 + no-suppression 1
//  ② 억제 주석은 noInlineConfig로 효과가 없다(eslint-disable로 규칙을 끄지 못함)
//  ③ 린트와 컴포지션 측정기(scripts/measure-assembly.mjs)가 같은 데이터로 같은 수를 낸다 — 직접 만든 서피스 · 하드코딩 색 · 임의 너비 · 덧칠 · 억제 · HeroUI import
//  ④ bin check(오버라이드 · 장부 · 이유 없는 억제) · hook lint(PostToolUse — 종료 2와 표준 오류) · hook stop(Stop)
// 쓰는 앱의 형태: scripts/fixtures/kit-app(eslint-config-next 뒤에 kuiLint)
import assert from "node:assert/strict"
import { spawn, spawnSync } from "node:child_process"
import {
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs"
import http from "node:http"
import os from "node:os"
import path from "node:path"
import { test } from "node:test"
import { pathToFileURL } from "node:url"

import { ESLint } from "eslint"

import { findOverrides } from "../components/lint/overrides.ts"
import {
  HAND_DATE_CLEAN,
  HAND_DATE_PATHS,
  RUNTIME_DATE_PATHS,
} from "../components/lint/rules.ts"
import { appServer, checkDirs, inCheckDirs } from "../bin/check.mjs"
import { linkDir } from "../bin/platform.mjs"
import { measureFiles, readContract } from "./measure-assembly.mjs"

const ROOT = path.resolve(import.meta.dirname, "..")
const APP = path.join(ROOT, "scripts/fixtures/kit-app")
const BIN = path.join(ROOT, "bin/kriedombu-ui.mjs")
const eslint = new ESLint({ cwd: APP })
const contract = readContract(path.join(ROOT, "contract/openapi.yaml"))

const HEAD = `import { Button, Panel, AppLink } from "kriedombu-ui"\nimport Link from "next/link"\n`
const page = (jsx, head = "") =>
  `${HEAD}${head}export default function P() {\n  return (\n    <Panel title="x">\n      ${jsx}\n    </Panel>\n  )\n}\n`
/** 글 → kui 규칙별 수 */
async function lint(code, file = "app/x.tsx") {
  const [r] = await eslint.lintText(code, { filePath: path.join(APP, file) })
  const by = {}
  for (const m of r.messages) {
    const k = m.ruleId ?? `(${m.severity === 1 ? "경고" : "오류"})`
    by[k] = (by[k] ?? 0) + 1
  }
  return by
}
const kui = (by) =>
  Object.fromEntries(Object.entries(by).filter(([k]) => k.startsWith("kui/")))

const CASES = [
  [
    "no-heroui-import",
    "",
    `import { Chip } from "@heroui/react"\n`,
    "<Chip>c</Chip>",
  ],
  ["no-restyle", `<Button className="mt-2">b</Button>`],
  ["no-raw-colors", `<p className="bg-red-500">x</p>`],
  ["no-raw-colors", `<p style={{ color: "#fff" }}>x</p>`],
  ["no-raw-colors", `<svg><path fill="#000" /></svg>`],
  ["no-arbitrary-width", `<div className="max-w-[480px]" />`],
  ["no-raw-font-size", `<p className="text-sm">x</p>`],
  ["no-raw-font-size", `<p className="text-[13px]">x</p>`],
  // 디스플레이 스케일(결정 161 G5 — 닫힌 패턴): 토큰을 class · style 글로 부르거나 패키지 클래스를 빌림
  ["no-raw-font-size", `<p className="text-(length:--kui-display-9)">x</p>`],
  [
    "no-raw-font-size",
    `<p className="text-[length:var(--kui-display-8)]">x</p>`,
  ],
  ["no-raw-font-size", `<p style={{ fontSize: "var(--kui-display-8)" }}>x</p>`],
  ["no-raw-font-size", `<h2 className="md:kui-display-hero">x</h2>`],
  ["no-hand-surface", `<div className="rounded-lg border p-4">x</div>`],
  [
    "no-hand-surface",
    `<Link href="/" className="rounded-full border px-2">칩</Link>`,
  ],
  // D10 F1 — 테마 그림자 이름(색 역할과 겹침) · ring 너비로 만든 카드
  [
    "no-hand-surface",
    `<div className="rounded-(--card-radius) bg-surface p-5 shadow-surface">x</div>`,
  ],
  [
    "no-hand-surface",
    `<div className="rounded-lg p-4 ring-1 ring-separator">x</div>`,
  ],
  ["no-suppression", `{/* @ts-ignore */}`],
  ["no-runtime-date-format", `<p>{new Date().toLocaleDateString()}</p>`],
  [
    "no-runtime-date-format",
    `<p>{new Intl.DateTimeFormat("ko").format(0)}</p>`,
  ],
  // 템플릿 밖 페이지 레이아웃(D10 ④)
  ["no-page-skeleton", `<main>x</main>`],
  [
    "no-page-skeleton",
    `<Container size="page">x</Container>`,
    `import { Container } from "kriedombu-ui"\n`,
  ],
  [
    "no-page-skeleton",
    `<PageHead title="x" />`,
    `import { PageHead } from "kriedombu-ui"\n`,
  ],
  [
    "no-page-skeleton",
    `<SideNav.Root items={[]}>x</SideNav.Root>`,
    `import { SideNav } from "kriedombu-ui"\n`,
  ],
  [
    "no-page-skeleton",
    `<StickyHeader>x</StickyHeader>`,
    `import { StickyHeader } from "kriedombu-ui"\n`,
  ],
  // 123 아래 내비게이션 바 — 셸 칸(SiteFrame bottomNav)으로만
  [
    "no-page-skeleton",
    `<BottomNav label="주요 메뉴" items={[]} />`,
    `import { BottomNav } from "kriedombu-ui"\n`,
  ],
  ["no-runtime-date-format", `<DateSegment segment={s} />`],
  // 결정 161 ④ 린트 구멍 — 원인 패턴 「배치 · 글 컴포넌트가 있는데 직접 같은 일」
  // 1 네이티브 h1(페이지 제목은 템플릿이 그림)
  ["no-page-skeleton", `<h1>상품</h1>`],
  // 결정 162 G15 — 섹션 헤더로 만든 페이지 제목(SectionHead level 1 — 가운데 한 페이지는 FocusPage header)
  [
    "no-page-skeleton",
    `<SectionHead title="로그인" level={1} />`,
    `import { SectionHead } from "kriedombu-ui"\n`,
  ],
  // 2 함수 형식 글 크기
  ["no-raw-font-size", `<p className="text-[clamp(2rem,5vw,3rem)]">x</p>`],
  ["no-raw-font-size", `<p className="text-[calc(var(--kui-t)*2)]">x</p>`],
  ["no-raw-font-size", `<p className="lg:text-[length:calc(1rem+2vw)]">x</p>`],
  // 3 네이티브 요소 style 글 크기 · 줄 높이 · 자간 · class 줄 높이 · 자간
  ["no-raw-font-size", `<p style={{ fontSize: "3rem" }}>x</p>`],
  ["no-raw-font-size", `<p style={{ fontSize: 48 }}>x</p>`],
  ["no-raw-font-size", `<p style={{ lineHeight: 1.18 }}>x</p>`],
  ["no-raw-font-size", `<p className="leading-[1.18]">x</p>`],
  ["no-raw-font-size", `<p className="tracking-tight">x</p>`],
  // 4 임의 값 그리드
  ["no-arbitrary-width", `<div className="grid grid-cols-[208px_1fr]" />`],
  // 5 직접 만든 sticky
  ["no-hand-sticky", `<aside className="md:sticky md:top-20">x</aside>`],
  ["no-hand-sticky", `<div style={{ position: "sticky", top: 0 }}>x</div>`],
  // 6 직접 계산 날짜(길마다는 ①-직접 만든 날짜 테스트)
  [
    "no-hand-date",
    `<p>{iso.replaceAll("-", ".")}</p>`,
    `const iso = "2026-11-25"\n`,
  ],
  // 7 네이티브 <a> · next/link · AppLink에 직접 만든 링크 스타일
  ["no-hand-link", `<a href="/x" className="text-link underline">x</a>`],
  ["no-hand-link", `<Link href="/x" className="hover:underline">x</Link>`],
  ["no-hand-link", `<AppLink href="/" className="underline">링크</AppLink>`],
  // 8 직접 만든 카드 그리드
  [
    "no-hand-grid",
    `<ul className="grid grid-cols-2 gap-4 md:grid-cols-4"><li>x</li></ul>`,
  ],
  // 9 내용 없는 Panel 제목에 값
  [
    "no-stat-panel",
    "<Panel title={`등급 — ${tier}`} />",
    `const tier = "플러스"\n`,
  ],
  [
    "no-stat-panel",
    '<Panel title={`${t.label} — ${t.value}`} description="d" />',
    `const t = { label: "등급", value: "플러스" }\n`,
  ],
  ["no-stat-panel", "<Panel title={`${n}건`} />", `const n = 12\n`],
  // 누락 기능 F13 린트 구멍(웹 d-l3 profile.tsx 166–197) — 직접 만든 패널 · 직접 만든 진행 바 · 그림을 패널 밖에 오버랩한 음수 위치
  // 10 둥근 radius + 패널 바탕(테두리 · 그림자 없음)
  [
    "no-hand-surface",
    `<div className="rounded-(--card-radius) bg-surface py-4 pr-4 pl-6">x</div>`,
  ],
  [
    "no-hand-surface",
    `<section className="rounded-(--panel-radius) bg-(--panel) p-6">x</section>`,
  ],
  // 11 낮은 둥근 바 안 자식의 값 너비
  [
    "no-hand-meter",
    '<div aria-hidden className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-(--gauge-track)"><div className="h-full rounded-full bg-accent" style={{ width: `${Math.min(100, p * 100)}%` }} /></div>',
    `const p = 0.4\n`,
  ],
  [
    "no-hand-meter",
    `<div className="h-2 overflow-hidden rounded-full">{p > 0 && <span className="block h-full bg-accent" style={{ width: "40%" }} />}</div>`,
    `const p = 1\n`,
  ],
  [
    "no-hand-meter",
    '<div className="h-[6px] overflow-clip rounded-full"><div className="h-full bg-accent" style={{ transform: `translateX(-${100 - p}%)` }} /></div>',
    `const p = 40\n`,
  ],
  // 12 absolute + 음수 위치로 그림을 오버랩(앱의 *Photo 컴포넌트 · kui Photo)
  [
    "no-hand-overlap",
    `<div className="relative mt-6"><div className="absolute -top-6 left-4 w-19"><CoverPhoto /></div></div>`,
    `const CoverPhoto = () => null\n`,
  ],
  [
    "no-hand-overlap",
    `<div className="absolute md:-translate-y-8"><Photo alt="" /></div>`,
    `import { Photo } from "kriedombu-ui"\n`,
  ],
  [
    "no-hand-overlap",
    `<div className="absolute top-[-1.5rem] start-4">{show ? <Photo alt="" /> : null}</div>`,
    `import { Photo } from "kriedombu-ui"\nconst show = true\n`,
  ],
  // 결함 F8(웹 D12 me.tsx · profile.tsx) — 원인 패턴: 직접 만든 형태 규칙이 받는 쪽을 네이티브 요소로 좁혀 앱 컴포넌트에 전달한 class를 보지 않음 · 상수 풀기는 공용 도우미 하나(declsOf)
  // 13 앱 컴포넌트 className에 상수로 전달한 그리드(웹 <RowCards className={cards}>) · 앱 컴포넌트의 *ClassName · 템플릿 상수 · clsx 인자 상수
  [
    "no-hand-grid",
    `<RowCards rows={[]} className={cards} />`,
    `import { RowCards } from "./parts"\nconst cards = "grid gap-4 md:grid-cols-2"\n`,
  ],
  [
    "no-hand-grid",
    `<StatCards itemClassName={cols} />`,
    `const StatCards = (p: { itemClassName?: string }) => <dl className={p.itemClassName} />\nconst cols = "grid grid-cols-2"\n`,
  ],
  [
    "no-hand-grid",
    `<ul className={cards}><li>x</li></ul>`,
    "const cards = `grid gap-4 md:grid-cols-3`\n",
  ],
  [
    "no-hand-grid",
    `<ul className={clsx(cols, "gap-4")}><li>x</li></ul>`,
    `import clsx from "clsx"\nconst cols = "grid lg:grid-cols-4"\n`,
  ],
  // 14 상수에 담은 직접 만든 패널 — 네이티브 요소(웹 profile.tsx — cn(panel, className)) · 앱 컴포넌트
  [
    "no-hand-surface",
    `<section className={cn(panel, className)}>x</section>`,
    `import { cn } from "@/lib/utils"\nconst className = undefined\nconst panel =\n  "flex w-full flex-col gap-6 rounded-(--panel-radius) bg-(--panel) p-6"\n`,
  ],
  [
    "no-hand-surface",
    `<Box className={panel}>x</Box>`,
    `import { Box } from "@/components/box"\nconst panel = "rounded-lg border p-4"\n`,
  ],
  // 15 앱 컴포넌트에 전달한 직접 만든 바 · 상수 class의 오버랩
  [
    "no-hand-meter",
    '<Track className="h-1.5 overflow-hidden rounded-full"><div style={{ width: `${p}%` }} /></Track>',
    `import { Track } from "./track"\nconst p = 40\n`,
  ],
  [
    "no-hand-overlap",
    `<div className={pin}><CoverPhoto /></div>`,
    `const CoverPhoto = () => null\nconst pin = "absolute -top-6 left-4"\n`,
  ],
  // 16 상수에 담은 패널 제목 값(no-stat-panel — 같은 도우미)
  [
    "no-stat-panel",
    `<Panel title={label} />`,
    `const label = "등급 — 플러스"\n`,
  ],
  // kui 컴포넌트의 class는 no-restyle 하나만(직접 만든 형태 규칙은 kui 컴포넌트를 받는 쪽으로 보지 않음)
  ["no-restyle", `<Button className="grid grid-cols-2">b</Button>`],
  // 17 기본 GET 폼(결정 198 · 결함 F18 — 예제 로그인이 비밀번호를 주소에 실음)
  ["no-implicit-get", `<form onSubmit={() => {}}><input name="q" /></form>`],
  ["no-implicit-get", `<form action="/login"><input name="id" /></form>`],
  [
    "no-implicit-get",
    `<form method="get" action="/login"><PasswordField label="비밀번호" name="pw" /></form>`,
    `import { PasswordField } from "kriedombu-ui"\n`,
  ],
  [
    "no-implicit-get",
    `<FormFrame method="GET" action="/x">{ok && <input type="password" name="pw" />}</FormFrame>`,
    `import { FormFrame } from "kriedombu-ui"\nconst ok = true\n`,
  ],
]

test("① 깨끗한 페이지는 0 · 규칙마다 위반 하나 → 그 규칙 1 · 빼면 0", async () => {
  const base = await lint(page("<Button>저장</Button>"))
  assert.deepEqual(kui(base), {})
  for (const [rule, jsx, head = "", jsx2] of CASES) {
    const code = page(jsx2 ?? jsx, head)
    assert.deepEqual(
      kui(await lint(code)),
      { [`kui/${rule}`]: 1 },
      `${rule} — ${jsx2 ?? jsx}`
    )
  }
  assert.deepEqual(kui(await lint(page("<Button>저장</Button>"))), {})
  // 대신 쓸 것을 메시지에 — 바로 쓰는 HeroUI 이름 · 직접 만든 카드
  const [r] = await eslint.lintText(
    page("<Chip>c</Chip>", `import { Chip } from "@heroui/react"\n`),
    { filePath: path.join(APP, "app/x.tsx") }
  )
  assert.match(
    r.messages.find((m) => m.ruleId === "kui/no-heroui-import").message,
    /Chip 대신 Tag · StatusBadge · FilterChips/
  )
  // 섹션 헤더 level 2 이하는 섹션 제목 — 페이지 레이아웃이 아님(결정 162 G15)
  assert.deepEqual(
    kui(
      await lint(
        page(
          `<SectionHead title="배송지" level={2} />`,
          `import { SectionHead } from "kriedombu-ui"\n`
        )
      )
    ),
    {}
  )
  // 페이지 레이아웃 — 메시지에 쓸 템플릿 이름과 템플릿 선택
  const [m] = await eslint.lintText(page("<main>x</main>"), {
    filePath: path.join(APP, "app/x.tsx"),
  })
  assert.match(
    m.messages.find((x) => x.ruleId === "kui/no-page-skeleton").message,
    /SiteFrame · AdminFrame · PlainFrame.*여러 객체면 ListPage, 한 객체면 DetailPage/
  )
})

// ①-날짜(D10 ⑥ 고침 3): 런타임 ICU 날짜 · 시각 길의 닫은 목록(RUNTIME_DATE_PATHS)마다 위반 하나 → 1 · 날짜임이 보이는 toLocaleString 패턴 → 1 ·
// 숫자 toLocaleString(결정 121 밖) → 0
test("①-날짜 런타임 ICU 날짜 · 시각 길 목록마다 1 · 숫자 toLocaleString 0", async () => {
  for (const p of RUNTIME_DATE_PATHS)
    assert.deepEqual(
      kui(await lint(page(p.example, p.head ?? ""))),
      { "kui/no-runtime-date-format": 1 },
      `${p.what} — ${p.example}`
    )
  const hits = [
    // new Date로 만든 이름 · Date 형을 적은 매개변수 · 날짜 선택지 · Intl을 다르게 호출
    [`<p>{d.toLocaleString()}</p>`, `const d = new Date(0)\n`],
    [
      `<p>{f(new Date(0))}</p>`,
      `const f = (at: Date) => at.toLocaleString("ko-KR")\n`,
    ],
    [
      `<p>{x.toLocaleString("ko-KR", { month: "long" })}</p>`,
      `declare const x: number\n`,
    ],
    [`<p>{globalThis.Intl.DateTimeFormat.name}</p>`],
    [`<p>{Intl["RelativeTimeFormat"].name}</p>`],
    [`<p>{String(DateTimeFormat)}</p>`, `const { DateTimeFormat } = Intl\n`],
  ]
  for (const [jsx, head = ""] of hits)
    assert.deepEqual(
      kui(await lint(page(jsx, head))),
      { "kui/no-runtime-date-format": 1 },
      jsx
    )
  const clean = [
    [`<p>{(1234).toLocaleString("ko-KR")}</p>`],
    [
      `<p>{n.toLocaleString("ko-KR", { maximumFractionDigits: 2 })}</p>`,
      `const n = 1.5\n`,
    ],
    [`<p>{new Intl.NumberFormat("ko").format(1)}</p>`],
    [`<p>{new Intl.DisplayNames("ko", { type: "region" }).of("KR")}</p>`],
  ]
  for (const [jsx, head = ""] of clean)
    assert.deepEqual(kui(await lint(page(jsx, head))), {}, jsx)
})
test("① 허용 — 모양 없는 컴포넌트 · 토큰 너비 · 역할 색 · 타이포그래피 스케일 · 버튼에 서피스 조합 · 형만 부르는 HeroUI · 템플릿 · 배치 컴포넌트", async () => {
  for (const [jsx, head = ""] of [
    [`<AppLink href="/" className="block">링크</AppLink>`],
    [`<div className="max-w-[var(--kui-form-max)] w-full" />`],
    [
      `<p className="bg-surface text-muted border-separator bg-accent/10">x</p>`,
    ],
    [`<p className="text-(length:--kui-t)">x</p>`],
    [`<button className="rounded border px-2">버튼</button>`],
    [
      `<OverviewPage header={{ title: "x" }}>x</OverviewPage>`,
      `import { OverviewPage } from "kriedombu-ui"\n`,
    ],
    [
      `<Columns kind="section">x</Columns>`,
      `import { Columns } from "kriedombu-ui"\n`,
    ],
    [
      `<p>x</p>`,
      `import type { CardProps } from "@heroui/react"\nexport type T = CardProps\n`,
    ],
    // 폼 — POST · 검색 GET · JS로만(dialog) · FormFrame(action이 있으면 POST가 기본) · 펼친 속성(method를 모름)
    [
      `<form method="post" action="/login"><PasswordField label="비밀번호" name="pw" /></form>`,
      `import { PasswordField } from "kriedombu-ui"\n`,
    ],
    [`<form method="get" action="/search"><input name="q" /></form>`],
    [`<form method="dialog" onSubmit={() => {}}><input name="q" /></form>`],
    [
      `<FormFrame action="/login"><PasswordField label="비밀번호" name="pw" /></FormFrame>`,
      `import { FormFrame, PasswordField } from "kriedombu-ui"\n`,
    ],
    [`<form {...props} />`, `const props = {}\n`],
  ])
    assert.deepEqual(kui(await lint(page(jsx, head))), {}, jsx)
})

// ①-구멍 오탐(결정 161 ④) — 새 규칙 · 넓힌 규칙이 정상 패턴을 잡지 않는다: 타이포그래피 스케일 · 줄 높이 토큰 · 토큰 열 너비 · 그리드 없는 grid ·
// 다른 위치(relative · fixed 아님) · 링크 아닌 요소의 밑줄 · TextLink · 템플릿 헤더 · h2 · 내용 있는 Panel · 이름만 제목 · 컨텍스트 패널(…·…)
test("①-구멍 오탐 — 비슷하지만 정상인 패턴은 0", async () => {
  for (const [jsx, head = ""] of [
    [`<h2>절</h2>`],
    [
      `<ListPage header={{ title: "상품" }}>x</ListPage>`,
      `import { ListPage } from "kriedombu-ui"\n`,
    ],
    [`<p className="text-(length:--kui-t) leading-(--kui-t-lh)">x</p>`],
    [
      `<p className="text-[length:var(--kui-b)] leading-[var(--kui-b-lh)]">x</p>`,
    ],
    [
      `<p style={{ fontSize: "var(--kui-x)", lineHeight: "var(--kui-x-lh)" }}>x</p>`,
    ],
    [`<p style={{ fontSize: "inherit", letterSpacing: "normal" }}>x</p>`],
    [`<p className="text-muted text-center text-link">x</p>`],
    [`<div className="grid gap-(--kui-k)">x</div>`],
    [`<div className="grid grid-cols-[var(--kui-aside-w)_1fr]">x</div>`],
    [`<div className="grid-rows-2 relative">x</div>`],
    [`<div className="relative top-0 fixed-x">x</div>`],
    [`<div style={{ position: "relative" }}>x</div>`],
    [`<span className="underline">강조 아닌 밑줄 글</span>`],
    [`<a href="/x" className="block">x</a>`],
    [
      `<TextLink href="/x">x</TextLink>`,
      `import { TextLink } from "kriedombu-ui"\n`,
    ],
    [`<Panel title="배송 안내">내용</Panel>`],
    [`<Panel title="배송 안내" description="오늘 출고" />`],
    [`<Panel title={name} />`, `const name = "판"\n`],
    ["<Panel title={`주문 ${id}`}>내용</Panel>", `const id = "OR-1"\n`],
    ["<Panel title={`등급 — ${tier}`}>내용</Panel>", `const tier = "플러스"\n`],
    [
      `<CardGrid label="상품">x</CardGrid>`,
      `import { CardGrid } from "kriedombu-ui"\n`,
    ],
    // 누락 기능 F13 — 직접 만든 패널 · 직접 만든 바 · 오버랩과 비슷하지만 정상: radius 없는 패널 바탕 밴드 · 여백 없는 패널 바탕 radius · 필 형태 바탕 · 패널 바탕 아닌 채움 ·
    // 둥근 그림 영역(높이 큼) · 값 너비 없는 장식 바 · 100% 채움 · 높은 둥근 영역 · 배지 겹침(그림 없음) · 가운데 맞춤 -translate-1/2 · 음수 없는 absolute 그림
    [`<p className="bg-surface p-4">밴드</p>`],
    [`<div className="overflow-hidden rounded-lg bg-surface">x</div>`],
    [`<span className="rounded-full bg-surface px-2">칩 바탕</span>`],
    [`<div className="rounded-lg bg-accent-soft p-4">x</div>`],
    [
      `<div className="size-10 overflow-hidden rounded-full"><Photo alt="" /></div>`,
      `import { Photo } from "kriedombu-ui"\n`,
    ],
    [
      `<div className="h-1 overflow-hidden rounded-full"><div className="h-full w-1/3 bg-accent" /></div>`,
    ],
    [
      `<div className="h-1 overflow-hidden rounded-full"><div style={{ width: "100%" }} /></div>`,
    ],
    [
      '<div className="h-40 overflow-hidden rounded-full"><div style={{ width: `${p}%` }} /></div>',
      `const p = 40\n`,
    ],
    [
      `<div className="relative"><span className="absolute -top-1 -right-1">3</span></div>`,
    ],
    [
      `<div className="relative"><div className="absolute top-1/2 -translate-y-1/2"><Photo alt="" /></div></div>`,
      `import { Photo } from "kriedombu-ui"\n`,
    ],
    [
      `<div className="relative"><div className="absolute inset-0"><Photo alt="" /></div></div>`,
      `import { Photo } from "kriedombu-ui"\n`,
    ],
    // 결함 F8 — 앱 컴포넌트 · 상수 class와 비슷하지만 정상: 그리드 없는 줄 class · 열 없는 grid · 둥근 radius만 · 앱 컴포넌트의 다른 속성 글 ·
    // 이름이 이름을 가리키는 제목 · 숫자 아닌 상수 제목 · 매개변수 class(풀 상수 없음)
    [
      `<RowCards rows={[]} className={rows} />`,
      `import { RowCards } from "./parts"\nconst rows = "flex flex-col gap-4"\n`,
    ],
    [
      `<Box className={g}>x</Box>`,
      `import { Box } from "./box"\nconst g = "grid gap-4"\n`,
    ],
    [`<Box className="rounded-lg">x</Box>`, `import { Box } from "./box"\n`],
    [
      `<Box label="grid-cols-2 rounded-lg border p-4">x</Box>`,
      `import { Box } from "./box"\n`,
    ],
    [`<Panel title={b} />`, `const a = "등급 — 플러스"\nconst b = a\n`],
    [`<Panel title={name} />`, `const name = "배송 안내"\n`],
    [
      `<Wrap className="flex">x</Wrap>`,
      `const Wrap = ({ className = "grid grid-cols-2" }: { className?: string; children?: unknown }) => <div className={className} />\n`,
    ],
  ])
    assert.deepEqual(kui(await lint(page(jsx, head))), {}, jsx)
})

// ①-직접 만든 날짜(결정 161 ④ · 누락 기능 G9 구멍 · 결정 162 G19 짧은 날짜 구멍 — 패키지 날짜 글 자르기 · ISO 글 조각 이어 붙임): 닫은 목록(HAND_DATE_PATHS)마다 1 ·
// 비슷한 정상 패턴(HAND_DATE_CLEAN — 버전 번호 · + 1 · get 하나 · 개수 글 · 하이픈 공백 · 패키지 날짜 함수 · 짧은 형식 이어 붙임 · 앞뒤 줄임 · 날짜 아닌 글 자르기)은 0.
// 조사 문서가 걱정한 「정규식 짐작이라 헛 빨강」을 정상 패턴 목록으로 검사함
test("①-직접 만든 날짜 계산 날짜 길 목록마다 1 · 비슷한 정상 패턴 0", async () => {
  for (const p of HAND_DATE_PATHS)
    assert.deepEqual(
      kui(await lint(page(p.example, p.head))),
      { "kui/no-hand-date": 1 },
      `${p.what} — ${p.example}`
    )
  for (const p of HAND_DATE_CLEAN)
    assert.deepEqual(
      kui(await lint(page(p.example, p.head))),
      {},
      `오탐 ${p.what} — ${p.example}`
    )
  // 한 식에 길이 겹쳐도 하나(이어 붙임 안의 getMonth() + 1)
  assert.deepEqual(
    kui(
      await lint(
        page(
          "<p>{`${d.getFullYear()}.${d.getMonth() + 1}.${d.getDate()}`}</p>",
          `const d = new Date(0)\n`
        )
      )
    ),
    { "kui/no-hand-date": 1 }
  )
  // 메시지는 패키지 날짜 함수를 가리킨다
  const [r] = await eslint.lintText(
    page(HAND_DATE_PATHS[0].example, HAND_DATE_PATHS[0].head),
    { filePath: path.join(APP, "app/x.tsx") }
  )
  assert.match(
    r.messages.find((m) => m.ruleId === "kui/no-hand-date").message,
    /dateText · dateRangeText · dateTimeText · timeText/
  )
})

test("① 억제 — 이유 있으면 0 · 이유 없으면 규칙 그대로 + no-suppression", async () => {
  const withWhy = page(
    `{/* kui-allow no-arbitrary-width: 로그인 패널 400 */}\n      <div className="max-w-[400px]" />`
  )
  assert.deepEqual(kui(await lint(withWhy)), {})
  const noWhy = page(
    `{/* kui-allow no-arbitrary-width */}\n      <div className="max-w-[400px]" />`
  )
  assert.deepEqual(kui(await lint(noWhy)), {
    "kui/no-arbitrary-width": 1,
    "kui/no-suppression": 1,
  })
  // 다른 규칙 이름의 억제는 넘기지 않는다
  const other = page(
    `{/* kui-allow no-raw-colors: 다른 규칙 */}\n      <div className="max-w-[400px]" />`
  )
  assert.deepEqual(kui(await lint(other)), { "kui/no-arbitrary-width": 1 })
})

test("② eslint-disable로 끄지 못한다(noInlineConfig) — 규칙 1 + 억제 1 + 효과 없음 경고", async () => {
  const code = `${HEAD}export default function P() {\n  // eslint-disable-next-line\n  return <div className="max-w-[480px]" />\n}\n`
  const by = await lint(code)
  assert.equal(by["kui/no-arbitrary-width"], 1)
  assert.equal(by["kui/no-suppression"], 1)
  assert.equal(by["(경고)"], 1)
  const all = `/* eslint-disable */\n${HEAD}export default function P() {\n  return <div className="max-w-[480px]" />\n}\n`
  assert.equal((await lint(all))["kui/no-arbitrary-width"], 1)
})

// 결함 F8: 앱 컴포넌트에 전달한 class(className · *ClassName — 상수 포함)도 둘 다 직접 만든 서피스로 셈(kui 컴포넌트만 1′ 덧칠)
test("③ 린트 수 = 컴포지션 측정 스크립트 수(같은 자료) — 섞은 페이지 하나", async () => {
  const code = `import { Chip } from "@heroui/react"
import { Button, Panel } from "kriedombu-ui"
import Link from "next/link"
import { RowCards } from "./parts"
const card = "rounded-xl shadow-sm p-6"
const panel = "rounded-(--panel-radius) bg-(--panel) p-6"
// @ts-expect-error 테스트
const x: number = "1"
export default function P() {
  return (
    <section className={card}>
      <div className="rounded-lg border p-4 bg-blue-50 text-[#333] max-w-[17rem]">a</div>
      <Link href="/" className="rounded-full border px-2 text-white">b</Link>
      <Button className="mt-2" style={{ margin: 0 }}>c</Button>
      <Panel title="t"><Chip>d</Chip></Panel>
      <p style={{ color: "red" }} className="w-[300px]">{x}</p>
      <button className="rounded border px-2 bg-rose-600">e</button>
      <div className="rounded-(--card-radius) bg-surface p-4">판</div>
      <RowCards className={panel} itemClassName="rounded-lg border p-4" />
    </section>
  )
}
`
  const by = await lint(code)
  const m = measureFiles({ "app/page.tsx": code }, contract).metrics
  assert.equal(
    by["kui/no-hand-surface"] ?? 0,
    m.handSurface.count,
    "직접 만든 서피스"
  )
  assert.equal(by["kui/no-raw-colors"] ?? 0, m.offTheme.count, "하드코딩 색")
  assert.equal(
    by["kui/no-arbitrary-width"] ?? 0,
    m.arbitraryWidth.count,
    "임의 너비"
  )
  assert.equal(by["kui/no-restyle"] ?? 0, m.kuiOverride.count, "덧칠")
  assert.equal(by["kui/no-suppression"] ?? 0, m.suppressions.count, "억제")
  assert.equal(
    by["kui/no-heroui-import"] ?? 0,
    m.heroImports.statements,
    "HeroUI import"
  )
  assert.ok(
    m.handSurface.count >= 5 && m.offTheme.count >= 5,
    JSON.stringify(m.offTheme)
  )
})

test("④ 사. 디스플레이 스케일 토큰(결정 161 G5) — 앱 CSS · 코드 글자가 부르면 1 · 주석 · 다른 토큰 0 · 이유 있는 억제는 넘김", () => {
  const data = { slots: new Set(), hero: new Set(), roles: new Set() }
  const kinds = (files) =>
    findOverrides(files, data).bad.map(
      (b) => `${b.kind} ${b.file}:${b.line} ${b.text}`
    )
  assert.deepEqual(
    kinds([
      {
        file: "app/hero.css",
        text: "/* --kui-display-9는 주석 */\n.hero {\n  font-size: var(--kui-display-9);\n  line-height: var(--kui-t-lh);\n}\n",
      },
    ]),
    ["사. 디스플레이 스케일을 씀 app/hero.css:3 --kui-display-9"]
  )
  assert.deepEqual(
    kinds([
      {
        file: "app/p.tsx",
        text: 'export const P = () => <p className="text-(length:--kui-display-8)">x</p>\n',
      },
    ]),
    ["사. 디스플레이 스케일을 씀 app/p.tsx:1 --kui-display-8"]
  )
  assert.deepEqual(
    kinds([
      {
        file: "app/ok.css",
        text: ".a {\n  font-size: var(--kui-t);\n  --kui-displayed: 1;\n}\n",
      },
    ]),
    []
  )
  const esc = findOverrides(
    [
      {
        file: "app/esc.css",
        text: ".b {\n  /* kui-allow overrides: 인쇄용 표지 */\n  font-size: var(--kui-display-8);\n}\n",
      },
    ],
    data
  )
  assert.equal(esc.bad.length, 0)
  assert.equal(esc.allowed.length, 1)
})

const run = (args, { input = "", env = {} } = {}) =>
  spawnSync(process.execPath, [BIN, ...args], {
    cwd: APP,
    input,
    encoding: "utf8",
    env: { ...process.env, ...env },
  })

test("④ bin check — 깨끗한 폴더 0 · 오버라이드 1 · 이유 없는 억제 1", () => {
  const ok = run(["check", "app"])
  assert.equal(ok.status, 0, ok.stderr)
  assert.match(ok.stdout, /컴포지션 검사 통과 — app 파일 1/)
  assert.match(ok.stdout, /Pretendard 1\.3\.9\(요구 1\.3\.9\)/)
  const bad = run(["check", "bad"])
  assert.equal(bad.status, 1)
  assert.match(
    bad.stderr,
    /나\. 컴포넌트에 전달함 bad\/page\.tsx:7 <Panel> className/
  )
})

test("④ bin check — 루트(<html>)에만 묶인 테마 블록 실패 · 생성 테마 · 스코프 형식 · 짝 규칙 · 이유 있는 억제는 0(누락 기능 G12-6)", async () => {
  const { createTheme, themeToCss } =
    await import("../components/theme/create-theme.ts")
  const dir = mkdtempSync(path.join(os.tmpdir(), "kui-theme-root-"))
  try {
    const t = createTheme({ seed: "#dc284c" })
    const css = (name, text) => {
      mkdirSync(path.join(dir, name), { recursive: true })
      writeFileSync(path.join(dir, name, "theme.css"), text)
      return path.join(dir, name)
    }
    // 사용하는 앱(웹) 형태 — 선택자를 직접 루트에 묶음(docs/누락-기능-G-조사.md G12 1-2)
    const leaf = css(
      "leaf",
      [
        `:root, .light, [data-theme="light"] { --surface: #ffffff; --accent: #1f5ed9; }`,
        `:root[data-theme="dark"] { --surface: #1c2025; }`,
        `:root:has([data-preset="d-l1"]) { --surface: #fbfbfb; --hero: #222f3f; }`,
        `:root[data-theme="dark"]:has([data-preset="d-l1"]) { --surface: #241b1c; }`,
        `@media (prefers-color-scheme: dark) { html { --accent: #93b6ff; } }`,
        `:root { --kui-space-1: 4px; --hero: #222f3f; }`,
        "",
      ].join("\n")
    )
    const bad = run(["check", leaf])
    assert.equal(bad.status, 1, bad.stdout)
    assert.match(bad.stderr, /테마 블록 검사 실패 4건/)
    for (const line of [2, 3, 4, 5])
      assert.match(bad.stderr, new RegExp(`leaf/theme\\.css:${line} `))
    // 고침 — 생성기 root 형식 · 이름 테마 · 이름 없는 기본 · Atlassian 형식 짝(html 규칙 + 같은 값의 스코프 규칙) · 이유 있는 억제
    const fixed = css(
      "fixed",
      [
        themeToCss(t),
        themeToCss(t, {
          root: ':root[data-preset="d-l1"]',
          extra: { hero: "#222f3f" },
        }),
        themeToCss(t, { name: "x" }),
        `html[data-theme="dark"] { --surface: #111111; --link: #93b6ff; }`,
        `[data-subtree-theme][data-theme="dark"] { --surface: #111111; --link: #93b6ff; }`,
        `/* kui-allow theme-root: 인쇄 전용 페이지 — 스코프 없음 */`,
        `:root[data-print] { --surface: #fefefe; }`,
        "",
      ].join("\n")
    )
    const ok = run(["check", fixed])
    assert.equal(ok.status, 0, ok.stderr)
    assert.match(ok.stdout, /테마 블록 억제 1/)
    // 짝의 값이 다르면 짝이 아니다
    const half = css(
      "half",
      `html[data-theme="dark"] { --surface: #111111; }\n[data-theme="dark"] { --surface: #222222; }\n`
    )
    assert.equal(run(["check", half]).status, 1)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
  // 패키지가 만든 테마 CSS(프리셋 테마 · 데모 이름 테마 · 시드 15종)는 모두 통과
  const own = run([
    "check",
    path.join(ROOT, "components/themes"),
    path.join(ROOT, "app/_themes"),
  ])
  assert.equal(own.status, 0, own.stderr)
})

const hookLintRun = (file, env = {}) =>
  run(["hook", "lint"], {
    input: JSON.stringify({
      hook_event_name: "PostToolUse",
      tool_name: "Edit",
      tool_input: { file_path: file },
    }),
    env: { CLAUDE_PROJECT_DIR: APP, KUI_CHECK_DIRS: "", ...env },
  })

test("④ hook lint — 고친 파일 하나: 깨끗하면 0 · 걸리면 2(표준 오류에 대신 쓸 것) · 잴 것이 아니면 0", () => {
  // bad/는 기본 검사할 폴더(app …) 밖 — 컴포지션 검사(나. 컴포넌트에 전달함)까지 보려고 검사할 폴더에 넣음(결함 F16)
  const hook = (file) => hookLintRun(file, { KUI_CHECK_DIRS: "app,bad" })
  const ok = hook(path.join(APP, "app/page.tsx"))
  assert.equal(ok.status, 0, ok.stderr)
  const bad = hook(path.join(APP, "bad/page.tsx"))
  assert.equal(bad.status, 2)
  for (const want of [
    /kui\/no-heroui-import/,
    /kui\/no-hand-surface/,
    /kui\/no-restyle/,
    /나\. 컴포넌트에 전달함/,
    /Chip 대신 Tag/,
  ])
    assert.match(bad.stderr, want)
  assert.equal(hook(path.join(APP, "package.json")).status, 0)
  assert.equal(hook(path.join(ROOT, "README.md")).status, 0)
})

// 결함 F16(웹 scripts/check-layout.mjs 9곳): hook lint의 컴포지션 검사는 hook stop과 같은 검사할 폴더(checkDirs) 안 파일만 — 밖이면 ESLint만(앱 설정 그대로)
test("④ hook lint — 잴 폴더 밖 파일은 컴포지션 검사를 돌리지 않음(0) · 같은 파일이 잴 폴더 안이면 2 · 잴 폴더 설명은 hook stop과 하나", () => {
  const script = path.join(APP, "scripts/check-layout.mjs")
  // 기본 검사할 폴더(있는 app …) 밖 → ESLint만 · 0
  const outside = hookLintRun(script)
  assert.equal(outside.status, 0, outside.stderr)
  // 같은 파일을 검사할 폴더에 넣으면 컴포지션 검사가 선택자를 「라. 딥 임포트」으로 잡음 → 2
  const inside = hookLintRun(script, { KUI_CHECK_DIRS: "app,scripts" })
  assert.equal(inside.status, 2, inside.stderr)
  assert.match(
    inside.stderr,
    /라\. 딥 임포트 scripts\/check-layout\.mjs:3 \[data-slot=panel\]/
  )
  // 파일 하나를 검사할 폴더로 적어도(./ 붙임 · 끝 /) 같은 설명
  assert.equal(
    hookLintRun(script, { KUI_CHECK_DIRS: "./scripts/check-layout.mjs" })
      .status,
    2
  )
  assert.equal(hookLintRun(script, { KUI_CHECK_DIRS: "scripts/" }).status, 2)
  // 이름만 앞이 같은 폴더는 밖(scripts-x ≠ scripts)
  assert.equal(hookLintRun(script, { KUI_CHECK_DIRS: "script" }).status, 0)
})

test('④ checkDirs — KUI_CHECK_DIRS › package.json "kriedombu-ui".check › 있는 기본 폴더(hook stop · hook lint 공용)', () => {
  const dir = mkdtempSync(path.join(os.tmpdir(), "kui-dirs-"))
  const saved = process.env.KUI_CHECK_DIRS
  try {
    delete process.env.KUI_CHECK_DIRS
    mkdirSync(path.join(dir, "app"))
    mkdirSync(path.join(dir, "lib"))
    // package.json 없음 → 있는 기본 폴더
    assert.deepEqual(checkDirs(dir), ["app", "lib"])
    writeFileSync(
      path.join(dir, "package.json"),
      JSON.stringify({ "kriedombu-ui": { check: ["./web-src/", "app"] } })
    )
    assert.deepEqual(checkDirs(dir), ["web-src", "app"])
    assert.ok(inCheckDirs("web-src/page.tsx", checkDirs(dir)))
    assert.ok(!inCheckDirs("scripts/check-layout.mjs", checkDirs(dir)))
    assert.ok(!inCheckDirs("web-srcx/page.tsx", checkDirs(dir)))
    process.env.KUI_CHECK_DIRS = "scripts,lib"
    assert.deepEqual(checkDirs(dir), ["scripts", "lib"])
  } finally {
    if (saved === undefined) delete process.env.KUI_CHECK_DIRS
    else process.env.KUI_CHECK_DIRS = saved
    rmSync(dir, { recursive: true, force: true })
  }
})

test("⑤ hook lint — 루트와 고친 파일의 한글 표기(NFC · NFD)가 섞여도 잼(결정 158 — 맥 「외주」 폴더 · Claude Code는 NFC를 넘김)", (t) => {
  const nfc = (p) => p.normalize("NFC")
  // 레포 경로에 표기가 갈리는 글자가 없으면(리눅스 기계 ~/kriedombu-ui) 섞을 것이 없다 — 그 파일 시스템에서는 이 결함이 나지 않는다
  if (nfc(APP) === APP) return t.skip("레포 경로에 NFC와 다른 표기가 없음")
  const hook = (root, file) =>
    run(["hook", "lint"], {
      input: JSON.stringify({
        hook_event_name: "PostToolUse",
        tool_name: "Edit",
        tool_input: { file_path: file },
      }),
      env: { CLAUDE_PROJECT_DIR: root },
    })
  const bad = path.join(APP, "bad/page.tsx")
  for (const [root, file, what] of [
    [APP, nfc(bad), "루트 디스크 · 파일 NFC"],
    [nfc(APP), bad, "루트 NFC · 파일 디스크"],
    [nfc(APP), nfc(bad), "둘 다 NFC"],
  ]) {
    const r = hook(root, file)
    assert.equal(r.status, 2, `${what}: 조용히 건너뜀(종료 ${r.status})`)
    assert.match(r.stderr, /kui\/no-hand-surface/, what)
  }
})

test("⑤ bin은 바깥 경로를 디스크 표기로만 쓴다 — 프로젝트 폴더는 diskPath 안 · JS 판 realpathSync 없음(결정 158)", () => {
  const BIN_DIR = path.join(ROOT, "bin")
  for (const f of readdirSync(BIN_DIR).filter((x) => x.endsWith(".mjs"))) {
    const lines = readFileSync(path.join(BIN_DIR, f), "utf8").split("\n")
    lines.forEach((l, i) => {
      if (/^\s*\/\//.test(l)) return
      if (/process\.env\.CLAUDE_PROJECT_DIR/.test(l))
        assert.match(
          l,
          /diskPath\(/,
          `${f}:${i + 1} 프로젝트 폴더를 diskPath 없이 씀`
        )
      if (f !== "disk-path.mjs" && /realpathSync/.test(l))
        assert.fail(
          `${f}:${i + 1} realpathSync — JS 판은 받은 표기를 그대로 둔다 · bin/disk-path.mjs diskPath로`
        )
    })
  }
})

test("④ hook stop — 앱 check: 깨끗하면 0 · 걸리면 2 · 못 잰 render는 한 번 막고 stop_hook_active면 막지 않음", () => {
  const stop = (env, active = false) =>
    run(["hook", "stop"], {
      input: JSON.stringify({
        hook_event_name: "Stop",
        stop_hook_active: active,
      }),
      env: { CLAUDE_PROJECT_DIR: APP, ...env },
    })
  assert.equal(stop({}).status, 0)
  const bad = stop({ KUI_CHECK_DIRS: "bad" })
  assert.equal(bad.status, 2)
  assert.match(bad.stderr, /끝내지 못합니다[\s\S]*나\. 컴포넌트에 전달함/)
  // 못 검사한 것을 통과로 두지 않는다(D10 ⑥ 둘째 묶음 #7 — 꺼진 서버면 「건너뜀」으로 통과해 4-5회차에서 render가 한 번도 돌지 않음)
  const down = stop({ KUI_RENDER_URLS: "http://127.0.0.1:9/" })
  assert.equal(down.status, 2, down.stdout)
  assert.match(down.stderr, /render를 검사하지 못했습니다/)
  const again = stop({ KUI_RENDER_URLS: "http://127.0.0.1:9/" }, true)
  assert.equal(again.status, 0, again.stderr)
  assert.match(again.stdout, /render를 검사하지 못했습니다[\s\S]*막지 않음/)
})

/** render 설정이 있는 임시 앱 — node_modules를 이으면(withNext) 레포의 next를 쓴다(페이지가 없어 next build는 곧바로 실패) */
function tmpApp(render, { withNext = false, lock } = {}) {
  const dir = mkdtempSync(path.join(os.tmpdir(), "kui-hook-"))
  writeFileSync(
    path.join(dir, "package.json"),
    JSON.stringify({
      name: "hook-app",
      private: true,
      "kriedombu-ui": { render },
    })
  )
  mkdirSync(path.join(dir, "app"))
  if (withNext)
    linkDir(path.join(ROOT, "node_modules"), path.join(dir, "node_modules"))
  if (lock) {
    mkdirSync(path.join(dir, ".next/dev"), { recursive: true })
    writeFileSync(path.join(dir, ".next/dev/lock"), JSON.stringify(lock))
  }
  return dir
}
/** 요청 수를 세는 작은 서버(남의 개발 서버 흉내) */
async function countingServer() {
  let hits = 0
  const srv = http.createServer((_, res) => {
    hits++
    res.end("<!doctype html><title>남의 앱</title><p>x</p>")
  })
  await new Promise((ok) => srv.listen(0, "127.0.0.1", ok))
  return {
    url: `http://127.0.0.1:${srv.address().port}`,
    hits: () => hits,
    close: () => new Promise((ok) => srv.close(ok)),
  }
}
/** 훅을 따로 돌림(이벤트 고리를 막지 않게 — 같은 프로세스의 작은 서버가 응답해야 함) */
const runAsync = (args, { input = "", env = {}, cwd = APP } = {}) =>
  new Promise((ok) => {
    const c = spawn(process.execPath, [BIN, ...args], {
      cwd,
      env: { ...process.env, ...env },
    })
    let stdout = ""
    let stderr = ""
    c.stdout.on("data", (d) => (stdout += d))
    c.stderr.on("data", (d) => (stderr += d))
    c.on("close", (status) => ok({ status, stdout, stderr }))
    c.stdin.end(input)
  })
const stopIn = (dir) =>
  runAsync(["hook", "stop"], {
    input: JSON.stringify({ hook_event_name: "Stop", stop_hook_active: false }),
    env: { CLAUDE_PROJECT_DIR: dir, KUI_CHECK_DIRS: "app" },
    cwd: dir,
  })

test("④ hook stop — 잴 서버는 이 앱의 것만: render.baseURL에 떠 있는 남의 서버는 부르지 않음 · 이 앱의 next dev lock은 씀 · 빌드 실패는 막음", async () => {
  const other = await countingServer()
  const dirs = []
  try {
    // ① 옛 baseURL(남의 서버) — 요청하지 않는다. next가 없으니 「검사하지 못했습니다」로 막음
    const a = tmpApp({ baseURL: other.url, paths: ["/"] })
    dirs.push(a)
    const ra = await stopIn(a)
    assert.equal(other.hits(), 0, "남의 서버를 불렀다")
    assert.equal(ra.status, 2, ra.stdout)
    assert.match(
      ra.stderr,
      /render를 검사하지 못했습니다: next를 찾지 못했습니다/
    )
    // ② 이 앱의 next dev lock(살아 있는 pid · 응답하는 appUrl) — 그 주소를 쓴다
    const b = tmpApp(
      { paths: ["/"] },
      { lock: { appUrl: other.url, pid: process.pid } }
    )
    dirs.push(b)
    const sb = await appServer(b)
    assert.equal(sb.base, other.url)
    assert.match(sb.how, /이 앱의 next dev/)
    // ③ lock의 pid가 죽었으면 쓰지 않고 스스로 빌드 — 페이지 없는 앱이라 빌드 실패 → 막음(빌드가 되어야 끝냄)
    const c = tmpApp(
      { paths: ["/"] },
      { withNext: true, lock: { appUrl: other.url, pid: 2 ** 22 + 7 } }
    )
    dirs.push(c)
    const before = other.hits()
    const rc = await stopIn(c)
    assert.equal(other.hits(), before, "죽은 lock의 주소를 불렀다")
    assert.equal(rc.status, 2, rc.stdout)
    assert.match(
      rc.stderr,
      /next build 실패\(종료 1\) — 빌드가 되어야 끝낼 수 있습니다/
    )
    // 결정 158 — 빌드 전체 출력은 파일로(훅 출력은 끝 몇 줄뿐) · 그 경로를 실패 줄에
    const log = rc.stderr.match(/전체 출력 (\S+\.log)/)?.[1]
    assert.ok(log, `빌드 출력 파일 경로 없음: ${rc.stderr.slice(0, 300)}`)
    assert.match(readFileSync(log, "utf8"), /Build error|error/i)
  } finally {
    await other.close()
    for (const d of dirs) rmSync(d, { recursive: true, force: true })
  }
})

// 가짜 next — build는 받은 KUI_T_MODE를 built.txt에 적고, start는 -p 포트에 그 값을 그린 페이지를 띄운다(결정 159 · 훅이 전달한 환경을 본다)
const FAKE_NEXT = `const fs = require("fs"), http = require("http"), path = require("path")
const [cmd, ...a] = process.argv.slice(2)
const mode = String(process.env.KUI_T_MODE)
if (cmd === "build") fs.writeFileSync(path.join(process.cwd(), "built.txt"), mode)
else if (cmd === "start")
  http
    .createServer((q, r) => r.end("<!doctype html><title>t</title><main><p>" + mode + "</p></main>"))
    .listen(Number(a[a.indexOf("-p") + 1]), "127.0.0.1")
`
/** 가짜 next를 쓰는 임시 앱 — playwright는 레포 것을 잇는다(render가 앱의 playwright를 씀) */
function fakeNextApp(render) {
  const dir = tmpApp(render)
  const nm = path.join(dir, "node_modules")
  mkdirSync(path.join(nm, "next/dist/bin"), { recursive: true })
  writeFileSync(
    path.join(nm, "next/package.json"),
    '{"name":"next","version":"0.0.0-kui"}'
  )
  writeFileSync(path.join(nm, "next/dist/bin/next"), FAKE_NEXT)
  for (const p of ["playwright", "playwright-core"])
    linkDir(path.join(ROOT, "node_modules", p), path.join(nm, p))
  // 검토 모드에서만 로그인하는 앱의 setup 모듈 흉내(어드민 scripts/render-login.mjs)
  writeFileSync(
    path.join(dir, "login.mjs"),
    'export default async (page, { baseURL }) => { const t = await (await page.request.get(baseURL)).text(); if (!t.includes("review")) throw new Error("검토 모드가 아닌 서버") }\n'
  )
  return dir
}

test("④ hook stop · appServer — render.env를 훅이 띄우는 next build · next start에 함께 넘김 · 형식이 틀리면 막음(결정 159 · 어드민 D11)", async () => {
  const dirs = []
  try {
    // 직접 — 빌드와 시작이 같은 환경을 받는다
    const a = fakeNextApp({ paths: ["/"] })
    dirs.push(a)
    const s = await appServer(a, { env: { KUI_T_MODE: "review" } })
    try {
      assert.ok(s.base, s.error)
      assert.match(s.how, /환경 KUI_T_MODE=review/)
      assert.equal(readFileSync(path.join(a, "built.txt"), "utf8"), "review")
      assert.match(await (await fetch(s.base)).text(), /<p>review<\/p>/)
    } finally {
      await s.stop?.()
    }
    // 훅 — env 없이는 setup 모듈이 로그인하지 못해 검사하지 못함(어드민이 겪은 것) · env를 적으면 0
    const plain = fakeNextApp({ paths: ["/"], setup: "login.mjs" })
    const review = fakeNextApp({
      paths: ["/"],
      setup: "login.mjs",
      env: { KUI_T_MODE: "review" },
    })
    const wrong = fakeNextApp({ paths: ["/"], env: { KUI_T_MODE: 1 } })
    dirs.push(plain, review, wrong)
    const rp = await stopIn(plain)
    assert.equal(rp.status, 2, rp.stdout)
    assert.match(
      rp.stderr,
      /render를 검사하지 못했습니다: .*검토 모드가 아닌 서버/
    )
    const rr = await stopIn(review)
    // 준비가 로그인하고 페이지를 검사함(가짜 앱이라 글꼴 등 컴포지션 검사는 걸림 — 여기서 보는 것은 「재지 못함」이 없는지)
    assert.doesNotMatch(rr.stderr, /검사하지 못했습니다/, rr.stderr)
    assert.match(rr.stderr, /http:\/\/127\.0\.0\.1:\d+\/ — /, rr.stderr)
    assert.match(
      rr.stdout,
      /render — next build · next start\(\d+\) · 환경 KUI_T_MODE=review/
    )
    const rw = await stopIn(wrong)
    assert.equal(rw.status, 2, rw.stdout)
    assert.match(
      rw.stderr,
      /render\.env는 \{ 이름: "글" \} 형식이어야 합니다 — KUI_T_MODE/
    )
  } finally {
    for (const d of dirs) rmSync(d, { recursive: true, force: true })
  }
})

/** 로그인 쿠키가 있어야 primary 버튼 셋이 나오는 작은 서버(로그인 뒤 화면 흉내) */
async function loginServer() {
  const srv = http.createServer((req, res) => {
    res.setHeader("content-type", "text/html; charset=utf-8")
    if (req.url === "/login") {
      res.setHeader("set-cookie", "kui=1; Path=/")
      return res.end("<!doctype html><title>로그인</title><p>들어옴</p>")
    }
    const inside = /(?:^|; )kui=1/.test(req.headers.cookie ?? "")
    const n = inside ? 3 : 1
    res.end(
      `<!doctype html><title>주문</title>${'<button data-variant="primary">버튼</button>'.repeat(n)}`
    )
  })
  await new Promise((ok) => srv.listen(0, "127.0.0.1", ok))
  return {
    url: `http://127.0.0.1:${srv.address().port}`,
    close: () => new Promise((ok) => srv.close(ok)),
  }
}

test("④ hook stop · render — setup 모듈(render.setup · --setup)로 로그인 뒤 화면을 잼 · 준비가 없거나 실패하면 재지 못함(D10 F4)", async () => {
  const srv = await loginServer()
  const dirs = []
  try {
    const app = (render) => {
      const d = tmpApp(render, {
        withNext: true,
        lock: { appUrl: srv.url, pid: process.pid },
      })
      dirs.push(d)
      writeFileSync(
        path.join(d, "login.mjs"),
        // 하이드레이션 전: setup 모듈은 로그인 응답의 쿠키만 받으면 됨(페이지 스크립트가 하이드레이션할 것이 없는 글 페이지)
        "export default async (page, { baseURL }) => { await page.goto(`${baseURL}/login`) }\n"
      )
      writeFileSync(
        path.join(d, "broken.mjs"),
        'export default async () => { throw new Error("비밀번호 칸이 없음") }\n'
      )
      return d
    }
    // 준비 없이 — 로그인 앞 화면(primary 버튼 하나)만 검사한다
    const plain = await stopIn(app({ paths: ["/orders"] }))
    assert.doesNotMatch(plain.stderr, /주요 액션 3개/, plain.stderr)
    // setup 모듈 — 로그인 쿠키가 이어져 로그인 뒤 화면(primary 버튼 셋)을 검사한다
    const login = await stopIn(app({ paths: ["/orders"], setup: "login.mjs" }))
    assert.equal(login.status, 2, login.stdout)
    assert.match(login.stderr, /주요 액션 3개/)
    // 준비가 실패 · 모듈이 없음 — 통과로 두지 않고 검사하지 못함
    const broken = await stopIn(
      app({ paths: ["/orders"], setup: "broken.mjs" })
    )
    assert.equal(broken.status, 2, broken.stdout)
    assert.match(
      broken.stderr,
      /render를 검사하지 못했습니다: render — setup 모듈 broken\.mjs이 실패했습니다: 비밀번호 칸이 없음/
    )
    const missing = await stopIn(app({ paths: ["/orders"], setup: "없음.mjs" }))
    assert.equal(missing.status, 2, missing.stdout)
    assert.match(missing.stderr, /setup 모듈이 없습니다: 없음\.mjs/)
    // bin render --setup(같은 길)
    const cli = await runAsync(
      ["render", `${srv.url}/orders`, "--no-font", "--setup", "login.mjs"],
      { cwd: dirs[1] }
    )
    assert.equal(cli.status, 1, cli.stdout)
    assert.match(cli.stderr, /주요 액션 3개/)
  } finally {
    await srv.close()
    for (const d of dirs) rmSync(d, { recursive: true, force: true })
  }
})

test("④ 훅 데모 — 패키지 파일(claude-settings.json) = 가이드 hooks 코드 예(= docs/ai-agents.md · check:usage ⑥) · 명령이 bin hook", async () => {
  const file = readFileSync(
    path.join(ROOT, "components/lint/claude-settings.json"),
    "utf8"
  ).trimEnd()
  const { INSTALL } = await import(
    pathToFileURL(path.join(ROOT, "app/(kui)/guide/data.ts")).href
  )
  assert.equal(INSTALL.find((c) => c.id === "hooks")?.code, file)
  const hooks = JSON.parse(file).hooks
  assert.deepEqual(Object.keys(hooks), ["PostToolUse", "Stop"])
  assert.match(hooks.PostToolUse[0].hooks[0].command, /kriedombu-ui hook lint$/)
  assert.match(hooks.Stop[0].hooks[0].command, /kriedombu-ui hook stop$/)
})
