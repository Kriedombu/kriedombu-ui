// 상태 캡처 + 연기 시험 (backlog 32 · B8) — 견본 화면 × 폭 × 상태, 부품 쪽 × 폭을 찍어 사람이 한눈에 본다
// 사용: pnpm build:review 뒤 `pnpm capture` → CAPTURE_OUT(기본 .captures/ — git 무시)/<묶음>/<이름>-<폭>-<모드>.jpg
//   묶음 둘(scripts/lib/paths.mjs의 두 대장):
//   - screens: 견본 화면 대장(registry.ts)의 화면 · 틀마다 — 처음 상태 360 · 768 · 1280 + 상태 전부(states.ts STATE_IDS — ?state=, 검토 모드)를
//     번갈아 1280 · 360 한 폭씩 + 셸이 있는 화면은 360 메뉴 서랍을 연 장(대화 상자는 화면 한 장 — 전체 페이지면 포털이 위에 떠 아래가 비어 보인다)
//   - parts: 부품 목차의 부품 쪽(/parts/<slug>)마다 360 · 1280
//   보일러플레이트의 프리셋 견본 넷 · 시험 로그인 사용자 장 · 찍기 전 목 리셋은 걷었다 — 프리셋은 이 레포에 없고, 시험 로그인 · 목 리셋은
//   결정 97로 뺐다(손님 · 권한 없음은 ?state=guest · forbidden 장이 맡는다)
//   모드(backlog 38)는 light · dark — 브라우저의 기기 설정(colorScheme)으로 연다(머리 스크립트가 저장값이 없으면 그것을 따른다)
// 환경: GROUPS=screens,parts · SCREENS · PARTS(대장을 좁힘) · MODES=dark · ONLY=글자(이름에 든 장만) · CAPTURE_PART=k/n(장 목록을 n몫으로 나눈 k번째)
//   찍기 전에 지난 실행의 장(<묶음>/*.jpg — 이 스크립트가 쓰는 것만)을 지우고, 끝에 폴더의 장 수 = 찍은 장 수를 본다(backlog 53).
//   GROUPS면 그 묶음만 · MODES면 그 모드의 장만 지우고 센다 · ONLY · CAPTURE_PART면 지우지도 세지도 않는다(나머지 장은 지난 실행 것 —
//   몫으로 나눠 찍을 때는 몫 1 앞에 CAPTURE_CLEAR=1로 한 번 지운다)
// 연기 시험: 장마다 응답 200대 · 브라우저 오류 없음 · (여는 장은) 대화 상자가 열림 · 모드가 기기 설정을 따름 · 찍기 성공. 하나라도 실패면 exit 1
// 서버는 scripts/lib/server.mjs가 빈 포트에 띄우고 끈다
import { existsSync, mkdirSync, readdirSync, rmSync } from "node:fs"
import path from "node:path"
import { chromium } from "playwright"

import { parts, screens, share, stateIds, withState } from "./lib/paths.mjs"
import { startServer } from "./lib/server.mjs"

const OUT = process.env.CAPTURE_OUT ?? ".captures"
const ONLY = process.env.ONLY
const MODES = (process.env.MODES ?? "light,dark").split(",").filter(Boolean)
const GROUPS = (process.env.GROUPS ?? "screens,parts")
  .split(",")
  .filter(Boolean)
const PARTIAL = Boolean(ONLY || process.env.CAPTURE_PART)
const MENU =
  "[data-slot=nav-drawer] button, [data-slot=side-nav-trigger] button, button[data-slot=side-nav-trigger]"

/** 견본 화면 하나(s = { slug, path })의 장 목록 */
export function screenTargets(s) {
  const t = []
  const add = (name, p, widths, extra = {}) =>
    t.push({ name: `${s.slug}-${name}`, path: p, widths, ...extra })
  add("base", s.path, [360, 768, 1280])
  stateIds().forEach((st, i) =>
    add(st, withState(s.path, st), [i % 2 ? 360 : 1280])
  )
  add("menu", s.path, [360], { menu: true, dialog: true, optional: true })
  return t
}

const partTargets = () =>
  parts().map((p) => ({
    name: p.slug,
    path: `/parts/${p.slug}`,
    widths: [360, 1280],
  }))

const groups = [
  ["screens", () => screens().flatMap(screenTargets)],
  ["parts", partTargets],
]
  .filter(([g]) => GROUPS.includes(g))
  .map(([g, f]) => [g, f()])
if (!groups.length) {
  console.error(`GROUPS=${process.env.GROUPS} — screens · parts 가운데서`)
  process.exit(2)
}

