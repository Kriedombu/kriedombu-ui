// 68 ErrorState — 명세 50의 테스트 케이스 · UC-68 (다시 시도의 한 바퀴는 9 RetryButton과 함께)
import { axe } from "../axe.mjs"
import { WAIT_MS } from "../lib.mjs"

const title = (t, k) => t.$(`[data-testid="${k}"] .kui-error-title`)
/** 화면 읽기의 제목 — 숨은 글까지 */
const heading = (t, k) =>
  title(t, k).evaluate((el) => [el.tagName, el.textContent])
const body = (t, k) => t.$(`[data-testid="${k}"] .kui-error-text`).textContent()
const ICON = '[data-testid="retry"] .kui-retry-icon'
/** 상자(block · card는 안쪽 .kui-error-in이 그린다) */
const BOX = (k) => `[data-testid="${k}"] > .kui-error-in`
const CLEAR = "rgba(0, 0, 0, 0)"
const forced = (f) => Object.assign(f, { context: { forcedColors: "active" } })

export default [
  {
    slug: "error-state",
    tests: {
      "block 바탕은 칠하지 않음 — 놓인 서피스의 바탕(점선 · card-r · 투명)":
        async (t) => {
          await t.open({ theme: "web" })
          t.eq(
            await t.css(BOX("block"), "background-color"),
            CLEAR,
            "바탕 투명"
          )
          t.eq(await t.css(BOX("block"), "border-top-style"), "dashed", "점선")
        },
      "카드 꼴(variant card) — Panel과 같은 서피스: 바탕 surface · 1px 실선 separator · radius · 여백(card-p) 같음 · 글 시작선이 패널과 같음(밀도 셋 × 라이트 · 다크)":
        async (t) => {
          for (const density of ["compact", "regular", "roomy"])
            for (const mode of ["light", "dark"]) {
              await t.open({ theme: "web", mode, density })
              const k = `${density} ${mode}`
              const box = BOX("card")
              t.eq(
                await t.css(box, "background-color"),
                await t.token(box, "surface"),
                `${k} 바탕 surface`
              )
              t.eq(
                await t.css(box, "background-color"),
                await t.css("@card-beside", "background-color"),
                `${k} 바탕 = 패널`
              )
              t.eq(await t.css(box, "border-top-style"), "solid", `${k} 실선`)
              t.eq(await t.css(box, "border-top-width"), "1px", `${k} 1px`)
              t.eq(
                await t.css(box, "border-top-color"),
                await t.css("@card-beside", "border-top-color"),
                `${k} 선 색 = 패널`
              )
              t.eq(
                await t.css(box, "border-top-left-radius"),
                await t.css("@card-beside", "border-top-left-radius"),
                `${k} radius = 패널`
              )
              t.eq(
                await t.css(box, "padding-left"),
                await t.css("@card-beside", "padding-left"),
                `${k} 여백 = 패널`
              )
              t.near(
                (await t.rect('[data-testid="card"] .kui-error-title')).x -
                  (await t.rect(box)).x,
                (await t.rect('[data-testid="card-beside"] h3')).x -
                  (await t.rect("@card-beside")).x,
                0.6,
                `${k} 글 시작선 = 패널 제목`
              )
              t.eq(
                await t.css(
                  '[data-testid="card"] .kui-error-title',
                  "font-size"
                ),
                await t.css(
                  '[data-testid="block"] .kui-error-title',
                  "font-size"
                ),
                `${k} 제목 = block`
              )
            }
        },
      "카드 꼴 패널 안 — block처럼 스스로 평평(테두리 · 바탕 투명) · 바깥 패널은 그대로":
        async (t) => {
          await t.open({ theme: "web" })
          t.eq(
            await t.css(BOX("card-in-panel"), "border-top-color"),
            CLEAR,
            "선 투명"
          )
          t.eq(
            await t.css(BOX("card-in-panel"), "background-color"),
            CLEAR,
            "바탕 투명"
          )
          t.eq(
            await t.css("@card-outer", "border-top-color"),
            await t.token("@card-outer", "separator"),
            "바깥 패널 선"
          )
        },
      "카드 꼴 강제 색상 — 둘레 선이 보임": forced(async (t) => {
        await t.open()
        const box = BOX("card")
        t.eq(await t.css(box, "border-top-style"), "solid", "선")
        t.eq(await t.css(box, "border-top-width"), "1px", "두께")
        t.eq(
          await t.css(box, "border-top-color"),
          await t.css("@card-beside", "border-top-color"),
          "선 색 = 패널"
        )
      }),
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
            t.ok(text.w <= 400, `글 너비 ${text.w}`)
            t.near(text.x + text.w / 2, box.x + box.w / 2, 1, "가운데")
            t.ok(box.h >= 900, `최소 높이 ${box.h}`)
            t.eq(
              await t.css('[data-testid="p404"] .kui-error-actions', "gap"),
              "8px",
              "버튼 사이"
            )
            t.eq(
              await t.css(
                '[data-testid="p404"] .kui-error-actions',
                "margin-top"
              ),
              "16px",
              "버튼 위"
            )
          }
        },
      "셸 안(inShell) — 최소 420 · 위 작은 글(--x · muted · tabular-nums) · 덧붙임은 설명과 버튼 사이 · 사이 8 · 버튼 위 16":
        async (t) => {
          for (const density of ["compact", "regular", "roomy"]) {
            await t.open({ theme: "web", density })
            t.eq(await t.css("@done", "min-height"), "420px", `${density} 최소`)
            t.eq(
              (await t.css("@p404", "min-height")) !== "420px",
              true,
              "셸 밖은 전체 높이"
            )
            const h = (await t.rect("@done")).h
            t.ok(h >= 420 && h < 600, `${density} 높이 ${h}`)
            t.ok((await t.rect("@shell-403")).h >= 420, "403 셸 안")
            const o = '[data-testid="done"] .kui-error-overline'
            t.eq(
              await t.$(o).evaluate((el) => {
                const c = getComputedStyle(el)
                return [
                  el.tagName,
                  c.fontSize,
                  c.fontVariantNumeric,
                  c.fontWeight,
                ]
              }),
              [
                "P",
                // --x — block 번호 줄과 같은 크기(밀도마다)
                await t.css(
                  '[data-testid="block-403"] .kui-error-code',
                  "font-size"
                ),
                "tabular-nums",
                "400",
              ],
              "위 작은 글"
            )
            t.eq(
              await t.css(o, "color"),
              await t.token("@done", "muted"),
              "muted"
            )
            const [ov, ti, tx, warn, act] = await Promise.all([
              t.rect(o),
              t.rect('[data-testid="done"] .kui-error-title'),
              t.rect('[data-testid="done"] .kui-error-text'),
              t.rect("@done-warn"),
              t.rect('[data-testid="done"] .kui-error-actions'),
            ])
            t.near(ti.y - (ov.y + ov.h), 8, 0.6, "위 글 → 제목 8")
            t.near(tx.y - (ti.y + ti.h), 8, 0.6, "제목 → 설명 8")
            t.near(warn.y - (tx.y + tx.h), 8, 0.6, "설명 → 덧붙임 8")
            t.near(
              act.y - (warn.y + warn.h),
              24,
              0.6,
              "덧붙임 → 버튼 24(사이 8 + 위 16)"
            )
            t.eq(
              await t.css('[data-testid="done"] .kui-error-text', "font-size"),
              await t.css('[data-testid="p404"] .kui-error-text', "font-size"),
              "설명 글은 68 page 값(--b)"
            )
          }
          t.eq(
            await t.page
              .locator('[data-testid="shell-403"] .kui-error-more')
              .evaluate((el) => getComputedStyle(el).display),
            "contents",
            "빈 덧붙임은 제 상자 없음"
          )
          t.eq(
            await t.page
              .locator('[data-testid="p404"] .kui-error-overline')
              .count(),
            0,
            "주지 않으면 위 글 없음"
          )
          t.eq(
            await t.css(
              '[data-testid="block-over"] .kui-error-overline',
              "font-size"
            ),
            await t.css(
              '[data-testid="block-403"] .kui-error-code',
              "font-size"
            ),
            "block에서도 --x"
          )
          t.eq(
            await t.$("@block").getAttribute("data-in-shell"),
            null,
            "block은 셸 표시 없음"
          )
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
      "다시 시도 — 처리 중 내내 0.6초 바퀴를 되풀이 · 글 · 화살표 그대로 · 가운데 스피너 0 · 크기 변화 0 · 아이콘 16 · 여러 번 눌러도 한 번(W2 D2 71)":
        async (t) => {
          // 데모의 다시 불러오기 흉내 1.5초(setTimeout) — 쥔 시계로. 「첫 바퀴 뒤에도 처리 중」을 실제 0.9초 뒤에 읽으면 부하에서 처리가 먼저 끝난다
          await t.openHeld()
          const box = await t.rect("@retry")
          const i = await t.rect(ICON)
          t.eq([i.w, i.h], [16, 16], "아이콘 16")
          await t.$("@retry").click()
          await t.tick(120)
          t.eq(
            await t.$(ICON).evaluate((el) => {
              const c = getComputedStyle(el)
              return [
                c.animationName !== "none",
                c.animationDuration,
                c.animationIterationCount,
              ]
            }),
            [true, "0.6s", "infinite"],
            "바퀴 되풀이"
          )
          for (let n = 0; n < 3; n++) await t.$("@retry").click({ force: true })
          let r = await t.rect("@retry")
          t.eq([r.w, r.h], [box.w, box.h], "도는 동안 크기")
          await t.tick(800)
          // 첫 바퀴 뒤(0.9초)에도 가운데 스피너로 바꾸지 않는다 — 글과 화살표가 그대로이고 화살표가 돈다
          t.eq(
            await t.$("@retry").evaluate((b) => {
              const dot = b.querySelector(".kui-busy-dot")
              const icon = b.querySelector(".kui-retry-icon")
              return [
                b.getAttribute("data-pending"),
                Boolean(dot && getComputedStyle(dot).display !== "none"),
                getComputedStyle(b.querySelector(":scope > .kui-stable"))
                  .opacity,
                getComputedStyle(icon.closest(".kui-button-icon")).opacity,
                getComputedStyle(icon).animationName,
              ]
            }),
            ["true", false, "1", "1", "kui-turn"],
            "첫 바퀴 뒤 — 글 · 화살표 그대로 · 도는 중 · 가운데 스피너 0"
          )
          r = await t.rect("@retry")
          t.eq([r.w, r.h], [box.w, box.h], "처리 중 크기")
          t.eq(await t.$("@tries").textContent(), "1", "요청 한 번")
          await t.tick(1000)
          // 처리가 끝나고 돌던 바퀴를 마칠 때까지(바퀴 끝은 CSS 모션 — 실제 시간)
          await t.page
            .waitForFunction(
              () =>
                !document
                  .querySelector('[data-testid="retry"]')
                  ?.hasAttribute("data-pending"),
              null,
              { timeout: WAIT_MS }
            )
            .catch(() => {})
          r = await t.rect("@retry")
          t.eq([r.w, r.h], [box.w, box.h], "끝난 뒤 크기")
        },
      "onRetry — 버튼 그룹 끝에 다시 시도 · page는 primary 버튼 · block은 테두리(W2 D2 71)":
        async (t) => {
          await t.open({ theme: "web" })
          for (const [id, v] of [
            ["on-retry-page", "primary"],
            ["on-retry-block", "outline"],
          ]) {
            const r = t.$(`[data-testid="${id}"] [data-error-retry]`)
            t.eq(await r.getAttribute("data-variant"), v, `${id} variant`)
            t.eq(
              await t
                .$(`[data-testid="${id}"] .kui-error-actions > :last-child`)
                .evaluate((el) => el.hasAttribute("data-error-retry")),
              true,
              `${id} 줄 끝`
            )
            t.ok(
              /button "다시 시도"/.test(await r.ariaSnapshot()),
              `${id} 이름`
            )
          }
          t.eq(
            await t.page
              .locator('[data-testid="block"] [data-error-retry]')
              .count(),
            0,
            "onRetry 없으면 없음"
          )
        },
      "동작 줄이기 — 아이콘이 돌지 않고 요청은 나감": Object.assign(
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
        // 하이드레이션 전: 앞 화면(기록 한 항목)만 만든다 — 다음 줄에서 이 페이지를 다시 연다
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
      "360 · 320 — 480 이하에서 버튼 같은 너비 · 넘침 0": async (t) => {
        for (const w of [360, 320]) {
          await t.page.setViewportSize({ width: w, height: 800 })
          await t.open()
          t.eq(await t.overflow(), 0, `${w} 넘침`)
          const ws = await t.page
            .locator('[data-testid="p500"] .kui-error-actions > *')
            .evaluateAll((a) => a.map((x) => x.getBoundingClientRect().width))
          t.near(ws[0], ws[1], 0.6, `${w} 같은 너비`)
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
      "다크 · 강제 색상 — 바탕 · 점선 · 버튼": async (t) => {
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
        t.eq(await t.css("@retry", "border-top-width"), "1px", "버튼 선")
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
