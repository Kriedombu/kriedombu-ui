// 21 AddressFields — 명세 21의 테스트 케이스와 유즈케이스 UC-21 · 05 20-27 · 28
import { DENSITIES, beforeHydration, described } from "../input-tools.mjs"
import { WAIT_MS, setLook } from "../lib.mjs"

const input = (t, id, part) =>
  t.page.locator(`[data-testid="${id}"] [data-part="${part}"] input`)
const box = (id, part) => `[data-testid="${id}"] [data-part="${part}"] .kui-box`
const btn = (t, id) =>
  t.page.locator(`[data-testid="${id}"] .kui-address-side .kui-button`)
const value = async (t, id) => JSON.parse(await t.$(`@${id}-out`).textContent())
const opens = (t, id) => t.$(`@${id}-opens`).textContent()
const active = (loc) => loc.evaluate((x) => x === document.activeElement)
const dialog = (t) => t.page.locator('[data-testid="dialog"]')
const errs = (t, id, part) =>
  t.page
    .locator(
      `[data-testid="${id}"] [data-part="${part}"] .kui-field-note[data-kind="error"]`
    )
    .allTextContents()
/** 데모의 불러오기 흉내 0.3초(setTimeout) 뒤 거절이 그려질 때까지 — 쥔 시계를 옮긴 뒤(t.tick) React가 그리기를 기다림. 끝내 아니면 읽는 위치에서 실패 */
const failedShown = (t, id) =>
  t.page
    .waitForFunction(
      (i) => {
        const w = document.querySelector(`[data-testid="${i}"]`)
        return (
          w?.querySelector(".kui-address-failed")?.textContent &&
          !w.querySelector(".kui-address-side .kui-button")
        )
      },
      id,
      { timeout: WAIT_MS }
    )
    .catch(() => {})

