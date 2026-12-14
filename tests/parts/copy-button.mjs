// 7 CopyButton — 명세 10의 테스트 케이스 · UC-7
import { SZ, WAIT_MS } from "../lib.mjs"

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
export default {
  slug: "copy-button",
  tests: {
    "복사 — 값 · 글과 체크 · 색 그대로 · onCopied 한 번 · 너비 그대로 · 한 번 읽음":
      async (t) => {
        await clip(t, "ok")
        await t.open()
        await listen(t)
        await t.page.evaluate(() => {
          // 누르기 앞뒤의 상자와 그림을 화면 안에서 측정한다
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
    // 되돌림 타이머(resetMs)는 쥔 시계로 — 컴포넌트는 같은 처리기에서 「복사했습니다」와 타이머를 함께 걸어 타이머가 첫 렌더보다 먼저 돈다.
    // 그림 본 때끼리의 사이를 실제 시간으로 측정하면 부하로 첫 렌더가 늦을 때 1500보다 짧게 잡혔다(리눅스 기계 firefox 「사이 1479」 2026-12-06 · check:test-waits ㉕)
    "1500 뒤 평소로 · 그때는 읽지 않음": async (t) => {
      await clip(t, "ok")
      await t.openHeld()
      await listen(t)
      await t.$("@copy").click()
      await until(t, "copy", "복사했습니다")
      await t.tick(1499)
      t.eq(await text(t, "copy"), "복사했습니다", "1499 — 아직")
      await t.tick(1)
      await until(t, "copy", "계좌 번호 복사")
      t.eq((await said(t)).length, 1, "읽기")
    },
    "resetMs를 바꿈 · 앱의 글": async (t) => {
      await clip(t, "ok")
      await t.openHeld()
      await t.$("@short").click()
      await until(t, "short", "클립보드에 넣었습니다")
      await t.tick(299)
      t.eq(await text(t, "short"), "클립보드에 넣었습니다", "299 — 아직")
      await t.tick(1)
      await until(t, "short", "짧게 보이기")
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
    "클립보드 API가 막히면 textarea로 · 결과 같음 · 포커스 그대로 · textarea가 안 남음":
      async (t) => {
        await clip(t, "area")
        await t.open()
        await t.$("@copy").focus()
        await t.page.keyboard.press("Enter")
        await t.page.waitForFunction(() => window.__got.length)
        t.eq(await got(t), ["012-345-678901"], "값")
        t.eq(await t.focused(), "copy", "포커스")
        t.eq(await t.page.locator("textarea").count(), 0, "textarea")
        t.eq(await t.$("@done").textContent(), "1", "onCopied")
      },
    "실제 클립보드로 textarea 복사가 됨(크롬)": async (t, { ctx }) => {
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
    "둘 다 막힘 — 실패 글과 × · onFailed 한 번 · 다시 누를 때까지 남음 · 너비 그대로":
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
        await t.$("@copy").click()
        await until(t, "copy", "복사했습니다")
        // 되돌림(1500)까지 — 조건으로(사이는 「1500 뒤 평소로」가 쥔 시계로 검사한다)
        await t.page.waitForFunction(
          () =>
            document.querySelector('[data-testid="copy"]').dataset.result ===
            "idle",
          null,
          { timeout: WAIT_MS }
        )
        t.eq(await text(t, "copy"), "계좌 번호 복사", "평소 글")
      },
    "됨에서 다시 누르면 1500을 다시 세고 다시 읽음": async (t) => {
      await clip(t, "ok")
      await t.openHeld()
      await listen(t)
      await t.$("@copy").click()
      await until(t, "copy", "복사했습니다")
      await t.tick(800)
      await t.$("@copy").click()
      await t.page.waitForFunction(() => window.__got.length === 2, null, {
        timeout: WAIT_MS,
      })
      // 처음 클릭에서 1500이 지나도(800 + 700) 그대로 — 다시 센다
      await t.tick(1499)
      t.eq(await text(t, "copy"), "복사했습니다", "다시 누른 뒤 1499 — 아직")
      await t.tick(1)
      await until(t, "copy", "계좌 번호 복사")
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
        "라벨만 — 숨은 글은 읽히지 않음"
      )
    },
    "키보드 — Enter · Space · 포커스가 남음": async (t) => {
      await clip(t, "ok")
      await t.open()
      await t.$("@copy").focus()
      await t.page.keyboard.press("Enter")
      await t.page.keyboard.press("Space")
      await t.page.waitForFunction(() => window.__got.length === 2)
      t.eq(await t.focused(), "copy", "포커스")
    },
    "밀도마다 높이 · outline 버튼과 같은 선": async (t) => {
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
    "size sm — 1의 sm 높이(밀도 셋) · 터치 영역 24 이상 · 같은 선": async (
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
