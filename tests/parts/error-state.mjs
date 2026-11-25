// 68 ErrorState — 명세 50의 시험 줄 · UC-68 (다시 시도의 한 바퀴는 9 RetryButton과 함께)
import { axe } from "../axe.mjs"

const title = (t, k) => t.$(`[data-testid="${k}"] .kui-error-title`)
/** 화면 읽기의 제목 — 숨은 글까지 */
const heading = (t, k) =>
  title(t, k).evaluate((el) => [el.tagName, el.textContent])
const body = (t, k) => t.$(`[data-testid="${k}"] .kui-error-text`).textContent()
const ICON = '[data-testid="retry"] .kui-retry-icon'

export default [
  {
    slug: "error-state",
    tests: {
      "404 · 403 · 500 — 기본 글 · 큰 숫자는 장식 · 제목 한 번": async (t) => {
        await t.open()
        for (const [k, code, head, text] of [
          [
            "p404",
            "404",
            "페이지를 찾을 수 없습니다",
            "주소가 바뀌었거나 삭제된 페이지입니다.",
          ],
          [
            "p403",
            "403",
            "이 페이지를 볼 권한이 없습니다",
            "관리자에게 권한을 요청해 주십시오.",
          ],
          [
            "p500",
            "500",
            "잠시 문제가 생겼습니다",
            "다시 시도해도 같으면 관리자에게 알려 주십시오.",
          ],
        ]) {
          t.eq(await heading(t, k), ["H1", `오류 ${code} — ${head}`], k)
          t.eq(await body(t, k), text, `${k} 글`)
          t.eq(
            await t
              .$(`[data-testid="${k}"] .kui-error-code`)
              .evaluate((el) => [
                el.textContent,
                el.getAttribute("aria-hidden"),
              ]),
            [code, "true"],
            `${k} 숫자`
          )
          const snap = await t.$(`@${k}`).ariaSnapshot()
          t.eq(snap.split(head).length - 1, 1, `${k} 제목 한 번`)
        }
      },
      "page 모양 — 가운데 · 숫자 --t × 4 · 글 최대 400 · 바탕 page · 세로 --sec × 2":
        async (t) => {
          for (const [density, n, pad] of [
            ["compact", "80px", "48px"],
            ["regular", "96px", "64px"],
            ["roomy", "112px", "80px"],
          ]) {
            await t.open({ theme: "web", density })
            const c = '[data-testid="p404"] .kui-error-code'
            t.eq(await t.css(c, "font-size"), n, `${density} 숫자`)
            t.eq(await t.css(c, "font-weight"), "700", "굵게")
            t.eq(await t.css("@p404", "padding-top"), pad, `${density} 세로`)
            t.eq(
              await t.css("@p404", "background-color"),
              await t.token("@p404", "page"),
              "바탕"
            )
            const box = await t.rect("@p404")
            const text = await t.rect('[data-testid="p404"] .kui-error-in')
            t.ok(text.w <= 400, `글 폭 ${text.w}`)
            t.near(text.x + text.w / 2, box.x + box.w / 2, 1, "가운데")
            t.ok(box.h >= 900, `최소 높이 ${box.h}`)
            t.eq(
              await t.css('[data-testid="p404"] .kui-error-actions', "gap"),
              "8px",
              "단추 사이"
            )
            t.eq(
              await t.css(
                '[data-testid="p404"] .kui-error-actions',
                "margin-top"
              ),
              "16px",
              "단추 위"
            )
          }
        },
      "block 모양 — 왼쪽 + 점선 · 번호 줄 --x · 제목 h2 · level": async (t) => {
        await t.open({ theme: "web" })
        const inner = '[data-testid="block-403"] .kui-error-in'
        t.eq(await t.css(inner, "border-top-style"), "dashed", "점선")
        t.eq(
          await t.css(inner, "border-top-color"),
          await t.token("@block-403", "empty-border"),
          "선 색"
        )
        t.eq(await t.css(inner, "text-align"), "start", "왼쪽")
        t.eq(
          await t.css('[data-testid="block-403"] .kui-error-code', "font-size"),
          "12px",
          "번호 줄"
        )
        t.eq((await heading(t, "block"))[0], "H2", "block은 h2")
        t.eq((await heading(t, "block-403"))[0], "H3", "level 3")
        t.eq(
          await t.css("@retry", "background-color"),
          await t.token("@retry", "surface"),
          "block의 다시 시도는 테두리"
        )
        t.eq(
          await t.css("@retry-page", "background-color"),
          await t.token("@retry-page", "action"),
          "page의 다시 시도는 채움"
        )
      },
      "글 — 덮음 · 기본 글이 없는 코드 · 코드 없음 · 속은 보이지 않음": async (
        t
      ) => {
        await t.open()
        t.eq(
          await heading(t, "over"),
          ["H2", "오류 404 — 없는 상품입니다"],
          "덮음"
        )
        t.eq(await body(t, "over"), "판매가 끝났습니다.", "덮은 글")
        t.eq(
          await heading(t, "c401"),
          ["H2", "오류 401 — 문제가 생겼습니다"],
          "401"
        )
        t.eq(
          await t.page.locator('[data-testid="c401"] .kui-error-text').count(),
          0,
          "401 글 없음"
        )
        t.eq(await heading(t, "bare"), ["H2", "문제가 생겼습니다"], "코드 없음")
        t.eq(
          await t.page.locator('[data-testid="bare"] .kui-error-code').count(),
          0,
          "숫자 줄 없음"
        )
      },
      "다시 시도 — 한 바퀴 0.6초 · 크기 변화 0 · 아이콘 16 · 여러 번 눌러도 한 번":
        async (t) => {
          await t.open()
          const box = await t.rect("@retry")
          const i = await t.rect(ICON)
          t.eq([i.w, i.h], [16, 16], "아이콘 16")
          await t.$("@retry").click()
          await t.wait(120)
          t.eq(
            await t.$(ICON).evaluate((el) => {
              const c = getComputedStyle(el)
              return [
                c.animationName !== "none",
                c.animationDuration,
                c.animationIterationCount,
              ]
            }),
            [true, "0.6s", "1"],
            "한 바퀴"
          )
          for (let n = 0; n < 3; n++) await t.$("@retry").click({ force: true })
          let r = await t.rect("@retry")
          t.eq([r.w, r.h], [box.w, box.h], "도는 동안 크기")
          await t.wait(800)
          t.ok(
            await t.$('[data-testid="retry"] .kui-busy-dot').isVisible(),
            "뒤에는 도는 표시"
          )
          r = await t.rect("@retry")
          t.eq([r.w, r.h], [box.w, box.h], "처리 중 크기")
          t.eq(await t.$("@tries").textContent(), "1", "요청 한 번")
          await t.wait(1000)
          r = await t.rect("@retry")
          t.eq([r.w, r.h], [box.w, box.h], "끝난 뒤 크기")
        },
      "움직임 줄이기 — 아이콘이 돌지 않고 요청은 나감": Object.assign(
        async (t) => {
          await t.open()
          await t.$("@retry").click()
          await t.wait(120)
          t.eq(await t.css(ICON, "animation-name"), "none", "안 돎")
          t.eq(await t.$("@tries").textContent(), "1", "요청")
        },
        { context: { reducedMotion: "reduce" } }
      ),
      "나중에 생긴 실패는 alert 하나 · 처음부터인 것은 역할 없음": async (
        t
      ) => {
        await t.open()
        t.eq(await t.$("@block").getAttribute("role"), null, "역할 없음")
        await t.$("@late-on").click()
        t.eq(await t.$("@late").getAttribute("role"), "alert", "alert")
        t.eq(
          await t.page
            .locator(
              '[data-testid="late"] :is([role="alert"],[role="status"],[aria-live])'
            )
            .count(),
          0,
          "안쪽에 또 없음"
        )
      },
      "뒤로 — 기록이 있으면 앞 화면": async (t) => {
        await t.page.goto(`${t.base}/parts/busy-mark`)
        await t.open()
        await t.$("@back").click()
        await t.page.waitForURL("**/parts/busy-mark")
      },
      "뒤로 — 기록이 없으면 홈으로": async (t) => {
        await t.open()
        // 새 탭의 첫 화면과 같게 — 기록 길이 1
        await t.page.evaluate(() =>
          Object.defineProperty(history, "length", { get: () => 1 })
        )
        await t.$("@back").click()
        await t.page.waitForURL((u) => u.pathname === "/")
      },
      "360 · 320 — 480 이하에서 단추 같은 폭 · 넘침 0": async (t) => {
        for (const w of [360, 320]) {
          await t.page.setViewportSize({ width: w, height: 800 })
          await t.open()
          t.eq(await t.overflow(), 0, `${w} 넘침`)
          const ws = await t.page
            .locator('[data-testid="p500"] .kui-error-actions > *')
            .evaluateAll((a) => a.map((x) => x.getBoundingClientRect().width))
          t.near(ws[0], ws[1], 0.6, `${w} 같은 폭`)
          const long = await t.$('[data-testid="long-page"]').evaluate((x) => {
            const b = x.getBoundingClientRect()
            return [...x.querySelectorAll("*")].filter(
              (y) =>
                !y.closest(".kui-sr-only") &&
                y.getBoundingClientRect().right > b.right + 0.5
            ).length
          })
          t.eq(long, 0, `${w} 안쪽`)
        }
        await t.page.setViewportSize({ width: 1280, height: 800 })
        await t.open()
        const ws = await t.page
          .locator('[data-testid="p500"] .kui-error-actions > *')
          .evaluateAll((a) => a.map((x) => x.getBoundingClientRect().width))
        t.ok(Math.abs(ws[0] - ws[1]) > 1, "넓으면 글 길이")
      },
      "다크 · 강제 색 — 바탕 · 점선 · 단추": async (t) => {
        await t.open({ theme: "web" })
        const light = await t.css("@p404", "background-color")
        await t.open({ theme: "web", mode: "dark" })
        t.ok((await t.css("@p404", "background-color")) !== light, "다크 바탕")
        if (t.engine !== "chromium") return
        await t.page.emulateMedia({ forcedColors: "active" })
        await t.open()
        t.eq(
          await t.css(
            '[data-testid="block"] .kui-error-in',
            "border-top-style"
          ),
          "dashed",
          "점선"
        )
        t.eq(await t.css("@retry", "border-top-width"), "1px", "단추 선")
      },
      "axe — 나중에 생긴 것까지 네 테마": async (t) => {
        if (t.engine !== "chromium") return
        for (const theme of ["web", "admin"])
          for (const mode of ["light", "dark"]) {
            await t.page.emulateMedia({ colorScheme: mode })
            await t.open({ theme, mode })
            await t.$("@late-on").click()
            t.eq(await axe(t.page), "", `${theme} ${mode}`)
          }
      },
    },
  },
]