export default {
  slug: "address-fields",
  tests: {
    "W2 D2 21 데모 — 실제 주소 찾기 다이얼로그는 앱이 넣는다는 한 줄(패키지는 서비스를 호출하지 않음)":
      async (t) => {
        await t.open()
        t.eq(
          (await t.$('[data-demo="basic"] .demo-note').textContent()).trim(),
          "실제 주소 찾기 다이얼로그는 앱이 넣습니다(패키지는 우편번호 서비스를 호출하지 않습니다) — 이 데모의 다이얼로그는 흉내 낸 것입니다.",
          "한 줄"
        )
      },
    "UC-21-01 · 10 버튼으로 엶 — 처리 중(너비 그대로) · 고르면 두 필드 · 오류가 지워지고 상세 주소에 포커스 · 상세는 남음":
      async (t) => {
        await t.open()
        await t.$("@save").click()
        await t.page.waitForFunction(() =>
          document.querySelector(
            '[data-testid="a"] [data-part="zip"] .kui-field-note[data-kind="error"]'
          )
        )
        t.eq(
          await errs(t, "a", "zip"),
          ["「우편번호 검색」으로 우편번호를 넣어 주십시오(숫자 5자리)."],
          "오류"
        )
        await input(t, "a", "detail").fill("302호")
        const w = (await btn(t, "a").boundingBox()).width
        // 처리 중(다이얼로그가 뜨기 전 0.3초)을 시각이 아니라 바뀐 그대로 적는다 — 부하에서 0.1초 뒤에 검사하면 이미 다이얼로그가 떠 풀려 있었다
        await btn(t, "a").evaluate((b) => {
          window.__busy = []
          new MutationObserver(() =>
            window.__busy.push([
              b.getAttribute("aria-disabled"),
              b.getBoundingClientRect().width,
              Boolean(document.querySelector('[data-testid="dialog"]')),
            ])
          ).observe(b, { attributes: true, attributeFilter: ["aria-disabled"] })
        })
        await btn(t, "a").click()
        await dialog(t).waitFor()
        await t.page.waitForFunction(
          () =>
            document
              .querySelector('[data-testid="a"] .kui-address-side .kui-button')
              ?.getAttribute("aria-disabled") !== "true"
        )
        const busy = await t.page.evaluate(() => window.__busy)
        const on = busy.find((x) => x[0] === "true")
        t.ok(on && !on[2], `처리 중(다이얼로그 전) ${JSON.stringify(busy)}`)
        t.eq(on[1], w, "너비")
        t.eq(
          await btn(t, "a").getAttribute("aria-disabled"),
          null,
          "다이얼로그가 뜨면 풀림"
        )
        // 상세 주소에 포커스가 오는 때 다이얼로그가 아직 있었는지 적는다(다이얼로그는 고른 뒤 0.15초에 사라짐)
        await input(t, "a", "detail").evaluate((x) => {
          window.__early = null
          x.addEventListener(
            "focus",
            () =>
              (window.__early = Boolean(
                document.querySelector('[data-testid="dialog"]')
              )),
            { once: true }
          )
        })
        await t.$("@pick-13529").click()
        await t.page.waitForFunction(
          () =>
            !document.querySelector('[data-testid="dialog"]') &&
            window.__early !== null
        )
        t.eq(
          await t.page.evaluate(() => window.__early),
          false,
          "다이얼로그가 있는 동안은 기다림"
        )
        t.eq(
          await value(t, "a"),
          {
            zip: "13529",
            address: "경기도 성남시 분당구 판교로 1",
            detail: "302호",
          },
          "값"
        )
        t.ok(await active(input(t, "a", "detail")), "포커스는 상세 주소")
        t.eq(
          [await errs(t, "a", "zip"), await errs(t, "a", "address")],
          [[], []],
          "오류 지움"
        )
        await t.$("@save").click()
        await t.page.waitForFunction(
          () => document.querySelector('[data-testid="sent"]')?.textContent
        )
        t.eq(
          await t.$("@sent").textContent(),
          "13529,경기도 성남시 분당구 판교로 1,302호",
          "폼 값"
        )
      },
    "창이 떠 있는 동안 적은 상세 주소도 남음": async (t) => {
      await t.open()
      await btn(t, "a").click()
      await dialog(t).waitFor()
      await input(t, "a", "detail").evaluate((x) => {
        Object.getOwnPropertyDescriptor(
          HTMLInputElement.prototype,
          "value"
        ).set.call(x, "5층")
        x.dispatchEvent(new Event("input", { bubbles: true }))
      })
      await t.$("@pick-04524").click()
      await t.wait(400)
      t.eq((await value(t, "a")).detail, "5층", "상세")
    },
    "UC-21-02 잠긴 필드 — 손가락 커서 · 누르면 다이얼로그 · 손으로 못 적음 · 설명":
      async (t) => {
        await t.open()
        for (const part of ["zip", "address"]) {
          t.eq(await t.css(box("a", part), "cursor"), "pointer", `${part} 커서`)
          t.eq(
            await described(input(t, "a", part)),
            "우편번호 검색",
            `${part} 설명`
          )
          await input(t, "a", part).click()
          await dialog(t).waitFor()
          await t.$("@dismiss").click()
          await t.wait(200)
          await input(t, "a", part).focus()
          await t.type("1")
          t.eq(await input(t, "a", part).inputValue(), "", `${part} 못 적음`)
        }
        t.eq(await opens(t, "a"), "2", "다이얼로그 두 번")
      },
    "UC-21-03 포커스가 오면 preload · Enter · Space로 엶 · 제출 0 · 스크롤 0":
      async (t) => {
        await t.open()
        await input(t, "a", "zip").focus()
        t.ok(Number(await t.$("@a-preloads").textContent()) >= 1, "preload")
        for (const k of ["Enter", "Space"]) {
          await input(t, "a", "zip").focus()
          // 포커스가 건 스크롤(파이어폭스는 다음 프레임)이 끝난 위치 → 다이얼로그가 뜬 뒤 스크롤이 멈춘 위치
          const { top: y } = await t.settledScroll(null, { frames: 3 })
          await t.page.keyboard.press(k)
          await dialog(t).waitFor()
          t.eq((await t.settledScroll()).top, y, `${k} 스크롤`)
          await t.$("@dismiss").click()
          await t.wait(200)
        }
        t.eq(await t.$("@sent").textContent(), "", "제출 0")
        t.eq(await errs(t, "a", "zip"), [], "제출되지 않아 오류 없음")
      },
    "UC-21-04 Tab — 기본은 우편번호 → 버튼 → 주소 → 상세, 회사 variant는 주소를 건너뜀 · 눌러도 포커스와 다이얼로그 없음 · 폼 값에 포함됨":
      async (t) => {
        await t.open()
        const tab = t.engine === "webkit" ? "Alt+Tab" : "Tab"
        await input(t, "a", "zip").focus()
        await t.page.keyboard.press(tab)
        t.ok(await active(btn(t, "a")), "버튼")
        await t.page.keyboard.press(tab)
        t.ok(await active(input(t, "a", "address")), "주소")
        await t.page.keyboard.press(tab)
        t.ok(await active(input(t, "a", "detail")), "상세")
        await btn(t, "company").focus()
        await t.page.keyboard.press(tab)
        t.ok(
          await active(input(t, "company", "detail")),
          "회사 variant는 건너뜀"
        )
        await input(t, "company", "address").click()
        await t.wait(400)
        t.ok(!(await active(input(t, "company", "address"))), "포커스 없음")
        t.eq(await opens(t, "company"), "0", "다이얼로그 없음")
        t.eq(
          [
            await t.css(box("company", "address"), "cursor"),
            await t.css(box("company", "address"), "caret-color"),
          ],
          ["default", "rgba(0, 0, 0, 0)"],
          "커서"
        )
        t.eq(
          await described(input(t, "company", "address")),
          "우편번호 검색으로 채워집니다",
          "도움말"
        )
        t.eq(
          await t
            .$('[data-testid="company"] [data-part="address"] label')
            .innerText(),
          "사업장 주소",
          "라벨"
        )
        t.eq(
          await input(t, "company", "address").isDisabled(),
          false,
          "비활성 아님"
        )
        await t.$("@company-save").click()
        t.eq(
          await t.$("@sent").textContent(),
          "경기도 성남시 분당구 판교로 1",
          "폼 값"
        )
      },
    "UC-21-05 열리는 중 여러 번 눌러도 다이얼로그 하나": async (t) => {
      await t.open()
      // 열리는 0.3초 안에 — 느린 엔진에서도 같은 때에
      await t.$("@a").evaluate((root) => {
        root.querySelector(".kui-address-side .kui-button").click()
        root.querySelector(".kui-address-side .kui-button").click()
        for (const x of ["zip", "address"])
          root.querySelector(`[data-part="${x}"] input`).click()
      })
      await dialog(t).waitFor()
      t.eq(await opens(t, "a"), "1", "open 1회")
      t.eq(await dialog(t).count(), 1, "다이얼로그 하나")
    },
    "포커스는 한 번만 옴 · 그사이 사람이 옮긴 포커스를 빼앗지 않음(05 56 · 102 — giveFocusBack 한 길)":
      async (t) => {
        for (const [how, to] of [
          ["pick-13529", "detail"],
          ["dismiss", "button"],
        ])
          for (const when of ["다이얼로그가 빠지자마자", "온 바로 뒤"]) {
            await t.open()
            await btn(t, "a").click()
            await dialog(t).waitFor()
            // 사람이 옮기는 때를 굳힌다 — 다이얼로그가 문서에서 빠진 그 순간(되돌림 앞) · 갈 위치에 온 그 순간(다음 프레임 앞)
            await t.page.evaluate(
              ([to, w]) => {
                const goal =
                  to === "detail"
                    ? document.querySelector(
                        '[data-testid="a"] [data-part="detail"] input'
                      )
                    : document.querySelector(
                        '[data-testid="a"] .kui-address-side .kui-button'
                      )
                const away = document.querySelector('[data-testid="save"]')
                window.__arrive = 0
                goal.addEventListener("focus", () => window.__arrive++)
                if (w === "온 바로 뒤")
                  goal.addEventListener(
                    "focus",
                    () => queueMicrotask(() => away.focus()),
                    { once: true }
                  )
                else {
                  const mo = new MutationObserver(() => {
                    if (document.querySelector('[data-testid="dialog"]')) return
                    mo.disconnect()
                    away.focus()
                  })
                  mo.observe(document.body, { childList: true, subtree: true })
                }
              },
              [to, when]
            )
            await t.$(`@${how}`).click()
            await dialog(t).waitFor({ state: "detached" })
            // 되돌림이 늦게 한 번 더 올 수 있는 동안(60프레임) 본다
            await t.page.evaluate(
              () =>
                new Promise((r) => {
                  let k = 0
                  requestAnimationFrame(function tick() {
                    if (++k >= 60) r()
                    else requestAnimationFrame(tick)
                  })
                })
            )
            t.ok(await active(t.$("@save")), `${how} · ${when} — 옮긴 포커스`)
            t.eq(
              await t.page.evaluate(() => window.__arrive),
              when === "온 바로 뒤" ? 1 : 0,
              `${how} · ${when} — ${to}에 온 포커스 수`
            )
          }
      },
    "05 20-28 닫으면 포커스는 검색 버튼 · 늦은 답은 마지막에 연 것만": async (
      t
    ) => {
      await t.open()
      await input(t, "a", "zip").click()
      await dialog(t).waitFor()
      await t.$("@dismiss").click()
      await t.wait(300)
      t.ok(await active(btn(t, "a")), "검색 버튼")
      await btn(t, "a").click()
      await dialog(t).waitFor()
      await t.$("@late").click()
      t.eq((await value(t, "a")).zip, "", "늦은 답은 버림")
      await t.$("@pick-04524").click()
      await t.wait(400)
      t.eq((await value(t, "a")).zip, "04524", "마지막 것")
    },
    "UC-21-06 · 07 거절 — 두 필드가 풀림 · 안내(role status) · 다시 잠기지 않음 · 손으로 적어 냄":
      async (t) => {
        // 데모의 불러오기 흉내 0.3초(setTimeout) — 쥔 시계로(실제 시간 0.6초로 검사하면 부하에서 타이머가 늦어 안내가 비었다)
        await t.openHeld({ theme: "web" })
        const st = t.page.locator('[data-testid="fails"] [role="status"]')
        t.eq(await st.count(), 1, "늘 있는 영역")
        t.eq(await st.textContent(), "", "처음은 빔")
        await btn(t, "fails").click()
        await t.tick(300)
        await failedShown(t, "fails")
        t.eq(
          await st.textContent(),
          "우편번호 검색을 불러오지 못했습니다. 우편번호와 주소를 직접 입력해 주십시오.",
          "안내"
        )
        t.ok(await st.locator("svg").isVisible(), "느낌표")
        t.eq(await btn(t, "fails").count(), 0, "버튼 자리")
        t.eq(await described(input(t, "fails", "zip")), "숫자 5자리", "도움말")
        for (const part of ["zip", "address"]) {
          t.eq(
            await input(t, "fails", part).evaluate((x) => x.readOnly),
            false,
            `${part} 풀림`
          )
          t.eq(
            await t.css(box("fails", part), "background-color"),
            await t.token("@fails", "surface"),
            `${part} 바탕`
          )
        }
        await input(t, "fails", "zip").click()
        await t.tick(400)
        t.eq(await opens(t, "fails"), "1", "다시 열지 않음")
        await input(t, "fails", "zip").fill("045241")
        t.eq(await input(t, "fails", "zip").inputValue(), "04524", "다섯 자리")
        await input(t, "fails", "address").fill("서울특별시 중구")
        await t.$("@fails-save").click()
        t.eq(
          await t.$("@fails-sent").textContent(),
          "04524,서울특별시 중구,",
          "냄"
        )
      },
    "UC-21-08 비우고 냄 — 잠긴 우편번호에 포커스 · 설명 · 잠김 + 오류의 선":
      async (t) => {
        await t.open({ theme: "web" })
        await t.$("@save").click()
        await t.wait(150)
        t.ok(await active(input(t, "a", "zip")), "포커스")
        t.eq(
          await described(input(t, "a", "zip")),
          "「우편번호 검색」으로 우편번호를 넣어 주십시오(숫자 5자리).",
          "설명"
        )
        t.eq(await errs(t, "a", "address"), ["주소를 입력해 주십시오"], "주소")
        t.eq(
          [
            await t.css(box("a", "zip"), "background-color"),
            await t.css(box("a", "zip"), "border-top-color"),
          ],
          [
            await t.token("@a", "surface-secondary"),
            await t.token("@a", "danger"),
          ],
          "잠김 + 오류"
        )
        t.eq(await opens(t, "a"), "0", "포커스만으로 열리지 않음")
      },
    "UC-21-09 오류가 두 줄이어도 버튼과 필드의 위가 같음(세 밀도)": async (
      t
    ) => {
      for (const density of DENSITIES)
        for (const id of ["a", "long", "s-error"]) {
          await t.open({ density })
          const b = await btn(t, id).boundingBox()
          const z = await t.rect(box(id, "zip"))
          t.near(b.y, z.y, 0.1, `${density} ${id} 위`)
          t.near(b.height, z.h, 0.1, `${density} ${id} 높이`)
        }
    },
    "UC-21-11 너비 — 260 한 열 · 우편번호 72-160 · 420까지 안내가 다음 줄 · 360 · 320 넘침 0":
      async (t) => {
        await t.open()
        const at = async (id) => [
          await t.rect(box(id, "zip")),
          await btn(t, id).boundingBox(),
        ]
        const [z1, b1] = await at("w-260")
        t.ok(b1.y > z1.bottom, "260 한 열")
        t.eq([z1.w, b1.width], [260, 260], "260 꽉")
        const [z2, b2] = await at("w-261")
        t.ok(b2.x >= z2.right, "261 나란히")
        t.ok(z2.w >= 72 && z2.w <= 160, `261 너비 ${z2.w}`)
        for (const density of DENSITIES) {
          await t.open({ density })
          t.eq(
            (await btn(t, "w-261").boundingBox()).height,
            (await t.rect(box("w-261", "zip"))).h,
            `${density} 261 버튼은 한 줄`
          )
        }
        // 불러오기 흉내 0.3초(setTimeout) — 쥔 시계로
        await t.openHeld()
        t.eq((await t.rect(box("a", "zip"))).w, 160, "넓으면 160")
        for (const [id, below] of [
          ["w-320", true],
          ["w-421", false],
        ]) {
          await btn(t, id).click()
          await t.tick(300)
          await failedShown(t, id)
          const z = await t.rect(box(id, "zip"))
          const s = await t.rect(`[data-testid="${id}"] .kui-address-failed`)
          t.eq(s.y >= z.bottom, below, `${id} 안내 위치`)
          if (!below) t.near(s.y, z.y, 0.1, `${id} 안내의 위`)
          const w = await t.rect(`@${id}`)
          t.ok(s.right <= w.right + 0.5, `${id} 넘침`)
        }
        for (const w of [360, 320])
          for (const density of DENSITIES) {
            await t.page.setViewportSize({ width: w, height: 800 })
            await t.open({ density })
            t.eq(await t.overflow(), 0, `${w} ${density} 넘침`)
          }
      },
    "UC-21-12 별표는 우편번호 · 주소 둘 · isRequired=false면 없음 · 상세의 「(선택)」은 별표 폼에서 감춤 · 밀도와 다크":
      async (t) => {
        await t.open()
        const stars = (id) =>
          t.page
            .locator(`[data-testid="${id}"] label`)
            .evaluateAll((x) =>
              x.map((y) =>
                getComputedStyle(y, "::after").content.startsWith('"*"')
              )
            )
        t.eq(await stars("a"), [true, true, false], "별표")
        t.eq(await stars("s-optional"), [false, false, false], "없음")
        t.eq(
          await t.$('[data-testid="a"] [data-part="detail"] label').innerText(),
          "상세 주소",
          "(선택) 감춤"
        )
        await setLook(
          t.page,
          { density: "roomy", theme: "dark" },
          { on: ".kui-scope" }
        )
        t.eq(await input(t, "s-filled", "zip").inputValue(), "13529", "값")
        t.eq((await t.rect(box("s-filled", "zip"))).h, 48, "넉넉")
        t.eq(
          await input(t, "s-filled", "zip").evaluate((x) => x.readOnly),
          true,
          "잠김"
        )
      },
    "05 20-27 비활성 · 읽기 전용 · 저장 중에는 다이얼로그가 열리지 않음":
      async (t) => {
        await t.open({ theme: "web" })
        for (const id of ["s-disabled", "s-readonly", "s-pending"]) {
          await input(t, id, "zip").click({ force: true })
          await btn(t, id).click({ force: true })
          if (id !== "s-disabled") {
            await input(t, id, "zip").focus()
            await t.page.keyboard.press("Enter")
          }
          await t.wait(450)
          t.eq(await opens(t, id), "0", `${id} 다이얼로그`)
        }
        t.ok(await input(t, "s-disabled", "zip").isDisabled(), "비활성")
        t.eq(
          await input(t, "s-readonly", "detail").evaluate((x) => x.readOnly),
          true,
          "읽기 전용 상세"
        )
        t.eq(
          await btn(t, "s-pending").isDisabled(),
          false,
          "저장 중 버튼은 모양 그대로"
        )
        t.eq(
          await t.css('[data-testid="s-pending"] .kui-button', "opacity"),
          "1",
          "흐리지 않음"
        )
      },
    "강제 색상 — 잠긴 필드의 테두리": Object.assign(
      async (t) => {
        if (t.engine === "webkit") return
        await t.open()
        t.eq(await t.css(box("a", "zip"), "border-top-style"), "solid", "선")
        t.eq(await t.css(box("a", "zip"), "border-top-width"), "1px", "너비")
      },
      { context: { forcedColors: "active" } }
    ),
    "UC-21-13 · 05 20-5 하이드레이션 전 — 잠긴 필드 클릭은 아무 일 없고 상세 주소의 글은 남음":
      async (t) => {
        await beforeHydration(t, "address-fields", async () => {
          await input(t, "early", "zip").click()
          await t.type("1")
          await input(t, "early", "detail").click()
          await t.type("5층")
        })
        t.eq(
          await value(t, "early"),
          { zip: "", address: "", detail: "5층" },
          "값"
        )
        t.eq(await opens(t, "early"), "0", "다이얼로그 없음")
      },
  },
}
