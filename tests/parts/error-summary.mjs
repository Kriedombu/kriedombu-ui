// 116 ErrorSummary — 명세 50의 테스트 케이스 · UC-116 · UC-라-03
import { axe } from "../axe.mjs"

const SUM = '[data-testid="summary"]'
const active = (t) =>
  t.page.evaluate(
    () =>
      document.activeElement.id ||
      document.activeElement.dataset.testid ||
      document.activeElement.dataset.slot ||
      document.activeElement.tagName
  )
const submit = async (t) => {
  await t.$("@submit").click()
  await t.wait(150)
}
const links = (t) => t.page.locator(`${SUM} a`).allTextContents()
const tab = (t) => (t.engine === "webkit" ? "Alt+Tab" : "Tab")

export default [
  {
    slug: "error-summary",
    tests: {
      "제출 → 요약에 포커스 · 제목 (4) · 도움말 · 네 항목 · 앞 표시 없음 · 고리":
        async (t) => {
          await t.open()
          t.eq(await t.page.locator(SUM).count(), 0, "처음에는 없음")
          await submit(t)
          t.eq(await active(t), "summary", "포커스")
          t.eq(
            await t.$(`${SUM} .kui-alert-title-text`).textContent(),
            "입력을 확인해 주십시오 (4)",
            "제목"
          )
          t.eq(
            await t.$(`${SUM} .kui-alert-description`).textContent(),
            "항목을 누르면 해당 입력란으로 이동합니다.",
            "도움말"
          )
          t.eq(
            await links(t),
            [
              "상품명 — 입력해 주십시오.",
              "분류 — 선택해 주십시오.",
              "납품일 — 날짜를 모두 입력해 주십시오.",
              "사진 — 한 장 이상 등록해 주십시오.",
            ],
            "줄"
          )
          t.eq(
            await t.css(`${SUM} ul`, "list-style-type"),
            "none",
            "앞 표시 없음"
          )
          t.eq(await t.css(`${SUM} ul`, "row-gap"), "4px", "항목 사이 4")
          t.eq(await t.css(SUM, "outline-width"), "2px", "고리 2")
          t.eq(await t.css(SUM, "outline-offset"), "2px", "사이 2")
          t.eq(await t.css(SUM, "border-radius"), "12px", "radius --card-r")
        },
      "한 번만 읽힘 — group + 제목 이름 · alert · live 없음": async (t) => {
        await t.open()
        await submit(t)
        t.eq(await t.$(SUM).getAttribute("role"), "group", "group")
        t.eq(await t.$(SUM).getAttribute("tabindex"), "-1", "tabindex")
        t.eq(
          await t.$(SUM).evaluate((el) => {
            // 이름 = 제목 — 맨 앞 숨긴 종류 말 + 보이는 제목(결정 182 N3 · 띄움은 시각적으로 숨긴 텍스트 앞뒤 공백)
            const h = document.getElementById(
              el.getAttribute("aria-labelledby")
            )
            return [
              h?.querySelector(":scope > .kui-sr-only:first-child")
                ?.textContent,
              h?.querySelector(".kui-alert-title-text")?.textContent,
            ]
          }),
          ["오류", "입력을 확인해 주십시오 (4)"],
          "이름"
        )
        t.eq(
          await t.page
            .locator(
              `${SUM} :is([role="alert"],[role="status"],[aria-live]), ${SUM}[aria-live]`
            )
            .count(),
          0,
          "라이브 리전 0"
        )
      },
      "모양 — 65 위험 · 링크는 75 TextLink(inherit · 혼자 선) · 둘레 글색 + 밑줄 · 목록 글 크기 · 올리면 본문색 · 높이 24":
        async (t) => {
          await t.open({ theme: "web" })
          await submit(t)
          const a = `${SUM} a`
          const link = await t
            .$(a)
            .evaluate((e) => [
              e.getAttribute("data-slot"),
              e.getAttribute("data-tone"),
              e.hasAttribute("data-standalone"),
              e.hasAttribute("data-inline-target"),
            ])
          t.eq(link, ["text-link", "inherit", true, false], "75 TextLink")
          for (const p of ["font-size", "line-height", "font-weight"])
            t.eq(await t.css(a, p), await t.css(`${SUM} ul`, p), `목록 글 ${p}`)
          t.eq(await t.css(a, "text-underline-offset"), "2px", "밑줄 띄움 2")
          t.eq(await t.css(a, "padding-top"), "2px", "위아래 2")
          t.eq(
            await t.$(`${SUM} [data-slot="alert"]`).getAttribute("data-tone"),
            "danger",
            "65 위험"
          )
          t.eq(
            await t.css(a, "color"),
            await t.css(`${SUM} ul`, "color"),
            "둘레 글색"
          )
          t.ok(/underline/.test(await t.css(a, "text-decoration-line")), "밑줄")
          t.ok((await t.rect(a)).h >= 24, "높이 24")
          await t.$(a).hover()
          t.eq(
            await t.css(a, "color"),
            await t.token(a, "foreground"),
            "올리면 본문색"
          )
        },
      "Tab으로 항목 사이 · Enter로 그 필드(글 · 선택 · 날짜 · 파일)": async (
        t
      ) => {
        for (const [i, want] of [
          [0, "f-name"],
          [1, "kind-button"],
          [2, "date-year"],
          [3, "f-photo"],
        ]) {
          await t.open()
          await submit(t)
          for (let n = 0; n <= i; n++) await t.page.keyboard.press(tab(t))
          t.eq(
            await t.page.evaluate(() => document.activeElement.textContent),
            (await links(t))[i],
            `Tab ${i + 1}`
          )
          await t.page.keyboard.press("Enter")
          await t.wait(50)
          t.eq(await active(t), want, `Enter ${i + 1}`)
        }
      },
      "마우스로 항목 → 그 필드": async (t) => {
        await t.open()
        await submit(t)
        await t.page.locator(`${SUM} a`).nth(1).click()
        t.eq(await active(t), "kind-button", "선택 필드의 눌리는 요소")
        t.ok(!t.page.url().includes("#"), "주소 그대로")
      },
      "고정 헤더에 포커스가 가리지 않음 — 아래로도 위로도": async (t) => {
        for (const from of ["top", "bottom"]) {
          await t.open()
          await t.$("@toggle-header").click()
          await submit(t)
          if (from === "bottom")
            await t.page.evaluate(() =>
              window.scrollTo(0, document.body.scrollHeight)
            )
          await t.page
            .locator(`${SUM} a`)
            .first()
            .evaluate((el) => el.click())
          await t.wait(400)
          t.eq(await active(t), "f-name", `${from} 필드`)
          const r = await t.rect("#f-name")
          t.ok(r.y >= 64 && r.bottom <= 900, `${from} 보임 ${r.y}`)
        }
      },
      "고치면 항목이 줄고 포커스는 필드에 · 다 고치면 요약이 사라짐": async (
        t
      ) => {
        await t.open()
        await submit(t)
        await t.page.locator(`${SUM} a`).first().click()
        await t.type("박스")
        t.eq((await links(t)).length, 3, "한 항목 줄어듦")
        t.eq(
          await t.$(`${SUM} .kui-alert-title-text`).textContent(),
          "입력을 확인해 주십시오 (3)",
          "제목 (3)"
        )
        t.eq(await active(t), "f-name", "포커스 그대로")
        await t.page.locator(`${SUM} a`).first().click()
        await t.page.keyboard.press("Enter")
        await t.page.locator(`${SUM} a`).first().click()
        await t.type("2026")
        t.eq(
          await links(t),
          ["사진 — 한 장 이상 등록해 주십시오."],
          "마지막 항목"
        )
        await t.$("#f-photo").setInputFiles({
          name: "a.png",
          mimeType: "image/png",
          buffer: Buffer.from("x"),
        })
        t.eq(await t.page.locator(SUM).count(), 0, "요약이 사라짐")
        t.eq(await active(t), "date-year", "포커스가 body로 빠지지 않음")
      },
      "다시 제출 · 두 번 누름 — 다시 포커스 · 요약은 하나": async (t) => {
        await t.open()
        await submit(t)
        await t.page.locator(`${SUM} a`).first().click()
        // 시계무관: 제출마다 요약을 다시 그리고 포커스를 준다(타이머 없음) — 둘째 제출이 언제 와도 요약 하나 · 포커스 요약
        await t.dbl(t.$("@submit"))
        await t.wait(150)
        t.eq(await active(t), "summary", "다시 포커스")
        t.eq(await t.page.locator(SUM).count(), 1, "하나")
      },
      "0 · 1 · 99 · 100": async (t) => {
        await t.open()
        t.eq(
          await t.page
            .locator('[data-testid="n-0"] [data-slot="error-summary"]')
            .count(),
          0,
          "0이면 없음"
        )
        for (const n of [1, 99, 100]) {
          t.eq(
            await t
              .$(`[data-testid="n-${n}"] .kui-alert-title-text`)
              .textContent(),
            `입력을 확인해 주십시오 (${n})`,
            `제목 ${n}`
          )
          const hs = await t.page
            .locator(`[data-testid="n-${n}"] a`)
            .evaluateAll((a) => a.map((x) => x.getBoundingClientRect().height))
          t.eq(hs.length, n, `${n}줄`)
          t.ok(Math.min(...hs) >= 24, `${n} 높이 ${Math.min(...hs)}`)
        }
      },
      "onGo — 한 번 · 앱의 글 · 없으면 href의 요소로": async (t) => {
        await t.open()
        t.eq(
          await t.$('[data-testid="go"] .kui-alert-title-text').textContent(),
          "담당자 정보를 확인해 주십시오",
          "앱의 제목"
        )
        await t.$('[data-testid="go"] a').click()
        t.eq(
          [await t.$("@gone").textContent(), await t.$("@goes").textContent()],
          ["tel", "1"],
          "onGo 한 번"
        )
        await t.$('[data-testid="static"] a').click()
        t.eq(await active(t), "static-name", "href의 요소")
      },
      "자바스크립트를 꺼도 href로 필드에 감": Object.assign(
        async (t) => {
          // 하이드레이션 전: 자바스크립트 끔 — 서버 HTML · 브라우저 기본 동작을 검사한다
          await t.page.goto(`${t.base}/parts/error-summary`)
          await t.$('[data-testid="static"] a').click()
          await t.page.waitForURL("**#static-name")
          const r = await t.rect("#static-name")
          t.ok(r.y >= 0 && r.bottom <= 900, `필드가 보임 ${r.y}`)
        },
        { context: { javaScriptEnabled: false } }
      ),
      "새로고침하면 요약 없음": async (t) => {
        await t.open()
        await submit(t)
        await t.open()
        t.eq(await t.page.locator(SUM).count(), 0, "없음")
      },
      "긴 글 — 320 · 360에서 넘침 0": async (t) => {
        for (const w of [320, 360]) {
          await t.page.setViewportSize({ width: w, height: 800 })
          await t.open()
          t.eq(await t.overflow(), 0, `${w} 넘침`)
          t.eq(
            await t.page
              .locator('[data-demo="long"] [data-slot="error-summary"]')
              .evaluate((x) => {
                const b = x.getBoundingClientRect()
                return [...x.querySelectorAll("*")].filter(
                  (y) => y.getBoundingClientRect().right > b.right + 0.5
                ).length
              }),
            0,
            `${w} 안쪽`
          )
        }
      },
      "axe — 나온 뒤 네 테마": async (t) => {
        if (t.engine !== "chromium") return
        for (const theme of ["web", "admin"])
          for (const mode of ["light", "dark"]) {
            await t.page.emulateMedia({ colorScheme: mode })
            await t.open({ theme, mode })
            await submit(t)
            t.eq(
              await axe(t.page, '[data-testid="summary"]'),
              "",
              `${theme} ${mode}`
            )
          }
      },
    },
  },
]
