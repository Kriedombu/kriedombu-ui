// 31 Select · SortMenu · 33 MultiSelect — 명세 10의 테스트 케이스와 유즈케이스

import { axeViolations } from "../axe.mjs"
import { openAxe } from "../open-axe.mjs"
import { WAIT_MS } from "../lib.mjs"
import { focusIs as focusSettles } from "../overlay-lib.mjs"

const DENS = [
  ["compact", 32, "14px"],
  ["regular", 40, "16px"],
  ["roomy", 48, "16px"],
]
const trig = (id) => `[data-testid="${id}"] .kui-select-trigger`
const text = (id) => `[data-testid="${id}"] .kui-select-text`
const panel = ".kui-list-panel"
const opt = (n) => `.kui-list-panel .kui-option >> nth=${n}`
const open = async (t, id) => {
  await t.$(trig(id)).click()
  await t.page.locator(panel).waitFor()
  // 나타나는 모션이 끝나고 패널이 제자리에 멈춘 뒤(시각을 세지 않는다)
  await t.still(panel)
}
const closed = async (t) => {
  await t.page.locator(panel).waitFor({ state: "detached", timeout: WAIT_MS })
  // 포커스가 필드로 돌아오는 프레임
  await t.wait(80)
}
const focusIs = (t, sel) =>
  t.$(sel).evaluate((el) => el === document.activeElement)
/** 지금 포커스가 있는 항목의 글 */
const line = (t) =>
  t.page.evaluate(() => {
    const el = document.activeElement
    return el?.getAttribute("role") === "option" ? el.textContent : ""
  })
const name = (t, id) => t.$(`[data-testid="${id}"]`).ariaSnapshot()
const desc = (t, sel) =>
  t.$(sel).evaluate((el) =>
    (el.getAttribute("aria-describedby") ?? "")
      .split(" ")
      .filter(Boolean)
      .map((id) => document.getElementById(id)?.textContent ?? "")
      .join("|")
  )
const textX = (t, sel) =>
  t.$(sel).evaluate((el) => {
    const r = document.createRange()
    r.selectNodeContents(el)
    return r.getBoundingClientRect().x
  })
const noOverflow = async (t) => {
  for (const [d] of DENS)
    for (const w of [360, 320]) {
      await t.page.setViewportSize({ width: w, height: 800 })
      await t.open({ density: d })
      t.eq(await t.overflow(), 0, `${d} ${w} 넘침`)
    }
}
const noJs = (f) => Object.assign(f, { context: { javaScriptEnabled: false } })
const forced = (f) => Object.assign(f, { context: { forcedColors: "active" } })
const reduced = (f) =>
  Object.assign(f, { context: { reducedMotion: "reduce" } })

