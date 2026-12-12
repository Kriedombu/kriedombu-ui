// 85 Truncate · Wrap — 명세 60의 테스트 줄 · UC-85 · 05 30-1 · 60-5
import { axe } from "../axe.mjs"

const tip = (t) => t.page.locator('[role="tooltip"]')

export default {
  slug: "truncate",
  tests: {
    "한 줄 — 60자가 칸 12rem을 넘지 않고 말줄임 · 짧은 글은 그대로": async (
      t
    ) => {
      await t.open()
      for (const id of ["cut", "ko60", "en60"]) {
        const m = await t.$(`@${id}`).evaluate((el) => {
          const s = getComputedStyle(el)
          return [
            el.getBoundingClientRect().width,
            s.textOverflow,
            s.whiteSpace,
            el.hasAttribute("data-cut"),
          ]
        })
        t.ok(m[0] <= 192.5, `${id} 너비 ${m[0]}`)
        t.eq(m.slice(1), ["ellipsis", "nowrap", true], id)
      }
      t.eq(await t.$("@short").getAttribute("data-cut"), null, "짧은 글")
    },
    "잘렸을 때만 툴팁 · title 속성 없음 · 이름은 전체 글 한 번": async (t) => {
      await t.open()
      t.eq(await t.page.locator("main [title]").count(), 0, "title 없음")
      await t.$("@cut").hover()
      await tip(t).waitFor()
      t.ok((await tip(t).textContent()).includes("대형 묶음 상품"), "전체 글")
      t.eq(
        await t.$("@cut").getAttribute("aria-describedby"),
        null,
        "두 번 읽지 않음"
      )
      await t.page.mouse.move(0, 0)
      await tip(t).waitFor({ state: "detached" })
      await t.$("@short").hover()
      await t.wait(500)
      t.eq(await tip(t).count(), 0, "안 잘린 글은 툴팁 없음")
      t.ok(
        (await t.$("@cut").ariaSnapshot()).includes("대형 묶음 상품"),
        "읽는 글 전체"
      )
    },
    "키보드 — 잘린 글은 Tab으로 닿아 툴팁(Esc 닫힘) · 안 잘린 글 · 링크 안의 글은 포커스 없음":
      async (t) => {
        await t.open()
        t.eq(await t.$("@cut").getAttribute("tabindex"), "0", "잘린 글")
        t.eq(await t.$("@short").getAttribute("tabindex"), null, "짧은 글")
        t.eq(
          await t.page
            .locator('[data-testid="in-link"] [data-slot="truncate"]')
            .getAttribute("tabindex"),
          null,
          "링크 안"
        )
        // 데모의 main(tabIndex -1)에서 시작 — 첫 Tab이 잘린 첫 글
        await t.page.locator("main").focus()
        await t.page.keyboard.press("Tab")
        t.eq(await t.focused(), "cut", "Tab으로 닿음")
        await tip(t).waitFor()
        t.eq(await t.css("@cut", "outline-width"), "2px", "고리")
        await t.page.keyboard.press("Escape")
        await tip(t).waitFor({ state: "detached" })
      },
    "두 줄 — 세 줄째가 조금도 보이지 않음": async (t) => {
      await t.open()
      const m = await t.$("@two").evaluate((el) => {
        const lh = parseFloat(getComputedStyle(el).lineHeight)
        return [
          el.getBoundingClientRect().height,
          lh,
          el.scrollHeight > el.clientHeight,
        ]
      })
      t.near(m[0], m[1] * 2, 0.5, `두 줄 높이 ${m}`)
      t.ok(m[2], "잘림")
    },
    "title={null}은 툴팁 없음(포커스 자리도 없음) · title은 그 글": async (
      t
    ) => {
      await t.open()
      t.eq(await t.$("@no-tip").getAttribute("tabindex"), null, "포커스 없음")
      await t.$("@no-tip").hover()
      await t.wait(500)
      t.eq(await tip(t).count(), 0, "툴팁 없음")
      await t.$("@own-tip").hover()
      await tip(t).waitFor()
      t.eq(await tip(t).textContent(), "전체 이름", "그 글")
    },
    "칸 너비를 넓히면 말줄임이 바로 풀림": async (t) => {
      await t.open()
      t.eq(await t.$("@follow").getAttribute("data-cut"), "", "좁음")
      await t.$("@widen").click()
      await t.page.waitForFunction(
        () =>
          !document
            .querySelector('[data-testid="follow"]')
            .hasAttribute("data-cut")
      )
      t.eq(
        await t.$("@follow").getAttribute("tabindex"),
        null,
        "풀리면 포커스 자리 없음"
      )
    },
    "Wrap — 영문 60자가 부모 200 안에서 끊김 · 한글은 어절 · 넘침 0": async (
      t
    ) => {
      await t.open()
      const box = await t.rect("@wrap-box")
      t.ok((await t.rect("@wrap-en")).right <= box.right + 0.5, "영문")
      t.eq(await t.css("@wrap-en", "overflow-wrap"), "anywhere", "anywhere")
      t.eq(await t.css("@wrap-ko", "word-break"), "keep-all", "keep-all")
      for (const w of [360, 320]) {
        await t.page.setViewportSize({ width: w, height: 800 })
        await t.open()
        t.eq(await t.overflow(), 0, `${w}`)
      }
    },
    "axe — 네 테마": async (t) => {
      if (t.engine !== "chromium") return
      for (const theme of ["web", "admin"])
        for (const mode of ["light", "dark"]) {
          await t.page.emulateMedia({ colorScheme: mode })
          await t.open({ theme, mode })
          t.eq(await axe(t.page), "", `${theme} ${mode}`)
        }
    },
  },
}
