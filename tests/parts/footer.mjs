// 82 Footer 뼈대 — 명세 60의 테스트 케이스 · UC-82
import { axe } from "../axe.mjs"

const tab = (t, shift = "") =>
  t.page.keyboard.press(`${shift}${t.engine === "webkit" ? "Alt+Tab" : "Tab"}`)

export default {
  slug: "footer",
  tests: {
    "위 1px --separator · 위 여백 --sec · 아래 --sec × 2(밀도 셋)": async (
      t
    ) => {
      for (const [d, sec] of [
        ["compact", 24],
        ["regular", 32],
        ["roomy", 40],
      ]) {
        await t.open({ density: d })
        t.eq(await t.css("@footer", "border-top-width"), "1px", `${d} 선`)
        t.eq(
          await t.css("@footer", "border-top-color"),
          await t.token("@footer", "separator"),
          `${d} 선 색`
        )
        t.eq(await t.css("@footer", "padding-top"), `${sec}px`, `${d} 위`)
        t.eq(
          await t.css("@footer", "padding-bottom"),
          `${sec * 2}px`,
          `${d} 아래`
        )
      }
    },
    "맨 아래까지 내렸을 때 맨 위로 버튼이 마지막 링크를 가리지 않음": async (
      t
    ) => {
      for (const w of [1280, 375]) {
        await t.page.setViewportSize({ width: w, height: 700 })
        await t.open()
        await t.page.evaluate(() =>
          window.scrollTo(0, document.documentElement.scrollHeight)
        )
        const btt = t.page.locator('[data-slot="back-to-top"]')
        await btt.waitFor({ state: "visible" })
        await t.wait(400)
        const b = await btt.boundingBox()
        const links = await t.page
          .locator('[data-testid="footer"] a')
          .evaluateAll((a) => a.map((x) => x.getBoundingClientRect().toJSON()))
        for (const l of links) {
          const hit = !(
            l.right <= b.x ||
            l.left >= b.x + b.width ||
            l.bottom <= b.y ||
            l.top >= b.y + b.height
          )
          t.ok(!hit, `${w} 겹침 ${JSON.stringify(l)}`)
        }
      }
    },
    "읽기 — <footer>(셸 자리에서 contentinfo) 하나 · 링크 묶음은 nav 「하단 메뉴」":
      async (t) => {
        await t.open()
        t.eq(
          await t
            .$("@footer")
            .evaluate((e) => [e.tagName, e.getAttribute("role")]),
          ["FOOTER", null],
          "요소"
        )
        t.eq(
          await t.$('[data-testid="footer"] nav').getAttribute("aria-label"),
          "하단 메뉴",
          "이름"
        )
        // 셸 위치(body 바로 아래)에 옮겨 contentinfo가 되는지 검사한다
        const role = await t.page.evaluate(() => {
          const f = document.querySelector('[data-testid="footer"]')
          document.body.append(f)
          return f.tagName
        })
        t.eq(role, "FOOTER", "옮김")
        t.ok(
          /contentinfo/.test(
            await t.page.locator("body > footer").ariaSnapshot()
          ),
          "contentinfo"
        )
      },
    "키보드 — 링크마다 Tab · 고리 바깥 2px · 올리면 본문색 · 링크 --x 보조 텍스트 최소 24":
      async (t) => {
        await t.open()
        const links = t.page.locator('[data-testid="footer"] a')
        await links.nth(0).focus()
        await tab(t)
        // 포커스가 건 스크롤이 멈출 때까지(웹킷 · 파이어폭스는 다음 그림 템플릿에 굴림 — check:test-waits ⑪)
        await t.still(":focus", { frames: 3 })
        t.eq(
          await t.page.evaluate(() => document.activeElement?.textContent),
          "개인정보 처리 방침",
          "다음 링크"
        )
        t.eq(
          await t.page.evaluate(() => {
            const s = getComputedStyle(document.activeElement)
            return [s.outlineWidth, s.outlineOffset]
          }),
          ["2px", "2px"],
          "고리"
        )
        const a = links.nth(2)
        t.eq(
          await a.evaluate((e) => getComputedStyle(e).color),
          await t.token("@footer", "muted"),
          "평소"
        )
        t.eq(
          await a.evaluate((e) => getComputedStyle(e).fontSize),
          "12px",
          "글"
        )
        t.ok((await a.boundingBox()).height >= 24, "24")
        await a.hover()
        t.eq(
          await a.evaluate((e) => getComputedStyle(e).color),
          await t.token("@footer", "foreground"),
          "올림"
        )
      },
    "320 — 링크 줄바꿈 사이 24 × 4 · 넘침 0 · 링크가 없으면 nav 없음 · 긴 사업자 정보 줄바꿈":
      async (t) => {
        await t.page.setViewportSize({ width: 320, height: 800 })
        await t.open()
        t.eq(await t.overflow(), 0, "넘침")
        const ul = '[data-testid="footer"] ul'
        t.eq(await t.css(ul, "column-gap"), "24px", "가로 사이")
        t.eq(await t.css(ul, "row-gap"), "4px", "세로 사이")
        t.ok((await t.rect(ul)).h > 30, "줄바꿈")
        t.eq(
          await t.page.locator('[data-testid="bare"] nav').count(),
          0,
          "빈 nav 없음"
        )
        t.ok((await t.rect("@biz")).right <= 320, "사업자 정보")
      },
    "인쇄에서 사라짐 · 서버 HTML 그대로(자바스크립트 없이)": async (t) => {
      const res = await t.page.request.get(`${t.base}/parts/footer`)
      t.ok((await res.text()).includes('href="#doc-terms"'), "서버 HTML")
      await t.open()
      await t.page.emulateMedia({ media: "print" })
      t.eq(await t.css("@footer", "display"), "none", "인쇄")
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
