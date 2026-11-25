// 26 TimeField — 명세 26의 시험 줄(17의 앞 넷 + 오전/오후)과 유즈케이스 UC-26
import {
  beforeHydration,
  checkStates,
  lefts,
  liveLog,
  spyLive,
} from "../input-tools.mjs"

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
  await t.page.keyboard.type(digits, { delay: 10 })
  await t.wait(60)
}
const kind = (t) =>
  t.page.evaluate(() => document.activeElement?.getAttribute("data-type"))

export default {
  slug: "time-field",
  tests: {
    "UC-26-01 오후 2시 30분 — 보이는 꼴 · 값 14:30 · 폼": async (t) => {
      await t.open()
      await put(t, "a", true, "230")
      t.eq(await shown(t, "a"), "오후 2:30", "보이는 꼴")
      t.eq((await t.$("@log").textContent()).split("|").at(-1), "14:30", "값")
      await t.$("@submit").click()
      t.eq(await t.$("@sent").textContent(), "14:30", "폼")
    },
    "UC-26-02 00:00 · 12:00 · 23:59 · 못 읽는 글은 빈 칸": async (t) => {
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
        "빈 구획"
      )
      t.eq(await t.$("@log").textContent(), "", "처음에 알리지 않음")
    },
    "UC-26-03 왼 · 오른은 구획 하나 · 오전/오후를 바꾸면 09:05 → 21:05 · 위 · 아래 · Backspace · Enter 제출 0":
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
        t.eq(await t.$("@b-out").textContent(), "", "구획 하나를 지우면 값 빔")
        t.ok((await shown(t, "b")).startsWith("오전"), "글은 남음")
        await t.$("@submit").click()
        await t.wait(80)
        t.eq(await err(t, "b"), ["시각을 모두 입력해 주십시오"], "낼 때 오류")
        await segs(t, "b").nth(1).focus()
        await t.page.keyboard.type("9")
        await t.wait(60)
        t.eq(await t.$("@b-out").textContent(), "09:06", "채우면 풀림")
        t.eq(await err(t, "b"), [], "오류 없음")
        await segs(t, "b").nth(1).focus()
        await t.page.keyboard.press("Backspace")
        await t.wait(60)
        await t.$("@reset").click()
        t.eq(await shown(t, "b"), "오전 9:05", "밖에서 되살림")
      },
    "UC-26-04 구획 셋이 spinbutton · 묶음 이름 · 중복 id 0 · group 하나 · 감춘 방향 글자 없음":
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
          "묶음 이름"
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
    "UC-26-07 필수를 비우고 냄 — 첫 구획 초점 · 오류 글 한 번": async (t) => {
      await t.open()
      await spyLive(t, "need")
      await t.$("@need-go").click()
      await t.wait(400)
      t.eq(await kind(t), "dayPeriod", "첫 구획")
      t.eq(await err(t, "need"), ["시각을 입력해 주십시오"], "글")
      t.eq(await liveLog(t), [], "live 없음")
    },
    "UC-26-08 구획 24 × 24 · 칸 높이 · 아래 글 맞춤 · 360 · 320 넘침 0": async (
      t
    ) => {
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
          t.ok(r[0] >= 24 && r[1] >= 24, `${d} 구획 ${r}`)
        const l = await lefts(t, "a")
        t.near(l.note, l.text, 0.01, `${d} 아래 글`)
        t.near(
          (await segs(t, "a").first().boundingBox()).x,
          l.text,
          0.01,
          `${d} 구획`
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
    "UC-26-10 밀도 · 다크를 바꿔도 값 · 강제 색에서 지금 구획": async (t) => {
      await t.open()
      await segs(t, "b").first().focus()
      await t.page.evaluate(() => {
        document.querySelector(".kui-scope").dataset.density = "roomy"
        document.querySelector(".kui-scope").dataset.theme = "dark"
      })
      t.eq(await shown(t, "b"), "오전 9:05", "값")
      if (t.engine === "webkit") return
      await t.page.emulateMedia({ forcedColors: "active" })
      t.eq(
        await segs(t, "b")
          .first()
          .evaluate((x) => getComputedStyle(x).outlineStyle),
        "solid",
        "지금 구획"
      )
    },
    "05 20-5 붙기 전에는 구획이 편집되지 않음": async (t) => {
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
  },
}
