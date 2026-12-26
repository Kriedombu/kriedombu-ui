// 93 Container · Stack · Row · 95 Divider · 114 페이지 변수 — 명세 40의 테스트 케이스와 유즈케이스
import { K, SZ } from "../lib.mjs"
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
        t.eq(r.w, w, `${s} 너비`)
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
        item: Object.values(K),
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
    "UC-93-07 Row — 부모 320에 버튼 여섯이 줄바꿈 · 가운데 · 사이 8 / item --k":
      async (t) => {
        for (const [d, i] of DENS) {
          await t.open({ density: d })
          t.eq(await t.css("@r-tight", "column-gap"), "8px", `${d} tight`)
          t.eq(await t.css("@r-tight", "flex-wrap"), "wrap", `${d} 줄바꿈`)
          t.eq(await t.css("@r-tight", "align-items"), "center", `${d} 가운데`)
          t.eq(
            await t.css("@r-item", "column-gap"),
            `${Object.values(K)[i]}px`,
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
    "D10 ③ 간격 열거형 다섯 — none 0 · tight 8 · item --k · card --card-p · section --sec × 세 밀도":
      async (t) => {
        const V = {
          none: [0, 0, 0],
          tight: [8, 8, 8],
          item: Object.values(K),
          card: [12, 16, 24],
          section: [24, 32, 40],
        }
        for (const [d, i] of DENS) {
          await t.open({ density: d })
          for (const [g, v] of Object.entries(V)) {
            const kids = await t
              .$(`@g-${g}`)
              .evaluate((el) =>
                [...el.children].map((c) => c.getBoundingClientRect())
              )
            t.near(kids[1].top - kids[0].bottom, v[i], 0.5, `${d} ${g}`)
          }
        }
      },
    "D10 ③ Row collapseBelow 560 — 부모 400 세로로 쌓고 꽉 채움 · 720 가로 한 줄(화면 너비와 상관없음)":
      async (t) => {
        for (const w of [1280, 360]) {
          await t.page.setViewportSize({ width: w, height: 800 })
          await t.open()
          const at = (id) =>
            t.$(id).evaluate((el) => ({
              dir: getComputedStyle(el).flexDirection,
              w: el.getBoundingClientRect().width,
              kids: [...el.children].map((c) => c.getBoundingClientRect()),
            }))
          const a = await at("@rc-400")
          t.eq(a.dir, "column", `${w} 400 세로`)
          for (const k of a.kids) t.near(k.width, a.w, 0.5, `${w} 400 꽉`)
          t.ok(a.kids[1].top >= a.kids[0].bottom, `${w} 400 아래로`)
          const b = await at("@rc-720")
          t.eq(b.dir, "row", `${w} 720 가로`)
          t.near(b.kids[0].top, b.kids[1].top, 0.5, `${w} 720 한 줄`)
        }
      },
    "RowItem — 360에서 끝 칸 시각(content)은 한 줄 · 가운데 긴 글(fill)만 줄바꿈 · RowItem 없는 같은 마크업은 시각이 쪼개짐 · fill은 남는 자리를 채움":
      async (t) => {
        await t.page.setViewportSize({ width: 360, height: 800 })
        await t.open()
        /** 칸 안 글이 몇 줄인가 — 글 노드(요소 상자는 빼고)의 줄 상자 위치 수 */
        const lines = (s) =>
          t.$(s).evaluate((el) => {
            const r = document.createRange()
            r.selectNodeContents(
              document.createTreeWalker(el, NodeFilter.SHOW_TEXT).nextNode()
            )
            return new Set(
              [...r.getClientRects()].map((b) => Math.round(b.top))
            ).size
          })
        t.eq(await lines("@ri-new-end"), 1, "RowItem content — 한 줄")
        t.ok(
          (await lines('[data-testid="ri-new"] > :nth-child(2)')) > 1,
          "fill — 가운데 긴 글이 줄바꿈"
        )
        t.ok(
          (await lines("@ri-old-end")) > 1,
          "RowItem 없는 같은 마크업 — 시각이 쪼개짐(옛 꼴)"
        )
        t.eq(
          await t.$("@ri-new-end").getAttribute("data-slot"),
          "row-item",
          "data-slot"
        )
        t.eq(await t.overflow(), 0, "넘침")
        const row = await t.rect("@ri-fill")
        const main = await t.rect("@ri-fill-main")
        const end = await t.rect('[data-testid="ri-fill"] > :last-child')
        t.near(main.w, row.w - end.w - 8, 0.5, "fill — 남는 자리를 채움")
      },
    "UC-93-08 · 09 역할 없음 · 포커스 없음": async (t) => {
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
        "Row에 포커스 안 섬"
      )
    },
  },
}

