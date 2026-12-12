// 22 BankField — 명세 22의 테스트 케이스와 유즈케이스 UC-22
import { K } from "../lib.mjs"
import { DENSITIES } from "../input-tools.mjs"

const trig = (t, id) =>
  t.page.locator(`[data-testid="${id}"] .kui-select-trigger`)
const nameBox = (t, id) =>
  t.page.locator(`[data-testid="${id}"] [data-slot="field"] input`)
const active = (loc) => loc.evaluate((x) => x === document.activeElement)
/** 막 연 패널(마지막)에서 고른다 */
const pick = async (t, id, label) => {
  await trig(t, id).click()
  await t.page.getByRole("option", { name: label, exact: true }).last().click()
}
/** 조건이 맞을 때까지 본다(바쁜 기계에서 시각에 매이지 않게) */
const until = async (t, get, want, what) => {
  const end = Date.now() + 3000
  let v = await get()
  while (JSON.stringify(v) !== JSON.stringify(want) && Date.now() < end) {
    await t.wait(30)
    v = await get()
  }
  t.eq(v, want, what)
}
const text = (t, id) => t.$(`@${id}`).textContent()

export default {
  slug: "bank-field",
  tests: {
    "UC-22-01 고르지 않고 내면 포커스가 펼침 버튼 · 오류 글은 은행 쪽": async (
      t
    ) => {
      await t.open()
      await t.$("@submit").click()
      await until(t, () => active(trig(t, "bank")), true, "포커스 — 펼침 버튼")
      t.eq(
        await t
          .$('[data-testid="bank"] .kui-select')
          .getAttribute("data-invalid"),
        "true",
        "은행 오류"
      )
      t.ok(
        (await t.$('[data-testid="bank"]').textContent()).includes(
          "은행을 선택해 주십시오"
        ),
        "오류 글"
      )
      t.eq(await text(t, "sent"), "", "보내지 않음")
    },
    "UC-22-02 기타 → 이름 필드가 아래로(포커스는 그대로 · 사이 --k) · 빈 이름이면 이름 필드에 포커스 · 보내면 두 필드":
      async (t) => {
        await t.open()
        t.eq(await nameBox(t, "bank").count(), 0, "처음엔 없음")
        await pick(t, "bank", "기타(직접 입력)")
        await until(t, () => nameBox(t, "bank").count(), 1, "열림")
        await until(
          t,
          () => active(trig(t, "bank")),
          true,
          "포커스는 펼침 버튼"
        )
        const s = await t.rect('[data-testid="bank"] .kui-select')
        const f = await t.rect('[data-testid="bank"] [data-slot="field"]')
        t.eq(f.y - s.bottom, K.compact, "사이 --k(촘촘)")
        t.eq(s.w, f.w, "같은 너비")
        const tab = t.engine === "webkit" ? "Alt+Tab" : "Tab"
        await t.page.keyboard.press(tab)
        t.ok(await active(nameBox(t, "bank")), "Tab 은행 → 이름 필드")
        t.eq(
          await t
            .$("@bank")
            .getByRole("textbox", { name: "은행 이름", exact: false })
            .count(),
          1,
          "이름"
        )
        await t.$("@submit").click()
        await until(
          t,
          () => active(nameBox(t, "bank")),
          true,
          "이름 필드 포커스"
        )
        t.eq(
          await t
            .$('[data-testid="bank"] .kui-select')
            .getAttribute("data-invalid"),
          null,
          "은행 쪽 오류는 없음"
        )
        t.ok(
          (await t.$('[data-testid="bank"]').textContent()).includes(
            "은행 이름을 입력해 주십시오"
          ),
          "이름 쪽 오류"
        )
        await nameBox(t, "bank").fill("새마을금고")
        await t.$("@submit").click()
        await until(
          t,
          () => text(t, "sent"),
          "기타: 새마을금고|bank=__other&bankOther=새마을금고",
          "보냄"
        )
      },
    "UC-22-03 다른 은행으로 바꾸면 이름 글은 감춤만 — 폼에 실리지 않고 다시 기타면 되살아남":
      async (t) => {
        await t.open()
        await pick(t, "bank", "기타(직접 입력)")
        await until(t, () => nameBox(t, "bank").count(), 1, "열림")
        await nameBox(t, "bank").fill("신협")
        await pick(t, "bank", "우리은행")
        await until(t, () => nameBox(t, "bank").count(), 0, "감춤")
        t.eq(
          await text(t, "value"),
          '{"bank":"우리은행","other":"신협"}',
          "글은 남음"
        )
        await t.$("@submit").click()
        await until(
          t,
          () => text(t, "sent"),
          "우리은행|bank=우리은행",
          "숨긴 필드는 포함되지 않음"
        )
        await pick(t, "bank", "기타(직접 입력)")
        await until(t, () => nameBox(t, "bank").inputValue(), "신협", "복원")
      },
    "UC-22-04 목록에 없는 옛 값이 앱을 거쳐 기타로 되살아남": async (t) => {
      await t.open()
      t.eq(
        (await trig(t, "old").textContent()).trim(),
        "기타(직접 입력)",
        "기타"
      )
      t.eq(await nameBox(t, "old").inputValue(), "부산저축은행", "이름")
      t.eq(await text(t, "old-out"), "기타: 부산저축은행", "보낼 글")
      await nameBox(t, "old").fill("신협")
      t.eq(await text(t, "old-out"), "기타: 신협", "고침")
    },
    "UC-22-05 이름 길이 상한(앱이 준 26)": async (t) => {
      await t.open()
      await pick(t, "bank", "기타(직접 입력)")
      await until(t, () => nameBox(t, "bank").count(), 1, "열림")
      await nameBox(t, "bank").fill("가".repeat(30))
      t.eq((await nameBox(t, "bank").inputValue()).length, 26, "26")
    },
    "UC-22-06 패널이 스코프 밀도를 물려받음": async (t) => {
      await t.open({ density: "compact" })
      await trig(t, "roomy").click()
      const panel = t.page.locator(".kui-list-panel").last()
      await panel.waitFor()
      t.eq(await panel.getAttribute("data-density"), "roomy", "패널의 밀도")
      t.eq(
        await t.page
          .getByRole("option")
          .evaluateAll((x) => x.map((o) => o.textContent.trim())),
        [
          "국민은행",
          "신한은행",
          "우리은행",
          "하나은행",
          "농협은행",
          "기타(직접 입력)",
        ],
        "목록 + 기타"
      )
      t.eq(
        // 패널이 열리는 모션(크기)과 상관없이 — 항목의 레이아웃 높이
        await t.page
          .getByRole("option")
          .first()
          .evaluate((x) => x.offsetHeight),
        48,
        "줄 48"
      )
    },
    "UC-22-07 오류는 한 번에 하나(기타면 이름 쪽) · 상태": async (t) => {
      await t.open()
      const all = await t.$("@other-invalid").textContent()
      t.ok(!all.includes("은행을 선택해 주십시오"), "은행 오류는 감춤")
      t.ok(all.includes("은행 이름을 입력해 주십시오"), "이름 오류")
      t.eq(
        await t
          .$('[data-testid="other-invalid"] .kui-select')
          .getAttribute("data-invalid"),
        null,
        "은행은 오류 아님"
      )
      t.eq(
        (await trig(t, "empty").textContent()).trim(),
        "은행 선택",
        "자리 표시자"
      )
      t.eq((await trig(t, "picked").textContent()).trim(), "신한은행", "고름")
      t.ok(await trig(t, "disabled").isDisabled(), "비활성 버튼")
      t.ok(await nameBox(t, "disabled").isDisabled(), "비활성 이름")
      t.ok(
        (await nameBox(t, "readonly").getAttribute("readonly")) !== null,
        "읽기 전용 이름"
      )
      for (const id of ["readonly", "pending"]) {
        await trig(t, id).click()
        await t.wait(300)
        t.eq(await t.page.getByRole("listbox").count(), 0, `${id} 열리지 않음`)
      }
      t.eq(
        (await trig(t, "uncontrolled").textContent()).trim(),
        "하나은행",
        "처음 값"
      )
    },
    "크기 — 13 · 31과 같은 높이 · 사이 --k · 320 · 360 넘침 0": async (t) => {
      for (const [d, h] of [
        ["compact", 32],
        ["regular", 40],
        ["roomy", 48],
      ]) {
        await t.open({ density: d })
        t.eq((await trig(t, "other").boundingBox()).height, h, `${d} 은행`)
        t.eq((await t.rect('[data-testid="other"] .kui-box')).h, h, `${d} 이름`)
        const s = await t.rect('[data-testid="other"] .kui-select')
        const f = await t.rect('[data-testid="other"] [data-slot="field"]')
        t.eq(f.y - s.bottom, K[d], `${d} 사이 --k`)
      }
      for (const w of [360, 320])
        for (const density of DENSITIES) {
          await t.page.setViewportSize({ width: w, height: 800 })
          await t.open({ density })
          t.eq(await t.overflow(), 0, `${w} ${density} 넘침`)
        }
    },
  },
}
