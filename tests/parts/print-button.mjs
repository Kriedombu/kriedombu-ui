// 8 PrintButton — 명세 10의 테스트 · UC-8
const shown = (t, id) => t.$(id).isVisible()
// 실물 컴포넌트 안쪽 — 39 DataTable의 스크롤 컨테이너(96) · 고정 열 · 94 Columns의 그리드
const SCROLL = '[data-testid="p-table"] [data-slot="scroll-shadow"]'
const PIN = '[data-testid="p-table"] td[data-pinned]:not(.kui-table-menu)'
const COLS = '[data-testid="p-columns"] .kui-columns'

export default {
  slug: "print-button",
  tests: {
    "누르면 window.print 한 번 · Enter · Space도 · 포커스 그대로 · 앱 함수면 그것만":
      async (t) => {
        await t.page.addInitScript(() => {
          window.__prints = 0
          window.print = () => window.__prints++
        })
        await t.open()
        const n = () => t.page.evaluate(() => window.__prints)
        await t.$("@print").click()
        t.eq(await n(), 1, "누름")
        await t.$("@print").focus()
        await t.page.keyboard.press("Enter")
        await t.page.keyboard.press("Space")
        t.eq(await n(), 3, "키")
        t.eq(await t.focused(), "print", "포커스")
        await t.$("@wrapped").click()
        t.eq(await n(), 3, "앱 함수면 부르지 않음")
        t.eq(await t.$("@wrapped-count").textContent(), "1", "앱 함수")
      },
    "이름은 글 · 그림 16은 읽히지 않음 · 테두리": async (t) => {
      await t.open()
      t.eq((await t.aria("@print")).trim(), '- button "인쇄"', "기본 글")
      t.eq(
        (await t.aria("@wrapped")).trim(),
        '- button "견적서 인쇄"',
        "앱의 글"
      )
      const svg = await t.rect('[data-testid="print"] svg')
      t.eq([svg.w, svg.h], [16, 16], "그림")
      t.eq(
        await t.css("@print", "border-top-color"),
        await t.token("@print", "control-line"),
        "선"
      )
    },
    "인쇄 — 템플릿 · 감출 것 · 페이지 번호 · 행 메뉴 · 버튼이 빠지고 본문은 남음":
      async (t) => {
        await t.open()
        const gone = [
          "header",
          "crumb",
          "footer",
          "hide",
          "pages",
          "prev-next",
          "menu",
        ]
        for (const id of gone) t.ok(await shown(t, `@p-${id}`), `화면 ${id}`)
        await t.page.emulateMedia({ media: "print" })
        for (const id of gone) t.ok(!(await shown(t, `@p-${id}`)), `인쇄 ${id}`)
        t.ok(!(await shown(t, "@print")), "인쇄 버튼")
        t.ok(await shown(t, "@p-body"), "본문")
      },
    "인쇄 — 글 링크가 둘레 글과 같음(라이트 · 다크)": async (t) => {
      for (const mode of ["light", "dark"]) {
        await t.open({ mode })
        t.eq(await t.css("@p-link", "font-weight"), "600", "화면")
        await t.page.emulateMedia({ media: "print" })
        for (const p of ["color", "font-weight"])
          t.eq(await t.css("@p-link", p), await t.css("@p-body", p), p)
        t.eq(await t.css("@p-link", "text-decoration-line"), "none", "밑줄")
        await t.page.emulateMedia({ media: "screen" })
      }
    },
    "인쇄 — 표의 넘침과 바램이 풀리고 고정 열 그림자가 없음 · 나란한 영역은 한 열":
      async (t) => {
        await t.open()
        t.eq(await t.css(SCROLL, "overflow-x"), "auto", "화면")
        t.ok((await t.css(SCROLL, "mask-image")) !== "none", "화면에는 바램")
        t.eq(await t.css(PIN, "position"), "sticky", "화면에는 고정")
        t.ok((await t.css(PIN, "box-shadow")) !== "none", "화면에는 그림자")
        const [c, d] = await t
          .$(COLS)
          .evaluate((e) =>
            [...e.children].map((x) => x.getBoundingClientRect().top)
          )
        t.eq(c, d, "화면에는 나란히")
        await t.page.emulateMedia({ media: "print" })
        t.eq(await t.css(SCROLL, "overflow-x"), "visible", "넘침")
        t.eq(await t.css(SCROLL, "mask-image"), "none", "바램")
        t.eq(await t.css(PIN, "box-shadow"), "none", "그림자")
        t.eq(await t.css(PIN, "position"), "static", "고정")
        const [a, b] = await t
          .$(COLS)
          .evaluate((e) =>
            [...e.children].map((x) => x.getBoundingClientRect().top)
          )
        t.ok(b > a, "한 열")
      },
    "실제 인쇄(크롬 PDF)가 됨": async (t) => {
      if (t.engine !== "chromium") return
      await t.open()
      t.ok((await t.page.pdf({ format: "A4" })).length > 1000, "PDF")
    },
    "밀도마다 높이 · 긴 글 360 · 320 넘침 0": async (t) => {
      for (const [d, h] of [
        ["compact", 32],
        ["regular", 40],
        ["roomy", 48],
      ]) {
        await t.open({ density: d })
        t.eq((await t.rect("@print")).h, h, d)
      }
      for (const w of [360, 320]) {
        await t.page.setViewportSize({ width: w, height: 800 })
        await t.open()
        t.eq(await t.overflow(), 0, `${w}`)
      }
    },
    "강제 색상 — 버튼이 보임": Object.assign(
      async (t) => {
        if (t.engine !== "chromium") return
        await t.open()
        t.eq(await t.css("@print", "border-top-width"), "1px", "테두리")
        t.ok(
          (await t.css("@print", "border-top-color")) !==
            (await t.css("@print", "background-color")),
          "선과 바탕"
        )
      },
      { context: { forcedColors: "active" } }
    ),
  },
}
