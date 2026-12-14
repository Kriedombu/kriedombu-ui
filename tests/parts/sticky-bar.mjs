// 60 StickyBar — 명세 50의 테스트 · UC-60
import { openAxe } from "../open-axe.mjs"
import { focusIs, gone, num, openBy, shown } from "../overlay-lib.mjs"
import { WAIT_MS } from "../lib.mjs"

const BAR = '[data-testid="bar"]'
const FOLD = `${BAR} [data-slot="sticky-bar-fold"]`
const TOGGLE = `${BAR} [data-slot="sticky-bar-toggle"]`
const SUM = `${BAR} [data-slot="sticky-bar-summary"]`
const item = (id) => `[data-testid="item-${id}"]`
const floatH = (t) =>
  t.page.evaluate(() =>
    parseFloat(
      document.documentElement.style.getPropertyValue("--kui-float-h") || "0"
    )
  )
/** 하단 고정 바 몫(쉬는 높이 합 — 결정 161 G14) */
const bottomH = (t) =>
  t.page.evaluate(() =>
    parseFloat(
      document.documentElement.style.getPropertyValue("--kui-bottom-h") || "0"
    )
  )
/** 포커스가 고정 바 안의 어느 행 · 조각인가 */
const inBar = (t) =>
  t.page.evaluate(() => {
    const a = document.activeElement
    return `${a?.closest('[data-slot="sticky-bar-item"]')?.dataset.testid ?? ""}/${a?.dataset.slot ?? ""}`
  })
/** 펼침 · 접음 · 너비 바꿈 뒤 고정 바가 멈출 때까지 — 접는 영역의 모션이 끝나고 바 상자가 두 프레임 동안 같을 때(시각을 세지 않는다) */
const steady = async (t) => {
  await t.still(FOLD)
  await t.still(BAR)
}
/** 수량 필드(16)의 입력 · 늘림 버튼 */
const qty = (id) => `[data-testid="${id}"] input:not([type="hidden"])`
const qtyMore = (id) => `[data-testid="${id}"] button[slot="increment"]`
/** 포커스가 그 수량 필드의 입력인가 */
const qtyFocused = async (t, id, what) => {
  let got = ""
  for (let i = 0; i < 50; i++) {
    got = await t.page.evaluate(() => {
      const a = document.activeElement
      return a?.tagName === "INPUT"
        ? (a.closest("[data-testid]")?.getAttribute("data-testid") ?? "")
        : (a?.getAttribute("data-testid") ?? a?.tagName ?? "")
    })
    if (got === id) return
    await t.wait(60)
  }
  t.eq(got, id, what)
}

