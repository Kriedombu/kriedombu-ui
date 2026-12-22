// 28 Checkbox · CheckboxGroup · 29 RadioGroup · 30 ChoiceCard · 34 Switch — 명세 10의 테스트 케이스와 유즈케이스
import { K, contrast } from "../lib.mjs"
import { beforeHydration } from "../input-tools.mjs"

const DENS = ["compact", "regular", "roomy"]
const FS = { compact: "14px", regular: "16px", roomy: "16px" }
const P = { compact: "12px", regular: "16px", roomy: "24px" }

const input = (id, n = 0) =>
  `[data-testid="${id}"] input:not([type="hidden"]) >> nth=${n}`
const row = (id, n = 0) => `[data-testid="${id}"] .kui-choice-row >> nth=${n}`
const box = (id, n = 0) => `[data-testid="${id}"] .kui-choice-box >> nth=${n}`
const card = (id, n = 0) => `[data-testid="${id}"] .kui-choice-card >> nth=${n}`
const body = (id, n = 0) =>
  `[data-testid="${id}"] .kui-choice-card-body >> nth=${n}`
const mark = (id, n = 0) =>
  `[data-testid="${id}"] .kui-choice-card-mark >> nth=${n}`
const on = (t, sel) => t.$(sel).isChecked()
const at = (t, sel) => t.$(sel).evaluate((el) => el === document.activeElement)
/** 겹친 흐림을 모두 곱한 값 — 두 번 흐리면 0.25가 된다 */
const fade = (t, sel) =>
  t.$(sel).evaluate((el) => {
    let o = 1
    for (let x = el; x; x = x.parentElement)
      o *= Number(getComputedStyle(x).opacity)
    return o
  })
/** 지금 포커스의 값(입력) */
const here = (t) => t.page.evaluate(() => document.activeElement?.value ?? "")
/**
 * 행 끝을 누른다 — 터치 영역(label · .kui-choice-row)이 행 전체인지(D8 후속 · user-web backlog 47 · WAI-ARIA APG · WCAG 2.2 2.5.8).
 * 누르는 행의 너비 = 루트(.kui-choice · .kui-switch) 너비이고, 글 밖에 40 넘는 영역이 있어야 테스트가 뜻을 가진다. 누르는 위치는 루트 오른쪽 끝 4 안
 */
const rowEnd = async (t, sel) => {
  await t.$(sel).scrollIntoViewIfNeeded()
  const m = await t.$(sel).evaluate((row) => {
    const root = row.closest(".kui-choice, .kui-switch")
    const r = row.getBoundingClientRect()
    const o = root.getBoundingClientRect()
    const x = row.querySelector(".kui-choice-text").getBoundingClientRect()
    return {
      row: r.width,
      root: o.width,
      gap: o.right - x.right,
      x: o.right - 4,
      y: r.y + r.height / 2,
    }
  })
  t.near(m.row, m.root, 0.5, `누르는 행 ${m.row} = 루트 너비 ${m.root}`)
  t.ok(m.gap > 40, `글 밖 영역 ${m.gap}`)
  await t.page.mouse.click(m.x, m.y)
  await t.page.mouse.move(0, 0)
}
/** 이어진 설명 글 */
const desc = (t, sel) =>
  t.$(sel).evaluate((el) =>
    (el.getAttribute("aria-describedby") ?? "")
      .split(" ")
      .filter(Boolean)
      .map((id) => document.getElementById(id)?.textContent ?? "")
      .join("|")
  )
const noOverflow = async (t) => {
  for (const d of DENS)
    for (const w of [360, 320]) {
      await t.page.setViewportSize({ width: w, height: 800 })
      await t.open({ density: d })
      t.eq(await t.overflow(), 0, `${d} ${w} 넘침`)
    }
}
/** 자바스크립트를 끄고 — 하이드레이션 전의 폼 값 */
const noJs = (f) => Object.assign(f, { context: { javaScriptEnabled: false } })
const forced = (f) => Object.assign(f, { context: { forcedColors: "active" } })
const reduced = (f) =>
  Object.assign(f, { context: { reducedMotion: "reduce" } })

/** 필드 하나의 지금 — 알림 글 · 켜진 입력(DOM, 폼에 나갈 값) · 켜짐으로 그린 보기 수(data-selected) */
const snap = (t, id) =>
  t.$(`@${id}`).evaluate((root, out) => {
    const inputs = root.querySelectorAll('input:not([type="hidden"])')
    const shown = [root, ...root.querySelectorAll("[data-selected]")].filter(
      (el) => el.getAttribute("data-selected") === "true"
    )
    return [
      document.querySelector(`[data-testid="${out}"]`)?.textContent ?? "",
      [...inputs].filter((i) => i.checked).map((i) => i.value),
      shown.length,
    ]
  }, `${id}-out`)
/**
 * 05 20-5 하이드레이션 전 클릭 — 마감(읽기 전용 · 저장 중) · 비활성 · 막힌 보기는 하이드레이션 후에도 처음 그대로(알림 0 · DOM · 그림).
 * cells = [필드, 누를 보기 값(없으면 첫 입력)]
 */
const earlyLocked = async (t, slug, cells) => {
  const sel = ([id, v]) =>
    `[data-testid="${id}"] input${v ? `[value="${v}"]` : ':not([type="hidden"])'} >> nth=0`
  const all = async () =>
    Object.fromEntries(
      await Promise.all(cells.map(async ([id]) => [id, await snap(t, id)]))
    )
  let before, pressed
  await beforeHydration(t, slug, async () => {
    before = await all()
    for (const c of cells)
      await t.page.locator(sel(c)).evaluate((i) => i.click())
    pressed = await all()
  })
  const after = await all()
  // 바뀐 필드만 짧게 — 필드마다 하이드레이션 후의 「알림 · 켜진 입력 · 그린 수」, 그리고 하이드레이션 전에 브라우저가 입력을 바꾼 필드
  const short = (id) => id.replace(/^early-/, "")
  const differs = (a, b) => JSON.stringify(a) !== JSON.stringify(b)
  const changed = cells
    .map(([id]) => id)
    .filter((id) => differs(after[id], before[id]))
  const took = cells
    .map(([id]) => id)
    .filter((id) => differs(pressed[id][1], before[id][1]))
  t.ok(
    !changed.length,
    `하이드레이션 전 클릭이 바꿈 ${changed.map((id) => `${short(id)}=${JSON.stringify(after[id])}`).join(" ")} · 브라우저가 클릭을 받은 항목 [${took.map(short).join(",")}]`
  )
}

