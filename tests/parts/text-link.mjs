// 75 TextLink — 명세 60의 테스트 · UC-75
import { axe } from "../axe.mjs"
import { WAIT_MS } from "../lib.mjs"

/** 웹킷은 기본 설정에서 Tab이 링크에 서지 않는다 — Option+Tab(Alt+Tab) */
const tab = (t, shift = "") =>
  t.page.keyboard.press(`${shift}${t.engine === "webkit" ? "Alt+Tab" : "Tab"}`)

const look = (t, id) =>
  t.$(id).evaluate((el) => {
    const s = getComputedStyle(el)
    return [
      s.fontSize,
      s.fontWeight,
      s.color,
      s.textDecorationLine,
      s.textUnderlineOffset,
    ]
  })

export default {
  slug: "text-link",
  tests: {
    "text — --b 600 · 링크색 · 밑줄 띄움 4(밀도 셋)": async (t) => {
      for (const [d, fs] of [
        ["compact", "14px"],
        ["regular", "16px"],
        ["roomy", "16px"],
      ]) {
        await t.open({ density: d })
        const [size, weight, color, line, offset] = await look(t, "@inner")
        t.eq(size, fs, `${d} 크기`)
        t.eq(weight, "600", `${d} 굵기`)
        t.eq(color, await t.token("@inner", "link"), `${d} 색`)
        t.eq(line, "underline", `${d} 밑줄`)
        t.eq(offset, "4px", `${d} 띄움`)
      }
    },
    "패널 · 표 · 얼럿 · 필드 오류 안에서 모양이 같음": async (t) => {
      for (const mode of ["light", "dark"]) {
        await t.open({ mode })
        const a = await look(t, "@inner")
        for (const id of ["in-panel", "in-table-0", "in-alert", "in-error"])
          t.eq(await look(t, `@${id}`), a, `${mode} ${id}`)
      }
    },
    "cell — 500 · 띄움 3 · 18rem 한 줄 말줄임 · 올리면 밑줄 색 35% → 100% · 잘렸을 때만 툴팁":
      async (t) => {
        await t.open()
        const c = await t.$("@cell-1").evaluate((el) => {
          const s = getComputedStyle(el)
          return {
            w: el.getBoundingClientRect().width,
            cut: el.scrollWidth > el.clientWidth,
            ws: s.whiteSpace,
            to: s.textOverflow,
            weight: s.fontWeight,
            off: s.textUnderlineOffset,
            title: el.hasAttribute("title"),
            deco: s.textDecorationColor,
          }
        })
        t.ok(c.w <= 288.5, `너비 ${c.w}`)
        t.ok(c.cut, "잘림")
        t.eq(
          [c.ws, c.to, c.weight, c.off],
          ["nowrap", "ellipsis", "500", "3px"],
          "꼴"
        )
        t.eq(c.title, false, "title 없음")
        await t.$("@cell-1").hover()
        await t.page.waitForSelector('[role="tooltip"]', { timeout: WAIT_MS })
        t.ok(
          (await t.page.locator('[role="tooltip"]').textContent()).includes(
            "경기남부지점"
          ),
          "툴팁에 전체 글"
        )
        const deco = await t.css("@cell-1", "text-decoration-color")
        t.ok(deco !== c.deco, `밑줄 색이 짙어짐 ${c.deco} → ${deco}`)
        t.eq(deco, await t.css("@cell-1", "color"), "올리면 100%")
        await t.page.mouse.move(0, 0)
        await t.page.waitForSelector('[role="tooltip"]', {
          state: "detached",
          timeout: WAIT_MS,
        })
        await t.$("@cell-0").hover()
        await t.wait(500)
        t.eq(
          await t.page.locator('[role="tooltip"]').count(),
          0,
          "안 잘린 셀은 툴팁 없음"
        )
        // 표 행 높이를 늘리지 않고 터치 영역은 24
        t.ok((await t.rect("@cell-0")).h >= 23.5, "cell 24")
      },
    "sub — --x · 줄 24 · 띄움 2 · 줄바꿈 없음 · 같은 글이 여럿이면 앱의 aria-label(보이는 글로 시작 — WCAG 2.5.3)":
      async (t) => {
        await t.open()
        t.eq((await t.rect("@sub-0")).h, 24, "높이")
        t.eq(await t.css("@sub-0", "font-size"), "12px", "글")
        t.eq(await t.css("@sub-0", "white-space"), "nowrap", "줄바꿈")
        t.eq(await t.css("@sub-0", "text-underline-offset"), "2px", "띄움")
        t.eq(
          await t.page
            .getByRole("link", {
              name: "이 거래처만 보기: 한빛식품",
              exact: true,
            })
            .count(),
          1,
          "이름"
        )
        t.eq(
          await t.page
            .getByRole("link", { name: "이 거래처만 보기", exact: true })
            .count(),
          0,
          "보이는 글 대신"
        )
      },
    "새 탭 — target · rel · 아이콘 16(읽지 않음) · 이름 끝 숨은 글": async (
      t
    ) => {
      await t.open()
      t.eq(await t.$("@external").getAttribute("target"), "_blank", "target")
      t.eq(
        await t.$("@external").getAttribute("rel"),
        "noopener noreferrer",
        "rel"
      )
      t.ok(
        /사업자 정보 확인 \(새 탭\)/.test(await t.aria("@external")),
        "숨은 글"
      )
      const svg = await t
        .$('[data-testid="external"] svg')
        .evaluate((el) => [
          el.getBoundingClientRect().width,
          el.getAttribute("aria-hidden"),
        ])
      t.eq(svg, [16, "true"], "아이콘")
    },
    "안쪽 링크는 문서를 새로 부르지 않고 이동 · tel · mailto는 <a> 그대로":
      async (t) => {
        await t.open()
        t.eq(await t.$("@tel").getAttribute("href"), "tel:0212345678", "tel")
        t.eq(
          await t.$("@mail").getAttribute("href"),
          "mailto:help@example.com",
          "mailto"
        )
        await t.page.evaluate(() => (window.__same = 1))
        await t.$("@inner").click()
        await t.page.waitForURL("**/parts/button")
        t.eq(await t.page.evaluate(() => window.__same), 1, "같은 문서")
      },
    "하이드레이션 전에도 <a href>(자바스크립트 없이 이동)": async (t) => {
      const res = await t.page.request.get(`${t.base}/parts/text-link`)
      const html = await res.text()
      t.ok(
        /<a[^>]*data-slot="text-link"[^>]*href="\/parts\/button"|<a[^>]*href="\/parts\/button"[^>]*data-slot="text-link"/.test(
          html
        ),
        "서버 HTML의 링크"
      )
    },
    "키보드 — Tab 고리 바깥 2px 사이 2 · cell -1 · Enter 이동": async (t) => {
      await t.open()
      await t.$("@in-table-0").focus()
      await tab(t)
      t.eq(await t.focused(), "cell-0", "표 셀 다음")
      t.eq(await t.css("@cell-0", "outline-width"), "2px", "cell 고리")
      t.eq(await t.css("@cell-0", "outline-offset"), "-1px", "cell 띄움")
      // 데모의 main(tabIndex -1)에서 시작 — 첫 Tab이 첫 링크
      await t.page.locator("main").focus()
      await tab(t)
      t.eq(await t.focused(), "inner", "포커스")
      t.eq(await t.css("@inner", "outline-width"), "2px", "고리")
      t.eq(await t.css("@inner", "outline-offset"), "2px", "띄움")
      t.eq(
        await t.css("@inner", "outline-color"),
        await t.token("@inner", "focus"),
        "고리 색"
      )
      await t.page.keyboard.press("Enter")
      await t.page.waitForURL("**/parts/button")
    },
    "혼자 선 링크는 24 · 글 속 링크는 문장 안(예외 표시)": async (t) => {
      for (const d of ["compact", "regular"]) {
        await t.open({ density: d })
        t.ok((await t.rect("@alone")).h >= 24, `${d} 혼자`)
        t.ok((await t.rect("@in-table-0")).h >= 24, `${d} 표`)
      }
      t.eq(await t.$("@inner").getAttribute("data-inline-target"), "", "글 속")
      t.eq(
        await t.$("@alone").getAttribute("data-inline-target"),
        null,
        "혼자는 예외 아님"
      )
    },
    "혼자 선 링크가 세로 flex 칸에서 늘어도 글은 시작 쪽(결함 F10)": async (
      t
    ) => {
      await t.open()
      const [col, text] = await t.$("@alone-stretch").evaluate((el) => {
        const r = document.createRange()
        r.selectNodeContents(el)
        return [
          el.parentElement.getBoundingClientRect().left,
          r.getBoundingClientRect().left,
        ]
      })
      t.ok(Math.abs(text - col) <= 1, `글 시작 ${text} · 칸 시작 ${col}`)
    },
    "tone inherit — 둘레 글색": async (t) => {
      await t.open()
      t.eq(
        await t.css("@inherit", "color"),
        await t.css("@inherit-line", "color"),
        "색"
      )
      t.eq(await t.css("@inherit", "text-decoration-line"), "underline", "밑줄")
    },
    "인쇄 — 색 · 밑줄 · 굵기가 둘레 글과 같음": async (t) => {
      await t.open()
      await t.page.emulateMedia({ media: "print" })
      for (const p of ["color", "font-weight"])
        t.eq(await t.css("@inner", p), await t.css("@para", p), p)
      t.eq(await t.css("@inner", "text-decoration-line"), "none", "밑줄")
    },
    "긴 글 — 360 · 320 넘침 0": async (t) => {
      for (const w of [360, 320]) {
        await t.page.setViewportSize({ width: w, height: 800 })
        await t.open()
        t.eq(await t.overflow(), 0, `${w}`)
        t.ok((await t.rect("@long-en")).right <= w, `${w} 영문 60자`)
      }
    },
    "axe — 네 테마": async (t) => {
      if (t.engine !== "chromium") return
      for (const theme of ["web", "admin"])
        for (const mode of ["light", "dark"]) {
          await t.page.emulateMedia({ colorScheme: mode })
          await t.open({ theme, mode })
          t.eq(await axe(t.page), "", `${theme} ${mode}`)
        }
    },
    "강제 색상 — 고리가 남음": Object.assign(
      async (t) => {
        if (t.engine !== "chromium") return
        await t.open()
        for (let i = 0; i < 6 && (await t.focused()) !== "inner"; i++)
          await tab(t)
        t.eq(await t.css("@inner", "outline-style"), "solid", "고리")
      },
      { context: { forcedColors: "active" } }
    ),
  },
}
