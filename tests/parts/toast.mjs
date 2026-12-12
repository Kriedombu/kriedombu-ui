// 64 Toast · 공통 다 · 라 — 명세 50의 테스트 · UC-64 · UC-다 · UC-라-01
import { spawnSync } from "node:child_process"
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs"
import os from "node:os"
import path from "node:path"
import { pathToFileURL } from "node:url"

import { startServer } from "../../scripts/lib/server.mjs"
import { axe } from "../axe.mjs"
import { WAIT_MS, hydratedPage, setLook } from "../lib.mjs"

const TOAST = '[data-slot="toast"]'
const LIVE = `${TOAST}:not([data-exiting])`
const VISIBLE = `${LIVE}:not([data-hidden])`
const TIMER = '[data-slot="toast-timer"]'

/** 토스트마다 뜬 때와 닫히기 시작한 때를 페이지 안에서 적는다(동작 줄이기는 바로 사라짐) — 막대 시계를 쥐었으면(t.holdToasts) 쥔 시각으로 */
const watch = (t) =>
  t.page.evaluate(() => {
    window.__log = {}
    const now = () => window.__kuiToastNow ?? performance.now()
    const look = () => {
      const seen = new Set()
      for (const el of document.querySelectorAll('[data-slot="toast"]')) {
        const k = el.querySelector('[data-slot="toast-title"]').textContent
        seen.add(k)
        const e = (window.__log[k] ??= { in: now() })
        if (el.hasAttribute("data-exiting")) e.out ??= now()
      }
      for (const [k, e] of Object.entries(window.__log))
        if (!seen.has(k)) e.out ??= now()
    }
    new MutationObserver(look).observe(document.body, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ["data-exiting"],
    })
  })
/** 떠 있던 시간(ms) — 아직이면 null */
const life = (t, k) =>
  t.page.evaluate((key) => {
    const e = window.__log[key]
    return e?.out ? e.out - e.in : null
  }, k)
const count = (t, sel = LIVE) => t.page.locator(sel).count()
/**
 * 열고 알림 막대 시계를 쥔다(t.holdToasts) — 토스트 수명(막대 Web Animation 3초)의 「아직 · 이미」를 실제 시간(t.wait)으로 측정하지 않고
 * t.toastTick(ms)로만 옮긴다. 부하에서 클릭 · 읽기가 3초를 넘겨 토스트가 먼저 닫혔다(옛 패턴 SLOWMO=1000 · 막대 10배속 탐침에서 실패)
 */
const openHeld = async (t, q) => {
  await t.open(q)
  await t.holdToasts()
}
/** 닫히는 중이 아니고 막대가 끝나지 않은 토스트 수 — 쥔 막대를 옮긴 바로 뒤의 「아직 남음」(닫힘은 onfinish 뒤 setTimeout 0이라 수만 세면 늦게 온다) */
const stays = (t) =>
  t.page.evaluate(
    ([s, b]) =>
      [...document.querySelectorAll(s)].filter(
        (el) =>
          !el
            .querySelector(b)
            ?.getAnimations()
            .some((a) => a.playState === "finished")
      ).length,
    [LIVE, TIMER]
  )
/** 닫히는 중이 아닌 토스트가 n이 될 때까지(닫힘은 onfinish 뒤 setTimeout 0 · 나가는 모션) — 조건으로 */
const countIs = async (t, n, what) => {
  await t.page
    .waitForFunction(
      ([s, x]) => document.querySelectorAll(s).length === x,
      [LIVE, n],
      { timeout: WAIT_MS }
    )
    .catch(() => {})
  t.eq(await count(t), n, what)
}
/** 그 이름의 토스트가 닫히기 시작할 때까지(watch의 out) — 조건으로 */
const closed = (t, title) =>
  t.page.waitForFunction((k) => window.__log[k]?.out != null, title, {
    timeout: WAIT_MS,
  })
/** sel 토스트의 막대 시계가 모두 want(paused · running)가 될 때까지 — 컴포넌트 스스로의 멈춤 · 이어 감(Toaster sync의 pause · play) */
const timersAre = async (t, want, sel, what) => {
  const read = ([s, b]) =>
    [...document.querySelectorAll(`${s} ${b}`)].map(
      (el) => el.getAnimations()[0]?.playState ?? "없음"
    )
  await t.page
    .waitForFunction(
      ([s, b, w]) => {
        const xs = [...document.querySelectorAll(`${s} ${b}`)].map(
          (el) => el.getAnimations()[0]?.playState
        )
        return xs.length > 0 && xs.every((x) => x === w)
      },
      [sel, TIMER, want],
      { timeout: WAIT_MS }
    )
    .catch(() => {})
  const xs = await t.page.evaluate(read, [sel, TIMER])
  t.ok(
    xs.length > 0 && xs.every((x) => x === want),
    `${what}: ${xs.join(" · ")}`
  )
}
const away = async (t) => {
  await t.page.mouse.move(5, 5)
}
/** 누르고 마우스를 치운다 */
const press = async (t, s) => {
  await t.$(s).click()
  await away(t)
}
/**
 * 토스트가 뜨고 들어오는 · 쌓이는 모션이 끝날 때까지 — 닫히는 중이 아닌 토스트마다 상자가 두 프레임 동안 같고 그것이나 감싼 것에 도는 모션이 없을 때,
 * 그 한 바퀴 앞뒤로 토스트 수가 같을 때까지. 안쪽 남은 시간 진행 바(긴 모션)는 토스트의 위치를 바꾸지 않아 세지 않는다.
 * 시각을 세지 않는다 — 고정 0.5초는 부하에서 들어오는 중에 쟀다
 */
