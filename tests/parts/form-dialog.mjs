// 57 FormDialog — 명세 50의 테스트 케이스 · UC-57 · UC-가-09 · 10
import { FIXED } from "../../components/tokens/source.mjs"
import { K, SZ, WAIT_MS, busyBeside } from "../lib.mjs"
import { openAxe } from "../open-axe.mjs"
import {
  comeFrom,
  count,
  focus,
  focusIs,
  focusIsHeld,
  gone,
  isCovered,
  named,
  num,
  openBy,
  outside,
  path,
  shown,
  alone,
} from "../overlay-lib.mjs"

const S = "form-dialog"
const DLG = `[data-slot="${S}"]`
const ASK = '[data-leave="dialog"]'
const SAVE = '[data-slot="form-submit"]'
const CAN = '[data-slot="form-cancel"]'
const X = '[data-slot="dialog-close"]'
const STAY = `${ASK} [data-slot="confirm-cancel"]`
const GO = `${ASK} [data-slot="confirm-action"]`
const open = (t, id) => openBy(t, id, S)
/** 닫는 길 넷 */
const WAYS = {
  Esc: (t) => t.page.keyboard.press("Escape"),
  바깥: outside,
  "×": (t) => t.$(X).click(),
  취소: (t) => t.$(CAN).click(),
}
const asked = async (t) => {
  try {
    await t.page.locator(ASK).waitFor({ state: "visible", timeout: WAIT_MS })
  } catch {
    const why = await t.page.evaluate(() =>
      JSON.stringify({
        active: document.activeElement?.outerHTML.slice(0, 80),
        dialogs: document.querySelectorAll('[role="dialog"]').length,
        pending: document.querySelectorAll('[data-pending="true"]').length,
      })
    )
    throw new Error(`안내가 안 뜸 ${why}`)
  }
}

