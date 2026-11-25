#!/usr/bin/env node
// npx kriedombu-ui theme --seed "#2d76c5" [--info "#…"] [--ink "#…"] [--override 역할=값 | 역할.light=값] [--allow 역할=이유] [--name 이름] > theme.css
import { createTheme, themeToCss } from "../dist/theme/index.js"

const [cmd, ...rest] = process.argv.slice(2)
const die = (m) => {
  console.error(m)
  process.exit(1)
}
if (cmd !== "theme")
  die(
    '쓰는 법: kriedombu-ui theme --seed "#2d76c5" [--info 색] [--ink 색] [--override 역할=색] [--allow 역할=이유] [--name 이름]'
  )
const o = { overrides: {}, allow: {} }
for (let i = 0; i < rest.length; i += 2) {
  const [k, v] = [rest[i], rest[i + 1]]
  if (v === undefined) die(`값이 없습니다 — ${k}`)
  if (k === "--seed" || k === "--info" || k === "--ink" || k === "--name")
    o[k.slice(2)] = v
  else if (k === "--override" || k === "--allow") {
    const at = v.indexOf("=")
    if (at < 1) die(`${k}는 역할=값 꼴입니다 — ${v}`)
    const [role, mode] = v.slice(0, at).split(".")
    const val = v.slice(at + 1)
    if (k === "--allow") o.allow[role] = val
    else
      o.overrides[role] = mode
        ? { ...(o.overrides[role] ?? {}), [mode]: val }
        : val
  } else die(`모르는 옵션 — ${k}`)
}
if (!o.seed) die("--seed가 필요합니다")
try {
  process.stdout.write(themeToCss(createTheme(o), { name: o.name }))
} catch (e) {
  die(e.message)
}
