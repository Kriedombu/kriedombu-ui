// 90 Gallery — 명세 40의 테스트 케이스 · 유즈케이스 UC-90 · 05 40-20
import { easeNums, easeOf } from "../lib.mjs"

const EASE_OUT = easeNums("out-css")
const q = (id, s = "") => `[data-testid="${id}"] ${s}`
const pos = (t, id) =>
  t.$(q(id, '[data-slot="gallery-position"]')).textContent()
const next = (t, id) => t.$(q(id, '[data-slot="gallery-next"]')).click()
const prev = (t, id) => t.$(q(id, '[data-slot="gallery-prev"]')).click()
const thumb = (t, id, i) => t.page.locator(q(id, ".kui-gallery-thumb")).nth(i)
/** 보이는 장 수 — 모션이 끝난 뒤 */
const visible = (t, id) =>
  t.page
    .locator(q(id, '[data-slot="gallery-slide"]'))
    .evaluateAll(
      (els) =>
        els.filter((el) => getComputedStyle(el).visibility === "visible").length
    )
/** animate 호출을 적는다 — 시각에 매이지 않게 호출한 것 자체를 본다 */
const record = (t) =>
  t.page.addInitScript(() => {
    window.__anims = []
    const orig = Element.prototype.animate
    Element.prototype.animate = function (k, o) {
      if (this.dataset?.slot === "gallery-slide")
        window.__anims.push({
          g: this.closest("[data-testid]")?.dataset.testid,
          slide: this.getAttribute("aria-label"),
          from: k[0].transform,
          duration: o?.duration,
          easing: o?.easing,
        })
      return orig.call(this, k, o)
    }
  })
const anims = (t) => t.page.evaluate(() => window.__anims.splice(0))
const touch = (t, id, dx, dy, type = "touch") =>
  t.$(q(id, '[data-slot="gallery-frame"]')).evaluate(
    (el, [dx, dy, type]) => {
      const r = el.getBoundingClientRect()
      const x = r.x + r.width / 2
      const y = r.y + r.height / 2
      const o = { bubbles: true, pointerType: type, pointerId: 7 }
      el.dispatchEvent(
        new PointerEvent("pointerdown", { ...o, clientX: x, clientY: y })
      )
      el.dispatchEvent(
        new PointerEvent("pointerup", {
          ...o,
          clientX: x + dx,
          clientY: y + dy,
        })
      )
    },
    [dx, dy, type]
  )

