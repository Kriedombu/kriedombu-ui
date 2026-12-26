// 56 ConfirmDialog — 명세 50의 테스트 케이스 · UC-56 · UC-가 · UC-나
import { axe } from "../axe.mjs"
import { WAIT_MS, busyBeside } from "../lib.mjs"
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
  settle,
  shown,
} from "../overlay-lib.mjs"

const S = "confirm-dialog"
const DLG = `[data-slot="${S}"]`
const ACT = '[data-slot="confirm-action"]'
const CAN = '[data-slot="confirm-cancel"]'
const open = (t, id) => openBy(t, id, S)
const ICON = {
  danger: "danger",
  warning: "warning-soft-foreground",
  success: "success-soft-foreground",
  info: "info-foreground",
}

export default [
  {
    slug: "confirm-dialog",
    tests: {
      "열고 확인 — 역할 · 이름 · 설명 · 순서 · 색 · 한 번 나가고 닫힘 · 포커스 연 버튼(UC-56-01 · 04)":
        async (t) => {
          await t.open({ theme: "web" })
          t.eq(await isCovered(t), false, "열기 전 표지")
          await open(t, "basic")
          t.eq(await isCovered(t), true, "열린 표지")
          t.eq(
            await t.page.locator('[role="alertdialog"]').count(),
            1,
            "다이얼로그 하나"
          )
          const n = await named(t, DLG)
          t.eq(n.role, "alertdialog", "역할")
          t.eq(n.name, "주문을 취소하시겠습니까?", "이름 = 제목")
          t.ok(/출고 준비를 시작한 주문입니다/.test(n.description), "설명 본문")
          t.ok(/되돌릴 수 없습니다/.test(n.description), "설명 줄")
          const st = t.page.locator(`${DLG} [role="status"]`)
          t.eq(await st.count(), 1, "진행 글 라이브 리전 하나")
          t.eq(await st.textContent(), "", "빈 라이브 리전")
          t.ok(
            (await st.evaluate((e) => getComputedStyle(e).display)) !== "none",
            "display none 아님"
          )
          const icon = await t.rect(`${DLG} [data-slot="status-icon"]`)
          t.eq([icon.w, icon.h], [20, 20], "헤더 그림 20")
          t.eq(
            await t
              .$(`${DLG} [data-slot="status-icon"]`)
              .getAttribute("data-kind"),
            "warning",
            "위험도 느낌표"
          )
          const c = await t.rect(CAN)
          const a = await t.rect(ACT)
          t.ok(c.right <= a.x, "닫기 → primary 버튼")
          t.near(a.x - c.right, 8, 0.5, "버튼 사이 8")
          const d = await t.rect(DLG)
          t.near(d.right - a.right, 16, 0.6, "오른쪽 끝")
          t.near(d.w, 448, 0.5, "너비 448")
          t.eq(
            await t.css(ACT, "background-color"),
            await t.token(ACT, "danger-fill"),
            "primary 버튼 색"
          )
          await t.$(ACT).hover()
          await t.wait(200)
          t.eq(
            await t.css(ACT, "background-color"),
            await t.token(ACT, "danger-fill-hover"),
            "primary 버튼 올림"
          )
          t.eq(
            await t.css(`${DLG} .kui-dialog-notes`, "list-style-type"),
            "none",
            "점 없음"
          )
          t.eq(
            await t.css(`${DLG} .kui-dialog-notes`, "row-gap"),
            "4px",
            "줄 사이 4"
          )
          t.eq(
            await t.css(`${DLG} .kui-dialog-notes`, "color"),
            await t.token(DLG, "muted"),
            "보조 텍스트"
          )
          await t.$(ACT).click()
          await gone(t, S)
          t.eq(await num(t, "basic-n"), "1", "onConfirm")
          t.eq(await num(t, "basic-closes"), "1", "닫힘 알림")
          await focusIs(t, "basic")
          t.eq(await isCovered(t), false, "닫힌 뒤 속성째 없음")
        },
      "버튼으로만 닫힘 — × 0 · Esc · 바깥 · 닫기(UC-56-02 · 03)": async (t) => {
        await t.open()
        await open(t, "basic")
        t.eq(await t.page.locator('[data-slot="dialog-close"]').count(), 0, "×")
        t.eq(
          await t.page.getByRole("button", { name: "창 닫기" }).count(),
          0,
          "창 닫기"
        )
        await t.page.keyboard.press("Escape")
        await outside(t)
        await t.wait(300)
        t.eq(await count(t, S), 1, "그대로")
        await t.$(CAN).click()
        await gone(t, S)
        t.eq(await num(t, "basic-n"), "0", "나가지 않음")
        await focusIs(t, "basic")
      },
      "키 — 처음 포커스는 다이얼로그 · Tab은 닫기 → primary 버튼만 · Enter · Space(UC-56-03 · UC-가-04)":
        async (t) => {
          await t.open()
          await t.$("@basic").focus()
          await t.page.keyboard.press("Enter")
          await shown(t, S)
          t.eq(await focus(t), S, "처음 포커스 다이얼로그")
          t.eq(
            await t.css(DLG, "outline-style"),
            "none",
            "다이얼로그 테두리 없음"
          )
          const seen = []
          for (let i = 0; i < 5; i++) {
            await t.page.keyboard.press("Tab")
            seen.push(await focus(t))
          }
          t.eq(
            seen,
            [
              "confirm-cancel",
              "confirm-action",
              "confirm-cancel",
              "confirm-action",
              "confirm-cancel",
            ],
            "Tab"
          )
          t.eq(await t.css(CAN, "outline-width"), "2px", "포커스 링")
          await t.page.keyboard.press("Shift+Tab")
          t.eq(await focus(t), "confirm-action", "Shift+Tab")
          await t.page.keyboard.press("Escape")
          await t.wait(200)
          t.eq(await count(t, S), 1, "Esc 아무 일 없음")
          t.eq(await num(t, "basic-n"), "0", "Esc로 나가지 않음")
          await t.page.keyboard.press("Space")
          await gone(t, S)
          t.eq(await num(t, "basic-n"), "1", "Space = 포커스 있는 버튼")
          await focusIs(t, "basic")
          await t.page.keyboard.press("Enter")
          await shown(t, S)
          await t.page.keyboard.press("Tab")
          await t.page.keyboard.press("Enter")
          await gone(t, S)
          t.eq(await num(t, "basic-n"), "1", "Enter = 닫기")
        },
      "처리 중 — spinnerPlacement end면 「삭제 중」 뒤에 스피너 · 겹침 0(W2 D2 1)":
        async (t) => {
          await t.open()
          await open(t, "slow-end")
          await t.$(ACT).click()
          await busyBeside(t, ACT, "삭제 중 end", "end")
          t.ok(/삭제 중/.test(await t.$(ACT).innerText()), "보이는 글")
        },
      "처리 중 — 한 번만 · 너비 그대로 · 흐리지 않음 · 닫는 길 모두 잠김 · 포커스 그대로(UC-56-05 · UC-나-01 · 02 · 07)":
        async (t) => {
          // 데모의 삭제 흉내 1.2초(setTimeout) — 쥔 시계로. 클릭 · 읽기가 처리 중 안에 드는지를 실제 시간에 맡기면 부하에서 처리가 먼저 끝나 다이얼로그가 닫힌다
          await t.openHeld()
          await open(t, "slow")
          const a = await t.rect(ACT)
          const c = await t.rect(CAN)
          await t.dbl(t.$(ACT))
          await t.tick(80)
          t.eq(await num(t, "slow-n"), "1", "두 번 눌러도 한 번")
          t.eq(await t.rect(ACT), a, "primary 버튼 상자")
          t.eq(await t.rect(CAN), c, "닫기 상자")
          t.eq(await t.css(ACT, "opacity"), "1", "흐리지 않음")
          t.ok(/삭제 중/.test(await t.$(ACT).innerText()), "보이는 글")
          const dot = await t.rect(`${ACT} .kui-busy-dot`)
          t.eq([dot.w, dot.h], [16, 16], "스피너 16")
          await busyBeside(t, ACT, "삭제 중")
          t.eq(
            await t.page
              .locator(`${ACT} [role="status"], ${ACT} [aria-label="Loading"]`)
              .count(),
            0,
            "스피너는 읽지 않음"
          )
          t.eq(await t.$(CAN).isDisabled(), true, "닫기 비활성")
          t.eq(await t.css(CAN, "opacity"), "0.5", "닫기 0.5")
          t.eq(await focus(t), "confirm-action", "포커스 그대로")
          for (const k of ["Escape", "Enter", "Space"])
            await t.page.keyboard.press(k)
          await outside(t)
          await t.tick(100)
          t.eq(await count(t, S), 1, "열린 채")
          t.eq(await num(t, "slow-n"), "1", "키로도 한 번")
          await t.tick(1200)
          await gone(t, S)
          await focusIsHeld(t, "slow")
          t.eq(await isCovered(t), false, "표지")
        },
      "끝나 닫힌 뒤 — 알림 영역이 비고 이름 없는 role=img 0(UC-나-04)": async (
        t
      ) => {
        await t.open()
        await open(t, "slow")
        await t.$(ACT).click()
        await t.wait(400)
        await gone(t, S)
        await t.wait(200)
        t.eq(
          await t.page
            .locator('[data-live-announcer] [aria-live="assertive"] > *')
            .count(),
          0,
          "assertive 줄"
        )
        t.eq(await t.page.locator('[role="img"]').count(), 0, "role=img")
        t.eq(await axe(t.page), "", "axe")
      },
      "처리 중 뒤로 가기는 막고, 끝나면 더한 기록이 남지 않음(05 50-6)": async (
        t
      ) => {
        await comeFrom(t, "confirm-dialog")
        const len = await t.page.evaluate(() => history.length)
        await open(t, "slow")
        await t.$(ACT).click()
        await t.wait(100)
        await t.page.evaluate(() => history.back())
        await t.wait(300)
        t.eq(path(t), "/parts/confirm-dialog", "주소 그대로")
        t.eq(await count(t, S), 1, "다이얼로그 그대로")
        await gone(t, S)
        await t.wait(400)
        t.eq(path(t), "/parts/confirm-dialog", "끝난 뒤 주소")
        t.ok(
          (await t.page.evaluate(() => history.length)) <= len + 1,
          "기록 길이"
        )
        await t.page.evaluate(() => history.back())
        await t.page.waitForURL(`${t.base}/`)
      },
      "바뀐 것이 없는 다이얼로그는 뒤로 가기에 화면이 옮겨지고 다이얼로그도 닫힘(05 50-6)":
        async (t) => {
          await comeFrom(t, "confirm-dialog")
          await open(t, "basic")
          await t.page.evaluate(() => history.back())
          await t.page.waitForURL(`${t.base}/`)
          await gone(t, S)
          t.eq(await isCovered(t), false, "표지")
        },
      "중단 — 글이 바뀌고 이것만 눌림 · 너비 그대로 · 한 번 · 닫히고 포커스(UC-56-06 · 07 · 05 50-3)":
        async (t) => {
          // 데모의 처리 흉내 4초 · 중단을 알아차리는 0.5초(setTimeout) — 쥔 시계로. 클릭 · 읽기가 0.5초 안에 드는지를 실제 시간에 맡기면 부하에서 다이얼로그가 먼저 닫힌다
          await t.openHeld()
          await open(t, "abort")
          const c = await t.rect(CAN)
          const a = await t.rect(ACT)
          await t.$(ACT).click()
          await t.tick(100)
          t.ok(/중단/.test(await t.$(CAN).innerText()), "중단")
          t.eq(await t.$(CAN).isDisabled(), false, "눌림")
          t.eq(await t.size(CAN), t.sizeOf(c), "닫는 버튼 너비")
          t.eq(await t.size(ACT), t.sizeOf(a), "primary 버튼 너비")
          await t.page.keyboard.press("Escape")
          await outside(t)
          t.eq(await count(t, S), 1, "Esc · 바깥 막힘")
          await t.$(CAN).click()
          await t.tick(80)
          t.eq(await num(t, "aborted"), "1", "onAbort")
          t.eq(await num(t, "signal"), "aborted", "signal")
          t.ok(/중단하는 중/.test(await t.$(CAN).innerText()), "중단하는 중")
          t.eq(await t.size(CAN), t.sizeOf(c), "중단 중 너비")
          await busyBeside(t, CAN, "중단하는 중")
          await t.$(CAN).click({ force: true })
          t.eq(await num(t, "aborted"), "1", "두 번 눌러도 한 번")
          t.eq(await count(t, S), 1, "onConfirm이 끝날 때까지 열림")
          await t.tick(500)
          await gone(t, S)
          await focusIsHeld(t, "abort")
        },
      "서버가 먼저 성공했으면 성공 — 닫힘": async (t) => {
        await t.open()
        await t.$("@abort-fast").click()
        await open(t, "abort")
        await t.$(ACT).click()
        await gone(t, S)
        t.eq(await num(t, "signal"), "done", "성공")
        t.eq(await num(t, "aborted"), "0", "중단 없음")
      },
      "진행 글 — role=status로 바뀌고 아래가 밀리지 않음(UC-56-08)": async (
        t
      ) => {
        // 데모의 진행 글 바꿈 0.3초(setTimeout) — 쥔 시계로(실제 0.12 · 0.47초로 검사하면 부하에서 앞 · 뒤가 어긋난다)
        await t.openHeld()
        await open(t, "abort")
        const st = `${DLG} [role="status"]`
        const lh = parseFloat(await t.css(DLG, "line-height"))
        t.near((await t.rect(st)).h, lh, 0.5, "빈 라이브 리전 한 줄")
        const a = await t.rect(ACT)
        await t.$(ACT).click()
        await t.tick(120)
        t.eq(
          await t.$(st).textContent(),
          "주문 CSV를 만드는 중입니다.",
          "진행 글"
        )
        t.eq((await t.rect(ACT)).y, a.y, "밀리지 않음")
        await t.tick(350)
        await t.page
          .locator(st, { hasText: "2단계 중 2단계" })
          .waitFor({ timeout: WAIT_MS })
          .catch(() => {})
        t.eq(await t.$(st).textContent(), "2단계 중 2단계", "바뀐 글")
        t.eq((await t.rect(ACT)).y, a.y, "바뀌어도")
      },
      "거절 — 열린 채 · 65 danger 한 번 · 안의 버튼 · 다시 누르면 다시 한 번 · 다시 열면 없음(UC-56-09 · UC-나-05)":
        async (t) => {
          // 데모의 거절 흉내 0.4초(setTimeout) — 쥔 시계로. 「처리 중에는 앞 이유를 제거」을 실제 0.1초 뒤에 읽으면 부하에서 거절이 먼저 다시 온다
          await t.openHeld()
          await open(t, "reject")
          t.eq(
            await t.page.locator(`${DLG} .kui-dialog-icon`).count(),
            0,
            "icon null"
          )
          await t.$(ACT).click()
          await t.tick(400)
          const al = t.page.locator(`${DLG} [data-slot="alert"]`)
          await al.waitFor()
          t.eq(await al.getAttribute("role"), "alert", "role")
          t.eq(await al.getAttribute("data-tone"), "danger", "종류")
          t.ok(/먼저 바꿨습니다/.test(await al.innerText()), "제목")
          t.ok(/새로고침한 뒤/.test(await al.innerText()), "이유")
          t.eq(await t.$("@reload").count(), 1, "버튼")
          t.eq(await focus(t), "confirm-action", "포커스를 빼앗지 않음")
          const body = await t.rect(`${DLG} [data-slot="dialog-body"]`)
          const box = await t.rect(`${DLG} [data-slot="alert"]`)
          t.ok(box.bottom <= body.bottom + 0.5, "본문 안")
          await t.$(ACT).click()
          await t.tick(100)
          t.eq(await al.count(), 0, "처리 중에는 앞 이유를 제거")
          await t.tick(300)
          await al.waitFor()
          t.eq(await num(t, "reject-n"), "2", "다시 한 번")
          await t.$(CAN).click()
          await gone(t, S)
          await focusIsHeld(t, "reject")
          await open(t, "reject")
          t.eq(await al.count(), 0, "다시 열면 없음")
        },
      "설명 — 본문이 없어도 aria-describedby(APG Alert Dialog) · 숨은 한 줄 · 본문이 있으면 본문":
        async (t) => {
          await t.open()
          const described = () =>
            t.$(DLG).evaluate((el) => {
              const ids = (el.getAttribute("aria-describedby") ?? "").split(" ")
              return ids
                .map((id) => document.getElementById(id)?.textContent ?? "")
                .join(" ")
                .trim()
            })
          await open(t, "silent")
          t.eq(
            await described(),
            "「삭제」을(를) 누르면 진행합니다.",
            "본문 없음"
          )
          t.eq(
            await t.css(`${DLG} .kui-dialog-text .kui-sr-only`, "position"),
            "absolute",
            "화면에는 숨음"
          )
          await t.$(CAN).click()
          await gone(t, S)
          await open(t, "basic")
          const text = await described()
          t.ok(
            text.length > 0 && !/누르면 진행합니다/.test(text),
            "본문 있음 — 본문만"
          )
        },
      "이유 없이 던짐 — 열린 채 기본 글(UC-나-06 · 05 50-2)": async (t) => {
        await t.open()
        await open(t, "silent")
        await t.$(ACT).click()
        const al = t.page.locator(`${DLG} [data-slot="alert"]`)
        await al.waitFor()
        t.ok(/처리하지 못했습니다/.test(await al.innerText()), "제목")
        t.ok(/잠시 뒤 다시 시도해 주십시오/.test(await al.innerText()), "설명")
        t.eq(await count(t, S), 1, "열린 채")
        t.eq(await t.$(CAN).isDisabled(), false, "처리 중이 풀림")
      },
      "본문 필드의 오류로 던짐 — 알림 없이 그 필드로": async (t) => {
        await t.open()
        await open(t, "with-field")
        await t.$(ACT).click()
        await focusIs(t, "pw", "필드로")
        t.eq(
          await t.page.locator(`${DLG} [data-slot="alert"]`).count(),
          0,
          "기본 글 없음"
        )
      },
      "이름을 쳐야 하는 삭제 — 처음부터 켜짐 · 다르면 오류와 포커스 · 맞으면 한 번(UC-56-10 · 11 · 05 50-4)":
        async (t) => {
          await t.open()
          await open(t, "typed")
          t.eq(await focus(t), S, "처음 포커스 다이얼로그")
          const input = t.page.locator(`${DLG} input`)
          t.eq(await input.count(), 1, "필드 하나")
          // 다이얼로그가 전달한 슬롯 이름이 필드 루트에 남는다 — Field가 제 이름(field)으로 오버라이드하지 않는다(D8 후속)
          t.eq(
            await t.page
              .locator(`${DLG} [data-slot="confirm-type"] input`)
              .count(),
            1,
            "필드 슬롯 이름 confirm-type"
          )
          t.ok(
            await t.page
              .getByRole("textbox", {
                name: "확인을 위해 「강남점」을(를) 입력해 주십시오",
              })
              .count(),
            "라벨"
          )
          t.eq(await t.$(ACT).isDisabled(), false, "처음부터 켜짐")
          const a = await t.rect(ACT)
          const bg = await t.css(ACT, "background-color")
          await t.$(ACT).click()
          await t.wait(100)
          t.eq(await num(t, "typed-n"), "0", "비운 채")
          t.eq(
            await input.evaluate((e) => e === document.activeElement),
            true,
            "포커스는 필드"
          )
          t.eq(await input.getAttribute("aria-invalid"), "true", "오류")
          const id = await input.getAttribute("aria-describedby")
          t.ok(id, "이어짐")
          t.ok(
            /같은 내용을 입력해 주십시오/.test(
              await input.evaluate((e) =>
                e
                  .getAttribute("aria-describedby")
                  .split(" ")
                  .map((i) => document.getElementById(i)?.textContent ?? "")
                  .join(" ")
              )
            ),
            "오류 글"
          )
          await input.fill("강남")
          await t.page.keyboard.press("Enter")
          await t.wait(80)
          t.eq(await num(t, "typed-n"), "0", "다르면")
          // 앞뒤 빈칸과 자모 나눔(NFD)은 같은 글
          await input.fill(`  ${"강남점".normalize("NFD")} `)
          t.eq((await t.rect(ACT)).w, a.w, "너비 그대로")
          await t.page.mouse.move(2, 2)
          await t.wait(200)
          t.eq(await t.css(ACT, "background-color"), bg, "모양 그대로")
          await t.page.keyboard.press("Enter")
          await t.wait(80)
          t.eq(await num(t, "typed-n"), "1", "Enter는 확인")
          t.eq(
            await input.evaluate((e) => e.readOnly),
            true,
            "처리 중 읽기 전용"
          )
          await gone(t, S)
          await focusIs(t, "typed")
        },
      "이름 필드에 친 뒤 — Esc · 바깥은 막힘 · 닫기는 바로 · 다시 열면 빔(UC-56-12)":
        async (t) => {
          await t.open()
          await open(t, "typed")
          const input = t.page.locator(`${DLG} input`)
          await input.fill("강남")
          await t.page.keyboard.press("Escape")
          await outside(t)
          await t.wait(150)
          t.eq(await count(t, S), 1, "그대로")
          await t.$(CAN).click()
          await gone(t, S)
          await open(t, "typed")
          t.eq(await input.inputValue(), "", "빔")
          t.eq(await count(t, S), 1, "안내 없음")
        },
      "너비 1280 · 480 · 360 · 320 — 가운데 · 넘침 0 · 480 이하 같은 너비(UC-56-13)":
        async (t) => {
          for (const w of [1280, 481, 480, 360, 320]) {
            await t.page.setViewportSize({ width: w, height: 800 })
            await t.open()
            await open(t, "long")
            t.eq(await t.overflow(), 0, `${w} 화면 넘침`)
            t.eq(
              await t.$(DLG).evaluate((e) => e.scrollWidth - e.clientWidth),
              0,
              `${w} 다이얼로그 넘침`
            )
            const d = await t.rect(DLG)
            t.near(d.x + d.w / 2, w / 2, 1, `${w} 가로 가운데`)
            t.near(d.y + d.h / 2, 400, 2, `${w} 세로 가운데`)
            const a = await t.rect(ACT)
            const c = await t.rect(CAN)
            if (w <= 480) {
              t.near(a.w, c.w, 0.6, `${w} 같은 너비`)
              t.near(
                Math.max(a.right, c.right) - Math.min(a.x, c.x),
                d.w - 32,
                1,
                `${w} 꽉`
              )
            } else t.ok(a.w > c.w + 20, `${w} 글 길이`)
          }
        },
      "줄 100 — 90dvh까지 · 본문만 스크롤 · 버튼 그룹이 보임 · Tab이 본문에 닿음(UC-56-13)":
        async (t) => {
          await t.page.setViewportSize({ width: 360, height: 600 })
          await t.open()
          await open(t, "many")
          const d = await t.rect(DLG)
          t.ok(d.h <= 540.5, `높이 ${d.h}`)
          const a = await t.rect(ACT)
          t.ok(a.bottom <= d.bottom && a.y > 0, "버튼이 보임")
          const body = `${DLG} [data-slot="dialog-body"]`
          t.ok(
            await t.$(body).evaluate((e) => e.scrollHeight > e.clientHeight),
            "본문 스크롤"
          )
          const y0 = (await t.rect(`${DLG} .kui-dialog-title`)).y
          await t.page.keyboard.press("Tab")
          // 포커스가 건 스크롤이 멈출 때까지(웹킷 · 파이어폭스는 다음 프레임에 굴림 — check:test-waits ⑪)
          await t.still(":focus", { frames: 3 })
          t.eq(await focus(t), "dialog-body", "본문에 포커스")
          t.eq(await t.css(body, "outline-width"), "2px", "보이는 포커스")
          await t.page.keyboard.press("End")
          await t.wait(400)
          t.ok(await t.$(body).evaluate((e) => e.scrollTop > 100), "키 스크롤")
          t.eq(
            (await t.rect(`${DLG} .kui-dialog-title`)).y,
            y0,
            "헤더는 그대로"
          )
        },
      "primary 버튼 색 · 헤더 그림 · 막힌 확인(UC-56-14)": async (t) => {
        for (const mode of ["light", "dark"]) {
          await t.open({ theme: "web", mode })
          for (const k of ["danger", "warning", "success", "info", "null"]) {
            await open(t, `icon-${k}`)
            t.eq(
              await t.css(ACT, "background-color"),
              await t.token(ACT, "action"),
              `${k} action`
            )
            const icon = t.page.locator(`${DLG} .kui-dialog-icon`)
            t.eq(await icon.count(), k === "null" ? 0 : 1, `${k} 그림`)
            if (k !== "null") {
              t.eq(
                await t.css(`${DLG} .kui-dialog-icon`, "color"),
                await t.token(DLG, ICON[k]),
                `${mode} ${k} 색`
              )
              t.eq(
                await icon.locator("svg").getAttribute("aria-hidden"),
                "true",
                "장식"
              )
            }
            t.eq(
              await t.css(DLG, "background-color"),
              await t.token(DLG, "overlay"),
              "바탕"
            )
            t.ok((await t.css(DLG, "box-shadow")) !== "none", "그림자 하나")
            await t.$(CAN).click()
            await gone(t, S)
          }
        }
        await t.open()
        await open(t, "blocked")
        t.eq(await t.$(ACT).isDisabled(), true, "막힘")
        t.eq(await t.css(ACT, "opacity"), "0.5", "0.5")
      },
      "밀도 셋 — 여백 · radius · 글(토큰)": async (t) => {
        for (const [d, p, r, s, lh] of [
          ["compact", "16px", "8px", "16px", "24px"],
          ["regular", "24px", "12px", "18px", "26px"],
          ["roomy", "32px", "12px", "20px", "28px"],
        ]) {
          await t.open({ density: d, radius: "base" })
          await open(t, "basic")
          t.eq(await t.css(DLG, "padding-top"), p, `${d} 여백`)
          t.eq(await t.css(DLG, "border-top-left-radius"), r, `${d} radius`)
          t.eq(
            await t.css(`${DLG} .kui-dialog-title`, "font-size"),
            s,
            `${d} 제목`
          )
          t.eq(
            await t.css(`${DLG} .kui-dialog-title`, "line-height"),
            lh,
            `${d} 제목 줄`
          )
          t.eq(
            await t.css(`${DLG} .kui-dialog-body`, "color"),
            await t.token(DLG, "foreground"),
            "본문 글자색"
          )
        }
      },
      "스코프의 밀도 · radius · 모드를 물려받음(UC-가-08 · 05 50-1)": async (
        t
      ) => {
        await t.open({ density: "compact", radius: "base", mode: "light" })
        await open(t, "scoped")
        const root = t.page.locator(".kui-backdrop")
        t.eq(await root.getAttribute("data-density"), "roomy", "밀도")
        t.eq(await root.getAttribute("data-radius"), "up", "radius")
        t.eq(await root.getAttribute("data-theme"), "dark", "모드")
        t.eq(await t.css(DLG, "padding-top"), "32px", "여백 32")
        t.eq((await t.rect(ACT)).h, 48, "버튼 48")
        t.eq(
          await t.css(DLG, "background-color"),
          await t.token(DLG, "overlay"),
          "스코프의 바탕"
        )
        const fg = await t.css(`${DLG} .kui-dialog-title`, "color")
        t.eq(fg, await t.token(DLG, "foreground"), "스코프의 글")
        const [r] = fg.match(/\d+/g).map(Number)
        t.ok(r > 150, "다크의 밝은 글")
      },
      "연 채 테마를 바꿈 — 닫히지 않고 새 색 · 포커스 그대로(UC-가-12)": async (
        t
      ) => {
        await t.open({ theme: "web" })
        await open(t, "basic")
        await t.page.keyboard.press("Tab")
        const a = await t.css(DLG, "background-color")
        const b = await t.css(".kui-backdrop", "background-color")
        await t.page.evaluate(() => {
          for (const el of [
            document.documentElement,
            ...document.querySelectorAll(".kui-backdrop"),
          ])
            el.dataset.theme = "dark"
        })
        await t.wait(200)
        t.ok((await t.css(DLG, "background-color")) !== a, "새 바탕")
        t.ok(
          (await t.css(".kui-backdrop", "background-color")) !== b,
          "새 가림막"
        )
        t.eq(await focus(t), "confirm-cancel", "포커스")
      },
      "바깥에서 연 다이얼로그 · 열 때만 그리는 다이얼로그 — 연 버튼으로(UC-가-05)":
        async (t) => {
          await t.open()
          for (const id of ["outside", "mounted"]) {
            await open(t, id)
            await t.$(CAN).click()
            await gone(t, S)
            await focusIs(t, id)
            await open(t, id)
            await t.$(ACT).click()
            await gone(t, S)
            await focusIs(t, id, `${id} 확인 뒤`)
          }
          t.eq(await isCovered(t), false, "표지")
        },
      "토스트가 함께 떠 있어도 포커스가 늦지 않음(UC-가-11)": async (t) => {
        await t.open()
        await open(t, "outside")
        await t.$(ACT).click()
        await gone(t, S)
        await focusIs(t, "outside")
        t.eq(await t.page.locator('[data-slot="toast"]').count(), 1, "토스트")
        await open(t, "outside")
        const t0 = Date.now()
        await t.$(CAN).click()
        await gone(t, S)
        await focusIs(t, "outside")
        t.ok(Date.now() - t0 < 1500, "늦지 않음")
      },
      "메뉴에서 연 다이얼로그 — 메뉴가 닫힌 뒤 열리고 닫으면 메뉴를 연 버튼(UC-가-07)":
        async (t) => {
          await t.open()
          await t.$("@menu").focus()
          await t.page.keyboard.press("Enter")
          await t.page.getByRole("menu").waitFor()
          await t.page.keyboard.press("ArrowDown")
          await t.page.keyboard.press("Enter")
          await shown(t, S)
          t.eq(await t.page.getByRole("menu").count(), 0, "메뉴는 닫힘")
          t.eq(await focus(t), S, "포커스는 다이얼로그")
          await t.wait(300)
          t.eq(await focus(t), S, "빼앗기지 않음")
          t.eq(await num(t, "picked"), "1", "onAction 한 번")
          await t.page.keyboard.press("Tab")
          await t.page.keyboard.press("Enter")
          await gone(t, S)
          await focusIs(t, "menu")
        },
      "연 버튼이 사라지면 — returnFocus(나중에 사라져도) · 없으면 본문(UC-가-06)":
        async (t) => {
          await t.open()
          await open(t, "with-가")
          await t.$(ACT).click()
          await gone(t, S)
          await focusIs(t, "with-나", "다음 행의 같은 버튼")
          await open(t, "with-다")
          await t.$(CAN).click()
          await gone(t, S)
          await focusIs(t, "with-다", "닫기면 연 버튼")
          await open(t, "without-가")
          await t.$(ACT).click()
          await gone(t, S)
          await focusIs(t, "main", "본문")
        },
      "결과 영역으로 포커스 — 다이얼로그가 빼앗지 않음(66과 함께)": async (
        t
      ) => {
        await t.open()
        await open(t, "to-slot")
        await t.$(ACT).click()
        await gone(t, S)
        await focusIs(t, "command-result")
        await t.wait(400)
        t.eq(await focus(t), "command-result", "그대로")
      },
      "앱이 처리 중을 정함 — 끝나면 닫힘 · 이유가 있으면 열린 채": async (
        t
      ) => {
        // 데모의 처리 중 0.5초(setTimeout) — 쥔 시계로. 실제 시간이면 부하에서 두 번째 클릭이 처리 중이 끝난 뒤에 와 다시 호출됐다(DOUBLE_GAP=600 옛 패턴 「2 ≠ 1」)
        await t.openHeld()
        await open(t, "pending-app")
        await t.dbl(t.$(ACT))
        t.eq(await num(t, "pending-n"), "1", "한 번")
        await t.page.keyboard.press("Escape")
        await t.tick(500)
        await t.page.locator(`${DLG} [data-slot="alert"]`).waitFor()
        t.eq(await count(t, S), 1, "열린 채")
        await t.$(ACT).click()
        await t.tick(500)
        await gone(t, S)
        t.eq(await num(t, "pending-n"), "2", "두 번째")
        await focusIsHeld(t, "pending-app")
      },
      "확인 잠금 이유(쓰는 앱 요청) — 이유 글 · 버튼이 포커스를 받고 이유로 읽힘 · 누름 · Enter 모두 onConfirm 0 · 닫기로 닫힘 · 이유 없으면 비활성 그대로":
        async (t) => {
          await t.open({ theme: "web" })
          await open(t, "locked")
          const R = `${DLG} [data-slot="confirm-action-reason"]`
          const why = "다시 맞추는 중이라 지금은 끝낼 수 없습니다."
          t.ok(await t.$(R).isVisible(), "이유 보임")
          t.eq((await t.$(R).textContent()).trim(), why, "이유 글")
          t.eq(await t.$(ACT).getAttribute("aria-disabled"), "true", "흐림")
          t.eq(
            await t.$(ACT).evaluate((e) => e.disabled),
            false,
            "네이티브 비활성 아님"
          )
          const id = await t.$(R).getAttribute("id")
          t.eq(
            (await t.$(ACT).getAttribute("aria-describedby")).split(" "),
            [id],
            "aria-describedby = 이유"
          )
          t.eq((await named(t, ACT)).description, why, "설명")
          t.ok((await t.rect(R)).y >= (await t.rect(ACT)).bottom, "버튼 아래")
          // 누름 · 버튼에서 Enter · Space — 확인했으면 닫혀 아래 확인이 실패한다
          await t.$(ACT).click({ force: true })
          await t.$(CAN).focus()
          await t.page.keyboard.press("Tab")
          t.eq(await focus(t), "confirm-action", "포커스 받음")
          // 시계무관: 확인은 잠겨 몇 번 눌러도 일이 시작되지 않음 — 「1」은 열린 다이얼로그 수(클릭 사이 시간과 무관)
          await t.page.keyboard.press("Enter")
          await t.page.keyboard.press("Space")
          t.eq(await count(t, S), 1, "열린 채")
          // 닫기를 울타리로 — 확인이 불렸으면 그 갱신이 닫기보다 먼저 그려진다
          await t.$(CAN).click()
          await gone(t, S)
          t.eq(await num(t, "locked-n"), "0", "onConfirm 0")
          t.eq(await num(t, "locked-closes"), "1", "닫기로 닫힘")
          // 이유 없는 잠금은 지금 그대로 — 네이티브 비활성 · 이유 글 없음
          await open(t, "blocked")
          t.eq(await t.$(ACT).isDisabled(), true, "이유 없으면 비활성")
          t.eq(await t.page.locator(R).count(), 0, "이유 글 없음")
          t.eq(
            await t.$(ACT).getAttribute("aria-describedby"),
            null,
            "설명 없음"
          )
          await t.$(CAN).click()
          await gone(t, S)
        },
      "확인 잠금 이유 — 좁은 너비 360에서 버튼 같은 너비 · 버튼 그룹이 너비를 채움 · 넘침 0":
        Object.assign(
          async (t) => {
            await t.open()
            await open(t, "locked")
            t.eq(await t.overflow(), 0, "넘침")
            t.near(
              (await t.rect(ACT)).w,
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
      "열린 채 axe — 확인 잠금 이유": openAxe((t) => open(t, "locked")),
      "열린 채 axe — 기본": openAxe((t) => open(t, "basic")),
      "열린 채 axe — 처리 중": openAxe(async (t) => {
        await open(t, "abort")
        await t.$(ACT).click()
      }),
      "열린 채 axe — 거절": openAxe(async (t) => {
        await open(t, "reject")
        await t.$(ACT).click()
        await t.page.locator(`${DLG} [data-slot="alert"]`).waitFor()
      }),
      "열린 채 axe — 이름 필드의 오류": openAxe(async (t) => {
        await open(t, "typed")
        await t.$(ACT).click()
      }),
      "열린 채 axe — 스크롤되는 본문": openAxe((t) => open(t, "many")),
      "동작 줄이기 — 열고 닫는 모션 0(UC-56-14)": async (t) => {
        await t.page.emulateMedia({ reducedMotion: "reduce" })
        await t.open()
        await t.$("@basic").click()
        await t.$(DLG).waitFor()
        t.eq(
          await t.page.evaluate(
            () =>
              [
                ...document.querySelectorAll(
                  ".kui-backdrop, .kui-dialog-container, .kui-dialog"
                ),
              ].flatMap((e) => e.getAnimations()).length
          ),
          0,
          "열기"
        )
        await t.$(CAN).click()
        await t.wait(30)
        t.eq(await count(t, S), 0, "바로 닫힘")
        await focusIs(t, "basic")
        // 처리 중에도 너비는 그대로(UC-나-08)
        await open(t, "slow")
        const a = await t.rect(ACT)
        await t.$(ACT).click()
        await t.wait(60)
        t.eq(await t.size(ACT), t.sizeOf(a), "처리 중 너비")
        t.ok(/삭제 중/.test(await t.$(ACT).innerText()), "글")
      },
      "강제 색상 — 다이얼로그의 경계가 보임": Object.assign(async (t) => {
        if (t.engine !== "chromium") return
        await t.page.emulateMedia({ forcedColors: "active" })
        await t.open()
        await open(t, "basic")
        t.eq(await t.css(DLG, "border-top-width"), "1px", "경계")
        t.eq(await t.css(DLG, "border-top-style"), "solid", "경계")
        t.ok((await t.css(ACT, "border-top-width")) === "1px", "버튼 경계")
      }, {}),
      "새로고침 — 열리지 않은 처음 상태(UC-가-13)": async (t) => {
        await t.open()
        await open(t, "basic")
        await t.page.reload({ waitUntil: "load" })
        await t.wait(300)
        t.eq(await count(t, S), 0, "닫힘")
        t.eq(await isCovered(t), false, "표지")
        await settle(t)
      },
      "터치로 열고 닫음 · 터치 영역 24 이상": Object.assign(
        async (t) => {
          await t.open()
          await t.$("@basic").tap()
          await shown(t, S)
          for (const s of [ACT, CAN]) t.ok((await t.rect(s)).h >= 24, `${s} 24`)
          await t.$(CAN).tap()
          await gone(t, S)
        },
        {
          context: { hasTouch: true, viewport: { width: 360, height: 800 } },
        }
      ),
    },
  },
]
