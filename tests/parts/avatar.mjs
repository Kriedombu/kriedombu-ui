// 88 Avatar · Person — 명세 60의 테스트 케이스 · UC-88 · 05 60-12
import { axe } from "../axe.mjs"

const face = (t, id) =>
  t.$(id).evaluate((el) => {
    const s = getComputedStyle(el)
    const b = el.getBoundingClientRect()
    return {
      w: b.width,
      h: b.height,
      r: s.borderTopLeftRadius,
      bg: s.backgroundColor,
      color: s.color,
      size: s.fontSize,
      weight: s.fontWeight,
      // 첫 글자는 CSS 생성 글(::before content: attr(data-initial)) — 그려진 글을 읽는다
      text: (() => {
        const f = el.querySelector("[data-initial]")
        if (!f) return ""
        const c = getComputedStyle(f, "::before").content
        return c === "none" ? "" : c.replace(/^"|"$/g, "")
      })(),
      dom: el.textContent,
      svg: Boolean(el.querySelector("svg")),
    }
  })

export default {
  slug: "avatar",
  tests: {
    "첫 글자 · 40 × 40 · radius 8(동그라미 아님) · --accent-soft 바탕 · 글 --x 500":
      async (t) => {
        for (const [d, x] of [
          ["compact", "12px"],
          ["roomy", "14px"],
        ]) {
          await t.open({ density: d })
          const f = await face(t, "@lg")
          t.eq([f.w, f.h, f.r, f.text], [40, 40, "8px", "김"], `${d} 형태`)
          t.eq(f.bg, await t.token("@lg", "accent-soft"), "바탕")
          t.eq(f.color, await t.token("@lg", "accent-soft-foreground"), "글")
          t.eq([f.size, f.weight], [x, "500"], "글자")
        }
      },
    "크기 — sm 24 · md 32 · text = --b-lh + --x-lh(36 · 44 · 44)": async (
      t
    ) => {
      for (const [d, txt] of [
        ["compact", 36],
        ["regular", 44],
        ["roomy", 44],
      ]) {
        await t.open({ density: d })
        t.eq((await face(t, "@sm")).w, 24, "sm")
        t.eq((await face(t, "@md")).w, 32, "md")
        const f = await face(t, "@text")
        t.eq([f.w, f.h], [txt, txt], `${d} text`)
      }
    },
    "사진 — 받으면 사진, 404면 첫 글자 · 위치와 크기 변화 0": async (t) => {
      await t.open()
      await t.page.waitForFunction(
        () => document.querySelector('[data-testid="photo"] img')?.complete
      )
      t.eq((await face(t, "@photo")).w, 40, "사진 크기")
      t.eq(
        await t.page.locator('[data-testid="missing"] img').count(),
        0,
        "못 받은 사진은 그리지 않음"
      )
      const m = await face(t, "@missing")
      t.eq([m.w, m.h, m.text], [40, 40, "박"], "첫 글자")
    },
    "첫 글자는 DOM 글이 아님(CSS 생성 글) — 사람 버튼 · 링크의 보이는 글에 섞이지 않음(axe label-content-name-mismatch · WCAG 2.5.3)":
      async (t) => {
        await t.open()
        for (const id of ["@one", "@missing"]) {
          const f = await face(t, id)
          t.ok(f.text.length > 0, `${id} 그려진 첫 글자`)
          t.eq(f.dom, "", `${id} DOM 글 0`)
        }
      },
    "이름 — 한 글자 · 빈 이름은 사람 그림 · 이모지는 그림 글자 하나 · 앞 빈칸을 뗌":
      async (t) => {
        await t.open()
        t.eq((await face(t, "@one")).text, "김", "한 글자")
        const b = await face(t, "@blank")
        t.eq([b.text, b.svg], ["", true], "빈 이름")
        t.eq((await face(t, "@emoji")).text, "👩🏻‍💻", "이모지")
        t.eq((await face(t, "@space")).text, "이", "앞 빈칸")
        t.eq((await face(t, "@latin")).text, "j", "영문")
      },
    "읽기 — 그림은 aria-hidden(이름은 옆 글로 한 번) · 혼자 서면 role=img + 이름":
      async (t) => {
        await t.open()
        t.eq(await t.$("@lg").getAttribute("aria-hidden"), "true", "장식")
        const snap = await t.$("@person").ariaSnapshot()
        t.eq((snap.match(/김민지/g) ?? []).length, 1, `한 번 ${snap}`)
        t.eq(await t.$("@alone").getAttribute("role"), "img", "혼자")
        t.eq(await t.$("@alone").getAttribute("aria-label"), "김민지", "이름")
      },
    "Tab에 서지 않음 · 360에서 긴 이름은 줄바꿈 · 아바타는 정사각": async (
      t
    ) => {
      await t.open()
      t.eq(
        await t.page.locator('[data-slot="avatar"][tabindex]').count(),
        0,
        "포커스 없음"
      )
      await t.page.setViewportSize({ width: 360, height: 800 })
      await t.open()
      t.eq(await t.overflow(), 0, "넘침")
      const f = await face(
        t,
        '[data-testid="person-long"] [data-slot="avatar"]'
      )
      t.eq(f.w, f.h, "정사각")
      t.ok(
        (await t.rect('[data-testid="person-long"] .kui-person-name')).h > 30,
        "줄바꿈"
      )
    },
    "서버 첫 렌더는 첫 글자(하이드레이션 경고 0)": async (t) => {
      const res = await t.page.request.get(`${t.base}/parts/avatar`)
      t.ok((await res.text()).includes('data-initial="김"'), "서버 첫 글자")
      await t.open()
    },
    "강제 색상 — 테두리로 칸이 보임": Object.assign(
      async (t) => {
        if (t.engine !== "chromium") return
        await t.open()
        t.eq(await t.css("@lg", "border-top-width"), "1px", "테두리")
      },
      { context: { forcedColors: "active" } }
    ),
    "axe — 네 테마": async (t) => {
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
