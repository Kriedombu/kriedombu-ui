// 77 Tabs — 명세 60의 테스트 · UC-77 · 05 60-2 · 60·70-36
import { axe } from "../axe.mjs"
import { contrast } from "../lib.mjs"

const tabs = (t, id) => t.page.locator(`[data-testid="${id}"] [role="tab"]`)
const sel = (t, id) =>
  t.page
    .locator(`[data-testid="${id}"] [role="tab"][aria-selected="true"]`)
    .evaluateAll((a) => a.map((x) => x.textContent))

export default {
  slug: "tabs",
  tests: {
    "상자 — 고른 탭에 흰 칸(segment) · 바탕 --default · 높이 --c-h · radius --c-r / --c-r - 2":
      async (t) => {
        for (const [d, h, r] of [
          ["compact", 32, 4],
          ["regular", 40, 6],
          ["roomy", 48, 8],
        ]) {
          await t.open({ density: d, radius: "base" })
          const tab = tabs(t, "box").nth(0)
          t.eq((await tab.boundingBox()).height, h, `${d} 높이`)
          const list = '[data-testid="box"] [role="tablist"]'
          t.eq(
            await t.css(list, "background-color"),
            await t.token("@box", "default"),
            "바탕"
          )
          t.eq(
            await t.css(list, "border-top-left-radius"),
            `${r}px`,
            "바깥 radius"
          )
          t.eq(await t.css(list, "padding-top"), "2px", "안 여백")
          const ind = '[data-testid="box"] [data-slot="tabs-indicator"]'
          t.eq(
            await t.css(ind, "background-color"),
            await t.token("@box", "segment"),
            "흰 칸"
          )
          t.eq(
            await t.css(ind, "border-top-left-radius"),
            `${r - 2}px`,
            "표시 radius"
          )
          t.eq(
            await t.css(
              '[data-testid="box"] [role="tabpanel"]',
              "padding-left"
            ),
            "0px",
            "내용 좌우 0"
          )
        }
      },
    "상자 — 고른 칸 둘레 1px muted · 선/목록 바탕 3:1 이상(네 테마 · WCAG 1.4.11 — 칸 바탕만으로는 1.1:1)":
      async (t) => {
        for (const theme of ["web", "admin"])
          for (const mode of ["light", "dark"]) {
            await t.open({ theme, mode })
            const ind = '[data-testid="box"] [data-slot="tabs-indicator"]'
            const ring = await t.token("@box", "muted")
            const sh = await t.css(ind, "box-shadow")
            t.ok(
              sh.includes(ring) && sh.includes("inset") && sh.includes("1px"),
              `${theme} ${mode} 선 ${sh}`
            )
            const list = await t.css(
              '[data-testid="box"] [role="tablist"]',
              "background-color"
            )
            const r = contrast(ring, list)
            t.ok(
              r >= 3,
              `${theme} ${mode} 선/목록 ${r.toFixed(2)} (${ring} · ${list})`
            )
          }
      },
    "밑줄 — 아래 1px --separator · 고른 줄 2px 본문색(강조색 아님)": async (
      t
    ) => {
      await t.open()
      const list = '[data-testid="underline"] [role="tablist"]'
      t.eq(await t.css(list, "border-bottom-width"), "1px", "선")
      t.eq(
        await t.css(list, "border-bottom-color"),
        await t.token("@underline", "separator"),
        "선 색"
      )
      const ind = '[data-testid="underline"] [data-slot="tabs-indicator"]'
      const sh = await t.css(ind, "box-shadow")
      const fg = await t.token("@underline", "foreground")
      t.ok(sh.includes(fg) && /-2px/.test(sh), `고른 줄 ${sh}`)
      t.ok(!sh.includes(await t.token("@underline", "accent")), "강조색 아님")
    },
    "올림 — 글 --muted → --foreground(흐려지지 않음) · 굵기 500 · 너비 변화 0":
      async (t) => {
        await t.open()
        const b = tabs(t, "box").nth(1)
        const before = await b.boundingBox()
        t.eq(
          await b.evaluate((e) => getComputedStyle(e).color),
          await t.token("@box", "muted"),
          "평소"
        )
        await b.hover()
        await t.wait(250)
        t.eq(
          await b.evaluate((e) => getComputedStyle(e).color),
          await t.token("@box", "foreground"),
          "올림"
        )
        t.eq(
          await b.evaluate((e) => getComputedStyle(e).opacity),
          "1",
          "흐림 없음"
        )
        t.eq(
          await b.evaluate((e) => getComputedStyle(e).fontWeight),
          "500",
          "굵기"
        )
        await b.click()
        t.eq(
          await b.evaluate((e) => getComputedStyle(e).fontWeight),
          "500",
          "고른 뒤 굵기"
        )
        const after = await b.boundingBox()
        t.eq([after.width, after.height], [before.width, before.height], "너비")
      },
    "키보드 — Tab 한 번 · ← → 바로 열림 · Home End · Tab은 내용으로": async (
      t
    ) => {
      await t.open()
      const first = tabs(t, "box").nth(0)
      await first.focus()
      await t.page.keyboard.press("ArrowRight")
      t.eq(await sel(t, "box"), ["배송"], "→")
      t.eq(
        await t.page
          .locator('[data-testid="box"] [role="tabpanel"]')
          .textContent(),
        "평일 오후 2시 전 주문은 당일 출고합니다. 배송 안내",
        "바로 열림"
      )
      await t.page.keyboard.press("End")
      t.eq(await sel(t, "box"), ["문의 12"], "End")
      await t.page.keyboard.press("Home")
      t.eq(await sel(t, "box"), ["상품 정보"], "Home")
      await t.page.keyboard.press("ArrowLeft")
      t.eq(await sel(t, "box"), ["문의 12"], "← 끝으로 돎")
      await t.page.keyboard.press("Tab")
      t.eq(
        await t.page.evaluate(() =>
          document.activeElement?.getAttribute("role")
        ),
        "tabpanel",
        "내용으로"
      )
      t.eq(
        await t.page.evaluate(
          () => getComputedStyle(document.activeElement).outlineWidth
        ),
        "2px",
        "내용 고리"
      )
    },
    "읽기 — tablist 이름 · tab aria-selected · tabpanel · 영어 화살표 버튼 없음":
      async (t) => {
        await t.open()
        t.eq(
          await t
            .$('[data-testid="box"] [role="tablist"]')
            .getAttribute("aria-label"),
          "상품 정보",
          "이름"
        )
        const snap = await t.page.locator("main").ariaSnapshot()
        t.ok(!/Scroll tabs/.test(snap), "영어 버튼 없음")
        t.eq(
          await t.page.locator('[data-testid="box"] button').count(),
          0,
          "탭 목록에 버튼 없음"
        )
      },
    "첫 렌더에서 둘째 탭 — 표시가 둘째 탭에 바로(옮겨 오지 않음)": async (
      t
    ) => {
      // 하이드레이션 전 HTML에서도 고른 탭이 칠해져 있다
      const res = await t.page.request.get(`${t.base}/parts/tabs`)
      t.ok((await res.text()).includes("kui-tab"), "서버 HTML")
      await t.page.addInitScript(() => {
        window.__moves = []
        new MutationObserver(() => {
          for (const id of ["second", "second-u"]) {
            const ind = document.querySelector(
              `[data-testid="${id}"] [data-slot="tabs-indicator"]`
            )
            const tab = ind?.closest('[role="tab"]')
            if (ind && tab) {
              const a = ind.getBoundingClientRect()
              const b = tab.getBoundingClientRect()
              window.__moves.push([id, Math.round(a.left - b.left)])
            }
          }
        }).observe(document, {
          subtree: true,
          childList: true,
          attributes: true,
        })
      })
      await t.open()
      await t.wait(400)
      for (const id of ["second", "second-u"]) {
        t.eq(await sel(t, id), ["배송"], `${id} 고른 탭`)
        const ind = await t.rect(
          `[data-testid="${id}"] [data-slot="tabs-indicator"]`
        )
        const tab = await tabs(t, id).nth(1).boundingBox()
        t.near(ind.x, tab.x, 0.5, `${id} 표시 위치`)
        t.near(ind.w, tab.width, 0.5, `${id} 표시 너비`)
        const off = (await t.page.evaluate(() => window.__moves))
          .filter(([k]) => k === id)
          .map(([, v]) => v)
        t.ok(
          off.every((v) => Math.abs(v) <= 1),
          `${id} 옮겨 옴 ${off}`
        )
      }
    },
    "주소에 남기는 탭 — replaceState만(기록 0) · 새로고침 뒤 앱이 그 탭":
      async (t) => {
        await t.open()
        const len = await t.page.evaluate(() => history.length)
        await tabs(t, "url").nth(2).click()
        t.eq(await t.$("@url-key").textContent(), "qna", "앱 값")
        t.ok(t.page.url().includes("tab=qna"), "주소")
        t.eq(await t.page.evaluate(() => history.length), len, "기록 그대로")
      },
    "막힌 탭 — 0.5 · 눌러도 안 열림 · 화살표가 건너뜀 · 첫 탭이 막히면 다음 탭 · 없는 키는 첫 쓸 수 있는 탭":
      async (t) => {
        await t.open()
        const off = tabs(t, "disabled").nth(1)
        t.eq(
          await off.evaluate((e) => getComputedStyle(e).opacity),
          "0.5",
          "흐림"
        )
        await off.click({ force: true })
        t.eq(await sel(t, "disabled"), ["상품 정보"], "안 열림")
        await tabs(t, "disabled").nth(0).focus()
        await t.page.keyboard.press("ArrowRight")
        t.eq(await sel(t, "disabled"), ["문의 12"], "건너뜀")
        t.eq(await sel(t, "first-off"), ["배송"], "첫 탭 막힘")
        t.eq(await sel(t, "missing"), ["상품 정보"], "없는 키")
      },
    "모두 막힘은 내용 없음(포커스도 서지 않음 — 결정 189) · 빈 탭은 그리지 않음":
      async (t) => {
        await t.open()
        t.eq(
          await t.page
            .locator('[data-testid="all-off"] [role="tabpanel"]')
            .evaluateAll((a) => a.map((x) => x.textContent)),
          [""],
          "내용 없음"
        )
        t.eq(
          await t.page.locator('[data-testid="all-off"]').evaluate((box) => {
            const panel = box.querySelector('[role="tabpanel"]')
            panel.focus()
            return {
              inert: panel.inert,
              focused: document.activeElement === panel,
              controls: [...box.querySelectorAll("[aria-controls]")].every(
                (x) => document.getElementById(x.getAttribute("aria-controls"))
              ),
            }
          }),
          { inert: true, focused: false, controls: true },
          "빈 패널 — 포커스 없음 · aria-controls가 가리킬 곳은 있음"
        )
        t.eq(await t.$("@empty-box").innerHTML(), "", "빈 탭")
      },
    "탭 열둘 — 360 넘침 0 · 화살표로 옮기면 가려진 탭이 보임": async (t) => {
      await t.page.setViewportSize({ width: 360, height: 800 })
      await t.open()
      t.eq(await t.overflow(), 0, "넘침")
      // 탭 목록은 스크롤 컨테이너(.kui-scroll — 스크롤에 매인 바램 모션이 늘 걸려 t.still(":focus")은 끝나지 않음)이라 그 컨테이너의 스크롤 값으로 본다
      const scroller = '[data-testid="many"] .kui-scroll'
      await tabs(t, "many").nth(0).focus()
      // 포커스가 건 스크롤이 멈출 때까지(웹킷 · 파이어폭스는 다음 프레임에 굴림 — check:test-waits ⑪)
      await t.settledScroll(scroller, { frames: 3 })
      await t.page.keyboard.press("End")
      // 끝 탭으로 옮긴 포커스가 건 가로 스크롤이 멈출 때까지(예전에는 0.4초 쉼)
      await t.settledScroll(scroller, { frames: 3 })
      const last = await tabs(t, "many").nth(11).boundingBox()
      const box = await t.rect("@many-box")
      t.ok(
        last.x >= box.x - 1 && last.x + last.width <= box.right + 1,
        `보임 ${last.x} ${box.right}`
      )
    },
    "동작 줄이기 — 표시가 미끄러지지 않음": Object.assign(
      async (t) => {
        await t.open()
        const d = await t.css(
          '[data-testid="box"] [data-slot="tabs-indicator"]',
          "transition-duration"
        )
        t.ok(
          d.split(",").every((x) => parseFloat(x) < 0.02),
          `전환 ${d}`
        )
      },
      { context: { reducedMotion: "reduce" } }
    ),
    "강제 색상 — 고른 탭이 테두리로 갈림": Object.assign(
      async (t) => {
        if (t.engine !== "chromium") return
        await t.open()
        const a = tabs(t, "box").nth(0)
        const b = tabs(t, "box").nth(1)
        const sa = await a.evaluate((e) => getComputedStyle(e).borderTopColor)
        const sb = await b.evaluate((e) => getComputedStyle(e).borderTopColor)
        t.ok(sa !== sb, `테두리 ${sa} ${sb}`)
      },
      { context: { forcedColors: "active" } }
    ),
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
