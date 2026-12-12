// 9 BackButton · RetryButton · ReloadButton — 명세 10의 테스트 케이스 · UC-9 · 결정 161 G11(화면 새로고침)
import { SZ } from "../lib.mjs"

const path = (t) => {
  const u = new URL(t.page.url())
  return u.pathname + u.search
}
/**
 * 다시 시도의 처리 중 · 화살표 · 스피너를 바뀔 때마다(__log) · 프레임마다(__frames — 처리 중 내내) 화면 안에서 적는다.
 * 프레임 기록은 처리 중이 풀리면 멈춘다
 */
const watch = (t, id) =>
  t.page.evaluate((i) => {
    const el = document.querySelector(`[data-testid="${i}"]`)
    const read = () => {
      const b = el.getBoundingClientRect()
      const svg = el.querySelector(".kui-retry-icon")
      const icon = getComputedStyle(svg)
      const dot = el.querySelector(".kui-busy-dot")
      // 감싼 영역(돌지 않음) — 도는 그림의 상자는 각마다 커진다
      const r = svg.closest(".kui-button-icon").getBoundingClientRect()
      return {
        at: performance.now(),
        busy: el.getAttribute("data-pending"),
        turn: icon.animationName,
        how: [
          icon.animationDuration,
          icon.animationTimingFunction,
          icon.animationIterationCount,
        ],
        // 돌고 있는 각(행렬) — 멈춘 화살표는 none
        angle: icon.transform,
        dot: Boolean(dot && getComputedStyle(dot).display !== "none"),
        // 글 영역 — 쉬는 동안의 글(W2 D2 71)로 너비를 잡아 겹친 글(.kui-stable)이 된다
        label: getComputedStyle(
          el.querySelector(":scope > .kui-label, :scope > .kui-stable")
        ).opacity,
        // 화살표를 감싼 영역(버튼이 처리 중에 숨기는 영역)
        iconShown: getComputedStyle(svg.closest(".kui-button-icon")).opacity,
        iconAt: [r.x, r.y],
        box: [b.x, b.y, b.width, b.height],
      }
    }
    window.__log = [read()]
    window.__frames = []
    // 시작은 누른 때 — 관찰이 늦게 적혀도 측정하는 값이 짧아지지 않는다
    el.addEventListener(
      "click",
      () => {
        window.__at = performance.now()
        const frame = () => {
          const x = read()
          window.__frames.push(x)
          if (x.busy === "true" || window.__frames.length < 3)
            requestAnimationFrame(frame)
        }
        requestAnimationFrame(frame)
      },
      { capture: true, once: true }
    )
    new MutationObserver(() => window.__log.push(read())).observe(el, {
      attributes: true,
      childList: true,
      attributeFilter: ["data-pending", "data-turning"],
    })
  }, id)
const frames = (t) => t.page.evaluate(() => window.__frames)
const freed = (t) =>
  t.page.waitForFunction(
    () => window.__log.length > 1 && window.__log.at(-1).busy === null
  )
const log = (t) => t.page.evaluate(() => window.__log)
const pressed = (t) => t.page.evaluate(() => window.__at)
/** 페이지의 주소(질의 · 조각) · 기록 수 · 문서를 연 시각 · 이 문서에만 있는 값 */
const doc = (t) =>
  t.page.evaluate(() => ({
    url: location.pathname + location.search + location.hash,
    n: history.length,
    origin: performance.timeOrigin,
    kept: window.__kept ?? null,
  }))
/**
 * 화면 새로고침(G11) — 질의를 붙여 열고 조각을 바꿔 끼운 뒤(기록은 그대로) press로 누르고, 다시 열린 문서를 본다.
 * 문서째인지는 이 문서에만 둔 값(__kept)이 사라지고 문서를 연 시각(performance.timeOrigin)이 늦어진 것으로 검사한다
 */
