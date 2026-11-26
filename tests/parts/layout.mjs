// 93 Container · Stack · Row · 95 Divider · 114 쪽 변수 — 명세 40의 시험 줄과 유즈케이스
const noJs = (f) => Object.assign(f, { context: { javaScriptEnabled: false } })
const forced = (f) => Object.assign(f, { context: { forcedColors: "active" } })
const DENS = [
  ["compact", 0],
  ["regular", 1],
  ["roomy", 2],
]

const container = {
  slug: "container",
  tests: {
    "UC-93-01 부모 1920 — page 1200 · 가운데 · full 1920 · 좌우 16": async (
      t
    ) => {
      await t.open()
      const W = { page: 1200, wide: 880, text: 688, form: 448, full: 1920 }
      for (const [s, w] of Object.entries(W)) {
        const r = await t.rect(`@c-${s}`)
        t.eq(r.w, w, `${s} 폭`)
        t.eq(await t.css(`@c-${s}`, "padding-left"), "16px", `${s} 왼쪽 여백`)
        t.eq(await t.css(`@c-${s}`, "padding-right"), "16px", `${s} 오른쪽`)
      }
      const full = await t.rect("@c-full")
      const page = await t.rect("@c-page")
      t.near(page.x - full.x, (1920 - 1200) / 2, 0.5, "가운데")
      t.eq(
        await t.$("@c-page").getAttribute("data-slot"),
        "container",
        "data-slot"
      )
      t.eq(await t.css("@c-page", "container-type"), "inline-size", "컨테이너")
      t.eq(await t.css("@c-page", "container-name"), "kui", "이름 kui")
    },
    "UC-93-02 · 03 화면 360 · 320 — 좌우 16 · 문서 넘침 0 · 표만 넘김": async (
      t
    ) => {
      for (const w of [360, 320]) {
        await t.page.setViewportSize({ width: w, height: 800 })
        await t.open()
        t.eq(await t.css("@here", "padding-left"), "16px", `${w} 여백`)
        t.eq(await t.overflow(), 0, `${w} 문서 넘침`)
        const s = await t
          .$("@table-scroll")
          .evaluate((el) => el.scrollWidth - el.clientWidth)
        t.ok(s > 0, `${w} 표 칸은 넘김 ${s}`)
      }
    },
    "UC-93-06 Stack 세 간격 × 세 밀도": async (t) => {
      const V = {
        section: [24, 32, 40],
        card: [12, 16, 24],
        item: [8, 12, 16],
      }
      for (const [d, i] of DENS) {
        await t.open({ density: d })
        for (const [g, v] of Object.entries(V)) {
          t.eq(await t.css(`@s-${g}`, "row-gap"), `${v[i]}px`, `${d} ${g}`)
          const kids = await t
            .$(`@s-${g}`)
            .evaluate((el) =>
              [...el.children].map((c) => c.getBoundingClientRect())
            )
          t.near(kids[1].top - kids[0].bottom, v[i], 0.5, `${d} ${g} 실제`)
        }
      }
    },
    "UC-93-07 Row — 부모 320에 단추 여섯이 줄바꿈 · 가운데 · 사이 8 / item --k":
      async (t) => {
        for (const [d, i] of DENS) {
          await t.open({ density: d })
          t.eq(await t.css("@r-tight", "column-gap"), "8px", `${d} tight`)
          t.eq(await t.css("@r-tight", "flex-wrap"), "wrap", `${d} 줄바꿈`)
          t.eq(await t.css("@r-tight", "align-items"), "center", `${d} 가운데`)
          t.eq(
            await t.css("@r-item", "column-gap"),
            `${[8, 12, 16][i]}px`,
            `${d} item`
          )
          const tops = await t
            .$("@r-tight")
            .evaluate((el) => [
              ...new Set(
                [...el.children].map((c) => c.getBoundingClientRect().top)
              ),
            ])
          t.ok(tops.length > 1, `${d} 두 줄 이상`)
          const b = await t
            .$("@r-between")
            .evaluate((el) => [
              el.getBoundingClientRect().right,
              el.lastElementChild.getBoundingClientRect().right,
            ])
          t.near(b[0], b[1], 0.5, `${d} between 오른쪽 끝`)
        }
        t.eq(await t.overflow(), 0, "줄바꿈 없는 줄의 긴 글 넘침 0")
      },
    "UC-93-08 · 09 역할 없음 · 초점 없음": async (t) => {
      await t.open()
      for (const s of ["@here", "@s-item", "@r-tight"]) {
        t.eq(await t.$(s).getAttribute("role"), null, `${s} 역할`)
        t.eq(await t.$(s).getAttribute("tabindex"), null, `${s} tabindex`)
      }
      await t.$("@r-tight").locator("button").first().focus()
      await t.page.keyboard.press("Shift+Tab")
      t.ok(
        await t.page.evaluate(
          () => !document.activeElement?.matches('[data-slot="row"]')
        ),
        "Row에 초점 안 섬"
      )
    },
  },
}

