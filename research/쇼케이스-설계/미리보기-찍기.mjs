// 쇼케이스 시안의 미리보기를 실제 컴포넌트로 렌더해 찍는다 — 레포 코드는 건드리지 않는다.
//   ① 버리는 worktree(WT — git worktree add --detach … · pnpm install --offline)의 app/pv/_p/에 미리보기 원본(SRC)을 복사하고 목록(index.ts)을 만든다
//      (임시 경로 app/pv/[...key]/page.tsx는 WT에만 있다 — 이 레포에는 없음)
//   ② WT에서 pnpm review:start(REVIEW_PORT — 검토 빌드 · detached 서버)
//   ③ 키마다 찍는다 — card: 창 340×226 · 배율 2(라이트 · 다크) / scene: 창 1020×678 · 배율 1(라이트 · 다크) / hero 등은 파일의 frame
//   ④ WT에서 pnpm review:stop
// 레포 루트에서: WT=… SRC=research/쇼케이스-설계/미리보기 node research/쇼케이스-설계/미리보기-찍기.mjs   (ONLY=card/button,… 로 좁힘 · NOBUILD=1이면 떠 있는 서버 그대로)
// 결과: research/쇼케이스-설계/캡처/미리보기/<키를 -로>.png · -dark.png · 상자 좌표 boxes.json(data-pv-mark 요소 — 홈 주석 그림 라벨 자리)
import { execFileSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"
import { chromium } from "playwright"

const WT = process.env.WT
const SRC = path.resolve(process.env.SRC ?? "research/쇼케이스-설계/미리보기")
const PORT = Number(process.env.REVIEW_PORT ?? 3230)
const OUT = path.resolve("research/쇼케이스-설계/캡처/미리보기")
if (!WT || !fs.existsSync(path.join(WT, "app/pv"))) throw new Error("WT(버리는 worktree · app/pv 있음)를 주세요")

// ① 복사 · 목록
const DEST = path.join(WT, "app/pv/_p")
fs.rmSync(DEST, { recursive: true, force: true })
fs.cpSync(SRC, DEST, { recursive: true, filter: (f) => !f.endsWith(".md") })
const keys = fs
  .globSync("**/*.tsx", { cwd: DEST })
  .map((f) => f.replace(/\.tsx$/, ""))
  .sort()
// 프레임 이름은 원본 글에서 읽는다 — "use client" 모듈의 export const는 서버 페이지에서 문자열이 아니라 클라이언트 참조라 읽을 수 없다
const frameIn = (k) => fs.readFileSync(path.join(DEST, k + ".tsx"), "utf8").match(/export const frame = "(\w+)"/)?.[1] ?? "card"
fs.writeFileSync(
  path.join(DEST, "index.ts"),
  `// 만들어진 파일 — 미리보기-찍기.mjs\nexport const PREVIEWS: Record<string, { frame: string; load: () => Promise<unknown> }> = {\n${keys.map((k) => `  ${JSON.stringify(k)}: { frame: ${JSON.stringify(frameIn(k))}, load: () => import(${JSON.stringify("./" + k)}) },`).join("\n")}\n}\n`,
)
const only = process.env.ONLY?.split(",")
const want = only ? keys.filter((k) => only.includes(k)) : keys

// ② 검토 빌드 · 서버
const pnpm = (args) => execFileSync("pnpm", args, { cwd: WT, stdio: "inherit", env: { ...process.env, REVIEW_PORT: String(PORT) } })
if (!process.env.NOBUILD) pnpm(["review:start"])

// ③ 찍기
const frameOf = frameIn
const SIZE = { card: [340, 226, 2], scene: [680, 452, 2], hero: [560, 400, 2], example: [688, 240, 2] }
fs.mkdirSync(OUT, { recursive: true })
const browser = await chromium.launch()
const fails = []
const boxes = {}
for (const scheme of ["light", "dark"]) {
  const ctxs = {}
  for (const k of want) {
    const f = frameOf(k)
    const src = fs.readFileSync(path.join(DEST, k + ".tsx"), "utf8")
    // 넓은 화면에서만 펼쳐지는 것(SideNav · 위 내비) — export const viewport = [w, h]로 창을, export const clip = [x, y, w, h]로 찍을 영역을 고른다
    const vp = src.match(/export const viewport = \[(\d+), (\d+)\]/)
    const cl = src.match(/export const clip = \[(\d+), (\d+), (\d+), (\d+)\]/)
    const [w, h, dpr] = vp ? [Number(vp[1]), Number(vp[2]), 2] : (SIZE[f] ?? SIZE.card)
    const id = `${f}-${w}x${h}-${scheme}`
    ctxs[id] ??= await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, colorScheme: scheme, reducedMotion: "reduce" })
    const page = await ctxs[id].newPage()
    try {
      const res = await page.goto(`http://localhost:${PORT}/pv/${k}`, { waitUntil: "load", timeout: 60000 })
      if (!res?.ok()) throw new Error(`응답 ${res?.status()}`)
      await page.addStyleTag({ content: "*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}" })
      await page.evaluate(() => document.fonts.ready)
      // 눌러야 열리는 것(LeaveGuard) — 원본에 export const press = "<버튼 이름>"을 둔 미리보기만 실제로 누른 뒤 찍는다
      const press = fs.readFileSync(path.join(DEST, k + ".tsx"), "utf8").match(/export const press = "([^"]+)"/)?.[1]
      if (press) {
        await page.getByRole("button", { name: press }).click()
        await page.getByRole("alertdialog").or(page.getByRole("dialog")).first().waitFor({ state: "visible", timeout: 5000 })
      }
      // 스크롤해야 나타나는 컴포넌트(BackToTop) — 원본에 export const scroll = "end"를 둔 미리보기만 끝까지 내린 뒤 찍는다
      if (/export const scroll = "end"/.test(fs.readFileSync(path.join(DEST, k + ".tsx"), "utf8"))) {
        await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }))
        await page.locator("[data-slot=\"back-to-top\"]").waitFor({ state: "visible", timeout: 5000 })
      }
      await page.waitForTimeout(150) // 열린 상태로 그린 오버레이 · 포털이 자리를 잡을 한 틱(이유: 미리보기 찍기 — 테스트 아님)
      const file = `${k.replaceAll("/", "-")}${scheme === "dark" ? "-dark" : ""}.png`
      // example 프레임은 프레임 요소를 찍는다 — 창 높이는 최소값, 내용이 길면 그만큼
      if (f === "example") await page.locator("[data-pv-frame]").screenshot({ path: path.join(OUT, file) })
      if (f === "example") {
        // 좁은 화면(390 본문 350)용 — 예제는 구현 때 살아 있는 렌더라 너비에 맞춰 다시 그려진다. 시안도 같은 너비로 찍는다
        await page.setViewportSize({ width: 350, height: 240 })
        await page.waitForTimeout(150) // 너비가 바뀐 뒤 컨테이너 쿼리 · 다시 그리기 한 틱(이유: 미리보기 찍기 — 테스트 아님)
        await page.locator("[data-pv-frame]").screenshot({ path: path.join(OUT, file.replace(/(-dark)?\.png$/, "-n$1.png")) })
        await page.setViewportSize({ width: w, height: h })
      }
      else if (cl) await page.screenshot({ path: path.join(OUT, file), clip: { x: +cl[1], y: +cl[2], width: +cl[3], height: +cl[4] } })
      else await page.screenshot({ path: path.join(OUT, file) })
      if (scheme === "light") {
        const marks = await page.$$eval("[data-pv-mark]", (els) =>
          els.map((e) => {
            const r = e.getBoundingClientRect()
            return { mark: e.getAttribute("data-pv-mark"), x: r.x, y: r.y, w: r.width, h: r.height }
          }),
        )
        if (marks.length) boxes[k] = marks
      }
      const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
      if (over > 0 && f !== "scene") fails.push(`${k} ${scheme} — 가로 넘침 ${over}px`)
    } catch (e) {
      fails.push(`${k} ${scheme} — ${String(e.message).split("\n")[0]}`)
    } finally {
      await page.close()
    }
  }
}
await browser.close()
// ONLY로 좁혀 찍으면 앞 값에 합친다(전체를 덮으면 찍지 않은 미리보기의 좌표가 지워진다)
const boxFile = path.join(OUT, "boxes.json")
const prevBoxes = only && fs.existsSync(boxFile) ? JSON.parse(fs.readFileSync(boxFile, "utf8")) : {}
fs.writeFileSync(boxFile, JSON.stringify({ ...prevBoxes, ...boxes }, null, 1))

// ④ 서버 끄기
if (!process.env.NOBUILD && !process.env.KEEP) pnpm(["review:stop"])
console.log(`미리보기 ${want.length} × 라이트 · 다크 · 실패 ${fails.length}`)
for (const f of fails) console.log("  " + f)
process.exit(fails.length ? 1 : 0)