const suites = [
  {
    slug: "form-dialog",
    tests: {
      "열고 저장 — 역할 · 이름 · 처음 포커스 첫 필드 · 취소 → 저장 · 한 번 · 안내 없이 닫힘(UC-57-01)":
        async (t) => {
          await t.open({ theme: "web" })
          await open(t, "form")
          const n = await named(t, DLG)
          t.eq([n.role, n.name], ["dialog", "담당자 정보"], "역할 · 이름")
          t.eq(await focus(t), "form-name", "첫 필드")
          const c = await t.rect(CAN)
          const a = await t.rect(SAVE)
          t.ok(c.right <= a.x, "취소 → 저장")
          t.eq(
            await t.css(SAVE, "background-color"),
            await t.token(SAVE, "action"),
            "primary 버튼"
          )
          t.eq(await t.$(SAVE).getAttribute("type"), "submit", "제출")
          t.eq(
            await t.page.locator(`${DLG} form`).getAttribute("novalidate"),
            "",
            "noValidate"
          )
          await t.$("@form-name").fill("박서준")
          await t.$(SAVE).click()
          await gone(t, S)
          t.eq(await num(t, "form-n"), "1", "한 번")
          t.eq(await num(t, "form-saved"), "박서준", "저장한 값")
          t.eq(await count(t, "confirm-dialog"), 0, "안내 없음")
          await focusIs(t, "form")
          t.eq(await isCovered(t), false, "표지")
        },
      "× — 28 정사각 · 위와 끝에서 8 · radius · 올림 · 포커스 링": async (
        t
      ) => {
        await t.open({ density: "compact", radius: "base" })
        await open(t, "form")
        const d = await t.rect(DLG)
        const x = await t.rect(X)
        t.eq([x.w, x.h], [28, 28], "28")
        t.near(x.y - d.y, 8, 0.6, "위 8")
        t.near(d.right - x.right, 8, 0.6, "끝 8")
        t.eq(await t.css(X, "border-top-left-radius"), "4px", "radius")
        t.eq(
          await t.$(X).getAttribute("aria-label"),
          "담당자 정보 닫기",
          "이름"
        )
        await t.$(X).hover()
        await t.wait(200)
        t.eq(
          await t.css(X, "background-color"),
          await t.token(X, "hover"),
          "올림"
        )
        t.eq([(await t.rect(X)).w, (await t.rect(X)).h], [28, 28], "올림 크기")
        await t.page.mouse.down()
        await t.wait(120)
        t.eq([(await t.rect(X)).w, (await t.rect(X)).h], [28, 28], "누름 크기")
        await t.page.mouse.move(4, 400)
        await t.page.mouse.up()
        await t.$(X).focus()
        await t.page.keyboard.press("Tab")
        await t.page.keyboard.press("Shift+Tab")
        t.eq(await t.css(X, "outline-width"), "2px", "포커스 링")
      },
      "× 이름 — 「제목 닫기」 · closeLabel · 이름이 「닫기」뿐인 버튼 0":
        async (t) => {
          await t.open()
          for (const [id, want] of [
            ["described", "예약 닫기"],
            ["blocked", "권한 창 닫기"],
          ]) {
            await open(t, id)
            t.eq(await t.$(X).getAttribute("aria-label"), want, id)
            t.eq(
              await t.page
                .locator(DLG)
                .getByRole("button", { name: "닫기", exact: true })
                .count(),
              0,
              `${id} 「닫기」 0`
            )
            await t.page.keyboard.press("Escape")
            await gone(t, S)
          }
        },
      "설명 — 제목 아래 한 줄 · x 크기 · muted · 다이얼로그의 설명": async (
        t
      ) => {
        await t.open({ theme: "web", density: "compact" })
        await open(t, "described")
        const n = await named(t, DLG)
        t.eq(
          [n.role, n.name, n.description],
          ["dialog", "예약", "예약은 방문 하루 전까지 바꿀 수 있습니다."],
          "역할 · 이름 · 설명"
        )
        const D = `${DLG} [data-slot="dialog-description"]`
        t.eq(await t.css(D, "font-size"), `${SZ.compact.x}px`, "크기")
        t.eq(await t.css(D, "color"), await t.token(D, "muted"), "색")
        const title = await t.rect(`${DLG} .kui-dialog-title`)
        const d = await t.rect(D)
        t.ok(d.y >= title.bottom - 0.5, "제목 아래")
        t.near(d.x, title.x, 0.6, "제목과 같은 시작")
        t.ok(d.bottom <= (await t.rect(`${DLG} form`)).y + 0.5, "본문 위")
        await t.page.keyboard.press("Escape")
        await gone(t, S)
      },
      "보내기 잠금 — 이유 글 · 버튼이 포커스를 받고 이유로 읽힘 · Enter · 누름 모두 onSubmit 0":
        async (t) => {
          await t.open({ theme: "web" })
          await open(t, "blocked")
          const R = `${DLG} [data-slot="form-submit-reason"]`
          const why = "관리자만 담당자를 바꿀 수 있습니다."
          t.ok(await t.$(R).isVisible(), "이유 보임")
          t.eq((await t.$(R).textContent()).trim(), why, "이유 글")
          t.eq(await t.$(SAVE).getAttribute("aria-disabled"), "true", "흐림")
          t.eq((await named(t, SAVE)).description, why, "설명")
          t.ok((await t.rect(R)).y >= (await t.rect(SAVE)).bottom, "버튼 아래")
          // 필드에서 Enter(암묵 제출) · 버튼 누름 · 버튼에서 Enter — 셋 다 보내지 않는다. 보냈으면 닫혀 아래 포커스 확인이 실패한다
          await t.$("@blocked-name").focus()
          await t.page.keyboard.press("Enter")
          await t.$(SAVE).click({ force: true })
          await t.$(CAN).focus()
          await t.page.keyboard.press("Tab")
          t.eq(await focus(t), "form-submit", "포커스 받음")
          await t.page.keyboard.press("Enter")
          t.eq(await count(t, S), 1, "열린 채")
          // 닫기를 울타리로 — 보낸 것이 있었으면 그 갱신이 닫기보다 먼저 그려진다
          await t.page.keyboard.press("Escape")
          await gone(t, S)
          t.eq(await num(t, "blocked-n"), "0", "onSubmit 0")
          await open(t, "blocked-plain")
          t.eq(
            await t.$(SAVE).evaluate((e) => e.disabled),
            true,
            "이유 없으면 네이티브 비활성"
          )
          t.eq(
            await t.page
              .locator(`${DLG} [data-slot="form-submit-reason"]`)
              .count(),
            0,
            "이유 글 없음"
          )
          await t.page.keyboard.press("Escape")
          await gone(t, S)
        },
      "보내기 잠금 — 좁은 너비 360에서 버튼 같은 너비 · 이유 글 넘침 0":
        Object.assign(
          async (t) => {
            await t.open()
            await open(t, "blocked")
            t.eq(await t.overflow(), 0, "넘침")
            t.near(
              (await t.rect(SAVE)).w,
              (await t.rect(CAN)).w,
              0.6,
              "같은 너비"
            )
            const f = await t.rect(`${DLG} .kui-dialog-footer`)
            const g = await t.rect(`${DLG} .kui-button-group`)
            t.near(g.w, f.w, 0.6, "버튼 그룹이 너비를 채움")
          },
          { context: { viewport: { width: 360, height: 800 } } }
        ),
      "열린 채 axe — 설명": openAxe((t) => open(t, "described")),
      "열린 채 axe — 보내기 잠금": openAxe((t) => open(t, "blocked")),
      "안 바꿈 — 넷 다 바로 닫힘 · 안내 0 · 포커스 연 버튼(UC-57-02)": async (
        t
      ) => {
        await t.open()
        for (const [k, go] of Object.entries(WAYS)) {
          await open(t, "form")
          await go(t)
          await gone(t, S)
          t.eq(await count(t, "confirm-dialog"), 0, `${k} 안내`)
          await focusIs(t, "form", k)
        }
      },
      "바꿈 — 넷 다 안내 · 글 · 그림 · 색 · 계속 입력이면 값과 마지막 필드(UC-57-03 · 04)":
        async (t) => {
          await t.open({ theme: "web" })
          for (const [k, go] of Object.entries(WAYS)) {
            await open(t, "form")
            await t.$("@form-memo").fill("두 번째 칸")
            await go(t)
            await asked(t)
            const n = await named(t, ASK)
            t.eq(
              [n.role, n.name, n.description],
              [
                "alertdialog",
                "이 창을 닫으시겠습니까?",
                "입력한 내용은 저장되지 않습니다.",
              ],
              `${k} 글`
            )
            t.ok(/계속 입력/.test(await t.$(STAY).innerText()), "계속 입력")
            t.ok(/닫기/.test(await t.$(GO).innerText()), "닫기")
            t.eq(
              await t
                .$(`${ASK} [data-slot="status-icon"]`)
                .getAttribute("data-kind"),
              "warning",
              "느낌표"
            )
            t.eq(
              await t.css(GO, "background-color"),
              await t.token(GO, "action"),
              "action"
            )
            t.eq(await count(t, S), 1, "폼 다이얼로그도 그대로")
            await t.$(STAY).click()
            await gone(t, "confirm-dialog")
            t.eq(
              await t.$("@form-memo").inputValue(),
              "두 번째 칸",
              `${k} 값 그대로`
            )
            await focusIs(t, "form-memo", `${k} 마지막 필드`)
            t.eq(await isCovered(t), true, "표지는 켜진 채(UC-가-09)")
            await go(t)
            await asked(t)
            await t.$(GO).click()
            await gone(t, S)
            t.eq(await count(t, "confirm-dialog"), 0, "둘 다 닫힘")
            await focusIs(t, "form", `${k} 닫은 뒤`)
            t.eq(await isCovered(t), false, "표지")
            await open(t, "form")
            t.eq(await t.$("@form-memo").inputValue(), "", "값이 버려짐")
            await t.page.keyboard.press("Escape")
            await gone(t, S)
          }
        },
      "안내가 겹친 채 — Esc · 바깥은 둘 다 그대로 · Tab은 위 다이얼로그 버튼 둘(UC-가-10)":
        async (t) => {
          await t.open()
          await open(t, "form")
          await t.$("@form-memo").fill("x2")
          await t.page.keyboard.press("Escape")
          await asked(t)
          await t.page.keyboard.press("Escape")
          await outside(t)
          await t.wait(250)
          t.eq(
            [await count(t, S), await count(t, "confirm-dialog")],
            [1, 1],
            "둘 다 그대로"
          )
          const seen = []
          for (let i = 0; i < 4; i++) {
            await t.page.keyboard.press("Tab")
            seen.push(await focus(t))
          }
          t.eq(
            [...new Set(seen)].sort(),
            ["confirm-action", "confirm-cancel"],
            "Tab"
          )
        },
      "되돌린 값 · 저장한 값은 바뀐 것이 아님": async (t) => {
        await t.open()
        await open(t, "form")
        await t.$("@form-name").fill("다른 이름")
        await t.$("@form-name").fill("김민지")
        await t.page.keyboard.press("Escape")
        await gone(t, S)
        t.eq(await count(t, "confirm-dialog"), 0, "안내 없음")
      },
      "글을 드래그로 골라 바깥에서 놓음 — 닫히지 않고 안내도 없음(UC-57-05)":
        async (t) => {
          await t.open()
          await open(t, "form")
          const r = await t.rect("@form-name")
          await t.page.mouse.move(r.x + 60, r.y + r.h / 2)
          await t.page.mouse.down()
          await t.page.mouse.move(20, r.y, { steps: 6 })
          await t.page.mouse.up()
          await t.wait(300)
          t.eq(await count(t, S), 1, "열린 채")
          t.eq(await count(t, "confirm-dialog"), 0, "안내 없음")
        },
      "처리 중 — spinnerPlacement end면 「저장 중」 뒤에 스피너 · 겹침 0(W2 D2 1)":
        async (t) => {
          await t.open()
          await open(t, "slow-end")
          await t.$("@slow-end-name").fill("박서준")
          await t.$(SAVE).click()
          await busyBeside(t, SAVE, "저장 중 end", "end")
          t.ok(/저장 중/.test(await t.$(SAVE).innerText()), "저장 중")
        },
      "처리 중 — 넷 다 잠김 · 한 번 · 너비 그대로 · 필드는 읽기 전용(모양 그대로) · 포커스 그대로(UC-57-06 · 05 50-5)":
        async (t) => {
          // 데모의 저장 흉내 1.2초(setTimeout) — 쥔 시계로. 클릭 · 치기 · 읽기가 저장 안에 드는지를 실제 시간에 맡기면 부하에서 저장이 먼저 끝나 다이얼로그가 닫힌다
          await t.openHeld()
          await open(t, "slow")
          await t.$("@slow-name").fill("박서준")
          const a = await t.rect(SAVE)
          const c = await t.rect(CAN)
          const look = async () => [
            await t.css("@slow-name", "background-color"),
            await t.css("@slow-name", "border-top-color"),
            await t.css("@slow-name", "opacity"),
          ]
          const before = await look()
          await t.page.keyboard.press("Enter")
          await t.page.keyboard.press("Enter")
          await t.page.keyboard.press("Enter")
          await t.tick(100)
          t.eq(await num(t, "slow-n"), "1", "Enter 여러 번 = 한 번")
          t.eq(await t.size(SAVE), t.sizeOf(a), "저장 너비")
          t.eq(await t.size(CAN), t.sizeOf(c), "취소 너비")
          t.ok(/저장 중/.test(await t.$(SAVE).innerText()), "저장 중")
          await busyBeside(t, SAVE, "저장 중")
          t.eq(await t.$(X).isDisabled(), true, "× 잠김")
          t.eq(await t.$(CAN).isDisabled(), true, "취소 잠김")
          t.eq(await focus(t), "slow-name", "포커스 그대로")
          t.eq(await look(), before, "모양 그대로")
          t.eq(
            await t.$("@slow-name").evaluate((e) => e.readOnly),
            true,
            "읽기 전용"
          )
          await t.type("zzz")
          t.eq(await t.$("@slow-name").inputValue(), "박서준", "값 그대로")
          const box = t.page.locator(`${DLG} [data-slot="checkbox"] input`)
          await t.page
            .locator(`${DLG} [data-slot="checkbox"]`)
            .click({ force: true })
          t.eq(await box.isChecked(), false, "체크도 잠김")
          await t.page.keyboard.press("Escape")
          await outside(t)
          await t.tick(100)
          t.eq(await count(t, S), 1, "열린 채")
          t.eq(await count(t, "confirm-dialog"), 0, "안내도 안 뜸")
          await t.tick(1200)
          await gone(t, S)
          t.eq(await num(t, "slow-saved"), "박서준", "저장")
          await focusIsHeld(t, "slow")
        },
      "필드 오류 — 첫 오류 필드(DOM 순서)으로 · 값 보존 · 이어짐 · 알림 없음(UC-57-07)":
        async (t) => {
          await t.open()
          await open(t, "form")
          await t.$("@form-name").fill("")
          await t.$("@form-memo").fill("x")
          await t.$(SAVE).click()
          await focusIs(t, "form-name", "첫 필드")
          t.eq(await num(t, "form-n"), "0", "저장하지 않음")
          t.eq(await t.$("@form-memo").inputValue(), "x", "값 보존")
          t.eq(
            await t.$("@form-name").getAttribute("aria-describedby"),
            "f-form-name-e",
            "이어짐"
          )
          t.eq(
            await t.page.locator(`${DLG} [data-slot="alert"]`).count(),
            0,
            "알림 없음"
          )
          await t.$("@form-name").fill("박서준")
          await t.$(SAVE).click()
          await focusIs(t, "form-memo", "남은 필드")
        },
      "거절 · 끊김 — 열린 채 · 값 보존 · 본문 끝 알림 한 번 · 다시 누르면 다시(UC-57-08)":
        async (t) => {
          await t.open()
          for (const [id, title] of [
            ["reject", "거래처에서 먼저 바꿨습니다"],
            ["down", "처리하지 못했습니다"],
          ]) {
            await open(t, id)
            await t.$(`@${id}-name`).fill("박서준")
            await t.$(SAVE).click()
            await t.wait(80)
            t.eq(
              await focus(t),
              "form-submit",
              "처리 중에도 포커스는 저장 버튼"
            )
            const al = t.page.locator(`${DLG} [data-slot="alert"]`)
            await al.waitFor()
            t.eq(await focus(t), "form-submit", "실패 뒤에도")
            t.eq(await al.getAttribute("role"), "alert", "role")
            t.ok((await al.innerText()).includes(title), title)
            t.eq(await t.$(`@${id}-name`).inputValue(), "박서준", "값")
            t.eq(
              await t.$(`@${id}-name`).evaluate((e) => e.readOnly),
              false,
              "다시 고칠 수 있음"
            )
            const box = await t.rect(`${DLG} [data-slot="alert"]`)
            const mail = await t.rect(`${DLG} [data-slot="checkbox"]`)
            t.ok(box.y >= mail.bottom, "본문 끝")
            await t.$(SAVE).click()
            // 처리 중이 켜졌다가 풀릴 때까지 — 앞 알림을 새 알림으로 잘못 보지 않게
            await t.page.waitForFunction(
              (k) =>
                document.querySelector(`[data-testid="${k}-n"]`)
                  ?.textContent === "2",
              id
            )
            await t.page.waitForFunction(
              (s) => !document.querySelector(`${s}[data-pending="true"]`),
              SAVE
            )
            await al.waitFor()
            t.eq(await num(t, `${id}-n`), "2", "다시 한 번")
            await t.page.keyboard.press("Escape")
            await asked(t)
            await t.$(GO).click()
            await gone(t, S)
          }
        },
      "되돌릴 수 없는 입력 — 저장이 danger-fill · ×가 있고 Esc에 안내(UC-57-09)":
        async (t) => {
          await t.open({ theme: "web" })
          await open(t, "danger")
          t.eq(
            await t.css(SAVE, "background-color"),
            await t.token(SAVE, "danger-fill"),
            "색"
          )
          t.eq(await t.page.locator(X).count(), 1, "×")
          await t.$("@danger-memo").fill("사유")
          await t.page.keyboard.press("Escape")
          await asked(t)
        },
      "한 줄 필드 Enter는 제출 · 여러 줄은 줄바꿈(UC-57-12)": async (t) => {
        await t.open()
        await open(t, "form")
        await t.$("@form-memo").focus()
        await t.type("a")
        await t.page.keyboard.press("Enter")
        await t.type("b")
        t.eq(await t.$("@form-memo").inputValue(), "a\nb", "줄바꿈")
        t.eq(await num(t, "form-n"), "0", "제출 안 됨")
        await t.$("@form-name").focus()
        await t.page.keyboard.press("Enter")
        await gone(t, S)
        t.eq(await num(t, "form-n"), "1", "제출 한 번")
      },
      "안내 다이얼로그 — form · 아래 버튼 없음 · 처음 포커스 다이얼로그 · Esc · 바깥 · ×(UC-57-11)":
        async (t) => {
          await t.open()
          for (const [k, go] of Object.entries(WAYS)) {
            if (k === "취소") continue
            await open(t, "info")
            t.eq(await t.page.locator(`${DLG} form`).count(), 0, "form 없음")
            t.eq(
              await t.page.locator(`${DLG} .kui-dialog-footer`).count(),
              0,
              "아래 버튼 없음"
            )
            t.eq(await focus(t), "info-dialog", "포커스 다이얼로그")
            const n = await named(t, DLG)
            t.eq([n.role, n.name], ["dialog", "배송비 기준"], "이름")
            await go(t)
            await gone(t, S)
            await focusIs(t, "info", k)
          }
          await open(t, "info-footer")
          t.eq(
            await t.page.locator(`${DLG} .kui-dialog-footer button`).count(),
            1,
            "footer를 주면 그림"
          )
          await t.page.getByRole("button", { name: "확인" }).click()
          await gone(t, S)
          await focusIs(t, "info-footer")
        },
      "바깥에서 연 다이얼로그 — 첫 필드 · 닫으면 연 버튼": async (t) => {
        await t.open()
        for (let i = 0; i < 2; i++) {
          await open(t, "outside")
          t.eq(await focus(t), "outside-name", "첫 필드")
          await t.page.keyboard.press("Escape")
          await gone(t, S)
          await focusIs(t, "outside")
        }
      },
      "Tab은 다이얼로그 안에서만 — × 포함": async (t) => {
        await t.open()
        await open(t, "outside")
        const seen = new Set()
        for (let i = 0; i < 8; i++) {
          await t.page.keyboard.press("Tab")
          seen.add(await focus(t))
        }
        t.eq(
          [...seen].sort(),
          ["dialog-close", "form-cancel", "form-submit", "outside-name"],
          "도는 것"
        )
      },
      "너비 360 · 320 — 가운데 다이얼로그 · 같은 너비 버튼 · × 28(UC-57-10)":
        async (t) => {
          for (const w of [360, 320]) {
            await t.page.setViewportSize({ width: w, height: 800 })
            await t.open()
            await open(t, "form")
            t.eq(await t.overflow(), 0, `${w} 넘침`)
            t.eq(await count(t, "bottom-sheet"), 0, "시트 아님")
            const d = await t.rect(DLG)
            t.near(d.x + d.w / 2, w / 2, 1, "가운데")
            t.near(d.y + d.h / 2, 400, 2, "세로 가운데")
            t.near(
              (await t.rect(SAVE)).w,
              (await t.rect(CAN)).w,
              0.6,
              "같은 너비"
            )
            t.eq((await t.rect(X)).w, 28, "×")
          }
        },
      "필드 30 · 긴 글 — 본문만 스크롤 · 헤더와 버튼이 보임 · ×와 안 겹침 · 넘침 0(UC-57-14)":
        async (t) => {
          for (const [w, d] of [
            [1280, "compact"],
            [360, "compact"],
            [360, "roomy"],
            [320, "regular"],
          ]) {
            await t.page.setViewportSize({ width: w, height: 600 })
            await t.open({ density: d })
            await open(t, "long")
            const at = `${w} ${d}`
            t.eq(await t.overflow(), 0, `${at} 화면 넘침`)
            t.eq(
              await t
                .$(`${DLG} [data-slot="dialog-body"]`)
                .evaluate((e) => e.scrollWidth - e.clientWidth),
              0,
              `${at} 본문 넘침`
            )
            const b = await t.rect(DLG)
            t.ok(b.h <= 540.5, `${at} 90dvh ${b.h}`)
            const s = await t.rect(SAVE)
            t.ok(s.bottom <= b.bottom, `${at} 저장이 보임`)
            const title = await t
              .$(`${DLG} .kui-dialog-title`)
              .evaluate((e) => {
                const r = document.createRange()
                r.selectNodeContents(e)
                return Math.max(...[...r.getClientRects()].map((x) => x.right))
              })
            t.ok(title <= (await t.rect(X)).x + 0.5, `${at} 제목과 ×`)
            t.ok(await t.$("@extra").isVisible(), "footer")
          }
        },
      "필드 사이 — 밀도의 --k": async (t) => {
        for (const [d, k] of Object.entries(K)) {
          await t.open({ density: d })
          await open(t, "form")
          const a = await t.rect(`${DLG} [data-slot="demo-field"]`)
          const b = await t
            .$(`${DLG} [data-slot="demo-field"]:nth-child(2)`)
            .boundingBox()
          t.near(b.y - a.bottom, k, 0.6, d)
        }
      },
      "스코프의 밀도를 물려받음": async (t) => {
        await t.open({ density: "compact" })
        await open(t, "scoped")
        t.eq(
          await t.page.locator(".kui-backdrop").getAttribute("data-density"),
          "roomy",
          "루트"
        )
        t.eq(await t.css(DLG, "padding-top"), "32px", "여백")
        t.eq((await t.rect(SAVE)).h, 48, "버튼")
        await t.page.keyboard.press("Escape")
        await gone(t, S)
      },
      "바뀐 채 뒤로 가기 — 61이 하나만 묻고, 계속 입력이면 그대로 · 떠나기면 옮겨짐(UC-57-13)":
        async (t) => {
          await comeFrom(t, "form-dialog")
          await open(t, "form")
          await t.$("@form-memo").fill("초안")
          await t.wait(150)
          await t.page.evaluate(() => history.back())
          const ask = '[data-leave="screen"]'
          await t.page.locator(ask).waitFor()
          t.eq(await count(t, "confirm-dialog"), 1, "안내 하나")
          const n = await named(t, ask)
          t.eq(n.name, "이 화면을 떠나시겠습니까?", "61의 글")
          // 위 안내에만 포커스
          const seen = new Set()
          for (let i = 0; i < 4; i++) {
            await t.page.keyboard.press("Tab")
            seen.add(await focus(t))
          }
          t.eq(
            [...seen].sort(),
            ["confirm-action", "confirm-cancel"],
            "위 다이얼로그만"
          )
          await t.$(`${ask} [data-slot="confirm-cancel"]`).click()
          await gone(t, "confirm-dialog")
          t.eq(path(t), "/parts/form-dialog", "주소")
          t.eq(await t.$("@form-memo").inputValue(), "초안", "값")
          t.eq(await count(t, S), 1, "다이얼로그")
          await focusIs(t, "form-memo", "마지막 필드")
          await t.page.evaluate(() => history.back())
          await t.page.locator(ask).waitFor()
          await t.$(`${ask} [data-slot="confirm-action"]`).click()
          await t.page.waitForURL(`${t.base}/`)
          await gone(t, S)
          t.eq(await isCovered(t), false, "표지")
        },
      "다이얼로그의 안내가 떠 있을 때 뒤로 가기 — 안내가 겹치지 않음(05 50-6)":
        async (t) => {
          await comeFrom(t, "form-dialog")
          await open(t, "form")
          await t.$("@form-memo").fill("초안")
          await t.page.keyboard.press("Escape")
          await asked(t)
          await t.page.evaluate(() => history.back())
          await t.wait(400)
          t.eq(await count(t, "confirm-dialog"), 1, "하나")
          t.eq(path(t), "/parts/form-dialog", "주소")
          await t.$(GO).click()
          await gone(t, S)
          await t.wait(400)
          await t.page.evaluate(() => history.back())
          await t.page.waitForURL(`${t.base}/`)
        },
      "처리 중 뒤로 가기는 막음(05 50-6)": async (t) => {
        await comeFrom(t, "form-dialog")
        await open(t, "slow")
        await t.$("@slow-name").fill("박서준")
        await t.$(SAVE).click()
        await t.wait(100)
        await t.page.evaluate(() => history.back())
        await t.wait(300)
        t.eq(path(t), "/parts/form-dialog", "주소")
        t.eq(await count(t, "confirm-dialog"), 0, "안내 없음")
        await gone(t, S)
        await t.wait(400)
        await t.page.evaluate(() => history.back())
        await t.page.waitForURL(`${t.base}/`)
      },
      "바뀐 채 새로고침 — 브라우저 경고": async (t) => {
        await t.open()
        await open(t, "form")
        await t.$("@form-memo").fill("초안")
        const seen = []
        t.page.on("dialog", (d) => {
          seen.push(d.type())
          void d.accept()
        })
        await t.page.reload()
        t.eq(seen, ["beforeunload"], "경고")
      },
      "열린 채 axe — 입력": openAxe((t) => open(t, "form")),
      "열린 채 axe — 안내 겹침": openAxe(async (t) => {
        await open(t, "form")
        await t.$("@form-memo").fill("x2")
        await t.page.keyboard.press("Escape")
        await asked(t)
      }),
      "열린 채 axe — 처리 중 · 거절 · 안내 다이얼로그": openAxe(async (t) => {
        await open(t, "reject")
        await t.$(SAVE).click()
        await t.page.locator(`${DLG} [data-slot="alert"]`).waitFor()
      }),
      "열린 채 axe — 안내 다이얼로그": openAxe((t) => open(t, "info")),
      "넓은 다이얼로그(size wide · 쓰는 앱 요청) — 1280에서 800 · 그림이 본문 너비 · 768 · 360에서 화면 안(둘레 16) · 넘침 0 · 기본은 448 · 너비 토큰":
        async (t) => {
          const wide = FIXED["dialog-wide"][0]
          for (const [w, want] of [
            [1280, wide],
            // 800 + 둘레 16 × 2보다 좁으면 화면 너비 − 둘레
            [768, 768 - 32],
            [360, 360 - 32],
          ]) {
            await t.page.setViewportSize({ width: w, height: 800 })
            await t.open({ density: "compact" })
            await open(t, "wide")
            const d = await t.rect(DLG)
            t.eq(await t.$(DLG).getAttribute("data-size"), "wide", "data-size")
            t.near(d.w, want, 0.6, `${w} 너비`)
            t.near(d.x + d.w / 2, w / 2, 1, `${w} 가운데`)
            t.ok(d.x >= 16 - 0.5 && d.right <= w - 16 + 0.5, `${w} 화면 안`)
            t.eq(await t.overflow(), 0, `${w} 넘침`)
            // 그림은 본문 너비 그대로(다이얼로그 여백 안) · 16:10
            const shot = await t.rect("@wide-shot")
            t.near(shot.w, want - 2 * SZ.compact.dlg, 0.6, `${w} 그림 너비`)
            t.near(shot.h, (shot.w * 10) / 16, 0.6, `${w} 그림 16:10`)
            await t.page.keyboard.press("Escape")
            await gone(t, S)
          }
          // 기본 크기는 그대로 448
          await t.page.setViewportSize({ width: 1280, height: 800 })
          await t.open()
          await open(t, "info")
          t.near((await t.rect(DLG)).w, FIXED["form-max"][0], 0.6, "기본 448")
          t.eq(
            await t.$(DLG).getAttribute("data-size"),
            "default",
            "기본 data-size"
          )
          await t.page.keyboard.press("Escape")
          await gone(t, S)
          t.eq(
            await t.page.evaluate(() =>
              getComputedStyle(document.documentElement)
                .getPropertyValue("--kui-dialog-wide")
                .trim()
            ),
            `${wide}px`,
            "너비 토큰"
          )
        },
      "열린 채 axe — 넓은 안내": openAxe((t) => open(t, "wide")),
      "안의 패널은 선 · 바탕 없음 · 얼럿은 상태 바탕 그대로(네 테마 — 다이얼로그 바탕과 패널 바탕이 다크에서 다름)":
        async (t) => {
          for (const theme of ["web", "admin"])
            for (const mode of ["light", "dark"]) {
              await t.open({ theme, mode })
              await open(t, "inner")
              const p = '[data-testid="inner-panel"]'
              const a = '[data-testid="inner-alert"]'
              const k = `${theme} ${mode}`
              t.eq(
                await t.css(p, "background-color"),
                "rgba(0, 0, 0, 0)",
                `${k} 패널 바탕`
              )
              t.eq(
                await t.css(p, "border-top-color"),
                "rgba(0, 0, 0, 0)",
                `${k} 패널 선`
              )
              t.eq(await t.css(p, "box-shadow"), "none", `${k} 그림자`)
              const bg = await t.css(a, "background-color")
              t.ok(bg !== "rgba(0, 0, 0, 0)", `${k} 얼럿 바탕 ${bg}`)
              await t.page.keyboard.press("Escape")
              await gone(t, S)
            }
        },
      "열린 채 axe — 안의 패널 · 얼럿": openAxe((t) => open(t, "inner")),
      "터치로 — 열고 ×로 닫음": Object.assign(
        async (t) => {
          await t.open()
          await t.$("@info").tap()
          await shown(t, S)
          await t.$(X).tap()
          await gone(t, S)
        },
        { context: { hasTouch: true, viewport: { width: 360, height: 800 } } }
      ),
    },
  },
]

// 끌기 테스트는 혼자 돈다(overlay-lib alone)
for (const [k, f] of Object.entries(suites[0].tests))
  if (["글을 드래그로"].some((x) => k.startsWith(x)))
    suites[0].tests[k] = Object.assign((t, x) => alone(() => f(t, x)), f)
export default suites