const divider = {
  slug: "divider",
  tests: {
    "UC-95-01 가로 — 1px separator · 너비 100% · 바깥 여백 0": async (t) => {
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
        t.near(r.w, inner, 0.5, `${mode} 너비`)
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
          `${mode} 패널과 갈림`
        )
      }
    },
    "UC-95-02 세로 — 1px border · 높이 16 · 그룹 사이": async (t) => {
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
    "UC-95-03 · 04 장식은 읽지 않음 · 뜻 있는 선은 separator + 방향 · 포커스 없음":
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
          t.eq(await t.$(s).getAttribute("tabindex"), null, `${s} 포커스`)
      },
    "UC-95-05 강제 색상 — 선이 남음": forced(async (t) => {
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
        // 하이드레이션 전: 자바스크립트 끔 — 서버 HTML · 브라우저 기본 동작을 검사한다
        await t.page.goto(`${t.base}/parts/page-vars`)
        t.eq(await htmlVar(t, "--kui-header-h"), "4rem", "헤더")
        t.eq(await htmlVar(t, "--kui-float-h"), "0px", "하단 바")
        t.eq(await htmlVar(t, "--kui-top-h"), "0px", "위 밴드")
        t.eq(await htmlVar(t, "--kui-bottom-h"), "0px", "하단 고정 바")
        t.ok(
          /^calc\(\s*100d?vh\s*-\s*0px\s*\)$/.test(
            await htmlVar(t, "--kui-screen-h")
          ),
          "화면 높이 − 하단 고정 바(G14)"
        )
        t.eq(await pad(t, "top"), "76px", "위 여백 = 64 + 12")
        t.eq(await pad(t, "bottom"), "12px", "아래 여백")
      }
    ),
    // 아래 고정 바 몫을 뺀 식 — 바가 없으면 0px(G14)
    "UC-114-01 화면 높이는 100dvh(되는 브라우저)": async (t) => {
      await t.open()
      const ok = await t.page.evaluate(() => CSS.supports("height", "100dvh"))
      const v = (await htmlVar(t, "--kui-screen-h")).replace(/\s+/g, " ")
      t.eq(
        v.replace(/\( /g, "(").replace(/ \)/g, ")"),
        `calc(${ok ? "100dvh" : "100vh"} - 0px)`,
        "screen-h"
      )
    },
    "헤더가 잰 높이를 적음 · 얇아지면 따라감": async (t) => {
      await t.open()
      const h = (await t.rect("@header")).h
      t.eq(await htmlVar(t, "--kui-header-h"), `${h}px`, "두꺼운 헤더")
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
      t.eq(await htmlVar(t, "--kui-header-h"), `${h2}px`, "얇은 헤더")
    },
    "UC-114-02 Tab · Shift+Tab — 헤더 · 하단 바 밑에 숨은 포커스 0": async (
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
      t.eq(hidden, [], "가린 포커스")
    },
    "UC-114-03 헤더 안 검색 필드 — 위 여백 0 · 글자마다 밀리지 않음": async (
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
      await t.type("상자 묶음")
      t.eq(await t.page.evaluate(() => scrollY), y, "밀리지 않음")
      await t.$("@item-30").focus()
      t.eq(
        await t.page.evaluate(() =>
          document.documentElement.hasAttribute("data-focus-in-header")
        ),
        false,
        "나가면 제거"
      )
    },
    "UC-114-04 앵커 — 제목이 헤더 아래에 보임(얇아진 뒤에도)": async (t) => {
      await t.open()
      for (const thin of [false, true]) {
        if (thin) {
          await t.scrolledTo(0)
          await t.$("@toggle-thin").click()
          await t.wait(150)
        }
        await t.$("@anchor").click()
        await t.page.waitForFunction(() => scrollY > 100)
        await t.wait(150)
        const head = (await t.rect("@header")).bottom
        const title = await t.rect("@far-title")
        t.ok(title.y >= head - 0.5, `${thin ? "얇은" : "두꺼운"} 헤더 아래`)
        t.near(title.y - head, 12, 2, "사이 12")
      }
    },
    "UC-114-07 · 08 바 둘이면 큰 것 · 사라지면 0px": async (t) => {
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
    "위 밴드는 합 — 하나 28 · 둘 56 · 없으면 0px": async (t) => {
      await t.open()
      for (const want of ["28px", "56px", "0px"]) {
        await t.$("@add-strip").click()
        await t.wait(80)
        t.eq(await htmlVar(t, "--kui-top-h"), want, want)
      }
    },
  },
}

