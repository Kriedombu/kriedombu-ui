// 7 CopyButton — 명세 10의 시험 줄 · UC-7
import { SZ } from "../lib.mjs"

/** 클립보드를 바꿔 끼운다 — ok: 됨 · area: API 막힘(execCommand만) · none: 둘 다 막힘 */
const clip = (t, kind) =>
  t.page.addInitScript((k) => {
    window.__got = []
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      get: () =>
        k === "ok"
          ? {
              writeText: async (v) => {
                window.__got.push(v)
              },
            }
          : undefined,
    })
    document.execCommand = (c) => {
      const el = document.activeElement
      if (k !== "area" || c !== "copy") return false
      window.__got.push(el.value.slice(el.selectionStart, el.selectionEnd))
      return true
    }
  }, kind)
const got = (t) => t.page.evaluate(() => window.__got)
const text = async (t, id) =>
  (
    await t.$(`[data-testid="${id}"] .kui-stable > :first-child`).innerText()
  ).trim()
/** 읽히는 글 — status에 새로 더해진 글만 센다 */
const listen = (t) =>
  t.page.evaluate(() => {
    window.__said = []
    for (const s of document.querySelectorAll('main [role="status"]'))
      new MutationObserver((list) => {
        for (const m of list) {
          if (m.type === "characterData")
            window.__said.push(m.target.textContent)
          for (const n of m.addedNodes)
            if (n.textContent) window.__said.push(n.textContent)
        }
      }).observe(s, { childList: true, subtree: true, characterData: true })
  })
const said = (t) => t.page.evaluate(() => window.__said)
const until = async (t, id, want) => {
  for (let i = 0; i < 80 && (await text(t, id)) !== want; i++) await t.wait(25)
  t.eq(await text(t, id), want, "글")
}
/** 결과가 바뀐 때를 화면 안에서 적는다 */
const clock = (t, id) =>
  t.page.evaluate((i) => {
    window.__at = []
    const el = document.querySelector(`[data-testid="${i}"]`)
    new MutationObserver(() =>
      window.__at.push([el.dataset.result, performance.now()])
    ).observe(el, { attributes: true, attributeFilter: ["data-result"] })
  }, id)
const both = (t) => t.page.waitForFunction(() => window.__at.length >= 2)

