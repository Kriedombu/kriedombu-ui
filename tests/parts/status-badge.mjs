// 69 StatusBadge · Tag · 공통 마 — 명세 50의 테스트 · UC-69 · UC-마
import { srText } from "../lib.mjs"

const ROLE = {
  info: ["info-soft", "info-foreground"],
  success: ["success-soft", "success-soft-foreground"],
  warning: ["warning-soft", "warning-soft-foreground"],
  danger: ["danger-soft", "danger-soft-foreground"],
  neutral: ["default-soft", "default-soft-foreground"],
}
const contrast = (a, b) => {
  const lum = (c) => {
    const [r, g, bl] = c
      .match(/[\d.]+/g)
      .slice(0, 3)
      .map((x) => Number(x) / 255)
      .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl
  }
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p)
  return (x + 0.05) / (y + 0.05)
}

export default [
  {
    slug: "status-badge",
    tests: {
      "다섯 tone × 네 테마 — 바탕 · 글이 역할 색 · 대비 4.5 · 굵기 500": async (
        t
      ) => {
        for (const theme of ["web", "admin"])
          for (const mode of ["light", "dark"]) {
            await t.open({ theme, mode })
            for (const [k, [bg, fg]] of Object.entries(ROLE)) {
              const at = `${theme} ${mode} ${k}`
              const b = await t.css(`@${k}`, "background-color")
              const c = await t.css(`@${k}`, "color")
              t.eq(b, await t.token(`@${k}`, bg), `${at} 바탕`)
              t.eq(c, await t.token(`@${k}`, fg), `${at} 글`)
              t.ok(contrast(b, c) >= 4.5, `${at} 대비 ${contrast(b, c)}`)
              t.eq(await t.css(`@${k}`, "font-weight"), "500", `${at} 500`)
            }
          }
      },
      "tone 없음 — 무채 · 아이콘 없음 · 웹 라이트 흰 패널에서 #e8e8e8": async (
        t
      ) => {
        await t.open({ theme: "web" })
        t.eq(await t.$("@default").getAttribute("data-tone"), "neutral", "무채")
        t.eq(
          await t.css("@default", "background-color"),
          "rgb(232, 232, 232)",
          "바탕"
        )
        t.eq(
          await t.page.locator('[data-testid="default"] svg').count(),
          0,
          "아이콘"
        )
      },
      "밀도 — 글 · 여백 · radius · 사이 4": async (t) => {
        for (const [density, fs, lh, py, px, r] of [
          ["compact", "12px", "16px", "2px", "6px", "3px"],
          ["regular", "12px", "16px", "4px", "8px", "4px"],
          ["roomy", "14px", "20px", "4px", "10px", "4px"],
        ]) {
          await t.open({ density, radius: "base" })
          const s = "@success"
          t.eq(
            [
              await t.css(s, "font-size"),
              await t.css(s, "line-height"),
              await t.css(s, "padding-top"),
              await t.css(s, "padding-left"),
              await t.css(s, "border-radius"),
              await t.css(s, "column-gap"),
            ],
            [fs, lh, py, px, r, "4px"],
            density
          )
        }
      },
      "크기 md · lg · xl — 글 12 · --b · 28/36 굵게 · 여백 · 아이콘 12 · 16 · 1em(느낌표 · i는 7/12) · 이름 = 보이는 글":
        async (t) => {
          const look = (s) =>
            t.$(s).evaluate((el) => {
              const cs = getComputedStyle(el)
              const R = (e) => e.getBoundingClientRect()
              const svg = el.querySelector("svg")
              return {
                font: [cs.fontSize, cs.lineHeight, cs.fontWeight],
                pad: [cs.paddingTop, cs.paddingLeft],
                icon: [R(svg).width, R(svg).height],
              }
            })
          for (const [density, b, blh] of [
            ["compact", "14px", "20px"],
            ["regular", "16px", "24px"],
          ]) {
            await t.open({ density })
            const md = await look("@size-md")
            t.eq(md.font.slice(0, 2), ["12px", "16px"], `${density} md 글`)
            t.eq(md.icon, [12, 12], `${density} md 아이콘`)
            const lg = await look("@size-lg")
            t.eq(
              [...lg.font, ...lg.pad],
              [b, blh, "500", "4px", "12px"],
              `${density} lg 글 · 여백`
            )
            t.eq(lg.icon, [16, 16], `${density} lg 아이콘`)
            const xl = await look("@size-xl")
            t.eq(
              [...xl.font, ...xl.pad],
              ["28px", "36px", "600", "8px", "16px"],
              `${density} xl 글 · 여백`
            )
            t.eq(xl.icon, [28, 28], `${density} xl 아이콘 1em`)
            const xi = await look("@size-xl-i")
            t.near(xi.icon[0], (28 * 7) / 12, 0.05, `${density} xl i 상자 7/12`)
            t.eq(xi.icon[1], 28, `${density} xl i 높이`)
          }
          t.eq(
            await t.$("@size-xl").evaluate(srText),
            "운행 중",
            "이름 = 보이는 글(종류 글 없음)"
          )
          t.eq(
            await t.$("@size-xl").evaluate((el) => el.getAttribute("role")),
            null,
            "역할 없음"
          )
          t.eq(await t.overflow(), 0, "넘침")
        },
      "아이콘 12(느낌표 · i는 상자 7 — W2 판정 3) — 기본 · 앱의 것 · null이면 없음 · 늘 장식":
        async (t) => {
          await t.open()
          for (const k of ["success", "warning", "danger", "info"]) {
            const [kind, w, h, hidden] = await t
              .$(`[data-testid="${k}"] svg`)
              .evaluate((el) => {
                const b = el.getBoundingClientRect()
                return [
                  el.dataset.kind,
                  b.width,
                  b.height,
                  el.getAttribute("aria-hidden"),
                ]
              })
            t.eq([kind, h, hidden], [k, 12, "true"], k)
            t.near(
              w,
              k === "warning" || k === "info" ? 7 : 12,
              0.01,
              `${k} 상자 너비`
            )
          }
          // 느낌표 · i — 그림 둘레 양옆 약 2.5(상자 4와 12의 중간), 그림 크기는 12/14 배율 그대로
          for (const k of ["warning", "info"]) {
            const [l, r, gh] = await t
              .$(`[data-testid="${k}"] svg`)
              .evaluate((el) => {
                const s = el.getBoundingClientRect()
                // 그림 상자(getBBox — 선 굵기는 들지 않는다) + 선 반폭 1(둥근 끝) → 화면 좌표
                const m = el.getScreenCTM()
                const ink = [...el.querySelectorAll("path, circle")].map(
                  (n) => {
                    const b = n.getBBox()
                    const sw = n.tagName === "path" ? 1 : 0
                    return [
                      m.a * (b.x - sw) + m.e,
                      m.a * (b.x + b.width + sw) + m.e,
                      m.d * (b.y - sw) + m.f,
                      m.d * (b.y + b.height + sw) + m.f,
                    ]
                  }
                )
                const L = Math.min(...ink.map((x) => x[0]))
                const R = Math.max(...ink.map((x) => x[1]))
                const T = Math.min(...ink.map((x) => x[2]))
                const B = Math.max(...ink.map((x) => x[3]))
                return [L - s.left, s.right - R, B - T]
              })
            t.near(l, 2.5, 0.1, `${k} 왼쪽 여유`)
            t.near(r, 2.5, 0.1, `${k} 오른쪽 여유`)
            t.near(gh, (10.7 * 12) / 14, 0.1, `${k} 그림 높이 그대로`)
          }
          for (const k of ["box", "clock"])
            t.eq(
              await t
                .$(`[data-testid="${k}"] svg`)
                .evaluate((el) => [
                  el.getBoundingClientRect().width,
                  el.getAttribute("aria-hidden"),
                  el.dataset.kind ?? null,
                ]),
              [12, "true", null],
              k
            )
          t.eq(
            await t.page.locator('[data-testid="no-icon"] svg').count(),
            0,
            "null"
          )
          // 아이콘이 글 왼쪽
          const i = await t.rect('[data-testid="success"] svg')
          const l = await t.rect('[data-testid="success"] .kui-badge-label')
          t.ok(i.right <= l.x, "왼쪽")
        },
      "상태 아이콘 세트 — 네 종류 × 12 · 14 · 16 · 20 · 원과 세모 없음 · 장식":
        async (t) => {
          await t.open()
          for (const k of ["success", "warning", "danger", "info"])
            for (const n of [12, 14, 16, 20])
              t.eq(
                await t.$(`@icon-${k}-${n}`).evaluate((el) => {
                  const b = el.getBoundingClientRect()
                  return [
                    b.width,
                    b.height,
                    el.getAttribute("aria-hidden"),
                    [...el.querySelectorAll("circle")].every(
                      (c) => Number(c.getAttribute("r")) < 2
                    ),
                    el.querySelectorAll("rect, polygon, ellipse").length,
                  ]
                }),
                [n, n, "true", true, 0],
                `${k} ${n}`
              )
        },
      "읽기 — 글만 한 번 · 역할 없음 · 포커스와 올림 없음": async (t) => {
        await t.open()
        t.eq(
          await t
            .$("@success")
            .evaluate((el) => [
              el.getAttribute("role"),
              el.tabIndex,
              el.textContent,
            ]),
          [null, -1, "배송 완료"],
          "배지"
        )
        const a = [
          await t.rect("@success"),
          await t.css("@success", "background-color"),
        ]
        await t.$("@success").hover()
        t.eq(
          [
            await t.rect("@success"),
            await t.css("@success", "background-color"),
          ],
          a,
          "올림"
        )
        t.eq(
          await t
            .$("@tag")
            .evaluate((el) => [el.getAttribute("role"), el.tabIndex]),
          [null, -1],
          "태그"
        )
      },
      "태그 — 옅은 칸 · 본문색 · 최소 높이 20 · 12/16 · 수 그대로": async (
        t
      ) => {
        await t.open({ theme: "web" })
        t.eq(
          await t.css("@tag", "background-color"),
          await t.token("@tag", "surface-secondary"),
          "바탕"
        )
        t.eq(
          await t.css("@tag", "color"),
          await t.token("@tag", "foreground"),
          "글"
        )
        t.eq((await t.rect("@tag")).h, 20, "높이")
        t.eq(
          [
            await t.css("@tag", "font-size"),
            await t.css("@tag", "line-height"),
          ],
          ["12px", "16px"],
          "글자"
        )
        for (const n of [0, 1, 99, 100])
          t.eq(await t.$(`@tag-${n}`).textContent(), `수정 ${n}회`, `${n}`)
        t.eq(await t.page.locator('[data-slot="tag"] svg').count(), 0, "아이콘")
      },
      "표 — 왼쪽 시작이 같음 · 글이 바뀌어도 옆 영역이 안 밀림 · 긴 글은 한 줄":
        async (t) => {
          await t.open()
          const xs = await t.page
            .locator('[data-testid="table"] [data-slot="status-badge"]')
            .evaluateAll((a) => a.map((x) => x.getBoundingClientRect().x))
          t.ok(Math.max(...xs) - Math.min(...xs) < 0.6, `왼쪽 시작 ${xs}`)
          const x = (await t.rect("@co-0")).x
          await t.$("@change").click()
          t.eq((await t.rect("@co-0")).x, x, "옆 영역")
          t.eq(
            (await t.rect("@cell-long")).h,
            (await t.rect("@success")).h,
            "한 줄"
          )
          t.eq(
            await t
              .$("@cell-long")
              .evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
            true,
            "잘리지 않음"
          )
        },
      "표 밖 — 부모보다 길 때만 줄바꿈 · 320 · 360 넘침 0": async (t) => {
        await t.open()
        const one = (await t.rect("@success")).h
        t.eq(
          (await t.rect("@beside")).h,
          one,
          "자리가 모자라도 짧은 것은 한 줄"
        )
        for (const w of [320, 360]) {
          await t.page.setViewportSize({ width: w, height: 800 })
          await t.open()
          t.eq(await t.overflow(), 0, `${w} 넘침`)
          for (const k of ["long-ko", "long-en", "tag-long"])
            t.ok((await t.rect(`@${k}`)).h > one, `${w} ${k} 줄바꿈`)
          t.eq((await t.rect("@beside")).h, one, `${w} 짧은 것은 한 줄`)
        }
      },
      "강제 색상 — 테두리 · 글 · 아이콘으로 구별": Object.assign(
        async (t) => {
          if (t.engine !== "chromium") return
          await t.open()
          t.eq(await t.css("@danger", "border-top-width"), "1px", "테두리")
          t.ok(
            (await t.css('[data-testid="danger"] svg', "color")) !==
              (await t.css("@danger", "background-color")),
            "아이콘"
          )
        },
        { context: { forcedColors: "active" } }
      ),
    },
  },
]