const checkbox = {
  slug: "checkbox",
  tests: {
    "D8 후속 행 전체가 클릭 영역 — 글 밖 행 끝을 눌러도 켬(낱개 · 그룹 보기)":
      async (t) => {
        await t.open()
        await rowEnd(t, row("one"))
        t.ok(await on(t, input("one")), "낱개 켬")
        t.eq(await t.$("@one-count").textContent(), "1", "낱개 onChange")
        await rowEnd(t, row("group", 0))
        t.ok(await on(t, input("group", 0)), "그룹 첫 보기 켬")
      },
    "UC-28-01 네모와 글이 모두 눌림 · 켬 앞뒤 네모 16 · 켜짐 색": async (t) => {
      for (const mode of ["light", "dark"]) {
        await t.open({ theme: "web", mode })
        const a = await t.rect(box("one"))
        t.eq([a.w, a.h], [16, 16], "네모")
        t.eq(await t.css(box("one"), "border-radius"), "4.5px", "radius")
        await t.$(box("one")).click()
        t.ok(await on(t, input("one")), "네모 누름")
        t.eq(await t.rect(box("one")), a, "켠 네모")
        await t.page.mouse.move(0, 0)
        const acc = await t.token("@one", "accent")
        t.eq(await t.css(box("one"), "background-color"), acc, `${mode} 바탕`)
        t.eq(await t.css(box("one"), "border-top-color"), acc, `${mode} 선`)
        t.eq(
          await t.css('[data-testid="one"] .kui-choice-tick svg', "color"),
          await t.token("@one", "accent-foreground"),
          `${mode} 체크`
        )
        await t.$('[data-testid="one"] .kui-choice-text').click()
        t.ok(!(await on(t, input("one"))), "글 누름")
        t.eq(await t.$("@one-count").textContent(), "2", "onChange")
      }
    },
    "05 20-5 하이드레이션 전에 누른 체크 · 그룹 보기 — 하이드레이션 직후 받음 · onChange 한 번 · 그 값에서 이어짐":
      async (t) => {
        const press = (sel) => t.page.locator(sel).evaluate((i) => i.click())
        await beforeHydration(t, "checkbox", async () => {
          await press(input("early"))
          await press(input("early-u"))
          await press('[data-testid="early-g"] input[value="price"]')
          await press('[data-testid="early-gu"] input[value="quote"]')
        })
        t.eq(
          await t.$("@early-out").textContent(),
          "true|1",
          "제어됨 — 알림 한 번"
        )
        t.ok(await on(t, input("early")), "제어됨 — 켜짐")
        t.ok(await on(t, input("early-u")), "조절 안 됨 — 켜짐")
        t.eq(
          await t.$("@early-g-value").textContent(),
          "price|1",
          "그룹 — 알림 한 번"
        )
        t.ok(
          await t
            .$('[data-testid="early-gu"] input[value="quote"]')
            .isChecked(),
          "그룹(조절 안 됨) — 켜짐"
        )
        // 하이드레이션 후 클릭은 이어받은 값에서 시작 — 한 번 누르면 꺼짐
        await t.$(row("early")).click()
        t.eq(await t.$("@early-out").textContent(), "false|2", "이어짐")
        await t.$(row("early-u")).click()
        t.ok(!(await on(t, input("early-u"))), "조절 안 됨 — 이어짐")
        t.eq(
          await t
            .$('[data-testid="early-u"]')
            .evaluate((el) => el.querySelector("input").checked),
          false,
          "DOM 값"
        )
      },
    "05 20-5 하이드레이션 전 클릭 — 마감(읽기 전용 · 저장 중) · 비활성 낱개 · 비활성 그룹 · 막힌 보기는 받지 않음":
      (t) =>
        earlyLocked(t, "checkbox", [
          ["early-ro"],
          ["early-pend"],
          ["early-dis"],
          ["early-g-ro", "price"],
          ["early-g-pend", "price"],
          ["early-g-dis", "price"],
          ["early-g-opt", "sms"],
        ]),
    "UC-28-02 Tab은 보기마다 · Space로 켬 · 방향키는 옮기지 않음": async (
      t
    ) => {
      await t.open()
      await t.$(input("group")).focus()
      await t.page.keyboard.press("ArrowDown")
      t.eq(await here(t), "order", "방향키")
      await t.page.keyboard.press("Space")
      t.ok(await on(t, input("group")), "Space")
      await t.page.keyboard.press("Tab")
      t.eq(await here(t), "price", "Tab")
      await t.page.keyboard.press("Tab")
      t.eq(await here(t), "quote", "Tab")
      t.eq(await t.css(box("group", 2), "outline-width"), "2px", "고리")
      t.eq(await t.css(box("group", 2), "outline-offset"), "2px", "띄움")
    },
    "UC-28-03 역할 group · 이름에 별표 없음 · 보기 이름은 글 전체": async (
      t
    ) => {
      await t.open()
      const a = await t.aria("@group")
      // 「하나 이상」 필수는 그룹 이름에(결정 174 B7)
      t.ok(/group "받을 알림 필수":/.test(a), `이름 ${a.slice(0, 60)}`)
      t.ok(!/\*/.test(a), "별표")
      t.ok(
        /checkbox "주문 상태 ?승인 · 출고 · 배송이 바뀔 때마다 보냅니다\."/.test(
          a
        ),
        `보기 이름 ${a}`
      )
      t.eq(
        await t.css(
          '[data-testid="group"] .kui-field-label',
          "content",
          "::after"
        ),
        '"*" / ""',
        "별표가 보이고 대체 글이 빔"
      )
    },
    "UC-28-04 · 05 필수 거절 — 오류가 도움말 위치 · 이어짐 · 첫 보기에 포커스 · 켜면 도움말":
      async (t) => {
        await t.open()
        await t.page
          .locator('[data-testid="group-form"] button[type="submit"]')
          .click()
        await t.wait(150)
        t.ok(await at(t, input("group")), "첫 보기에 포커스")
        const g = t.$("@group")
        t.ok(
          /받을 알림을 하나 이상 선택해 주십시오/.test(await g.innerText()),
          "오류 글"
        )
        t.ok(
          !/^하나 이상 선택해 주십시오\.$/m.test(await g.innerText()),
          "도움말 감춤"
        )
        t.ok(
          /받을 알림을 하나 이상/.test(await desc(t, input("group"))),
          "describedby"
        )
        t.eq(
          await t.$(input("group")).getAttribute("aria-invalid"),
          "true",
          "aria-invalid"
        )
        // 낱개는 aria-required 없음 — 넷 모두 「필요함」으로 들리지 않게(결정 174 B7)
        t.eq(
          await t.$(input("group")).getAttribute("aria-required"),
          null,
          "낱개 aria-required 없음"
        )
        t.eq(
          await t.css(box("group"), "border-top-color"),
          await t.token("@group", "danger"),
          "선"
        )
        t.eq(
          await t.page.locator('[data-testid="group"] [role="alert"]').count(),
          0,
          "두 번 읽지 않음"
        )
        await t.page.keyboard.press("Space")
        t.ok(
          /^하나 이상 선택해 주십시오\.$/m.test(await g.innerText()),
          "도움말 다시"
        )
        t.eq(await t.$("@group-value").textContent(), "order", "값")
      },
    "필수 동의 — 거절이면 포커스 · 글에 맞춘 오류 · 첫 줄 가운데 네모": async (
      t
    ) => {
      await t.page.setViewportSize({ width: 360, height: 800 })
      await t.open()
      await t.page
        .locator('[data-testid="consent-form"] button[type="submit"]')
        .click()
      await t.wait(150)
      t.ok(await at(t, input("consent")), "포커스")
      t.ok(/동의해 주십시오/.test(await desc(t, input("consent"))), "이어짐")
      const text = await t.rect('[data-testid="consent"] .kui-choice-text')
      const note = await t.rect('[data-testid="consent"] .kui-field-note')
      t.eq(note.x, text.x, "오류 글 시작")
      const b = await t.rect(box("consent"))
      t.near(b.y + 8, text.y + 10, 0.5, "첫 줄 가운데")
      t.ok(text.h > 20, "두 줄 이상")
      await t.$(row("consent")).click({ position: { x: 5, y: 10 } })
      t.ok(
        !/동의해 주십시오/.test(await t.$("@consent").innerText()),
        "오류 거둠"
      )
    },
    "UC-28-06 일부 켜짐은 가로줄 · 누르면 모두 켬": async (t) => {
      await t.open()
      t.eq(
        await t.$(input("all")).evaluate((el) => el.indeterminate),
        true,
        "indeterminate"
      )
      t.eq(
        await t.page
          .locator(
            '[data-testid="all"] [data-slot="checkbox-default-indicator--indeterminate"]'
          )
          .count(),
        1,
        "가로줄"
      )
      await t.$(row("all")).click()
      for (const i of [0, 1, 2])
        t.ok(await on(t, input(`agree-${i}`)), `낱개 ${i}`)
      t.ok(await on(t, input("all")), "모두")
      await t.$(row("all")).click()
      t.ok(!(await on(t, input("agree-0"))), "모두 끔")
    },
    "UC-28-07 글 밖 링크를 눌러도 체크는 그대로": async (t) => {
      await t.open()
      const before = await on(t, input("agree-0"))
      await t.$("@link-0").click()
      t.eq(await on(t, input("agree-0")), before, "체크")
    },
    "UC-28-08 640부터 두 열 · 639는 한 열 · 줄 24 이상": async (t) => {
      await t.open()
      const x = async (id, n) => (await t.rect(row(id, n))).x
      t.eq(await x("w639", 0), await x("w639", 1), "639 한 열")
      t.ok((await x("w640", 1)) > (await x("w640", 0)) + 200, "640 두 열")
      t.eq(await x("plain", 0), await x("plain", 1), "보통 부모 500 한 열")
      t.ok((await t.rect(row("uncontrolled"))).h >= 24, "24")
    },
    "UC-28-09 비활성은 0.5 · 읽기 전용은 흐리지 않고 바탕 · aria-readonly · 값 그대로":
      async (t) => {
        await t.open()
        t.eq(await fade(t, box("dis")), 0.5, "비활성")
        t.eq(await fade(t, box("g-dis")), 0.5, "그룹 비활성")
        t.eq(await fade(t, box("group", 3)), 0.5, "보기 비활성")
        t.eq(
          await t.css('[data-testid="g-dis"] .kui-choice', "opacity"),
          "1",
          "두 번 흐리지 않음"
        )
        await t.$(row("ro")).click({ force: true })
        await t.$(input("ro")).focus()
        await t.page.keyboard.press("Space")
        t.ok(!(await on(t, input("ro"))), "읽기 전용 그대로")
        t.eq(await t.css("@ro", "opacity"), "1", "흐리지 않음")
        t.eq(
          await t.css(box("ro-on"), "background-color"),
          await t.token("@ro-on", "surface-secondary"),
          "바탕"
        )
        t.eq(
          await t.css('[data-testid="ro-on"] .kui-choice-tick svg', "color"),
          await t.token("@ro-on", "foreground"),
          "체크 색"
        )
        t.eq(
          await t.$(input("g-ro")).getAttribute("aria-readonly"),
          "true",
          "aria-readonly"
        )
        await t.$(row("g-ro")).click({ force: true })
        t.ok(await on(t, input("g-ro")), "그룹 읽기 전용")
      },
    "저장 중 — 겉모습 그대로 · 값은 안 바뀜": async (t) => {
      await t.open()
      t.eq(
        await t.css(box("pend"), "background-color"),
        await t.token("@pend", "accent"),
        "낱개"
      )
      t.eq(
        await t.css(box("g-pend"), "background-color"),
        await t.token("@g-pend", "accent"),
        "묶음"
      )
      await t.$(row("g-pend")).click({ force: true })
      t.ok(await on(t, input("g-pend")), "값")
    },
    "UC-28-10 보기 0개는 글": async (t) => {
      await t.open()
      t.ok(/항목이 없습니다/.test(await t.$("@g-none").innerText()), "빈 글")
    },
    "UC-28-11 폼 값 — 같은 name 둘 · 처음 값으로": async (t) => {
      await t.open()
      const f = t.page.locator('[data-testid="echo"]')
      await f.locator('button[type="submit"]').click()
      t.eq(
        await t.$("@echo-out").textContent(),
        "event=order&event=quote",
        "두 값"
      )
      await t.$(row("f-group", 1)).click()
      await t.$(row("f-one")).click()
      await f.locator('button[type="submit"]').click()
      t.eq(
        await t.$("@echo-out").textContent(),
        "event=order&event=price&event=quote&agree=yes",
        "바뀐 값"
      )
      await f.locator('button[type="reset"]').click()
      t.ok(!(await on(t, input("f-group", 1))), "처음 값으로")
      await t.page
        .locator('[data-testid="echo-action"] button[type="submit"]')
        .click()
      await t.wait(100)
      t.eq(
        await t.$("@echo-action-out").textContent(),
        "event=price",
        "폼 동작"
      )
    },
    "UC-28-11 자바스크립트 없이도 값이 나감": noJs(async (t) => {
      // 하이드레이션 전: 자바스크립트 끔 — 서버 HTML · 브라우저 기본 동작을 검사한다
      await t.page.goto(`${t.base}/parts/checkbox`)
      await t.page
        .locator('[data-testid="f-group"] label', { hasText: "단가 변경" })
        .click()
      await t.page.locator('[data-testid="echo"] button[type="submit"]').click()
      await t.page.waitForURL(/event=/)
      t.eq(
        new URL(t.page.url()).searchParams.getAll("event"),
        ["order", "price", "quote"],
        "값"
      )
    }),
    "UC-28-12 빠르게 두 번 누르면 처음 상태 · onChange 2": async (t) => {
      await t.open()
      // 시계무관: 누를 때마다 켜고 끈다 — 두 번이면 처음 상태 · onChange 2 · 사이와 무관
      await t.dbl(t.$(row("one")))
      t.ok(!(await on(t, input("one"))), "처음")
      t.eq(await t.$("@one-count").textContent(), "2", "onChange")
    },
    "UC-28-13 밀도 — 네모 16 · 글 b 400 · 보기 사이 k": async (t) => {
      for (const d of DENS) {
        await t.open({ density: d })
        t.eq((await t.rect(box("one"))).w, 16, `${d} 네모`)
        t.eq(await t.css(row("one"), "font-size"), FS[d], `${d} 글`)
        t.eq(await t.css(row("one"), "font-weight"), "400", `${d} 굵기`)
        const a = await t.rect('[data-testid="w639"] .kui-choice >> nth=0')
        const b = await t.rect('[data-testid="w639"] .kui-choice >> nth=1')
        t.near(b.y - a.bottom, K[d], 0.5, `${d} 사이`)
      }
    },
    "올림 선은 muted · 크기 그대로 · 누름에도 그대로": async (t) => {
      await t.open()
      await t.$(row("group")).hover()
      const a = await t.rect(box("group"))
      t.eq([a.w, a.h], [16, 16], "올림 크기")
      t.eq(
        await t.css(box("group"), "border-top-color"),
        await t.token("@group", "muted"),
        "선"
      )
      await t.page.mouse.down()
      t.eq(await t.rect(box("group")), a, "누름")
      await t.page.mouse.up()
    },
    "UC-28-14 강제 색상 — 켜짐은 2px 테두리": forced(async (t) => {
      await t.open()
      t.eq(await t.css(box("uncontrolled"), "border-top-width"), "2px", "켜짐")
      t.eq(await t.css(box("one"), "border-top-width"), "1px", "꺼짐")
      t.eq(await t.css(box("all"), "border-top-width"), "2px", "일부")
    }),
    "UC-28-14 모션 0": reduced(async (t) => {
      await t.open()
      t.ok(
        parseFloat(await t.css(box("one"), "transition-duration")) < 0.001,
        "네모 전환"
      )
    }),
    "긴 글 — 360 · 320 · 세 밀도 넘침 0": noOverflow,
  },
}

