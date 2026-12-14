// 26 TimeField — 명세 26의 테스트(17의 앞 넷 + 오전/오후)과 유즈케이스 UC-26
import { axe } from "../axe.mjs"
import {
  beforeHydration,
  checkStates,
  lefts,
  liveLog,
  otherIcuDayPeriod,
  otherIcuLiterals,
  spyLive,
} from "../input-tools.mjs"
import { setLook } from "../lib.mjs"

const segs = (t, id) =>
  t.page.locator(`[data-testid="${id}"] .kui-date-segment`)
const shown = (t, id) =>
  t.page
    .locator(`[data-testid="${id}"] .kui-date-input`)
    .evaluate((x) =>
      [...x.querySelectorAll(".kui-date-segment, .kui-date-literal")]
        .map((y) => y.textContent.replace("\u00a0", " "))
        .join("")
    )
const err = (t, id) =>
  t.page
    .locator(`[data-testid="${id}"] .kui-field-note[data-kind="error"]`)
    .allTextContents()
/** 오전/오후는 화살표로, 시 · 분은 숫자로 */
const put = async (t, id, isPm, digits) => {
  await segs(t, id).first().focus()
  await t.page.keyboard.press(isPm ? "ArrowUp" : "ArrowDown")
  await t.wait(30)
  if ((await segs(t, id).first().textContent()) !== (isPm ? "오후" : "오전"))
    await t.page.keyboard.press("ArrowUp")
  await t.page.keyboard.press("ArrowRight")
  await t.type(digits, { delay: 10 })
  await t.wait(60)
}
const kind = (t) =>
  t.page.evaluate(() => document.activeElement?.getAttribute("data-type"))
/** 필드 옆 「오전 | 오후」(W2 D2 26 · 결정 104 ①) */
const period = (t, id) =>
  t.page.locator(`[data-testid="${id}"] [data-slot="time-period"]`)
const radio = (t, id, name) =>
  period(t, id).getByRole("radio", { name, exact: true })
const checked = (t, id) =>
  period(t, id)
    .getByRole("radio")
    .evaluateAll((x) =>
      x
        .filter((y) => y.getAttribute("aria-checked") === "true")
        .map((y) => y.textContent)
    )
const tab = (t, shift = "") =>
  t.page.keyboard.press(`${shift}${t.engine === "webkit" ? "Alt+Tab" : "Tab"}`)
const focused = (t) =>
  t.page.evaluate(() => [
    document.activeElement?.getAttribute("role"),
    document.activeElement?.textContent,
    document.activeElement?.closest("[data-testid]")?.dataset.testid,
  ])

