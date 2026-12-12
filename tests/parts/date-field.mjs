// 17 DateField — 명세 17의 테스트 케이스와 유즈케이스 UC-17 · 05 20-15 ~ 18

import {
  DENSITIES,
  THEMES,
  beforeHydration,
  checkStates,
  lefts,
  liveLog,
  liveSaid,
  otherIcuLiterals,
  spyLive,
} from "../input-tools.mjs"
import { axeViolations } from "../axe.mjs"
import { WAIT_MS, hydratedPage } from "../lib.mjs"
import { settle } from "../overlay-lib.mjs"

const segs = (t, id) =>
  t.page.locator(`[data-testid="${id}"] .kui-date-segment`)
/** 필드에 보이는 글 */
const shown = (t, id) =>
  t.page
    .locator(`[data-testid="${id}"] .kui-date-input`)
    .evaluate((x) =>
      [...x.querySelectorAll(".kui-date-segment, .kui-date-literal")]
        .map((y) => y.textContent)
        .join("")
    )
const type = async (t, id, digits) => {
  await segs(t, id).first().focus()
  await t.type(digits, { delay: 10 })
  await t.wait(60)
}
const err = (t, id) =>
  t.page
    .locator(`[data-testid="${id}"] .kui-field-note[data-kind="error"]`)
    .allTextContents()
const trigger = (t, id) =>
  t.page.locator(`[data-testid="${id}"] .kui-date-trigger`)
const panel = (t) => t.page.locator(".kui-date-popover")
/** 패널이 닫히는 모션까지 끝나 문서에서 빠질 때까지 — 닫은 뒤 고정 시간(0.3-0.4초)을 쉬면 부하 · 느린 모션에서 닫히는 패널이 남아 다음 패널과 겹친다 */
const closed = (t) =>
  panel(t).first().waitFor({ state: "detached", timeout: WAIT_MS })
const open = async (t, id) => {
  await trigger(t, id).click()
  await panel(t).waitFor()
  // 들어오는 모션이 끝나고 패널이 제자리에 멈출 때까지(시각을 세지 않는다)
  await settle(t)
  await t.still(".kui-date-popover")
}
const cell = (t, text) =>
  panel(t).locator(
    `.kui-calendar-cell:not([data-outside-month]):text-is("${text}")`
  )
const focusInfo = (t) =>
  t.page.evaluate(() => ({
    type: document.activeElement?.getAttribute("data-type"),
    cls: document.activeElement?.className ?? "",
    text: document.activeElement?.textContent,
    label: document.activeElement?.getAttribute("aria-label") ?? "",
  }))
/** 페이지 안의 중복 id */
const dupes = (t, root = "main") =>
  t.page.evaluate((r) => {
    const n = new Map()
    for (const el of document.querySelectorAll(`${r} [id]`))
      n.set(el.id, (n.get(el.id) ?? 0) + 1)
    return [...n].filter(([, c]) => c > 1).map(([id]) => id)
  }, root)

/** 데모 「날짜 글」 섹션이 낼 글(판정 G9-1 … G9-8 · G19-1 … 4 · 기준 날 2026-12-07) */
const G9_TEXTS = [
  "2026.10.12",
  "10월 12일",
  "10월 12일(월)",
  "2027년 1월 4일(월)",
  "2026년 10월 12일(월)",
  "12월 29일 - 2027년 1월 4일",
  "2026.12.07",
  "2026.12.07 오전 9:05",
  // 짧은 형식(결정 162 G19-1 · 3 · 4)
  "10.12",
  "2025.12.29",
  "11.16 - 11.22",
]