/** 폴더에 있는 장 — <묶음>/*.jpg만. only면 그 묶음만 · modes면 그 모드의 장만 */
function shotFiles(out, only, modes) {
  if (!existsSync(out)) return []
  return readdirSync(out, { withFileTypes: true })
    .filter((d) => d.isDirectory() && (!only || only.includes(d.name)))
    .flatMap((d) =>
      readdirSync(path.join(out, d.name))
        .filter(
          (f) =>
            f.endsWith(".jpg") &&
            (!modes || modes.some((m) => f.endsWith(`-${m}.jpg`)))
        )
        .map((f) => path.join(out, d.name, f))
    )
}

// 장 하나 = [묶음, 대상, 폭, 모드] — 몫은 이 목록에서 나눈다
const shots = share(
  groups.flatMap(([g, list]) =>
    list
      .filter((x) => !ONLY || x.name.includes(ONLY))
      .flatMap((t) => t.widths.flatMap((w) => MODES.map((m) => [g, t, w, m])))
  ),
  "CAPTURE_PART"
)

const failures = []
let count = 0
let skipped = 0
const scope = process.env.GROUPS ? GROUPS : undefined
const modeScope = process.env.MODES ? MODES : undefined
const cleared =
  !PARTIAL || process.env.CAPTURE_CLEAR === "1"
    ? shotFiles(OUT, scope, modeScope)
    : []
for (const f of cleared) rmSync(f)
const server = await startServer("CAPTURE_PORT")
const BASE = server.base

try {
  const browser = await chromium.launch()
  try {
    for (const [group, t, width, mode] of shots) {
      const dir = path.join(OUT, group)
      mkdirSync(dir, { recursive: true })
      const at = `${group}/${t.name}-${width}-${mode}`
      const ctx = await browser.newContext({
        viewport: { width, height: width < 768 ? 800 : 900 },
        locale: "ko-KR",
        colorScheme: mode,
      })
      const page = await ctx.newPage()
      const errors = []
      page.on("pageerror", (e) => errors.push(e.message.split("\n")[0]))
      try {
        const res = await page.goto(BASE + t.path, { waitUntil: "load" })
        if (!res || res.status() >= 400)
          throw new Error(`응답 ${res?.status() ?? "없음"}`)
        await page.evaluate(() => document.fonts.ready)
        if (t.menu) {
          const trigger = page.locator(MENU).filter({ visible: true }).first()
          // 셸 밖 화면(로그인 · 안내 한 장)에는 메뉴가 없다 — 그 장은 찍지 않는다
          if (!(await trigger.count())) {
            skipped++
            continue
          }
          await trigger.click()
        }
        if (t.dialog)
          await page
            .locator("[role=dialog],[role=alertdialog]")
            .first()
            .waitFor({ timeout: 8000 })
        await page.waitForTimeout(t.dialog ? 700 : 500)
        if (errors.length) throw new Error(`브라우저 오류 — ${errors[0]}`)
        const theme = await page.evaluate(() =>
          document.documentElement.getAttribute("data-theme")
        )
        if (theme !== mode)
          throw new Error(
            `모드가 기기 설정(${mode})을 따르지 않았다 — <html data-theme="${theme}">`
          )
        await page.screenshot({
          path: path.join(dir, `${t.name}-${width}-${mode}.jpg`),
          fullPage: !t.dialog,
          type: "jpeg",
          quality: 80,
        })
        count++
      } catch (e) {
        failures.push(`${at}: ${e.message.split("\n")[0]}`)
      } finally {
        await ctx.close()
      }
    }
  } finally {
    await browser.close()
  }
} catch (e) {
  failures.push(`실행 오류: ${e.message.split("\n")[0]}`)
} finally {
  server.stop()
}

if (!shots.length) failures.push("찍을 장이 없다")
if (!PARTIAL) {
  const onDisk = shotFiles(OUT, scope, modeScope).length
  if (onDisk !== count)
    failures.push(
      `폴더의 장 ${onDisk} ≠ 찍은 장 ${count} — 지난 실행의 장이 남았다(${OUT})`
    )
}
if (failures.length) {
  console.error(
    `캡처 연기 시험 실패 ${failures.length}건 (찍은 장 ${count})\n- ${failures.join("\n- ")}`
  )
  process.exit(1)
}
console.log(
  `캡처 연기 시험 통과${process.env.CAPTURE_PART ? `(몫 ${process.env.CAPTURE_PART})` : ""} — ${count}장 → ${OUT} (${groups.map(([g, l]) => `${g} ${l.length}`).join(" · ")} 대상 × 모드 ${MODES.join(" · ")} · 셸 밖 메뉴 장 건너뜀 ${skipped}${PARTIAL ? "" : ` · 지난 장 ${cleared.length} 지움 · 폴더 = 찍은 장`})`
)
