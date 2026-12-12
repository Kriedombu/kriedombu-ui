// 74 Mark · DueText — 명세 50의 테스트 케이스 · UC-74
import { axe } from "../axe.mjs"

const TONE = {
  later: ["muted", "400"],
  today: ["warning-soft-foreground", "600"],
  over: ["danger", "600"],
}

export default [
  {
    slug: "mark",
    tests: {
      "Mark — 체크 16 + 있음(본문색) · × 16 + 없음(보조 텍스트) · 덮은 글":
        async (t) => {
          await t.open({ theme: "web" })
          for (const [id, kind, text, color] of [
            ["on", "success", "있음", "foreground"],
            ["off", "danger", "없음", "muted"],
            ["own-on", "success", "서류 확인됨", "foreground"],
          ]) {
            t.eq(
              await t
                .$(`[data-testid="${id}"] svg`)
                .evaluate((el) => [
                  el.dataset.kind,
                  el.getBoundingClientRect().width,
                  el.getAttribute("aria-hidden"),
                ]),
              [kind, 16, "true"],
              `${id} 아이콘`
            )
            t.eq(await t.$(`@${id}`).textContent(), text, `${id} 글`)
            t.eq(
              await t.css(`@${id}`, "color"),
              await t.token(`@${id}`, color),
              `${id} 색`
            )
            t.eq(await t.css(`@${id}`, "column-gap"), "4px", "사이 4")
          }
        },
      "밀도 — Mark --b · DueText --x": async (t) => {
        for (const [density, b, x] of [
          ["compact", "14px", "12px"],
          ["regular", "16px", "14px"],
          ["roomy", "16px", "14px"],
        ]) {
          await t.open({ density })
          t.eq(await t.css("@on", "font-size"), b, `${density} Mark`)
          t.eq(await t.css("@later", "font-size"), x, `${density} DueText`)
        }
      },
      "DueText — 기한 앞 · 오늘 · 지남의 색과 굵기(오늘 · 지남만 600)": async (
        t
      ) => {
        for (const theme of ["web", "admin"])
          for (const mode of ["light", "dark"]) {
            await t.open({ theme, mode })
            for (const [k, [color, weight]] of Object.entries(TONE)) {
              t.eq(
                await t.css(`@${k}`, "color"),
                await t.token(`@${k}`, color),
                `${theme} ${mode} ${k} 색`
              )
              t.eq(
                await t.css(`@${k}`, "font-weight"),
                weight,
                `${theme} ${mode} ${k} 굵기`
              )
            }
            t.ok(
              (await t.css("@later", "color")) !==
                (await t.css("@over", "color")),
              "지남은 색이 다름"
            )
          }
      },
      "DueText — 글은 그대로 · 숫자 너비 고정 · 아이콘 14는 줄 때만": async (
        t
      ) => {
        await t.open()
        for (const n of [0, 1, 99, 100])
          t.eq(await t.$(`@n-${n}`).textContent(), `${n}일 남음`, `${n}`)
        t.eq(
          await t.css("@later", "font-variant-numeric"),
          "tabular-nums",
          "숫자 너비"
        )
        t.near(
          (await t.rect("@n-0")).w,
          (await t.rect("@n-1")).w,
          0.1,
          "0과 1의 너비"
        )
        t.eq(
          await t
            .$('[data-testid="icon"] svg')
            .evaluate((el) => [
              el.getBoundingClientRect().width,
              el.getAttribute("aria-hidden"),
            ]),
          [14, "true"],
          "아이콘"
        )
        t.eq(
          await t.page.locator('[data-testid="later"] svg').count(),
          0,
          "기본 없음"
        )
      },
      "하루가 지나도 앱이 준 값대로만 — 모든 줄이 같은 때": async (t) => {
        await t.open()
        const rows = () =>
          t.page
            .locator('[data-testid^="row-"]')
            .evaluateAll((a) => a.map((x) => [x.dataset.tone, x.textContent]))
        t.eq(
          await rows(),
          [
            ["later", "2일 남음"],
            ["later", "1일 남음"],
            ["today", "오늘 마감"],
            ["over", "기한 지남"],
          ],
          "처음"
        )
        await t.wait(1500)
        t.eq((await rows())[0][1], "2일 남음", "시계를 보지 않음")
        await t.$("@next-day").click()
        t.eq(
          await rows(),
          [
            ["later", "1일 남음"],
            ["today", "오늘 마감"],
            ["over", "기한 지남"],
            ["over", "기한 지남"],
          ],
          "하루 뒤"
        )
      },
      "표 칸 — 왼쪽 시작이 같음 · 빈칸 없음 · DueText는 한 줄": async (t) => {
        await t.open()
        for (const slot of ["mark", "due-text"]) {
          const all = await t.page
            .locator(`[data-testid="table"] [data-slot="${slot}"]`)
            .evaluateAll((a) =>
              a.map((x) => [
                x.getBoundingClientRect().x,
                x.textContent.length > 0,
              ])
            )
          const xs = all.map((x) => x[0])
          t.ok(Math.max(...xs) - Math.min(...xs) < 0.6, `${slot} ${xs}`)
          t.ok(
            all.every((x) => x[1]),
            `${slot} 빈칸 없음`
          )
        }
        t.eq(
          (await t.rect("@cell-long")).h,
          (await t.rect("@later")).h,
          "한 줄"
        )
      },
      "읽기 — 글만 · 포커스 없음": async (t) => {
        await t.open()
        for (const k of ["on", "off", "later", "today", "over", "icon"])
          t.eq(
            await t
              .$(`@${k}`)
              .evaluate((el) => [
                el.getAttribute("role"),
                el.tabIndex,
                el.querySelectorAll("[tabindex], a, button").length,
              ]),
            [null, -1, 0],
            k
          )
      },
      "표 밖 긴 글 — 320 · 360에서 줄바꿈 · 넘침 0": async (t) => {
        for (const w of [320, 360]) {
          await t.page.setViewportSize({ width: w, height: 800 })
          await t.open()
          t.eq(await t.overflow(), 0, `${w} 넘침`)
          t.ok(
            (await t.rect("@long-due")).h > (await t.rect("@later")).h,
            `${w} 줄바꿈`
          )
        }
      },
      "axe — 네 테마 대비": async (t) => {
        if (t.engine !== "chromium") return
        for (const theme of ["web", "admin"])
          for (const mode of ["light", "dark"]) {
            await t.page.emulateMedia({ colorScheme: mode })
            await t.open({ theme, mode })
            t.eq(await axe(t.page), "", `${theme} ${mode}`)
          }
      },
      "강제 색상 — 글과 아이콘이 보임": Object.assign(
        async (t) => {
          if (t.engine !== "chromium") return
          await t.open()
          const bg = await t.css("body", "background-color")
          for (const k of ["on", "off", "later", "over"])
            t.ok((await t.css(`@${k}`, "color")) !== bg, k)
        },
        { context: { forcedColors: "active" } }
      ),
    },
  },
]