const select = {
  slug: "select",
  tests: {
    "열자마자 고름 — 패널이 커지는 모션이 없어 페이지 스크롤이 그대로": async (
      t
    ) => {
      await t.open()
      await t.page.evaluate(() => window.scrollTo(0, 20))
      await t.$(trig("base")).focus()
      await t.wait(100)
      const sy = await t.page.evaluate(() => scrollY)
      const tf = await t.page.evaluate(() => {
        const el = document.createElement("div")
        el.className = "kui-list-panel"
        document.body.append(el)
        const s = getComputedStyle(el)
        const v = [
          s.getPropertyValue("--tw-enter-scale").trim(),
          s.getPropertyValue("--tw-enter-translate-y").trim(),
        ]
        el.remove()
        return v
      })
      t.eq(tf, ["1", "0"], "나타나기만")
      await t.$(trig("base")).click()
      await t.$(opt(3)).click()
      await closed(t)
      t.eq(await t.page.evaluate(() => scrollY), sy, "스크롤")
    },
    "UC-31-01 빈 필드 → 셋째 보기 → 글 · onChange 1 · 다시 열면 체크(바탕 없음)":
      async (t) => {
        await t.open({ theme: "web" })
        t.eq(
          await t.$(text("base")).textContent(),
          "선택해 주십시오",
          "자리 표시자"
        )
        t.eq(
          await t.css(text("base"), "color"),
          await t.token("@base", "field-placeholder"),
          "보조 텍스트"
        )
        await open(t, "base")
        await t.$(opt(3)).click()
        await closed(t)
        t.eq(await t.$(text("base")).textContent(), "인천", "글")
        t.eq(await t.$("@base-value").textContent(), "incheon", "값")
        t.eq(await t.$("@base-count").textContent(), "1", "onChange")
        t.ok(await focusIs(t, trig("base")), "포커스는 필드")
        await t.page.mouse.move(0, 0)
        await open(t, "base")
        t.eq(
          await t.css(`${opt(3)} >> .kui-option-check`, "visibility"),
          "visible",
          "체크"
        )
        t.eq(
          await t.css(`${opt(0)} >> .kui-option-check`, "visibility"),
          "hidden",
          "다른 항목"
        )
        const o = await t.rect(opt(3))
        const c = await t.rect(`${opt(3)} >> .kui-option-check`)
        t.ok(o.right - c.right < 12, "오른쪽")
        await t.page.keyboard.press("ArrowDown")
        t.eq(
          await t.css(opt(3), "background-color"),
          "rgba(0, 0, 0, 0)",
          "고른 항목 바탕 없음"
        )
        t.eq(
          await t.css(opt(4), "background-color"),
          await t.token(panel, "hover"),
          "올림"
        )
      },
    "UC-31-02 Space로 엶 · End · Home · 글자 · Enter 고르고 닫힘 · 포커스 필드":
      async (t) => {
        await t.open()
        for (const k of ["Enter", "Space", "ArrowDown", "ArrowUp"]) {
          await t.$(trig("base")).focus()
          await t.page.keyboard.press(k)
          await t.page.locator(panel).waitFor({ timeout: WAIT_MS })
          await t.wait(150)
          t.ok(await line(t), `${k}로 열리고 항목에 포커스`)
          await t.page.keyboard.press("Escape")
          await closed(t)
        }
        await t.page.keyboard.press("Space")
        await t.wait(250)
        await t.page.keyboard.press("End")
        t.eq(await line(t), "광주", "End")
        await t.page.keyboard.press("Home")
        t.eq(await line(t), "서울", "Home")
        await t.page.keyboard.press("ArrowDown")
        t.eq(await line(t), "부산", "↓")
        await t.page.keyboard.press("ArrowDown")
        t.eq(await line(t), "인천", "비활성 건너뜀")
        await t.page.keyboard.press("ArrowUp")
        t.eq(await line(t), "부산", "↑")
        await t.page.keyboard.press("Enter")
        await closed(t)
        t.eq(await t.$("@base-value").textContent(), "busan", "Enter")
        t.ok(await focusIs(t, trig("base")), "포커스")
        // 글자 — 한글은 입력기가 키를 Process로 내보내 react-aria가 글자를 받지 못한다(영문 · 숫자만)
        await t.$(trig("inco")).focus()
        await t.page.keyboard.press("Enter")
        await t.wait(250)
        await t.page.keyboard.press("c")
        await t.wait(100)
        t.eq(await line(t), "CIF", "글자")
        await t.page.keyboard.press("Escape")
        await closed(t)
      },
    "UC-31-03 Esc · 바깥 — 값 그대로 · 포커스는 필드": async (t) => {
      await t.open()
      await open(t, "base")
      await t.page.keyboard.press("ArrowDown")
      await t.page.keyboard.press("Escape")
      await closed(t)
      t.eq(await t.$("@base-value").textContent(), "null", "값")
      t.ok(await focusIs(t, trig("base")), "Esc 포커스")
      await open(t, "base")
      await t.page.mouse.click(900, 20)
      await closed(t)
      t.eq(await t.$("@base-value").textContent(), "null", "값")
      await t.wait(100)
      t.ok(await focusIs(t, trig("base")), "바깥 포커스")
    },
    "Tab은 패널을 닫고 다음 필드": async (t) => {
      await t.open()
      await t.$(trig("base")).focus()
      await t.page.keyboard.press("Enter")
      await t.page.locator(panel).waitFor()
      await t.wait(250)
      await t.page.keyboard.press("Tab")
      await closed(t)
      await t.wait(100)
      await focusSettles(t, "after", "다음 필드")
      t.eq(await t.$("@base-value").textContent(), "null", "값 그대로")
    },
    "UC-31-04 감춘 라벨도 이름 · 필수가 읽힘 · 별표 안 읽힘 · 오류 이어짐 · axe 0":
      async (t) => {
        await t.open()
        t.ok(
          /button "선택해 주십시오 바이어 필수"/.test(await name(t, "req")),
          `이름 ${await name(t, "req")}`
        )
        t.ok(/라벨 없는 필드 필수/.test(await name(t, "aria")), "aria-label")
        t.ok(!/\*/.test(await name(t, "star")), "별표 안 읽힘")
        t.eq(
          await t.css(
            '[data-testid="star"] .kui-field-label',
            "content",
            "::after"
          ),
          '"*" / ""',
          "별표는 보임"
        )
        await t.page
          .locator('[data-testid="req-form"] button[type="submit"]')
          .click()
        await t.wait(150)
        t.ok(
          /바이어를 선택해 주십시오/.test(await desc(t, trig("req"))),
          "이어짐"
        )
        const run = async () =>
          (
            await axeViolations(t.page, {
              root: '[data-testid="req"]',
              rules: ["aria-allowed-attr"],
            })
          ).length
        t.eq(await run(), 0, "axe")
        // 검사한 것: 버튼에 aria-required를 붙이면 걸린다 — 그래서 이름에 넣는다(05 정-18)
        await t
          .$(trig("req"))
          .evaluate((el) => el.setAttribute("aria-required", "true"))
        t.eq(await run(), 1, "aria-required를 붙이면 axe에 걸림")
      },
    "UC-31-05 「정하지 않음」 — 맨 위 · onChange(null) · 다시 고름 · 처음 null은 자리 표시자":
      async (t) => {
        await t.open()
        t.eq(await t.$(text("inco")).textContent(), "선택해 주십시오", "처음")
        await open(t, "inco")
        t.eq(await t.$(opt(0)).textContent(), "정하지 않음", "맨 위")
        t.eq(
          await t.css(`${opt(0)} >> .kui-option-check`, "visibility"),
          "hidden",
          "처음에는 체크 없음"
        )
        await t.$(opt(1)).click()
        await closed(t)
        t.eq(await t.$("@inco-last").textContent(), "fob", "FOB")
        await open(t, "inco")
        await t.$(opt(0)).click()
        await closed(t)
        t.eq(await t.$("@inco-last").textContent(), "null", "null")
        t.eq(await t.$(text("inco")).textContent(), "정하지 않음", "필드의 글")
        t.ok(
          !(await t.$(text("inco")).getAttribute("data-empty")) &&
            (await t.$(text("inco")).getAttribute("data-empty")) === null,
          "흐리지 않음"
        )
        await open(t, "inco")
        t.eq(
          await t.css(`${opt(0)} >> .kui-option-check`, "visibility"),
          "visible",
          "그 항목에 체크"
        )
        await t.$(opt(2)).click()
        await closed(t)
        t.eq(await t.$("@inco-last").textContent(), "cif", "다시")
      },
    "처음 null에서 「정하지 않음」을 고르면 필드에 글(값은 그대로 null)":
      async (t) => {
        await t.open()
        await open(t, "inco")
        await t.$(opt(0)).click()
        await closed(t)
        t.eq(await t.$(text("inco")).textContent(), "정하지 않음", "글")
      },
    "UC-31-06 거절 — 선 danger · 글 시작 맞춤 · 도움말 감춤 · 포커스": async (
      t
    ) => {
      await t.open()
      await t.page
        .locator('[data-testid="req-form"] button[type="submit"]')
        .click()
      await t.wait(150)
      t.ok(await focusIs(t, trig("req")), "포커스")
      t.eq(
        await t.css(trig("req"), "border-top-color"),
        await t.token("@req", "danger"),
        "선"
      )
      t.ok(!/신용장을/.test(await t.$("@req").innerText()), "도움말 감춤")
      t.near(
        (await t.rect('[data-testid="req"] .kui-field-note')).x,
        await textX(t, text("req")),
        0.5,
        "글 시작"
      )
      await t.$(trig("req")).hover()
      t.eq(
        await t.css(trig("req"), "border-top-color"),
        await t.token("@req", "danger"),
        "올림이 덮지 않음"
      )
    },
    "UC-31-07 읽기 전용 · 저장 중 · 비활성 — 안 열림 · 값 그대로 · 모양":
      async (t) => {
        await t.open()
        for (const id of ["ro", "pend"]) {
          await t.$(trig(id)).click()
          await t.wait(200)
          t.eq(await t.page.locator(panel).count(), 0, `${id} 누름`)
          for (const k of ["Enter", "ArrowDown", "ArrowRight", "ArrowLeft"])
            await t.page.keyboard.press(k)
          await t.type("부")
          await t.wait(200)
          t.eq(await t.page.locator(panel).count(), 0, `${id} 키`)
          t.eq(await t.$(text(id)).textContent(), "서울", `${id} 값`)
        }
        t.eq(
          await t.css(trig("ro"), "background-color"),
          await t.token("@ro", "surface-secondary"),
          "읽기 전용 바탕"
        )
        t.ok(/읽기 전용/.test(await name(t, "ro")), "읽힘")
        t.eq(
          await t.css(trig("ro-bad"), "border-top-color"),
          await t.token("@ro-bad", "danger"),
          "오류 + 읽기 전용은 오류 선"
        )
        t.eq(
          await t.css(trig("pend"), "background-color"),
          await t.token("@pend", "surface"),
          "저장 중 모양 그대로"
        )
        t.eq(await t.css("@dis", "opacity"), "0.5", "비활성")
        t.ok(await t.$(trig("dis")).isDisabled(), "비활성")
        t.eq(
          await t.css(trig("warn"), "background-color"),
          await t.token("@warn", "warning-soft"),
          "주의 바탕"
        )
        t.eq(
          await t.css(trig("warn"), "border-top-color"),
          await t.token("@warn", "warning-soft-foreground"),
          "주의 선"
        )
      },
    "UC-31-08 긴 보기 — 패널이 화면 안 · 줄바꿈 · 필드 너비 이상 · 320": async (
      t
    ) => {
      for (const w of [1280, 360, 320]) {
        await t.page.setViewportSize({ width: w, height: 700 })
        await t.open()
        await open(t, "long")
        const p = await t.rect(panel)
        const f = await t.rect(trig("long"))
        t.ok(p.x >= 0 && p.right <= w, `${w} 화면 안 ${p.x}-${p.right}`)
        t.ok(p.w >= f.w - 0.5, `${w} 필드 너비 이상`)
        t.ok((await t.rect(opt(0))).h > 40, `${w} 줄바꿈`)
        t.eq(await t.overflow(), 0, `${w} 넘침`)
        t.eq(
          await t.$(opt(0)).evaluate((el) => el.scrollWidth - el.clientWidth),
          0,
          `${w} 항목 안 넘침`
        )
      }
    },
    "UC-31-09 보기 0개는 글 · 200개는 패널 안 스크롤 · 없는 값은 자리 표시자":
      async (t) => {
        await t.open()
        await open(t, "none")
        t.ok(/항목이 없습니다/.test(await t.$(panel).innerText()), "0개")
        await t.page.keyboard.press("Escape")
        await closed(t)
        await open(t, "many")
        const p = await t.rect(panel)
        t.ok(p.y >= 0 && p.bottom <= 900, "화면 안")
        t.ok(
          await t
            .$(panel)
            .evaluate((el) => el.scrollHeight > el.clientHeight + 100),
          "스크롤"
        )
        await t.page.keyboard.press("End")
        await t.wait(100)
        t.eq(await line(t), "200번 거래처", "끝")
        await t.page.keyboard.press("Escape")
        await closed(t)
        t.eq(
          await t.$(text("ghost")).textContent(),
          "선택해 주십시오",
          "없는 값"
        )
      },
    "UC-31-10 SortMenu — 이름 · 값 · 체크 · 너비는 글 길이 · 아래가 안 밀림":
      async (t) => {
        await t.open()
        t.ok(
          /button "최신순 — 정렬 변경"/.test(
            await name(t, "sort").catch(() => "")
          ) ||
            /최신순 — 정렬 변경/.test(
              await t.$("@sort").evaluate((el) => el.textContent)
            ),
          "이름"
        )
        const gap = async () =>
          (await t.rect("@below")).y - (await t.rect("@sort")).y
        const y = await gap()
        const w = (await t.rect("@sort")).w
        await t.$("@sort").click()
        await t.page.getByRole("menu", { name: "정렬" }).waitFor()
        await t.page.getByRole("menuitemradio", { name: "낮은 가격순" }).click()
        await t.page
          .getByRole("menu")
          .waitFor({ state: "detached", timeout: WAIT_MS })
        await t.wait(150)
        t.eq(await t.$("@sort-count").textContent(), "1", "onChange")
        t.ok(
          /^낮은 가격순 — 정렬 변경$/.test(
            await t.$("@sort").evaluate((el) => el.textContent)
          ),
          "글과 이름"
        )
        t.ok((await t.rect("@sort")).w > w, "너비는 글 길이")
        t.near(await gap(), y, 0.5, "안 밀림")
        t.ok(await focusIs(t, "@sort"), "포커스")
        await t.page.keyboard.press("Enter")
        await t.page.getByRole("menu").waitFor()
        await t.wait(250)
        t.ok(
          await t.page
            .getByRole("menuitemradio", { name: "낮은 가격순" })
            .evaluate((el) => el.getAttribute("aria-checked") === "true"),
          "고른 것"
        )
        await t.page.getByRole("menuitemradio", { name: "낮은 가격순" }).click()
        await t.wait(400)
        t.eq(await t.$("@sort-count").textContent(), "1", "같은 값은 안 부름")
      },
    "SortMenu — 칩 옆은 32(세 밀도) · 밀도를 따르는 높이 · 값 없으면 「정렬」":
      async (t) => {
        for (const [d, h] of DENS) {
          await t.open({ density: d })
          t.eq((await t.rect("@sort")).h, h, `${d} 높이`)
          t.eq((await t.rect("@sort-chip")).h, 32, `${d} 칩 옆`)
          t.eq((await t.rect(trig("fit-chip"))).h, 32, `${d} 칩 옆 필드`)
        }
        t.ok(
          /^정렬 — 정렬 변경$/.test(
            await t.$("@sort-none").evaluate((el) => el.textContent)
          ),
          "값 없음"
        )
      },
    "UC-31-11 빠르게 두 번 누르면 값 그대로": async (t) => {
      await t.open()
      // 시계무관: 누를 때마다 패널을 열고 닫는다 — 고르기가 없어 값 · onChange는 사이와 무관
      await t.dbl(t.$(trig("base")))
      await t.wait(400)
      t.eq(await t.$("@base-count").textContent(), "0", "onChange")
      t.eq(await t.$("@base-value").textContent(), "null", "값")
    },
    "UC-31-12 밀도 — 높이 · 글 · 세로 가운데 · 옆 버튼과 같음 · 패널도 스코프의 밀도":
      async (t) => {
        for (const [d, h, fs] of DENS) {
          await t.open({ density: d })
          const f = await t.rect(trig("fit"))
          t.eq(f.h, h, `${d} 높이`)
          t.eq((await t.rect("@btn")).h, h, `${d} 버튼`)
          t.eq(await t.css(text("fit"), "font-size"), fs, `${d} 글`)
          const x = await t.rect(text("fit"))
          t.near(x.y + x.h / 2, f.y + f.h / 2, 0.6, `${d} 세로 가운데`)
        }
        await t.open({ density: "compact" })
        await open(t, "roomy")
        t.eq(
          await t.$(panel).getAttribute("data-density"),
          "roomy",
          "패널의 밀도"
        )
        t.eq((await t.rect(opt(0))).h, 48, "보기 항목 48")
        t.ok((await t.css(panel, "box-shadow")) !== "none", "패널의 그림자")
        await t.page.keyboard.press("Escape")
        await closed(t)
        await t.$("@sort-roomy").click()
        await t.page.getByRole("menu").waitFor()
        await t.still('[role="menu"]')
        t.eq((await t.rect(".kui-menu-item")).h, 48, "정렬 메뉴 항목 48")
      },
    "UC-31-13 폼 값은 value · 처음 값 · 폼 동작": async (t) => {
      await t.open()
      const f = t.page.locator('[data-testid="echo"]')
      await f.locator('button[type="submit"]').click()
      t.eq(await t.$("@echo-out").textContent(), "city=busan&inco=", "값")
      await open(t, "f")
      await t.$(opt(0)).click()
      await closed(t)
      await f.locator('button[type="submit"]').click()
      t.eq(await t.$("@echo-out").textContent(), "city=seoul&inco=", "바뀐 값")
      await f.locator('button[type="reset"]').click()
      t.eq(await t.$(text("f")).textContent(), "부산", "처음 값")
      await t.page
        .locator('[data-testid="echo-action"] button[type="submit"]')
        .click()
      await t.wait(100)
      t.eq(
        await t.$("@echo-action-out").textContent(),
        "city=incheon",
        "폼 동작"
      )
    },
    "UC-31-13 자바스크립트 없이도 처음 값이 나감": noJs(async (t) => {
      // 하이드레이션 전: 자바스크립트 끔 — 서버 HTML · 브라우저 기본 동작을 검사한다
      await t.page.goto(`${t.base}/parts/select`)
      await t.page.locator('[data-testid="echo"] button[type="submit"]').click()
      await t.page.waitForURL(/city=/)
      t.eq(new URL(t.page.url()).searchParams.get("city"), "busan", "값")
    }),
    "잘린 값은 올림과 포커스에 툴팁": async (t) => {
      await t.open()
      await t.$(trig("long")).hover()
      await t.page
        .locator('[data-slot="tooltip"]')
        .waitFor({ timeout: WAIT_MS })
      t.ok(
        /온누리농산물/.test(await t.$('[data-slot="tooltip"]').textContent()),
        "올림"
      )
      await t.page.mouse.move(0, 0)
      await t.page
        .locator('[data-slot="tooltip"]')
        .waitFor({ state: "detached", timeout: WAIT_MS })
      await t.$(trig("fit")).hover()
      await t.wait(500)
      t.eq(
        await t.page.locator('[data-slot="tooltip"]').count(),
        0,
        "안 잘리면 없음"
      )
      await t.$(trig("ghost")).focus()
      await t.page.keyboard.press("Tab")
      t.ok(await focusIs(t, trig("long")), "포커스")
      await t.page
        .locator('[data-slot="tooltip"]')
        .waitFor({ timeout: WAIT_MS })
    },
    "포커스 링 2 · 띄움 -1 · 마우스로 눌러도 · 올림 선 muted": async (t) => {
      await t.open()
      await t.$(trig("base")).hover()
      t.eq(
        await t.css(trig("base"), "border-top-color"),
        await t.token("@base", "muted"),
        "올림"
      )
      await open(t, "base")
      await t.page.keyboard.press("Escape")
      await closed(t)
      t.eq(await t.css(trig("base"), "outline-width"), "2px", "고리")
      t.eq(await t.css(trig("base"), "outline-offset"), "-1px", "띄움")
    },
    "UC-31-14 동작 줄이기 — 화살표 안 돎": reduced(async (t) => {
      await t.open()
      const d = await t.css(
        '[data-testid="base"] .kui-select-arrow',
        "transition-duration"
      )
      t.ok(parseFloat(d) < 0.001, d)
    }),
    "UC-31-14 강제 색상 — 선과 지금 항목이 보임": forced(async (t) => {
      await t.open()
      t.eq(await t.css(trig("base"), "border-top-width"), "1px", "선")
      await t.$(trig("base")).focus()
      await t.page.keyboard.press("ArrowDown")
      await t.wait(250)
      t.eq(await t.css(opt(0), "outline-width"), "2px", "지금 항목")
    }),
    "긴 글 — 360 · 320 · 세 밀도 넘침 0": noOverflow,
    "열린 패널 axe 0 — 네 테마": openAxe((t) => open(t, "inco")),
    "빈 패널 axe 0 — 네 테마": openAxe((t) => open(t, "none")),
    "열린 정렬 메뉴 axe 0 — 네 테마": openAxe(async (t) => {
      await t.$("@sort").click()
      await t.page.getByRole("menu").waitFor()
    }),
  },
}