const settle = async (t) => {
  await t.page.locator(LIVE).first().waitFor()
  let n = -1
  for (;;) {
    const els = await t.page.locator(LIVE).all()
    for (const el of els) await t.still(el)
    if (els.length === n) return
    n = els.length
  }
}

const closesIn = (key, title, extra) =>
  Object.assign(
    async (t) => {
      await openHeld(t)
      await watch(t)
      await press(t, key)
      await t.toastTick(2800)
      t.eq([await life(t, title), await stays(t)], [null, 1], "2.8초에는 남음")
      await t.toastTick(400)
      await closed(t, title)
      t.near(await life(t, title), 3000, 200, `${title} 떠 있던 시간`)
      await t.page.waitForFunction(
        () =>
          document.querySelector('[data-testid="closed"]').textContent !== "0",
        null,
        { timeout: WAIT_MS }
      )
      t.eq(await t.$("@closed").textContent(), "1", "onClose 한 번")
    },
    { ...extra }
  )

export default [
  {
    slug: "toast",
    tests: {
      "card 모양 — 위치 · 진행 바 · 아이콘 · 링크 · 닫기가 대런 값": async (
        t
      ) => {
        await t.open({ theme: "web" })
        await press(t, "@full")
        await settle(t)
        const r = await t.rect(TOAST)
        t.near(r.x + r.w / 2, 640, 1, "가로 가운데")
        t.near(r.bottom, 900 - 16, 1, "아래 16")
        t.eq(r.w, 460, "너비 460")
        t.eq(await t.css(TOAST, "padding-right"), "44px", "오른쪽 44")
        t.eq(await t.css(TOAST, "padding-left"), "16px", "왼쪽 16")
        t.eq(await t.css(TOAST, "padding-top"), "12px", "위 12")
        t.eq(await t.css(TOAST, "border-radius"), "12px", "radius --card-r")
        t.ok(/px/.test(await t.css(TOAST, "box-shadow")), "오버레이 그림자")
        const icon = await t.rect(`${TOAST} [data-slot="status-icon"]`)
        t.eq([icon.w, icon.h], [16, 16], "아이콘 16")
        const ok = await t.token(TOAST, "success-soft-foreground")
        t.eq(await t.css(".kui-toast-title", "color"), ok, "제목 색")
        t.eq(await t.css(".kui-toast-icon", "color"), ok, "아이콘 색")
        t.eq(
          await t.css(".kui-toast-description", "color"),
          await t.token(TOAST, "muted"),
          "설명 색"
        )
        for (const s of ["title", "description", "link"]) {
          t.eq(await t.css(`.kui-toast-${s}`, "font-size"), "14px", `${s} 14`)
          t.eq(await t.css(`.kui-toast-${s}`, "line-height"), "20px", `${s} 20`)
        }
        t.eq(await t.css(".kui-toast-link", "font-weight"), "600", "링크 600")
        t.eq(
          await t.css(".kui-toast-link", "color"),
          await t.token(TOAST, "link"),
          "링크 색"
        )
        t.eq((await t.rect(".kui-toast-link")).h, 44, "링크 누르는 높이")
        t.eq(
          await t
            .$(".kui-toast-link span")
            .evaluate((e) => [e.textContent, e.getAttribute("aria-hidden")]),
          ["→", "true"],
          "화살표는 장식"
        )
        const c = await t.rect(".kui-toast-close")
        t.eq([c.w, c.h], [28, 28], "닫기 28")
        t.near(r.right - c.right, 8, 0.6, "닫기 끝에서 8")
        t.near(c.y - r.y, 8, 0.6, "닫기 위에서 8")
        t.eq(await t.css(".kui-toast-close", "opacity"), "1", "닫기 늘 보임")
        t.eq(
          await t.css(".kui-toast-close", "border-top-left-radius"),
          "6px",
          "닫기 radius --c-r"
        )
        t.eq(
          await t.css(".kui-toast-close", "background-color"),
          "rgba(0, 0, 0, 0)",
          "닫기 평소 바탕 없음"
        )
        await t.$(".kui-toast-close").hover()
        await t.wait(250)
        t.ok(
          (await t.css(".kui-toast-close", "background-color")) !==
            "rgba(0, 0, 0, 0)",
          "올리면 바탕"
        )
        await t.$(".kui-toast-link").hover()
        t.ok(
          /underline/.test(await t.css(".kui-toast-link", "text-decoration")),
          "링크 올림 밑줄"
        )
      },
      "남은 시간 진행 바 — 3px 강조색 · 왼쪽 축으로 줄어듦 · 위험에는 없음":
        async (t) => {
          await openHeld(t, { theme: "web" })
          await press(t, "@success")
          await t.toastTick(600)
          const b = TIMER
          t.eq(await t.css(b, "height"), "3px", "높이")
          t.eq(
            await t.css(b, "background-color"),
            await t.token(TOAST, "accent"),
            "강조색"
          )
          t.ok(
            (await t.css(b, "transform-origin")).startsWith("0px"),
            "왼쪽 축"
          )
          const x = async () =>
            parseFloat((await t.css(b, "transform")).split("(")[1])
          const a1 = await x()
          await t.toastTick(500)
          const a2 = await x()
          t.ok(a1 < 1 && a2 < a1 - 0.1, `줄어듦 ${a1} → ${a2}`)
          t.eq(
            await t.$(".kui-toast-track").getAttribute("aria-hidden"),
            "true",
            "장식"
          )
          await press(t, "@danger")
          await settle(t)
          t.eq(
            await t.page
              .locator('[data-kind="danger"] [data-slot="toast-timer"]')
              .count(),
            0,
            "위험에는 진행 바 없음"
          )
        },
      "성공 — 3초 ± 0.2 뒤 닫힘 · onClose 한 번": closesIn(
        "@success",
        "저장했습니다"
      ),
      "정보 — 3초": closesIn("@info", "새 단가가 적용되었습니다"),
      "주의 — 3초": closesIn("@warning", "한도가 얼마 남지 않았습니다"),
      "링크가 있어도 3초": closesIn("@link", "장바구니에 담았습니다"),
      "동작 줄이기 — 진행 바는 멈춰 보이고 같은 때 닫힘": Object.assign(
        async (t) => {
          await openHeld(t)
          await watch(t)
          await press(t, "@success")
          await t.toastTick(1500)
          t.eq(await t.css(TIMER, "transform"), "none", "진행 바 그대로")
          t.eq(await stays(t), 1, "1.5초에는 남음")
          await t.toastTick(1300)
          t.eq(
            [await life(t, "저장했습니다"), await stays(t)],
            [null, 1],
            "2.8초에는 남음"
          )
          await t.toastTick(400)
          await closed(t, "저장했습니다")
          t.near(await life(t, "저장했습니다"), 3000, 200, "떠 있던 시간")
        },
        { context: { reducedMotion: "reduce" } }
      ),
      "위험 — 10초 뒤에도 남음 · 닫기로만": async (t) => {
        await t.open()
        await press(t, "@danger")
        await t.wait(10000)
        t.eq(await count(t), 1, "10초 뒤")
        await t.$(".kui-toast-close").click()
        await t.wait(500)
        t.eq(await count(t), 0, "닫음")
        t.eq(await t.$("@closed").textContent(), "1", "onClose 한 번")
      },
      "올리면 멈추고 떼면 남은 시간부터 · 보이는 것 모두 멈춤": async (t) => {
        await openHeld(t)
        await watch(t)
        await press(t, "@success")
        await press(t, "@info")
        await t.toastTick(900)
        await t.$(`${TOAST}[data-frontmost]`).hover()
        await timersAre(t, "paused", VISIBLE, "올리면 보이는 것 모두 멈춤")
        await t.toastTick(5000)
        t.eq(await stays(t), 2, "5초 머무는 동안 둘 다 남음")
        await away(t)
        await timersAre(t, "running", LIVE, "떼면 이어 감")
        await t.toastTick(1200)
        t.eq(await stays(t), 2, "떼고 1.2초 — 남은 시간이 남아 있음")
        await t.toastTick(1800)
        await countIs(t, 0, "남은 약 2초 뒤 닫힘")
      },
      "포커스가 안이면 멈추고 나가면 이어 감": async (t) => {
        await openHeld(t)
        await watch(t)
        await t.$("@link").focus()
        await t.page.keyboard.press("Enter")
        await settle(t)
        await t.toastTick(500)
        await t.page.keyboard.press("F6")
        await timersAre(t, "paused", LIVE, "포커스가 들면 멈춤")
        await t.toastTick(4500)
        t.eq(await stays(t), 1, "포커스가 든 동안 남음")
        await t.page.keyboard.press("Escape")
        await timersAre(t, "running", LIVE, "나가면 이어 감")
        await t.toastTick(3200)
        await countIs(t, 0, "나간 뒤 닫힘")
      },
      "창이 숨으면 멈추고 돌아오면 남은 시간부터": async (t) => {
        await openHeld(t)
        await watch(t)
        await press(t, "@success")
        await t.toastTick(1800)
        const hide = (v) =>
          t.page.evaluate((x) => {
            Object.defineProperty(document, "visibilityState", {
              configurable: true,
              get: () => x,
            })
            document.dispatchEvent(new Event("visibilitychange"))
          }, v)
        await hide("hidden")
        t.ok(
          await t.page.evaluate(() =>
            document.documentElement.hasAttribute("data-page-hidden")
          ),
          "data-page-hidden"
        )
        await t.toastTick(4000)
        t.eq(await stays(t), 1, "숨은 동안 남음")
        await hide("visible")
        await t.toastTick(1900)
        await countIs(t, 0, "돌아온 뒤 남은 약 1초")
      },
      "마우스로 누른 뒤 — 포커스가 남지 않고 닫힘": async (t) => {
        await openHeld(t)
        await press(t, "@success")
        await settle(t)
        await t.toastTick(400)
        await t.$(".kui-toast-title").click()
        await away(t)
        await t.wait(100)
        t.eq(
          await t.page.evaluate(() =>
            Boolean(document.activeElement.closest(".toast-region"))
          ),
          false,
          "안에 포커스 없음"
        )
        await timersAre(t, "running", LIVE, "다시 감")
        await t.toastTick(3300)
        await countIs(t, 0, "닫힘")
      },
      "터치로 누른 뒤 — 포커스가 남지 않고 닫힘": Object.assign(
        async (t) => {
          await openHeld(t)
          await t.$("@success").tap()
          await settle(t)
          await t.toastTick(400)
          await t.$(".kui-toast-title").tap()
          await t.wait(150)
          t.eq(
            await t.page.evaluate(() =>
              Boolean(document.activeElement.closest(".toast-region"))
            ),
            false,
            "안에 포커스 없음"
          )
          await timersAre(t, "running", LIVE, "다시 감")
          await t.toastTick(3300)
          await countIs(t, 0, "닫힘")
        },
        { context: { hasTouch: true } }
      ),
      "링크를 누르면 닫히고 앱 안에서 이동": async (t) => {
        await t.open()
        await t.page.evaluate(() => (window.__same = 1))
        await press(t, "@full")
        await settle(t)
        await t.$(".kui-toast-link").click()
        await t.page.waitForURL("**/parts/button")
        t.eq(await t.page.evaluate(() => window.__same), 1, "같은 문서")
        await t.wait(500)
        t.eq(await count(t), 0, "닫힘")
      },
      "동작 줄이기에서도 링크로 앱 안 이동": Object.assign(
        async (t) => {
          await t.open()
          await t.page.evaluate(() => (window.__same = 1))
          await press(t, "@full")
          await settle(t)
          await t.$(".kui-toast-link").click()
          await t.page.waitForURL("**/parts/button")
          t.eq(await t.page.evaluate(() => window.__same), 1, "같은 문서")
        },
        { context: { reducedMotion: "reduce" } }
      ),
      "키보드 — F6 · Alt+T로 알림 영역, Tab은 링크 → 닫기, Esc는 닫지 않고 나감":
        async (t) => {
          await t.open()
          await t.$("@full").focus()
          await t.page.keyboard.press("Enter")
          await settle(t)
          for (const key of ["F6", "Alt+KeyT"]) {
            await t.page.keyboard.press(key)
            t.eq(
              await t.page.evaluate(
                () => document.activeElement.dataset.slot ?? ""
              ),
              "toast-region",
              `${key} 알림 영역`
            )
            // 자리 → 토스트 → 링크 → 닫기(웹킷은 기본이 링크를 건너뛴다 — Alt+Tab으로 같은 순서)
            const order = []
            for (let i = 0; i < 4; i++) {
              await t.page.keyboard.press(
                t.engine === "webkit" ? "Alt+Tab" : "Tab"
              )
              order.push(
                await t.page.evaluate(
                  () => document.activeElement.dataset.slot ?? ""
                )
              )
            }
            const s = order.filter((x) => x !== "toast")
            t.eq(s.slice(0, 2), ["toast-link", "toast-close"], `${key} 순서`)
            t.eq(
              await t.page.evaluate(() =>
                document
                  .querySelector('[data-slot="toast-close"]')
                  .getAttribute("aria-label")
              ),
              "알림 닫기",
              "닫기 이름"
            )
            await t.$('[data-slot="toast-close"]').focus()
            t.eq(
              await t.css('[data-slot="toast-close"]', "outline-width"),
              "2px",
              "포커스 링"
            )
            await t.page.keyboard.press("Escape")
            await t.wait(80)
            t.eq(await count(t), 1, "Esc는 닫지 않음")
            t.eq(
              await t.page.evaluate(() =>
                Boolean(document.activeElement.closest(".toast-region"))
              ),
              false,
              "포커스가 나감"
            )
            t.eq(await t.focused(), "full", "들어오기 전 요소로")
          }
        },
      "키보드로 닫은 뒤 포커스 — 다음 토스트 → 들어오기 전 요소": async (t) => {
        await t.open()
        for (const k of ["@full", "@danger"]) {
          await t.$(k).focus()
          await t.page.keyboard.press("Enter")
          await settle(t)
        }
        await t.page.keyboard.press("F6")
        await t.wait(300)
        await t.$('[data-kind="danger"] [data-slot="toast-close"]').focus()
        await t.page.keyboard.press("Enter")
        await t.wait(600)
        t.eq(
          await t.page.evaluate(() =>
            document.activeElement
              .closest('[data-slot="toast"]')
              ?.getAttribute("data-kind")
          ),
          "success",
          "다음 토스트"
        )
        await t.$('[data-slot="toast-close"]').focus()
        await t.page.keyboard.press("Enter")
        await t.wait(700)
        t.eq(await count(t), 0, "다 닫음")
        t.eq(await t.focused(), "danger", "들어오기 전 요소")
      },
      "들어오기 전 요소가 사라졌으면 본문으로": async (t) => {
        await t.open()
        await t.$("@danger").focus()
        await t.page.keyboard.press("Enter")
        await settle(t)
        await t.page.keyboard.press("F6")
        await t.page.evaluate(() =>
          document
            .querySelector('[data-testid="danger"]')
            .setAttribute("data-gone", "")
        )
        await t.$("@danger").evaluate((el) => el.remove())
        await t.$('[data-slot="toast-close"]').focus()
        await t.page.keyboard.press("Enter")
        await t.wait(700)
        t.eq(
          await t.page.evaluate(() => document.activeElement.id),
          "main",
          "본문"
        )
      },
      "보이는 수 — card 1 · 3 · 4 · 100, 성공 100은 3초 뒤 모두 닫힘": async (
        t
      ) => {
        await openHeld(t)
        const seen = () => count(t, VISIBLE)
        await press(t, "@success")
        await t.wait(300)
        t.eq(await seen(), 1, "하나")
        await press(t, "@clear")
        await t.wait(600)
        await press(t, "@burst-3")
        await t.wait(300)
        t.eq(await seen(), 3, "셋")
        await press(t, "@clear")
        await t.wait(600)
        await press(t, "@burst-4")
        await t.wait(300)
        t.eq([await seen(), await count(t)], [3, 4], "넷 — 셋만 보임")
        await press(t, "@clear")
        await t.wait(600)
        t.eq(await count(t), 0, "모두 닫기")
        await press(t, "@burst-100")
        await t.wait(300)
        t.eq(await seen(), 3, "백 — 셋만 보임")
        await t.toastTick(4200)
        await countIs(t, 0, "백이 모두 닫힘")
      },
      "넘쳐서 숨은 것은 올려도 시간이 감": async (t) => {
        await openHeld(t)
        await watch(t)
        await t.$("@hidden-run").click()
        await settle(t)
        await t.toastTick(300)
        await t.$(`${TOAST}[data-frontmost]`).hover()
        await timersAre(t, "paused", VISIBLE, "보이는 것은 멈춤")
        await t.toastTick(2200)
        await closed(t, "가려진 알림")
        t.ok((await life(t, "가려진 알림")) !== null, "가려진 것은 닫힘")
        t.eq(
          [await life(t, "보이는 알림 3"), await stays(t)],
          [null, 3],
          "보이는 것은 남음"
        )
      },
      "실패가 자리를 채우면 자리를 하나 더": async (t) => {
        await t.open()
        await press(t, "@fails")
        await t.wait(400)
        t.eq(await count(t, `${LIVE}:not([data-hidden])`), 4, "넷 보임")
        t.eq(
          await t
            .$(`${TOAST}[data-frontmost]`)
            .locator('[data-slot="toast-title"]')
            .textContent(),
          "그래도 저장했습니다",
          "새것이 앞"
        )
      },
      "같은 틱에 여럿 — 자기 시간 · 링크 · 종류를 지님 · 한 알림 영역": async (
        t
      ) => {
        await openHeld(t)
        await watch(t)
        await press(t, "@mixed")
        await settle(t)
        t.eq(await count(t, '[data-slot="toast-region"]'), 1, "알림 영역 하나")
        t.eq(
          await t.page
            .locator(TOAST)
            .evaluateAll((a) =>
              a.map((x) => [
                x.dataset.kind,
                Boolean(x.querySelector('[data-slot="toast-link"]')),
              ])
            ),
          [
            ["info", true],
            ["warning", false],
            ["success", false],
          ],
          "종류 · 링크"
        )
        // 쥔 막대 시각으로 경계 앞 · 뒤(±250)를 차례로 — 앞에서는 남고 뒤까지는 닫힘
        await t.toastTick(750)
        t.eq(
          [await life(t, "짧은 알림"), await stays(t)],
          [null, 3],
          "1초 − 0.25에는 남음"
        )
        await t.toastTick(500)
        await closed(t, "짧은 알림")
        t.near(await life(t, "짧은 알림"), 1000, 250, "1초")
        await t.toastTick(1000)
        t.eq(
          [await life(t, "긴 알림"), await stays(t)],
          [null, 2],
          "2.5초 − 0.25에는 남음"
        )
        await t.toastTick(500)
        await closed(t, "긴 알림")
        t.near(await life(t, "긴 알림"), 2500, 250, "2.5초")
        t.eq(await life(t, "링크 알림"), null, "60초는 남음")
      },
      "notify.close는 그 하나만 · clear는 모두": async (t) => {
        await t.open()
        await press(t, "@full")
        await press(t, "@danger")
        await settle(t)
        await press(t, "@close")
        await t.wait(500)
        t.eq(
          await t.page
            .locator(TOAST)
            .evaluateAll((a) => a.map((x) => x.dataset.kind)),
          ["success"],
          "하나만 닫힘"
        )
        await press(t, "@clear")
        await t.wait(500)
        t.eq(await count(t), 0, "모두 닫힘")
      },
      "새로고침 뒤에는 남지 않음": async (t) => {
        await t.open()
        await press(t, "@danger")
        await settle(t)
        await t.open()
        t.eq(await count(t), 0, "없음")
      },
      "읽기 — 알림 영역 이름 · alertdialog + alert 하나 · 같은 글의 status 없음":
        async (t) => {
          await t.open()
          await press(t, "@full")
          await settle(t)
          const r = t.$('[data-slot="toast-region"]')
          t.eq(
            [await r.getAttribute("role"), await r.getAttribute("aria-label")],
            ["region", "알림"],
            "자리"
          )
          t.eq(await t.$(TOAST).getAttribute("role"), "alertdialog", "토스트")
          t.eq(await count(t, `${TOAST} [role="alert"]`), 1, "안쪽 alert")
          t.eq(
            await t.page
              .locator('[role="status"]')
              .evaluateAll(
                (a) => a.filter((x) => /견적을 요청/.test(x.textContent)).length
              ),
            0,
            "같은 글의 status"
          )
          t.eq(
            await t
              .$(TOAST)
              .evaluate(
                (el) =>
                  document.getElementById(el.getAttribute("aria-labelledby"))
                    ?.textContent
              ),
            "견적을 요청했습니다",
            "이름"
          )
        },
      "팝오버가 열려 있어도 보이고 읽힘 · 토스트 클릭은 팝오버의 바깥이 아님":
        async (t) => {
          await t.open()
          await t.$("@pop").click()
          await t.$("@pop-toast").click()
          await settle(t)
          const r = t.$('[data-slot="toast-region"]')
          t.ok(
            await r.evaluate(
              (el) => !el.closest('[aria-hidden="true"], [inert]')
            ),
            "가려지지 않음"
          )
          t.ok(
            await t.$(".kui-toast-title").evaluate((el) => {
              const b = el.getBoundingClientRect()
              return el.contains(
                document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2)
              )
            }),
            "맨 위에 보임"
          )
          await t.$(".kui-toast-title").click()
          await t.wait(300)
          t.ok(
            await t.$('[data-slot="popover"]').isVisible(),
            "팝오버가 열린 채"
          )
        },
      "밀도 · 테마 물려받기 — useNotify는 스코프, notify는 앱 기본": async (
        t
      ) => {
        await t.open()
        await press(t, "@roomy")
        await settle(t)
        t.eq(
          await t.$(TOAST).getAttribute("data-density"),
          "roomy",
          "스코프 밀도"
        )
        t.eq(await t.css(TOAST, "border-radius"), "16px", "넉넉 · up radius")
        await press(t, "@clear")
        await t.wait(600)
        await press(t, "@plain")
        await settle(t)
        t.eq(
          await t.$(TOAST).getAttribute("data-density"),
          "compact",
          "앱 기본 밀도"
        )
        t.eq(await t.css(TOAST, "border-radius"), "12px", "촘촘 · up radius")
        await press(t, "@clear")
        await t.wait(600)
        await press(t, "@admin-dark")
        await settle(t)
        t.eq(
          await t
            .$(TOAST)
            .evaluate((e) => [e.dataset.theme, e.dataset.kuiTheme]),
          ["dark", "admin"],
          "스코프 테마"
        )
        t.ok(
          (await t.css(TOAST, "background-color")) !== "rgb(255, 255, 255)",
          "다크 바탕"
        )
      },
      "긴 글 · 좁은 너비 — 화면 − 32 · 넘침 0 · 닫기와 겹치지 않음": async (
        t
      ) => {
        for (const [w, box] of [
          [360, 328],
          [320, 288],
        ])
          for (const look of ["card", "pill"]) {
            await t.page.setViewportSize({ width: w, height: 800 })
            await t.open({ look })
            for (const k of ["@ko", "@en"]) {
              await t.$(k).click()
              await settle(t)
              const at = `${w} ${look} ${k}`
              const r = await t.rect('[data-slot="toast-region"]')
              t.near(r.w, box, 0.6, `${at} 너비`)
              t.eq(await t.overflow(), 0, `${at} 넘침`)
              const c = await t.rect(".kui-toast-close")
              for (const s of ["title", "description", "link"]) {
                const b = await t.rect(`.kui-toast-${s}`)
                t.ok(b.right <= c.x + 0.6, `${at} ${s}와 닫기`)
                t.ok(b.right <= r.right + 0.6, `${at} ${s} 안쪽`)
              }
              await t.page.evaluate(() =>
                document.querySelector('[data-slot="toast-close"]').click()
              )
              await t.wait(600)
            }
          }
      },
      "pill — 위 가운데 · 최소 40 · 둘까지 · 제목은 본문색 · 아이콘만 종류 색":
        async (t) => {
          await openHeld(t, { theme: "web", look: "pill" })
          await press(t, "@success")
          await settle(t)
          const p = await t.rect(".kui-toast-pill")
          t.near(p.x + p.w / 2, 640, 1, "가운데")
          t.near(p.y, 16, 1, "위 16")
          t.eq(p.h, 40, "높이 40")
          t.eq((await t.rect('[data-slot="toast-region"]')).w, 360, "너비 360")
          t.eq(await t.css(".kui-toast-pill", "border-radius"), "6px", "radius")
          t.eq(
            await t.css(".kui-toast-title", "color"),
            await t.token(TOAST, "foreground"),
            "제목 색"
          )
          t.eq(
            await t.css(".kui-toast-icon", "color"),
            await t.token(TOAST, "success-soft-foreground"),
            "아이콘 색"
          )
          t.eq(
            await t.css(".kui-toast-pill", "background-color"),
            await t.token(TOAST, "overlay"),
            "바탕"
          )
          const c = await t.rect(".kui-toast-close")
          t.eq([c.w, c.h], [28, 28], "닫기 28")
          t.near(p.right - c.right, 6, 0.6, "닫기는 안에 · 오른쪽 6")
          t.eq(
            await t.css(".kui-toast-close", "border-top-left-radius"),
            "6px",
            "닫기 둥근 네모"
          )
          t.eq(await count(t, ".kui-toast-description"), 0, "제목만")
          await press(t, "@burst-3")
          // 셋째가 들어오고 넘친 것이 가려지는 모션까지 끝난 뒤에 센다
          await settle(t)
          t.eq(await count(t, `${LIVE}:not([data-hidden])`), 2, "둘까지")
          const ys = await t.page
            .locator(`${LIVE}:not([data-hidden]) .kui-toast-pill`)
            .evaluateAll((a) => a.map((x) => x.getBoundingClientRect().y))
          t.near(Math.abs(ys[0] - ys[1]), 48, 1, "늘 펼침 · 사이 8")
          await press(t, "@clear")
          await t.wait(600)
          await press(t, "@full")
          await settle(t)
          t.eq(
            [
              await count(t, ".kui-toast-description"),
              await count(t, ".kui-toast-link"),
            ],
            [1, 1],
            "주면 그림"
          )
        },
      "pill — 옆 빈 영역은 클릭을 막지 않음 · 올리면 멈춤": async (t) => {
        await openHeld(t, { look: "pill" })
        await watch(t)
        await press(t, "@success")
        await settle(t)
        const r = await t.rect('[data-slot="toast-region"]')
        t.eq(
          await t.page.evaluate(
            ([x, y]) =>
              Boolean(
                document.elementFromPoint(x, y)?.closest(".toast-region")
              ),
            [r.x + 4, r.y + 20]
          ),
          false,
          "옆 빈 영역"
        )
        await t.$(".kui-toast-title").hover()
        await timersAre(t, "paused", LIVE, "올리면 멈춤")
        await t.toastTick(4000)
        t.eq(await stays(t), 1, "올린 동안 남음")
        await away(t)
        await timersAre(t, "running", LIVE, "떼면 이어 감")
        await t.toastTick(3000)
        await countIs(t, 0, "뗀 뒤 닫힘")
      },
      "하단 바만큼 올라감 · 맨 위로가 비킬 높이를 적음": async (t) => {
        await t.open()
        const h = () =>
          t.page.evaluate(() =>
            getComputedStyle(document.documentElement).getPropertyValue(
              "--kui-toast-h"
            )
          )
        t.eq(await h(), "0px", "없을 때 0")
        await t.$("@float").click()
        await press(t, "@danger")
        await settle(t)
        const r = await t.rect(TOAST)
        t.near(r.bottom, 900 - 16 - 56, 1, "16 + 56")
        t.near(parseFloat(await h()), r.h, 1, "토스트 높이")
        await press(t, "@full")
        // 둘째가 들어와 앞의 것이 접히는 모션까지 끝난 뒤
        await settle(t)
        const front = await t.rect(`${TOAST}[data-frontmost]`)
        t.near(parseFloat(await h()), front.h + 12, 1, "접힌 둘")
        await press(t, "@clear")
        await t.wait(700)
        t.eq(await h(), "0px", "다 닫힘")
      },
      "강제 색상 — 테두리 · 진행 바 · 글이 보임": Object.assign(
        async (t) => {
          if (t.engine !== "chromium") return
          await openHeld(t)
          await press(t, "@success")
          await settle(t)
          t.eq(await t.css(TOAST, "border-top-width"), "1px", "테두리")
          t.ok(
            (await t.css('[data-slot="toast-timer"]', "background-color")) !==
              (await t.css(TOAST, "background-color")),
            "막대"
          )
        },
        { context: { forcedColors: "active" } }
      ),
      "axe — 네 테마에서 종류 셋과 위험, card · pill": async (t) => {
        if (t.engine !== "chromium") return
        for (const look of ["card", "pill"])
          for (const theme of ["web", "admin"])
            for (const mode of ["light", "dark"]) {
              await t.page.emulateMedia({ colorScheme: mode })
              await t.open({ look })
              await setLook(t.page, { kuiTheme: theme })
              await t.$("@all").click()
              await t.$("@danger").click()
              await t.$(`${TOAST}[data-frontmost]`).hover()
              await t.wait(700)
              t.eq(await axe(t.page), "", `${look} ${theme} ${mode}`)
            }
      },
      "개발 — Toaster가 둘이면 콘솔 오류 · 토스트는 한 번만 보임":
        Object.assign(
          async (t) => {
            if (t.engine !== "chromium") return
            const { base, stop } = await startServer("TOAST_DEV_PORT", {
              dev: true,
            })
            try {
              const errors = []
              t.page.on(
                "console",
                (m) => m.type() === "error" && errors.push(m.text())
              )
              const open = async (q) => {
                // 개발 서버는 127.0.0.1에서 온 요청의 스크립트를 막는다(allowedDevOrigins) — localhost로
                const at = base.replace("127.0.0.1", "localhost")
                await t.page.goto(`${at}/parts/toast${q}`, {
                  timeout: 120000,
                })
                await hydratedPage(t.page, 60000)
                await t.wait(1500)
              }
              await open("")
              t.eq(
                errors.filter((e) =>
                  /Toaster|패키지가 중복으로 로드되어/.test(e)
                ),
                [],
                "하나면 없음"
              )
              await open("?twice=1")
              t.ok(
                errors.some((e) => /<Toaster \/>가 둘 이상/.test(e)),
                "둘이면 오류"
              )
              await t.$("@danger").click()
              await t.wait(800)
              t.eq(await count(t), 1, "한 번만 보임")
            } finally {
              stop()
            }
          },
          { allowErrors: true }
        ),
      "운영 — Toaster가 둘이어도 한 번만 보이고 조용함": async (t) => {
        await t.open({ twice: "1" })
        await press(t, "@danger")
        await settle(t)
        t.eq(await count(t), 1, "한 번만 보임")
      },
      "사본 둘 — 저장소 하나 · 개발에서만 오류 한 번": async (t) => {
        if (t.engine !== "chromium") return
        const file = path.resolve("components/notice/toast-store.ts")
        const run = (env) =>
          spawnSync(
            process.execPath,
            [
              "--input-type=module",
              "-e",
              `globalThis.window = globalThis
               const a = await import(${JSON.stringify(pathToFileURL(file).href)} + "?copy=1")
               const b = await import(${JSON.stringify(pathToFileURL(file).href)} + "?copy=2")
               a.notify.success("가"); b.notify.success("나"); b.notify.danger("다")
               console.log(a.toastQueue() === b.toastQueue(), a.toastQueue().visibleToasts.length)`,
            ],
            { encoding: "utf8", env: { ...process.env, NODE_ENV: env } }
          )
        const dev = run("development")
        t.eq(dev.stdout.trim(), "true 3", "같은 저장소")
        t.eq(
          dev.stderr.split("패키지가 중복으로 로드되어").length - 1,
          1,
          "개발 오류 한 번"
        )
        const prod = run("production")
        t.eq(prod.stdout.trim(), "true 3", "운영도 같은 저장소")
        t.ok(!/두 벌/.test(prod.stderr), "운영은 조용함")
      },
      "사본 둘로 설치 — 피어 설치 검사가 실패, 하나면 통과": async (t) => {
        if (t.engine !== "chromium") return
        const app = mkdtempSync(path.join(os.tmpdir(), "kui-copies-"))
        const put = (dir, name, version) => {
          const at = path.join(app, dir, "node_modules", name)
          mkdirSync(at, { recursive: true })
          writeFileSync(
            path.join(at, "package.json"),
            JSON.stringify({ name, version })
          )
        }
        const run = (at) =>
          spawnSync(process.execPath, ["scripts/check-copies.mjs", at], {
            encoding: "utf8",
          })
        try {
          put("", "kriedombu-ui", "1.0.0")
          put("", "@heroui/react", "3.2.6")
          t.eq(run(app).status, 0, "하나")
          put("node_modules/kriedombu-ui", "@heroui/react", "3.2.5")
          const two = run(app)
          t.eq(two.status, 1, "HeroUI 두 벌")
          t.ok(/@heroui\/react ×2/.test(two.stderr), "이름과 수")
          put("node_modules/other", "kriedombu-ui", "1.0.0")
          put("", "other", "1.0.0")
          t.ok(/kriedombu-ui ×2/.test(run(app).stderr), "패키지 두 벌")
          t.eq(run(".").status, 0, "이 레포는 하나씩")
        } finally {
          rmSync(app, { recursive: true, force: true })
        }
      },
    },
  },
]
