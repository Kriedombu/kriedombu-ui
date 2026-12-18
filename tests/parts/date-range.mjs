// 18 DateRange — 명세 18의 테스트 케이스와 유즈케이스 UC-18 · 05 20-19 · 20
import { DENSITIES, THEMES } from "../input-tools.mjs"

const fields = (t, id) =>
  t.page.locator(`[data-testid="${id}"] [data-slot="date-field"]`)
const segs = (t, id, i) => fields(t, id).nth(i).locator(".kui-date-segment")
const shown = (t, id) =>
  fields(t, id).evaluateAll((x) =>
    x.map((f) =>
      [...f.querySelectorAll(".kui-date-segment, .kui-date-literal")]
        .map((y) => y.textContent)
        .join("")
    )
  )
const type = async (t, id, i, digits) => {
  await segs(t, id, i).first().focus()
  await t.type(digits, { delay: 10 })
  await t.wait(60)
}

export default {
  slug: "date-range",
  tests: {
    "UC-18-01 · 02 시작일 · 종료일을 침 — 값 · 폼 이름 둘 · 기간 글은 하이픈":
      async (t) => {
        await t.open()
        t.eq(
          await t.page
            .locator('[data-testid="range"] .kui-field-label')
            .allTextContents(),
          ["시작일", "종료일"],
          "라벨"
        )
        await type(t, "range", 0, "20261125")
        t.eq(
          await t.$("@out").textContent(),
          '{"from":"2026-11-25","to":""}',
          "한쪽"
        )
        t.eq(await t.$("@text").textContent(), "2026.11.25 -", "한쪽만의 글")
        await type(t, "range", 1, "20261130")
        t.eq(
          await t.$("@out").textContent(),
          '{"from":"2026-11-25","to":"2026-11-30"}',
          "값"
        )
        t.eq(
          await shown(t, "range"),
          ["2026.11.25", "2026.11.30"],
          "보이는 형식"
        )
        t.eq(
          await t.$("@text").textContent(),
          "2026.11.25 - 2026.11.30",
          "기간 글"
        )
        await t.$("@apply").click()
        await t.wait(120)
        t.eq(
          await t.$("@applied").textContent(),
          "2026-11-25,2026-11-30",
          "폼 값"
        )
      },
    "UC-18-03 앞뒤가 바뀜 — 그룹 오류 한 위치 · 두 필드 aria-invalid와 같은 설명 · 첫 필드 포커스 · alert 없음":
      async (t) => {
        await t.open({ theme: "web" })
        await type(t, "range", 0, "20261130")
        await type(t, "range", 1, "20261125")
        await t.$("@apply").click()
        await t.wait(400)
        const m = "시작일이 종료일보다 늦습니다."
        t.eq(
          await t.page
            .locator('[data-testid="range"] .kui-field-note')
            .allTextContents(),
          [m],
          "한 위치"
        )
        for (const i of [0, 1]) {
          t.eq(
            await segs(t, "range", i).first().getAttribute("aria-invalid"),
            "true",
            `${i} invalid`
          )
          const d = await segs(t, "range", i)
            .first()
            .evaluate((x) =>
              (x.getAttribute("aria-describedby") ?? "")
                .split(" ")
                .map((id) => document.getElementById(id)?.textContent ?? "")
                .join("/")
            )
          t.eq(d.split(m).length - 1, 1, `${i} 설명에 한 번 — ${d}`)
          t.eq(
            await fields(t, "range")
              .nth(i)
              .locator(".kui-box")
              .evaluate((x) => getComputedStyle(x).borderTopColor),
            await t.token("@range", "danger"),
            `${i} 테두리`
          )
        }
        t.ok(
          await segs(t, "range", 0)
            .first()
            .evaluate((x) => x === document.activeElement),
          "시작일 첫 세그먼트"
        )
        t.eq(
          await t.page.locator('[data-testid="range"] [role="alert"]').count(),
          0,
          "alert 없음"
        )
        t.eq(
          await t.page
            .locator('[data-testid="range"] [data-field-live]')
            .allTextContents(),
          ["", ""],
          "live로 다시 읽지 않음"
        )
      },
    "UC-18-04 같은 날 — 오류 없음": async (t) => {
      await t.open()
      t.eq(
        await segs(t, "s-same", 0).first().getAttribute("aria-invalid"),
        null,
        "오류 없음"
      )
    },
    "UC-18-05 Tab은 시작 → 종료 · 방향키 · 세그먼트의 Enter는 제출 0, 앱이 그룹에서 잡음":
      async (t) => {
        await t.open()
        await segs(t, "range", 0).first().focus()
        for (let i = 0; i < 3; i++) await t.page.keyboard.press("Tab")
        t.ok(
          await segs(t, "range", 1)
            .first()
            .evaluate((x) => x === document.activeElement),
          "종료일"
        )
        await t.page.keyboard.press("ArrowRight")
        t.ok(
          await segs(t, "range", 1)
            .nth(1)
            .evaluate((x) => x === document.activeElement),
          "세그먼트 하나"
        )
        await t.page.keyboard.press("Enter")
        await t.wait(80)
        t.eq(await t.$("@applied").textContent(), "", "제출 0")
        t.eq(await t.$("@keys").textContent(), "1", "그룹 onKeyDown 1회")
      },
    "UC-18-06 그룹 이름 → 필드 이름 → 세그먼트 · 중복 id 0 · 보이는 그룹 이름":
      async (t) => {
        await t.open()
        const g = t.page.getByRole("group", { name: "주문 기간", exact: true })
        t.eq(await g.count(), 1, "그룹")
        t.eq(
          await g.getByRole("group", { name: "시작일", exact: true }).count(),
          1,
          "시작일"
        )
        t.eq(
          await g.getByRole("group", { name: "종료일", exact: true }).count(),
          1,
          "종료일"
        )
        t.eq(
          await t.page.evaluate(() => {
            const n = new Map()
            for (const el of document.querySelectorAll("main [id]"))
              n.set(el.id, (n.get(el.id) ?? 0) + 1)
            return [...n].filter(([, c]) => c > 1).map(([id]) => id)
          }),
          [],
          "중복 id"
        )
        t.eq(
          await t.page
            .getByRole("group", { name: "대관 기간", exact: true })
            .count(),
          1,
          "보이는 그룹 이름"
        )
      },
    "UC-18-07 달력 둘 — 함께 열리지 않음 · 기간 밖은 두 필드 모두 못 누름 · 제한은 도움말 한 위치":
      async (t) => {
        await t.open()
        t.eq(
          await t.page
            .locator('[data-testid="cal"] .kui-field-note')
            .allTextContents(),
          ["2026.11.04 - 2026.11.20 사이에서 선택합니다."],
          "도움말"
        )
        const trig = t.page.locator('[data-testid="cal"] .kui-date-trigger')
        const panel = t.page.locator(".kui-date-popover")
        for (const i of [0, 1]) {
          await trig.nth(i).click()
          await panel.waitFor()
          await t.still(".kui-date-popover")
          t.eq(await panel.count(), 1, `${i} 하나`)
          for (const [d, off] of [
            ["3", "true"],
            ["4", null],
            ["20", null],
            ["21", "true"],
          ])
            t.eq(
              await panel
                .locator(
                  `.kui-calendar-cell:not([data-outside-month]):text-is("${d}")`
                )
                .getAttribute("aria-disabled"),
              off,
              `${i} ${d}일`
            )
          // 열린 채 다른 필드의 버튼을 눌러도 패널은 하나
          const b = await trig.nth(1 - i).boundingBox()
          await t.page.mouse.click(b.x + 12, b.y + 12)
          await t.wait(400)
          t.ok((await panel.count()) <= 1, `${i} 많아야 하나`)
          if (await panel.count()) await t.page.keyboard.press("Escape")
          await t.wait(400)
        }
      },
    "UC-18-08 상태 — 두 필드에 함께(네 테마 × 세 밀도)": async (t) => {
      for (const th of THEMES)
        for (const density of DENSITIES) {
          await t.open({ ...th, density })
          for (const [n, bg, line] of [
            ["plain", "surface", "field-border"],
            ["warning", "warning-soft", "warning-soft-foreground"],
            ["readonly", "surface-secondary", "border"],
            ["disabled", "surface", "field-border"],
            ["pending", "surface", "field-border"],
            ["required", "surface", "danger"],
          ])
            t.eq(
              await fields(t, `s-${n}`)
                .locator(".kui-box")
                .evaluateAll((x) =>
                  x.map((y) => [
                    getComputedStyle(y).backgroundColor,
                    getComputedStyle(y).borderTopColor,
                  ])
                ),
              Array(2).fill([
                await t.token(`@s-${n}`, bg),
                await t.token(`@s-${n}`, line),
              ]),
              `${th.theme}-${th.mode} ${density} ${n}`
            )
        }
      for (const n of ["readonly", "pending"]) {
        await segs(t, `s-${n}`, 0).first().focus()
        await t.page.keyboard.press("ArrowUp")
        t.eq((await shown(t, `s-${n}`))[0], "2026.11.01", `${n} 값`)
      }
      t.eq(
        await segs(t, "s-required", 1).first().getAttribute("aria-required"),
        "true",
        "필수는 두 필드"
      )
    },
    "UC-18-09 부모 360부터 나란히 · 아래는 두 줄 · 사이 8 · 최소 140 · 잘림과 넘침 0":
      async (t) => {
        await t.open()
        for (const [w, same] of [
          [328, false],
          [359, false],
          [360, true],
        ]) {
          const [a, b] = await fields(t, `w-${w}`).evaluateAll((x) =>
            x.map((y) => {
              const r = y.getBoundingClientRect()
              return {
                x: r.x,
                y: r.y,
                w: r.width,
                right: r.right,
                bottom: r.bottom,
              }
            })
          )
          t.eq(a.y === b.y, same, `${w} 나란히`)
          t.eq(same ? b.x - a.right : b.y - a.bottom, 8, `${w} 사이`)
          t.ok(a.w >= 140, `${w} 최소 너비`)
        }
        for (const w of [1280, 360, 320])
          for (const density of DENSITIES) {
            await t.page.setViewportSize({ width: w, height: 800 })
            await t.open({ density })
            t.eq(await t.overflow(), 0, `${w} ${density} 넘침`)
            t.ok(
              await t.page
                .locator(".kui-date-input")
                .evaluateAll((x) =>
                  x.every((y) => y.scrollWidth <= y.clientWidth + 1)
                ),
              `${w} ${density} 세그먼트 잘림`
            )
          }
      },
    "UC-18-10 밀도와 다크를 바꿔도 값 그대로 · 달력이 스코프의 밀도를 따름":
      async (t) => {
        await t.open({ density: "roomy", mode: "dark" })
        t.eq(await shown(t, "cal"), ["2026.11.10", "2026.11.12"], "값")
        await t.page
          .locator('[data-testid="cal"] .kui-date-trigger')
          .first()
          .click()
        const p = t.page.locator(".kui-date-popover")
        await p.waitFor()
        t.eq(
          await p.evaluate((x) => [x.dataset.density, x.dataset.theme]),
          ["roomy", "dark"],
          "물려받음"
        )
      },
    "width — fit은 필드 둘 × 140 + 「~」 · half · quarter는 텍스트 필드와 같은 식 · 좁은 부모의 fit은 한 열":
      async (t) => {
        await t.open()
        const k = await t.page
          .locator('[data-testid="wp-half"]')
          .evaluate((el) => {
            const probe = document.createElement("div")
            probe.style.width = "var(--kui-k)"
            el.append(probe)
            const w = probe.getBoundingClientRect().width
            probe.remove()
            return w
          })
        for (const [id, w] of [
          ["wp-fit", 308],
          ["wp-half", (720 - k) / 2],
          ["wp-quarter", (720 - 3 * k) / 4],
        ])
          t.near((await t.rect(`@${id}`)).w, w, 0.5, `${id} 너비`)
        const [a, b] = await fields(t, "wp-fit").evaluateAll((x) =>
          x.map((y) => y.getBoundingClientRect().toJSON())
        )
        t.eq(a.y, b.y, "fit 한 줄")
        t.near(a.width, 140, 0.5, "fit 필드 140")
        t.eq((await t.rect("@wp-fit-narrow")).w, 240, "좁은 부모 안")
        const [c, d] = await fields(t, "wp-fit-narrow").evaluateAll((x) =>
          x.map((y) => y.getBoundingClientRect().toJSON())
        )
        t.ok(d.y > c.y, "좁은 부모의 fit은 두 줄")
      },
  },
}
