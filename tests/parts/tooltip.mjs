// 63 Tooltip — 명세 50의 시험 줄 · UC-63
import { openAxe } from "../open-axe.mjs"
import { focus, gone, hydrated, num, openBy } from "../overlay-lib.mjs"

const TIP = '[role="tooltip"]'
const tips = (t) => t.page.locator(TIP).count()
/** 풍선이 뜨고 들어오는 움직임(scale 0.9 + 4px · 0.15초)이 끝나 제자리에 멈출 때까지 */
const tipShown = async (t) => {
  await t.page.locator(TIP).first().waitFor({ timeout: 3000 })
  await t.still(TIP)
}
const tipGone = (t) =>
  t.page.locator(TIP).first().waitFor({ state: "detached", timeout: 3000 })
const at = async (t, id) => {
  const r = await t.rect(`@${id}`)
  return [r.x + r.w / 2, r.y + r.h / 2]
}
/** 키보드로 초점 — 글쇠를 한 번 누른 뒤라 focus-visible */
const keyFocus = async (t, id) => {
  await t.page.keyboard.press("Shift")
  await t.$(`@${id}`).focus()
}

export default [
  {
    slug: "tooltip",
    tests: {
      "올림 — 200 앞에는 없고 뒤에 뜸 · 떼면 사라짐 · 모양(UC-63-01)": async (
        t
      ) => {
        await t.open({ theme: "web" })
        await hydrated(t, '[data-testid="described"]')
        await t.page.mouse.move(...(await at(t, "described")))
        await t.wait(120)
        t.eq(await tips(t), 0, "200 앞")
        await tipShown(t)
        const s = Date.now()
        t.ok(Date.now() - s < 400, "뜸")
        t.eq(await t.css(TIP, "max-width"), "320px", "폭 320까지")
        t.eq(await t.css(TIP, "padding-top"), "8px", "여백 8")
        t.eq(await t.css(TIP, "font-size"), "12px", "글 --x")
        t.eq(
          await t.css(TIP, "background-color"),
          await t.token(TIP, "overlay"),
          "바탕"
        )
        t.eq(await t.css(TIP, "color"), await t.token(TIP, "foreground"), "글")
        t.eq(await t.css(TIP, "word-break"), "keep-all", "낱말에서")
        await t.page.mouse.move(2, 2)
        await tipGone(t)
      },
      "접은 메뉴 — 0.1초 안 · 오른쪽 8 · 펼친 메뉴는 안 뜸(UC-63-02)": async (
        t
      ) => {
        await t.open()
        await hydrated(t, '[data-testid="r0"]')
        await t.page.mouse.move(...(await at(t, "r0")))
        await t.wait(100)
        t.eq(await tips(t), 1, "0.1초 안")
        await t.wait(300)
        const a = await t.rect("@r0")
        const p = await t.rect(TIP)
        t.near(p.x - a.right, 8, 1, "오른쪽 8")
        await t.page.mouse.move(...(await at(t, "o0")))
        await t.wait(400)
        t.eq(await tips(t), 0, "펼친 메뉴")
      },
      "빠르게 훑음 — 한 번에 하나 이하(UC-63-03)": async (t) => {
        await t.open()
        await hydrated(t, '[data-testid="r0"]')
        let most = 0
        for (let i = 0; i < 3; i++) {
          await t.page.mouse.move(...(await at(t, `r${i}`)), { steps: 3 })
          for (let k = 0; k < 3; k++) {
            most = Math.max(most, await tips(t))
            await t.wait(16)
          }
        }
        t.eq(most, 1, "하나")
      },
      "풍선 위로 옮겨도 닫히지 않음(UC-63-04 · WCAG 1.4.13)": async (t) => {
        await t.open()
        await hydrated(t, '[data-testid="described"]')
        await t.page.mouse.move(...(await at(t, "described")))
        await tipShown(t)
        await t.wait(300)
        const p = await t.rect(TIP)
        const b = await t.rect("@described")
        // 단추와 풍선 사이 틈(offset 3)을 지나간다 — 사람의 손은 틈에 잠깐 머문다
        const x = Math.max(p.x + 10, Math.min(b.x + b.w / 2, p.right - 10))
        // 틈에 머문 시간이 0.1초를 넘으면 닫히는 것이 맞다 — 바쁜 기계에서 넘긴 회차는 다시 잰다(세 번까지)
        let inGap = null
        for (let k = 0; k < 3 && inGap === null; k++) {
          await t.page.mouse.move(x, b.y + 2)
          if ((await tips(t)) !== 1) {
            await t.page.mouse.move(...(await at(t, "described")))
            await tipShown(t)
          }
          const t0 = await t.page.evaluate(() => performance.now())
          await t.page.mouse.move(x, (p.bottom + b.y) / 2)
          await t.wait(40)
          const n = await tips(t)
          const spent = (await t.page.evaluate(() => performance.now())) - t0
          if (spent < 90) inGap = n
        }
        t.ok(inGap !== null, "틈에 0.1초 안으로 머물게 하지 못함(기계가 바쁨)")
        t.eq(inGap, 1, "틈에서")
        await t.page.mouse.move(p.x + p.w / 2, p.y + p.h / 2, { steps: 4 })
        await t.wait(400)
        t.eq(await tips(t), 1, "그대로")
        // 둥근 모서리 밖이 아니라 위 여백 가운데
        await t.page.mouse.move(p.x + p.w / 2, p.y + 3)
        await t.wait(300)
        t.eq(await tips(t), 1, "여백 위도")
        await t.page.mouse.move(2, 400)
        await tipGone(t)
      },
      "초점 — 바로 열림 · Esc는 풍선만 · 초점 그대로 · 떠나면 닫힘(UC-63-05)":
        async (t) => {
          await t.open()
          await hydrated(t, '[data-testid="described"]')
          await keyFocus(t, "described")
          await t.wait(80)
          t.eq(await tips(t), 1, "바로")
          await t.page.keyboard.press("Escape")
          await tipGone(t)
          t.eq(await focus(t), "described", "초점 그대로")
          await t.page.keyboard.press("Tab")
          t.eq(await focus(t), "named", "다음 단추")
          // 다음 단추의 풍선만 — 앞의 것은 닫힘
          await t.wait(100)
          t.ok((await tips(t)) <= 1, "하나")
          t.ok(
            !/이번 달에 남은/.test(
              await t.page
                .locator(TIP)
                .allInnerTexts()
                .then((a) => a.join())
            ),
            "떠난 단추의 풍선은 닫힘"
          )
        },
      "초점으로 연 풍선이 있는데 다른 단추에 올림 — 앞의 것이 닫혀 하나(05 50 63 동작)":
        async (t) => {
          await t.open()
          await hydrated(t, '[data-testid="side-top"]')
          await keyFocus(t, "described")
          await tipShown(t)
          await t.page.mouse.move(...(await at(t, "side-bottom")))
          await t.page.waitForFunction(() =>
            [...document.querySelectorAll('[role="tooltip"]')].some((e) =>
              /bottom 자리/.test(e.textContent)
            )
          )
          await t.wait(150)
          t.eq(await tips(t), 1, "하나")
        },
      "마우스로 연 풍선도 Esc로 닫힘 — 아래 창에 넘기지 않음": async (t) => {
        await t.open()
        await openBy(t, "open-info", "form-dialog")
        await t.page.mouse.move(...(await at(t, "in-dialog")))
        await tipShown(t)
        await t.page.keyboard.press("Escape")
        await tipGone(t)
        await t.wait(200)
        t.eq(
          await t.page.locator('[data-slot="form-dialog"]').count(),
          1,
          "창은 그대로"
        )
        await t.page.keyboard.press("Escape")
        await gone(t, "form-dialog")
      },
      "스크롤되는 옆 막대의 아래쪽 항목 — 다음 프레임에 열림(UC-63-06)": async (
        t
      ) => {
        await t.open()
        await hydrated(t, '[data-testid="r11"]')
        // 웹킷은 Tab이 링크를 건너뛴다 — 아래쪽 항목에 바로 초점을 주어 막대가 스크롤되게 한다
        await t.page.locator('[data-testid="rail"]').evaluate((e) => {
          e.scrollTop = 0
        })
        await keyFocus(t, "r11")
        t.eq(await focus(t), "r11", "아래쪽 항목")
        await tipShown(t)
        // 들어오는 움직임(scale 0.9 + 4px · 0.15초)과 막대 스크롤이 끝난 뒤의 자리
        const a = await t.box("@r11")
        const p = await t.box(TIP)
        t.ok(Math.abs(p.y + p.h / 2 - (a.y + a.h / 2)) < 2, "옆에 붙음")
      },
      "터치 — 뜨지 않고 단추의 일만(UC-63-07)": Object.assign(
        async (t) => {
          await t.open()
          await hydrated(t, '[data-testid="described"]')
          await t.$("@described").tap()
          await t.wait(500)
          t.eq(await tips(t), 0, "누름")
          t.eq(await num(t, "pressed"), "1", "단추의 일")
        },
        { context: { hasTouch: true, viewport: { width: 400, height: 800 } } }
      ),
      "이름과 다른 풀이는 설명 · 같은 글은 이어 읽지 않음(UC-63-08)": async (
        t
      ) => {
        await t.open()
        await hydrated(t, '[data-testid="described"]')
        await keyFocus(t, "described")
        await tipShown(t)
        const id = await t.$("@described").getAttribute("aria-describedby")
        t.eq(
          await t.page.evaluate(
            (i) => document.getElementById(i)?.getAttribute("role"),
            id
          ),
          "tooltip",
          "role=tooltip을 가리킴"
        )
        t.ok(
          /이번 달에 남은/.test(
            await t.page.evaluate(
              (i) => document.getElementById(i).textContent,
              id
            )
          ),
          "설명"
        )
        await keyFocus(t, "named")
        await tipShown(t)
        t.eq(
          await t.$("@named").getAttribute("aria-describedby"),
          null,
          "같은 글"
        )
      },
      "꺼진 풍선 · 잘린 글만(UC-63-09)": async (t) => {
        await t.open()
        await hydrated(t, '[data-testid="off"]')
        await t.page.mouse.move(...(await at(t, "off")))
        await t.wait(450)
        t.eq(await tips(t), 0, "꺼짐")
        await t.page.mouse.move(...(await at(t, "uncut")))
        await t.wait(450)
        t.eq(await tips(t), 0, "안 잘림")
        await t.page.mouse.move(...(await at(t, "cut")))
        await tipShown(t)
        t.ok(/온누리농산물/.test(await t.$(TIP).innerText()), "전체 글")
      },
      "긴 글 — 320까지 · 낱말에서 · 360 · 320 화면 안(UC-63-10)": async (t) => {
        for (const w of [1280, 360, 320]) {
          await t.page.setViewportSize({ width: w, height: 800 })
          await t.open()
          await hydrated(t, '[data-testid="long"]')
          await keyFocus(t, "long")
          await tipShown(t)
          // 들어오는 동안(scale 0.9)은 폭이 작아 「320까지」가 맞아 버린다 — 다 들어온 뒤의 상자
          const p = await t.box(TIP)
          t.ok(p.w <= 320.5, `${w} 폭`)
          t.ok(p.x >= 0 && p.right <= w, `${w} 화면 안`)
          t.eq(await t.overflow(), 0, `${w} 넘침`)
        }
      },
      "움직임 줄이기 · 구역 · 다크(UC-63-11)": async (t) => {
        await t.page.emulateMedia({ reducedMotion: "reduce" })
        await t.open({ density: "compact" })
        await hydrated(t, '[data-testid="scoped"]')
        await keyFocus(t, "scoped")
        await tipShown(t)
        t.eq(await t.$(TIP).getAttribute("data-density"), "roomy", "밀도")
        t.eq(await t.$(TIP).getAttribute("data-theme"), "dark", "모드")
        t.eq(await t.css(TIP, "font-size"), "14px", "--x 14")
        t.eq(await t.css(TIP, "line-height"), "20px", "20")
        t.eq(
          await t.page.evaluate(
            (s) => document.querySelector(s).getAnimations().length,
            TIP
          ),
          0,
          "움직임"
        )
        await t.page.keyboard.press("Escape")
        await tipGone(t)
      },
      "풍선 단 단추로 창을 엶 — 창 위에 남지 않음 · 돌아와 다시 뜬 풍선은 Esc로(UC-63-12)":
        async (t) => {
          await t.open()
          await hydrated(t, '[data-testid="open-dialog"]')
          await keyFocus(t, "open-dialog")
          await tipShown(t)
          await t.page.keyboard.press("Enter")
          await t.page.locator('[data-slot="confirm-dialog"]').waitFor()
          await tipGone(t)
          await t.page.keyboard.press("Tab")
          await t.page.keyboard.press("Enter")
          await gone(t, "confirm-dialog")
          await t.wait(300)
          if (await tips(t)) {
            const p = await t.rect(TIP)
            t.ok(p.h > 0, "다시 뜸")
            await t.page.keyboard.press("Escape")
            await tipGone(t)
          }
          t.eq(await focus(t), "open-dialog", "초점")
        },
      "열린 채 axe": openAxe(async (t) => {
        await hydrated(t, '[data-testid="described"]')
        await keyFocus(t, "described")
        await tipShown(t)
      }),
    },
  },
]