const divider = {
  slug: "divider",
  tests: {
    "UC-95-01 가로 — 1px separator · 폭 100% · 바깥 여백 0": async (t) => {
      for (const mode of ["light", "dark"]) {
        await t.open({ mode })
        const r = await t.rect("@h")
        t.eq(r.h, 1, `${mode} 두께`)
        const inner = await t
          .$("@panel")
          .evaluate(
            (el) =>
              el.clientWidth -
              parseFloat(getComputedStyle(el).paddingLeft) -
              parseFloat(getComputedStyle(el).paddingRight)
          )
        t.near(r.w, inner, 0.5, `${mode} 폭`)
        for (const p of ["margin-top", "margin-bottom", "margin-left"])
          t.eq(await t.css("@h", p), "0px", `${mode} ${p}`)
        t.eq(
          await t.css("@h", "border-top-color"),
          await t.token("@h", "separator"),
          `${mode} 색`
        )
        t.ok(
          (await t.css("@h", "border-top-color")) !==
            (await t.token("@panel", "surface")),
          `${mode} 판과 갈림`
        )
      }
    },
    "UC-95-02 세로 — 1px border · 높이 16 · 묶음 사이": async (t) => {
      for (const mode of ["light", "dark"]) {
        await t.open({ mode })
        const r = await t.rect("@v")
        t.eq([r.w, r.h], [1, 16], `${mode} 크기`)
        t.eq(
          await t.css("@v", "border-left-color"),
          await t.token("@v", "border"),
          `${mode} 색`
        )
      }
    },
    "UC-95-03 · 04 장식은 읽지 않음 · 뜻 있는 선은 separator + 방향 · 초점 없음":
      async (t) => {
        await t.open()
        t.eq(await t.$("@h").getAttribute("role"), "none", "가로 장식")
        t.eq(await t.$("@v").getAttribute("role"), "none", "세로 장식")
        t.eq(
          await t.$("@v").getAttribute("aria-orientation"),
          null,
          "장식 방향 없음"
        )
        t.eq(await t.$("@sep-h").getAttribute("role"), "separator", "뜻")
        t.eq(
          await t.$("@sep-v").getAttribute("aria-orientation"),
          "vertical",
          "세로 방향"
        )
        const snap = await t.page.locator("main").ariaSnapshot()
        t.eq((snap.match(/separator/g) ?? []).length, 2, "읽히는 선 둘")
        for (const s of ["@h", "@v", "@sep-h", "@sep-v"])
          t.eq(await t.$(s).getAttribute("tabindex"), null, `${s} 초점`)
      },
    "UC-95-05 강제 색 — 선이 남음": forced(async (t) => {
      await t.open()
      t.eq(await t.css("@h", "border-top-style"), "solid", "가로 선")
      t.eq(await t.css("@h", "border-top-width"), "1px", "가로 두께")
      t.eq(await t.css("@v", "border-left-width"), "1px", "세로 두께")
      t.ok(
        (await t.css("@h", "border-top-color")) !==
          (await t.css("main", "background-color")),
        "바탕과 다름"
      )
    }),
    "UC-95-06 밀도를 바꿔도 두께 1 · 높이 16": async (t) => {
      for (const [d] of DENS) {
        await t.open({ density: d })
        t.eq((await t.rect("@h")).h, 1, `${d} 가로`)
        t.eq((await t.rect("@v")).h, 16, `${d} 세로`)
      }
    },
  },
}

const htmlVar = (t, name) =>
  t.page.evaluate(
    (n) =>
      getComputedStyle(document.documentElement).getPropertyValue(n).trim(),
    name
  )
const pad = (t, side) =>
  t.page.evaluate(
    (s) => getComputedStyle(document.documentElement)[s],
    side === "top" ? "scrollPaddingTop" : "scrollPaddingBottom"
  )

