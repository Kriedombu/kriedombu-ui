// 63 Tooltip — 명세 50의 테스트 · UC-63
import { openAxe } from "../open-axe.mjs"
import { focus, gone, hydrated, num, openBy, shown } from "../overlay-lib.mjs"
import { ABSENT_MS, WAIT_MS } from "../lib.mjs"

const TIP = '[role="tooltip"]'
const tips = (t) => t.page.locator(TIP).count()
/** 툴팁이 뜨고 들어오는 모션(scale 0.9 + 4px · 0.15초)이 끝나 제자리에 멈출 때까지 */
const tipShown = async (t) => {
  await t.page.locator(TIP).first().waitFor({ timeout: WAIT_MS })
  await t.still(TIP)
}
const tipGone = (t) =>
  t.page.locator(TIP).first().waitFor({ state: "detached", timeout: WAIT_MS })
const at = async (t, id) => {
  const r = await t.rect(`@${id}`)
  return [r.x + r.w / 2, r.y + r.h / 2]
}
/** 키보드로 포커스 — 키를 한 번 누른 뒤라 focus-visible */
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
        // 지연 200은 앱의 setTimeout — 테스트가 쥔 시계로 옮긴다(실제 시간으로 측정하면 부하에서 「200 앞」을 지나 읽는다 · 2026-12-01 webkit)
        await t.openHeld({ theme: "web" })
        await hydrated(t, '[data-testid="described"]')
        await t.page.mouse.move(...(await at(t, "described")))
        await t.tick(199)
        t.eq(await tips(t), 0, "200 앞")
        await t.tick(1)
        await tipShown(t)
        t.eq(await t.css(TIP, "max-width"), "320px", "너비 320까지")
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
        // 떠난 뒤 닫힘은 0.1초 기다림(GRACE) 뒤 — 쥔 시계로
        await t.tick(100)
        await tipGone(t)
      },
      "접은 메뉴 — 0.1초 안 · 오른쪽 8 · 펼친 메뉴는 안 뜸(UC-63-02)": async (
        t
      ) => {
        // 접은 메뉴는 지연 0 — 앱 시간을 옮기지 않고(쥔 시계) 뜨면 「0.1초 안」. 실제 시간 0.1초 뒤 한 번 읽으면 부하에서 그리기가 늦어 실패
        await t.openHeld()
        await hydrated(t, '[data-testid="r0"]')
        await t.page.mouse.move(...(await at(t, "r0")))
        await tipShown(t)
        t.eq(await tips(t), 1, "0.1초 안")
        const a = await t.rect("@r0")
        const p = await t.rect(TIP)
        t.near(p.x - a.right, 8, 1, "오른쪽 8")
        await t.page.mouse.move(...(await at(t, "o0")))
        // 접은 메뉴의 툴팁이 닫히는 기다림(GRACE 100) · 펼친 메뉴의 지연(200)을 다 지나도록
        await t.tick(400)
        await tipGone(t)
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
      "툴팁 위로 옮겨도 닫히지 않음(UC-63-04 · WCAG 1.4.13)": async (t) => {
        // 틈에 머무는 시간 · 닫힘 기다림(GRACE 100)은 앱의 setTimeout — 쥔 시계로 옮긴다(예전에는 실제 시간을 측정해 바쁜 기계에서 세 번까지 다시 측정했다)
        await t.openHeld()
        await hydrated(t, '[data-testid="described"]')
        await t.page.mouse.move(...(await at(t, "described")))
        await t.tick(200)
        await tipShown(t)
        const p = await t.rect(TIP)
        const b = await t.rect("@described")
        // 버튼과 툴팁 사이 틈(offset 3)을 지나간다 — 사람의 손은 틈에 잠깐 머문다
        const x = Math.max(p.x + 10, Math.min(b.x + b.w / 2, p.right - 10))
        await t.page.mouse.move(x, b.y + 2)
        await t.page.mouse.move(x, (p.bottom + b.y) / 2)
        // 틈에서 0.1초 안(앱 시간 90)
        await t.tick(90)
        t.eq(await tips(t), 1, "틈에서")
        await t.page.mouse.move(p.x + p.w / 2, p.y + p.h / 2, { steps: 4 })
        await t.tick(400)
        t.eq(await tips(t), 1, "그대로")
        // 둥근 radius 밖이 아니라 위 여백 가운데
        await t.page.mouse.move(p.x + p.w / 2, p.y + 3)
        await t.tick(300)
        t.eq(await tips(t), 1, "여백 위도")
        await t.page.mouse.move(2, 400)
        await t.tick(100)
        await tipGone(t)
      },
      "포커스 — 바로 열림 · Esc는 툴팁만 · 포커스 그대로 · 떠나면 닫힘(UC-63-05)":
        async (t) => {
          // 포커스로 여는 것은 두 프레임 뒤(requestAnimationFrame) — 쥔 시계로 옮긴다(실제 0.08초 뒤 한 번 보면 부하에서 프레임이 밀려 0)
          await t.openHeld()
          await hydrated(t, '[data-testid="described"]')
          await keyFocus(t, "described")
          // 앱 시간 0.08초 — 지연 200을 거치는 올림이 아니라 「바로」
          await t.tick(80)
          await tipShown(t)
          t.eq(await tips(t), 1, "바로")
          await t.page.keyboard.press("Escape")
          await tipGone(t)
          t.eq(await focus(t), "described", "포커스 그대로")
          await t.page.keyboard.press("Tab")
          t.eq(await focus(t), "named", "다음 버튼")
          // 다음 버튼의 툴팁만 — 앞의 것은 닫힘(다음 것이 열리는 두 프레임을 지나도록)
          await t.tick(100)
          t.ok((await tips(t)) <= 1, "하나")
          t.ok(
            !/이번 달에 남은/.test(
              await t.page
                .locator(TIP)
                .allInnerTexts()
                .then((a) => a.join())
            ),
            "떠난 버튼의 툴팁은 닫힘"
          )
        },
      "뜨기 전에 닫음(Esc · 누름) — 미뤄 둔 포커스 열기가 뒤에 다시 열지 않음(D10 ⑤)":
        async (t) => {
          // 포커스로 여는 것은 두 프레임 뒤 — 그 사이의 닫힘이 미뤄 둔 열기를 지우지 않으면 닫은 뒤에 떴다
          // (79 stepper 「잘린 단계는 Tab」 — Esc로 닫은 뒤 앞 포커스의 열기가 다시 엶 · 크로미움 부하 40벌에 1 · 2026-12-03).
          // 지연 주입: 쥔 시계라 프레임(requestAnimationFrame)이 t.tick 전에는 돌지 않는다 — 포커스 뒤 프레임을 넘기기 전에 닫는다
          for (const how of ["Escape", "누름"]) {
            await t.openHeld()
            await hydrated(t, '[data-testid="described"]')
            // 위치는 포커스 전에 읽는다 — 포커스 뒤에는 프레임을 넘기지 않으므로
            const xy = await at(t, "described")
            await keyFocus(t, "described")
            if (how === "Escape") await t.page.keyboard.press("Escape")
            else {
              await t.page.mouse.move(...xy)
              await t.page.mouse.down()
              await t.page.mouse.up()
            }
            // 템플릿 여럿 · 올림 지연(200) 앞까지
            await t.tick(150)
            const late = await t.page
              .locator(TIP)
              .first()
              .waitFor({ timeout: ABSENT_MS })
              .then(
                () => true,
                () => false
              )
            t.eq(late, false, `${how} 뒤 다시 뜨지 않음`)
            // 웹킷은 누른 버튼에 포커스를 두지 않는다(엔진 동작) — 포커스는 Esc 쪽만 검사한다
            if (how === "Escape")
              t.eq(await focus(t), "described", "Esc 뒤 포커스 그대로")
          }
        },
      "포커스로 연 툴팁이 있는데 다른 버튼에 올림 — 앞의 것이 닫혀 하나(05 50 63 동작)":
        async (t) => {
          await t.open()
          await hydrated(t, '[data-testid="side-top"]')
          await keyFocus(t, "described")
          await tipShown(t)
          await t.page.mouse.move(...(await at(t, "side-bottom")))
          await t.page.waitForFunction(() =>
            [...document.querySelectorAll('[role="tooltip"]')].some((e) =>
              /bottom 위치/.test(e.textContent)
            )
          )
          await t.wait(150)
          t.eq(await tips(t), 1, "하나")
        },
      "마우스로 연 툴팁도 Esc로 닫힘 — 아래 다이얼로그에 전달하지 않음": async (
        t
      ) => {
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
          "다이얼로그는 그대로"
        )
        await t.page.keyboard.press("Escape")
        await gone(t, "form-dialog")
      },
      "가려진 연 버튼의 툴팁 — 마우스로 연 채 단축키로 드로어를 열면 곧바로 닫히고 첫 Esc는 드로어가 받음":
        async (t) => {
          // 닫힘 기다림(100)은 앱 타이머 — 시계를 쥐어 기다림으로 닫히는 길을 막는다(가려짐으로만 닫혀야 함)
          await t.openHeld()
          await hydrated(t, '[data-testid="search-open"]')
          await t.page.mouse.move(...(await at(t, "search-open")))
          await t.tick(200)
          await tipShown(t)
          // 마우스는 그대로 — 단축키로 드로어(모달 — 밖은 inert)
          await t.page.keyboard.press("/")
          await shown(t, "drawer")
          t.eq(await tips(t), 0, "가려진 버튼의 툴팁 없음")
          await t.page.keyboard.press("Escape")
          await gone(t, "drawer")
        },
      "스크롤되는 사이드바의 아래쪽 항목 — 다음 프레임에 열림(UC-63-06)":
        async (t) => {
          await t.open()
          await hydrated(t, '[data-testid="r11"]')
          // 웹킷은 Tab이 링크를 건너뛴다 — 아래쪽 항목에 바로 포커스를 주어 막대가 스크롤되게 한다
          await t.page.locator('[data-testid="rail"]').evaluate((e) => {
            e.scrollTop = 0
          })
          await keyFocus(t, "r11")
          t.eq(await focus(t), "r11", "아래쪽 항목")
          await tipShown(t)
          // 들어오는 모션(scale 0.9 + 4px · 0.15초)과 막대 스크롤이 끝난 뒤의 위치
          const a = await t.box("@r11")
          const p = await t.box(TIP)
          t.ok(Math.abs(p.y + p.h / 2 - (a.y + a.h / 2)) < 2, "옆에 붙음")
        },
      "늦게 온 스크롤 — 포커스로 연 툴팁이 닫힌 채 남지 않고 스크롤 뒤 버튼 옆에 다시 뜸(UC-63-06)":
        async (t) => {
          await t.page.setViewportSize({ width: 1280, height: 800 })
          // 지연 주입: 포커스가 건 문서 스크롤이 두 프레임보다 늦게 오는 패턴(부하 걸린 리눅스 webkit — 리눅스 기계 9fd15b84e36d UC-63-10 · 결정 143)을
          // 툴팁이 뜬 뒤의 스크롤 10px로 일으킨다. react-aria는 열린 동안 트리거 둘레의 스크롤이면 닫는다(useCloseOnScroll)
          await t.open()
          await hydrated(t, '[data-testid="long"]')
          await keyFocus(t, "long")
          await tipShown(t)
          // 스크롤 사건이 처리될 때까지 — 닫기 · 다시 열기(두 프레임)는 그 뒤. 부하에서는 닫기가 그려지기 전에 다시 열기가 와
          // React가 한 번에 처리해 요소가 그대로 남을 수 있다(리눅스 기계 firefox 1/60) — 「새 요소」가 아니라 「떠 있음」을 검사한다
          const moved = await t.page.evaluate(
            () =>
              new Promise((done) => {
                const y = scrollY
                addEventListener("scroll", () => done(scrollY !== y), {
                  once: true,
                })
                const room =
                  document.documentElement.scrollHeight - innerHeight - scrollY
                window.scrollBy(0, room > 10 ? 10 : -10)
              })
          )
          t.ok(moved, "문서가 굴렀음")
          // 다시 여는 일은 스크롤 뒤 두 프레임 — 넉넉히 돌린 뒤 떠 있어야 한다(옛 패턴은 닫힌 채)
          await t.frames(6)
          await tipShown(t)
          t.eq(await focus(t), "long", "포커스는 그대로")
          const a = await t.box("@long")
          const p = await t.box(TIP)
          const gap = Math.min(
            Math.abs(a.y - p.bottom),
            Math.abs(p.y - a.bottom)
          )
          t.ok(Math.abs(gap - 3) < 2, `버튼 옆에 붙음(틈 ${gap})`)
        },
      "휠로 버튼을 화면 밖까지 굴림 — 다시 뜨지 않음(UC-63-06)": async (t) => {
        // 낮은 화면 — 문서를 굴려 버튼을 화면 밖으로 보낼 자리가 있게
        await t.page.setViewportSize({ width: 1280, height: 400 })
        await t.open()
        await hydrated(t, '[data-testid="long"]')
        await keyFocus(t, "long")
        await tipShown(t)
        const out = await t.page.evaluate(() => {
          const el = document.querySelector('[data-testid="long"]')
          const r = el.getBoundingClientRect()
          const room =
            document.documentElement.scrollHeight - innerHeight - scrollY
          // 버튼 아래가 화면 위로 지나가게 내리거나, 모자라면 버튼 위가 화면 아래로 가게 올린다
          window.scrollBy(
            0,
            room >= r.bottom + 1 ? r.bottom + 1 : -(innerHeight - r.top + 1)
          )
          const n = el.getBoundingClientRect()
          return n.bottom <= 0 || n.top >= innerHeight
        })
        t.ok(out, "버튼이 화면 밖")
        await tipGone(t)
        // 다시 여는 일은 스크롤 뒤 두 프레임 — 그보다 넉넉히 프레임을 돌린 뒤에도 없음
        await t.frames(6)
        t.eq(await tips(t), 0, "화면 밖 버튼의 툴팁")
        t.eq(await focus(t), "long", "포커스는 그대로")
      },
      "터치 — 뜨지 않고 버튼의 일만(UC-63-07)": Object.assign(
        async (t) => {
          await t.open()
          await hydrated(t, '[data-testid="described"]')
          await t.$("@described").tap()
          await t.wait(500)
          t.eq(await tips(t), 0, "누름")
          t.eq(await num(t, "pressed"), "1", "버튼의 일")
        },
        { context: { hasTouch: true, viewport: { width: 400, height: 800 } } }
      ),
      "이름과 다른 설명은 설명 · 같은 글은 이어 읽지 않음(UC-63-08)": async (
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
      "꺼진 툴팁 · 잘린 글만(UC-63-09)": async (t) => {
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
          // 들어오는 동안(scale 0.9)은 너비가 작아 「320까지」가 맞아 버린다 — 다 들어온 뒤의 상자
          const p = await t.box(TIP)
          t.ok(p.w <= 320.5, `${w} 너비`)
          t.ok(p.x >= 0 && p.right <= w, `${w} 화면 안`)
          t.eq(await t.overflow(), 0, `${w} 넘침`)
        }
      },
      "동작 줄이기 · 스코프 · 다크(UC-63-11)": async (t) => {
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
          "모션"
        )
        await t.page.keyboard.press("Escape")
        await tipGone(t)
      },
      "툴팁 단 버튼으로 다이얼로그를 엶 — 다이얼로그 위에 남지 않음 · 돌아와 다시 뜬 툴팁은 Esc로(UC-63-12)":
        async (t) => {
          await t.open()
          await hydrated(t, '[data-testid="open-dialog"]')
          await keyFocus(t, "open-dialog")
          await tipShown(t)
          await t.page.keyboard.press("Enter")
          await t.page.locator('[data-slot="confirm-dialog"]').waitFor()
          await tipGone(t)
          await t.page.keyboard.press("Tab")
          // 포커스가 건 스크롤이 멈출 때까지(웹킷 · 파이어폭스는 다음 프레임에 굴림 — check:test-waits ⑪)
          await t.still(":focus", { frames: 3 })
          await t.page.keyboard.press("Enter")
          await gone(t, "confirm-dialog")
          await t.wait(300)
          if (await tips(t)) {
            const p = await t.rect(TIP)
            t.ok(p.h > 0, "다시 뜸")
            await t.page.keyboard.press("Escape")
            await tipGone(t)
          }
          t.eq(await focus(t), "open-dialog", "포커스")
        },
      "열린 채 axe": openAxe(async (t) => {
        await hydrated(t, '[data-testid="described"]')
        await keyFocus(t, "described")
        await tipShown(t)
      }),
    },
  },
]