const reloadsBy = async (t, what, press) => {
  await t.open({ from: "list", k: "1" })
  await t.page.evaluate(() => {
    history.replaceState(null, "", "#g11")
    window.__kept = 1
  })
  const a = await doc(t)
  t.ok(
    /[?&]k=1(&|#)/.test(a.url) && a.url.endsWith("#g11"),
    `${what} 연 주소 ${a.url}`
  )
  await Promise.all([t.page.waitForEvent("load"), press()])
  await t.hydrated()
  const b = await doc(t)
  t.eq(b.url, a.url, `${what} 주소 그대로(질의 · 조각)`)
  t.eq(b.n, a.n, `${what} 기록 그대로`)
  t.eq(b.kept, null, `${what} 클라이언트 상태 새로(문서째)`)
  t.ok(b.origin > a.origin, `${what} 문서를 연 시각이 늦어짐`)
}
/** 앞 화면이 있는 채로 연다 */
const openFrom = async (t) => {
  // 하이드레이션 전: 앞 화면(기록 한 항목)만 만든다 — 다음 줄에서 이 페이지를 다시 연다
  await t.page.goto(`${t.base}/parts/busy-mark`)
  await t.open()
}

export default {
  slug: "back-button",
  tests: {
    "50:491 테두리 variant — 선 control-line 1px · 버튼과 링크가 같은 높이 · 뒤로 감":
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
        // 좌우 12 − 당김 6(ghost는 테두리 자리가 없다 — 데모 9의 그림 x 6)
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
    "히스토리가 있으면 앞 화면 — 클릭 · Space · Enter · 글 링크 스타일": async (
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
    "기본 글 「뒤로」 · 글 링크 스타일은 사이 4 · 24 이상 · 포커스 링": async (
      t
    ) => {
      await t.open()
      t.ok(/button "뒤로"/.test(await t.aria("@history")), "기본 글")
      t.eq(await t.css("@link", "column-gap"), "4px", "사이")
      t.ok((await t.rect("@link")).h >= 24, "터치 영역")
      t.eq(
        await t.css("@link", "color"),
        await t.token("@link", "link"),
        "링크색"
      )
      t.ok(/link "상품 목록"/.test(await t.aria("@link")), "역할")
      t.ok(/button "주문 목록"/.test(await t.aria("@link-history")), "버튼")
      const g = await t.rect('[data-testid="link"] svg')
      t.eq([g.w, g.h], [16, 16], "화살표")
      await t.$("@link-history").focus()
      await t.page.keyboard.press("Tab")
      await t.page.keyboard.press("Shift+Tab")
      t.eq(await t.focused(), "link-history", "포커스")
      t.eq(await t.css("@link-history", "outline-width"), "2px", "고리")
      t.eq(await t.css("@link-history", "outline-offset"), "2px", "띄움")
    },
    "자바스크립트가 없어도 href 뒤로는 이동": Object.assign(
      async (t) => {
        // 하이드레이션 전: 자바스크립트 끔 — 서버 HTML · 브라우저 기본 동작을 검사한다
        await t.page.goto(`${t.base}/parts/back-button`)
        await t.$("@href").click()
        await t.page.waitForURL("**/parts/button?from=list")
      },
      { context: { javaScriptEnabled: false } }
    ),
    "다시 시도 — 처리 중 내내 글 · 화살표 그대로 · 화살표만 되풀이해 돎 · 가운데 스피너 0 · 1.2초 뒤 바퀴 끝에 풀림 · 너비 그대로(W2 D2 71)":
      async (t) => {
        await t.open()
        await watch(t, "retry")
        await t.$("@retry").click()
        await freed(t)
        const [idle, ...rest] = await log(t)
        const end = rest.at(-1)
        const at = await pressed(t)
        const busy = [...rest, ...(await frames(t))].filter(
          (x) => x.busy === "true"
        )
        t.ok(busy.length > 10, `처리 중 기록 ${busy.length}`)
        t.eq(rest[0].busy, "true", "처음부터 막힘")
        for (const x of busy) {
          t.eq(x.turn, "kui-turn", "도는 중")
          t.eq(x.how, ["0.6s", "ease-in-out", "infinite"], "0.6초 되풀이")
          t.eq(
            [x.dot, x.label, x.iconShown],
            [false, "1", "1"],
            "글 · 화살표 그대로 · 가운데 스피너 0"
          )
          t.eq(x.iconAt, idle.iconAt, "화살표 위치")
        }
        // 첫 바퀴(0.6초) 뒤에도 돈다 — 옛 패턴은 여기서 가운데 스피너로 바뀌었다
        const later = busy.filter((x) => x.at - at > 700)
        t.ok(later.length > 3, `0.7초 뒤 처리 중 ${later.length}`)
        t.ok(
          new Set(later.map((x) => x.angle)).size > 2,
          "0.7초 뒤에도 화살표의 각이 바뀜(돎)"
        )
        t.ok(end.at - at >= 1180, `풀림 ${end.at - at}`)
        t.eq(end.turn, "none", "풀리면 멈춤")
        for (const x of rest) t.eq(x.box, idle.box, "상자")
        t.eq((await t.aria("@retry")).trim(), '- button "다시 시도"', "글")
        t.eq(await t.$("@runs").textContent(), "1", "실행")
      },
    "다시 시도 — 처리 중에 읽는 이름은 글 + 처리 중(지금처럼 · W2 D2 71)":
      async (t) => {
        await t.open()
        await watch(t, "slow")
        await t.$("@slow").click()
        await t.page
          .locator('[data-testid="slow"][data-pending="true"]')
          .waitFor()
        t.ok(
          /다시 시도/.test(await t.aria("@slow")) &&
            /처리 중/.test(await t.aria("@slow")),
          "이름"
        )
        await freed(t)
      },
    "다시 시도 iconPlacement — end면 화살표가 글 뒤 · 처리 중에도 그 자리에서 돎 · 너비는 start와 같음(세 밀도 · W2 D2 71)":
      async (t) => {
        for (const d of ["compact", "regular", "roomy"]) {
          await t.open({ density: d })
          const place = (id) =>
            t.$(id).evaluate((b) => {
              const g = b
                .querySelector(".kui-retry-icon")
                .closest(".kui-button-icon")
                .getBoundingClientRect()
              const shown = b.querySelector(
                ":scope > .kui-stable > :first-child"
              )
              const r = document.createRange()
              r.selectNodeContents(shown)
              const l = r.getBoundingClientRect()
              return { icon: [g.x, g.right], label: [l.x, l.right] }
            })
          const s = await place("@retry")
          t.ok(s.icon[1] <= s.label[0] + 0.5, `${d} start: 화살표 → 글`)
          const e = await place("@retry-end")
          t.ok(
            e.label[1] <= e.icon[0] + 0.5,
            `${d} end: 글 → 화살표(글 끝 ${e.label[1]} · 화살표 ${e.icon[0]})`
          )
          t.near(
            (await t.rect("@retry-end")).w,
            (await t.rect("@retry")).w,
            0.01,
            `${d} 너비 = start`
          )
          if (d !== "regular") continue
          await watch(t, "retry-end")
          await t.$("@retry-end").click()
          await freed(t)
          const [idle] = await log(t)
          const busy = (await frames(t)).filter((x) => x.busy === "true")
          t.ok(busy.length > 10, `end 처리 중 기록 ${busy.length}`)
          for (const x of busy) {
            t.eq(
              [x.turn, x.dot, x.label, x.iconShown],
              ["kui-turn", false, "1", "1"],
              "end 도는 중 · 글 그대로"
            )
            t.eq(x.iconAt, idle.iconAt, "end 화살표 위치")
          }
        }
      },
    "연달아 다섯 번 — 한 번만": async (t) => {
      // 데모의 일 2초(setTimeout) — 쥔 시계로. 실제 시간이면 부하에서 다섯 클릭 · Enter가 2초를 넘겨 다시 실행됐다(SLOWMO=1500 옛 패턴 「3 ≠ 1」)
      await t.openHeld()
      for (let i = 0; i < 5; i++) await t.$("@slow").click({ force: true })
      await t.page.keyboard.press("Enter")
      t.ok(
        (await t.$("@slow").getAttribute("data-pending")) !== null,
        "전제: 누르는 동안 처리 중"
      )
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
        all.every((x) => !x.dot),
        "가운데 스피너 0(W2 D2 71)"
      )
      await t.$("@slow").click()
      t.eq(await t.$("@slow-runs").textContent(), "2", "다시")
    },
    "먼저 끝나도 한 바퀴는 다 돎": async (t) => {
      // 일(데모 0.05초 setTimeout)과 바퀴(CSS kui-turn 0.6초)를 둘 다 쥔다 — 일은 쥔 시계(t.tick), 바퀴는 도는 그 자리(data-turning이 붙는 관찰)에서
      // 멈춰 두었다가 일이 끝난 뒤 놓는다(모션 붙잡기). 실제 시간으로 검사하면 부하에서 일이 첫 바퀴 끝(0.6초)을 넘겨 두 바퀴가 됐다(LATE_TIMERS=600 · 1205-1247ms).
      // 한 바퀴는 화살표 모션의 바퀴 끝 사건(animationiteration · elapsedTime)으로 센다 — 풀릴 때 [600]ms 하나(0이면 바퀴 전에 풀림 · 둘이면 두 바퀴)
      await t.openHeld()
      await watch(t, "fast")
      await t.page.evaluate(() => {
        const el = document.querySelector('[data-testid="fast"]')
        const svg = el.querySelector(".kui-retry-icon")
        window.__turns = []
        window.__turnsAtFree = null
        svg.addEventListener("animationiteration", (e) =>
          window.__turns.push(Math.round(e.elapsedTime * 1000))
        )
        new MutationObserver(() => {
          if (el.hasAttribute("data-turning"))
            for (const a of svg.getAnimations()) a.pause()
          else window.__turnsAtFree ??= [...window.__turns]
        }).observe(el, { attributes: true, attributeFilter: ["data-turning"] })
      })
      await t.$("@fast").click()
      await t.tick(50)
      await t.page.evaluate(() => {
        for (const a of document
          .querySelector('[data-testid="fast"] .kui-retry-icon')
          .getAnimations())
          a.play()
      })
      await freed(t)
      const all = await log(t)
      t.eq(await t.page.evaluate(() => window.__turnsAtFree), [600], "한 바퀴")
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
    "동작 줄이기 — 돌지 않음 · 글 · 화살표 그대로 · 실행 같음(W2 D2 71)":
      Object.assign(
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
          // 동작 줄이기에서도 가운데 스피너로 바꾸지 않는다 — 글과 화살표가 그대로(W2 D2 71)
          t.eq(
            [all[1].busy, all[1].dot, all[1].label, all[1].iconShown],
            ["true", false, "1", "1"],
            "글 · 화살표 그대로"
          )
          t.eq(await t.$("@slow-runs").textContent(), "1", "실행")
        },
        { context: { reducedMotion: "reduce" } }
      ),
    "화면 새로고침(G11) — 누르면 지금 주소의 문서를 다시 엶 · 질의 · 조각 · 기록 그대로":
      async (t) => {
        await reloadsBy(t, "누름", () => t.$("@reload").click())
        await reloadsBy(t, "sm 누름", () => t.$("@reload-sm").click())
      },
    "화면 새로고침(G11) — 키보드 Enter · Space로도 같음": async (t) => {
      for (const key of ["Enter", "Space"])
        await reloadsBy(t, key, async () => {
          await t.$("@reload").focus()
          await t.page.keyboard.press(key)
        })
    },
    "화면 새로고침(G11) — 버튼(링크 아님) · 접근성 이름 「화면 새로고침」 · 테두리 variant · md는 다시 시도와 같은 높이 · sm은 --kui-c-h-sm(세 밀도)":
      async (t) => {
        for (const d of ["compact", "regular", "roomy"]) {
          await t.open({ density: d })
          for (const id of ["reload", "reload-sm"]) {
            t.eq(
              await t
                .$(`@${id}`)
                .evaluate((e) => [
                  e.tagName,
                  e.getAttribute("type"),
                  e.hasAttribute("href"),
                  e.dataset.slot,
                ]),
              ["BUTTON", "button", false, "reload-button"],
              `${d} ${id} 요소`
            )
            t.ok(
              /button "화면 새로고침"/.test(await t.aria(`@${id}`)),
              `${d} ${id} 역할과 이름`
            )
            t.eq(
              await t.css(`@${id}`, "background-color"),
              await t.token(`@${id}`, "surface"),
              `${d} ${id} 테두리 variant`
            )
          }
          t.eq(
            (await t.rect("@reload")).h,
            (await t.rect("@retry")).h,
            `${d} md 높이`
          )
          t.near(
            (await t.rect("@reload-sm")).h,
            SZ[d]["c-h-sm"],
            0.5,
            `${d} sm 높이`
          )
        }
        t.eq(
          await t.page.getByRole("button", { name: "화면 새로고침" }).count(),
          2,
          "두 버튼 모두 이름으로 찾음"
        )
      },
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
