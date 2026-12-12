// 데모 앱 · 패키지의 테마 CSS를 만든다 — 프리셋 테마 둘(components/themes) + 데모용 15종(app/_themes). --check면 같은지만 본다
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs"

import { createTheme, themeToCss } from "../components/theme/create-theme.ts"
import { darrenAdmin, darrenWeb } from "../components/theme/darren.ts"
import { SEEDS } from "../components/theme/generate.ts"

const head = "/* 만들어진 파일 — pnpm themes:build */\n"
const out = [
  ["components/themes/darren-web.css", head + themeToCss(darrenWeb)],
  ["components/themes/darren-admin.css", head + themeToCss(darrenAdmin)],
  [
    "app/_themes/named.css",
    head +
      themeToCss(darrenWeb, { name: "web" }) +
      themeToCss(darrenAdmin, { name: "admin" }),
  ],
  [
    "app/_themes/seeds.css",
    head +
      SEEDS.map(([, seed], i) =>
        themeToCss(createTheme({ seed }), { name: `seed-${i + 1}` })
      ).join(""),
  ],
  [
    "app/_themes/seeds.json",
    JSON.stringify(
      SEEDS.map(([name, seed], i) => ({ id: `seed-${i + 1}`, name, seed })),
      null,
      2
    ) + "\n",
  ],
]
if (process.argv.includes("--check")) {
  const bad = out.filter(
    ([f, s]) => !existsSync(f) || readFileSync(f, "utf8") !== s
  )
  if (bad.length) {
    console.error(
      `테마 CSS가 원본과 다르다 — pnpm themes:build\n- ${bad.map((b) => b[0]).join("\n- ")}`
    )
    process.exit(1)
  }
  console.log(`테마 CSS 같음 — ${out.length}`)
} else
  for (const [f, s] of out) {
    mkdirSync(f.slice(0, f.lastIndexOf("/")), { recursive: true })
    writeFileSync(f, s)
  }
