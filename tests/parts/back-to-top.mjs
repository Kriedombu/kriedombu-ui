// 10 BackToTop — 명세 10의 테스트 케이스 · UC-10
import { WAIT_MS } from "../lib.mjs"

const BTT = '[data-slot="back-to-top"]'
const BTN = `${BTT} button`
const y = (t) => t.page.evaluate(() => window.scrollY)
const to = async (t, n) => {
  await t.page.evaluate(
    (v) => window.scrollTo({ top: v, behavior: "instant" }),
    n
  )
  await t.wait(150)
}
const count = (t) => t.page.locator(BTT).count()
const down = async (t) => {
  await t.open()
  await to(t, 2200)
  await t.page.locator(BTN).waitFor()
  // 누르기 전에 스크롤이 멈춘 위치에서
  await t.scrolledTo(null)
}
const mainFocused = (t) =>
  t.page.evaluate(() => document.activeElement?.id === "main")
const top = async (t) => {
  for (let i = 0; i < 100 && (await y(t)) > 0; i++) await t.wait(50)
  return y(t)
}
/** 스크롤이 멈출 때까지 */
const settled = async (t) => {
  let last = -1
  for (let i = 0; i < 40; i++) {
    const n = await y(t)
    if (n === last) return n
    last = n
    await t.wait(400)
  }
  return last
}

