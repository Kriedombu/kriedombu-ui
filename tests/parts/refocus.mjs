// 102 refocusAfterOverlay · afterMenusClose — 명세 70의 테스트 · UC-102 · 05 60·70-18 · 05 「창이 닫힌 뒤 포커스 함수」
import { focusIs, gone, hydrated, shown } from "../overlay-lib.mjs"
import { WAIT_MS } from "../lib.mjs"

const start = async (t) => {
  await t.open()
  await hydrated(t, '[data-testid="direct-gone"]')
}
const log = async (t) =>
  ((await t.$("@direct-log").textContent()) ?? "").split(" ").filter(Boolean)
const logHas = (t, re) =>
  t.page.waitForFunction(
    (src) =>
      new RegExp(src).test(
        document.querySelector('[data-testid="direct-log"]')?.textContent ?? ""
      ),
    re.source,
    { timeout: WAIT_MS }
  )
const num = async (t, prefix) =>
  Number((await log(t)).find((x) => x.startsWith(prefix))?.split(":")[1])

/** 키보드로 열고 닫는 다섯 창 */
const KINDS = [
  ["confirm", "confirm-dialog", '[data-slot="confirm-cancel"]'],
  ["notice", "confirm-dialog", '[data-slot="confirm-cancel"]'],
  ["form", "form-dialog", '[data-slot="form-cancel"]'],
  ["drawer", "drawer", null],
  ["sheet", "bottom-sheet", null],
]

export default {
  slug: "refocus",
  tests: {
    "UC-102-01 오버레이 다섯 종류를 키보드로 열고 닫으면 포커스가 연 버튼으로":
      async (t) => {
        await start(t)
        for (const [id, slot, cancel] of KINDS) {
          await t.$(`@${id}`).focus()
          await t.page.keyboard.press("Enter")
          await shown(t, slot)
          if (cancel) {
            await t.$(cancel).focus()
            await t.page.keyboard.press("Enter")
          } else await t.page.keyboard.press("Escape")
          await gone(t, slot)
          await focusIs(t, id, `${id} 닫힌 뒤`)
        }
      },
    "UC-102-02 삭제 확인 뒤 연 버튼이 사라짐 — 포커스는 #main(body 아님)":
      async (t) => {
        await start(t)
        await t.$("@vanish").focus()
        await t.page.keyboard.press("Enter")
        await shown(t, "confirm-dialog")
        await t.$('[data-slot="confirm-action"]').focus()
        await t.page.keyboard.press("Enter")
        await gone(t, "confirm-dialog")
        await t.$("@vanished").waitFor()
        await focusIs(t, "main", "본문")
      },
    "UC-102-03 행 메뉴에서 다이얼로그 — 메뉴가 다 닫힌 뒤 열림 · 메뉴와 다이얼로그가 함께 뜬 프레임 0":
      async (t) => {
        await start(t)
        await t.page.evaluate(() => {
          window.__both = 0
          window.__frames = 0
          const tick = () => {
            window.__frames++
            if (
              document.querySelector('[role="menu"]') &&
              document.querySelector('[data-slot="confirm-dialog"]')
            )
              window.__both++
            requestAnimationFrame(tick)
          }
          requestAnimationFrame(tick)
        })
        await t.$("@row-menu").focus()
        await t.page.keyboard.press("Enter")
        await t.page.getByRole("menuitem", { name: "삭제" }).waitFor()
        await t.page.getByRole("menuitem", { name: "삭제" }).focus()
        await t.page.keyboard.press("Enter")
        await shown(t, "confirm-dialog")
        t.eq(await t.page.locator('[role="menu"]').count(), 0, "메뉴 닫힘")
        t.eq(await t.page.evaluate(() => window.__both), 0, "겹친 프레임")
        t.ok(
          await t.page.evaluate(() =>
            Boolean(
              document.activeElement?.closest('[data-slot="confirm-dialog"]')
            )
          ),
          "포커스는 다이얼로그 안"
        )
        await t.$('[data-slot="confirm-cancel"]').focus()
        await t.page.keyboard.press("Enter")
        await gone(t, "confirm-dialog")
        await focusIs(t, "row-menu", "닫힌 뒤 메뉴 버튼으로")
      },
    "UC-102-04 afterMenusClose의 취소 함수 — 뒤에 불리지 않음": async (t) => {
      await start(t)
      await t.$("@menus-cancel").click()
      await logHas(t, /cancel:done/)
      t.ok(!(await log(t)).includes("cancel:called"), "취소한 예약 0")
    },
    "afterMenusClose — 메뉴가 사라진 프레임에 · 안 닫히면 20프레임 뒤에":
      async (t) => {
        await start(t)
        await t.$("@menus-wait").click()
        await logHas(t, /menus:\d+/)
        const n = await num(t, "menus:")
        t.ok(n >= 5 && n <= 8, `메뉴가 닫힌 뒤 ${n}프레임`)
        await t.$("@menus-cap").click()
        await logHas(t, /cap:\d+/)
        const cap = await num(t, "cap:")
        t.ok(cap >= 20 && cap <= 25, `안 닫히는 메뉴 ${cap}프레임`)
      },
    "UC-102-05 토스트가 떠 있어도 오버레이로 보지 않음 — 포커스가 바로 연 버튼으로":
      async (t) => {
        await start(t)
        await t.$("@toast-confirm").focus()
        await t.page.keyboard.press("Enter")
        await shown(t, "confirm-dialog")
        await t.$('[data-slot="confirm-action"]').focus()
        await t.page.keyboard.press("Enter")
        await gone(t, "confirm-dialog")
        await t.page.locator('[data-slot="toast"]').first().waitFor()
        await focusIs(t, "toast-confirm", "토스트가 있어도 연 버튼")
      },
    "05 60·70-18 이 오버레이만 기다림 · 안 닫히는 오버레이는 60프레임 뒤 그대로 줌":
      async (t) => {
        await start(t)
        await t.$("@direct-wait").click()
        await logHas(t, /wait:\d+:\w+/)
        const w = (await log(t)).find((x) => x.startsWith("wait:")).split(":")
        t.eq(w[2], "after", "오버레이가 사라진 뒤에 포커스")
        t.ok(Number(w[1]) >= 10 && Number(w[1]) <= 14, `${w[1]}프레임`)
        await focusIs(t, "direct-wait", "연 버튼")
        await t.$("@direct-stuck").click()
        await logHas(t, /stuck:\d+/)
        const s = await num(t, "stuck:")
        t.ok(s >= 60 && s <= 66, `안 닫히는 오버레이 ${s}프레임`)
        await focusIs(t, "direct-stuck", "연 버튼")
      },
    "refocusAfterOverlay — 포커스는 한 번만 줌 · 돌아온 뒤 사람이 옮긴 포커스를 빼앗지 않음(05 56 · 102)":
      async (t) => {
        await start(t)
        await t.$("@direct-moved").click()
        await logHas(t, /moved:/)
        t.eq(
          (await log(t)).find((x) => x.startsWith("moved:")),
          "moved:1:direct-elsewhere",
          "연 버튼에 온 수 · 마지막 포커스"
        )
      },
    "UC-102-02 · 07 refocusAfterOverlay — 연 자리가 없으면 #main": async (
      t
    ) => {
      await start(t)
      await t.$("@direct-gone").focus()
      await t.page.keyboard.press("Enter")
      await focusIs(t, "main", "본문")
    },
  },
}