const radio = {
  slug: "radio-group",
  tests: {
    "D8 후속 행 전체가 클릭 영역 — 글 밖 행 끝을 눌러도 그 보기를 고름": async (
      t
    ) => {
      await t.open({ theme: "web" })
      await rowEnd(t, row("base", 2))
      t.ok(await on(t, input("base", 2)), "셋째 보기 고름(둘째는 막힘)")
      t.eq(await t.$("@base-count").textContent(), "1", "onChange")
    },
    "05 20-5 하이드레이션 전에 누른 보기 — 붙은 직후 받음 · onChange 한 번 · 그 값에서 이어짐":
      async (t) => {
        const press = (sel) => t.page.locator(sel).evaluate((i) => i.click())
        await beforeHydration(t, "radio-group", async () => {
          await press('[data-testid="early"] input[value="pickup"]')
          await press('[data-testid="early-u"] input[value="pickup"]')
        })
        t.eq(
          await t.$("@early-out").textContent(),
          "pickup|1",
          "제어됨 — 알림 한 번"
        )
        t.ok(
          await on(t, '[data-testid="early"] input[value="pickup"]'),
          "제어됨 — 켜짐"
        )
        t.ok(
          await on(t, '[data-testid="early-u"] input[value="pickup"]'),
          "조절 안 됨 — 켜짐"
        )
        // 하이드레이션 후 클릭은 이어받은 값에서 시작
        await t.$(row("early", 0)).click()
        t.eq(await t.$("@early-out").textContent(), "parcel|2", "이어짐")
        await t.$(row("early-u", 0)).click()
        t.ok(
          !(await on(t, '[data-testid="early-u"] input[value="pickup"]')),
          "조절 안 됨 — 이어짐(앞 보기 꺼짐)"
        )
        t.ok(
          await on(t, '[data-testid="early-u"] input[value="parcel"]'),
          "조절 안 됨 — 이어짐(새 보기 켜짐)"
        )
      },
    "05 20-5 하이드레이션 전 클릭 — 마감(읽기 전용 · 저장 중) · 비활성 그룹 · 막힌 보기는 받지 않음":
      (t) =>
        earlyLocked(t, "radio-group", [
          ["early-ro", "pickup"],
          ["early-pend", "pickup"],
          ["early-dis", "pickup"],
          ["early-opt", "quick"],
        ]),
    "UC-29-01 안 고른 그룹 → 글을 누르면 그것만 · 원 16 · 점 6 · 색": async (
      t
    ) => {
      await t.open({ theme: "web" })
      for (const i of [0, 1, 2])
        t.ok(!(await on(t, input("base", i))), `꺼짐 ${i}`)
      const a = await t.rect(box("base", 2))
      t.eq([a.w, a.h], [16, 16], "원")
      t.eq(await t.css(box("base", 2), "border-radius"), "50%", "늘 원")
      await t.$('[data-testid="base"] .kui-choice-text >> nth=2').hover()
      await t.page.mouse.down()
      await t.wait(80)
      t.eq(await t.rect(box("base", 2)), a, "누르는 동안")
      await t.page.mouse.up()
      t.ok(await on(t, input("base", 2)), "켜짐")
      t.eq(await t.$("@base-count").textContent(), "1", "onChange")
      await t.page.mouse.move(0, 0)
      t.eq(
        await t.css(box("base", 2), "background-color"),
        await t.token("@base", "accent"),
        "바탕"
      )
      const dot = await t
        .$('[data-testid="base"] .kui-choice-dot >> nth=2')
        .evaluate((el) => {
          const s = getComputedStyle(el, "::before")
          return [
            s.backgroundColor,
            parseFloat(s.scale) * el.getBoundingClientRect().width,
          ]
        })
      t.eq(dot[0], await t.token("@base", "accent-foreground"), "점 색")
      t.near(dot[1], 6, 0.1, "점 6")
    },
    "UC-29-02 다시 눌러도 그대로 · onChange 0": async (t) => {
      await t.open()
      // 시계무관: 라디오는 고른 것을 다시 눌러도 바뀌지 않는다(처리 중 · 타이머 없음) — 사이와 무관
      await t.$(row("base")).click()
      await t.$(row("base")).click()
      t.ok(await on(t, input("base")), "켜짐")
      t.eq(await t.$("@base-count").textContent(), "1", "onChange")
    },
    "UC-29-03 방향키 넷이 옮기며 바로 선택 · 비활성 건너뜀 · Tab 한 번": async (
      t
    ) => {
      await t.open()
      await t.$(row("base")).click()
      for (const [k, v] of [
        ["ArrowDown", "pickup"],
        ["ArrowDown", "parcel"],
        ["ArrowUp", "pickup"],
        ["ArrowLeft", "parcel"],
        ["ArrowRight", "pickup"],
      ]) {
        await t.page.keyboard.press(k)
        t.eq(await here(t), v, `${k} 포커스`)
        t.eq(await t.$("@base-value").textContent(), v, `${k} 값`)
      }
      await t.page.keyboard.press("Tab")
      t.ok(
        !(await t.page.evaluate(() =>
          document.activeElement?.closest('[data-testid="base"]')
        )),
        "Tab은 그룹을 나감"
      )
      await t.page.keyboard.press("Shift+Tab")
      t.eq(await here(t), "pickup", "고른 보기로 들어옴")
    },
    "UC-29-04 안 고른 그룹 — Space 선택 · Home · End 아무 일 없음": async (
      t
    ) => {
      await t.open()
      await t.$(input("base")).focus()
      await t.page.keyboard.press("End")
      await t.page.keyboard.press("Home")
      t.eq(await t.$("@base-value").textContent(), "없음", "Home · End")
      t.eq(await here(t), "parcel", "포커스")
      await t.page.keyboard.press("Space")
      t.eq(await t.$("@base-value").textContent(), "parcel", "Space")
    },
    "UC-29-05 radiogroup 이름 · 별표 없음 · 도움말이 읽힘": async (t) => {
      await t.open()
      const a = await t.aria("@req")
      t.ok(/radiogroup "증빙"/.test(a), `이름 ${a.slice(0, 50)}`)
      t.ok(!/\*/.test(a), "별표")
      t.ok(/radio "세금계산서 ?사업자등록번호로/.test(a), "도움말")
      t.eq(
        await t.$("@req").getAttribute("aria-required"),
        "true",
        "aria-required"
      )
    },
    "UC-29-06 거절 — 첫 보기에 포커스 · 오류가 도움말 위치 · 이어짐": async (
      t
    ) => {
      await t.open()
      await t.page
        .locator('[data-testid="req-form"] button[type="submit"]')
        .click()
      await t.wait(150)
      t.eq(await here(t), "tax", "포커스")
      t.ok(/증빙을 선택해 주십시오/.test(await desc(t, input("req"))), "이어짐")
      t.ok(!/나중에 바꿀 수/.test(await t.$("@req").innerText()), "도움말 감춤")
      t.eq(
        await t.css(box("req"), "border-top-color"),
        await t.token("@req", "danger"),
        "선"
      )
      t.eq(
        (await t.rect('[data-testid="req"] .kui-field-note')).x,
        (await t.rect("@req")).x,
        "그룹 아래 글 여백 0"
      )
    },
    "UC-29-07 640부터 두 열 · 360에서 한 열 · 줄 24": async (t) => {
      await t.open()
      const x = async (id, n) => (await t.rect(row(id, n))).x
      t.eq(await x("w639", 0), await x("w639", 1), "639")
      t.ok((await x("w640", 1)) > (await x("w640", 0)) + 200, "640")
      t.eq(await x("plain", 0), await x("plain", 1), "보통 부모 500 한 열")
      t.ok((await t.rect(row("base"))).h >= 24, "24")
      await t.page.setViewportSize({ width: 360, height: 800 })
      t.eq(await x("req", 0), await x("req", 1), "360 한 열")
    },
    "UC-29-08 가로 — 한 줄에 서고 360 · 320에서 다음 줄로": async (t) => {
      await t.open()
      t.eq(
        (await t.rect(row("flow", 0))).y,
        (await t.rect(row("flow", 3))).y,
        "한 줄"
      )
      await t.page.setViewportSize({ width: 320, height: 800 })
      t.ok(
        (await t.rect(row("flow", 3))).y > (await t.rect(row("flow", 0))).y,
        "다음 줄"
      )
      t.eq(
        await t.$("@flow").getAttribute("aria-orientation"),
        "horizontal",
        "방향"
      )
    },
    "UC-29-09 읽기 전용 · 저장 중 — 값 그대로 · 비활성 0.5": async (t) => {
      await t.open()
      for (const id of ["ro", "pend"]) {
        await t.$(input(id)).focus()
        await t.page.keyboard.press("ArrowDown")
        t.ok(await on(t, input(id)), `${id} 방향키`)
        await t.$(row(id, 1)).click({ force: true })
        t.ok(await on(t, input(id)), `${id} 누름`)
      }
      t.eq(
        await t.$("@ro").getAttribute("aria-readonly"),
        "true",
        "aria-readonly"
      )
      t.eq(await t.css("@ro", "opacity"), "1", "흐리지 않음")
      t.eq(
        await t.css(box("ro"), "background-color"),
        await t.token("@ro", "surface-secondary"),
        "바탕"
      )
      t.eq(
        await t.css(box("pend"), "background-color"),
        await t.token("@pend", "accent"),
        "저장 중 모양"
      )
      t.eq(await fade(t, box("dis")), 0.5, "비활성")
      t.ok(await t.$(input("dis")).isDisabled(), "입력 비활성")
    },
    "UC-29-10 폼 값 · 안 고르면 없음 · 처음 값 · 폼 동작": async (t) => {
      await t.open()
      const f = t.page.locator('[data-testid="echo"]')
      await f.locator('button[type="submit"]').click()
      t.eq(await t.$("@echo-out").textContent(), "proof=cash", "값")
      await t.$(row("f")).click()
      await f.locator('button[type="submit"]').click()
      t.eq(await t.$("@echo-out").textContent(), "proof=tax", "바뀐 값")
      await f.locator('button[type="reset"]').click()
      t.ok(await on(t, input("f", 1)), "처음 값")
      await t.page
        .locator('[data-testid="echo-action"] button[type="submit"]')
        .click()
      await t.wait(100)
      t.eq(await t.$("@echo-action-out").textContent(), "proof=tax", "폼 동작")
    },
    "UC-29-10 자바스크립트 없이도 값이 나감": noJs(async (t) => {
      // 하이드레이션 전: 자바스크립트 끔 — 서버 HTML · 브라우저 기본 동작을 검사한다
      await t.page.goto(`${t.base}/parts/radio-group`)
      await t.page
        .locator('[data-testid="f"] label', { hasText: "세금계산서" })
        .click()
      await t.page.locator('[data-testid="echo"] button[type="submit"]').click()
      await t.page.waitForURL(/proof=/)
      t.eq(new URL(t.page.url()).searchParams.getAll("proof"), ["tax"], "값")
      t.eq(new URL(t.page.url()).searchParams.has("ship"), false, "안 고름")
    }),
    "UC-29-11 이어 누르면 마지막 것만": async (t) => {
      await t.open()
      await t.$(row("base", 0)).click()
      await t.$(row("base", 2)).click()
      t.ok(
        !(await on(t, input("base", 0))) && (await on(t, input("base", 2))),
        "마지막"
      )
    },
    "UC-29-12 밀도 — 원 16 · 글 b 400": async (t) => {
      for (const d of DENS) {
        await t.open({ density: d })
        t.eq((await t.rect(box("base"))).w, 16, d)
        t.eq(await t.css(row("base"), "font-size"), FS[d], `${d} 글`)
        t.eq(await t.css(row("base"), "font-weight"), "400", `${d} 굵기`)
      }
    },
    "UC-29-13 강제 색상 — 켜짐 2px": forced(async (t) => {
      await t.open()
      t.eq(await t.css(box("flow"), "border-top-width"), "2px", "켜짐")
      t.eq(await t.css(box("flow", 1), "border-top-width"), "1px", "꺼짐")
    }),
    "UC-29-13 모션 0": reduced(async (t) => {
      await t.open()
      t.ok(
        parseFloat(
          await t.css(
            '[data-testid="flow"] .kui-choice-dot',
            "transition-duration",
            "::before"
          )
        ) < 0.001,
        "점"
      )
    }),
    "보기 0개는 글": async (t) => {
      await t.open()
      t.ok(/항목이 없습니다/.test(await t.$("@none").innerText()), "빈 글")
    },
    "긴 글 — 360 · 320 · 세 밀도 넘침 0": noOverflow,
  },
}

const choiceCard = {
  slug: "choice-card",
  tests: {
    "05 20-5 하이드레이션 전에 누른 카드 — 하나 · 여럿 모두 붙은 직후 받음 · onChange 한 번 · 그 값에서 이어짐":
      async (t) => {
        const press = (sel) => t.page.locator(sel).evaluate((i) => i.click())
        await beforeHydration(t, "choice-card", async () => {
          await press('[data-testid="early"] input[value="card"]')
          await press('[data-testid="early-u"] input[value="card"]')
          await press('[data-testid="early-m"] input[value="card"]')
          await press('[data-testid="early-mu"] input[value="card"]')
        })
        t.eq(
          await t.$("@early-out").textContent(),
          "card|1",
          "하나 제어됨 — 알림 한 번"
        )
        t.eq(
          await t.$("@early-m-out").textContent(),
          "card|1",
          "여럿 제어됨 — 알림 한 번"
        )
        for (const id of ["early", "early-u", "early-m", "early-mu"])
          t.ok(
            await on(t, `[data-testid="${id}"] input[value="card"]`),
            `${id} — 켜짐`
          )
        // 하이드레이션 후 클릭은 이어받은 값에서 시작
        await t.$(card("early", 0)).click()
        t.eq(await t.$("@early-out").textContent(), "month|2", "하나 — 이어짐")
        await t.$(card("early-m", 0)).click()
        t.eq(
          await t.$("@early-m-out").textContent(),
          "card,month|2",
          "여럿 — 이어짐"
        )
        await t.$(card("early-mu", 1)).click()
        t.ok(
          !(await on(t, '[data-testid="early-mu"] input[value="card"]')),
          "여럿 조절 안 됨 — 이어짐(다시 누르면 꺼짐)"
        )
      },
    "05 20-5 하이드레이션 전 클릭 — 하나 · 여럿의 마감(읽기 전용 · 저장 중) · 비활성 그룹 · 비활성 낱개 · 막힌 보기는 받지 않음":
      (t) =>
        earlyLocked(
          t,
          "choice-card",
          ["early", "early-m"].flatMap((p) => [
            [`${p}-ro`, "card"],
            [`${p}-pend`, "card"],
            [`${p}-dis`, "card"],
            [`${p}-opt`, "point"],
            [`${p}-blk`, "credit"],
          ])
        ),
    "UC-30-01 카드 빈 영역을 눌러도 선택 · 선 accent 1 + 안쪽 1 · 크기 변화 0":
      async (t) => {
        for (const mode of ["light", "dark"]) {
          await t.open({ theme: "web", mode })
          const a = await t.rect(card("one", 1))
          const m = await t.rect(mark("one", 1))
          await t.$(card("one", 1)).click({ position: { x: 4, y: 4 } })
          await t.page.mouse.move(0, 0)
          t.eq(await t.$("@one-value").textContent(), "card", "값")
          t.eq(await t.rect(card("one", 1)), a, "카드 상자")
          t.eq(await t.rect(mark("one", 1)), m, "표시 위치")
          const acc = await t.token("@one", "accent")
          t.eq(
            await t.css(card("one", 1), "border-top-color"),
            acc,
            `${mode} 선`
          )
          t.eq(await t.css(card("one", 1), "border-top-width"), "1px", "1px")
          t.ok(
            (await t.css(card("one", 1), "box-shadow")).includes("inset"),
            "안쪽"
          )
          t.eq(
            await t.css(mark("one", 1), "background-color"),
            acc,
            `${mode} 표시(05-17 accent)`
          )
          t.eq(await t.css(mark("one", 1), "border-radius"), "50%", "하나는 원")
        }
      },
    "UC-30-02 여러 개 — 네모 4 · 켬 · 끔": async (t) => {
      await t.open()
      t.eq(await t.css(mark("many"), "border-radius"), "4px", "네모")
      await t.$(card("many", 0)).click()
      await t.$(card("many", 1)).click()
      t.eq(await t.$("@many-value").textContent(), "order,price", "둘")
      await t.$(card("many", 0)).click()
      t.eq(await t.$("@many-value").textContent(), "price", "하나 끔")
    },
    "UC-30-03 하나 — Tab 한 번 · 방향키가 옮기고 선택": async (t) => {
      await t.open()
      await t.$(input("one")).focus()
      await t.page.keyboard.press("ArrowRight")
      t.eq(await t.$("@one-value").textContent(), "card", "→")
      await t.page.keyboard.press("ArrowUp")
      t.eq(await t.$("@one-value").textContent(), "month", "↑")
      await t.page.keyboard.press("Tab")
      t.ok(
        !(await t.page.evaluate(() =>
          document.activeElement?.closest('[data-testid="one"]')
        )),
        "Tab은 나감"
      )
    },
    "UC-30-04 여러 개 — 카드마다 Tab · Space": async (t) => {
      await t.open()
      await t.$(input("many")).focus()
      await t.page.keyboard.press("Space")
      t.eq(await t.$("@many-value").textContent(), "order", "Space")
      await t.page.keyboard.press("Tab")
      t.eq(await here(t), "price", "Tab")
      await t.page.keyboard.press("Space")
      await t.page.keyboard.press("Space")
      t.eq(await t.$("@many-value").textContent(), "order", "켬 끔")
    },
    "UC-30-05 이름은 제목 + 설명 · 아이콘 안 읽힘 · 안에 링크 · 버튼 없음":
      async (t) => {
        await t.open()
        const a = await t.aria("@one")
        t.ok(
          /radio "월말 청구 이번 달 한도에서 차감합니다\."/.test(a),
          `이름 ${a}`
        )
        t.ok(!/img/.test(a), "아이콘")
        t.eq(
          await t.page
            .locator('[data-testid="one"] .kui-choice-card :is(a, button)')
            .count(),
          0,
          "링크 · 버튼"
        )
      },
    "UC-30-06 막힌 카드 — 흐리지 않음 · 이유가 보이고 읽힘 · 포커스는 닿고 값은 그대로":
      async (t) => {
        await t.open()
        t.eq(await t.css(card("one", 2), "opacity"), "1", "흐리지 않음")
        t.eq(await t.css(mark("one", 2), "opacity"), "0.5", "표시 0.5")
        t.eq(
          await t.css('[data-testid="one"] .kui-choice-card-reason', "color"),
          await t.token("@one", "danger-soft-foreground"),
          "이유 색"
        )
        await t.$(input("one", 1)).focus()
        await t.page.keyboard.press("ArrowDown")
        t.eq(await here(t), "credit", "포커스가 닿음")
        t.eq(
          await t.$(input("one", 2)).getAttribute("aria-disabled"),
          "true",
          "aria-disabled"
        )
        t.ok(
          /10만 원부터/.test(await desc(t, input("one", 2))),
          "이유가 설명으로"
        )
        await t.page.keyboard.press("Space")
        await t.$(card("one", 2)).click({ force: true })
        t.eq(await t.$("@one-value").textContent(), "month", "값 그대로")
        t.ok(await on(t, input("one", 0)), "켜진 것 그대로")
        // 이유가 없으면 0.5 + 포커스 안 닿음
        t.eq(await t.css(card("one", 3), "opacity"), "0.5", "이유 없음")
        t.ok(await t.$(input("one", 3)).isDisabled(), "비활성")
        // 여러 개
        await t.$(input("many", 2)).focus()
        await t.page.keyboard.press("Space")
        await t.$(card("many", 2)).click({ force: true })
        t.eq(await t.$("@many-value").textContent(), "", "여러 개도 그대로")
        t.ok(!(await on(t, input("many", 2))), "꺼진 채")
      },
    "UC-30-07 거절 — 선 danger · 이어짐 · 막히지 않은 첫 카드에 포커스": async (
      t
    ) => {
      await t.open()
      await t.page
        .locator('[data-testid="req-form"] button[type="submit"]')
        .click()
      await t.wait(150)
      t.eq(await here(t), "tax", "포커스")
      t.eq(
        await t.css(card("req", 1), "border-top-color"),
        await t.token("@req", "danger"),
        "선"
      )
      t.ok(/증빙을 선택/.test(await desc(t, input("req", 1))), "이어짐")
      t.ok(!/나중에 바꿀/.test(await t.$("@req").innerText()), "도움말 감춤")
    },
    "UC-30-08 올림 press · 누름 크기 0 · 포커스 카드 바깥 2": async (t) => {
      await t.open({ theme: "web" })
      const a = await t.rect(card("one", 1))
      await t.$(card("one", 1)).hover()
      await t.wait(100)
      t.eq(
        await t.css(card("one", 1), "background-color"),
        await t.token("@one", "press"),
        "올림"
      )
      await t.page.mouse.down()
      t.eq(await t.rect(card("one", 1)), a, "누름")
      await t.page.mouse.up()
      await t.page.keyboard.press("ArrowUp")
      const ring = `[data-testid="one"] .kui-choice-card-ring >> nth=0`
      t.eq(await t.css(ring, "outline-width"), "2px", "고리")
      t.eq(await t.css(ring, "outline-offset"), "2px", "띄움")
      t.eq(await t.rect(ring), await t.rect(card("one", 0)), "카드 상자에")
    },
    "UC-30-09 긴 글에서 표시가 안 밀림 · 360 한 열": async (t) => {
      for (const w of [360, 320]) {
        await t.page.setViewportSize({ width: w, height: 800 })
        await t.open()
        t.eq(await t.overflow(), 0, `${w} 넘침`)
        const c = await t.rect(card("long"))
        const m = await t.rect(mark("long"))
        t.near(c.right - m.right, 13, 0.5, "오른쪽 끝")
        t.eq([m.w, m.h], [20, 20], "표시 20")
        t.eq(
          (await t.rect(card("one", 0))).x,
          (await t.rect(card("one", 1))).x,
          "한 열"
        )
      }
    },
    "UC-30-10 495 한 열 · 496 두 열 · 751 두 열 · 752 세 열": async (t) => {
      await t.open()
      for (const [w, n] of [
        [495, 1],
        [496, 2],
        [751, 2],
        [752, 3],
      ]) {
        const xs = new Set()
        for (const i of [0, 1, 2]) xs.add((await t.rect(card(`w${w}`, i))).x)
        t.eq(xs.size, n, `${w}`)
      }
    },
    "UC-30-10b columns — 1은 752에서도 한 열 · 2는 639 한 열 · 640 두 열(세 장이라 둘째 행)":
      async (t) => {
        await t.open()
        for (const [id, n] of [
          ["c1-752", 1],
          ["c2-639", 1],
          ["c2-640", 2],
        ]) {
          const xs = new Set()
          for (const i of [0, 1, 2]) xs.add((await t.rect(card(id, i))).x)
          t.eq(xs.size, n, id)
        }
      },
    "UC-30-11 설명 · 아이콘 없는 보기 — 빈 영역 없음 · 24 이상": async (t) => {
      await t.open()
      t.eq(
        (await t.rect('[data-testid="alone"] .kui-choice-card-text')).x,
        (await t.rect(body("alone"))).x,
        "왼쪽부터"
      )
      t.ok((await t.rect(body("alone"))).h >= 24, "24")
    },
    "UC-30-12 폼 값 · 자바스크립트 없이": async (t) => {
      await t.open()
      await t.page.locator('[data-testid="echo"] button[type="submit"]').click()
      t.eq(
        await t.$("@echo-out").textContent(),
        "pay=card&event=order&event=price",
        "값"
      )
    },
    "UC-30-12 자바스크립트 없이도 값이 나감": noJs(async (t) => {
      // 하이드레이션 전: 자바스크립트 끔 — 서버 HTML · 브라우저 기본 동작을 검사한다
      await t.page.goto(`${t.base}/parts/choice-card`)
      await t.page
        .locator('[data-testid="f"] label', { hasText: "월말 청구" })
        .click()
      await t.page.locator('[data-testid="echo"] button[type="submit"]').click()
      await t.page.waitForURL(/pay=/)
      t.eq(new URL(t.page.url()).searchParams.get("pay"), "month", "값")
    }),
    "UC-30-13 밀도 — 여백 · radius · 아이콘 20": async (t) => {
      for (const d of DENS) {
        await t.open({ density: d, radius: "base" })
        t.eq(await t.css(card("one"), "padding-top"), P[d], `${d} 여백`)
        t.eq(
          await t.css(card("one"), "border-top-left-radius"),
          { compact: "8px", regular: "8px", roomy: "12px" }[d],
          `${d} radius`
        )
        const i = await t.rect('[data-testid="one"] .kui-choice-card-icon svg')
        t.eq([i.w, i.h], [20, 20], `${d} 아이콘`)
      }
    },
    "읽기 전용 · 비활성 — 값 그대로 · 모양": async (t) => {
      await t.open()
      await t.$(card("ro", 1)).click({ force: true })
      t.ok(await on(t, input("ro", 0)), "하나")
      t.eq(
        await t.css(mark("ro", 0), "background-color"),
        await t.token("@ro", "surface-secondary"),
        "표시 바탕"
      )
      t.eq(await t.css("@ro", "opacity"), "1", "흐리지 않음")
      await t.$(card("ro-many", 1)).click({ force: true })
      t.ok(!(await on(t, input("ro-many", 1))), "여러 개")
      t.eq(await fade(t, mark("dis")), 0.5, "비활성")
      t.ok(/항목이 없습니다/.test(await t.$("@none").innerText()), "보기 0개")
    },
    "UC-30-14 강제 색상 — 켜짐 2px · 표시가 보임": forced(async (t) => {
      await t.open()
      t.eq(await t.css(card("one", 0), "border-top-width"), "2px", "카드")
      t.eq(await t.css(mark("one", 0), "border-top-width"), "2px", "표시")
      t.eq(
        await t.css(
          '[data-testid="one"] .kui-choice-card-mark svg >> nth=1',
          "visibility"
        ),
        "hidden",
        "꺼진 체크는 안 보임"
      )
    }),
    "긴 글 — 360 · 320 · 세 밀도 넘침 0": noOverflow,
  },
}

const sw = {
  slug: "switch",
  tests: {
    "표 셀 안 보이는 글 없는 스위치 — 이름 = aria-label · 글 칸 없음(행 = 트랙 너비) · 터치 영역 24 이상 · 눌러 켬":
      async (t) => {
        await t.open()
        t.eq(
          await t.page
            .getByRole("switch", { name: "유기농 쌀 10kg 노출", exact: true })
            .count(),
          1,
          "이름 = aria-label"
        )
        const m = await t.$("@cell-brown").evaluate((root) => {
          const R = (e) => e.getBoundingClientRect()
          const row = root.querySelector(".kui-choice-row")
          const track = root.querySelector(".kui-switch-track")
          return {
            text: root.querySelectorAll(".kui-choice-text").length,
            row: [R(row).width, R(row).height],
            track: R(track).width,
            root: R(root).width,
          }
        })
        t.eq(m.text, 0, "글 칸 없음")
        t.near(m.row[0], m.track, 0.5, `행 너비 = 트랙 너비(${m.track})`)
        t.near(
          m.root,
          m.track,
          0.5,
          "루트 너비 = 트랙 너비 — 오른쪽 빈 자리 없음"
        )
        t.ok(m.row[0] >= 24 && m.row[1] >= 24, `터치 영역 ${m.row}`)
        await t.$(row("cell-brown")).click()
        t.ok(await on(t, input("cell-brown")), "눌러 켬")
      },
    "D8 후속 행 전체가 클릭 영역 — 글 밖 행 끝을 눌러도 켬": async (t) => {
      await t.open()
      await rowEnd(t, row("base"))
      t.ok(await on(t, input("base")), "켬")
      t.eq(await t.$("@base-count").textContent(), "1", "onChange")
    },
    "05 20-5 하이드레이션 전에 누른 스위치 — 붙은 직후 받음 · onChange 한 번 · 그 값에서 이어짐":
      async (t) => {
        const press = (sel) => t.page.locator(sel).evaluate((i) => i.click())
        await beforeHydration(t, "switch", async () => {
          await press(input("early"))
          await press(input("early-u"))
        })
        t.eq(
          await t.$("@early-out").textContent(),
          "true|1",
          "제어됨 — 알림 한 번"
        )
        t.ok(await on(t, input("early")), "제어됨 — 켜짐")
        t.ok(await on(t, input("early-u")), "조절 안 됨 — 켜짐")
        // 하이드레이션 후 클릭은 이어받은 값에서 시작 — 한 번 누르면 꺼짐
        await t.$('[data-testid="early"] .kui-switch-row').click()
        t.eq(await t.$("@early-out").textContent(), "false|2", "이어짐")
        await t.$('[data-testid="early-u"] .kui-switch-row').click()
        t.ok(!(await on(t, input("early-u"))), "조절 안 됨 — 이어짐")
      },
    "05 20-5 하이드레이션 전 누름 — 마감(읽기 전용 · 응답 기다림) · 비활성은 받지 않음":
      (t) =>
        earlyLocked(t, "switch", [["early-ro"], ["early-pend"], ["early-dis"]]),
    "UC-34-01 글과 손잡이가 바로 뒤집음 · 색 · 40×20 · 크기 변화 0": async (
      t
    ) => {
      for (const mode of ["light", "dark"]) {
        await t.open({ theme: "web", mode })
        const track = '[data-testid="base"] .kui-switch-track'
        const thumb = '[data-testid="base"] .kui-switch-thumb'
        await t.page.mouse.move(0, 0)
        await t.wait(50)
        const a = await t.rect("@base")
        const tr = await t.rect(track)
        t.eq([tr.w, tr.h], [40, 20], "40×20")
        const th = await t.rect(thumb)
        t.eq([th.w, th.h], [22, 16], "손잡이 22×16")
        t.eq(
          await t.css(track, "background-color"),
          await t.token("@base", "field-border"),
          "꺼짐 — 입력 칸 선 색(비텍스트 대비 3:1)"
        )
        await t.$(track).click()
        t.ok(await on(t, input("base")), "손잡이")
        await t.page.mouse.move(0, 0)
        await t.wait(350)
        t.eq(
          await t.css(track, "background-color"),
          await t.token("@base", "accent"),
          `${mode} 켜짐`
        )
        t.eq(
          await t.css(thumb, "background-color"),
          await t.token("@base", "accent-foreground"),
          `${mode} 손잡이`
        )
        t.eq(await t.rect("@base"), a, "상자")
        await t.$('[data-testid="base"] .kui-choice-text').click()
        t.ok(!(await on(t, input("base"))), "글")
        t.eq(
          await t.$('[data-testid="base"] .kui-choice-text').textContent(),
          "알림 받기",
          "글 그대로"
        )
        t.eq(await t.$("@base-count").textContent(), "2", "onChange")
      }
    },
    "UC-34-02 Space만 뒤집음 · Enter는 폼 제출": async (t) => {
      await t.open()
      await t.$(input("base")).focus()
      await t.page.keyboard.press("Enter")
      t.ok(!(await on(t, input("base"))), "폼 밖 Enter")
      await t.page.keyboard.press("Space")
      t.ok(await on(t, input("base")), "Space")
      await t.$(input("enter")).focus()
      await t.page.keyboard.press("Enter")
      t.ok(!(await on(t, input("enter"))), "폼 안 Enter는 안 뒤집음")
      t.eq(await t.$("@submits").textContent(), "1", "제출")
    },
    "UC-34-03 역할 switch · 이름 · 켜짐이 읽힘": async (t) => {
      await t.open()
      t.ok(/switch "알림 받기"/.test(await t.aria("@base")), "꺼짐")
      await t.$(row("base")).click()
      t.ok(/switch "알림 받기" \[checked\]/.test(await t.aria("@base")), "켜짐")
      t.ok(!/켜짐/.test(await t.aria("@base")), "이름에 켜짐 없음")
    },
    "UC-34-04 실패하면 값이 되돌아가고 읽힘": async (t) => {
      await t.open()
      // 실패하는 때를 테스트가 정한다(데모의 0.3초 대신) — 「바로 켜짐」을 검사하기 전에 끝나지 않게
      await t.page.evaluate(() => (window.__kuiHold = true))
      await t.$(row("fail")).click()
      t.ok(await on(t, input("fail")), "바로 켜짐")
      await t.page.waitForFunction(() => typeof window.__kuiFail === "function")
      await t.page.evaluate(() => window.__kuiFail())
      await t.page.waitForFunction(
        () =>
          !document.querySelector(
            '[data-testid="fail"] input:not([type="hidden"])'
          ).checked
      )
      t.ok(!(await on(t, input("fail"))), "되돌아감")
      t.ok(/저장하지 못했습니다/.test(await t.$("@note").textContent()), "알림")
    },
    "UC-34-04 실패 — 빠르게 두 번 눌러도 앞 되돌림이 지워져 저장된 값(꺼짐)으로 끝남(W2 D2 6)":
      async (t) => {
        // 데모의 0.3초를 테스트가 옮긴다 — 두 번째 클릭이 앞 되돌림보다 먼저 오게(부하와 상관없이).
        // 심기만 한 시계(page.clock.install)는 실제 시간을 따라 흘러 클릭 사이에 0.3초가 지나면 되돌림이 돈다 — 열고 멈추는 t.openHeld로(check:test-waits ⑬)
        await t.openHeld()
        await t.$(row("fail")).click()
        await t.$(row("fail")).click()
        t.ok(!(await on(t, input("fail"))), "두 번째 누름은 바로 꺼짐")
        await t.tick(1000)
        t.ok(!(await on(t, input("fail"))), "되돌림 뒤 저장된 값")
        await t.$(row("fail")).click()
        t.ok(await on(t, input("fail")), "다시 누르면 바로 켜짐")
        await t.tick(1000)
        t.ok(!(await on(t, input("fail"))), "한 번 되돌아감")
      },
    "UC-34-05 응답 전 다시 눌러도 나가지 않음 · 흐리지 않음 · 포커스 그대로":
      async (t) => {
        await t.open()
        // 응답하는 때를 테스트가 정한다(데모의 0.8초 대신) — 다시 누르는 동안 끝나지 않게
        await t.page.evaluate(() => (window.__kuiHold = true))
        await t.$(row("lock")).click()
        await t.$(row("lock")).click({ force: true })
        await t.page.keyboard.press("Space")
        t.eq(await t.$("@lock-count").textContent(), "1", "한 번")
        t.ok(await on(t, input("lock")), "켜짐")
        t.ok(await at(t, input("lock")), "포커스")
        await t.page.mouse.move(0, 0)
        await t.wait(50)
        t.eq(await t.css("@lock", "opacity"), "1", "흐림 없음")
        t.eq(
          await t.css(
            '[data-testid="lock"] .kui-switch-track',
            "background-color"
          ),
          await t.css(
            '[data-testid="uncontrolled"] .kui-switch-track',
            "background-color"
          ),
          "모양 그대로"
        )
        t.ok(await at(t, input("lock")), "포커스")
        t.eq(await t.$("@lock-count").textContent(), "1", "응답 전 한 번")
        await t.page.evaluate(() => window.__kuiDone())
        await t.page.waitForFunction(
          () =>
            !document.querySelector('[data-testid="lock"][data-pending-field]')
        )
        await t.$(row("lock")).click()
        t.eq(await t.$("@lock-count").textContent(), "2", "끝난 뒤")
      },
    "UC-34-06 설명은 글 시작에 맞고 설명으로 읽힘": async (t) => {
      await t.open()
      t.ok(/주문이 바뀔 때마다/.test(await desc(t, input("desc"))), "읽힘")
      const range = await t
        .$('[data-testid="desc"] .kui-switch-help')
        .evaluate((el) => {
          const r = document.createRange()
          r.selectNodeContents(el)
          return r.getBoundingClientRect().x
        })
      t.near(
        range,
        (await t.rect('[data-testid="desc"] .kui-choice-text')).x,
        0.5,
        "시작"
      )
    },
    "UC-34-07 비활성 0.5 · 읽기 전용은 흐리지 않음 · 값 그대로": async (t) => {
      await t.open()
      t.eq(
        await fade(t, '[data-testid="dis"] .kui-switch-track'),
        0.5,
        "비활성"
      )
      await t.$(row("dis")).click({ force: true })
      t.ok(!(await on(t, input("dis"))), "비활성 값")
      await t.$(row("ro")).click({ force: true })
      await t.$(input("ro")).focus()
      await t.page.keyboard.press("Space")
      t.ok(!(await on(t, input("ro"))), "읽기 전용 값")
      t.eq(await t.css("@ro", "opacity"), "1", "흐리지 않음")
      t.eq(
        await t.css(
          '[data-testid="ro-on"] .kui-switch-track',
          "background-color"
        ),
        await t.token("@ro-on", "surface-secondary"),
        "바탕"
      )
      t.eq(
        await t.$(input("ro")).getAttribute("aria-readonly"),
        "true",
        "aria-readonly"
      )
    },
    "UC-34-08 새로고침 뒤 앱 값대로 · 자바스크립트 없이 폼 값": noJs(
      async (t) => {
        // 하이드레이션 전: 자바스크립트 끔 — 서버 HTML · 브라우저 기본 동작을 검사한다
        await t.page.goto(`${t.base}/parts/switch`)
        t.ok(
          await t.page
            .locator('[data-testid="uncontrolled"] input')
            .isChecked(),
          "서버 그림이 켜짐"
        )
        await t.page.locator('[data-testid="f"] label').click()
        await t.page
          .locator('[data-testid="echo"] label', { hasText: "문자" })
          .click()
        await t.page
          .locator('[data-testid="echo"] button[type="submit"]')
          .click()
        await t.page.waitForURL(/sms=/)
        t.eq(new URL(t.page.url()).search, "?sms=yes", "값")
      }
    ),
    "폼 값 · 처음 값": async (t) => {
      await t.open()
      const f = t.page.locator('[data-testid="echo"]')
      await f.locator('button[type="submit"]').click()
      t.eq(await t.$("@echo-out").textContent(), "mail=yes", "값")
      await t.$(row("f")).click()
      await f.locator('button[type="submit"]').click()
      t.eq(await t.$("@echo-out").textContent(), "", "끔")
      await f.locator('button[type="reset"]').click()
      t.ok(await on(t, input("f")), "처음 값")
    },
    "UC-34-09 긴 글 — 360 · 320 넘침 0 · 스위치 40×20 그대로 · 줄 24": async (
      t
    ) => {
      await noOverflow(t)
      const tr = await t.rect('[data-testid="long"] .kui-switch-track')
      t.eq([tr.w, tr.h], [40, 20], "40×20")
      t.ok((await t.rect(row("long"))).h >= 24, "24")
    },
    "UC-34-10 밀도 — 40×20 · 글 b 400": async (t) => {
      for (const d of DENS) {
        await t.open({ density: d })
        t.eq((await t.rect('[data-testid="base"] .kui-switch-track')).w, 40, d)
        t.eq(await t.css(row("base"), "font-size"), FS[d], `${d} 글`)
        t.eq(await t.css(row("base"), "font-weight"), "400", `${d} 굵기`)
      }
    },
    "UC-34-11 강제 색상 — 켜짐 2px · 손잡이 위치": forced(async (t) => {
      await t.open()
      t.eq(
        await t.css(
          '[data-testid="uncontrolled"] .kui-switch-track',
          "border-top-width"
        ),
        "2px",
        "켜짐"
      )
      t.eq(
        await t.css(
          '[data-testid="base"] .kui-switch-track',
          "border-top-width"
        ),
        "1px",
        "꺼짐"
      )
      const tr = await t.rect('[data-testid="uncontrolled"] .kui-switch-track')
      const th = await t.rect('[data-testid="uncontrolled"] .kui-switch-thumb')
      t.ok(th.x - tr.x > 10 && th.right <= tr.right, "켜진 쪽에")
      t.eq([tr.w, tr.h], [40, 20], "크기 그대로")
    }),
    "UC-34-11 동작 줄이기 — 손잡이가 미끄러지지 않음": reduced(async (t) => {
      await t.open()
      const d = await t.css(
        '[data-testid="base"] .kui-switch-thumb',
        "transition-duration"
      )
      t.ok(parseFloat(d) < 0.001, d)
    }),
    "UC-34-12 꺼짐 비텍스트 대비 — 트랙/페이지 · 손잡이/트랙 3:1 이상(네 테마 · WCAG 1.4.11)":
      async (t) => {
        for (const theme of ["web", "admin"])
          for (const mode of ["light", "dark"]) {
            await t.open({ theme, mode })
            const [track, thumb, page] = await t.page.evaluate(() => {
              const bg = (e) => getComputedStyle(e).backgroundColor
              const sw = document.querySelector('[data-testid="base"]')
              const i = document.createElement("i")
              i.style.background = "var(--page)"
              sw.closest(".kui-scope").append(i)
              const p = bg(i)
              i.remove()
              return [
                bg(sw.querySelector(".kui-switch-track")),
                bg(sw.querySelector(".kui-switch-thumb")),
                p,
              ]
            })
            const a = contrast(track, page)
            const b = contrast(thumb, track)
            t.ok(
              a >= 3,
              `${theme} ${mode} 트랙/페이지 ${a.toFixed(2)} (${track} · ${page})`
            )
            t.ok(
              b >= 3,
              `${theme} ${mode} 손잡이/트랙 ${b.toFixed(2)} (${thumb} · ${track})`
            )
          }
      },
  },
}

export default [checkbox, radio, choiceCard, sw]
