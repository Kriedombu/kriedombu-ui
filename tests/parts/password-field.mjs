// 24 PasswordField — 명세 24의 시험 줄과 유즈케이스 UC-24
import {
  beforeHydration,
  checkStates,
  control,
  described,
  liveLog,
  spyLive,
} from "../input-tools.mjs"
import { WAIT_MS } from "../lib.mjs"

const btn = (t, id) => t.page.locator(`[data-testid="${id}"] button`)
const active = (loc) => loc.evaluate((x) => x === document.activeElement)

export default {
  slug: "password-field",
  tests: {
    "UC-24-01 · 03 누르면 보임 · 이름은 그대로 · 눌림만 바뀜 · 칸 폭과 값 그대로":
      async (t) => {
        await t.open()
        const el = control(t, "pw")
        const b = btn(t, "pw")
        const before = [
          await t.rect('[data-testid="pw"] .kui-box'),
          await el.boundingBox(),
        ]
        t.eq(await el.getAttribute("type"), "password", "가림")
        t.eq(await b.getAttribute("aria-pressed"), "false", "눌리지 않음")
        const eye = await b.locator("svg").getAttribute("class")
        for (const [type, pressed] of [
          ["text", "true"],
          ["password", "false"],
        ]) {
          await b.click()
          t.eq(await el.getAttribute("type"), type, type)
          t.eq(await b.getAttribute("aria-pressed"), pressed, "눌림")
          t.eq(await b.getAttribute("aria-label"), "비밀번호 보기", "이름 고정")
          t.eq(
            [
              await t.rect('[data-testid="pw"] .kui-box'),
              await el.boundingBox(),
            ],
            before,
            "크기 그대로"
          )
        }
        await b.click()
        t.ok((await b.locator("svg").getAttribute("class")) !== eye, "감은 눈")
        t.eq(
          await t.$("@out").textContent(),
          "secret12|0|0",
          "값 · 알림 · 제출"
        )
      },
    "UC-24-02 키보드 — Tab 두 번 · Enter · Space, 초점이 단추에 남고 폼을 내지 않음":
      async (t) => {
        await t.open()
        await control(t, "pw").focus()
        await t.page.keyboard.press(t.engine === "webkit" ? "Alt+Tab" : "Tab")
        const b = btn(t, "pw")
        t.ok(await active(b), "보기 단추")
        t.eq(
          await b.evaluate((x) => getComputedStyle(x).outlineWidth),
          "2px",
          "고리"
        )
        t.eq(
          await b.evaluate((x) => getComputedStyle(x).outlineOffset),
          "-2px",
          "고리는 안쪽"
        )
        for (const [k, type] of [
          ["Enter", "text"],
          ["Space", "password"],
        ]) {
          await t.page.keyboard.press(k)
          t.eq(await control(t, "pw").getAttribute("type"), type, k)
          t.ok(await active(b), `${k} 뒤 초점`)
        }
        await b.click()
        t.ok(
          !(await active(control(t, "pw"))),
          "마우스로 눌러도 칸으로 튀지 않음"
        )
        t.eq(await t.$("@out").textContent(), "secret12|0|0", "제출 0")
      },
    "UC-24-04 다른 칸으로 갔다 와도 보임 그대로": async (t) => {
      await t.open()
      await btn(t, "pw").click()
      await control(t, "login").focus()
      await control(t, "pw").focus()
      t.eq(await control(t, "pw").getAttribute("type"), "text", "보임")
    },
    "UC-24-05 자동 채움 — 속성이 걸리고 채운 값이 onChange로 옴": async (t) => {
      await t.open()
      t.eq(
        await control(t, "pw").getAttribute("autocomplete"),
        "current-password",
        "지금 비밀번호"
      )
      t.eq(
        await control(t, "new").getAttribute("autocomplete"),
        "new-password",
        "새 비밀번호"
      )
      // 비밀번호 관리자는 값을 넣고 input 사건을 낸다
      await control(t, "pw").evaluate((x) => {
        Object.getOwnPropertyDescriptor(
          HTMLInputElement.prototype,
          "value"
        ).set.call(x, "filled-by-manager")
        x.dispatchEvent(new Event("input", { bubbles: true }))
      })
      t.eq(await t.$("@out").textContent(), "filled-by-manager|1|0", "채운 값")
    },
    "UC-24-06 로그인 처리 중 비활성(칸 · 단추) · 실패해도 값이 남음": async (
      t
    ) => {
      // 견본의 처리 흉내 0.6초(setTimeout) — 쥔 시계로(실제 시간으로 재면 부하에서 0.1초 앞 · 1초 뒤가 어긋난다)
      await t.openHeld()
      const el = control(t, "login")
      await el.fill("secret12")
      await t.$("@go").click()
      await t.tick(100)
      t.ok(await el.isDisabled(), "칸")
      t.ok(await btn(t, "login").isDisabled(), "단추")
      await t.tick(900)
      await t.page
        .waitForFunction(
          () => document.querySelector('[data-testid="failed"]')?.textContent,
          null,
          { timeout: WAIT_MS }
        )
        .catch(() => {})
      t.eq(await el.inputValue(), "secret12", "값")
      t.ok((await t.$("@failed").textContent()).length > 0, "알림")
    },
    "UC-24-07 상태와 겹침 · 읽기 전용에서도 보기 단추는 눌림 · 비활성이면 비활성":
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
          "disabled-invalid",
        ])
        for (const n of ["readonly", "pending"]) {
          await btn(t, `s-${n}`).click()
          t.eq(await control(t, `s-${n}`).getAttribute("type"), "text", n)
          t.ok(await control(t, `s-${n}`).evaluate((x) => x.readOnly), n)
        }
        t.ok(await btn(t, "s-disabled").isDisabled(), "비활성 단추")
        t.ok(await btn(t, "s-disabled-invalid").isDisabled(), "비활성 + 오류")
      },
    "UC-24-08 긴 비밀번호 · 360 · 320 · 세 밀도 — 단추 24 · 칸 안 · 가리지 않음":
      async (t) => {
        for (const w of [360, 320])
          for (const [d, h] of [
            ["compact", 32],
            ["regular", 40],
            ["roomy", 48],
          ]) {
            await t.page.setViewportSize({ width: w, height: 800 })
            await t.open({ density: d })
            t.eq(await t.overflow(), 0, `${w} ${d} 넘침`)
            const box = await t.rect('[data-testid="long"] .kui-box')
            const b = await btn(t, "long").boundingBox()
            const i = await control(t, "long").boundingBox()
            t.eq([b.width, b.height, box.h], [24, 24, h], `${w} ${d} 크기`)
            t.near(
              box.right - 1 - (b.x + b.width),
              (h - 24) / 2 - 1,
              0.5,
              `${w} ${d} 뒤 여백`
            )
            t.ok(
              i.x + i.width <= b.x + 0.5,
              `${w} ${d} 글자가 단추 밑으로 안 감`
            )
          }
      },
    "UC-24-09 빈 채 냄 — 별표 없이 필수로 읽히고 첫 오류 칸 초점 · 한 번":
      async (t) => {
        await t.open()
        await spyLive(t, "login")
        await t.$("@go").click()
        await t.wait(400)
        const el = control(t, "login")
        t.ok(await active(el), "초점")
        t.eq(await el.getAttribute("aria-required"), "true", "필수")
        t.eq(await described(el), "비밀번호를 입력해 주십시오", "오류 글")
        t.eq(await liveLog(t), [], "live 없음")
        t.eq(
          await t
            .$('[data-testid="login"] label')
            .evaluate((x) => getComputedStyle(x, "::after").content),
          "none",
          "별표 없음"
        )
      },
    "UC-24-10 붙기 전에 친 비밀번호가 남고 onChange 한 번": async (t) => {
      await beforeHydration(t, "password-field", async () => {
        await control(t, "early").click()
        await t.page.keyboard.type("pw1234")
      })
      t.eq(await t.$("@early-out").textContent(), "pw1234|1", "알림")
      t.eq(await control(t, "early").inputValue(), "pw1234", "값")
    },
    "UC-24-11 · 05 20-34 밀도와 다크를 바꿔도 보임 · 값이 남음 · 한 폼에 둘이면 이름표를 붙임":
      async (t) => {
        await t.open()
        await btn(t, "pw").click()
        await t.page.evaluate(() => {
          document.querySelector(".kui-scope").dataset.density = "roomy"
          document.querySelector(".kui-scope").dataset.theme = "dark"
        })
        t.eq(await control(t, "pw").getAttribute("type"), "text", "보임")
        t.eq(await control(t, "pw").inputValue(), "secret12", "값")
        t.eq(
          [
            await btn(t, "new").getAttribute("aria-label"),
            await btn(t, "again").getAttribute("aria-label"),
            await btn(t, "pw").getAttribute("aria-label"),
          ],
          ["새 비밀번호 보기", "새 비밀번호 확인 보기", "비밀번호 보기"],
          "이름"
        )
      },
    "강제 색에서 눈 아이콘이 보임": Object.assign(
      async (t) => {
        if (t.engine === "webkit") return
        await t.open()
        const c = await btn(t, "pw").evaluate((x) => [
          getComputedStyle(x).color,
          getComputedStyle(x).backgroundColor,
        ])
        t.ok(c[0] !== c[1], `색 ${c}`)
        t.ok(await btn(t, "pw").locator("svg").isVisible(), "보임")
      },
      { context: { forcedColors: "active" } }
    ),
  },
}
