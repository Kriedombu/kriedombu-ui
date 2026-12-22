// 66 CommandResult(Provider · Slot · StatusLine) — 명세 50의 테스트 케이스 · UC-66 · UC-라-04 · 08
import { axe } from "../axe.mjs"
import { SZ, WAIT_MS } from "../lib.mjs"

const text = (t, s = "slot") =>
  t.$(`[data-testid="${s}"] .kui-alert-title-text`).textContent()
const active = (t) =>
  t.page.evaluate(
    () =>
      document.activeElement.dataset.testid ?? document.activeElement.tagName
  )
/** 문서에서의 세로 위치 */
const top = (t, s) =>
  t.$(s).evaluate((el) => el.getBoundingClientRect().y + window.scrollY)

export default [
  {
    slug: "command-result",
    tests: {
      "W2 D2 66 실패의 다시 시도는 얇은 버튼(sm) — 높이 --kui-c-h-sm(촘촘 28) · 옆 여백 --kui-c-px-sm · 1 Button의 sm과 같음 · 세 밀도 · 슬롯 이름은 전달한 command-retry(D8 후속)":
        async (t) => {
          for (const d of ["compact", "regular", "roomy"]) {
            await t.open({ density: d })
            await t.$("@fail").click()
            const r = t.$('[data-testid="slot"] [data-slot="command-retry"]')
            await r.waitFor()
            // RetryButton이 제 이름(retry-button)으로 오버라이드하지 않는다 — user-web 역반영 검수 D8 5절
            t.eq(
              await t
                .$('[data-testid="slot"] [data-slot="retry-button"]')
                .count(),
              0,
              `${d} 제 이름으로 덮지 않음`
            )
            t.eq(await r.getAttribute("data-size"), "sm", `${d} sm`)
            const box = await t.box(r)
            t.near(box.h, SZ[d]["c-h-sm"], 0.5, `${d} 높이`)
            t.eq(
              await r.evaluate((e) => getComputedStyle(e).paddingLeft),
              `${SZ[d]["c-px-sm"]}px`,
              `${d} 옆 여백`
            )
          }
        },
      "성공 — 65 성공 variant로 같은 위치에 남음(저절로 사라지지 않음)": async (
        t
      ) => {
        await t.open()
        await t.$("@ok").click()
        const a = t.$('[data-testid="slot"] [data-slot="alert"]')
        t.eq(await a.getAttribute("data-tone"), "success", "성공")
        t.eq(await text(t), "반품을 요청했습니다", "제목")
        await t.wait(5000)
        t.eq(await a.count(), 1, "5초 뒤에도 남음")
      },
      "읽기 — polite · atomic 라이브 리전 하나 · 안쪽 역할 없음 · 같은 글도 다시":
        async (t) => {
          await t.open()
          const s = t.$("@slot")
          t.eq(
            [
              await s.getAttribute("aria-live"),
              await s.getAttribute("aria-atomic"),
              await s.getAttribute("tabindex"),
            ],
            ["polite", "true", null],
            "자리"
          )
          await t.$("@ok").click()
          t.eq(
            await t.page
              .locator(
                '[data-testid="slot"] :is([role="alert"],[role="status"],[aria-live])'
              )
              .count(),
            0,
            "안쪽 라이브 리전 0"
          )
          // 같은 글을 다시 — 슬롯의 내용이 바뀌어야(다시 그려져야) 읽힌다
          await t.page.evaluate(() => {
            window.__n = 0
            new MutationObserver((m) => {
              for (const x of m) window.__n += x.addedNodes.length
            }).observe(document.querySelector('[data-testid="slot"]'), {
              childList: true,
            })
          })
          await t.$("@ok").click()
          await t.wait(100)
          t.eq(await t.page.evaluate(() => window.__n), 1, "한 번 다시 그림")
          t.eq(await active(t), "ok", "포커스는 버튼에 그대로")
        },
      "focus — 영역으로 포커스 · 그때는 live를 꺼 포커스로만 읽힘": async (
        t
      ) => {
        await t.open()
        await t.$("@cancel-OR-1").focus()
        await t.page.keyboard.press("Enter")
        await t.wait(300)
        t.eq(await active(t), "slot", "영역")
        t.eq(await t.$("@slot").getAttribute("aria-live"), "off", "포커스로만")
        t.eq(
          await t.$("@slot").evaluate((el) => {
            // 이름 = 제목 — 맨 앞 숨긴 종류 말 + 보이는 제목(결정 182 N3)
            const h = document.getElementById(
              el.getAttribute("aria-labelledby")
            )
            return [
              el.getAttribute("role"),
              h?.querySelector(":scope > .kui-sr-only:first-child")
                ?.textContent,
              h?.querySelector(".kui-alert-title-text")?.textContent,
            ]
          }),
          ["group", "성공", "OR-1 주문을 취소했습니다"],
          "이름"
        )
        t.eq(await t.css("@slot", "outline-width"), "2px", "고리")
        await t.$("@ok").click()
        t.eq(
          await t.$("@slot").getAttribute("aria-live"),
          "polite",
          "다음 결과는 다시 polite"
        )
      },
      "tabindex — 포커스를 옮길 때만 달고 떠나면 뗌 · 포커스가 있는 동안 비워도 포커스를 잃지 않음(UC-66-12 · 결정 189)":
        async (t) => {
          await t.open()
          const tab = (id) => t.$(`@${id}`).getAttribute("tabindex")
          t.eq(await tab("slot"), null, "빈 영역")
          t.eq(await tab("initial"), null, "미리 채운 영역")
          await t.$("@ok").click()
          t.eq(await tab("slot"), null, "포커스를 옮기지 않는 결과")
          await t.$("@cancel-OR-1").focus()
          await t.page.keyboard.press("Enter")
          await t.page.waitForFunction(
            () => document.activeElement?.dataset.testid === "slot",
            null,
            { timeout: WAIT_MS }
          )
          t.eq(await tab("slot"), "-1", "포커스를 옮긴 영역")
          // 포커스가 있는 채로 비움(사람의 클릭은 포커스를 옮기므로 스크립트로)
          await t.$("@empty").evaluate((el) => el.click())
          await t.$('[data-testid="slot"][data-empty]').waitFor({
            state: "attached",
          })
          t.eq(await active(t), "slot", "비워도 포커스 그대로")
          t.eq(await tab("slot"), "-1", "포커스가 있는 동안은 그대로")
          await t.page.keyboard.press("Tab")
          await t.page.waitForFunction(
            () =>
              !document
                .querySelector('[data-testid="slot"]')
                .hasAttribute("tabindex"),
            null,
            { timeout: WAIT_MS }
          )
        },
      "focus — 확인 다이얼로그가 닫힌 뒤에 옮김": async (t) => {
        await t.open()
        // 다이얼로그 컴포넌트(56)가 닫히기 전이라 같은 data-slot의 조각을 띄웠다 지운다
        await t.page.evaluate(() => {
          const d = document.createElement("div")
          d.dataset.slot = "confirm-dialog"
          d.id = "fake"
          document.body.append(d)
        })
        await t.$("@cancel-OR-1").click()
        await t.wait(250)
        t.ok((await active(t)) !== "slot", "열린 동안은 아님")
        await t.page.evaluate(() => document.getElementById("fake").remove())
        await t.wait(250)
        t.eq(await active(t), "slot", "닫힌 뒤")
      },
      "성공 + 경고 — 성공 안에 주의색 한 줄(아이콘 + 글)": async (t) => {
        await t.open({ theme: "web" })
        await t.$("@warn").click()
        const w = ".kui-command-warning"
        t.eq(
          await t
            .$('[data-testid="slot"] [data-slot="alert"]')
            .getAttribute("data-tone"),
          "success",
          "성공"
        )
        t.eq(await t.$(w).textContent(), "메일은 보내지 못했습니다.", "글")
        t.eq(
          await t.css(w, "color"),
          await t.token(w, "warning-soft-foreground"),
          "색"
        )
        t.eq(
          await t.$(`${w} [data-slot="status-icon"]`).getAttribute("data-kind"),
          "warning",
          "아이콘"
        )
      },
      "실패 + 다시 시도 — 기본 글 · 두 번 눌러도 한 번 · 너비 그대로": async (
        t
      ) => {
        // 데모의 다시 처리 흉내 0.9초(setTimeout) — 쥔 시계로(실제 1.3초로 기다리면 부하에서 타이머가 늦어 새 결과가 아직 없었다)
        await t.openHeld()
        await t.$("@fail").click()
        t.eq(await text(t), "처리하지 못했습니다", "제목")
        t.eq(
          await t
            .$('[data-testid="slot"] .kui-alert-description')
            .textContent(),
          "잠시 뒤 다시 시도해 주십시오.",
          "글"
        )
        t.eq(
          await t
            .$('[data-testid="slot"] [data-slot="alert"]')
            .getAttribute("data-tone"),
          "danger",
          "위험"
        )
        const b = '[data-testid="slot"] button'
        t.eq((await t.$(b).innerText()).trim(), "다시 시도", "버튼 글")
        const r = await t.rect(b)
        await t.dbl(t.$(b))
        await t.tick(100)
        t.eq((await t.rect(b)).w, r.w, "너비")
        await t.$(b).click({ force: true })
        t.eq(await t.$("@tries").textContent(), "1", "한 번")
        await t.tick(1300)
        await t.page
          .locator('[data-testid="slot"] .kui-alert-title-text', {
            hasText: "다시 처리했습니다",
          })
          .waitFor({ timeout: WAIT_MS })
          .catch(() => {})
        t.eq(await text(t), "다시 처리했습니다", "새 결과")
      },
      "reload: true(G11) — 시스템이 그린 「화면 새로고침」 하나(sm · 다시 시도 없음 · 슬롯 이름 command-reload) · 누르면 질의 · 조각 그대로 문서째 다시 엶":
        async (t) => {
          await t.open({ k: "1" })
          await t.page.evaluate(() => {
            history.replaceState(null, "", "#g11")
            window.__kept = 1
          })
          const url = () =>
            t.page.evaluate(
              () => location.pathname + location.search + location.hash
            )
          const before = await url()
          t.ok(
            /[?&]k=1(&|#)/.test(before) && before.endsWith("#g11"),
            `연 주소 ${before}`
          )
          await t.$("@stale").click()
          const all = await t.page
            .locator('[data-testid="slot"] button')
            .allInnerTexts()
          t.eq(
            all.map((s) => s.trim()),
            ["화면 새로고침"],
            "버튼"
          )
          const b = t.$('[data-testid="slot"] [data-slot="command-reload"]')
          t.eq(await b.getAttribute("data-size"), "sm", "sm")
          t.eq(
            await t
              .$('[data-testid="slot"] [data-slot="reload-button"]')
              .count(),
            0,
            "제 이름으로 덮지 않음"
          )
          t.eq(
            await t.page
              .locator('[data-testid="slot"]')
              .getByRole("button", { name: "화면 새로고침" })
              .count(),
            1,
            "역할과 이름"
          )
          await Promise.all([t.page.waitForEvent("load"), b.click()])
          await t.hydrated()
          t.eq(await url(), before, "주소 그대로")
          t.eq(
            await t.page.evaluate(() => window.__kept ?? null),
            null,
            "문서째(이 문서의 값이 사라짐)"
          )
          t.eq(
            await t.page
              .locator('[data-testid="slot"] [data-slot="alert"]')
              .count(),
            0,
            "결과 영역이 빔"
          )
        },
      "잇따라 둘 — 뒤의 것 하나만": async (t) => {
        await t.open()
        await t.$("@two").click()
        t.eq(
          await t.page
            .locator('[data-testid="slot"] [data-slot="alert"]')
            .count(),
          1,
          "하나"
        )
        t.eq(await text(t), "뒤의 결과", "뒤의 것")
      },
      "빈 영역 — 높이와 여백 0 · display:none 아님": async (t) => {
        await t.open()
        t.ok((await t.css("@slot", "display")) !== "none", "숨기지 않음")
        t.eq(await t.css("@slot", "position"), "absolute", "흐름에서 빠짐")
        t.eq((await t.rect("@slot")).h, 0, "높이 0")
        // 자리가 없을 때와 다음 줄의 자리가 같다
        const y = await top(t, "@after-slot")
        await t.$("@slot").evaluate((el) => (el.style.display = "none"))
        t.eq(await top(t, "@after-slot"), y, "여백 0")
      },
      "비우면 다시 빠짐": async (t) => {
        await t.open()
        const y = await top(t, "@after-slot")
        await t.$("@ok").click()
        t.ok((await top(t, "@after-slot")) > y, "결과가 자리를 가짐")
        await t.$("@empty").click()
        t.eq(await top(t, "@after-slot"), y, "처음 위치")
      },
      "영역 둘 — 제 영역에만 · id · 포커스": async (t) => {
        await t.open()
        await t.$("@to-a").click()
        t.eq(await text(t, "slot-a"), "위 슬롯의 결과", "위")
        t.eq(
          await t.page
            .locator('[data-testid="slot-b"] [data-slot="alert"]')
            .count(),
          0,
          "아래는 빔"
        )
        t.eq(await t.$("@slot-a").getAttribute("id"), "slot-a", "id")
        await t.$("@to-b").click()
        await t.wait(250)
        t.eq(await text(t, "slot-b"), "아래 슬롯의 결과", "아래")
        t.eq(await active(t), "slot-b", "그 영역으로 포커스")
        t.eq(await text(t, "slot-a"), "위 슬롯의 결과", "위는 그대로")
      },
      "initial — 처음부터 보이고 포커스를 빼앗지 않음 · 새로고침하면 빔":
        async (t) => {
          await t.open()
          t.eq(await text(t, "initial"), "미리 채운 결과", "보임")
          t.eq(await active(t), "BODY", "포커스")
          await t.$("@ok").click()
          await t.open()
          t.eq(
            await t.page
              .locator('[data-testid="slot"] [data-slot="alert"]')
              .count(),
            0,
            "빔"
          )
        },
      "한 줄 상태 — 떠도 아래 모션 0(세 밀도 · 배지 variant도) · status":
        async (t) => {
          for (const [density, lh] of [
            ["compact", 20],
            ["regular", 24],
            ["roomy", 24],
          ]) {
            await t.open({ density })
            t.eq(await t.$("@line").getAttribute("role"), "status", "역할")
            t.ok((await t.rect("@line")).h >= lh, `${density} 한 줄 높이`)
            const a = [
              await top(t, "@after-line"),
              await top(t, "@after-badge"),
            ]
            await t.$("@line-on").click()
            t.eq(
              [await top(t, "@after-line"), await top(t, "@after-badge")],
              a,
              `${density} 아래 위치`
            )
            t.eq(
              await t
                .$('[data-testid="badge"] [data-slot="status-badge"]')
                .getAttribute("data-tone"),
              "success",
              "배지 variant"
            )
            t.eq(
              await t.page
                .locator('[data-testid="line"] [data-slot="status-badge"]')
                .count(),
              0,
              "그냥 글"
            )
            await t.$("@line-off").click()
            t.eq(
              [await top(t, "@after-line"), await top(t, "@after-badge")],
              a,
              `${density} 비운 뒤`
            )
          }
        },
      "한 줄 상태 size — 배지에 그대로 넘김(xl 글 28)": async (t) => {
        await t.open()
        await t.$("@line-on").click()
        const b = '[data-testid="line-xl"] [data-slot="status-badge"]'
        t.eq(
          [await t.$(b).getAttribute("data-size"), await t.css(b, "font-size")],
          ["xl", "28px"],
          "xl"
        )
        t.eq(
          await t
            .$('[data-testid="badge"] [data-slot="status-badge"]')
            .getAttribute("data-size"),
          null,
          "주지 않으면 md(속성 없음)"
        )
      },
      "긴 글 — 320 · 360에서 줄바꿈 · 넘침 0": async (t) => {
        for (const w of [320, 360]) {
          await t.page.setViewportSize({ width: w, height: 800 })
          await t.open()
          await t.$("@long").click()
          await t.$("@line-long").click()
          t.eq(await t.overflow(), 0, `${w} 넘침`)
          t.ok((await t.rect("@line")).h > 24, `${w} 한 줄 상태 줄바꿈`)
        }
      },
      "axe — 결과가 뜬 뒤 네 테마": async (t) => {
        if (t.engine !== "chromium") return
        for (const theme of ["web", "admin"])
          for (const mode of ["light", "dark"]) {
            await t.page.emulateMedia({ colorScheme: mode })
            await t.open({ theme, mode })
            await t.$("@warn").click()
            await t.$("@to-b").click()
            await t.$("@line-on").click()
            await t.wait(300)
            t.eq(await axe(t.page), "", `${theme} ${mode}`)
            await t.$("@fail").click()
            t.eq(await axe(t.page), "", `${theme} ${mode} 실패`)
          }
      },
    },
  },
]
