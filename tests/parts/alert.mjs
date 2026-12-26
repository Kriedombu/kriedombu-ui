// 65 Alert · AlertActions · AlertList · AlertRejects — 명세 50의 테스트 케이스 · UC-65 · UC-라-02 · UC-마
import { axe } from "../axe.mjs"
import { WAIT_MS } from "../lib.mjs"

const TONES = {
  info: "info-foreground",
  success: "success-soft-foreground",
  warning: "warning-soft-foreground",
  danger: "danger-soft-foreground",
}
const names = (t, id) =>
  t.page
    .locator(`[data-testid="${id}"] [data-slot="alert-reject"]`)
    .evaluateAll((a) => a.map((x) => x.dataset.id))
/** id 그룹의 i번째 항목 버튼 */
const btn = (t, id, i) =>
  t.page
    .locator(`[data-testid="${id}"] [data-slot="alert-reject"] button`)
    .nth(i)
const focusName = (t) =>
  t.page.evaluate(
    () =>
      document.activeElement.getAttribute("aria-label") ??
      document.activeElement.dataset.slot ??
      document.activeElement.dataset.testid ??
      document.activeElement.id
  )

export default [
  {
    slug: "alert",
    tests: {
      "네 종류 — 바탕 · 선 · 그림자 없음 · 아이콘과 제목은 종류 색 · 닫기 없음":
        async (t) => {
          for (const theme of ["web", "admin"]) {
            await t.open({ theme })
            for (const [k, role] of Object.entries(TONES)) {
              const s = `@${k}`
              t.eq(
                await t.css(s, "background-color"),
                await t.token(s, "surface"),
                `${k} 바탕`
              )
              t.eq(await t.css(s, "border-top-width"), "1px", `${k} 선`)
              t.eq(
                await t.css(s, "border-top-color"),
                await t.token(s, "border"),
                `${k} 선 색`
              )
              t.eq(await t.css(s, "box-shadow"), "none", `${k} 그림자`)
              const c = await t.token(s, role)
              t.eq(
                await t.css(`[data-testid="${k}"] .kui-alert-title`, "color"),
                c,
                `${k} 제목`
              )
              t.eq(
                await t.css(
                  `[data-testid="${k}"] .kui-alert-title`,
                  "font-weight"
                ),
                "600",
                `${k} 600`
              )
              t.eq(
                await t.css(
                  `[data-testid="${k}"] [data-slot="status-icon"]`,
                  "color"
                ),
                c,
                `${k} 아이콘 색`
              )
              const i = await t.rect(
                `[data-testid="${k}"] [data-slot="status-icon"]`
              )
              t.eq([i.w, i.h], [16, 16], `${k} 아이콘 16`)
              t.eq(
                await t.css(
                  `[data-testid="${k}"] .kui-alert-description`,
                  "color"
                ),
                await t.token(s, "muted"),
                `${k} 설명`
              )
              t.eq(
                await t.page.locator(`[data-testid="${k}"] button`).count(),
                0,
                "닫기 없음"
              )
            }
          }
        },
      "밀도마다 여백 · 글": async (t) => {
        for (const [d, p, b, x] of [
          ["compact", "12px", "14px", "12px"],
          ["regular", "16px", "16px", "14px"],
          ["roomy", "24px", "16px", "14px"],
        ]) {
          await t.open({ density: d })
          t.eq(await t.css("@info", "padding-top"), p, `${d} 여백`)
          t.eq(await t.css(".kui-alert-title", "font-size"), b, `${d} 제목`)
          t.eq(
            await t.css(".kui-alert-description", "font-size"),
            x,
            `${d} 설명`
          )
        }
      },
      "아이콘 세로 자리 — 세 밀도에서 아이콘 가운데 = 제목 첫 줄 가운데 · 한 줄 얼럿은 글 위아래 여백이 같음(쓰는 앱 요청 K-31)":
        async (t) => {
          for (const d of ["compact", "regular", "roomy"]) {
            await t.open({ density: d })
            const m = await t.page.evaluate(() =>
              [
                ...document.querySelectorAll('[data-demo="tones"] .kui-alert'),
              ].map((a) => {
                const r = (el) => el.getBoundingClientRect()
                const title = a.querySelector(".kui-alert-title")
                const icon = r(a.querySelector('[data-slot="status-icon"]'))
                const lh = parseFloat(getComputedStyle(title).lineHeight)
                const box = r(a)
                const tr = r(title)
                const c = a.querySelector(".kui-alert-content")
                return {
                  id: a.dataset.testid,
                  icon: icon.top + icon.height / 2,
                  line: tr.top + lh / 2,
                  above: tr.top - box.top,
                  below: box.bottom - r(c).bottom,
                }
              })
            )
            t.eq(m.length, 5, `${d} 얼럿 다섯`)
            for (const a of m)
              t.near(
                a.icon,
                a.line,
                0.5,
                `${d} ${a.id} 아이콘 가운데 = 제목 첫 줄 가운데`
              )
            const one = m.find((a) => a.id === "one-line")
            t.near(
              one.above,
              one.below,
              0.5,
              `${d} 한 줄 얼럿 글 위 ${one.above} · 아래 ${one.below}`
            )
          }
        },
      "읽기 — 처음부터 있는 것은 역할 없음, 나중의 것은 alert · status 하나":
        async (t) => {
          await t.open()
          t.eq(
            await t.page
              .locator(
                '[data-demo="tones"] :is([role="alert"],[role="status"])'
              )
              .count(),
            0,
            "처음부터 있는 것"
          )
          t.eq(await t.$("@danger").getAttribute("role"), null, "역할 없음")
          await t.$("@late-alert").click()
          t.eq(await t.$("@late").getAttribute("role"), "alert", "오류")
          t.eq(
            await t.page.locator('[data-demo="late"] [role]').count(),
            1,
            "역할은 하나"
          )
          await t.$("@late-status").click()
          t.eq(await t.$("@late").getAttribute("role"), "status", "안내")
          t.eq(
            await t.page
              .locator('[data-slot="alert"] [data-slot="status-icon"]')
              .evaluateAll((a) =>
                a.every((x) => x.getAttribute("aria-hidden") === "true")
              ),
            true,
            "아이콘은 장식"
          )
        },
      "상태 아이콘 — 원 · 세모 없음(체크 · 느낌표 · × · i)": async (t) => {
        await t.open()
        const shape = (k) =>
          t
            .$(`[data-testid="${k}"] [data-slot="status-icon"]`)
            .evaluate((el) => [
              el.dataset.kind,
              // 큰 원이나 닫힌 세모(둘레)가 없다 — 점(반지름 1.2)은 느낌표와 i의 것
              [...el.querySelectorAll("circle")].every(
                (c) => Number(c.getAttribute("r")) < 2
              ),
              el.querySelectorAll("rect, polygon, ellipse").length,
            ])
        for (const k of Object.keys(TONES))
          t.eq(await shape(k), [k, true, 0], k)
      },
      "버튼 그룹 — 위 8 · 사이 8/12 · 새로고침 한 번": async (t) => {
        await t.open()
        t.eq(await t.css("@actions", "margin-top"), "8px", "위 8")
        t.eq(
          [
            await t.css("@actions", "row-gap"),
            await t.css("@actions", "column-gap"),
          ],
          ["8px", "12px"],
          "사이"
        )
        t.eq(await t.$("@reload").innerText(), "새로고침", "글")
        await t.$("@reload").click()
        t.eq(await t.$("@reloads").textContent(), "1", "한 번")
      },
      "목록 — 앞 점 없음 · 항목 사이 4 · 0이면 없음 · 100": async (t) => {
        await t.open()
        t.eq(await t.css("@list", "list-style-type"), "none", "앞 점")
        t.eq(await t.css("@list", "row-gap"), "4px", "사이 4")
        t.eq(
          await t.css("@list", "color"),
          await t.token("@list", "foreground"),
          "글색"
        )
        t.eq(await t.page.locator('[data-testid="list-empty"]').count(), 0, "0")
        t.eq(
          await t.page.locator('[data-testid="list-100"] li').count(),
          100,
          "100"
        )
      },
      "줄 글 버튼 — 24 × 24 이상 · 글꼴 · 밑줄 · 올리면 2px · 이름": async (
        t
      ) => {
        await t.open()
        const s = '[data-testid="rej"] [data-slot="alert-reject"] button'
        const r = await t.rect(s)
        t.ok(r.w >= 24 && r.h >= 24, `크기 ${r.w}×${r.h}`)
        t.eq(r.h, 24, "높이 24")
        t.eq(await t.css(s, "font-size"), "12px", "글 --x")
        t.eq(await t.css(s, "font-weight"), "600", "600")
        t.eq(await t.css(s, "color"), await t.token(s, "foreground"), "본문색")
        t.ok(/underline/.test(await t.css(s, "text-decoration-line")), "밑줄")
        t.eq(await t.css(s, "text-underline-offset"), "4px", "띄움 4")
        await t.$(s).hover()
        await t.wait(150)
        t.eq(await t.css(s, "text-decoration-thickness"), "2px", "올리면 2px")
        t.ok(
          /button "『크라프트 쇼핑백』 품목 제거"/.test(
            await t.$("@rej").ariaSnapshot()
          ),
          "이름"
        )
        t.eq(
          await t.$('[data-testid="no-all"] button').getAttribute("aria-label"),
          "감열 라벨지 줄 제거",
          "앱의 이름"
        )
      },
      "제거 뒤 포커스 — 첫 → 다음, 마지막 → 앞, 다 지우면 그룹": async (t) => {
        await t.open()
        await btn(t, "rej", 0).focus()
        await t.page.keyboard.press("Enter")
        await t.wait(600)
        t.eq(await focusName(t), "『폴리 봉투(대)』 품목 제거", "다음 항목")
        await btn(t, "rej", 1).focus()
        await t.page.keyboard.press("Space")
        await t.wait(600)
        t.eq(await focusName(t), "『폴리 봉투(대)』 품목 제거", "앞 항목")
        await t.page.keyboard.press("Enter")
        await t.wait(600)
        t.eq(await focusName(t), "alert-rejects", "그룹")
        t.eq(await t.css("@rej", "outline-width"), "2px", "그룹의 고리")
      },
      "가운데 항목 제거 → 같은 위치의 다음 항목": async (t) => {
        await t.open()
        await btn(t, "rej", 1).focus()
        await t.page.keyboard.press("Enter")
        await t.wait(100)
        t.eq(await focusName(t), "『감열 라벨지』 품목 제거", "다음 항목")
      },
      "마지막을 지워 알림째 사라지면 앱의 그룹으로": async (t) => {
        await t.open()
        for (let i = 0; i < 3; i++) {
          await btn(t, "vanish", 0).click()
          await t.wait(650)
        }
        t.eq(await focusName(t), "담기 결과", "앱의 그룹")
        t.eq(await t.page.locator('[data-testid="vanish"]').count(), 0, "없음")
      },
      "모두 제거 — 글의 n · 한 번 · 없으면 버튼 없음": async (t) => {
        await t.open()
        for (const [id, n] of [
          ["one", 1],
          ["many", 99],
          ["hundred", 100],
        ]) {
          const b = t.$(`[data-testid="${id}"] [data-slot="alert-remove-all"]`)
          t.eq(await b.innerText(), `담지 못한 품목 ${n}개 제거`, `${n}`)
          // 마우스 두 번 — 두 번째 클릭은 사라진 위치의 아래 것을 누른다. 포커스는 키로 본다
          // 시계무관: 첫 클릭에 얼럿째 곧바로 사라져(타이머 없음) 두 번째 클릭은 그 아래에 닿거나 같은 버튼이면 0.5초 막음 — 수는 사이와 무관
          if (n === 100) {
            await b.focus()
            await t.page.keyboard.press("Enter")
            await t.page.keyboard.press("Enter")
          } else await t.dbl(b)
          await t.wait(150)
          t.eq(await t.$(`@${id}-all`).textContent(), "1", `${n} 한 번`)
          t.eq(await names(t, id), [], `${n} 비움`)
          if (n === 100) t.eq(await focusName(t), "alert-rejects", `${n} 그룹`)
        }
        t.eq(
          await t.page
            .locator('[data-testid="no-all"] [data-slot="alert-remove-all"]')
            .count(),
          0,
          "없음"
        )
      },
      "빠르게 두 번 눌러도 누른 항목만 — 밀려 올라온 항목은 그대로": async (
        t
      ) => {
        // 0.5초 막음은 performance.now로 측정한다(Alert.tsx AGAIN_MS) — 쥔 시계로. 실제 시간이면 부하에서 두 클릭 사이가 0.5초를 넘어
        // 밀려 올라온 항목까지 지웠다(DOUBLE_GAP=600 옛 패턴 「cb0,pb1 ≠ cb0」). 「뒤에는 됨」은 시계를 0.6초 옮긴 뒤
        await t.openHeld()
        await t.dbl(btn(t, "rej", 0))
        t.eq(await t.$("@rej-log").textContent(), "cb0", "한 줄만")
        await t.tick(600)
        await btn(t, "rej", 0).click()
        await t.page
          .locator('[data-testid="rej-log"]', { hasText: "cb0,pb1" })
          .waitFor({ timeout: WAIT_MS })
          .catch(() => {})
        t.eq(await t.$("@rej-log").textContent(), "cb0,pb1", "뒤에는 됨")
      },
      "폼 — 성공은 토스트라 폼이 밀리지 않고, 거절만 위에": async (t) => {
        await t.open()
        const top = () =>
          t
            .$("@form-row")
            .evaluate((el) => el.getBoundingClientRect().y + window.scrollY)
        const y = await top()
        await t.$("@form-ok").click()
        await t.wait(300)
        t.eq(await top(), y, "성공 뒤 위치")
        t.eq(
          await t.page
            .locator('[data-demo="form"] [data-slot="alert"]')
            .count(),
          0,
          "폼 위 알림 0"
        )
        await t.$("@form-bad").click()
        t.eq(
          await t.page
            .locator('[data-demo="form"] [data-slot="alert"][role="alert"]')
            .count(),
          1,
          "거절은 알림"
        )
      },
      "긴 글 — 320 · 360에서 넘침 0 · 아이콘은 글 왼쪽": async (t) => {
        for (const w of [320, 360]) {
          await t.page.setViewportSize({ width: w, height: 800 })
          await t.open()
          t.eq(await t.overflow(), 0, `${w} 넘침`)
          const bad = await t.page
            .locator('[data-demo="long"] [data-slot="alert"]')
            .evaluateAll(
              (a) =>
                a.filter((x) => {
                  const b = x.getBoundingClientRect()
                  return [...x.querySelectorAll("*")].some(
                    (y) => y.getBoundingClientRect().right > b.right + 0.5
                  )
                }).length
            )
          t.eq(bad, 0, `${w} 안쪽 넘침`)
          const i = await t.rect('[data-demo="long"] .kui-alert-icon')
          const c = await t.rect('[data-demo="long"] .kui-alert-title')
          t.ok(i.right <= c.x, `${w} 아이콘이 왼쪽`)
        }
      },
      "axe — 나중에 생긴 것까지 네 테마": async (t) => {
        if (t.engine !== "chromium") return
        for (const theme of ["web", "admin"])
          for (const mode of ["light", "dark"]) {
            await t.page.emulateMedia({ colorScheme: mode })
            await t.open({ theme, mode })
            await t.$("@late-alert").click()
            await t.$("@form-bad").click()
            await t.wait(300)
            t.eq(await axe(t.page), "", `${theme} ${mode}`)
          }
      },
      "강제 색상 — 테두리와 아이콘이 보임": Object.assign(
        async (t) => {
          if (t.engine !== "chromium") return
          await t.open()
          t.eq(await t.css("@danger", "border-top-width"), "1px", "선")
          t.ok(
            (await t.css("@danger", "border-top-color")) !==
              (await t.css("@danger", "background-color")),
            "선 색"
          )
          t.ok(
            (await t.css(
              '[data-testid="danger"] [data-slot="status-icon"]',
              "color"
            )) !== (await t.css("@danger", "background-color")),
            "아이콘"
          )
        },
        { context: { forcedColors: "active" } }
      ),
    },
  },
]
