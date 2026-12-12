// 96 ScrollShadow — 명세 40의 테스트와 유즈케이스
// 크롬은 스크롤 타임라인 길, 웹킷 · 파이어폭스는 스크립트 길(HeroUI) — 두 길의 mask 글을 [왼쪽 바램, 오른쪽 바램](px)로 읽는다
import { WAIT_MS } from "../lib.mjs"

const FADES = (el) => {
  const c = getComputedStyle(el)
  const m =
    c.maskImage && c.maskImage !== "none" ? c.maskImage : c.webkitMaskImage
  if (!m || m === "none") return [0, 0]
  const g = m.split("), linear-gradient(")[0]
  const auto = g.match(
    /rgba\(0, 0, 0, 0\) 0px, rgb\(0, 0, 0\) ([\d.]+)px, rgb\(0, 0, 0\) (?:calc\(100% - ([\d.]+)px\)|100%)/
  )
  if (auto) return [Math.round(+auto[1]), Math.round(+(auto[2] ?? 0))]
  if (
    /^linear-gradient\(90deg, rgb\(0, 0, 0\) calc\(100% - ([\d.]+)px\)/.test(g)
  )
    return [0, +g.match(/calc\(100% - ([\d.]+)px\)/)[1]]
  if (
    /^linear-gradient\(270deg, rgb\(0, 0, 0\) calc\(100% - ([\d.]+)px\)/.test(g)
  )
    return [+g.match(/calc\(100% - ([\d.]+)px\)/)[1], 0]
  return [0, 0]
}
const waitFades = (t, s, want) =>
  t.page.waitForFunction(
    ([sel, w, f]) => {
      const el = document.querySelector(sel)
      const got = new Function("el", `return (${f})(el)`)(el)
      return got[0] === w[0] && got[1] === w[1]
    },
    [`[data-testid="${s.slice(1)}"]`, want, String(FADES)],
    { timeout: WAIT_MS }
  )
const scrollTo = (t, s, where) =>
  t.$(s).evaluate((el, w) => {
    el.scrollLeft =
      w === "end"
        ? el.scrollWidth
        : w === "mid"
          ? (el.scrollWidth - el.clientWidth) / 2
          : 0
  }, where)
const tab = (t) =>
  t.page.keyboard.press(t.engine === "webkit" ? "Alt+Tab" : "Tab")

export default [
  {
    slug: "scroll-shadow",
    tests: {
      "UC-96-01 처음 — 오른쪽 24만 바램 · 스크롤바 영역 10은 바래지 않음":
        async (t) => {
          await t.open()
          await waitFades(t, "@basic", [0, 24])
          t.ok(
            /10px/.test(
              await t
                .$("@basic")
                .evaluate(
                  (e) =>
                    getComputedStyle(e).maskSize ||
                    getComputedStyle(e).webkitMaskSize
                )
            ),
            "스크롤바 영역 10"
          )
          t.eq(
            await t
              .$("@basic")
              .evaluate((e) =>
                getComputedStyle(e)
                  .getPropertyValue("--scroll-shadow-size")
                  .trim()
              ),
            "24px",
            "크기 24"
          )
        },
      "UC-96-02 가운데는 양쪽 · 끝은 왼쪽만": async (t) => {
        await t.open()
        await scrollTo(t, "@basic", "mid")
        await waitFades(t, "@basic", [24, 24])
        await scrollTo(t, "@basic", "end")
        await waitFades(t, "@basic", [24, 0])
        await scrollTo(t, "@basic", "start")
        await waitFades(t, "@basic", [0, 24])
      },
      "UC-96-03 · 05 40-31 영역을 넓히면 바램 없음 · Tab 자리 없음 · 다시 좁히면 나타남":
        async (t) => {
          await t.open()
          await waitFades(t, "@resize", [0, 24])
          t.eq(await t.$("@resize").getAttribute("tabindex"), "0", "넘치면 Tab")
          await t.$("@widen").click()
          await waitFades(t, "@resize", [0, 0])
          await t.page.waitForFunction(
            () =>
              document
                .querySelector('[data-testid="resize"]')
                .getAttribute("tabindex") === null
          )
          await t.$("@widen").click()
          await waitFades(t, "@resize", [0, 24])
          await t.page.waitForFunction(
            () =>
              document
                .querySelector('[data-testid="resize"]')
                .getAttribute("tabindex") === "0"
          )
        },
      "UC-96-04 붙은 열(fadeEdge=start) — 오른쪽은 바래지 않고 그림자가 대신":
        async (t) => {
          await t.open()
          await waitFades(t, "@pin", [0, 0])
          await scrollTo(t, "@pin", "mid")
          await waitFades(t, "@pin", [24, 0])
          await scrollTo(t, "@pin", "end")
          await waitFades(t, "@pin", [24, 0])
          t.ok(
            /rgba\(0, 0, 0, 0\.2\)/.test(
              await t.css("@pin-last", "box-shadow")
            ),
            "붙은 열 그림자"
          )
        },
      "UC-96-05 Tab → 영역 · → 로 넘김 · 고리는 바래지 않는 상자에": async (
        t
      ) => {
        await t.open()
        await t.page.locator("h1").click()
        for (let i = 0; i < 5; i++) {
          await tab(t)
          if ((await t.focused()) === "basic") break
        }
        t.eq(await t.focused(), "basic", "영역에 포커스")
        const box = t.$("@basic").locator("xpath=..")
        t.eq(
          await box.evaluate((e) => [
            e.hasAttribute("data-focus-visible"),
            getComputedStyle(e).outlineWidth,
            getComputedStyle(e).outlineStyle,
            getComputedStyle(e).maskImage ?? "none",
          ]),
          [true, "2px", "solid", "none"],
          "상자에 고리 · 상자는 바래지 않음"
        )
        await t.page.keyboard.press("ArrowRight")
        await t.page.keyboard.press("ArrowRight")
        // 스크롤은 브라우저 동작 — Playwright 웹킷은 포커스 둔 컨테이너를 방향키로 스크롤하지 않는다(확인 못 함 · 기록)
        if (t.engine !== "webkit")
          await t.page.waitForFunction(
            () => document.querySelector('[data-testid="basic"]').scrollLeft > 0
          )
        await tab(t)
        t.eq(
          await box.evaluate((e) => e.hasAttribute("data-focus-visible")),
          false,
          "나가면 고리 없음"
        )
      },
      "끝 칸 링크에 포커스 — 끝까지 넘겨져 오른쪽이 바래지 않음": async (t) => {
        await t.open()
        await t.$("@links-a-1-6").focus()
        // 포커스가 건 컨테이너의 가로 스크롤이 멈출 때까지(웹킷 · 파이어폭스는 다음 프레임에 굴림 — check:test-waits ⑪). 컨테이너에는 스크롤에 매인
        // 바램 모션이 늘 걸려 있어 t.still(":focus")은 끝나지 않는다 — 스크롤 값으로 본다
        await t.settledScroll("@links", { frames: 3 })
        await waitFades(t, "@links", [24, 0])
        const a = await t.rect("@links-a-1-6")
        const c = await t.rect("@links")
        t.ok(a.right <= c.right + 0.5, "링크가 영역 안")
      },
      "UC-96-06 · 10 이름 있으면 영역 · 없으면 역할 없음 · 넘치지 않으면 Tab 없음(D-31)":
        async (t) => {
          await t.open()
          t.ok(/region "주문 목록"/.test(await t.aria("@basic")), "영역 이름")
          t.eq(
            await t.$("@links").getAttribute("role"),
            null,
            "이름 없으면 역할 없음"
          )
          t.eq(
            await t.$("@links").getAttribute("tabindex"),
            null,
            "안에 링크 — 영역은 Tab 없음"
          )
          await t.wait(300)
          t.eq(await t.$("@fit").getAttribute("tabindex"), null, "넘치지 않음")
          t.eq(await t.$("@fit").getAttribute("role"), "region", "역할은 남음")
        },
      "UC-96-07 부모 360 · 화면 360 — 영역 안만 넘김 · 문서 넘침 0": async (
        t
      ) => {
        await t.page.setViewportSize({ width: 360, height: 800 })
        await t.open()
        t.eq(await t.overflow(), 0, "문서")
        t.ok(
          await t.$("@narrow").evaluate((e) => e.scrollWidth > e.clientWidth),
          "영역은 넘침"
        )
        t.eq(await t.css("@narrow", "min-width"), "0px", "min-width 0")
      },
      "UC-96-09 인쇄 — 바램과 넘침이 풀림": async (t) => {
        await t.open()
        await t.page.emulateMedia({ media: "print" })
        t.eq(
          await t
            .$("@basic")
            .evaluate((e) => [
              getComputedStyle(e).overflowX,
              getComputedStyle(e).maskImage ?? "none",
            ]),
          ["visible", "none"],
          "인쇄"
        )
      },
      "세로 — 위아래 24(05 40-31)": async (t) => {
        await t.open()
        t.ok(
          /24px/.test(
            await t
              .$("@vertical")
              .evaluate(
                (e) =>
                  getComputedStyle(e).maskImage ||
                  getComputedStyle(e).webkitMaskImage
              )
          ),
          "아래 바램 24"
        )
        await t.$("@vertical").evaluate((e) => (e.scrollTop = 30))
        await t.page.waitForFunction(() => {
          const e = document.querySelector('[data-testid="vertical"]')
          const m =
            getComputedStyle(e).maskImage || getComputedStyle(e).webkitMaskImage
          return e.dataset.topBottomScroll === "true" || /24px.*24px/.test(m)
        })
      },
    },
  },
]
