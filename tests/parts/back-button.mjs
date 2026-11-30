// 9 BackButton · RetryButton — 명세 10의 시험 줄 · UC-9
const path = (t) => {
  const u = new URL(t.page.url())
  return u.pathname + u.search
}
/** 다시 시도의 처리 중 · 한 바퀴 · 도는 표시를 바뀔 때마다 화면 안에서 적는다 */
const watch = (t, id) =>
  t.page.evaluate((i) => {
    const el = document.querySelector(`[data-testid="${i}"]`)
    const read = () => {
      const b = el.getBoundingClientRect()
      const icon = getComputedStyle(el.querySelector(".kui-retry-icon"))
      const dot = el.querySelector(".kui-busy-dot")
      return {
        at: performance.now(),
        busy: el.getAttribute("data-pending"),
        turn: icon.animationName,
        how: [
          icon.animationDuration,
          icon.animationTimingFunction,
          icon.animationIterationCount,
        ],
        dot: Boolean(dot && getComputedStyle(dot).display !== "none"),
        // 글 자리 — 쉬는 동안의 글(W2 D2 71)로 폭을 잡아 겹친 글(.kui-stable)이 된다
        label: getComputedStyle(
          el.querySelector(":scope > .kui-label, :scope > .kui-stable")
        ).opacity,
        box: [b.x, b.y, b.width, b.height],
      }
    }
    window.__log = [read()]
    // 시작은 누른 때 — 관찰이 늦게 적혀도 재는 값이 짧아지지 않는다
    el.addEventListener("click", () => (window.__at = performance.now()), {
      capture: true,
      once: true,
    })
    new MutationObserver(() => window.__log.push(read())).observe(el, {
      attributes: true,
      childList: true,
      attributeFilter: ["data-pending", "data-turning"],
    })
  }, id)
const freed = (t) =>
  t.page.waitForFunction(
    () => window.__log.length > 1 && window.__log.at(-1).busy === null
  )
const log = (t) => t.page.evaluate(() => window.__log)
const pressed = (t) => t.page.evaluate(() => window.__at)
/** 앞 화면이 있는 채로 연다 */
const openFrom = async (t) => {
  await t.page.goto(`${t.base}/parts/busy-mark`)
  await t.open()
}

