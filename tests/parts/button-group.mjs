// 4 ButtonGroup — 명세 10의 테스트 케이스 · UC-4
const kids = (t, id) =>
  t.page.locator(`[data-testid="${id}"] .kui-button`).evaluateAll((a) =>
    a.map((e) => {
      const b = e.getBoundingClientRect()
      return { x: b.x, y: b.y, w: b.width, h: b.height, right: b.right }
    })
  )

export default {
  slug: "button-group",
  tests: {
    "위치 — 끝 정렬이 기본 · 시작 정렬 · 사이 8 · 세 밀도 같은 높이": async (
      t
    ) => {
      for (const [d, h] of [
        ["compact", 32],
        ["regular", 40],
        ["roomy", 48],
      ]) {
        await t.open({ density: d })
        const box = await t.rect("@end")
        const [a, b] = await kids(t, "end")
        t.near(b.right, box.right, 0.5, `${d} 끝`)
        t.near(b.x - a.right, 8, 0.5, `${d} 사이`)
        t.eq([a.h, b.h], [h, h], `${d} 높이`)
        const s = await kids(t, "start")
        t.near(s[0].x, (await t.rect("@start")).x, 0.5, `${d} 시작`)
        const p = await kids(t, "pend")
        t.eq(
          p.map((x) => x.h),
          [h, h, h],
          `${d} 링크와 같은 높이`
        )
      }
    },
    "Tab 순서 = 보이는 순서 · 방향키로는 옮겨지지 않음": async (t) => {
      await t.open()
      await t.$("@end-cancel").focus()
      await t.page.keyboard.press("ArrowRight")
      t.eq(await t.focused(), "end-cancel", "방향키")
      await t.page.keyboard.press("Tab")
      t.eq(await t.focused(), "end-save", "둘째")
      await t.page.keyboard.press("Shift+Tab")
      t.eq(await t.focused(), "end-cancel", "첫째")
    },
    "필드 안의 Enter는 제출 버튼": async (t) => {
      await t.open()
      await t.$("@field").focus()
      await t.page.keyboard.press("Enter")
      await t.wait(60)
      t.eq(await t.$("@sent").textContent(), "1", "제출")
      t.eq(await t.$("@log").textContent(), "", "취소")
    },
    "이름이 있는 줄만 group": async (t) => {
      await t.open()
      t.eq(await t.$("@end").getAttribute("role"), "group", "있음")
      t.ok(/group "주문 동작"/.test(await t.aria("@end")), "이름")
      t.eq(await t.$("@start").getAttribute("role"), null, "없음")
    },
    "처리 중 — 취소 잠김 · primary 버튼 처리 중 · 링크 막힘 · 너비 그대로 · 끝나면 다시":
      async (t) => {
        // 데모의 처리 흉내 1.5초(setTimeout) — 쥔 시계로. 클릭 · 읽기가 처리 중 안에 드는지를 실제 시간에 맡기면 부하에서 처리가 먼저 끝나 링크가 열린다
        await t.openHeld()
        const before = await kids(t, "pend")
        await t.$("@pend-save").click()
        await t.$("@pend-link").focus()
        await t.page.keyboard.press("Enter")
        await t.$("@pend-save").click({ force: true })
        await t.$("@pend-cancel").click({ force: true })
        await t.$("@pend-link").click({ force: true })
        t.eq(
          await t.$("@pend-link").getAttribute("aria-disabled"),
          "true",
          "링크 aria-disabled"
        )
        t.eq(await t.css("@pend-link", "opacity"), "0.5", "링크 흐림")
        t.eq(await t.css("@pend-save", "opacity"), "1", "primary 버튼 흐림")
        t.eq(await t.css("@pend-cancel", "opacity"), "0.5", "취소 흐림")
        t.ok(await t.$("@pend-cancel").isDisabled(), "취소 비활성")
        t.eq(await kids(t, "pend"), before, "줄 너비")
        t.eq(await t.$("@sent").textContent(), "1", "제출")
        t.eq(await t.$("@log").textContent(), "", "취소")
        t.ok(t.page.url().includes("/parts/button-group"), "링크")
        await t.tick(1500)
        await t.page.waitForFunction(
          () =>
            !document
              .querySelector('[data-testid="pend-link"]')
              .hasAttribute("aria-disabled")
        )
        t.ok(await t.$("@pend-cancel").isEnabled(), "다시 열림")
        t.eq(await kids(t, "pend"), before, "끝난 줄 너비")
        await t.$("@pend-cancel").click()
        t.eq(await t.$("@log").textContent(), "취소", "취소 실행")
      },
    "제출 버튼이 없으면 끝 버튼이 처리 중(링크는 아님) · 조각 안의 것도 잠김":
      async (t) => {
        await t.open()
        t.eq(await t.$("@l-main").getAttribute("data-pending"), "true", "주")
        t.eq(await t.$("@l-other").getAttribute("data-pending"), null, "취소")
        t.ok(await t.$("@l-other").isDisabled(), "취소 잠김")
        t.ok(await t.$("@l-icon").isDisabled(), "아이콘 잠김")
        let got = 0
        t.page.on("download", () => got++)
        await t.$("@l-link").click({ force: true })
        await t.wait(300)
        t.eq(got, 0, "내려받기 막힘")
      },
    "부모 480 — 같은 너비로 나눔 · 481 — 글 길이 · 하나는 100% · 셋도 나눔":
      async (t) => {
        await t.open()
        for (const w of [480, 360]) {
          const two = await kids(t, `two-${w}`)
          t.near(two[0].w, (w - 8) / 2, 0.6, `${w} 둘`)
          t.near(two[1].w, (w - 8) / 2, 0.6, `${w} 둘째`)
          t.near(two[0].y, two[1].y, 0.5, `${w} 한 줄`)
          t.near((await kids(t, `one-${w}`))[0].w, w, 0.6, `${w} 하나`)
          for (const k of await kids(t, `three-${w}`))
            t.near(k.w, (w - 16) / 3, 0.6, `${w} 셋`)
          t.ok((await kids(t, `keep-${w}`))[0].w < 100, `${w} 그대로 둠`)
        }
        t.ok((await kids(t, "two-481"))[0].w < 100, "481 글 길이")
        t.ok((await kids(t, "one-481"))[0].w < 100, "481 하나")
      },
    "나눈 열에 안 들어가면 한 열 · 순서 그대로 · 한 줄 글": async (t) => {
      await t.open()
      const [a, b] = await kids(t, "long-360")
      t.ok(b.y >= a.y + a.h, "쌓임")
      t.near(a.w, 360, 0.6, "너비")
      t.eq(a.h, 32, "한 줄")
      const wide = await kids(t, "long-480")
      t.near(wide[0].y, wide[1].y, 0.5, "480에는 들어감")
    },
    "너비가 바뀌면 다시 잼": async (t) => {
      await t.open()
      await t.$("@w-360").evaluate((e) => (e.style.width = "480px"))
      await t.wait(200)
      const [a, b] = await kids(t, "long-360")
      t.near(a.y, b.y, 0.5, "나란히")
    },
    "넷 이상은 줄바꿈 — 360 · 320 · 넘침 0": async (t) => {
      for (const w of [360, 320]) {
        await t.page.setViewportSize({ width: w, height: 900 })
        await t.open()
        const k = await kids(t, "many")
        t.ok(k.at(-1).y > k[0].y, `${w} 줄바꿈`)
        t.ok(k[0].w < w - 40, `${w} 글 길이`)
        t.eq(await t.overflow(), 0, `${w} 넘침`)
        const [a, b] = await kids(t, "text")
        t.ok(b.y >= a.y + a.h, `${w} 긴 글 쌓임`)
      }
    },
  },
}