export default {
  slug: "gallery",
  tests: {
    "UC-90-01 다음 — 오른쪽에서 300ms ease-out(토큰 --kui-motion-slow-01 · --kui-ease-out-css) · 「2 / 5」 · 작은 사진 sel 두 겹 · 너비 그대로":
      async (t) => {
        await record(t)
        await t.open()
        const a = await thumb(t, "g5", 1).boundingBox()
        await next(t, "g5")
        t.eq(await pos(t, "g5"), "이미지 2 / 5", "위치")
        const r = await anims(t)
        t.eq(r.length, 2, "두 장만 모션")
        t.eq(
          r.map((x) => [x.slide, x.from, x.duration, easeOf(x.easing)]),
          [
            ["1 / 5", "translateX(0)", 300, EASE_OUT],
            ["2 / 5", "translateX(100%)", 300, EASE_OUT],
          ],
          "나가는 장 · 들어오는 장"
        )
        const th = thumb(t, "g5", 1)
        t.eq(await th.getAttribute("data-selected"), "true", "선택")
        // APG Carousel(Grouped) — 지금 장의 고르기 버튼은 Tab에 남음 · 눌림 상태는 쓰지 않음.
        // 지금 장은 aria-current(결정 174 B4 — aria-disabled는 NVDA가 「사용불가」로 읽음)
        t.eq(
          await th.getAttribute("aria-current"),
          "true",
          "지금 장 aria-current"
        )
        t.eq(await th.getAttribute("aria-disabled"), null, "aria-disabled 없음")
        t.eq(await th.getAttribute("aria-pressed"), null, "aria-pressed 없음")
        const sel = await t.token(q("g5"), "sel")
        // HeroUI의 바탕 전환이 끝나기를 지켜본다
        await th.evaluate(
          (el, want) =>
            new Promise((ok) => {
              const tick = () =>
                getComputedStyle(el).backgroundColor === want
                  ? ok()
                  : requestAnimationFrame(tick)
              tick()
            }),
          sel
        )
        t.eq(
          await th.evaluate((el) => getComputedStyle(el).backgroundColor),
          sel,
          "바탕 sel"
        )
        t.eq(
          await th.evaluate((el) => getComputedStyle(el).borderTopColor),
          await t.token(q("g5"), "sel-border"),
          "선 sel-border"
        )
        t.ok(
          /inset/.test(
            await th.evaluate((el) => getComputedStyle(el).boxShadow)
          ),
          "안쪽 한 겹"
        )
        t.eq(await th.boundingBox(), a, "너비 그대로")
      },
    "UC-90-02 끝 ↔ 처음 — 한 칸 모션이 빠지지 않음": async (t) => {
      await record(t)
      await t.open()
      await prev(t, "g5")
      t.eq(await pos(t, "g5"), "이미지 5 / 5", "처음에서 이전")
      t.eq(
        (await anims(t)).map((x) => [x.slide, x.from]),
        [
          ["1 / 5", "translateX(0)"],
          ["5 / 5", "translateX(-100%)"],
        ],
        "마지막 장이 왼쪽에서"
      )
      await next(t, "g5")
      t.eq(await pos(t, "g5"), "이미지 1 / 5", "끝에서 다음")
      t.eq(
        (await anims(t)).map((x) => [x.slide, x.from]),
        [
          ["5 / 5", "translateX(0)"],
          ["1 / 5", "translateX(100%)"],
        ],
        "첫 장이 오른쪽에서"
      )
    },
    "UC-90-03 빠르게 세 번 — 끝난 뒤 보이는 장 1 · 1 → 4 · onChange 세 번":
      async (t) => {
        await t.open()
        const b = t.$(q("g5", '[data-slot="gallery-next"]'))
        await b.click()
        await b.click()
        await b.click()
        t.eq(await pos(t, "g5"), "이미지 4 / 5", "위치")
        await t.page.waitForFunction(
          () =>
            document
              .querySelector('[data-testid="g5"]')
              .getAnimations({ subtree: true }).length === 0
        )
        t.eq(await visible(t, "g5"), 1, "보이는 장")
        t.eq(await t.$("@g5-count").textContent(), "3", "onChange")
      },
    "UC-90-04 작은 사진 1 → 4는 한 칸 · 고른 것을 다시 눌러도 그대로": async (
      t
    ) => {
      await record(t)
      await t.open()
      await thumb(t, "g5", 3).click()
      t.eq(await pos(t, "g5"), "이미지 4 / 5", "위치")
      t.eq(
        (await anims(t)).map((x) => [x.slide, x.from]),
        [
          ["1 / 5", "translateX(0)"],
          ["4 / 5", "translateX(100%)"],
        ],
        "거리와 상관없이 한 칸"
      )
      // 지금 장의 버튼은 눌러도 아무 일이 없다(옛 aria-disabled 때 Playwright가 기다려 force — 결정 174 B4 뒤에도 그대로 둠)(사람은 누를 수 있고 아무 일도 없다)
      await thumb(t, "g5", 3).click({ force: true })
      t.eq(
        await thumb(t, "g5", 3).getAttribute("data-selected"),
        "true",
        "그대로"
      )
      t.eq(await t.$("@g5-count").textContent(), "1", "onChange 한 번")
      await thumb(t, "g5", 0).click()
      t.eq(
        (await anims(t)).map((x) => x.from),
        ["translateX(0)", "translateX(-100%)"],
        "앞 사진은 왼쪽에서"
      )
    },
    "UC-90-05 ← → · 함께 누른 키면 넘기지 않음": async (t) => {
      await t.open()
      await t.$(q("g5", '[data-slot="gallery-next"]')).focus()
      await t.page.keyboard.press("ArrowRight")
      t.eq(await pos(t, "g5"), "이미지 2 / 5", "→")
      await t.page.keyboard.press("ArrowLeft")
      t.eq(await pos(t, "g5"), "이미지 1 / 5", "←")
      for (const m of ["Shift", "Control", "Meta", "Alt"]) {
        await t.$(q("g5", '[data-slot="gallery-next"]')).focus()
        await t.page.keyboard.press(`${m}+ArrowRight`)
        t.eq(await pos(t, "g5"), "이미지 1 / 5", `${m}`)
      }
    },
    "UC-90-06 Tab — 이전 → 다음 → 작은 사진 · 안 보이는 장은 inert": async (
      t
    ) => {
      await t.open()
      await t.$(q("g5", '[data-slot="gallery-prev"]')).focus()
      await t.page.keyboard.press("Tab")
      t.eq(
        await t.page.evaluate(() => document.activeElement.dataset.slot),
        "gallery-next",
        "다음"
      )
      await t.page.keyboard.press("Tab")
      t.eq(
        await t.page.evaluate(
          () =>
            document.activeElement.ariaLabel ??
            document.activeElement.getAttribute("aria-label")
        ),
        "이미지 1 보기",
        "작은 사진"
      )
      const inert = await t.page
        .locator(q("g5", '[data-slot="gallery-slide"]'))
        .evaluateAll((els) => els.map((el) => el.inert))
      t.eq(inert, [false, true, true, true, true], "inert")
      t.eq(
        await t.css(q("g5", ".kui-gallery-thumb:focus"), "outline-style"),
        "solid",
        "포커스 링"
      )
    },
    "UC-90-07 읽히는 것 — 위치만 polite · 지금 장 group 「i / n」 · 사진 글 · 버튼 aria-controls":
      async (t) => {
        await t.open()
        await next(t, "g5")
        // 알림은 숨긴 영역 — 보이는 위치 글은 낭독에서 숨김(결정 174 C11)
        const p = t.$(q("g5", '[data-slot="gallery-said"]'))
        t.eq(await p.getAttribute("aria-live"), "polite", "live")
        t.eq(await p.getAttribute("aria-atomic"), "true", "atomic")
        t.eq(await p.textContent(), "이미지 2 / 5", "옮긴 뒤 알림 글")
        t.eq(
          await t
            .$(q("g5", '[data-slot="gallery-position"]'))
            .getAttribute("aria-hidden"),
          "true",
          "보이는 위치 글 감춤"
        )
        t.eq(
          await t.$("@g5").getAttribute("aria-roledescription"),
          "슬라이드",
          "역할 설명(한국어 — 문구 gallery.carousel)"
        )
        const picker = t.$(q("g5", '[data-slot="gallery-thumbs"]'))
        t.eq(
          [
            await picker.getAttribute("role"),
            await picker.getAttribute("aria-label"),
          ],
          ["group", "표시할 이미지 선택"],
          "작은 사진 그룹 — 이름 붙은 group"
        )
        t.eq(
          await t.page
            .locator(q("g5", ".kui-gallery-thumb"))
            .evaluateAll((els) =>
              els.map((el) => el.getAttribute("aria-current"))
            ),
          [null, "true", null, null, null],
          "지금 장 버튼만 aria-current"
        )
        t.eq(
          await t.$("@g5").getAttribute("aria-label"),
          "이중골 택배 박스 A-12 이미지",
          "이름"
        )
        const slides = await t.page
          .locator(q("g5", '[data-slot="gallery-slide"]'))
          .evaluateAll((els) =>
            els.map((el) => [
              el.getAttribute("role"),
              el.getAttribute("aria-label"),
              el.getAttribute("aria-hidden"),
              el.getAttribute("aria-roledescription"),
            ])
          )
        t.eq(slides[1], ["group", "2 / 5", null, "이미지"], "지금 장")
        t.eq(slides[0][2], "true", "나머지 숨김")
        t.eq(
          await t.$(q("g5", "[data-current] img")).getAttribute("alt"),
          // 이름만 — 위치는 장 이름이 말함(결정 174 C11)
          "이중골 택배 박스 A-12",
          "사진 글"
        )
        const track = await t
          .$(q("g5", ".kui-gallery-track"))
          .getAttribute("id")
        t.eq(
          await t
            .$(q("g5", '[data-slot="gallery-next"]'))
            .getAttribute("aria-controls"),
          track,
          "aria-controls"
        )
        t.eq(
          await t
            .$(q("g5", '[data-slot="gallery-next"]'))
            .getAttribute("aria-label"),
          "다음 이미지",
          "버튼 이름"
        )
        t.eq(
          await t.$(q("g5", "[data-current] img")).getAttribute("loading"),
          "eager",
          "지금 장 eager"
        )
      },
    "UC-90-08 밀기 — 가로 90 넘김 · 25 아님 · 세로 아님 · 마우스 아님 · pan-y":
      async (t) => {
        await t.open()
        t.eq(
          await t.css(q("g5", '[data-slot="gallery-frame"]'), "touch-action"),
          "pan-y",
          "pan-y"
        )
        await touch(t, "g5", -90, 10)
        t.eq(await pos(t, "g5"), "이미지 2 / 5", "왼쪽으로 90")
        await touch(t, "g5", 90, 0)
        t.eq(await pos(t, "g5"), "이미지 1 / 5", "오른쪽으로 90")
        await touch(t, "g5", -25, 0)
        t.eq(await pos(t, "g5"), "이미지 1 / 5", "25")
        await touch(t, "g5", -50, 100)
        t.eq(await pos(t, "g5"), "이미지 1 / 5", "세로")
        await touch(t, "g5", -90, 0, "mouse")
        t.eq(await pos(t, "g5"), "이미지 1 / 5", "마우스")
      },
    "UC-90-09 · 05 40-20 한 장 · 0장 · 같은 주소 두 장": async (t) => {
      await t.open()
      for (const id of ["g1", "g0"]) {
        t.eq(
          await t.page.locator(q(id, "button")).count(),
          0,
          `${id} 버튼 · 작은 사진 없음`
        )
      }
      t.eq(
        await t.$(q("g1", "img")).getAttribute("alt"),
        "이중골 택배 박스 A-12",
        "한 장 글 「{이름}」"
      )
      t.eq(
        await t.$(q("g0", '[data-slot="photo"]')).getAttribute("aria-label"),
        "이중골 택배 박스 A-12",
        "0장은 플레이스홀더 한 장 · 이름 그대로"
      )
      t.eq(
        await t.$(q("g0", '[data-slot="photo"]')).getAttribute("data-photo"),
        "none",
        "플레이스홀더"
      )
      t.eq(
        await t.page.locator(q("gsame", ".kui-gallery-thumb")).count(),
        2,
        "두 장"
      )
      await thumb(t, "gsame", 1).click()
      t.eq(await pos(t, "gsame"), "이미지 2 / 2", "둘째 선택")
      t.eq(
        await thumb(t, "gsame", 0).getAttribute("aria-current"),
        null,
        "첫째 풀림"
      )
    },
    "UC-90-10 작은 사진 20장 — 부모 328 · 288에서 줄바꿈 · 넘침 0": async (
      t
    ) => {
      for (const w of [1280, 360, 320]) {
        await t.page.setViewportSize({ width: w, height: 900 })
        await t.open()
        for (const id of ["g20a", "g20b"]) {
          const box = await t.rect(q(id, ".kui-gallery-thumbs"))
          const last = await thumb(t, id, 19).boundingBox()
          t.ok(last.x + last.width <= box.right + 0.5, `${w} ${id} 칸 안`)
          t.ok(box.h > last.height * 2, `${w} ${id} 여러 줄`)
        }
        t.eq(
          await t.css(q("g20a", ".kui-gallery-thumbs"), "row-gap"),
          "8px",
          "사이"
        )
        t.eq(await t.overflow(), 0, `${w} 넘침`)
      }
    },
    "UC-90-11 셋째가 깨짐 — 그 장과 작은 사진에 플레이스홀더 · 나머지는 넘어감":
      async (t) => {
        await t.open()
        await thumb(t, "g5", 2).click()
        await t.page.waitForFunction(
          () =>
            document.querySelector(
              '[data-testid="g5"] [data-slot="gallery-slide"][data-current]'
            )?.dataset.photo === "failed"
        )
        const cur = t.$(q("g5", "[data-current] .kui-gallery-photo"))
        t.eq(await cur.getAttribute("role"), "img", "역할")
        t.eq(
          await cur.getAttribute("aria-label"),
          "이중골 택배 박스 A-12 — 불러오지 못했습니다",
          "이름"
        )
        t.eq(
          await thumb(t, "g5", 2).getAttribute("data-photo"),
          "failed",
          "작은 사진"
        )
        await next(t, "g5")
        t.eq(await pos(t, "g5"), "이미지 4 / 5", "넘어감")
      },
    "UC-90-12 가만히 1분 — 저절로 넘어가지 않음": async (t) => {
      // 쥔 시계로 1분(심기만 한 시계는 실제 시간을 따라 흐른다 — check:test-waits ⑬)
      await t.openHeld()
      await t.tick(60000)
      t.eq(await pos(t, "g5"), "이미지 1 / 5", "그대로")
    },
    "UC-90-13 동작 줄이기 — 바로 바뀜": Object.assign(
      async (t) => {
        await record(t)
        await t.open()
        await next(t, "g5")
        t.eq(await anims(t), [], "모션 없음")
        t.eq(await visible(t, "g5"), 1, "보이는 장")
        t.eq(await pos(t, "g5"), "이미지 2 / 5", "위치")
      },
      { context: { reducedMotion: "reduce" } }
    ),
    "UC-90-13 강제 색상 — 선택한 작은 사진의 테두리가 2px": Object.assign(
      async (t) => {
        await t.open()
        t.eq(
          await thumb(t, "g5", 0).evaluate(
            (el) => getComputedStyle(el).borderTopWidth
          ),
          "2px",
          "선택"
        )
        t.eq(
          await thumb(t, "g5", 1).evaluate(
            (el) => getComputedStyle(el).borderTopWidth
          ),
          "1px",
          "평소"
        )
        t.eq(
          (await thumb(t, "g5", 0).boundingBox()).width,
          (await thumb(t, "g5", 1).boundingBox()).width,
          "너비 그대로"
        )
      },
      { context: { forcedColors: "active" } }
    ),
    "UC-90-14 · 05 40-20 defaultIndex · 조절 · 벗어난 index는 끝 장": async (
      t
    ) => {
      await t.open()
      t.eq(await pos(t, "gdef"), "이미지 3 / 5", "defaultIndex")
      t.eq(await pos(t, "gctl"), "이미지 2 / 5", "조절")
      await next(t, "gctl")
      t.eq(await t.$("@gctl-at").textContent(), "2", "onChange")
      t.eq(await pos(t, "gctl"), "이미지 3 / 5", "조절 반영")
      await t.$("@gctl-first").click()
      t.eq(await pos(t, "gctl"), "이미지 1 / 5", "밖에서 바꿈")
      t.eq(await pos(t, "gout"), "이미지 5 / 5", "벗어난 index")
    },
    "크기 — 작은 사진 c-h × 2 · 버튼 c-h 네모 · 좌우 8 · 위치 글 오른쪽 아래 8 · 템플릿 radius card-r":
      async (t) => {
        for (const [d, h] of [
          ["compact", 32],
          ["regular", 40],
          ["roomy", 48],
        ]) {
          await t.open({ density: d })
          const th = await thumb(t, "g5", 0).boundingBox()
          t.eq([th.width, th.height], [h * 2, h * 2], `${d} 작은 사진`)
          const f = await t.rect(q("g5", '[data-slot="gallery-frame"]'))
          const p = await t.rect(q("g5", '[data-slot="gallery-prev"]'))
          const n = await t.rect(q("g5", '[data-slot="gallery-next"]'))
          t.eq([p.w, p.h], [h, h], `${d} 버튼`)
          t.eq(p.x - f.x, 8, `${d} 왼쪽 8`)
          t.eq(f.right - n.right, 8, `${d} 오른쪽 8`)
          t.near(p.y + p.h / 2, f.y + f.h / 2, 0.5, `${d} 세로 가운데`)
          const ps = await t.rect(q("g5", '[data-slot="gallery-position"]'))
          t.near(f.right - ps.right, 8, 0.1, `${d} 위치 글 오른쪽`)
          t.near(f.bottom - ps.bottom, 8, 0.1, `${d} 위치 글 아래`)
          const r = await t
            .$(q("g5", '[data-slot="gallery-frame"]'))
            .evaluate((el) => [
              getComputedStyle(el).borderTopLeftRadius,
              getComputedStyle(el).getPropertyValue("--kui-card-r").trim(),
            ])
          t.eq(r[0], r[1], `${d} radius`)
        }
      },
  },
}
