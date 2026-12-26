// 87 BulletList · NumberList — 명세 60의 테스트 케이스 · UC-87
import { axe } from "../axe.mjs"

/** 체크(::before)의 세로 가운데와 첫 줄의 세로 가운데 */
const check = (t, id) =>
  t.$(id).evaluate((ul) => {
    const li = ul.querySelector("li")
    const s = getComputedStyle(li, "::before")
    const box = li.getBoundingClientRect()
    const lh = parseFloat(getComputedStyle(li).lineHeight)
    // 45도로 돌린 7 × 11 상자(테두리 포함)의 가운데
    const top = parseFloat(s.top)
    return {
      center: top + 11 / 2,
      line: lh / 2,
      left: parseFloat(s.left),
      w: s.width,
      h: s.height,
      color: s.borderRightColor,
      bw: s.borderRightWidth,
      rot: s.rotate,
      pad: getComputedStyle(li).paddingLeft,
      textTop: li.firstElementChild?.getBoundingClientRect().top ?? box.top,
      liTop: box.top,
    }
  })

export default {
  slug: "lists",
  tests: {
    "점 목록 — 왼쪽 24 자리에 체크(5×9 · 두께 2 · 45도 · --accent) · 원 없음":
      async (t) => {
        await t.open()
        const c = await check(t, "@bullet")
        t.eq(
          [c.w, c.h, c.bw, c.rot, c.pad],
          ["5px", "9px", "2px", "45deg", "24px"],
          "꼴"
        )
        t.eq(c.color, await t.token("@bullet", "accent"), "강조색")
        t.eq(await t.css("@bullet", "list-style-type"), "none", "원 없음")
      },
    "두 줄짜리 항목 — 체크가 첫 줄 가운데(밀도 셋)": async (t) => {
      for (const d of ["compact", "regular", "roomy"]) {
        await t.open({ density: d })
        const c = await check(t, "@two")
        t.ok((await t.rect("@two-text")).h > 30, `${d} 두 줄`)
        t.near(c.center, c.line, 1.5, `${d} 가운데 ${c.center} ${c.line}`)
      }
    },
    "점 목록 mark=disc — 왼쪽 24 자리에 6 원(글 색) · 첫 줄 가운데(밀도 셋) · 읽지 않음(쓰는 앱 요청 K-33)":
      async (t) => {
        for (const d of ["compact", "regular", "roomy"]) {
          await t.open({ density: d })
          for (const id of ["disc", "disc-two"]) {
            const m = await t.$(`@${id}`).evaluate((ul) => {
              const li = ul.querySelector("li")
              const s = getComputedStyle(li, "::before")
              return {
                w: s.width,
                h: s.height,
                r: s.borderTopLeftRadius,
                bg: s.backgroundColor,
                left: s.left,
                center: parseFloat(s.top) + parseFloat(s.height) / 2,
                line: parseFloat(getComputedStyle(li).lineHeight) / 2,
                pad: getComputedStyle(li).paddingLeft,
              }
            })
            t.eq(
              [m.w, m.h, m.r, m.pad],
              ["6px", "6px", "50%", "24px"],
              `${d} ${id} 꼴`
            )
            t.eq(
              m.bg,
              await t.token(`@${id}`, "foreground"),
              `${d} ${id} 글 색`
            )
            t.near(m.center, m.line, 0.5, `${d} ${id} 첫 줄 가운데`)
          }
          t.ok((await t.rect("@disc-two-text")).h > 30, `${d} 두 줄`)
        }
        const snap = await t.$("@disc").ariaSnapshot()
        t.eq((snap.match(/listitem/g) ?? []).length, 3, "세 항목")
        t.ok(!/[•·●]/.test(snap), `점은 읽지 않음 ${snap}`)
      },
    "읽기 — ul 목록 · 체크는 읽지 않음 · 번호 목록은 ol 1 2 3": async (t) => {
      await t.open()
      const snap = await t.$("@bullet").ariaSnapshot()
      t.ok(/^- list/.test(snap.trim()), `목록 ${snap}`)
      t.eq((snap.match(/listitem/g) ?? []).length, 3, "세 항목")
      t.eq(await t.$("@number3").evaluate((e) => e.tagName), "OL", "ol")
      t.eq(
        await t.css("@number3", "list-style-type"),
        "decimal",
        "아라비아 숫자"
      )
    },
    "앞 표시 없음 — 목록 뜻은 그대로": async (t) => {
      await t.open()
      t.eq(
        await t.page
          .locator('[data-testid="none"] li')
          .first()
          .evaluate((e) => getComputedStyle(e, "::before").content),
        "none",
        "표시 없음"
      )
      t.eq(await t.$("@none").evaluate((e) => e.tagName), "UL", "목록")
    },
    "번호 목록 열둘 — 왼쪽 20(+ 두 자리 너비) · 항목 사이 8 · 10 이상이 왼쪽에서 잘리지 않음":
      async (t) => {
        await t.open()
        t.eq(await t.css("@number3", "padding-left"), "20px", "왼쪽 20")
        t.eq(await t.css("@number3", "row-gap"), "8px", "항목 사이")
        // 표시 상자는 ::marker라 측정하지 못한다 — 두 자리 칸이 한 자리 칸보다 넓다(최소 「12.」 너비)
        const pad = parseFloat(await t.css("@number", "padding-left"))
        const need = await t.$("@number").evaluate((ol) => {
          const s = document.createElement("span")
          s.textContent = "12. "
          s.style.font = getComputedStyle(ol).font
          s.style.fontVariantNumeric = "tabular-nums"
          s.style.position = "absolute"
          s.style.whiteSpace = "pre"
          ol.append(s)
          const w = s.getBoundingClientRect().width
          s.remove()
          return w
        })
        t.ok(pad >= need, `자리 ${pad} ≥ ${need}`)
        const ol = await t.rect("@number")
        t.ok(ol.x >= 0, "왼쪽 안")
      },
    "360 · 한글 60자 · 영문 60자 — 둘째 줄이 글 시작에 맞고 넘침 0": async (
      t
    ) => {
      await t.page.setViewportSize({ width: 360, height: 800 })
      await t.open()
      t.eq(await t.overflow(), 0, "넘침")
      const li = t.page.locator('[data-testid="long"] li').first()
      const lines = await li.evaluate((el) => {
        const r = document.createRange()
        r.selectNodeContents(el)
        return [...r.getClientRects()].map((x) => Math.round(x.left))
      })
      t.ok(lines.length > 1 && new Set(lines).size === 1, `줄 시작 ${lines}`)
    },
    "강제 색상 — 체크가 사라져도 글 그대로(장식)": Object.assign(
      async (t) => {
        if (t.engine !== "chromium") return
        await t.open()
        t.ok((await t.$("@bullet").textContent()).includes("당일 출고"), "글")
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