export default {
  slug: "copy-button",
  tests: {
    "복사 — 값 · 글과 체크 · 색 그대로 · onCopied 한 번 · 폭 그대로 · 한 번 읽음":
      async (t) => {
        await clip(t, "ok")
        await t.open()
        await listen(t)
        await t.page.evaluate(() => {
          // 누르기 앞뒤의 상자와 그림을 화면 안에서 잰다
          const el = document.querySelector('[data-testid="copy"]')
          const read = () => {
            const b = el.getBoundingClientRect()
            const now = el.querySelector(".kui-stable > :first-child")
            const svg = now.querySelector("svg")
            return {
              box: [b.x, b.y, b.width, b.height],
              color: getComputedStyle(el).color,
              icon: svg.getAttribute("class"),
              text: now.textContent,
              left:
                svg.getBoundingClientRect().right <=
                now.querySelector(".kui-label").getBoundingClientRect().left,
            }
          }
          window.__a = read()
          new MutationObserver(() => {
            if (el.dataset.result === "done") window.__b ??= read()
          }).observe(el, { attributes: true, subtree: true, childList: true })
        })
        await t.$("@copy").click()
        await t.page.waitForFunction(() => window.__b)
        const [a, b] = await t.page.evaluate(() => [window.__a, window.__b])
        t.eq(b.box, a.box, "상자")
        t.eq(b.color, a.color, "색")
        t.eq(b.text, "복사했습니다", "글")
        t.ok(/lucide-check/.test(b.icon), "체크")
        t.ok(b.left, "그림은 왼쪽")
        t.eq(await got(t), ["012-345-678901"], "값")
        t.eq(await t.$("@done").textContent(), "1", "onCopied")
        t.eq(await said(t), ["복사했습니다"], "읽기")
      },
    "1500 뒤 평소로 · 그때는 읽지 않음": async (t) => {
      await clip(t, "ok")
      await t.open()
      await listen(t)
      await clock(t, "copy")
      await t.$("@copy").click()
      await both(t)
      const at = await t.page.evaluate(() => window.__at)
      t.eq(
        at.map((x) => x[0]),
        ["done", "idle"],
        "차례"
      )
      t.ok(at[1][1] - at[0][1] >= 1480, `사이 ${at[1][1] - at[0][1]}`)
      t.eq(await text(t, "copy"), "계좌 번호 복사", "평소")
      t.eq((await said(t)).length, 1, "읽기")
    },
    "resetMs를 바꿈 · 앱의 글": async (t) => {
      await clip(t, "ok")
      await t.open()
      await clock(t, "short")
      await t.$("@short").click()
      await both(t)
      const at = await t.page.evaluate(() => window.__at)
      const gap = at[1][1] - at[0][1]
      t.ok(gap >= 290 && gap < 1400, `사이 ${gap}`)
      t.eq(await text(t, "short"), "짧게 보이기", "300 뒤")
      const ghosts = await t
        .$("@short")
        .locator(".kui-stable-ghost")
        .allTextContents()
      t.eq(
        ghosts,
        ["짧게 보이기", "클립보드에 넣었습니다", "막혔습니다"],
        "앱의 글"
      )
    },
    "클립보드 API가 막히면 글 칸으로 · 결과 같음 · 초점 그대로 · 칸이 안 남음":
      async (t) => {
        await clip(t, "area")
        await t.open()
        await t.$("@copy").focus()
        await t.page.keyboard.press("Enter")
        await t.page.waitForFunction(() => window.__got.length)
        t.eq(await got(t), ["012-345-678901"], "값")
        t.eq(await t.focused(), "copy", "초점")
        t.eq(await t.page.locator("textarea").count(), 0, "글 칸")
        t.eq(await t.$("@done").textContent(), "1", "onCopied")
      },
    "실제 클립보드로 글 칸 복사가 됨(크롬)": async (t, { ctx }) => {
      if (t.engine !== "chromium") return
      await ctx.grantPermissions(["clipboard-read", "clipboard-write"])
      await t.page.addInitScript(() => {
        window.__real = navigator.clipboard
        Object.defineProperty(navigator, "clipboard", {
          configurable: true,
          get: () => undefined,
        })
      })
      await t.open()
      await t.$("@copy").click()
      await t.page.waitForFunction(
        () => document.querySelector('[data-testid="done"]').textContent === "1"
      )
      t.eq(
        await t.page.evaluate(() => window.__real.readText()),
        "012-345-678901",
        "클립보드"
      )
    },
    "둘 다 막힘 — 실패 글과 × · onFailed 한 번 · 다시 누를 때까지 남음 · 폭 그대로":
      async (t) => {
        await clip(t, "none")
        await t.open()
        await listen(t)
        const a = await t.rect("@copy")
        await t.$("@copy").click()
        await until(t, "copy", "복사하지 못했습니다")
        t.eq(await t.$("@failed").textContent(), "1", "onFailed")
        t.eq(await t.$("@done").textContent(), "0", "onCopied")
        t.eq(await t.rect("@copy"), a, "상자")
        t.ok(
          /lucide-x/.test(
            await t
              .$('[data-testid="copy"] .kui-stable > :first-child svg')
              .getAttribute("class")
          ),
          "×"
        )
        await t.wait(1900)
        t.eq(await text(t, "copy"), "복사하지 못했습니다", "남음")
        t.eq(await said(t), ["복사하지 못했습니다"], "읽기")
        // 다시 눌러 성공
        await t.page.evaluate(() =>
          Object.defineProperty(navigator, "clipboard", {
            configurable: true,
            get: () => ({ writeText: async () => {} }),
          })
        )
        await clock(t, "copy")
        await t.$("@copy").click()
        await both(t)
        t.eq(
          (await t.page.evaluate(() => window.__at)).map((x) => x[0]),
          ["done", "idle"],
          "됨 · 평소"
        )
        t.eq(await text(t, "copy"), "계좌 번호 복사", "평소 글")
      },
    "됨에서 다시 누르면 1500을 다시 세고 다시 읽음": async (t) => {
      await clip(t, "ok")
      await t.open()
      await listen(t)
      await clock(t, "copy")
      await t.page.evaluate(() => {
        const el = document.querySelector('[data-testid="copy"]')
        // 0.8초 뒤 다시 누른다(시험 도구의 늦음을 빼고)
        new MutationObserver((_, o) => {
          if (el.dataset.result !== "done") return
          o.disconnect()
          setTimeout(() => {
            window.__again = performance.now()
            el.click()
          }, 800)
        }).observe(el, { attributes: true, attributeFilter: ["data-result"] })
      })
      await t.$("@copy").click()
      await both(t)
      const { at, again } = await t.page.evaluate(() => ({
        at: window.__at,
        again: window.__again,
      }))
      t.eq(
        at.map((x) => x[0]),
        ["done", "idle"],
        "차례"
      )
      t.ok(at[1][1] - again >= 1480, `다시 셈 ${at[1][1] - again}`)
      t.eq(await said(t), ["복사했습니다", "복사했습니다"], "다시 읽음")
      t.eq(await got(t), ["012-345-678901", "012-345-678901"], "값")
    },
    "함수는 누를 때 · 빈 글은 실패": async (t) => {
      await clip(t, "ok")
      await t.open()
      t.eq(await t.$("@calls").textContent(), "0", "누르기 전")
      await t.page.evaluate(() => history.replaceState(null, "", "?p=2"))
      await t.$("@fn").click()
      await t.page.waitForFunction(() => window.__got.length)
      t.ok((await got(t))[0].includes("?p=2?t=1"), "지금 주소")
      await t.$("@empty").click()
      await until(t, "empty", "복사하지 못했습니다")
      t.eq((await got(t)).length, 1, "빈 글은 넣지 않음")
    },
    "이름 — 보이는 글을 늘 담음": async (t) => {
      await clip(t, "none")
      await t.open()
      const name = (id) => t.$(`@${id}`).getAttribute("aria-label")
      t.eq(await name("named"), "송장 번호 복사", "평소")
      await t.$("@named").click()
      await until(t, "named", "복사하지 못했습니다")
      t.eq(await name("named"), "송장 번호 복사 — 복사하지 못했습니다", "실패")
      t.ok(
        /^- button "계좌 번호 복사"/.test(await t.aria("@copy")),
        "이름표만 — 숨은 글은 읽히지 않음"
      )
    },
    "키보드 — Enter · Space · 초점이 남음": async (t) => {
      await clip(t, "ok")
      await t.open()
      await t.$("@copy").focus()
      await t.page.keyboard.press("Enter")
      await t.page.keyboard.press("Space")
      await t.page.waitForFunction(() => window.__got.length === 2)
      t.eq(await t.focused(), "copy", "초점")
    },
    "밀도마다 높이 · 테두리 단추와 같은 선": async (t) => {
      for (const [d, h] of [
        ["compact", 32],
        ["regular", 40],
        ["roomy", 48],
      ]) {
        await t.open({ density: d })
        t.eq((await t.rect("@copy")).h, h, d)
        t.eq(
          await t.css("@copy", "border-top-color"),
          await t.token("@copy", "control-line"),
          `${d} 선`
        )
      }
    },
    "size sm — 1의 sm 높이(밀도 셋) · 누르는 자리 24 이상 · 같은 선": async (
      t
    ) => {
      for (const d of ["compact", "regular", "roomy"]) {
        await t.open({ density: d })
        const r = await t.rect("@sm")
        t.eq(r.h, SZ[d]["c-h-sm"], `${d} 높이`)
        t.ok(r.w >= 24 && r.h >= 24, `${d} ${r.w}×${r.h}`)
        t.eq(await t.$("@sm").getAttribute("data-size"), "sm", `${d} data-size`)
        t.eq(
          await t.css("@sm", "border-top-color"),
          await t.token("@sm", "control-line"),
          `${d} 선`
        )
      }
    },
    "긴 글 — 360 · 320 넘침 0": async (t) => {
      for (const w of [360, 320]) {
        await t.page.setViewportSize({ width: w, height: 800 })
        await t.open()
        t.eq(await t.overflow(), 0, `${w}`)
      }
    },
  },
}