export default {
  slug: "date-field",
  tests: {
    "UC-17-01 2026 · 11 · 25를 이어 침 — 다음 세그먼트로 · 2026.11.25 · 값과 폼은 ISO":
      async (t) => {
        await t.open()
        t.eq(await shown(t, "a"), "연도.월.일", "빈 세그먼트의 자리 표시자")
        await type(t, "a", "20261125")
        t.eq(await shown(t, "a"), "2026.11.25", "보이는 형식")
        const log = (await t.$("@log").textContent()).split("|")
        t.eq(log.at(-1), "2026-11-25", "값")
        await t.$("@submit").click()
        t.eq(await t.$("@sent").textContent(), "2026-11-25", "폼")
      },
    "UC-17-02 0을 채움 · 빈 값과 못 읽는 글은 빈 필드": async (t) => {
      await t.open()
      t.eq(await shown(t, "zero"), "2027.01.04", "0을 채움")
      t.eq(await shown(t, "bad"), "연도.월.일", "못 읽는 글")
      t.eq(await shown(t, "a"), "연도.월.일", "빈 값")
      t.eq(await t.$("@log").textContent(), "", "처음에 알리지 않음")
    },
    "UC-17-03 왼 · 오른은 세그먼트 하나 · 위 · 아래 · Backspace · 셋을 지우면 빈 값 · Enter 제출 0":
      async (t) => {
        await t.open()
        await segs(t, "b").first().focus()
        for (const want of ["month", "day", "day"]) {
          await t.page.keyboard.press("ArrowRight")
          t.eq((await focusInfo(t)).type, want, `오른 ${want}`)
        }
        await t.page.keyboard.press("ArrowLeft")
        t.eq((await focusInfo(t)).type, "month", "왼")
        await t.page.keyboard.press("ArrowUp")
        await t.wait(40)
        t.eq(await t.$("@b-out").textContent(), "2026-12-25", "위")
        await t.page.keyboard.press("ArrowDown")
        await t.wait(40)
        t.eq(await t.$("@b-out").textContent(), "2026-11-25", "아래")
        await t.page.keyboard.press("Enter")
        t.eq(await t.$("@sent").textContent(), "", "Enter 제출 0")
        t.eq(await shown(t, "b"), "2026.11.25", "Enter로 글이 바뀌지 않음")
        for (const i of [2, 1, 0]) {
          await segs(t, "b").nth(i).focus()
          for (let k = 0; k < 4; k++) await t.page.keyboard.press("Backspace")
        }
        await t.wait(60)
        t.eq(await shown(t, "b"), "연도.월.일", "모두 지움")
        t.eq(await t.$("@b-out").textContent(), "", "빈 값")
      },
    '05 20-17 세그먼트 하나를 지우면 값은 "" · 글은 남음 · 낼 때 오류와 포커스 · 채우면 풀림':
      async (t) => {
        await t.open()
        await type(t, "a", "20261125")
        await segs(t, "a").nth(2).focus()
        await t.page.keyboard.press("Backspace")
        await t.page.keyboard.press("Backspace")
        await t.wait(60)
        t.eq(await shown(t, "a"), "2026.11.일", "글 남음")
        t.eq(
          (await t.$("@log").textContent()).split("|").at(-1),
          "",
          "값은 빈 글"
        )
        await t.page.keyboard.press("Tab")
        await t.wait(60)
        t.eq(await shown(t, "a"), "2026.11.일", "떠나도 남음")
        t.eq(await err(t, "a"), [], "떠날 때는 오류 아님")
        await t.$("@submit").click()
        await t.wait(80)
        t.eq(await err(t, "a"), ["날짜를 모두 입력해 주십시오"], "낼 때 오류")
        t.ok(
          (await t.page.evaluate(() =>
            document.activeElement?.closest('[data-testid="a"]')
          )) !== null && (await focusInfo(t)).type === "year",
          "첫 세그먼트에 포커스"
        )
        await segs(t, "a").nth(2).focus()
        await t.type("25")
        await t.wait(60)
        t.eq(await err(t, "a"), [], "풀림")
        t.eq(
          (await t.$("@log").textContent()).split("|").at(-1),
          "2026-11-25",
          "같은 날짜로 채워도 알림"
        )
        // 일부만 남은 글도 밖에서 값을 주면 그 날짜로
        await segs(t, "b").nth(2).focus()
        await t.page.keyboard.press("Backspace")
        await t.page.keyboard.press("Backspace")
        await t.wait(60)
        t.eq(await t.$("@b-out").textContent(), "", "지운 값")
        await t.$("@reset").click()
        t.eq(await shown(t, "b"), "2026.11.25", "밖에서 복원")
      },
    "05 20-16 없는 날짜는 떠날 때 그 달 끝 날로": async (t) => {
      await t.open()
      await type(t, "a", "20260231")
      await t.page.keyboard.press("Tab")
      await t.wait(80)
      t.eq(await shown(t, "a"), "2026.02.28", "맞춤")
      t.eq(
        (await t.$("@log").textContent()).split("|").at(-1),
        "2026-02-28",
        "값"
      )
    },
    "UC-17-04 중복 id 0 · group 하나 · aria-labelledby 하나 · 세그먼트의 역할과 한국어 이름":
      async (t) => {
        await t.open()
        t.eq(await dupes(t), [], "중복 id")
        const g = t.page.locator('[data-testid="a"] [role="group"]')
        t.eq(await g.count(), 1, "group 하나")
        t.eq(
          (await g.getAttribute("aria-labelledby")).split(" ").length,
          1,
          "라벨 하나"
        )
        t.eq(
          await t.page.locator('[data-testid="cal"] [role="group"]').count(),
          1,
          "달력 있는 variant의 group"
        )
        t.eq(
          await segs(t, "a").evaluateAll((x) =>
            x.map((y) => [y.getAttribute("role"), y.getAttribute("aria-label")])
          ),
          [
            ["spinbutton", "년, "],
            ["spinbutton", "월, "],
            ["spinbutton", "일, "],
          ],
          "구획"
        )
        t.ok(
          await t.page
            .getByRole("group", { name: "납품 희망일", exact: true })
            .first()
            .count(),
          "그룹 이름"
        )
        t.ok(
          await t.page.getByRole("group", { name: "라벨 없는 날짜" }).count(),
          "aria-label"
        )
        t.eq(
          await t.page
            .locator(
              '[data-testid="need"] label, [data-testid="need"] .kui-field-label'
            )
            .evaluate((x) => getComputedStyle(x, "::after").content),
          '"*" / ""',
          "별표는 읽지 않음"
        )
      },
    "UC-17-05 달력 — 버튼 24 · 고르면 필드와 값 · 고른 날은 sel + 테두리 + 600":
      async (t) => {
        await t.open({ theme: "web" })
        const b = await trigger(t, "ranged").boundingBox()
        t.eq([b.width, b.height], [24, 24], "버튼 24")
        t.ok(
          await t.page
            .locator('[data-testid="ranged"]')
            .getByRole("button", { name: /^달력 열기/ })
            .count(),
          "이름"
        )
        await open(t, "ranged")
        await cell(t, "25").click()
        await t.wait(300)
        t.eq(await t.$("@ranged-out").textContent(), "2027-01-25", "값")
        t.eq(await shown(t, "ranged"), "2027.01.25", "필드")
        await open(t, "ranged")
        const c = cell(t, "25")
        t.eq(
          await c.evaluate((x) => [
            x.dataset.selected,
            getComputedStyle(x).fontWeight,
            getComputedStyle(x).backgroundColor,
            getComputedStyle(x).borderRadius,
          ]),
          [
            "true",
            "600",
            await t.token("@ranged", "sel"),
            await t
              .$("@ranged")
              .evaluate((x) =>
                getComputedStyle(x).getPropertyValue("--kui-c-r").trim()
              ),
          ],
          "고른 날"
        )
        t.ok(
          (await c.evaluate((x) => getComputedStyle(x).boxShadow)).includes(
            "inset"
          ),
          "안쪽 테두리"
        )
      },
    "UC-17-06 키 — Alt+아래 · 방향키 · PageUp/Down · Home/End · Enter · Esc 뒤 펼침 버튼":
      async (t) => {
        await t.open()
        await segs(t, "cal").first().focus()
        await t.page.keyboard.press("Alt+ArrowDown")
        await panel(t).waitFor()
        await t.wait(250)
        const at = async () =>
          (await focusInfo(t)).label
            .match(/(\d+)월 (\d+)일/)
            ?.slice(1)
            .join("-")
        t.eq(await at(), "11-11", "고른 날에 포커스")
        for (const [k, want] of [
          ["ArrowRight", "11-12"],
          ["ArrowDown", "11-19"],
          ["ArrowLeft", "11-18"],
          ["ArrowUp", "11-11"],
          ["Home", "11-8"],
          ["End", "11-14"],
          ["PageDown", "12-14"],
          ["PageUp", "11-14"],
        ]) {
          await t.page.keyboard.press(k)
          await t.wait(60)
          t.eq(await at(), want, k)
        }
        await t.page.keyboard.press("Enter")
        await t.wait(300)
        t.eq(await shown(t, "cal"), "2026.11.14", "Enter로 고름")
        t.eq(await panel(t).count(), 0, "닫힘")
        await open(t, "cal")
        await t.page.keyboard.press("ArrowRight")
        await t.page.keyboard.press("Escape")
        await t.wait(400)
        t.eq(await panel(t).count(), 0, "Esc로 닫힘")
        t.eq(await shown(t, "cal"), "2026.11.14", "값 그대로")
        t.ok(
          (await focusInfo(t)).cls.includes("kui-date-trigger"),
          `포커스는 펼침 버튼 — ${(await focusInfo(t)).cls}`
        )
      },
    "UC-17-07 기간 — 밖은 못 누름 · 끝 날은 됨 · 도움말 · 친 밖 날짜는 떠날 때 오류":
      async (t) => {
        // 떠날 때 읽기는 SETTLE 150(setTimeout) 뒤 — 쥔 시계로
        await t.openHeld({ theme: "web" })
        t.eq(
          await t.$('[data-testid="ranged"] .kui-field-note').textContent(),
          "2027.01.04 - 2027.02.20 사이에서 선택합니다.",
          "도움말"
        )
        await open(t, "ranged")
        t.eq(
          await cell(t, "3").getAttribute("aria-disabled"),
          "true",
          "밖은 못 누름"
        )
        await cell(t, "4").click()
        await t.wait(300)
        t.eq(await t.$("@ranged-out").textContent(), "2027-01-04", "첫날")
        await spyLive(t, "ranged")
        await type(t, "ranged", "20270301")
        t.eq(await err(t, "ranged"), [], "치는 동안은 오류 아님")
        t.eq(await t.$("@ranged-out").textContent(), "2027-03-01", "값은 앱에")
        await t.page.keyboard.press("Tab")
        await t.page.keyboard.press("Tab")
        await t.tick(400)
        const m = "2027.01.04 - 2027.02.20 사이의 날짜를 입력해 주십시오"
        t.eq(await err(t, "ranged"), [m], "떠나면 오류")
        t.eq(await liveSaid(t), [m], "한 번 읽음")
        t.eq(
          await t.css('[data-testid="ranged"] .kui-box', "border-top-color"),
          await t.token("@ranged", "danger"),
          "테두리"
        )
        t.eq(
          await segs(t, "ranged").first().getAttribute("aria-invalid"),
          "true",
          "aria-invalid"
        )
        await segs(t, "ranged").nth(1).focus()
        await t.page.keyboard.press("ArrowDown")
        await t.wait(60)
        t.eq(await err(t, "ranged"), [], "범위 안이면 바로 풀림")
        t.eq(await dupes(t), [], "중복 id")
      },
    "UC-17-08 상태와 겹침 — 네 테마 × 세 밀도 · 고리는 상자 · 저장 중 값 그대로":
      async (t) => {
        await checkStates(t, [
          "plain",
          "invalid",
          "warning",
          "readonly",
          "disabled",
          "pending",
          "invalid-warning",
          "invalid-readonly",
          "warning-readonly",
          "disabled-invalid",
        ])
        await segs(t, "s-plain").first().focus()
        t.eq(
          [
            await t.css('[data-testid="s-plain"] .kui-box', "outline-width"),
            await t.css('[data-testid="s-plain"] .kui-box', "outline-offset"),
          ],
          ["2px", "-1px"],
          "고리"
        )
        for (const n of ["readonly", "pending"]) {
          await segs(t, `s-${n}`).first().focus()
          await t.page.keyboard.press("ArrowUp")
          await t.type("1999")
          t.eq(await shown(t, `s-${n}`), "2026.11.25", `${n} 값`)
        }
        await t.$('[data-testid="s-plain"] .kui-box').hover()
      },
    "올림은 선만 muted(포커스 없을 때)": async (t) => {
      await t.open({ theme: "web" })
      await t.$('[data-testid="s-plain"] .kui-box').hover()
      t.eq(
        await t.css('[data-testid="s-plain"] .kui-box', "border-top-color"),
        await t.token("@s-plain", "muted"),
        "올림"
      )
    },
    "05 20-20 읽기 전용 · 비활성에서는 달력이 열리지 않음": async (t) => {
      await t.open()
      await trigger(t, "cal-ro").click({ force: true })
      await segs(t, "cal-ro").first().focus()
      await t.page.keyboard.press("Alt+ArrowDown")
      await t.wait(200)
      t.eq(await panel(t).count(), 0, "읽기 전용")
      await trigger(t, "cal-dis").click({ force: true })
      await t.wait(200)
      t.eq(await panel(t).count(), 0, "비활성")
      t.eq(
        await segs(t, "cal-dis").first().getAttribute("tabindex"),
        null,
        "Tab 건너뜀"
      )
    },
    "UC-17-09 필수를 비우고 냄 — 첫 세그먼트 포커스 · 설명 · live 아님": async (
      t
    ) => {
      await t.open()
      await spyLive(t, "need")
      await t.$("@need-go").click()
      await t.wait(400)
      t.eq((await focusInfo(t)).type, "year", "첫 세그먼트")
      t.eq(await err(t, "need"), ["날짜를 선택해 주십시오"], "글")
      const d = await segs(t, "need")
        .first()
        .evaluate((x) =>
          (x.getAttribute("aria-describedby") ?? "")
            .split(" ")
            .map((id) => document.getElementById(id)?.textContent ?? "")
            .join(" ")
        )
      t.ok(d.includes("날짜를 선택해 주십시오"), `설명 ${d}`)
      t.eq(
        await segs(t, "need").first().getAttribute("aria-required"),
        "true",
        "필수"
      )
      t.eq(await liveLog(t), [], "live 없음")
    },
    "UC-17-10 세그먼트 24 × 24 · 필드 높이 · 여백 하나 · 360 · 320에서 필드와 패널이 넘치지 않음":
      async (t) => {
        for (const [d, h, px] of [
          ["compact", 32, "8px"],
          ["regular", 40, "12px"],
          ["roomy", 48, "12px"],
        ]) {
          await t.open({ density: d })
          t.eq((await t.rect('[data-testid="b"] .kui-box')).h, h, `${d} 높이`)
          t.eq(
            await t.css('[data-testid="b"] .kui-box', "padding-left"),
            px,
            `${d} 여백`
          )
          for (const r of await segs(t, "b").evaluateAll((x) =>
            x.map((y) => {
              const b = y.getBoundingClientRect()
              return [b.width, b.height]
            })
          ))
            t.ok(r[0] >= 24 && r[1] >= 24, `${d} 세그먼트 ${r}`)
          const l = await lefts(t, "a")
          t.near(l.note, l.text, 0.01, `${d} 아래 글의 왼쪽`)
          const first = (await segs(t, "a").first().boundingBox()).x
          t.near(first, l.text, 0.01, `${d} 세그먼트 글의 왼쪽`)
        }
        for (const w of [360, 320])
          for (const density of DENSITIES) {
            await t.page.setViewportSize({ width: w, height: 900 })
            await t.open({ density })
            t.eq(await t.overflow(), 0, `${w} ${density} 넘침`)
            await open(t, "cal")
            const p = await t.box(panel(t))
            t.ok(p.x >= 0 && p.x + p.width <= w, `${w} ${density} 패널`)
            t.eq(await t.overflow(), 0, `${w} ${density} 패널 넘침`)
            t.ok(
              await panel(t).evaluate(
                (x) => x.scrollWidth <= x.clientWidth + 1
              ),
              `${w} ${density} 패널 안 가로 스크롤`
            )
            const c = await cell(t, "15").boundingBox()
            t.ok(c.width >= 24 && c.height >= 24, `${w} ${density} 날짜 24`)
          }
      },
    "05 20-15 점 뒤가 벌어지지 않음 · 세그먼트끼리 겹치지 않음": async (t) => {
      for (const density of DENSITIES) {
        await t.open({ density })
        const r = await segs(t, "b").evaluateAll((x) =>
          x.map((y) => {
            const g = document.createRange()
            g.selectNodeContents(y)
            const b = y.getBoundingClientRect()
            return {
              l: b.left,
              r: b.right,
              text: g.getBoundingClientRect().left,
            }
          })
        )
        const dots = await t.page
          .locator('[data-testid="b"] .kui-date-literal')
          .evaluateAll((x) =>
            x.map((y) => {
              const g = document.createRange()
              g.selectNodeContents(y)
              return g.getBoundingClientRect().right
            })
          )
        t.eq(dots.length, 2, "점 둘(끝 점 없음)")
        for (const i of [1, 2]) {
          t.ok(r[i].l >= r[i - 1].r - 0.01, `${density} 세그먼트 ${i} 겹침`)
          t.ok(
            r[i].text - dots[i - 1] <= 4,
            `${density} 점 ${i} 뒤 ${r[i].text - dots[i - 1]}`
          )
        }
      }
    },
    "열린 달력 — axe 0(네 테마 × 세 밀도 · 고른 날 · 오늘 · 막힌 날)": async (
      t
    ) => {
      if (t.engine !== "chromium") return // 색 대비는 공통 테스트와 같은 크롬에서
      for (const th of THEMES)
        for (const density of DENSITIES) {
          await t.open({ ...th, density })
          for (const id of ["ranged", "empty"]) {
            await open(t, id)
            const v = (
              await axeViolations(t.page, { root: ".kui-date-popover" })
            ).map((y) => `${y.id} ${y.target} ${y.why}`)
            t.eq(v, [], `${th.theme}-${th.mode} ${density} ${id}`)
            await t.page.keyboard.press("Escape")
            await closed(t)
          }
        }
    },
    "UC-17-11 넉넉 스코프 · 다크에서 연 달력이 그 밀도와 다크 · 패널 radius":
      async (t) => {
        await t.open({ mode: "dark", theme: "web" })
        await open(t, "roomy")
        t.eq(
          await panel(t).evaluate((x) => [
            x.dataset.density,
            x.dataset.theme,
            getComputedStyle(x).paddingTop,
            getComputedStyle(x.querySelector(".kui-calendar-cell")).fontSize,
          ]),
          ["roomy", "dark", "24px", "16px"],
          "넉넉 · 다크"
        )
        t.eq(
          await panel(t).evaluate((x) => [
            getComputedStyle(x).borderRadius,
            getComputedStyle(x).backgroundColor,
          ]),
          await panel(t).evaluate((x) => {
            const i = document.createElement("i")
            i.style.color = "var(--overlay)"
            x.append(i)
            const v = [
              getComputedStyle(x).getPropertyValue("--kui-card-r").trim(),
              getComputedStyle(i).color,
            ]
            i.remove()
            return v
          }),
          "radius · 바탕"
        )
        t.ok(
          (await panel(t).evaluate((x) => getComputedStyle(x).boxShadow)) !==
            "none",
          "그림자"
        )
      },
    "UC-17-12 펼침 버튼을 빠르게 두 번 · 바깥 클릭 — 패널은 하나, 값 그대로":
      async (t) => {
        await t.open()
        await open(t, "cal")
        t.eq(await panel(t).count(), 1, "하나")
        const b = await trigger(t, "cal").boundingBox()
        await t.page.mouse.click(b.x + 12, b.y + 12)
        await closed(t)
        t.eq(await panel(t).count(), 0, "두 번째 누름에 닫힘")
        // 시계무관: 「많아야 하나」만 검사한다 — 두 클릭 사이가 어떻든 패널은 0이나 1
        await t.dbl(trigger(t, "cal"), { force: true })
        await t.wait(400)
        t.ok((await panel(t).count()) <= 1, "많아야 하나")
        if (!(await panel(t).count())) await open(t, "cal")
        await t.page.mouse.click(1270, 10)
        await closed(t)
        t.eq(await panel(t).count(), 0, "바깥")
        t.eq(await shown(t, "cal"), "2026.11.11", "값")
      },
    "UC-17-12 · 결정 188 펼침 버튼 더블클릭 — 패널은 열린 채 하나": async (
      t
    ) => {
      // 쥔 시계 — 두 클릭 사이 performance.now가 0이라 부하에서도 같은 더블클릭. 두 번째 클릭은 패널 바깥 막에 떨어져 삼켜진다
      await t.openHeld()
      await hydratedPage(t.page)
      await t.dbl(trigger(t, "cal"))
      await panel(t).waitFor()
      // 닫히는 패널도 모션이 끝날 때까지 문서에 있다 — 들고 나는 모션이 다 끝난 뒤 센다
      await settle(t)
      t.eq(await panel(t).count(), 1, "열린 채 하나")
    },
    "UC-17-13 · 05 20-18 시간대 — 값은 밀리지 않음 · 오늘은 Asia/Seoul · 자정을 넘기면 다시 열 때 바뀜":
      Object.assign(
        async (t) => {
          // 서울은 2026.11.25 23:59, 뉴욕은 같은 날 아침
          await t.page.clock.setFixedTime(new Date("2026-11-25T14:59:00Z"))
          await t.open({ theme: "web" })
          t.eq(await shown(t, "b"), "2026.11.25", "값 그대로")
          const today = async () => {
            const c = panel(t).locator('.kui-calendar-cell[data-today="true"]')
            return [await c.count(), await c.first().textContent()]
          }
          const openTicking = async (id) => {
            await trigger(t, id).click()
            await panel(t).waitFor()
            await settle(t)
          }
          await openTicking("empty")
          t.eq(await today(), [1, "25"], "오늘")
          t.ok(
            (await cell(t, "25").getAttribute("aria-label")).startsWith(
              "오늘, "
            ),
            "읽는 글"
          )
          t.ok(
            (
              await cell(t, "25").evaluate((x) => getComputedStyle(x).boxShadow)
            ).includes("inset"),
            "오늘은 테두리"
          )
          await t.page.keyboard.press("Escape")
          await closed(t)
          await t.page.clock.setFixedTime(new Date("2026-11-25T15:01:00Z"))
          await openTicking("empty")
          t.eq(await today(), [1, "26"], "자정 뒤 다시 열면")
          t.eq(
            await panel(t)
              .locator('.kui-calendar-cell[aria-label^="오늘, "]')
              .count(),
            1,
            "읽는 오늘도 하나"
          )
          t.ok(
            (await cell(t, "26").getAttribute("aria-label")).startsWith(
              "오늘, "
            ),
            "읽는 글도 26"
          )
          await t.page.keyboard.press("Escape")
          await closed(t)
          await openTicking("future")
          t.ok(
            (
              await panel(t).locator(".kui-calendar-title").textContent()
            ).includes("2027년 3월"),
            "범위 안 첫 달"
          )
        },
        { context: { timezoneId: "America/New_York" } }
      ),
    "강제 색상 — 고른 날은 테두리로 갈림 · 지금 세그먼트가 보임": Object.assign(
      async (t) => {
        if (t.engine === "webkit") return
        await t.open()
        await open(t, "cal")
        t.eq(
          await cell(t, "11").evaluate((x) => [
            getComputedStyle(x).outlineStyle,
            getComputedStyle(x).outlineWidth,
            getComputedStyle(x).fontWeight,
          ]),
          ["solid", "2px", "600"],
          "고른 날"
        )
        await t.page.keyboard.press("Escape")
        await closed(t)
        await segs(t, "b").first().focus()
        t.eq(
          await segs(t, "b")
            .first()
            .evaluate((x) => getComputedStyle(x).outlineStyle),
          "solid",
          "지금 세그먼트"
        )
      },
      { context: { forcedColors: "active" } }
    ),
    "동작 줄이기 — 달력을 여닫는 모션 없음": Object.assign(
      async (t) => {
        await t.open()
        await trigger(t, "cal").click()
        await panel(t).waitFor()
        t.ok(
          await panel(t).evaluate(
            (x) => parseFloat(getComputedStyle(x).animationDuration) < 0.02
          ),
          "모션"
        )
      },
      { context: { reducedMotion: "reduce" } }
    ),
    "05 20-5 하이드레이션 전에는 세그먼트가 편집되지 않음 · 모양은 그대로":
      async (t) => {
        await beforeHydration(t, "date-field", async () => {
          t.eq(
            await segs(t, "early").evaluateAll((x) =>
              x.map((y) => y.getAttribute("contenteditable"))
            ),
            ["false", "false", "false"],
            "편집 안 됨"
          )
          await segs(t, "early").first().focus()
          await t.type("1999")
          t.eq(await shown(t, "early"), "연도.월.일", "키가 안 듦")
          t.eq(
            await t.css('[data-testid="early"] .kui-box', "background-color"),
            await t.css('[data-testid="s-plain"] .kui-box', "background-color"),
            "모양"
          )
        })
        await type(t, "early", "20261125")
        t.eq(await shown(t, "early"), "2026.11.25", "붙은 뒤에는 됨")
      },
    "누락 기능 G9 날짜 글 — 형식 셋 · 요일 괄호 앞 붙임 · 다른 해만 연도 · 시각이 든 값(서울) · 12시간 · 서버 HTML = 하이드레이션 후(브라우저에 CLDR 49 「/」를 심음)":
      async (t) => {
        const texts = () =>
          t.page
            .locator('[data-testid="date-text"] .kui-detail-text')
            .allTextContents()
        await otherIcuLiterals(t)
        let early = []
        await beforeHydration(t, "date-field", async () => {
          early = await texts()
        })
        const after = await texts()
        t.eq(after, G9_TEXTS, "판정 형식")
        t.eq(early, after, "서버 HTML과 붙은 뒤가 같음")
      },
    "누락 기능 G9 날짜 글 — 360에서 넘침 0": async (t) => {
      await t.page.setViewportSize({ width: 360, height: 800 })
      await t.open()
      t.eq(await t.overflow(), 0, "넘침")
    },
    "한글 자판으로 쳐도 글이 깨지지 않음": async (t) => {
      await t.open()
      await segs(t, "b").first().focus()
      await t.page.keyboard.insertText("ㅁ")
      await t.wait(40)
      t.eq(await shown(t, "b"), "2026.11.25", "그대로")
    },
    "05 여쭘-2 런타임 ICU 구분자와 상관없이 2026.11.25(브라우저에 CLDR 49 「/」를 심음 — 서버 HTML과 첫 렌더가 같음)":
      async (t) => {
        await otherIcuLiterals(t)
        await t.open()
        t.eq(await shown(t, "zero"), "2027.01.04", "값 있는 필드")
        t.eq(await shown(t, "a"), "연도.월.일", "빈 세그먼트의 자리 표시자")
        await type(t, "a", "20261125")
        t.eq(await shown(t, "a"), "2026.11.25", "친 뒤")
      },
  },
}