const pageVars = {
  slug: "page-vars",
  tests: {
    "UC-114-01 · 09 자바스크립트 없이 — 기본값 4rem · 0px · 위 여백 76": noJs(
      async (t) => {
        await t.page.goto(`${t.base}/parts/page-vars`)
        t.eq(await htmlVar(t, "--kui-header-h"), "4rem", "머리글")
        t.eq(await htmlVar(t, "--kui-float-h"), "0px", "아래 막대")
        t.eq(await htmlVar(t, "--kui-top-h"), "0px", "위 띠")
        t.ok(
          /^100(d)?vh$/.test(await htmlVar(t, "--kui-screen-h")),
          "화면 높이"
        )
        t.eq(await pad(t, "top"), "76px", "위 여백 = 64 + 12")
        t.eq(await pad(t, "bottom"), "12px", "아래 여백")
      }
    ),
    "UC-114-01 화면 높이는 100dvh(되는 브라우저)": async (t) => {
      await t.open()
      const ok = await t.page.evaluate(() => CSS.supports("height", "100dvh"))
      t.eq(
        await htmlVar(t, "--kui-screen-h"),
        ok ? "100dvh" : "100vh",
        "screen-h"
      )
    },
    "머리글이 잰 높이를 적음 · 얇아지면 따라감": async (t) => {
      await t.open()
      const h = (await t.rect("@header")).h
      t.eq(await htmlVar(t, "--kui-header-h"), `${h}px`, "두꺼운 머리글")
      t.eq(await pad(t, "top"), `${h + 12}px`, "위 여백")
      await t.$("@toggle-thin").click()
      await t.page.waitForFunction(
        (old) =>
          getComputedStyle(document.documentElement)
            .getPropertyValue("--kui-header-h")
            .trim() !== old,
        `${h}px`
      )
      const h2 = (await t.rect("@header")).h
      t.ok(h2 < h, "얇아짐")
      t.eq(await htmlVar(t, "--kui-header-h"), `${h2}px`, "얇은 머리글")
    },
    "UC-114-02 Tab · Shift+Tab — 머리글 · 아래 막대 밑에 숨은 초점 0": async (
      t
    ) => {
      await t.page.setViewportSize({ width: 1280, height: 600 })
      await t.open()
      await t.$("@toggle-bar").click()
      await t.page.waitForFunction(
        () =>
          getComputedStyle(document.documentElement)
            .getPropertyValue("--kui-float-h")
            .trim() === "64px"
      )
      t.eq(await pad(t, "bottom"), "76px", "아래 여백 = 64 + 12")
      const hidden = []
      const check = async (key) => {
        await t.page.keyboard.press(key)
        await t.wait(60)
        const r = await t.page.evaluate(() => {
          const el = document.activeElement
          if (!el?.closest("[data-demo='long']")) return null
          const b = el.getBoundingClientRect()
          const head = document
            .querySelector('[data-testid="header"]')
            .getBoundingClientRect().bottom
          const bar = document
            .querySelector('[data-testid="bar"]')
            .getBoundingClientRect().top
          return b.top < head - 0.5 || b.bottom > bar + 0.5
            ? el.textContent
            : null
        })
        if (r) hidden.push(`${key} ${r}`)
      }
      await t.$("@item-0").focus()
      for (let i = 0; i < 39; i++) await check("Tab")
      for (let i = 0; i < 39; i++) await check("Shift+Tab")
      t.eq(hidden, [], "가린 초점")
    },
    "UC-114-03 머리글 안 검색 칸 — 위 여백 0 · 글자마다 밀리지 않음": async (
      t
    ) => {
      await t.open()
      await t.page.evaluate(() => window.scrollTo(0, 1500))
      const input = t.page.locator('[data-testid="header-search"] input')
      await input.focus()
      t.eq(
        await t.page.evaluate(() =>
          document.documentElement.hasAttribute("data-focus-in-header")
        ),
        true,
        "표지"
      )
      t.eq(await pad(t, "top"), "0px", "위 여백 0")
      const y = await t.page.evaluate(() => scrollY)
      await t.page.keyboard.type("상자 묶음")
      t.eq(await t.page.evaluate(() => scrollY), y, "밀리지 않음")
      await t.$("@item-30").focus()
      t.eq(
        await t.page.evaluate(() =>
          document.documentElement.hasAttribute("data-focus-in-header")
        ),
        false,
        "나가면 걷음"
      )
    },
    "UC-114-04 앵커 — 제목이 머리글 아래에 보임(얇아진 뒤에도)": async (t) => {
      await t.open()
      for (const thin of [false, true]) {
        if (thin) {
          await t.page.evaluate(() => window.scrollTo(0, 0))
          await t.$("@toggle-thin").click()
          await t.wait(150)
        }
        await t.$("@anchor").click()
        await t.page.waitForFunction(() => scrollY > 100)
        await t.wait(150)
        const head = (await t.rect("@header")).bottom
        const title = await t.rect("@far-title")
        t.ok(title.y >= head - 0.5, `${thin ? "얇은" : "두꺼운"} 머리글 아래`)
        t.near(title.y - head, 12, 2, "사이 12")
      }
    },
    "UC-114-07 · 08 막대 둘이면 큰 것 · 사라지면 0px": async (t) => {
      await t.open()
      await t.$("@toggle-bar").click()
      await t.$("@toggle-two").click()
      await t.page.waitForFunction(
        () => document.querySelector('[data-testid="bar-two"]') !== null
      )
      await t.wait(80)
      t.eq(await htmlVar(t, "--kui-float-h"), "64px", "큰 것")
      await t.$("@toggle-bar").click()
      await t.wait(80)
      t.eq(await htmlVar(t, "--kui-float-h"), "40px", "남은 것")
      await t.$("@toggle-two").click()
      await t.wait(80)
      t.eq(await htmlVar(t, "--kui-float-h"), "0px", "기본으로")
      t.eq(await pad(t, "bottom"), "12px", "아래 여백")
    },
    "위 띠는 합 — 하나 28 · 둘 56 · 없으면 0px": async (t) => {
      await t.open()
      for (const want of ["28px", "56px", "0px"]) {
        await t.$("@add-strip").click()
        await t.wait(80)
        t.eq(await htmlVar(t, "--kui-top-h"), want, want)
      }
    },
  },
}

export default [container, divider, pageVars]
