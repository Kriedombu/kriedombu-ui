// 91 Rail — 명세 40의 테스트 · 유즈케이스 UC-91 · 05 40-8 · 40-21
import { ease, motionMs } from "../lib.mjs"

const q = (id, s = "") => `[data-testid="${id}"] ${s}`
const list = (id) => q(id, '[data-slot="rail-list"]')
const dots = (t, id) => t.page.locator(q(id, ".kui-rail-dot"))
const current = (t, id) =>
  dots(t, id).evaluateAll((els) =>
    els.findIndex((el) => el.getAttribute("aria-current") === "true")
  )
/** 스크롤이 멈출 때까지 지켜본다 — 공용 t.settledScroll(여섯 프레임 동안 같을 때 · 부드러운 굴림 · 붙임까지 · 5초 넘으면 실패) */
const settle = (t, id) => t.settledScroll(list(id), { frames: 6 })
const scroll = (t, id) => t.$(list(id)).evaluate((el) => el.scrollLeft)

export default [
  {
    slug: "rail",
    tests: {
      "UC-91-01 열두 장 — 항목 160 · 사이 16 · 아래 8 · 첫 화면에서 이전 aria-disabled · 점":
        async (t) => {
          await t.open()
          const items = t.page.locator(q("r12", ".kui-rail-item"))
          t.eq((await items.nth(0).boundingBox()).width, 160, "항목 너비")
          const [a, b] = [
            await items.nth(0).boundingBox(),
            await items.nth(1).boundingBox(),
          ]
          t.eq(b.x - (a.x + a.width), 16, "사이")
          t.eq(await t.css(list("r12"), "padding-bottom"), "8px", "아래")
          t.eq(
            await t
              .$(q("r12", '[data-slot="rail-prev"]'))
              .getAttribute("aria-disabled"),
            "true",
            "이전 막힘"
          )
          t.eq(
            await t
              .$(q("r12", '[data-slot="rail-next"]'))
              .getAttribute("aria-disabled"),
            null,
            "다음 열림"
          )
          t.ok((await dots(t, "r12").count()) > 1, "점")
          t.eq(await current(t, "r12"), 0, "지금 점")
        },
      "UC-91-02 다음 — 한 화면씩 · 지금 점 16 foreground · 나머지 6 muted":
        async (t) => {
          await t.open()
          const w = await t
            .$(list("r12"))
            .evaluate((el) =>
              Math.min(el.clientWidth, el.scrollWidth - el.clientWidth)
            )
          await t.$(q("r12", '[data-slot="rail-next"]')).click()
          await settle(t, "r12")
          t.near(await scroll(t, "r12"), w, 2, "한 화면")
          t.eq(await current(t, "r12"), 1, "점 옮김")
          const mark = (i) =>
            dots(t, "r12")
              .nth(i)
              .locator(".kui-rail-mark")
              .evaluate((el) => [
                el.getBoundingClientRect().width,
                getComputedStyle(el).backgroundColor,
              ])
          await t.page.waitForTimeout(250)
          const [on, off] = [await mark(1), await mark(0)]
          t.eq(on, [16, await t.token("@r12", "foreground")], "지금 점")
          t.eq(off, [6, await t.token("@r12", "muted")], "나머지 점")
        },
      "UC-91-03 끝에 닿으면 다음이 aria-disabled · 포커스는 그 버튼에": async (
        t
      ) => {
        await t.open()
        const next = t.$(q("r12", '[data-slot="rail-next"]'))
        await next.focus()
        for (let i = 0; i < 12; i++) {
          if ((await next.getAttribute("aria-disabled")) === "true") break
          await t.page.keyboard.press("Enter")
          await settle(t, "r12")
        }
        t.eq(await next.getAttribute("aria-disabled"), "true", "끝")
        t.eq(
          await t.page.evaluate(() => document.activeElement.dataset.slot),
          "rail-next",
          "포커스 남음"
        )
        await t.page.keyboard.press("Enter")
        t.eq(
          await t.page.evaluate(() => document.activeElement.dataset.slot),
          "rail-next",
          "끝에서 눌러도 남음"
        )
      },
      "UC-91-04 Tab 버튼 → 목록 → 카드 · 목록에서 → 스크롤 · 목록에 고리":
        async (t) => {
          await t.open()
          await t.$(q("r12", '[data-slot="rail-next"]')).focus()
          await t.page.keyboard.press("Tab")
          t.eq(
            await t.page.evaluate(() => document.activeElement.dataset.slot),
            "rail-list",
            "줄"
          )
          t.eq(await t.css(list("r12"), "outline-style"), "solid", "고리")
          await t.page.keyboard.press("ArrowRight")
          await settle(t, "r12")
          t.ok((await scroll(t, "r12")) > 0, "→ 스크롤")
          // 웹킷은 기본 설정에서 Tab이 링크에 서지 않는다(사파리 「Tab으로 각 항목 강조」 꺼짐) — 카드 링크가 차례에서 빠지지 않았는지만 본다
          if (t.engine === "webkit") {
            t.eq(
              await t.$(q("r12", 'a[href="#card-0"]')).getAttribute("tabindex"),
              null,
              "카드 링크가 차례에 있음"
            )
            return
          }
          await t.page.keyboard.press("Tab")
          t.eq(
            await t.page.evaluate(() =>
              document.activeElement.getAttribute("href")
            ),
            "#card-0",
            "카드"
          )
        },
      "UC-91-05 이름 — 제목 이전 · 다음 · 「n페이지 보기」 · 「제목 페이지」 · 글 아닌 제목은 「슬라이드」":
        async (t) => {
          await t.open()
          const label = (s) => t.$(s).getAttribute("aria-label")
          t.eq(
            await label(q("r12", '[data-slot="rail-prev"]')),
            "추천 상품 이전",
            "이전"
          )
          t.eq(
            await label(q("r12", '[data-slot="rail-next"]')),
            "추천 상품 다음",
            "다음"
          )
          t.eq(
            await label(q("r12", '[data-slot="rail-dots"]')),
            "추천 상품 페이지",
            "점 그룹"
          )
          t.eq(
            await dots(t, "r12").nth(1).getAttribute("aria-label"),
            "2페이지 보기",
            "점"
          )
          t.eq(
            await label(q("rnode", '[data-slot="rail-prev"]')),
            "슬라이드 이전",
            "글 아닌 제목"
          )
          // 역할 — 제목으로 이름 붙은 region + 이름 붙은 목록(가로 스크롤 행). 캐러셀이라 밝히지 않는다(D5 찾은 것 7)
          t.eq(
            await t.$("@r12").getAttribute("aria-roledescription"),
            null,
            "carousel이라 밝히지 않음"
          )
          t.eq(
            await t.page
              .locator("[aria-roledescription]")
              .evaluateAll(
                (els) =>
                  els.filter((el) => el.closest('[data-slot="rail"]')).length
              ),
            0,
            "안에도 역할 설명 없음"
          )
          t.eq(
            await t.page
              .getByRole("region", { name: "추천 상품", exact: true })
              .evaluate((el) => el.dataset.testid),
            "r12",
            "루트 region 「추천 상품」"
          )
          const listRole = t.page.getByRole("list", {
            name: "추천 상품 목록",
            exact: true,
          })
          t.eq(
            await listRole.evaluate((el) => el.dataset.slot),
            "rail-list",
            "줄 list 「추천 상품 목록」"
          )
          t.eq(
            await listRole.evaluate((el) => el.tabIndex),
            0,
            "이름 붙은 목록이 포커스를 받음"
          )
          t.eq(
            await listRole.getByRole("listitem").count(),
            12,
            "항목 listitem 12"
          )
          const name = await t
            .$("@r12")
            .evaluate(
              (el) =>
                document.getElementById(el.getAttribute("aria-labelledby"))
                  .textContent
            )
          t.eq(name, "추천 상품", "루트 이름")
          t.eq(
            await label(list("rnode")),
            "슬라이드 목록",
            "글 아닌 제목의 목록 이름"
          )
          t.eq(
            await t.$(q("r12", ".kui-rail-title")).evaluate((el) => el.tagName),
            "H2",
            "단계 2"
          )
        },
      "UC-91-07 한 장 — 버튼 · 점 없음 · 항목 160": async (t) => {
        await t.open()
        t.eq(await t.page.locator(q("r1", "button")).count(), 0, "버튼 · 점")
        t.eq((await t.rect(q("r1", ".kui-rail-item"))).w, 160, "항목")
      },
      "UC-91-08 · 05 40-21 0장은 그리지 않음 · 접힌 안(너비 0)에서 펼치면 점이 맞음":
        async (t) => {
          await t.open()
          t.eq(await t.page.locator(q("r0-box", "*")).count(), 0, "0장")
          t.eq(await dots(t, "rfold").count(), 0, "접힌 채 점 없음")
          await t.$("@fold-open").click()
          await t.page.waitForFunction(
            () =>
              document.querySelectorAll('[data-testid="rfold"] .kui-rail-dot')
                .length > 1
          )
          t.eq(await current(t, "rfold"), 0, "지금 점")
        },
      "W2 D2 91 데모 접고 펼치기 — 높이 · 투명도 150ms(51 펼침과 같은 토큰 · 75ms 지점이 처음과 끝 사이) · 접는 동안 보이고 끝나면 너비 0":
        async (t) => {
          await t.open()
          const run = () =>
            t.page.evaluate(() => {
              const el = document.querySelector('[data-testid="fold"]')
              document.querySelector('[data-testid="fold-open"]').click()
              return new Promise((done) => {
                let frames = 0
                // 누른 뒤 모션이 걸릴 때까지 프레임을 센다(60프레임 넘게 없으면 모션 없음으로 끝)
                const look = () => {
                  const anims = el.getAnimations()
                  if (!anims.length && frames++ < 60)
                    return requestAnimationFrame(look)
                  for (const a of anims) {
                    a.pause()
                    a.currentTime = 75
                  }
                  const r = {
                    timing: anims.map((a) => [
                      Object.keys(a.effect.getKeyframes()[0]).find(
                        (k) => k === "height" || k === "opacity"
                      ),
                      a.effect.getTiming().duration,
                      a.effect.getTiming().easing,
                    ]),
                    h: el.getBoundingClientRect().height,
                    op: Number(getComputedStyle(el).opacity),
                    full: el.scrollHeight,
                    display: getComputedStyle(el).display,
                  }
                  for (const a of anims) a.play()
                  done(r)
                }
                look()
              })
            })
          const o = await run()
          t.eq(
            o.timing,
            [
              ["height", motionMs("moderate-01"), ease("out-quad")],
              ["opacity", motionMs("moderate-01"), ease("out")],
            ],
            "펼침 — 150ms · 곡선"
          )
          t.ok(
            o.h > 0 && o.h < o.full,
            `펼치는 75ms 높이 ${o.h} — 0과 ${o.full} 사이`
          )
          t.ok(o.op > 0 && o.op < 1, `펼치는 75ms 투명도 ${o.op}`)
          await t.page.waitForFunction(
            () =>
              !document.querySelector('[data-testid="fold"]').getAnimations()
                .length
          )
          const c = await run()
          t.eq(c.display, "block", "접는 중에는 보임")
          t.ok(c.h > 0 && c.h < c.full, `접는 75ms 높이 ${c.h}`)
          await t.page.waitForFunction(
            () =>
              getComputedStyle(document.querySelector('[data-testid="fold"]'))
                .display === "none"
          )
          t.eq((await t.rect("@fold")).w, 0, "끝 — 너비 0")
        },
      "W2 D2 91 데모 접고 펼치기 — 동작 줄이기면 바로": Object.assign(
        async (t) => {
          await t.open()
          await t.$("@fold-open").click()
          t.eq(
            await t
              .$("@fold")
              .evaluate((e) => [
                getComputedStyle(e).display,
                e.getAnimations().length,
              ]),
            ["block", 0],
            "펼침 — 모션 없음"
          )
          await t.$("@fold-open").click()
          await t.page.waitForFunction(
            () =>
              getComputedStyle(document.querySelector('[data-testid="fold"]'))
                .display === "none"
          )
        },
        { context: { reducedMotion: "reduce" } }
      ),
      "UC-91-09 1168 → 360 — 점 수 다시 · 지금 점이 범위 안 · 넘침 0": async (
        t
      ) => {
        await t.open()
        const wide = await dots(t, "r12").count()
        await t
          .$(list("r12"))
          .evaluate((el) => (el.scrollLeft = el.scrollWidth))
        await settle(t, "r12")
        await t.page.setViewportSize({ width: 360, height: 900 })
        await t.page.waitForFunction(
          (n) =>
            document.querySelectorAll('[data-testid="r12"] .kui-rail-dot')
              .length !== n,
          wide
        )
        const narrow = await dots(t, "r12").count()
        t.ok(narrow > wide, `점 ${wide} → ${narrow}`)
        const cur = await current(t, "r12")
        t.ok(cur >= 0 && cur < narrow, `지금 점 ${cur}`)
        t.eq(await t.overflow(), 0, "넘침")
      },
      "UC-91-10 · 05 40-21 점이 20을 넘으면 「n / m」 · 이전 · 다음은 끝까지":
        async (t) => {
          await t.open()
          t.eq(await dots(t, "rmany").count(), 0, "점 없음")
          const text = await t
            .$(q("rmany", '[data-slot="rail-count"]'))
            .textContent()
          const m = text.match(/(\d+) \/ (\d+)$/)
          t.ok(m && m[1] === "1" && Number(m[2]) > 20, `글 ${text}`)
          t.ok(text.startsWith("많은 칸 페이지"), "숨은 앞말")
          await t
            .$(list("rmany"))
            .evaluate((el) => (el.scrollLeft = el.scrollWidth))
          await settle(t, "rmany")
          await t.page.waitForFunction(
            () =>
              document
                .querySelector('[data-testid="rmany"] [data-slot="rail-next"]')
                .getAttribute("aria-disabled") === "true"
          )
          const end = await t
            .$(q("rmany", '[data-slot="rail-count"]'))
            .textContent()
          t.ok(/(\d+) \/ \1$/.test(end), `끝 ${end}`)
        },
      "UC-91-11 hasDots false · controls footer · hasControls false": async (
        t
      ) => {
        await t.open()
        t.eq(await dots(t, "rnodots").count(), 0, "점 없음")
        t.eq(
          await t.page.locator(q("rnodots", '[data-slot="rail-next"]')).count(),
          1,
          "버튼은 있음"
        )
        const l = await t.rect(list("rfoot"))
        const n = await t.rect(q("rfoot", '[data-slot="rail-next"]'))
        t.ok(n.y >= l.bottom, "버튼이 목록 아래")
        t.ok((await dots(t, "rfoot").count()) > 1, "footer 점")
        t.eq(
          await t.page.locator(q("rnoctl", '[data-slot="rail-next"]')).count(),
          0,
          "버튼 없음"
        )
        t.ok((await dots(t, "rnoctl").count()) > 1, "점은 있음")
      },
      "UC-91-12 카드 안 숨은 글 — 목록 relative · 문서 넘침 0": async (t) => {
        for (const w of [1280, 360, 320]) {
          await t.page.setViewportSize({ width: w, height: 900 })
          await t.open()
          t.eq(await t.css(list("rsr"), "position"), "relative", "relative")
          t.eq(await t.overflow(), 0, `${w} 넘침`)
        }
      },
      "UC-91-02 저절로 넘어가지 않음(1분)": async (t) => {
        // 쥔 시계로 1분(심기만 한 시계는 실제 시간을 따라 흐른다 — check:test-waits ⑬)
        await t.openHeld()
        await t.tick(60000)
        t.eq(await scroll(t, "r12"), 0, "그대로")
      },
      "UC-91-13 동작 줄이기 — 누르면 바로": Object.assign(
        async (t) => {
          await t.open()
          const w = await t
            .$(list("r12"))
            .evaluate((el) =>
              Math.min(el.clientWidth, el.scrollWidth - el.clientWidth)
            )
          // 「바로」 — 누른 그 evaluate 안에서(프레임이 지나기 전) 측정한다. 붙임(scroll-snap)이 다음 프레임에 옮기면 그 뒤에 측정하는 값이 흐려진다
          const now = await t
            .$(q("r12", '[data-slot="rail-next"]'))
            .evaluate((el) => {
              el.click()
              return el
                .closest('[data-testid="r12"]')
                .querySelector('[data-slot="rail-list"]').scrollLeft
            })
          t.near(now, w, 2, "바로")
          // 멈춘 뒤에도 같은 위치
          t.near((await settle(t, "r12")).left, w, 2, "그 위치에 멈춤")
        },
        { context: { reducedMotion: "reduce" } }
      ),
      "UC-91-14 자바스크립트 꺼짐 — 가로 스크롤로 모든 카드": Object.assign(
        async (t) => {
          // 하이드레이션 전: 자바스크립트 끔 — 서버 HTML · 브라우저 기본 동작을 검사한다
          await t.page.goto(`${t.base}/parts/rail`, { waitUntil: "load" })
          t.eq(
            await t.page.locator(q("r12", ".kui-rail-item")).count(),
            12,
            "열두 장"
          )
          t.eq(await t.css(list("r12"), "overflow-x"), "auto", "스크롤")
          t.ok(
            await t
              .$(list("r12"))
              .evaluate((el) => el.scrollWidth > el.clientWidth),
            "넘침은 목록 안에서"
          )
        },
        { context: { javaScriptEnabled: false } }
      ),
      "헤더 — 제목 --s 600 · 설명 --x muted · 점 터치 영역 24": async (t) => {
        for (const d of ["compact", "roomy"]) {
          await t.open({ density: d })
          const v = (n) =>
            t
              .$("@r12")
              .evaluate(
                (el, n) => getComputedStyle(el).getPropertyValue(n).trim(),
                n
              )
          t.eq(
            await t.css(q("r12", ".kui-rail-title"), "font-size"),
            await v("--kui-s"),
            `${d} 제목`
          )
          t.eq(
            await t.css(q("r12", ".kui-rail-title"), "font-weight"),
            "600",
            `${d} 굵기`
          )
          t.eq(
            await t.css(q("r12", ".kui-rail-description"), "color"),
            await t.token("@r12", "muted"),
            "설명 색"
          )
          const b = await dots(t, "r12").nth(0).boundingBox()
          t.eq([b.width, b.height], [24, 24], "점 24")
        }
      },
      "D9-91-01 항목 너비 — sm 160 · md 200 · lg 240(사이 16) · full은 목록 너비 전체 · 사이 0 · 한 항목씩 멈춤":
        async (t) => {
          await t.open()
          for (const [size, w] of [
            ["sm", 160],
            ["md", 200],
            ["lg", 240],
          ]) {
            const items = t.page.locator(q(`rsize-${size}`, ".kui-rail-item"))
            const [a, b] = [
              await items.nth(0).boundingBox(),
              await items.nth(1).boundingBox(),
            ]
            t.eq(a.width, w, `${size} 항목`)
            t.eq(b.x - (a.x + a.width), 16, `${size} 사이`)
            t.eq(
              await t.$(`@rsize-${size}`).getAttribute("data-item-size"),
              size,
              `${size} 표시`
            )
          }
          t.eq(
            await t.css(q("r12", ".kui-rail-item"), "scroll-snap-stop"),
            "normal",
            "기본(sm)은 멈춤 없음"
          )
          for (const id of ["rfull", "rfull-foot", "rsides-full"]) {
            const l = await t.rect(list(id))
            const items = t.page.locator(q(id, ".kui-rail-item"))
            const [a, b] = [
              await items.nth(0).boundingBox(),
              await items.nth(1).boundingBox(),
            ]
            t.near(a.width, l.w, 0.5, `${id} 칸 = 줄 너비`)
            t.near(b.x - (a.x + a.width), 0, 0.5, `${id} 사이 0`)
            t.eq(
              await t.css(q(id, ".kui-rail-item"), "scroll-snap-stop"),
              "always",
              `${id} 한 항목씩 멈춤`
            )
          }
        },
      "D9-91-02 full — 점 수 = 항목 수(1280 · 360) · 다음은 한 항목 · 지금 점 · 넘침 0":
        async (t) => {
          for (const w of [1280, 360]) {
            await t.page.setViewportSize({ width: w, height: 900 })
            await t.open()
            t.eq(await dots(t, "rfull").count(), 4, `${w} 점 4`)
            const cw = await t.$(list("rfull")).evaluate((el) => el.clientWidth)
            await t.$(q("rfull", '[data-slot="rail-next"]')).click()
            t.near((await settle(t, "rfull")).left, cw, 1, `${w} 한 항목`)
            await t.page.waitForFunction(
              () =>
                document
                  .querySelectorAll('[data-testid="rfull"] .kui-rail-dot')[1]
                  ?.getAttribute("aria-current") === "true"
            )
            t.eq(await current(t, "rfull"), 1, `${w} 지금 점`)
            t.eq(await t.overflow(), 0, `${w} 넘침`)
          }
        },
      "D9-91-03 앞뒤 화살표(sides) — 목록 양 끝에서 8 · 세로 가운데 · Gallery 화살표 형태 · 헤더에 없음 · 끝에 닿은 쪽은 숨기고 클릭은 항목으로":
        async (t) => {
          await t.open()
          const id = "rsides"
          const prev = q(id, '[data-slot="rail-prev"]')
          const next = q(id, '[data-slot="rail-next"]')
          const l = await t.rect(list(id))
          const [p, n] = [await t.rect(prev), await t.rect(next)]
          t.near(p.x - l.x, 8, 0.5, "이전 왼쪽 8")
          t.near(l.right - n.right, 8, 0.5, "다음 오른쪽 8")
          t.near(p.y + p.h / 2, l.y + l.h / 2, 0.5, "이전 세로 가운데")
          t.near(n.y + n.h / 2, l.y + l.h / 2, 0.5, "다음 세로 가운데")
          t.eq(
            await t.page
              .locator(q(id, ".kui-rail-head .kui-rail-arrow"))
              .count(),
            0,
            "헤더에 버튼 없음"
          )
          const look = (s) =>
            t.$(s).evaluate((el) => {
              const probe = document.createElement("i")
              probe.style.color =
                "color-mix(in srgb, var(--surface) 90%, transparent)"
              probe.style.borderColor = "var(--border)"
              el.parentElement.append(probe)
              const want = [
                getComputedStyle(probe).color,
                getComputedStyle(probe).borderColor,
              ]
              probe.remove()
              const s = getComputedStyle(el)
              return [
                s.backgroundColor === want[0],
                s.borderTopColor === want[1],
                s.position,
              ]
            })
          t.eq(await look(next), [true, true, "absolute"], "바탕 · 선 · 겹침")
          t.eq(
            await t.$(prev).getAttribute("aria-disabled"),
            "true",
            "처음 이전 막힘"
          )
          t.eq(await t.css(prev, "opacity"), "0", "막힌 이전 감춤")
          t.eq(
            await t.css(prev, "pointer-events"),
            "none",
            "숨긴 버튼은 클릭이 항목으로"
          )
          t.eq(await t.css(next, "opacity"), "1", "다음 보임")
          const d = await t.rect(q(id, '[data-slot="rail-dots"]'))
          t.ok(d.y >= l.bottom, "점은 목록 아래")
          t.eq(
            await t.$(prev).getAttribute("aria-label"),
            "함께 보면 좋은 상품 이전",
            "이름"
          )
          await t.$(next).click()
          await settle(t, id)
          await t.page.waitForFunction(
            () =>
              !document
                .querySelector('[data-testid="rsides"] [data-slot="rail-prev"]')
                .hasAttribute("aria-disabled")
          )
          t.eq(await t.css(prev, "opacity"), "1", "넘긴 뒤 이전 보임")
        },
      "D9-91-04 앞뒤 화살표 — Tab 이전 → 다음 → 목록 · 막힌 버튼도 키보드 포커스이면 보임 · 끝에서 포커스 남음":
        async (t) => {
          await t.open()
          const id = "rsides"
          const prev = q(id, '[data-slot="rail-prev"]')
          const next = q(id, '[data-slot="rail-next"]')
          const at = () =>
            t.page.evaluate(() => document.activeElement.dataset.slot)
          await t.$(list(id)).focus()
          await t.page.keyboard.press("Shift+Tab")
          t.eq(await at(), "rail-next", "목록 앞은 다음")
          await t.page.keyboard.press("Shift+Tab")
          t.eq(await at(), "rail-prev", "그 앞은 이전")
          t.eq(
            await t.css(prev, "opacity"),
            "0.5",
            "막힌 이전도 포커스이면 보임"
          )
          await t.page.keyboard.press("Tab")
          t.eq(await at(), "rail-next", "이전 → 다음")
          for (let i = 0; i < 12; i++) {
            if ((await t.$(next).getAttribute("aria-disabled")) === "true")
              break
            await t.page.keyboard.press("Enter")
            await settle(t, id)
          }
          t.eq(await t.$(next).getAttribute("aria-disabled"), "true", "끝")
          t.eq(await at(), "rail-next", "포커스 남음")
          t.eq(
            await t.css(next, "opacity"),
            "0.5",
            "끝의 다음 — 포커스가 있어 보임"
          )
          await t.page.keyboard.press("Tab")
          t.eq(await at(), "rail-list", "다음 → 목록")
          t.eq(await t.css(next, "opacity"), "0", "포커스가 떠나면 감춤")
        },
    },
  },
  {
    slug: "rail",
    // 파이어폭스는 isMobile을 받지 않아 (hover: none)을 꾸밀 수 없다
    engines: ["chromium", "webkit"],
    context: {
      hasTouch: true,
      isMobile: true,
      viewport: { width: 390, height: 844 },
    },
    tests: {
      "UC-91-06 · 05 40-21 터치 — 버튼 없이 점만 · 점이 없으면 버튼 · 항목에 맞춰 섬":
        async (t) => {
          await t.open()
          t.ok(
            await t.page.evaluate(() => matchMedia("(hover: none)").matches),
            "터치 기기"
          )
          t.eq(
            await t.page
              .locator(q("r12", '[data-slot="rail-next"]'))
              .isVisible(),
            false,
            "버튼 감춤"
          )
          t.ok((await dots(t, "r12").count()) > 1, "점")
          t.eq(
            await t.page
              .locator(q("rnodots", '[data-slot="rail-next"]'))
              .isVisible(),
            true,
            "점 없으면 버튼"
          )
          t.eq(
            await t.css(list("r12"), "scroll-snap-type"),
            "x mandatory",
            "스냅"
          )
          t.eq(
            await t.css(q("r12", ".kui-rail-item"), "scroll-snap-align"),
            "start",
            "항목 맞춤"
          )
        },
      "D9-91-05 터치 — 앞뒤 화살표(sides)도 점이 있으면 감추고 점만": async (
        t
      ) => {
        await t.open()
        for (const id of ["rsides", "rsides-full"]) {
          t.eq(
            await t.page.locator(q(id, '[data-slot="rail-next"]')).isVisible(),
            false,
            `${id} 버튼 감춤`
          )
          t.ok((await dots(t, id).count()) > 1, `${id} 점`)
        }
      },
    },
  },
]
