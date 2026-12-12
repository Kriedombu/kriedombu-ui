// 118 Prose — 명세 60의 테스트 줄 · UC-118 · 05 60-7 · 60-14
import { axe } from "../axe.mjs"

const tab = (t, shift = "") =>
  t.page.keyboard.press(`${shift}${t.engine === "webkit" ? "Alt+Tab" : "Tab"}`)

export default {
  slug: "prose",
  tests: {
    "1280 — 최대 너비 640 · 글 --b · 제목 --t(위 0 · 아래 12) · 소제목 600 위 24 아래 8 · 문단 아래 12 · 번호 20 · 줄 사이 4":
      async (t) => {
        await t.open()
        t.eq((await t.rect("@prose")).w, 640, "640")
        t.eq(await t.css("@p", "font-size"), "14px", "글")
        t.eq(await t.css("@h", "font-size"), "20px", "제목")
        t.eq(
          [await t.css("@h", "margin-top"), await t.css("@h", "margin-bottom")],
          ["0px", "12px"],
          "제목 여백"
        )
        t.eq(await t.css("@h3", "font-weight"), "600", "소제목 굵기")
        t.eq(
          [
            await t.css("@h3", "margin-top"),
            await t.css("@h3", "margin-bottom"),
          ],
          ["24px", "8px"],
          "소제목 여백"
        )
        t.eq(await t.css("@p", "margin-bottom"), "12px", "문단")
        t.eq(
          [await t.css("@ol", "padding-left"), await t.css("@ol", "row-gap")],
          ["20px", "4px"],
          "번호"
        )
      },
    "밀도 — 글 14 · 16 · 16 · 너비 640 그대로": async (t) => {
      for (const [d, fs] of [
        ["regular", "16px"],
        ["roomy", "16px"],
      ]) {
        await t.open({ density: d })
        t.eq(await t.css("@p", "font-size"), fs, d)
        t.eq((await t.rect("@prose")).w, 640, `${d} 너비`)
      }
    },
    "링크 — --link + 밑줄 띄움 2 · 굵기 400(600 아님) · 글 링크 컴포넌트도 같게 · 포커스 바깥 2px":
      async (t) => {
        await t.open()
        for (const id of ["@a", "@tl"]) {
          t.eq(await t.css(id, "color"), await t.token(id, "link"), `${id} 색`)
          t.eq(await t.css(id, "font-weight"), "400", `${id} 굵기`)
          t.eq(await t.css(id, "text-underline-offset"), "2px", `${id} 띄움`)
          t.eq(
            await t.css(id, "text-decoration-line"),
            "underline",
            `${id} 밑줄`
          )
        }
        await t.$("@a").focus()
        await tab(t)
        t.eq(await t.focused(), "tl", "링크에만 섬")
        t.eq(await t.css("@tl", "outline-width"), "2px", "고리")
        t.eq(await t.css("@tl", "outline-offset"), "2px", "띄움")
      },
    "Pre — 줄바꿈 다섯이 그대로 · 영문 60자 끊김 · 320 넘침 0": async (t) => {
      await t.page.setViewportSize({ width: 320, height: 800 })
      await t.open()
      t.eq(await t.overflow(), 0, "넘침")
      t.eq(await t.css("@pre", "white-space"), "pre-wrap", "pre-wrap")
      const lh = parseFloat(await t.css("@pre", "line-height"))
      t.ok((await t.rect("@pre")).h >= lh * 7, "다섯 줄 + 긴 줄")
      t.ok((await t.rect("@pre")).right <= 320, "안")
    },
    "읽기 — h2부터 이은 단계 · 글 표는 table · 머리 칸 scope · 표는 넘칠 때만 Tab":
      async (t) => {
        await t.open()
        t.eq(await t.$("@h").evaluate((e) => e.tagName), "H2", "h2")
        t.eq(await t.$("@h3").evaluate((e) => e.tagName), "H3", "h3")
        t.eq(
          await t.page.locator('[data-testid="table"] table th[scope]').count(),
          18,
          "scope"
        )
        t.eq(
          await t.$("@table").getAttribute("aria-label"),
          "월별 보관 건수 표",
          "표 구역 이름"
        )
      },
    "360 · 열 여섯 표 — 문서를 밀지 않고 표만 넘김": async (t) => {
      await t.page.setViewportSize({ width: 360, height: 800 })
      await t.open()
      t.eq(await t.overflow(), 0, "넘침")
      const s = await t
        .$("@table")
        .evaluate((el) => [
          el.scrollWidth > el.clientWidth,
          el.getAttribute("tabindex"),
        ])
      t.eq(s, [true, "0"], "표만 넘김 · Tab")
    },
    "인쇄 — 글이 다 나오고 링크는 글색 · 밑줄 없음": async (t) => {
      await t.open()
      await t.page.emulateMedia({ media: "print" })
      for (const id of ["@a", "@tl"]) {
        t.eq(await t.css(id, "color"), await t.css("@p", "color"), `${id} 색`)
        t.eq(await t.css(id, "text-decoration-line"), "none", `${id} 밑줄`)
      }
      t.ok(await t.$("@pre").isVisible(), "글")
    },
    "axe — 네 테마(다크 글 대비 4.5)": async (t) => {
      if (t.engine !== "chromium") return
      for (const theme of ["web", "admin"])
        for (const mode of ["light", "dark"]) {
          await t.page.emulateMedia({ colorScheme: mode })
          await t.open({ theme, mode })
          t.eq(await axe(t.page), "", `${theme} ${mode}`)
        }
    },
  },
}