const multi = {
  slug: "multi-select",
  tests: {
    "열린 패널 axe 0 — 네 테마": openAxe((t) => open(t, "cut")),
    "UC-33-01 둘을 골라도 열린 채 · 체크 둘 · 쉼표로 이은 글": async (t) => {
      await t.open()
      await open(t, "base")
      await t.$(opt(1)).click()
      await t.$(opt(0)).click()
      t.eq(await t.page.locator(panel).count(), 1, "열린 채")
      for (const i of [0, 1])
        t.eq(
          await t.css(`${opt(i)} >> .kui-option-check`, "visibility"),
          "visible",
          `체크 ${i}`
        )
      t.eq(
        await t.$(text("base")).textContent(),
        "승인 대기, 출고 준비",
        "글(및 아님)"
      )
      t.eq(await t.$("@base-count").textContent(), "2", "onChange")
    },
    "UC-33-02 다 끄면 자리 표시자 · 빈 목록": async (t) => {
      await t.open()
      await open(t, "base")
      await t.$(opt(0)).click()
      await t.$(opt(0)).click()
      t.eq(
        await t.$(text("base")).textContent(),
        "선택해 주십시오",
        "자리 표시자"
      )
      t.eq(await t.$("@base-value").textContent(), "", "값")
    },
    "UC-33-03 다섯 — 한 줄 말줄임 · 필드 너비 그대로 · 올림과 포커스에 툴팁":
      async (t) => {
        await t.open()
        t.eq((await t.rect(trig("cut"))).w, 160, "필드 너비")
        t.ok(
          await t
            .$(text("cut"))
            .evaluate(
              (el) =>
                el.scrollWidth > el.clientWidth &&
                getComputedStyle(el).textOverflow === "ellipsis"
            ),
          "말줄임"
        )
        t.eq((await t.rect(trig("cut"))).h, 32, "한 줄")
        await t.$(trig("cut")).hover()
        await t.page
          .locator('[data-slot="tooltip"]')
          .waitFor({ timeout: WAIT_MS })
        t.eq(
          await t.$('[data-slot="tooltip"]').textContent(),
          "승인 대기, 출고 준비, 배송 중, 배송 완료, 취소",
          "전체 글"
        )
        await t.page.mouse.move(0, 0)
        await t.page
          .locator('[data-slot="tooltip"]')
          .waitFor({ state: "detached", timeout: WAIT_MS })
        await t.$("@after").focus()
        await t.page.keyboard.press("Tab")
        t.ok(await focusIs(t, trig("cut")), "포커스")
        await t.page
          .locator('[data-slot="tooltip"]')
          .waitFor({ timeout: WAIT_MS })
        await t.page.keyboard.press("Tab")
        await t.page
          .locator('[data-slot="tooltip"]')
          .waitFor({ state: "detached", timeout: WAIT_MS })
        t.eq(
          await t.$(trig("cut")).evaluate((el) => el.hasAttribute("title")),
          false,
          "title 없음"
        )
      },
    "UC-33-04 Enter · Space · ↓로 엶 · Space와 Enter는 켬 · 끔 · Esc는 닫고 값 유지":
      async (t) => {
        await t.open()
        for (const k of ["Enter", "Space", "ArrowDown"]) {
          await t.$(trig("base")).focus()
          await t.page.keyboard.press(k)
          await t.page.locator(panel).waitFor({ timeout: WAIT_MS })
          await t.wait(200)
          await t.page.keyboard.press("Escape")
          await closed(t)
        }
        await t.page.keyboard.press("Enter")
        await t.wait(300)
        t.eq(await line(t), "승인 대기", "첫 줄")
        await t.page.keyboard.press("ArrowDown")
        await t.page.keyboard.press("Space")
        t.eq(await t.$("@base-value").textContent(), "ready", "Space")
        await t.page.keyboard.press("ArrowDown")
        await t.page.keyboard.press("Enter")
        t.eq(await t.$("@base-value").textContent(), "ready,ship", "Enter")
        await t.page.keyboard.press("Enter")
        t.eq(await t.$("@base-value").textContent(), "ready", "끔")
        t.eq(await t.page.locator(panel).count(), 1, "열린 채")
        await t.page.keyboard.press("Escape")
        await closed(t)
        t.ok(await focusIs(t, trig("base")), "포커스")
        t.eq(await t.$("@base-value").textContent(), "ready", "값 유지")
      },
    "05 10-20 열린 채 Tab은 패널을 닫고 다음 필드": async (t) => {
      await t.open()
      await t.$(trig("base")).focus()
      await t.page.keyboard.press("Enter")
      await t.page.locator(panel).waitFor()
      await t.wait(250)
      await t.page.keyboard.press("Space")
      await t.page.keyboard.press("Tab")
      await closed(t)
      await t.wait(100)
      await focusSettles(t, "after", "다음 필드")
      t.eq(await t.$("@base-value").textContent(), "wait", "값 유지")
    },
    "UC-33-05 잘려도 전체 글이 읽힘 · aria-multiselectable · 항목마다 선택":
      async (t) => {
        await t.open()
        t.ok(
          /승인 대기, 출고 준비, 배송 중, 배송 완료, 취소/.test(
            await name(t, "cut")
          ),
          "이름"
        )
        await open(t, "cut")
        const lb = t.page.getByRole("listbox")
        t.eq(await lb.getAttribute("aria-multiselectable"), "true", "여럿")
        t.eq(
          await lb
            .getByRole("option")
            .evaluateAll((els) =>
              els.map((e) => e.getAttribute("aria-selected")).join(",")
            ),
          "true,true,true,true,false,true",
          "항목마다"
        )
      },
    "UC-33-06 거절 — 선 · 글 · 이 필드에 포커스 · 별표 안 읽힘": async (t) => {
      await t.open()
      t.ok(!/\*/.test(await name(t, "req")), "별표")
      t.ok(/받을 상태 필수/.test(await name(t, "req")), "필수")
      await t.page
        .locator('[data-testid="req-form"] button[type="submit"]')
        .click()
      await t.wait(150)
      t.ok(await focusIs(t, trig("req")), "포커스")
      t.eq(
        await t.css(trig("req"), "border-top-color"),
        await t.token("@req", "danger"),
        "선"
      )
      t.ok(/상태를 선택해 주십시오/.test(await desc(t, trig("req"))), "이어짐")
      t.ok(
        !/하나 이상 선택합니다/.test(await t.$("@req").innerText()),
        "도움말"
      )
    },
    "UC-33-07 formatValue · 너비 그대로": async (t) => {
      await t.open()
      t.eq(await t.$(text("format")).textContent(), "3개 선택", "글")
      t.eq((await t.rect(trig("format"))).w, 240, "너비")
    },
    "UC-33-08 폼 값 — 하나 · 둘 · 처음 값 · 폼 동작": async (t) => {
      await t.open()
      const f = t.page.locator('[data-testid="echo"]')
      await f.locator('button[type="submit"]').click()
      t.eq(await t.$("@echo-out").textContent(), "state=wait", "하나")
      await open(t, "f")
      await t.$(opt(2)).click()
      await t.page.keyboard.press("Escape")
      await closed(t)
      await f.locator('button[type="submit"]').click()
      t.eq(await t.$("@echo-out").textContent(), "state=wait&state=ship", "둘")
      await f.locator('button[type="reset"]').click()
      t.eq(await t.$(text("f")).textContent(), "승인 대기", "처음 값")
      await t.page
        .locator('[data-testid="echo-action"] button[type="submit"]')
        .click()
      await t.wait(100)
      t.eq(
        await t.$("@echo-action-out").textContent(),
        "state=ship&state=done",
        "폼 동작"
      )
    },
    "UC-33-08 자바스크립트 없이도 처음 값이 나감": noJs(async (t) => {
      // 하이드레이션 전: 자바스크립트 끔 — 서버 HTML · 브라우저 기본 동작을 검사한다
      await t.page.goto(`${t.base}/parts/multi-select`)
      await t.page.locator('[data-testid="echo"] button[type="submit"]').click()
      await t.page.waitForURL(/state=/)
      t.eq(new URL(t.page.url()).searchParams.getAll("state"), ["wait"], "값")
    }),
    "UC-33-09 같은 항목을 빠르게 두 번 — 켰다 꺼짐 · 열린 채": async (t) => {
      await t.open()
      await open(t, "base")
      // 시계무관: 같은 항목을 누를 때마다 켜고 끈다(여러 고르기 · 패널은 열린 채) — 사이와 무관
      await t.dbl(t.$(opt(2)))
      t.eq(await t.$("@base-value").textContent(), "", "값")
      t.eq(await t.page.locator(panel).count(), 1, "열린 채")
    },
    "UC-33-10 360 · 320 — 패널이 화면 안 · 줄바꿈 · 필드는 말줄임": async (
      t
    ) => {
      for (const w of [360, 320]) {
        await t.page.setViewportSize({ width: w, height: 700 })
        await t.open()
        t.eq((await t.rect(trig("long"))).h, 32, `${w} 필드 한 줄`)
        await open(t, "long")
        const p = await t.rect(panel)
        t.ok(p.x >= 0 && p.right <= w, `${w} 화면 안`)
        t.ok((await t.rect(opt(0))).h > 40, `${w} 줄바꿈`)
        t.eq(await t.overflow(), 0, `${w} 넘침`)
      }
    },
    "UC-33-11 보기 0개 · 읽기 전용 · 저장 중 · 비활성 · 밀도 · 스코프의 밀도":
      async (t) => {
        await t.open({ density: "compact" })
        await open(t, "none")
        t.ok(/항목이 없습니다/.test(await t.$(panel).innerText()), "0개")
        await t.page.keyboard.press("Escape")
        await closed(t)
        for (const id of ["ro", "pend"]) {
          await t.$(trig(id)).click()
          await t.page.keyboard.press("Enter")
          await t.wait(250)
          t.eq(await t.page.locator(panel).count(), 0, `${id} 안 열림`)
        }
        t.eq(
          await t.css(trig("ro"), "background-color"),
          await t.token("@ro", "surface-secondary"),
          "바탕"
        )
        t.eq(await t.css("@dis", "opacity"), "0.5", "비활성")
        await open(t, "roomy")
        t.eq((await t.rect(opt(0))).h, 48, "패널의 밀도")
        for (const [d, h] of DENS) {
          await t.open({ density: d })
          t.eq((await t.rect(trig("base"))).h, h, d)
        }
      },
    "UC-33-12 강제 색상 — 체크가 보임 · 모션": forced(async (t) => {
      await t.open()
      await open(t, "cut")
      t.eq(
        await t.css(`${opt(0)} >> .kui-option-check`, "visibility"),
        "visible",
        "체크"
      )
    }),
    "긴 글 — 360 · 320 · 세 밀도 넘침 0": noOverflow,
  },
}

export default [select, multi]