export default {
  slug: "back-to-top",
  tests: {
    "한 화면까지는 요소가 없고 1px 더 내리면 오른쪽 아래 16": async (t) => {
      await t.open()
      t.eq(await count(t), 0, "맨 위")
      await to(t, 900)
      t.eq([await y(t), await count(t)], [900, 0], "한 화면")
      await to(t, 901)
      t.eq(await count(t), 1, "1px 더")
      await t.wait(80)
      const r = await t.rect(BTN)
      const [w, h] = await t.page.evaluate(() => [
        document.documentElement.clientWidth,
        window.innerHeight,
      ])
      t.near(w - r.right, 16, 0.5, "오른쪽")
      t.near(h - r.bottom, 16, 0.5, "아래")
      await to(t, 0)
      t.eq(await count(t), 0, "다시 맨 위")
    },
    "모양 — 정사각 · radius --c-r · 선 border · 바탕 surface · 레이어 30 · 그림자":
      async (t) => {
        for (const [d, h, r] of [
          ["compact", 32, "6px"],
          ["regular", 40, "8px"],
          ["roomy", 48, "12px"],
        ])
          for (const mode of ["light", "dark"]) {
            await t.open({ density: d, mode, radius: "up", theme: "web" })
            await to(t, 2200)
            await t.page.locator(BTN).waitFor()
            const b = await t.rect(BTN)
            t.eq([b.w, b.h], [h, h], `${d} 크기`)
            t.eq(await t.css(BTN, "border-top-left-radius"), r, `${d} radius`)
            t.eq(
              await t.css(BTN, "border-top-color"),
              await t.token(BTN, "border"),
              `${d} ${mode} 선`
            )
            t.eq(
              await t.css(BTN, "background-color"),
              await t.token(BTN, "surface"),
              `${d} ${mode} 바탕`
            )
            t.eq(await t.css(BTT, "z-index"), "30", "레이어")
            t.ok(/0px 2px 8px/.test(await t.css(BTN, "box-shadow")), "그림자")
          }
      },
    "누르면 맨 위 · 포커스는 본문 · 가는 중 사라지지 않음 · 끝나면 사라짐":
      async (t) => {
        await down(t)
        await t.page.evaluate(() => {
          window.__seen = []
          window.addEventListener("scroll", () => {
            if (window.scrollY > 0)
              window.__seen.push(
                Boolean(document.querySelector('[data-slot="back-to-top"]'))
              )
          })
        })
        await t.$(BTN).click()
        t.ok(await mainFocused(t), "포커스")
        t.eq(await top(t), 0, "맨 위")
        await t.page.locator(BTT).waitFor({ state: "detached" })
        const seen = await t.page.evaluate(() => window.__seen)
        t.ok(seen.length > 1, "부드러운 스크롤")
        t.ok(seen.every(Boolean), "가는 중 사라짐")
      },
    "키보드 — Enter · Space 뒤 첫 Tab이 본문 첫 요소": async (t) => {
      for (const key of ["Enter", "Space"]) {
        await down(t)
        await t.$(BTN).focus()
        await t.page.keyboard.press(key)
        t.eq(await top(t), 0, `${key} 맨 위`)
        await t.page.keyboard.press("Tab")
        t.eq(await t.focused(), "first", `${key} 첫 Tab`)
      }
    },
    "덜 가고 멈추면 200ms 뒤 한 번 더 · 최대 2번(scrollend 없이)": async (
      t
    ) => {
      await down(t)
      // 부드러운 스크롤이 22에서 멈춘 것처럼
      await t.page.evaluate(() => {
        const real = window.scrollTo.bind(window)
        window.__calls = []
        window.scrollTo = (o) => {
          window.__calls.push([o.behavior, performance.now()])
          real({
            top: o.behavior === "smooth" ? 22 : o.top,
            behavior: "instant",
          })
        }
      })
      await t.$(BTN).click()
      t.eq(await top(t), 0, "맨 위")
      const calls = await t.page.evaluate(() => window.__calls)
      t.eq(
        calls.map((c) => c[0]),
        ["smooth", "instant"],
        "한 번 더"
      )
      t.ok(calls[1][1] - calls[0][1] >= 195, "200 조용한 뒤")
      // 끝내 못 가면 두 번까지
      await down(t)
      await t.page.evaluate(() => {
        const real = window.scrollTo.bind(window)
        window.__calls = []
        let n = 30
        window.scrollTo = (o) => {
          window.__calls.push(o.behavior)
          real({ top: --n, behavior: "instant" })
        }
      })
      await t.$(BTN).click()
      await t.page.locator(BTT).waitFor({ state: "detached" })
      await t.wait(600)
      t.eq(
        await t.page.evaluate(() => window.__calls),
        ["smooth", "instant", "instant"],
        "최대 2번"
      )
    },
    "휠 · 방향키 · 페이지 키 · 터치 — 가는 중이면 그 자리에서 그만둠": async (
      t
    ) => {
      for (const how of ["wheel", "ArrowDown", "PageDown", "touchstart"]) {
        await t.open()
        await to(t, 3000)
        await t.page.locator(BTN).waitFor()
        await t.scrolledTo(null)
        // 부드러운 스크롤이 시작되자마자 화면 안에서 넘겨받는다
        await t.page.evaluate((h) => {
          const go = () => {
            if (window.scrollY >= 2995) return
            window.removeEventListener("scroll", go)
            window.dispatchEvent(
              h === "wheel"
                ? new WheelEvent("wheel", { deltaY: 1 })
                : h === "touchstart"
                  ? new Event("touchstart")
                  : new KeyboardEvent("keydown", { key: h })
            )
          }
          window.addEventListener("scroll", go)
        }, how)
        await t.$(BTN).click()
        const at = await settled(t)
        t.ok(at > 30, `${how} 멈춘 위치 ${at}`)
      }
    },
    "동작 줄이기 — 바로": Object.assign(
      async (t) => {
        await down(t)
        await t.$(BTN).click()
        t.eq(await y(t), 0, "바로 맨 위")
        t.ok(await mainFocused(t), "포커스")
      },
      { context: { reducedMotion: "reduce" } }
    ),
    "두 번 빠르게 · 동작 줄이기 — 버튼이 바로 사라져도 두 번째 클릭은 아래 본문에 닿지 않음 · 포커스는 본문(UC-10-14 · 결정 186)":
      Object.assign(
        async (t) => {
          // 동작 줄이기면 첫 클릭에 바로 맨 위 → 버튼이 문서에서 빠진다 → 같은 위치 두 번째 클릭이 그 아래 본문에 떨어진다(고스트 클릭).
          // 쥔 시계라 두 클릭 사이 performance.now가 0 — 부하로 사이가 늘어도 같은 연속 클릭(components/behavior/ghost-click.ts)
          await t.openHeld()
          await to(t, 2200)
          await t.page.locator(BTN).waitFor()
          const b = await t.page.locator(BTN).boundingBox()
          const [x, cy] = [b.x + b.width / 2, b.y + b.height / 2]
          await t.page.mouse.move(x, cy)
          await t.page.mouse.down({ clickCount: 1 })
          await t.page.mouse.up({ clickCount: 1 })
          await t.page.locator(BTT).waitFor({ state: "detached" })
          t.eq(await y(t), 0, "바로 맨 위")
          await t.page.evaluate(() => {
            window.__ghostHits = 0
            document.addEventListener("pointerdown", () => window.__ghostHits++)
          })
          await t.page.mouse.down({ clickCount: 2 })
          await t.page.mouse.up({ clickCount: 2 })
          t.eq(
            await t.page.evaluate(() => window.__ghostHits),
            0,
            "둘째 누름이 문서에 닿지 않음"
          )
          t.ok(await mainFocused(t), "포커스는 본문")
        },
        { context: { reducedMotion: "reduce" } }
      ),
    "두 번 빠르게 — 맨 위 · 포커스는 본문": async (t) => {
      await down(t)
      // 첫 클릭의 부드러운 스크롤이 맨 위에 닿으면 버튼이 사라진다(BackToTop — 실제 시간의 스크롤 · 쥔 시계 밖). Playwright 두 클릭 사이가
      // 부하에서 늘면 두 번째 클릭이 사라진 버튼 아래의 본문에 닿아 포커스를 옮겼다(DOUBLE_GAP=1500 옛 패턴 「포커스」 실패) — 두 클릭을 페이지 안 한 번에(사이 0)
      await t.$(BTN).evaluate((b) => {
        b.click()
        b.click()
      })
      t.eq(await top(t), 0, "맨 위")
      t.ok(await mainFocused(t), "포커스")
    },
    "토스트 · 하단 바 위로 8 비킴 · 사라지면 내려옴 · 다른 세로 줄은 비키지 않음":
      async (t) => {
        const add = (name, css) =>
          t.page.evaluate(
            ([n, c]) => {
              const d = document.createElement("div")
              if (n === "toast") d.dataset.slot = "toast"
              else d.dataset.floatAvoid = ""
              d.dataset.testid = "float"
              d.style.cssText = `position:fixed;${c}`
              d.textContent = "x"
              document.body.append(d)
            },
            [name, css]
          )
        const clear = () =>
          t.page.evaluate(() =>
            document.querySelector('[data-testid="float"]').remove()
          )
        for (const w of [1280, 360]) {
          await t.page.setViewportSize({ width: w, height: 900 })
          await down(t)
          const gap = async () => {
            await t.wait(700)
            return (await t.rect("@float")).y - (await t.rect(BTN)).bottom
          }
          const floor = async (what) => {
            await t.wait(700)
            const r = await t.rect(BTN)
            t.near(900 - r.bottom, 16, 0.6, `${w} ${what}`)
          }
          await add("toast", "right:16px;bottom:16px;width:200px;height:60px")
          t.near(await gap(), 8, 1, `${w} 토스트`)
          await clear()
          await floor("토스트가 사라진 뒤")
          await add("bar", "left:0;right:0;bottom:0;height:72px")
          t.near(await gap(), 8, 1, `${w} 하단 바`)
          await clear()
          await add("bar", "left:0;width:40px;bottom:0;height:72px")
          await floor("다른 세로 줄")
          await clear()
        }
      },
    "들어오며 움직인 것은 450 뒤 다시 잼": async (t) => {
      // 다시 측정하는 AGAIN_MS 450(setTimeout) · 측정(requestAnimationFrame) · 토스트가 올라오는 0.2초 — 쥔 시계로(실제 시간 1초로 검사하면 부하에서 다시 측정이 늦어 버튼이 토스트 밑에 남았다)
      await t.openHeld()
      await to(t, 2200)
      await t.page.locator(BTN).waitFor()
      await t.scrolledTo(null)
      await t.page.evaluate(() => {
        const d = document.createElement("div")
        d.dataset.slot = "toast"
        d.dataset.testid = "late"
        d.style.cssText =
          "position:fixed;right:16px;bottom:-200px;width:200px;height:60px"
        d.textContent = "x"
        document.body.append(d)
        setTimeout(() => (d.style.bottom = "16px"), 200)
      })
      await t.tick(1000)
      // 다시 측정한 위치가 그려질 때까지
      await t.page
        .waitForFunction(
          (b) => {
            const late = document.querySelector('[data-testid="late"]')
            const btn = document.querySelector(b)
            if (!late || !btn) return false
            const g =
              late.getBoundingClientRect().y -
              btn.getBoundingClientRect().bottom
            return Math.abs(g - 8) <= 1
          },
          BTN,
          { timeout: WAIT_MS }
        )
        .catch(() => {})
      const gap = (await t.rect("@late")).y - (await t.rect(BTN)).bottom
      t.near(gap, 8, 1, "늦게 온 토스트")
    },
    "다이얼로그가 열리면 숨기고 닫으면 다시 · 토스트만이면 남음": async (t) => {
      await down(t)
      await t.page.evaluate(() => {
        document.documentElement.dataset.kuiOverlay = ""
      })
      await t.page.locator(BTT).waitFor({ state: "detached" })
      // 자리도 비운다
      await t.page.waitForFunction(
        () => !document.documentElement.style.getPropertyValue("--btt-reach")
      )
      await t.page.evaluate(() => {
        delete document.documentElement.dataset.kuiOverlay
      })
      await t.page.locator(BTN).waitFor()
      await t.page.evaluate(() => {
        const d = document.createElement("div")
        d.dataset.slot = "toast"
        d.setAttribute("role", "alertdialog")
        d.style.cssText = "position:fixed;right:16px;bottom:16px;width:200px"
        d.textContent = "x"
        document.body.append(d)
      })
      await t.wait(600)
      t.eq(await count(t), 1, "토스트만")
    },
    "Tab 포커스가 버튼 밑에 숨지 않음 · 문서 끝(본문 뒤)": async (t) => {
      await t.page.setViewportSize({ width: 360, height: 700 })
      await down(t)
      t.eq(
        await t.page.evaluate(() =>
          document.documentElement.style.getPropertyValue("--btt-reach")
        ),
        "56px",
        "--btt-reach = 16 + 32 + 8"
      )
      t.ok(
        await t.page.evaluate(
          () =>
            document
              .querySelector("main")
              .compareDocumentPosition(
                document.querySelector('[data-slot="back-to-top"]')
              ) & Node.DOCUMENT_POSITION_FOLLOWING
        ),
        "본문 뒤"
      )
      // 버튼이 놓인 줄보다 위의 링크부터 아래로 옮긴다
      await t.page.evaluate(() => {
        const links = [...document.querySelectorAll('[data-testid^="item-"]')]
        const last = links.findLast(
          (a) => a.getBoundingClientRect().bottom < window.innerHeight - 100
        )
        last.focus({ preventScroll: true })
      })
      let seen = 0
      for (let i = 0; i < 12; i++) {
        await t.page.keyboard.press("Tab")
        await t.wait(100)
        const hit = await t.page.evaluate(() => {
          const b = document
            .querySelector('[data-slot="back-to-top"] button')
            ?.getBoundingClientRect()
          const el = document.activeElement
          if (!b || !el?.dataset.testid?.startsWith("item-")) return "none"
          const r = el.getBoundingClientRect()
          return r.bottom > b.top && r.top < b.bottom && r.right > b.left
            ? el.dataset.testid
            : null
        })
        // 웹킷의 Tab은 링크를 건너뛸 수 있다(브라우저 설정) — 그때는 링크에 닿지 않는다
        if (hit === "none") continue
        seen++
        t.eq(hit, null, "가림")
      }
      t.ok(seen > 5 || t.engine === "webkit", `본 링크 ${seen}`)
    },
    "역할 · 이름 · 툴팁": async (t) => {
      await down(t)
      t.ok(/button "맨 위로"/.test(await t.aria(BTN)), "이름")
      await t.$(BTN).hover()
      const tip = t.page.locator('[data-slot="tooltip"]')
      await tip.waitFor()
      t.eq((await tip.innerText()).trim(), "맨 위로", "툴팁")
    },
    "내려온 채 새로고침 — 붙은 뒤 나타남 · 서버 글에는 없음": async (t) => {
      const body = await (
        await t.page.request.get(`${t.base}/parts/back-to-top`)
      ).text()
      t.ok(!body.includes('data-slot="back-to-top"'), "서버")
      await down(t)
      await t.page.reload({ waitUntil: "load" })
      await t.wait(400)
      if ((await y(t)) <= 900) await to(t, 2200)
      await t.page.locator(BTN).waitFor()
    },
    "스코프 밀도를 물려받음 · 320 넘침 0 · 인쇄에서 사라짐": async (t) => {
      await t.page.setViewportSize({ width: 320, height: 700 })
      await t.open({ density: "roomy" })
      await to(t, 2200)
      await t.page.locator(BTN).waitFor()
      t.eq((await t.rect(BTN)).w, 48, "넉넉")
      t.eq(await t.overflow(), 0, "넘침")
      await t.page.emulateMedia({ media: "print" })
      t.ok(!(await t.$(BTN).isVisible()), "인쇄")
    },
    "강제 색상 — 테두리가 보임": Object.assign(
      async (t) => {
        if (t.engine !== "chromium") return
        await down(t)
        t.eq(await t.css(BTN, "border-top-width"), "1px", "테두리")
      },
      { context: { forcedColors: "active" } }
    ),
  },
}