export default {
  slug: "back-button",
  tests: {
    "50:491 테두리 꼴 — 선 control-line 1px · 단추와 링크가 같은 높이 · 뒤로 감":
      async (t) => {
        await openFrom(t)
        for (const id of ["outline", "outline-link"]) {
          t.eq(await t.css(`@${id}`, "border-top-width"), "1px", `${id} 선`)
          t.ok(
            (await t.css(`@${id}`, "border-top-color")) !== "rgba(0, 0, 0, 0)",
            `${id} 보임`
          )
          t.eq((await t.rect(`@${id}`)).h, (await t.rect("@href")).h, "높이")
        }
        t.eq(
          await t.css("@outline", "border-top-color"),
          await t.token("@outline", "control-line"),
          "선 색"
        )
        await t.$("@outline").click()
        await t.page.waitForURL(/busy-mark/)
      },
    "href — 링크 · 조건까지 · 문서를 새로 부르지 않음 · 화살표 16 · 당김 -6 · Space로는 이동하지 않음":
      async (t) => {
        await t.open()
        t.ok(/link "상품 목록"/.test(await t.aria("@href")), "역할과 이름")
        const svg = await t.rect('[data-testid="href"] svg')
        t.eq([svg.w, svg.h], [16, 16], "화살표")
        const box = await t.rect("@href")
        // 좌우 12 − 당김 6(ghost는 테두리 자리가 없다 — 견본 9의 그림 x 6)
        t.near(svg.x - box.x, 12 - 6, 0.6, "당김")
        await t.page.evaluate(() => (window.__same = 1))
        await t.$("@href").focus()
        await t.page.keyboard.press("Space")
        await t.wait(200)
        t.eq(path(t), "/parts/back-button", "Space")
        await t.page.keyboard.press("Enter")
        await t.page.waitForURL("**/parts/button?from=list")
        t.eq(await t.page.evaluate(() => window.__same), 1, "같은 문서")
      },
    "히스토리가 있으면 앞 화면 — 누름 · Space · Enter · 글 링크 꼴": async (
      t
    ) => {
      for (const [id, key] of [
        ["@history", null],
        ["@history", "Space"],
        ["@history", "Enter"],
        ["@link-history", null],
      ]) {
        await openFrom(t)
        if (key) {
          await t.$(id).focus()
          await t.page.keyboard.press(key)
        } else await t.$(id).click()
        await t.page.waitForURL("**/parts/busy-mark")
      }
    },
    "히스토리가 없으면 fallbackHref — 문서를 새로 부르지 않음": async (t) => {
      await t.page.addInitScript(() =>
        Object.defineProperty(History.prototype, "length", {
          configurable: true,
          get: () => 1,
        })
      )
      for (const id of ["@history", "@link-history"]) {
        await t.open()
        await t.page.evaluate(() => (window.__same = 1))
        await t.$(id).click()
        await t.page.waitForURL("**/parts/button")
        t.eq(await t.page.evaluate(() => window.__same), 1, "같은 문서")
      }
    },
    "진짜 새 탭 — fallbackHref로": async (t, { ctx }) => {
      await t.open()
      const opened = ctx.waitForEvent("page")
      await t.page.evaluate(() => {
        const a = document.createElement("a")
        a.href = location.href
        a.target = "_blank"
        a.rel = "noopener"
        document.body.append(a)
        a.click()
      })
      const p = await opened
      await p.waitForLoadState("load")
      await p.waitForTimeout(600)
      t.eq(await p.evaluate(() => history.length), 1, "히스토리 없음")
      await p.locator('[data-testid="history"]').click()
      await p.waitForURL("**/parts/button")
    },
    "기본 글 「뒤로」 · 글 링크 꼴은 사이 4 · 24 이상 · 초점 고리": async (
      t
    ) => {
      await t.open()
      t.ok(/button "뒤로"/.test(await t.aria("@history")), "기본 글")
      t.eq(await t.css("@link", "column-gap"), "4px", "사이")
      t.ok((await t.rect("@link")).h >= 24, "자리")
      t.eq(
        await t.css("@link", "color"),
        await t.token("@link", "link"),
        "링크색"
      )
      t.ok(/link "상품 목록"/.test(await t.aria("@link")), "역할")
      t.ok(/button "주문 목록"/.test(await t.aria("@link-history")), "단추")
      const g = await t.rect('[data-testid="link"] svg')
      t.eq([g.w, g.h], [16, 16], "화살표")
      await t.$("@link-history").focus()
      await t.page.keyboard.press("Tab")
      await t.page.keyboard.press("Shift+Tab")
      t.eq(await t.focused(), "link-history", "초점")
      t.eq(await t.css("@link-history", "outline-width"), "2px", "고리")
      t.eq(await t.css("@link-history", "outline-offset"), "2px", "띄움")
    },
    "자바스크립트가 없어도 href 뒤로는 이동": Object.assign(
      async (t) => {
        await t.page.goto(`${t.base}/parts/back-button`)
        await t.$("@href").click()
        await t.page.waitForURL("**/parts/button?from=list")
      },
      { context: { javaScriptEnabled: false } }
    ),
    "다시 시도 — 0.6초 한 바퀴(글 그대로) → 1.2초까지 도는 표시 → 풀림 · 폭 그대로":
      async (t) => {
        await t.open()
        await watch(t, "retry")
        await t.$("@retry").click()
        await freed(t)
        const [idle, ...rest] = await log(t)
        const turn = rest[0]
        const spin = rest.find((x) => x.dot)
        const end = rest.at(-1)
        const at = await pressed(t)
        t.eq(turn.turn, "kui-turn", "한 바퀴")
        t.eq(turn.how, ["0.6s", "ease-in-out", "1"], "0.6초 한 번")
        t.eq(turn.busy, "true", "처음부터 막힘")
        t.eq([turn.dot, turn.label], [false, "1"], "도는 동안 글 그대로")
        t.ok(spin && spin.at - at >= 590, "바퀴 뒤 도는 표시")
        t.ok(end.at - at >= 1180, `풀림 ${end.at - at}`)
        for (const x of rest) t.eq(x.box, idle.box, "상자")
        t.eq((await t.aria("@retry")).trim(), '- button "다시 시도"', "글")
        t.eq(await t.$("@runs").textContent(), "1", "실행")
      },
    "연달아 다섯 번 — 한 번만": async (t) => {
      await t.open()
      for (let i = 0; i < 5; i++) await t.$("@slow").click({ force: true })
      await t.page.keyboard.press("Enter")
      t.eq(await t.$("@slow-runs").textContent(), "1", "실행")
    },
    "약속 — 끝날 때까지 · 끝나면 다시 눌림": async (t) => {
      await t.open()
      await watch(t, "slow")
      await t.$("@slow").click()
      await freed(t)
      const all = await log(t)
      const ms = all.at(-1).at - (await pressed(t))
      t.ok(ms >= 1980, `처리 중 ${ms}`)
      t.ok(
        all.some((x) => x.dot),
        "도는 표시"
      )
      await t.$("@slow").click()
      t.eq(await t.$("@slow-runs").textContent(), "2", "다시")
    },
    "먼저 끝나도 한 바퀴는 다 돎": async (t) => {
      await t.open()
      await watch(t, "fast")
      await t.$("@fast").click()
      await freed(t)
      const all = await log(t)
      const ms = all.at(-1).at - (await pressed(t))
      t.ok(ms >= 590 && ms < 1150, `한 바퀴 ${ms}`)
      t.eq(all[1].turn, "kui-turn", "도는 중")
      t.eq(await t.$("@fast-runs").textContent(), "1", "실행")
    },
    "실패로 끝나도(약속 · 던짐) 다시 눌림 · 오류가 새지 않음": async (t) => {
      await t.open()
      for (const [id, n] of [
        ["fails", "fail-runs"],
        ["throws", "throw-runs"],
      ]) {
        await watch(t, id)
        await t.$(`@${id}`).click()
        await freed(t)
        await t.$(`@${id}`).click()
        t.eq(await t.$(`@${n}`).textContent(), "2", `${id} 다시`)
      }
    },
    "키보드 — Enter · Space로 다시 시도 · 변형 바탕": async (t) => {
      await t.open()
      await watch(t, "fast")
      await t.$("@fast").focus()
      await t.page.keyboard.press("Enter")
      await freed(t)
      await t.page.keyboard.press("Space")
      await t.wait(60)
      t.eq(await t.$("@fast-runs").textContent(), "2", "실행")
      t.eq(
        await t.css("@retry", "background-color"),
        await t.token("@retry", "surface"),
        "테두리"
      )
      t.eq(
        await t.css("@slow", "background-color"),
        await t.token("@slow", "action"),
        "채움"
      )
    },
    "움직임 줄이기 — 돌지 않음 · 실행 같음": Object.assign(
      async (t) => {
        await t.open()
        await watch(t, "slow")
        await t.$("@slow").click()
        await freed(t)
        const all = await log(t)
        t.ok(
          all.every((x) => x.turn === "none"),
          "회전 0"
        )
        t.eq([all[1].busy, all[1].dot], ["true", true], "멈춘 원")
        t.eq(await t.$("@slow-runs").textContent(), "1", "실행")
      },
      { context: { reducedMotion: "reduce" } }
    ),
    "긴 글 — 360 · 320 넘침 0 · 밀도마다 높이": async (t) => {
      for (const w of [360, 320]) {
        await t.page.setViewportSize({ width: w, height: 800 })
        await t.open()
        t.eq(await t.overflow(), 0, `${w}`)
      }
      await t.page.setViewportSize({ width: 1280, height: 900 })
      for (const [d, h] of [
        ["compact", 32],
        ["regular", 40],
        ["roomy", 48],
      ]) {
        await t.open({ density: d })
        for (const id of ["@href", "@history", "@retry"])
          t.eq((await t.rect(id)).h, h, `${d} ${id}`)
      }
    },
  },
}