const cols = (t, id) =>
  t.page.evaluate(
    (x) =>
      getComputedStyle(
        document.querySelector(`[data-testid="${x}"]`).firstElementChild
      ).gridTemplateColumns.split(" ").length,
    id
  )
const grid = {
  slug: "grid",
  tests: {
    "UC-94-01 · 02 세 크기의 열 수 — 부모 1168 · 928 · 788 · 640 · 500 · 328":
      async (t) => {
        const W = [1168, 928, 788, 640, 500, 328]
        const want = {
          lg: [4, 3, 3, 2, 2, 2],
          md: [5, 4, 3, 3, 2, 2],
          sm: [7, 5, 4, 3, 3, 2],
        }
        for (const [d] of DENS) {
          await t.open({ density: d })
          for (const [s, v] of Object.entries(want))
            for (const [i, w] of W.entries())
              t.eq(await cols(t, `g-${s}-${w}`), v[i], `${d} ${s} ${w}`)
        }
      },
    "결정 162 G21 줄 카드 그리드 — 최소 열 256(1168 네 열 · 928 세 열 · 500 · 328 한 열) · 틈은 세로 카드와 같음 · 안 카드는 그리드 방향(ProductCard · LinkCard)":
      async (t) => {
        for (const [d] of DENS) {
          await t.open({ density: d })
          const p = SZ[d]["card-p"]
          for (const [w, n] of [
            [1168, 4],
            [928, 3],
            [500, 1],
            [328, 1],
          ]) {
            t.eq(await cols(t, `h-${w}`), n, `${d} ${w} 열 수`)
            const m = await t.page.evaluate((id) => {
              const ul = document.querySelector(`[data-testid="${id}"] ul`)
              const c = getComputedStyle(ul)
              return {
                min: c.getPropertyValue("--_min").trim(),
                gap: [c.columnGap, c.rowGap],
                o: [...ul.querySelectorAll('[data-slot="product-card"]')].map(
                  (x) => x.getAttribute("data-orientation")
                ),
                w: Math.min(
                  ...[...ul.children].map(
                    (x) => x.getBoundingClientRect().width
                  )
                ),
              }
            }, `h-${w}`)
            t.eq(m.min, "256px", `${d} ${w} 최소 열`)
            t.eq(m.gap, ["16px", `${Math.max(p, 16)}px`], `${d} ${w} 틈`)
            t.eq(new Set(m.o), new Set(["horizontal"]), `${d} ${w} 카드 방향`)
            t.ok(m.w >= Math.min(256, w) - 0.5, `${d} ${w} 열 너비 ${m.w}`)
          }
          const links = await t.page.evaluate(() =>
            [
              ...document.querySelectorAll(
                '[data-testid="h-link"] [data-slot="link-card"]'
              ),
            ].map((x) => x.getAttribute("data-orientation"))
          )
          t.eq(
            links,
            ["horizontal", "horizontal", "horizontal"],
            `${d} 링크 카드`
          )
        }
      },
    "UC-94-01 카드는 열 너비를 끝까지 채움 · 열 사이 16 · 행 사이 --card-p이되 16 아래로 안 내려감(W2 판정 4-2)":
      async (t) => {
        for (const [d, i] of DENS) {
          await t.open({ density: d })
          const m = await t.page.evaluate(() => {
            const ul = document.querySelector('[data-testid="g-lg-1168"] ul')
            const li = [...ul.children].map((x) => x.getBoundingClientRect())
            const card =
              ul.children[0].firstElementChild.getBoundingClientRect()
            const c = getComputedStyle(ul)
            return {
              gap: [c.columnGap, c.rowGap],
              fill: Math.abs(card.width - li[0].width),
              between: li[1].left - li[0].right,
              right: Math.abs(li[3].right - ul.getBoundingClientRect().right),
            }
          })
          t.eq(m.gap, ["16px", `${[16, 16, 24][i]}px`], `${d} 사이`)
          t.ok(m.fill < 0.5, `${d} 카드가 열을 채움`)
          t.near(m.between, 16, 0.5, `${d} 실제 열 사이`)
          t.ok(m.right < 0.5, `${d} 행 끝까지`)
        }
      },
    "W2 판정 4-3 카드 variant와 그리드 틈 — flush 열 16 · 행 max(--card-p, 16) · inset 가로 · 세로 그 0.75 · 세 밀도 · 실제 사이 · 카드 variant = 그리드 variant":
      async (t) => {
        for (const [d] of DENS) {
          await t.open({ density: d })
          const p = SZ[d]["card-p"]
          const want = {
            flush: [16, Math.max(p, 16)],
            inset: [16 * 0.75, Math.max(p, 16) * 0.75],
          }
          for (const [v, [col, row]] of Object.entries(want)) {
            const m = await t.page.evaluate((id) => {
              const ul = document.querySelector(`[data-testid="${id}"] ul`)
              const li = [...ul.children].map((x) => x.getBoundingClientRect())
              const row1 = li.findIndex((r) => r.top > li[0].bottom)
              const c = getComputedStyle(ul)
              return {
                gap: [c.columnGap, c.rowGap],
                cols: li[1].left - li[0].right,
                rows: row1 > 0 ? li[row1].top - li[0].bottom : null,
                cards: [
                  ...ul.querySelectorAll('[data-slot="product-card"]'),
                ].map((x) => x.getAttribute("data-variant")),
              }
            }, `cv-${v}`)
            t.eq(m.gap, [`${col}px`, `${row}px`], `${d} ${v} 틈`)
            t.near(m.cols, col, 0.5, `${d} ${v} 실제 열 사이`)
            t.ok(m.rows !== null, `${d} ${v} 두 행 이상`)
            t.near(m.rows, row, 0.5, `${d} ${v} 실제 행 사이`)
            t.eq(
              new Set(m.cards),
              new Set([v]),
              `${d} ${v} 카드 variant = 그리드 variant`
            )
          }
        }
      },
    "UC-94-03 · 05 40-1 · 40-26 lg 최소 너비 — 480 136 · 481 212 · 640 240 · 1024 240":
      async (t) => {
        await t.open()
        for (const [w, min] of [
          [480, 136],
          [481, 212],
          [639, 212],
          [640, 240],
          [1023, 240],
          [1024, 240],
          [288, 136],
        ]) {
          const v = await t.page.evaluate(
            (id) =>
              getComputedStyle(
                document.querySelector(`[data-testid="${id}"] ul`)
              ).getPropertyValue("--_min"),
            `g-lg-${w}`
          )
          t.eq(v.trim(), `${min}px`, `${w}`)
          const cw = await t.page.evaluate(
            (id) =>
              document
                .querySelector(`[data-testid="${id}"] li`)
                .getBoundingClientRect().width,
            `g-lg-${w}`
          )
          t.ok(cw >= Math.min(min, w) - 0.5, `${w} 카드 ${cw} ≥ ${min}`)
        }
        t.eq(await cols(t, "g-lg-288"), 2, "부모 288 두 열(05 40-26)")
        t.eq(await cols(t, "g-lg-1023"), 4, "1023 4열")
        t.eq(await cols(t, "g-lg-1024"), 4, "1024 4열(되돌아가지 않음)")
      },
    "UC-94-04 목록 · 항목 수 · 한두 장이면 늘어나지 않음": async (t) => {
      await t.open()
      t.ok(/list/.test(await t.aria("@g-md-1168")), "목록")
      t.eq(
        await t.page.locator('[data-testid="g-md-1168"] li').count(),
        8,
        "항목 8"
      )
      const [one, all] = await t.page.evaluate(() => {
        const ul = document.querySelector('[data-testid="few"] ul')
        return [
          ul.children[0].getBoundingClientRect().width,
          ul.getBoundingClientRect().width,
        ]
      })
      t.ok(one < all / 2 - 8, `두 장이 반을 넘지 않음 ${one}/${all}`)
      // 이름은 목록(ul)에 — 역할 없는 바깥 div에 두면 이름이 읽히지 않는다(axe aria-prohibited-attr)
      t.eq(
        await t.page.evaluate(() => {
          const box = document.querySelector('[data-testid="few"]')
          return [
            box.getAttribute("aria-label"),
            box.querySelector("ul").getAttribute("aria-label"),
          ]
        }),
        [null, "추천 상품"],
        "이름은 ul에"
      )
      t.ok(/list "추천 상품"/.test(await t.aria("@few")), "이름 있는 목록")
    },
    "UC-94-05 Columns — panel 639 → 640 · field 559 → 560 · section 759 → 760":
      async (t) => {
        for (const [d, i] of DENS) {
          await t.open({ density: d })
          for (const [k, a, b, gap] of [
            ["panel", 639, 640, "16px"],
            ["field", 559, 560, `${Object.values(K)[i]}px`],
            ["section", 759, 760, `${[12, 16, 24][i]}px`],
          ]) {
            t.eq(await cols(t, `col-${k}-${a}`), 1, `${d} ${k} ${a}`)
            t.eq(await cols(t, `col-${k}-${b}`), 2, `${d} ${k} ${b}`)
            t.eq(
              await t.page.evaluate(
                (id) =>
                  getComputedStyle(
                    document.querySelector(`[data-testid="${id}"]`)
                      .firstElementChild
                  ).columnGap,
                `col-${k}-${b}`
              ),
              gap,
              `${d} ${k} 사이`
            )
          }
          t.eq(await cols(t, "col-3"), 3, `${d} 세 열`)
        }
      },
    "D10 ③ Columns collapseBelow · gap — 임계값 480(479 한 열 · 480 두 열) · 사이 section(--sec)이 kind 값보다 앞섬":
      async (t) => {
        for (const [d, i] of DENS) {
          await t.open({ density: d })
          t.eq(await cols(t, "colp-479"), 1, `${d} 479 한 열`)
          t.eq(await cols(t, "colp-480"), 2, `${d} 480 두 열`)
          t.eq(
            await t.page.evaluate(
              () =>
                getComputedStyle(
                  document.querySelector('[data-testid="colp-480"]')
                    .firstElementChild
                ).columnGap
            ),
            `${[24, 32, 40][i]}px`,
            `${d} 사이 --sec`
          )
        }
      },
    "Columns align — stretch는 한 줄 패널 높이가 같고(칸 바로 아래 · 감싼 칸 하나 안) start는 내용 높이 그대로(쓰는 앱 요청 K-29)":
      async (t) => {
        for (const [d] of DENS) {
          await t.open({ density: d })
          const m = await t.page.evaluate(() =>
            Object.fromEntries(
              ["cola-start", "cola-stretch", "cola-wrap"].map((id) => {
                const box = document.querySelector(`[data-testid="${id}"]`)
                const ps = [...box.querySelectorAll('[data-slot="panel"]')]
                const cells = [...box.firstElementChild.children]
                return [
                  id,
                  {
                    h: ps.map((p) => p.getBoundingClientRect().height),
                    cell: cells.map((c) => c.getBoundingClientRect().height),
                    top: ps.map((p) => p.getBoundingClientRect().top),
                  },
                ]
              })
            )
          )
          const [s0, s1] = m["cola-start"].h
          t.ok(s1 - s0 > 20, `${d} start 내용 높이 그대로 ${s0} · ${s1}`)
          for (const id of ["cola-stretch", "cola-wrap"]) {
            const [a, b] = m[id].h
            t.near(a, b, 0.5, `${d} ${id} 같은 높이 ${a} · ${b}`)
            t.near(a, m[id].cell[0], 0.5, `${d} ${id} 패널 = 칸 높이`)
            t.near(m[id].top[0], m[id].top[1], 0.5, `${d} ${id} 같은 위`)
          }
          t.near(
            m["cola-stretch"].h[1],
            s1,
            0.5,
            `${d} 긴 패널은 제 높이 그대로`
          )
        }
      },
    "UC-94-06 · 05 40-27 Split — aside 799 → 800(320 · 256) · half 759 → 760 · 1024 사이 40 · 빈 사이드 영역 한 열":
      async (t) => {
        await t.open()
        const tpl = (id) =>
          t.page.evaluate(
            (x) =>
              getComputedStyle(
                document.querySelector(`[data-testid="${x}"]`).firstElementChild
              ),
            id
          )
        const css = (id, p) =>
          t.page.evaluate(
            ([x, q]) =>
              getComputedStyle(
                document.querySelector(`[data-testid="${x}"]`).firstElementChild
              )[q],
            [id, p]
          )
        void tpl
        t.eq(await cols(t, "aside-799"), 1, "799 한 열")
        t.ok(
          /\s320px$/.test(await css("aside-800", "gridTemplateColumns")),
          "800 본문 + 320"
        )
        t.ok(
          /\s256px$/.test(await css("aside-256", "gridTemplateColumns")),
          "256"
        )
        t.eq(await css("aside-800", "columnGap"), "24px", "사이 --sec")
        t.eq(await cols(t, "half-759"), 1, "half 759")
        t.eq(await cols(t, "half-760"), 2, "half 760")
        t.eq(await css("half-760", "columnGap"), "24px", "half 사이 24")
        t.eq(await css("half-1024", "columnGap"), "40px", "1024부터 40")
        t.eq(await cols(t, "aside-empty"), 1, "빈 사이드 영역 한 열")
        const top = await t.page.evaluate(() =>
          [
            ...document.querySelectorAll(
              '[data-testid="aside-800"] .kui-split-cell > *'
            ),
          ].map((e) => e.getBoundingClientRect().top)
        )
        t.near(top[0], top[1], 0.5, "위 맞춤")
      },
    "W2 판정 3-3 Split filter — 759 왼쪽 패널 숨김 · 760 208 + 사이 32 · 영역마다 위아래 --sec · 사이 가운데 1px separator 세로선(영역 위 끝 → 아래 끝)":
      async (t) => {
        for (const [d] of DENS) {
          await t.open({ density: d })
          const m = await t.page.evaluate(() => {
            const r = (e) => e.getBoundingClientRect().toJSON()
            const get = (id) => {
              const root = document.querySelector(`[data-testid="${id}"]`)
              const grid = root.firstElementChild
              const cells = [...grid.children]
              const a = getComputedStyle(cells[0], "::after")
              return {
                grid: r(grid),
                cells: cells.map((c) => ({
                  box: r(c),
                  display: getComputedStyle(c).display,
                  pad: [
                    getComputedStyle(c).paddingTop,
                    getComputedStyle(c).paddingBottom,
                  ],
                })),
                tpl: getComputedStyle(grid).gridTemplateColumns,
                line: {
                  content: a.content,
                  right: a.right,
                  width: a.borderRightWidth,
                  style: a.borderRightStyle,
                  color: a.borderRightColor,
                  top: a.top,
                  bottom: a.bottom,
                },
                sec: getComputedStyle(root)
                  .getPropertyValue("--kui-sec")
                  .trim(),
                separator: getComputedStyle(root)
                  .getPropertyValue("--separator")
                  .trim(),
              }
            }
            return { narrow: get("filter-759"), wide: get("filter-760") }
          })
          t.eq(m.narrow.cells[0].display, "none", `${d} 759 왼쪽 패널 숨김`)
          t.eq(
            m.narrow.cells[1].pad,
            [m.narrow.sec, m.narrow.sec],
            `${d} 759 위아래 --sec`
          )
          const [a, b] = m.wide.cells
          t.ok(/^208px\s/.test(m.wide.tpl), `${d} 760 왼쪽 208 — ${m.wide.tpl}`)
          t.eq(b.box.left - a.box.right, 32, `${d} 사이 32`)
          t.eq(a.pad, [m.wide.sec, m.wide.sec], `${d} 왼쪽 패널 위아래 --sec`)
          t.eq(b.pad, [m.wide.sec, m.wide.sec], `${d} 본문 영역 위아래 --sec`)
          t.eq(
            [a.box.top, a.box.bottom],
            [m.wide.grid.top, m.wide.grid.bottom],
            `${d} 왼쪽 패널이 행 높이까지`
          )
          t.eq(
            [
              m.wide.line.width,
              m.wide.line.style,
              m.wide.line.top,
              m.wide.line.bottom,
            ],
            ["1px", "solid", "0px", "0px"],
            `${d} 세로선 1px · 영역 위 끝 → 아래 끝`
          )
          t.eq(
            m.wide.line.color,
            await t.token(`[data-testid="filter-760"]`, "separator"),
            `${d} 선 색 separator`
          )
          // 선의 오른쪽 끝 = 열 오른쪽 + 16 → 선은 사이 32의 가운데(왼쪽 15 · 오른쪽 16)
          t.eq(m.wide.line.right, "-16px", `${d} 사이 가운데`)
        }
      },
    "결정 162 G23-1 FilterToggle — 필터 영역 상자 759(영역 숨음)에서만 보이고 760(영역 보임)에서 숨음 · 화면 너비와 상관없음":
      async (t) => {
        for (const vw of [1280, 900]) {
          await t.page.setViewportSize({ width: vw, height: 800 })
          await t.open()
          const m = await t.page.evaluate(() =>
            ["759", "760"].map((w) => {
              const box = document.querySelector(`[data-testid="ft-${w}"]`)
              const cell = document.querySelector(
                `[data-testid="filter-${w}"] .kui-split-cell`
              )
              return [
                getComputedStyle(box).display !== "none",
                getComputedStyle(cell).display !== "none",
              ]
            })
          )
          t.eq(m[0], [true, false], `${vw} 759 버튼 보임 · 영역 숨음`)
          t.eq(m[1], [false, true], `${vw} 760 버튼 숨음 · 영역 보임`)
        }
      },
    "결정 162 G24 Split asideAt=start — 부모 800부터 시작 영역 320(256) + 본문 · 첫째 자식이 시작 영역 · 799는 쌓여 시작 영역이 위 · 제 너비 그대로 · 시작선 맞춤":
      async (t) => {
        await t.open()
        const at = (id) =>
          t.page.evaluate((x) => {
            const grid = document.querySelector(
              `[data-testid="${x}"]`
            ).firstElementChild
            const g = grid.getBoundingClientRect()
            const [a, b] = [...grid.children].map((c) =>
              c.getBoundingClientRect()
            )
            return {
              cols: getComputedStyle(grid).gridTemplateColumns.split(" ")
                .length,
              a: { x: a.x - g.x, w: a.width, top: a.top - g.top },
              b: { x: b.x - g.x, w: b.width, top: b.top - g.top },
              gap: getComputedStyle(grid).columnGap,
            }
          }, id)
        for (const [id, w] of [
          ["start-800", 320],
          ["start-256-900", 256],
        ]) {
          const m = await at(id)
          t.eq(m.cols, 2, `${id} 두 열`)
          t.eq([m.a.x, m.a.w], [0, w], `${id} 첫째가 시작 영역 ${w}`)
          t.eq(m.b.x, w + parseFloat(m.gap), `${id} 본문은 사이 --sec 뒤`)
          t.eq(m.a.top, m.b.top, `${id} 위 맞춤`)
        }
        for (const [id, w] of [
          ["start-799", 320],
          ["start-256-799", 256],
        ]) {
          const m = await at(id)
          t.eq(m.cols, 1, `${id} 한 열`)
          t.eq([m.a.x, m.a.w], [0, w], `${id} 시작 영역 제 너비 · 시작선`)
          t.ok(m.b.top > m.a.top, `${id} 시작 영역이 위`)
          t.eq(m.b.w, 799, `${id} 본문은 칸 너비`)
        }
      },
    "UC-93-05 Container 안의 Split은 화면이 아니라 칸(700) 너비로 한 열":
      async (t) => {
        await t.open()
        t.eq(await cols(t, "in-700"), 1, "한 열")
      },
    "인쇄에서 두 열은 한 열": async (t) => {
      await t.open()
      await t.page.emulateMedia({ media: "print" })
      t.eq(await cols(t, "aside-800"), 1, "Split")
      t.eq(await cols(t, "col-panel-640"), 1, "Columns")
    },
  },
}

export default [container, divider, pageVars, grid]