export default {
  slug: "time-field",
  tests: {
    "UC-26-01 오후 2시 30분 — 보이는 형식 · 값 14:30 · 폼": async (t) => {
      await t.open()
      await put(t, "a", true, "230")
      t.eq(await shown(t, "a"), "오후 2:30", "보이는 형식")
      t.eq((await t.$("@log").textContent()).split("|").at(-1), "14:30", "값")
      await t.$("@submit").click()
      t.eq(await t.$("@sent").textContent(), "14:30", "폼")
    },
    "UC-26-02 00:00 · 12:00 · 23:59 · 못 읽는 글은 빈 필드": async (t) => {
      await t.open()
      for (const [v, s] of [
        ["00:00", "오전 12:00"],
        ["12:00", "오후 12:00"],
        ["23:59", "오후 11:59"],
        ["14:30:20", "오후 2:30"],
      ])
        t.eq(await shown(t, `v-${v}`), s, v)
      t.eq(await shown(t, "b"), "오전 9:05", "9:05")
      const blank = await shown(t, "a")
      t.eq(await shown(t, "v-25:99"), blank, "못 읽는 글")
      t.eq(
        await segs(t, "v-25:99").evaluateAll((x) =>
          x.every((y) => y.dataset.placeholder === "true")
        ),
        true,
        "빈 세그먼트"
      )
      t.eq(await t.$("@log").textContent(), "", "처음에 알리지 않음")
    },
    "UC-26-03 왼 · 오른은 세그먼트 하나 · 오전/오후를 바꾸면 09:05 → 21:05 · 위 · 아래 · Backspace · Enter 제출 0":
      async (t) => {
        await t.open()
        await segs(t, "b").first().focus()
        await t.page.keyboard.press("ArrowUp")
        await t.wait(40)
        t.eq(await t.$("@b-out").textContent(), "21:05", "오후로")
        await t.page.keyboard.press("ArrowDown")
        await t.wait(40)
        t.eq(await t.$("@b-out").textContent(), "09:05", "오전으로")
        for (const want of ["hour", "minute", "minute"]) {
          await t.page.keyboard.press("ArrowRight")
          t.eq(await kind(t), want, want)
        }
        await t.page.keyboard.press("ArrowUp")
        await t.wait(40)
        t.eq(await t.$("@b-out").textContent(), "09:06", "분 위")
        await t.page.keyboard.press("Enter")
        t.eq(await t.$("@sent").textContent(), "", "Enter 제출 0")
        await t.page.keyboard.press("ArrowLeft")
        t.eq(await kind(t), "hour", "왼")
        await t.page.keyboard.press("Backspace")
        await t.wait(60)
        t.eq(
          await t.$("@b-out").textContent(),
          "",
          "세그먼트 하나를 지우면 값 빔"
        )
        t.ok((await shown(t, "b")).startsWith("오전"), "글은 남음")
        await t.$("@submit").click()
        await t.wait(80)
        t.eq(await err(t, "b"), ["시각을 모두 입력해 주십시오"], "낼 때 오류")
        await segs(t, "b").nth(1).focus()
        await t.type("9")
        await t.wait(60)
        t.eq(await t.$("@b-out").textContent(), "09:06", "채우면 풀림")
        t.eq(await err(t, "b"), [], "오류 없음")
        await segs(t, "b").nth(1).focus()
        await t.page.keyboard.press("Backspace")
        await t.wait(60)
        await t.$("@reset").click()
        t.eq(await shown(t, "b"), "오전 9:05", "밖에서 복원")
      },
    "W2 D2 26 필드 옆 「오전 | 오후」 — radiogroup 이름 · 고른 항목 = 세그먼트 글 · 필드와 같은 높이 · 사이 8 · 필드 오른쪽 · 세 밀도":
      async (t) => {
        for (const [d, h] of [
          ["compact", 32],
          ["regular", 40],
          ["roomy", 48],
        ]) {
          await t.open({ density: d })
          t.eq(
            await t.page
              .locator('[data-testid="b"] [role="radiogroup"]')
              .getAttribute("aria-label"),
            "오전 · 오후",
            `${d} 이름`
          )
          t.eq(
            await period(t, "b").getByRole("radio").allTextContents(),
            ["오전", "오후"],
            `${d} 둘`
          )
          t.eq(await checked(t, "b"), ["오전"], `${d} 오전 9:05 — 오전 고름`)
          t.eq(await checked(t, "v-23:59"), ["오후"], `${d} 23:59 — 오후 고름`)
          t.eq(await checked(t, "a"), [], `${d} 빈 필드 — 고른 것 없음`)
          const box = await t.rect('[data-testid="b"] .kui-date-box')
          const p = await t.rect('[data-testid="b"] [data-slot="time-period"]')
          t.near(p.h, h, 0.5, `${d} 높이 = 필드`)
          t.near(p.y, box.y, 0.5, `${d} 위 맞춤`)
          t.near(p.x - box.right, 8, 0.5, `${d} 필드 오른쪽 8`)
        }
      },
    "W2 D2 26 「오전 | 오후」를 누르면 바뀜 — 09:05 → 21:05 → 09:05 · 세그먼트 글도 · 빈 필드는 오전/오후 세그먼트만 채움(값 빔) · 폼에 따로 나가지 않음":
      async (t) => {
        await t.open()
        await radio(t, "b", "오후").click()
        await t.page.waitForFunction(
          () =>
            document.querySelector('[data-testid="b-out"]').textContent ===
            "21:05"
        )
        t.eq(await shown(t, "b"), "오후 9:05", "세그먼트 글")
        t.eq(await checked(t, "b"), ["오후"], "오후 고름")
        await radio(t, "b", "오전").click()
        await t.page.waitForFunction(
          () =>
            document.querySelector('[data-testid="b-out"]').textContent ===
            "09:05"
        )
        t.eq(await checked(t, "b"), ["오전"], "오전 고름")
        await radio(t, "a", "오후").click()
        await t.page.waitForFunction(
          () =>
            document.querySelector('[data-testid="a"] .kui-date-segment')
              ?.textContent === "오후"
        )
        t.eq(await checked(t, "a"), ["오후"], "빈 필드 — 오후 고름")
        t.eq(
          await t.$("@log").textContent(),
          "",
          "시 · 분이 비어 값은 빔(알리지 않음)"
        )
        await segs(t, "a").nth(1).focus()
        await t.type("230", { delay: 10 })
        await t.page.waitForFunction(() =>
          document
            .querySelector('[data-testid="log"]')
            .textContent.endsWith("14:30")
        )
        await t.$("@submit").click()
        t.eq(await t.$("@sent").textContent(), "14:30", "폼에는 시각 하나")
      },
    "W2 D2 26 「오전 | 오후」 키보드 — APG radio: Tab은 고른 항목에 한 번 · 방향키는 옮기며 고름(끝에서 돌아감) · Space · 세그먼트 방향키도 그대로":
      async (t) => {
        await t.open()
        await segs(t, "b").last().focus()
        await tab(t)
        t.eq(await focused(t), ["radio", "오전", "b"], "Tab — 고른 항목(오전)")
        await t.page.keyboard.press("ArrowRight")
        await t.page.waitForFunction(
          () =>
            document.querySelector('[data-testid="b-out"]').textContent ===
            "21:05"
        )
        t.eq(
          await focused(t),
          ["radio", "오후", "b"],
          "오른쪽 — 오후로 옮기며 고름"
        )
        await t.page.keyboard.press("ArrowRight")
        await t.page.waitForFunction(
          () =>
            document.querySelector('[data-testid="b-out"]').textContent ===
            "09:05"
        )
        t.eq(await focused(t), ["radio", "오전", "b"], "끝에서 돌아감")
        await t.page.keyboard.press("ArrowUp")
        await t.page.waitForFunction(
          () =>
            document.querySelector('[data-testid="b-out"]').textContent ===
            "21:05"
        )
        await t.page.keyboard.press("ArrowDown")
        await t.page.waitForFunction(
          () =>
            document.querySelector('[data-testid="b-out"]').textContent ===
            "09:05"
        )
        await tab(t)
        t.ok(
          (await focused(t))[2] !== "b",
          "Tab 한 번에 그룹을 나감(항목마다 멈추지 않음)"
        )
        await tab(t, "Shift+")
        t.eq(
          await focused(t),
          ["radio", "오전", "b"],
          "Shift+Tab — 고른 항목으로 돌아옴"
        )
        await tab(t, "Shift+")
        t.eq(await kind(t), "minute", "Shift+Tab — 분 세그먼트")
        // 빈 필드: Tab이 첫 칸(오전)에 오고 Space로 고름
        await segs(t, "a").last().focus()
        await tab(t)
        t.eq(await focused(t), ["radio", "오전", "a"], "빈 필드 — 첫 항목")
        await t.page.keyboard.press("Space")
        await t.page.waitForFunction(
          () =>
            document.querySelector('[data-testid="a"] .kui-date-segment')
              ?.textContent === "오전"
        )
        t.eq(await checked(t, "a"), ["오전"], "Space — 고름")
        // 세그먼트의 방향키도 그대로 — 나눔 버튼이 따라옴
        await segs(t, "b").first().focus()
        await t.page.keyboard.press("ArrowUp")
        await t.page.waitForFunction(
          () =>
            document.querySelector('[data-testid="b-out"]').textContent ===
            "21:05"
        )
        t.eq(
          await checked(t, "b"),
          ["오후"],
          "세그먼트 방향키 → 나눔 버튼도 오후"
        )
      },
    "W2 D2 26 axe — 「오전 | 오후」가 붙은 쪽 네 테마(radiogroup · radio 이름 · 대비)":
      async (t) => {
        if (t.engine !== "chromium") return
        for (const theme of ["web", "admin"])
          for (const mode of ["light", "dark"]) {
            await t.page.emulateMedia({ colorScheme: mode })
            await t.open({ theme, mode })
            t.eq(await axe(t.page), "", `${theme} ${mode}`)
          }
      },
    "W2 D2 26 24시간제 필드에는 「오전 | 오후」가 없음 — 세그먼트 시 · 분":
      async (t) => {
        await t.open()
        t.eq(await period(t, "h24").count(), 0, "나눔 버튼 없음")
        t.eq(
          await segs(t, "h24").evaluateAll((x) => x.map((y) => y.dataset.type)),
          ["hour", "minute"],
          "구획"
        )
        t.eq(await shown(t, "h24"), "21:05", "24시간 글")
      },
    "W2 D2 26 읽기 전용 · 저장 중 · 비활성 — 눌러도 그대로 · aria-readonly · aria-disabled":
      async (t) => {
        await t.open()
        for (const n of ["readonly", "pending"]) {
          const g = t.page.locator(`[data-testid="s-${n}"] [role="radiogroup"]`)
          t.eq(
            await g.getAttribute("aria-readonly"),
            "true",
            `${n} aria-readonly`
          )
          await radio(t, `s-${n}`, "오전").click()
          t.eq(await shown(t, `s-${n}`), "오후 2:30", `${n} 그대로`)
        }
        const g = t.page.locator(
          '[data-testid="s-disabled"] [role="radiogroup"]'
        )
        t.eq(
          await g.getAttribute("aria-disabled"),
          "true",
          "비활성 aria-disabled"
        )
        t.eq(
          await radio(t, "s-disabled", "오전").isDisabled(),
          true,
          "비활성 버튼"
        )
      },
    "UC-26-04 세그먼트 셋이 spinbutton · 그룹 이름 · 중복 id 0 · group 하나 · 숨긴 방향 글자 없음":
      async (t) => {
        await t.open()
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
          await t.page.locator('[data-testid="a"] [role="group"]').count(),
          1,
          "group"
        )
        t.eq(
          await segs(t, "a").evaluateAll((x) =>
            x.map((y) => [y.getAttribute("role"), y.dataset.type])
          ),
          [
            ["spinbutton", "dayPeriod"],
            ["spinbutton", "hour"],
            ["spinbutton", "minute"],
          ],
          "구획"
        )
        t.ok(
          await t.page
            .getByRole("group", { name: "방문 시각", exact: true })
            .count(),
          "그룹 이름"
        )
        t.ok(
          !/[\u2066-\u2069]/.test(await t.$("@a").textContent()),
          "감춘 방향 글자"
        )
        t.ok(
          (
            await segs(t, "a").evaluateAll((x) =>
              x.map((y) => y.getAttribute("aria-label"))
            )
          ).every((x) => !/[\u2066-\u2069]/.test(x)),
          "이름에도 없음"
        )
      },
    "UC-26-05 09:00 · 18:00은 됨 · 08:59 · 18:01은 떠날 때 오류": async (t) => {
      await t.open({ theme: "web" })
      for (const [pm, d, out, bad] of [
        [false, "900", "09:00", false],
        [true, "600", "18:00", false],
        [false, "859", "08:59", true],
        [true, "601", "18:01", true],
      ]) {
        await put(t, "ranged", pm, d)
        t.eq(await t.$("@ranged-out").textContent(), out, `${out} 값`)
        await t.page.keyboard.press("Tab")
        await t.wait(80)
        t.eq(
          await err(t, "ranged"),
          bad ? ["오전 9:00 - 오후 6:00 사이의 시각을 입력해 주십시오"] : [],
          `${out} 오류`
        )
        t.eq(
          await segs(t, "ranged").first().getAttribute("aria-invalid"),
          bad ? "true" : null,
          `${out} invalid`
        )
      }
      t.eq(
        await t.css('[data-testid="ranged"] .kui-box', "border-top-color"),
        await t.token("@ranged", "danger"),
        "테두리"
      )
    },
    "UC-26-06 상태와 겹침 — 네 테마 × 세 밀도 · 저장 중 값 그대로": async (
      t
    ) => {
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
      for (const n of ["readonly", "pending"]) {
        await segs(t, `s-${n}`).first().focus()
        await t.page.keyboard.press("ArrowUp")
        t.eq(await shown(t, `s-${n}`), "오후 2:30", `${n} 값`)
      }
    },
    "UC-26-07 필수를 비우고 냄 — 첫 세그먼트 포커스 · 오류 글 한 번": async (
      t
    ) => {
      await t.open()
      await spyLive(t, "need")
      await t.$("@need-go").click()
      await t.wait(400)
      t.eq(await kind(t), "dayPeriod", "첫 세그먼트")
      t.eq(await err(t, "need"), ["시각을 입력해 주십시오"], "글")
      t.eq(await liveLog(t), [], "live 없음")
    },
    "UC-26-08 세그먼트 24 × 24 · 필드 높이 · 아래 글 맞춤 · 360 · 320 넘침 0":
      async (t) => {
        for (const [d, h] of [
          ["compact", 32],
          ["regular", 40],
          ["roomy", 48],
        ]) {
          await t.open({ density: d })
          t.eq((await t.rect('[data-testid="b"] .kui-box')).h, h, `${d} 높이`)
          for (const r of await segs(t, "b").evaluateAll((x) =>
            x.map((y) => {
              const b = y.getBoundingClientRect()
              return [b.width, b.height]
            })
          ))
            t.ok(r[0] >= 24 && r[1] >= 24, `${d} 세그먼트 ${r}`)
          const l = await lefts(t, "a")
          t.near(l.note, l.text, 0.01, `${d} 아래 글`)
          t.near(
            (await segs(t, "a").first().boundingBox()).x,
            l.text,
            0.01,
            `${d} 세그먼트`
          )
        }
        for (const w of [360, 320]) {
          await t.page.setViewportSize({ width: w, height: 800 })
          await t.open()
          t.eq(await t.overflow(), 0, `${w} 넘침`)
        }
      },
    "UC-26-09 시간대 · 서머타임에 밀리지 않음 · 영어 브라우저에서도 오전/오후":
      Object.assign(
        async (t) => {
          // 뉴욕의 서머타임 시작 날 새벽 2시 30분은 없다
          await t.page.clock.setFixedTime(new Date("2026-03-08T06:30:00Z"))
          await t.open()
          t.eq(await shown(t, "b"), "오전 9:05", "값")
          await put(t, "a", false, "230")
          t.eq(
            (await t.$("@log").textContent()).split("|").at(-1),
            "02:30",
            "없는 시각도 글 그대로"
          )
        },
        { context: { timezoneId: "America/New_York", locale: "en-US" } }
      ),
    "UC-26-10 밀도 · 다크를 바꿔도 값 · 강제 색상에서 지금 세그먼트": async (
      t
    ) => {
      await t.open()
      await segs(t, "b").first().focus()
      await setLook(
        t.page,
        { density: "roomy", theme: "dark" },
        { on: ".kui-scope" }
      )
      t.eq(await shown(t, "b"), "오전 9:05", "값")
      if (t.engine === "webkit") return
      await t.page.emulateMedia({ forcedColors: "active" })
      t.eq(
        await segs(t, "b")
          .first()
          .evaluate((x) => getComputedStyle(x).outlineStyle),
        "solid",
        "지금 세그먼트"
      )
    },
    "05 20-5 하이드레이션 전에는 세그먼트가 편집되지 않음": async (t) => {
      await beforeHydration(t, "time-field", async () => {
        t.eq(
          await segs(t, "early").evaluateAll((x) =>
            x.map((y) => y.getAttribute("contenteditable"))
          ),
          ["false", "false", "false"],
          "편집 안 됨"
        )
      })
      await put(t, "early", false, "905")
      t.eq(await shown(t, "early"), "오전 9:05", "붙은 뒤")
    },
    "05 15 런타임 ICU 구분자와 상관없이 오전 9:05(브라우저에 「/」를 심음 — 서버 HTML과 첫 렌더가 같음)":
      async (t) => {
        await otherIcuLiterals(t)
        await t.open()
        t.eq(await shown(t, "b"), "오전 9:05", "값 있는 필드")
        await put(t, "a", true, "230")
        t.eq(await shown(t, "a"), "오후 2:30", "친 뒤")
      },
    "05 15 런타임 ICU 오전/오후 글과 상관없이(브라우저에 「AM · PM」을 심음 — 리눅스 기계 리눅스 웹킷) — 보이는 형식 · 읽는 글 · 「오」 치기 · 붙이기 오류 0":
      async (t) => {
        await otherIcuDayPeriod(t)
        await t.open()
        // 심은 것이 걸렸는가 — 브라우저 Intl이 「PM」을 낸다
        t.ok(
          /PM/.test(
            await t.page.evaluate(() =>
              new Intl.DateTimeFormat("ko-KR", {
                hour: "numeric",
                minute: "2-digit",
                timeZone: "UTC",
              }).format(Date.UTC(2026, 0, 1, 14, 30))
            )
          ),
          "심음"
        )
        t.eq(await shown(t, "b"), "오전 9:05", "값 있는 필드")
        t.eq(
          await segs(t, "b").evaluateAll((x) =>
            x.slice(0, 2).map((y) => y.getAttribute("aria-valuetext"))
          ),
          ["오전", "오전 9시"],
          "읽는 글(오전/오후 · 시)"
        )
        await put(t, "a", true, "230")
        t.eq(await shown(t, "a"), "오후 2:30", "친 뒤")
        t.eq((await t.$("@log").textContent()).split("|").at(-1), "14:30", "값")
        t.eq(
          await segs(t, "a")
            .first()
            .evaluate((x) => x.getAttribute("aria-valuetext")),
          "오후",
          "친 뒤 읽는 글"
        )
        // 오전/오후 세그먼트에 「오」 — 엔진의 글(AM · PM)과 상관없이 오전(react-aria의 한국어 동작과 같음)
        await segs(t, "a").first().focus()
        await t.type("오")
        t.eq(await shown(t, "a"), "오전 2:30", "「오」 치기")
      },
  },
}