export default [
  {
    slug: "sticky-bar",
    tests: {
      "펼친 목록 · 합계와 금액 한 줄 · 사이 8 · 보조 왼쪽 주 오른쪽(UC-60-01)":
        async (t) => {
          await t.open({ theme: "web" })
          t.eq(
            await t.$(TOGGLE).getAttribute("aria-expanded"),
            "true",
            "처음에 펼침"
          )
          t.eq(
            await t.page
              .locator(`${BAR} [data-slot="sticky-bar-item"]`)
              .count(),
            3,
            "줄 셋"
          )
          const l = await t.$(`${SUM} .kui-sticky-total > span`).boundingBox()
          const v = await t.$(`${SUM} .kui-sticky-value`).boundingBox()
          t.ok(Math.abs(l.y + l.height - (v.y + v.height)) < 4, "한 줄")
          t.near(v.x - (l.x + l.width), 8, 0.6, "사이 8")
          t.eq(
            await t.css(`${SUM} .kui-sticky-value`, "font-weight"),
            "600",
            "금액 600"
          )
          const q = await t.rect("@quote")
          const c = await t.rect("@cart")
          t.ok(q.right <= c.x, "보조 왼쪽 · 주 오른쪽")
          const b = await t.rect(BAR)
          t.near(b.bottom, 900, 0.5, "아래에 붙음")
          t.eq(await t.css(BAR, "position"), "fixed", "고정")
          t.eq(
            await t.css(BAR, "border-top-color"),
            await t.token(BAR, "separator"),
            "위 선"
          )
          t.ok(
            /rgba?\(0, 0, 0, 0\.06\) 0px -4px 12px/.test(
              await t.css(BAR, "box-shadow")
            ),
            "위 그림자"
          )
          t.eq(await t.css(BAR, "padding-left"), "16px", "--gut")
          t.eq(await t.css(BAR, "z-index"), "30", "레이어")
        },
      "펼침 · 접음 — Enter · Space · inert · 읽는 글 · 이름 잇기(UC-60-02)":
        async (t) => {
          for (const d of ["compact", "regular", "roomy"]) {
            await t.open({ density: d })
            const h0 = (await t.rect(BAR)).h
            await t.$(TOGGLE).focus()
            t.ok(
              /선택한 품목 접기/.test(await t.$(TOGGLE).textContent()),
              "접기"
            )
            const list = await t.$(`${BAR} .kui-sticky-list`).getAttribute("id")
            t.eq(await t.$(TOGGLE).getAttribute("aria-controls"), list, "이음")
            await t.page.keyboard.press("Enter")
            await steady(t)
            t.eq(
              await t.$(TOGGLE).getAttribute("aria-expanded"),
              "false",
              "접힘"
            )
            t.eq(await t.$(FOLD).evaluate((e) => e.inert), true, "inert")
            t.near((await t.rect(FOLD)).h, 0, 0.5, `${d} 높이 0`)
            t.ok(
              /선택한 품목 보기/.test(await t.$(TOGGLE).textContent()),
              "보기"
            )
            t.ok((await t.rect(BAR)).h < h0 - 100, `${d} 낮아짐`)
            // Tab이 접힌 목록에 안 들어간다
            const seen = []
            for (let i = 0; i < 3; i++) {
              await t.page.keyboard.press("Tab")
              seen.push(await inBar(t))
            }
            t.ok(
              seen.every((s) => s.startsWith("/")),
              `${d} 목록에 안 들어감 ${seen}`
            )
            await t.$(TOGGLE).focus()
            await t.page.keyboard.press("Space")
            await steady(t)
            t.eq(
              await t.$(TOGGLE).getAttribute("aria-expanded"),
              "true",
              "펼침"
            )
            t.near((await t.rect(BAR)).h, h0, 0.6, `${d} 같은 높이`)
          }
        },
      "키보드 포커스가 고정 바에 가리면 올림 · 고정 바 위에 온전히 보임(UC-60-03)":
        async (t) => {
          await t.page.setViewportSize({ width: 1280, height: 700 })
          await t.open()
          await t.$(qty("q0")).focus()
          for (let i = 0; i < 24; i++) {
            await t.page.keyboard.press("Tab")
            // 브라우저의 포커스 스크롤 · 고정 바 위로 올림(page-vars — 포커스 다음 프레임)이 끝난 뒤의 위치
            await t.still(":focus", { frames: 3 })
            const r = await t.page.evaluate(() => {
              const a = document.activeElement
              return a?.closest('[data-slot="sticky-bar"]') ||
                a === document.body
                ? null
                : a.getBoundingClientRect().bottom
            })
            if (r === null) break
            const top = (await t.rect(BAR)).y
            t.ok(r <= top + 0.5, `${i} ${r} ≤ ${top}`)
          }
        },
      "마우스 · 터치로 누르면 화면이 움직이지 않음(UC-60-04)": Object.assign(
        async (t) => {
          await t.open()
          const bar = await t.rect(BAR)
          // 고정 바에 반쯤 가린 필드를 만든다
          await t.page.evaluate((top) => {
            const el = document.querySelector(
              '[data-testid="q5"] input:not([type="hidden"])'
            )
            window.scrollTo(
              0,
              el.getBoundingClientRect().top + scrollY - top + 16
            )
          }, bar.y)
          await t.wait(200)
          const y = await t.page.evaluate(() => scrollY)
          const r = await t.rect(qty("q5"))
          t.ok(r.bottom > bar.y && r.y < bar.y, "반쯤 가림")
          await t.page.touchscreen.tap(r.x + 10, r.y + 6)
          await t.wait(300)
          await qtyFocused(t, "q5", "포커스")
          t.eq(await t.page.evaluate(() => scrollY), y, "그대로")
        },
        { context: { hasTouch: true, viewport: { width: 400, height: 700 } } }
      ),
      "항목 제거 — 다음(없으면 앞) 항목의 같은 버튼 · 마지막이면 고정 바 밖 마지막 필드(UC-60-05)":
        async (t) => {
          await t.open()
          // 수량 필드 안의 버튼(늘림)에서 나왔으면 그 필드의 입력으로 돌아온다
          await t.$(qtyMore("q3")).focus()
          const rm = (id) =>
            t.page.locator(`${item(id)} [data-slot="sticky-bar-remove"]`)
          await rm("box").focus()
          await t.page.keyboard.press("Enter")
          await t.wait(150)
          t.eq(await inBar(t), "item-tape/sticky-bar-remove", "다음 항목")
          await t.wait(500)
          await t.page.keyboard.press("Tab")
          await rm("bag").focus()
          await t.page.keyboard.press("Enter")
          await t.wait(150)
          t.eq(await inBar(t), "item-tape/sticky-bar-remove", "앞 항목")
          await t.wait(500)
          await t.page.keyboard.press("Enter")
          await t.page.locator(BAR).waitFor({ state: "detached" })
          await qtyFocused(t, "q3", "수량 필드의 입력")
          t.eq(await num(t, "hidden"), "1", "onHidden")
          t.eq(await floatH(t), 0, "높이를 지움")
        },
      "두 번 클릭이 다음 항목까지 제거하지 않음": async (t) => {
        // 0.5초 막음은 performance.now로 측정한다(StickyBar.tsx AGAIN_MS) — 쥔 시계로(두 클릭 사이가 부하에서 0.5초를 넘어도 막음 안)
        await t.openHeld()
        await t.dbl(
          t.page.locator(`${item("box")} [data-slot="sticky-bar-remove"]`)
        )
        await t.wait(200)
        t.eq(
          await t.page.locator(`${BAR} [data-slot="sticky-bar-item"]`).count(),
          2,
          "한 항목만"
        )
      },
      "고정 바 밖 필드가 없었으면 본문 · returnFocus가 있으면 그것(UC-60-05)":
        async (t) => {
          for (const [q, want] of [
            [{}, "main"],
            [{ back: 1 }, "tail"],
          ]) {
            await t.open(q)
            await t.$("@cart").click()
            await t.page.locator(BAR).waitFor({ state: "detached" })
            await focusIs(t, want)
          }
        },
      "전체 비우기 — muted · 올리면 위험 글 · 확인 다이얼로그 뒤 고정 바 밖 필드(UC-60-06)":
        async (t) => {
          await t.open({ theme: "web" })
          await t.$(qty("q2")).focus()
          const C = `${BAR} [data-slot="sticky-bar-clear"]`
          t.eq(await t.css(C, "color"), await t.token(C, "muted"), "muted")
          t.eq(
            await t.css(C, "background-color"),
            "rgba(0, 0, 0, 0)",
            "바탕 없음"
          )
          await t.$(C).hover()
          await t.wait(250)
          t.eq(
            await t.css(C, "color"),
            await t.token(C, "danger-soft-foreground"),
            "올림"
          )
          await t.$(C).click()
          await shown(t, "confirm-dialog")
          await t.$('[data-slot="confirm-cancel"]').click()
          await gone(t, "confirm-dialog")
          await focusIs(t, "sticky-bar-clear", "닫기면 연 버튼")
          await t.$(C).click()
          await shown(t, "confirm-dialog")
          await t.$('[data-slot="confirm-action"]').click()
          await gone(t, "confirm-dialog")
          await qtyFocused(t, "q2", "비우면 고정 바 밖 필드")
        },
      "처리 중 — 한 번 · 누른 것만 처리 중 · 다른 버튼 비활성 · 너비 그대로(UC-60-07)":
        async (t) => {
          // 데모의 처리 흉내 0.6초(setTimeout) — 쥔 시계로(실제 시간으로 측정하면 부하에서 0.08초 앞 · 0.78초 뒤가 어긋난다)
          await t.openHeld()
          const a = await t.rect("@cart")
          const q = await t.rect("@quote")
          await t.dbl(t.$("@quote"))
          await t.tick(80)
          t.eq(await num(t, "sent"), "1", "한 번")
          t.eq(
            await t.$("@quote").getAttribute("aria-disabled"),
            "true",
            "처리 중"
          )
          t.eq(await t.css("@quote", "opacity"), "1", "흐리지 않음")
          t.eq(await t.$("@cart").isDisabled(), true, "다른 버튼")
          t.eq(
            [(await t.rect("@cart")).w, (await t.rect("@quote")).w],
            [a.w, q.w],
            "너비"
          )
          await t.tick(700)
          await t.page
            .locator('[data-testid="cart"]:enabled')
            .waitFor({ timeout: WAIT_MS })
            .catch(() => {})
          t.eq(await t.$("@cart").isDisabled(), false, "풀림")
        },
      "거절 — 늘 있는 polite 라이브 리전에서 · 안쪽 role=alert 0(UC-60-08)":
        async (t) => {
          await t.open()
          const N = `${BAR} .kui-sticky-notice`
          t.eq(await t.$(N).getAttribute("aria-live"), "polite", "라이브 리전")
          t.eq((await t.css(N, "display")) !== "none", true, "숨기지 않음")
          const h = (await t.rect(N)).h
          t.eq(h, 0, "빈 라이브 리전 0")
          await t.$("@quote").click()
          await t.page.locator(`${N} [data-slot="alert"]`).waitFor()
          t.eq(
            await t.page
              .locator(`${N} [role="alert"], ${N} [role="status"]`)
              .count(),
            0,
            "두 번 읽지 않음"
          )
        },
      "−/+ 이름 · 최소면 이유가 이름에 · 눌러도 그대로 · 포커스를 받음(UC-60-09)":
        async (t) => {
          await t.open()
          const less = (id) => `${item(id)} [data-slot="sticky-bar-less"]`
          const more = (id) => `${item(id)} [data-slot="sticky-bar-more"]`
          const name = (s) => t.$(s).getAttribute("aria-label")
          t.eq(
            await name(less("tape")),
            "『포장 테이프』 선택한 수량 줄이기",
            "줄이기"
          )
          t.eq(
            await name(more("tape")),
            "『포장 테이프』 선택한 수량 늘리기",
            "늘리기"
          )
          t.eq(
            await name(less("box")),
            "『택배박스 2호』 선택한 수량 줄이기 — 최소 주문 수량 2묶음이라 더 줄일 수 없습니다",
            "이유"
          )
          t.eq(
            await t.$(less("box")).getAttribute("aria-disabled"),
            "true",
            "aria-disabled"
          )
          t.eq(await t.css(less("box"), "opacity"), "0.5", "0.5")
          await t.$(less("box")).focus()
          t.eq(await inBar(t), "item-box/sticky-bar-less", "포커스")
          await t.page.keyboard.press("Enter")
          await t.$(less("box")).click({ force: true })
          t.ok(/2묶음/.test(await t.$(item("box")).innerText()), "그대로")
          await t.$(more("box")).click()
          t.ok(/3묶음/.test(await t.$(item("box")).innerText()), "늘림")
          await t.$(less("box")).click()
          t.ok(/2묶음/.test(await t.$(item("box")).innerText()), "줄임")
          t.eq(
            await inBar(t),
            "item-box/sticky-bar-less",
            "막혀도 포커스 그대로"
          )
          const n = `${item("box")} [data-slot="sticky-bar-name"]`
          t.eq(await t.$(n).getAttribute("title"), null, "title 없음(05 30-1)")
        },
      "긴 이름 · 열 자리 금액 · 1 · 99 · 100 — 360 · 320 넘침 0 · 목록 안 스크롤 · 잘리면 툴팁(UC-60-10)":
        async (t) => {
          for (const [w, d] of [
            [360, "compact"],
            [320, "compact"],
            [360, "roomy"],
          ])
            for (const n of [1, 99, 100]) {
              await t.page.setViewportSize({ width: w, height: 700 })
              await t.open({ many: n, density: d })
              const at = `${w} ${d} ${n}`
              t.eq(await t.overflow(), 0, `${at} 넘침`)
              t.eq(
                await t.$(BAR).evaluate((e) => e.scrollWidth - e.clientWidth),
                0,
                `${at} 고정 바 넘침`
              )
              const l = await t.rect(`${BAR} .kui-sticky-list`)
              t.ok(l.h <= 240.5 && l.h <= 245.5, `${at} 목록 ${l.h}`)
              if (n > 1)
                t.near(l.h, Math.min(240, 700 * 0.35), 1, `${at} 목록 높이`)
              const q = await t.rect("@quote")
              const c = await t.rect("@cart")
              if (d === "compact")
                t.near(q.w, c.w, 0.6, `${at} 두 칸 같은 너비`)
            }
          await t.page.setViewportSize({ width: 360, height: 700 })
          await t.open({ many: 2 })
          const N = `${BAR} [data-slot="sticky-bar-name"]`
          t.ok(
            await t.$(N).evaluate((e) => e.scrollWidth > e.clientWidth),
            "한 줄 말줄임"
          )
          t.eq(await t.css(N, "text-overflow"), "ellipsis", "말줄임")
          // 웹킷은 Tab이 링크를 건너뛴다 — 키를 한 번 누른 뒤 포커스를 준다(focus-visible)
          await t.page.keyboard.press("Shift")
          await t.$(N).focus()
          await t.page.locator('[role="tooltip"]').waitFor()
          t.ok(
            /온누리농산물/.test(
              await t.page.locator('[role="tooltip"]').innerText()
            ),
            "툴팁 전체 글"
          )
        },
      "−/+ 높이는 --c-h − 4 · 터치 영역 24(UC-60-10)": async (t) => {
        for (const [d, h] of [
          ["compact", 28],
          ["regular", 36],
          ["roomy", 44],
        ]) {
          await t.open({ density: d })
          const r = await t.rect(
            `${item("tape")} [data-slot="sticky-bar-more"]`
          )
          t.eq([r.w, r.h], [h, h], d)
        }
      },
      "합계와 금액 — 360에서 한 줄(UC-60-10)": async (t) => {
        await t.page.setViewportSize({ width: 360, height: 800 })
        await t.open()
        const l = await t.$(`${SUM} .kui-sticky-total > span`).boundingBox()
        const v = await t.$(`${SUM} .kui-sticky-value`).boundingBox()
        t.ok(v.x > l.x + l.width && Math.abs(l.y - v.y) < 6, "한 줄")
        t.near(
          (await t.rect("@quote")).w,
          (await t.rect("@cart")).w,
          0.6,
          "두 칸"
        )
      },
      "저장 바 — 0이면 없음 · 1 · 100 · 나타날 때 한 번 읽음 · 테두리와 radius(UC-60-11 · 05 50-8)":
        async (t) => {
          await t.open({ bar: "save", radius: "base", density: "compact" })
          const B = '[data-testid="save"]'
          const st = t.page.locator('[data-slot="sticky-bar-status"]')
          t.eq(await t.page.locator(B).count(), 0, "0이면 없음")
          t.eq(await st.textContent(), "", "빈 자리")
          t.eq(await floatH(t), 0, "높이 0")
          await t.$("@changed-1").click()
          await t.page.locator(B).waitFor()
          t.ok(/바뀐 곳 1\b/.test(await t.$(B).innerText()), "1")
          t.eq(await st.textContent(), "바뀐 곳 1", "읽음")
          await t.$("@changed-100").click()
          t.ok(/바뀐 곳 100/.test(await t.$(B).innerText()), "100")
          t.eq(await st.textContent(), "바뀐 곳 1", "바뀔 때는 다시 안 읽음")
          t.eq(
            await t.css(B, "border-left-color"),
            await t.token(B, "border"),
            "테두리"
          )
          t.eq(await t.css(B, "border-top-left-radius"), "8px", "radius")
          t.eq(
            await t.page.locator(`${B} button`).allInnerTexts(),
            ["취소", "저장"],
            "버튼 둘"
          )
          t.ok(
            (await floatH(t)) >= (await t.rect(B)).h,
            "높이에 띄운 자리 포함"
          )
          // 띄움(--_gap)도 자리에 — 고정 바 윗변까지가 하단 바 몫(G14 곁 2)
          const vh = await t.page.evaluate(() => window.innerHeight)
          t.near(
            await bottomH(t),
            vh - (await t.rect(B)).y,
            1.1,
            "하단 바 높이 = 띄움 + 바"
          )
          await t.$("@changed-0").click()
          await t.page.locator(B).waitFor({ state: "detached" })
          t.eq(await st.textContent(), "", "비움")
          t.eq(await bottomH(t), 0, "사라지면 0")
        },
      "바 높이를 문서에 · 하단 바 높이와 html 아래 여백이 같은 높이 · 접으면 따라감(UC-60-12 · G14)":
        async (t) => {
          await t.open()
          t.eq(
            await t.page.locator('[data-slot="sticky-bar-space"]').count(),
            0,
            "스페이서 div 없음 — 여백은 html 한 곳"
          )
          const same = async (at) => {
            const h = (await t.rect(BAR)).h
            t.near(await floatH(t), h, 1.1, `${at} --kui-float-h`)
            t.near(await bottomH(t), h, 1.1, `${at} --kui-bottom-h`)
            t.near(
              parseFloat(await t.css("html", "padding-bottom")),
              h,
              1.1,
              `${at} html 아래 여백`
            )
          }
          await same("펼침")
          await t.$(TOGGLE).click()
          await steady(t)
          await same("접음")
          await t.page.setViewportSize({ width: 360, height: 800 })
          await steady(t)
          await same("360")
          await t.page.evaluate(() =>
            window.scrollTo(0, document.documentElement.scrollHeight)
          )
          await t.wait(200)
          t.ok(
            (await t.rect("@hidden")).bottom <= (await t.rect(BAR)).y + 0.5,
            "마지막 내용이 안 가림"
          )
        },
      "템플릿 안 sticky — 템플릿에 높이 · 가린 버튼을 올림(UC-60-12)": async (
        t
      ) => {
        await t.open({ bar: "none" })
        const F = '[data-testid="frame"]'
        const B = '[data-testid="framed"]'
        t.near(
          await t
            .$(F)
            .evaluate((e) =>
              parseFloat(e.style.getPropertyValue("--kui-float-h"))
            ),
          (await t.rect(B)).h,
          1.1,
          "템플릿에 적음"
        )
        t.eq(await floatH(t), 0, "문서에는 안 적음")
        await t.$(F).focus()
        // 포커스가 건 스크롤이 멈출 때까지(웹킷 · 파이어폭스는 다음 프레임에 굴림 — check:test-waits ⑪)
        await t.still(":focus", { frames: 3 })
        for (let i = 0; i < 11; i++) {
          await t.page.keyboard.press("Tab")
          // 포커스가 건 스크롤이 멈출 때까지(웹킷 · 파이어폭스는 다음 프레임에 굴림 — check:test-waits ⑪)
          await t.still(":focus", { frames: 3 })
          const bottom = await t.page.evaluate(
            () => document.activeElement.getBoundingClientRect().bottom
          )
          t.ok(bottom <= (await t.rect(B)).y + 0.5, `${i}`)
        }
      },
      "화면 키보드가 올라오면 그 위로 · 내려가면 돌아옴 · 핀치는 세지 않음":
        async (t) => {
          await t.page.setViewportSize({ width: 360, height: 800 })
          await t.open()
          const vv = (height, scale = 1) =>
            t.page.evaluate(
              ([h, s]) => {
                const v = window.visualViewport
                Object.defineProperty(v, "height", {
                  configurable: true,
                  get: () => h,
                })
                Object.defineProperty(v, "scale", {
                  configurable: true,
                  get: () => s,
                })
                v.dispatchEvent(new Event("resize"))
              },
              [height, scale]
            )
          await vv(500)
          await t.wait(100)
          t.near((await t.rect(BAR)).bottom, 500, 1, "가상 키보드 위")
          t.ok((await floatH(t)) >= 300, "올라간 만큼 더 비움")
          await vv(400, 2)
          await t.wait(100)
          t.near((await t.rect(BAR)).bottom, 800, 1, "핀치는 그대로")
          await vv(800)
          await t.wait(100)
          t.near((await t.rect(BAR)).bottom, 800, 1, "돌아옴")
        },
      "아래 안전 영역을 더함 — 규칙에 env": async (t) => {
        await t.open()
        const has = await t.page.evaluate(() => {
          const walk = (rules) =>
            [...rules].some((r) =>
              r.cssRules?.length && !r.selectorText
                ? walk(r.cssRules)
                : r.selectorText === ".kui-sticky" &&
                  /safe-area-inset-bottom/.test(r.cssText)
            )
          return [...document.styleSheets].some((s) => {
            try {
              return walk(s.cssRules)
            } catch {
              return false
            }
          })
        })
        t.eq(has, true, "env(safe-area-inset-bottom)")
      },
      "동작 줄이기 — 바로 바뀜(UC-60-13)": async (t) => {
        await t.open()
        t.ok(/0\.2s/.test(await t.css(FOLD, "transition-duration")), "200ms")
        await t.page.emulateMedia({ reducedMotion: "reduce" })
        await t.$(TOGGLE).click()
        await t.wait(30)
        t.near((await t.rect(FOLD)).h, 0, 0.5, "바로")
      },
      "제어됨 — 접힌 채 시작": async (t) => {
        await t.open({ bar: "none" })
        const T = '[data-testid="folded"] [data-slot="sticky-bar-toggle"]'
        t.eq(await t.$(T).getAttribute("aria-expanded"), "false", "접힘")
        await t.$(T).click()
        t.eq(await t.$(T).getAttribute("aria-expanded"), "true", "펼침")
      },
      "확인 다이얼로그가 열리면 고정 바 위에 뜸 · 토스트는 고정 바 위로":
        async (t) => {
          await t.open()
          await openBy(t, "cart", "toast").catch(() => {})
          const toast = t.page.locator('[data-slot="toast"]').first()
          await toast.waitFor()
          await t.open()
          await t.$(`${BAR} [data-slot="sticky-bar-clear"]`).click()
          await shown(t, "confirm-dialog")
          const z = await t.page.evaluate(() => {
            const b = document
              .querySelector('[data-testid="bar"]')
              .getBoundingClientRect()
            return Boolean(
              document
                .elementFromPoint(b.x + 20, b.y + 10)
                ?.closest(".kui-backdrop")
            )
          })
          t.eq(z, true, "가림막이 위")
        },
      "열린 채 axe — 펼침 · 거절 알림": openAxe(async (t) => {
        await t.$("@quote").click()
        await t.page
          .locator(`${BAR} .kui-sticky-notice [data-slot="alert"]`)
          .waitFor()
      }),
      "열린 채 axe — 저장 바": openAxe(async (t) => {
        await t.$("@changed-3").click()
      }),
      "인쇄에서 감춤": async (t) => {
        await t.open()
        await t.page.emulateMedia({ media: "print" })
        t.eq(await t.css(BAR, "display"), "none", "감춤")
      },
    },
  },
  {
    // 화면 높이 템플릿 옆 하단 고정 바(결정 161 G14) — 셸 템플릿 데모의 하단 바 사례(?bottom=)
    slug: "sticky-bar",
    path: "/frame-demo/plain-frame",
    tests: {
      "짧은 페이지 FocusPage 옆 고정 바 — 헛 스크롤 없음 · 화면 높이가 고정 바만큼 줆(G14-1)":
        async (t) => {
          await t.page.setViewportSize({ width: 360, height: 800 })
          await t.open({ bottom: "bar" })
          const h = (await t.rect(BAR)).h
          t.near(await bottomH(t), h, 1.1, "--kui-bottom-h")
          const m = await t.page.evaluate(() => ({
            room: document.documentElement.scrollHeight - window.innerHeight,
            grid: document
              .querySelector(".kui-focus-grid")
              .getBoundingClientRect().bottom,
          }))
          t.ok(m.room <= 0.5, `헛 스크롤 ${m.room}px`)
          t.ok(
            m.grid <= (await t.rect(BAR)).y + 0.5,
            "화면 높이 템플릿 아래 끝이 고정 바 위"
          )
        },
      "앱 바 + 저장 바 — 쌓아 올림 · 높이는 합 · 헛 스크롤 없음(G14-2)": async (
        t
      ) => {
        await t.page.setViewportSize({ width: 360, height: 800 })
        await t.open({ bottom: "two" })
        const app = await t.rect("@app-bar")
        const save = await t.rect(BAR)
        const vh = await t.page.evaluate(() => window.innerHeight)
        t.near(app.bottom, vh, 0.6, "앱 바는 맨 아래")
        t.ok(save.bottom <= app.y + 0.5, "저장 바는 앱 바 위")
        t.ok(save.bottom < app.y - 0.5, "띄움을 두고")
        t.near(await bottomH(t), vh - save.y, 1.1, "--kui-bottom-h = 합")
        t.near(await floatH(t), vh - save.y, 1.1, "--kui-float-h = 맨 위 윗변")
        const room = await t.page.evaluate(
          () => document.documentElement.scrollHeight - window.innerHeight
        )
        t.ok(room <= 0.5, `헛 스크롤 ${room}px`)
      },
    },
  },
]
