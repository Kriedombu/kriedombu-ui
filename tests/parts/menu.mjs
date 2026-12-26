// 62 Popover · Menu — 명세 50의 테스트 케이스 · UC-62
import { openAxe } from "../open-axe.mjs"
import {
  focus,
  focusIs,
  gone,
  hydrated,
  named,
  num,
  settle,
} from "../overlay-lib.mjs"

const MENU = '[role="menu"]'
const POP = '[data-slot="popover"]'
const PANEL = ".kui-menu-popover"
const items = (t) =>
  t.page
    .locator(`${MENU} [role^="menuitem"]`)
    .evaluateAll((a) => a.map((x) => x.textContent.trim()))
const current = (t) =>
  t.page.evaluate(() => document.activeElement?.textContent?.trim())
const openMenu = async (t, id, key = "Enter") => {
  await hydrated(t, `[data-testid="${id}"]`)
  await t.$(`@${id}`).focus()
  await t.page.keyboard.press(key)
  await t.page.locator(MENU).waitFor()
  // 들어오는 모션이 끝나고 패널이 제자리에 멈출 때까지(시각을 세지 않는다)
  await settle(t)
  await t.still(PANEL)
}
/** 웹킷에서 react-aria의 패널 위치 잡기가 내는 ResizeObserver 경고 — 그것 하나만 거른다(남은 것에 적음) */
const quietResize = (t) =>
  t.page.addInitScript(() =>
    window.addEventListener(
      "error",
      (e) => {
        if (/ResizeObserver loop/.test(e.message)) {
          e.preventDefault()
          e.stopImmediatePropagation()
        }
      },
      true
    )
  )
const closed = (t) => t.page.locator(MENU).waitFor({ state: "detached" })

export default [
  {
    slug: "menu",
    tests: {
      "계정 메뉴 — 역할 · 이름 · 누르면 닫히고 이동(UC-62-01)": async (t) => {
        await t.open()
        await hydrated(t, '[data-testid="account-in"]')
        await t.$("@account-in").click()
        await t.page.locator(MENU).waitFor()
        const n = await named(t, MENU)
        t.eq(
          n.name,
          "계정 메뉴 나란상사 김민지 님",
          "메뉴 이름에 이름 줄(05 50-9)"
        )
        t.ok(
          /button "나란상사 계정 메뉴"/.test(await t.aria("@account-in")),
          "트리거 이름"
        )
        t.eq(
          await items(t),
          ["마이페이지", "주문 내역", "견적 내역", "고객센터", "로그아웃"],
          "항목(이름 줄은 항목이 아님)"
        )
        await t.page.getByRole("menuitem", { name: "주문 내역" }).click()
        await closed(t)
        await t.page.waitForURL("**/parts/menu?to=2")
      },
      "popover 칸 — 역할 없는 바깥 칸에 이름 없음(이름은 안의 대화상자) · 모달 · 비모달":
        async (t) => {
          await t.open({ theme: "web" })
          for (const [id, card] of [
            ["popover", POP],
            ["dev-light", '[data-testid="card-light"]'],
          ]) {
            await hydrated(t, `[data-testid="${id}"]`)
            await t.$(`@${id}`).click()
            await t.page.locator(card).waitFor()
            const got = await t.page
              .locator('[data-slot="popover-panel"]')
              .evaluate((p) => [
                p.getAttribute("role"),
                p.getAttribute("aria-labelledby"),
                p.querySelector('[role="dialog"]') !== null,
              ])
            t.eq(got, [null, null, true], `${id} 칸 역할 · 이름 · 안 대화상자`)
            const n = await named(t, card)
            t.eq(n.role, "dialog", `${id} 대화상자`)
            t.ok(n.name.length > 0, `${id} 대화상자 이름`)
            await t.page.keyboard.press("Escape")
            await t.page
              .locator('[data-slot="popover-panel"]')
              .waitFor({ state: "detached" })
          }
        },
      "popover 몸통 — 칸 높이를 넘으면 몸통만 스크롤 · 제목은 칸 안 · 넘칠 때만 Tab이 서고 키로 스크롤 · 짧은 패널은 Tab 없음":
        async (t) => {
          await t.open({ theme: "web" })
          await t.page.setViewportSize({ width: 1280, height: 500 })
          for (const [id, over] of [
            ["tall-popover", true],
            ["popover", false],
          ]) {
            await hydrated(t, `[data-testid="${id}"]`)
            await t.$(`@${id}`).click()
            await t.page.locator(POP).waitFor()
            await settle(t)
            const g = await t.page
              .locator('[data-slot="popover-panel"]')
              .evaluate((p) => {
                const R = (e) => e.getBoundingClientRect()
                const b = p.querySelector('[data-slot="popover-body"]')
                return {
                  panel: [R(p).top, R(p).bottom],
                  dialog: R(p.querySelector(".kui-popover-dialog")).bottom,
                  title: R(p.querySelector(".kui-popover-title")).top,
                  over: b.scrollHeight > b.clientHeight + 1,
                  oy: getComputedStyle(b).overflowY,
                  tab: b.getAttribute("tabindex"),
                }
              })
            t.eq(g.over, over, `${id} 몸통 넘침`)
            t.ok(
              g.dialog <= g.panel[1] + 0.5,
              `${id} 내용이 칸 밖으로 넘치지 않음`
            )
            t.ok(g.title >= g.panel[0], `${id} 제목 칸 안`)
            t.eq(g.oy, "auto", `${id} 몸통 스크롤 칸`)
            t.eq(g.tab, over ? "0" : null, `${id} 넘칠 때만 Tab`)
            if (over) {
              // 대화상자(첫 포커스) → Tab → 몸통 · 키로 스크롤
              await t.page.keyboard.press("Tab")
              await t.page.waitForFunction(
                () =>
                  document.activeElement?.getAttribute("data-slot") ===
                  "popover-body"
              )
              await t.page.keyboard.press("PageDown")
              await t.page.waitForFunction(
                () =>
                  document.querySelector('[data-slot="popover-body"]')
                    .scrollTop > 0
              )
            }
            await t.page.keyboard.press("Escape")
            await t.page.locator(POP).waitFor({ state: "detached" })
          }
        },
      "popover 패널 — role=dialog · 이름 = 제목 · 바깥 · Esc로 닫히고 트리거로(UC-62-02)":
        async (t) => {
          await t.open({ theme: "web" })
          await hydrated(t, '[data-testid="popover"]')
          for (const [k, go] of [
            ["Esc", () => t.page.keyboard.press("Escape")],
            ["바깥", () => t.page.mouse.click(1200, 880)],
          ]) {
            await t.$("@popover").click()
            await t.page.locator(POP).waitFor()
            const n = await named(t, POP)
            t.eq([n.role, n.name], ["dialog", "배송비"], "이름")
            t.eq(
              await t.css(`${POP} .kui-popover-title`, "font-size"),
              "16px",
              "제목 --s"
            )
            t.eq(
              await t.css(`${POP} .kui-popover-body`, "font-size"),
              "12px",
              "본문 --x"
            )
            t.eq(
              await t.css(".kui-popover", "background-color"),
              await t.token(".kui-popover", "overlay"),
              "바탕"
            )
            t.ok(
              (await t.css(".kui-popover", "box-shadow")) !== "none",
              "그림자 하나"
            )
            await go()
            await t.page.locator(POP).waitFor({ state: "detached" })
            await focusIs(t, "popover", k)
          }
          await t.$("@untitled").click()
          await t.page.locator(POP).waitFor()
          t.eq((await named(t, POP)).name, "설명", "제목 없는 패널")
        },
      "조절된 패널 — 안의 버튼으로 닫고 알림": async (t) => {
        await t.open()
        await hydrated(t, '[data-testid="controlled"]')
        await t.$("@controlled").click()
        await t.page.locator(POP).waitFor()
        await t.$("@inside").click()
        await t.page.locator(POP).waitFor({ state: "detached" })
        t.eq(await num(t, "changes"), "1", "열림 알림")
      },
      "비모달 제어 카드(isNonModal) — 배경 가림 없음 · 다른 기기 한 번에 옮김 · 안 누름은 열린 채 · 바깥 빈 곳 닫힘 · Esc는 연 기기로 포커스 · 연 버튼 다시 누름은 닫힘":
        async (t) => {
          await t.open()
          await hydrated(t, '[data-testid="dev-light"]')
          const card = (id) => t.$(`@card-${id}`)
          await t.$("@dev-light").click()
          await card("light").waitFor()
          t.eq(await num(t, "open-dev"), "light", "조명 열림")
          t.eq(
            await t
              .$("@dev-air")
              .evaluate((e) => !!e.closest('[aria-hidden="true"], [inert]')),
            false,
            "배경 가림 없음(aria-hidden · inert)"
          )
          t.eq(
            await card("light").getAttribute("role"),
            "dialog",
            "카드는 다이얼로그"
          )
          // 한 번 누름으로 옮김 — 모달이면 첫 누름은 덮개가 먹어 닫기만 한다
          await t.$("@dev-air").click()
          await card("air").waitFor()
          await card("light").waitFor({ state: "detached" })
          t.eq(await num(t, "open-dev"), "air", "냉난방으로 옮김")
          // 카드 안 버튼은 닫지 않는다
          await t.$("@toggle-air").click()
          await t.page.waitForFunction(() =>
            document
              .querySelector('[data-testid="dev-log"]')
              ?.textContent?.includes("바꿈 air")
          )
          t.eq(await card("air").count(), 1, "안 누름은 열린 채")
          // Esc — 닫고 연 기기로
          await card("air").focus()
          await t.page.keyboard.press("Escape")
          await card("air").waitFor({ state: "detached" })
          await focusIs(t, "dev-air", "Esc 뒤 연 기기")
          t.eq(await num(t, "open-dev"), "", "Esc 닫힘")
          // 바깥 빈 곳 · 포커스를 옮기지 않는 누름(Safari가 버튼 아닌 곳을 누를 때 — pointerdown만) — 닫힘. 포커스 이동(blur)에 기대지 않는다
          await t.$("@dev-door").click()
          await card("door").waitFor()
          await t.$("@blank").evaluate((e) =>
            e.dispatchEvent(
              new PointerEvent("pointerdown", {
                bubbles: true,
                composed: true,
              })
            )
          )
          await card("door").waitFor({ state: "detached" })
          t.eq(await num(t, "open-dev"), "", "포커스 안 옮기는 누름 닫힘")
          // 바깥 빈 곳 — 닫힘
          await t.$("@dev-door").click()
          await card("door").waitFor()
          await t.$("@blank").click()
          await card("door").waitFor({ state: "detached" })
          t.eq(await num(t, "open-dev"), "", "빈 곳 닫힘")
          // 연 버튼을 다시 누름 — 닫힘(바깥 누름으로 닫고 다시 여는 일 없음)
          await t.$("@dev-light").click()
          await card("light").waitFor()
          await t.$("@dev-light").click()
          await card("light").waitFor({ state: "detached" })
          t.eq(await num(t, "open-dev"), "", "다시 누름 닫힘")
          t.eq(
            await t.page.locator('[data-slot="popover"]').count(),
            0,
            "열린 카드 0"
          )
        },
      "비모달 카드 바깥 누름 — 맨 위 층(알림 · 앱 층) 안 · 가운데 · 오른쪽 누름은 바깥이 아님 · 안 목록을 연 채 바깥을 누르면 목록만 닫힘(React Aria useInteractOutside · 겹침 스택)":
        async (t) => {
          await t.open()
          await hydrated(t, '[data-testid="ctl"]')
          const card = t.$("@card-ctl")
          const state = () => num(t, "ctl-open")
          // 연 버튼을 화면 가운데쯤에 — 카드 안 요소를 누를 때 Playwright가 창을 굴리지 않게(창 스크롤은 비모달 카드를 닫는다)
          const top = await t
            .$("@ctl")
            .evaluate((e) => e.getBoundingClientRect().top + scrollY)
          await t.scrolledTo(Math.round(top - 500))
          await t.$("@ctl").click()
          await card.waitFor()
          // 들어오는 모션이 끝난 뒤 — 움직이는 카드 안을 누르면 Playwright가 「화면에 들이기」로 창을 굴려 비모달 카드가 닫힌다
          await settle(t)
          await t.still(card)
          t.eq(await state(), "열림", "열림")
          // 알림 — React Aria 맨 위 층(ToastRegion data-react-aria-top-layer) 안 누름
          await t.$("@ctl-toast").click()
          const toast = t.page.locator('[data-slot="toast"]').first()
          await toast.waitFor()
          t.ok(
            await toast.evaluate(
              (e) => !!e.closest("[data-react-aria-top-layer]")
            ),
            "알림은 맨 위 층 안"
          )
          await t.still(toast)
          await toast.locator(".kui-toast-title").click()
          await t.frames()
          t.eq(await state(), "열림", "알림 안 누름 — 열린 채")
          // 알림 닫기 버튼(맨 위 층 안 — 포커스가 가도 React Aria는 닫지 않음 · FocusScope isElementInChildScope)
          await toast.locator(".kui-toast-close").click()
          await toast.waitFor({ state: "detached" })
          t.eq(await state(), "열림", "알림 닫기 — 열린 채")
          // 앱이 띄운 층(맨 위 층 표지) 안 누름 · 그 안 버튼
          await t.$("@ctl-layer").click()
          await t.$("@app-layer").waitFor()
          await t.$("@app-layer").click({ position: { x: 4, y: 4 } })
          await t.frames()
          t.eq(await state(), "열림", "앱 층 안 누름 — 열린 채")
          await t.$("@app-layer-close").click()
          await t.$("@app-layer").waitFor({ state: "detached" })
          t.eq(await state(), "열림", "앱 층 안 버튼 — 열린 채")
          // 가운데 · 오른쪽 버튼 누름은 바깥 누름이 아님(React Aria isValidEvent — button > 0)
          // (포커스를 받지 않는 곳 — 문서 안 포커스 가능한 칸을 누르면 포커스가 카드 밖으로 나가 React Aria가 닫는다(useOverlay shouldCloseOnBlur))
          await t.page.mouse.click(4, 4, { button: "middle" })
          await t.page.mouse.click(4, 4, { button: "right" })
          await t.frames()
          t.eq(await state(), "열림", "가운데 · 오른쪽 누름 — 열린 채")
          // 안 목록(Select)을 연 채 바깥 — 맨 위 겹침(목록)만 닫힘. 목록이 열린 동안 바깥은 inert라 좌표(목록 · 카드와 먼 왼쪽 위 radius)로 누른다
          await t.$('[data-testid="ctl-mode"] button').click()
          const list = t.page.locator('[role="listbox"]')
          await list.waitFor()
          await t.page.mouse.click(4, 4)
          await list.waitFor({ state: "detached" })
          await t.frames()
          t.eq(await state(), "열림", "목록 연 채 바깥 — 목록만 닫힘")
          t.eq(await card.count(), 1, "카드 남음")
          // 이제 카드가 맨 위 — 바깥 누름으로 닫힘
          await t.page.mouse.click(4, 4)
          await card.waitFor({ state: "detached" })
          t.eq(await state(), "닫힘", "그다음 바깥 누름 — 닫힘")
        },
      "비모달 카드 자리 — 머리줄 아래(문서 scroll-padding 안쪽) · 안 스위치를 눌러도 창이 굴러가지 않고 열린 채(좁은 390 · 창을 내린 채) · 머리줄 높이를 따름":
        async (t) => {
          await t.page.setViewportSize({ width: 390, height: 700 })
          await t.open()
          await hydrated(t, '[data-testid="ctl"]')
          const card = t.$("@card-ctl")
          const band = () =>
            t.page.evaluate(() =>
              parseFloat(
                getComputedStyle(document.documentElement).scrollPaddingTop
              )
            )
          const openCard = async () => {
            await t.$("@ctl").click()
            await card.waitFor()
            await t.still(card)
            return t.rect("@card-ctl")
          }
          // 카드 높이를 재고 — 연 버튼을 카드 높이 + 22에 두면 위(placement top)로 연 카드 윗변이 화면 위 14쯤(머리줄 밴드 안)이다
          await t.scrolledTo(400)
          const h = (await openCard()).h
          await t.page.keyboard.press("Escape")
          await card.waitFor({ state: "detached" })
          const top = await t
            .$("@ctl")
            .evaluate((e) => e.getBoundingClientRect().top + scrollY)
          await t.scrolledTo(Math.round(top - h - 22))
          const y0 = await t.page.evaluate(() => scrollY)
          t.ok(y0 > 0, "창을 내린 채")
          const r = await openCard()
          const pad = await band()
          t.ok(r.y >= pad - 0.5, `카드 윗변 ${r.y} ≥ 머리줄 밴드 ${pad}`)
          // 연 버튼과의 사이는 그대로 8(React Aria offset 기본) — 위든 아래든
          const b = await t.rect("@ctl")
          t.near(
            Math.min(Math.abs(b.y - r.bottom), Math.abs(r.y - b.bottom)),
            8,
            1,
            "연 버튼과의 사이"
          )
          // 스위치 — 누르면 React Aria가 숨은 input에 포커스를 준다(preventScroll 없음)
          await t.$("@ctl-light").click()
          await t.settledScroll()
          t.eq(await t.page.evaluate(() => scrollY), y0, "창 스크롤 그대로")
          t.eq(await num(t, "ctl-open"), "열림", "카드 열린 채")
          t.eq(
            await t.$("@ctl-light").locator("input").isChecked(),
            false,
            "스위치 바뀜"
          )
          // 머리줄이 높아지면(헤더가 잰 --kui-header-h) 카드도 그 아래
          await t.page.keyboard.press("Escape")
          await card.waitFor({ state: "detached" })
          await t.page.evaluate(() =>
            document.documentElement.style.setProperty(
              "--kui-header-h",
              "120px"
            )
          )
          const r2 = await openCard()
          const pad2 = await band()
          t.eq(pad2, 132, "밴드 120 + 12")
          t.ok(r2.y >= pad2 - 0.5, `카드 윗변 ${r2.y} ≥ ${pad2}`)
        },
      "키 — ↑ ↓ Home End · 첫 글자 · Enter · Esc · Tab · 상자 테두리 없음(UC-62-03)":
        async (t) => {
          await t.open()
          await openMenu(t, "row")
          t.eq(await current(t), "수정", "처음 항목")
          t.eq(await t.css(MENU, "outline-style"), "none", "상자 테두리")
          await t.page.keyboard.press("ArrowDown")
          t.eq(await current(t), "복제", "↓")
          t.eq(
            await t.css(
              '[role="menuitem"][data-focused="true"]',
              "background-color"
            ),
            await t.token(MENU, "hover"),
            "올림 색"
          )
          await t.page.keyboard.press("End")
          t.eq(await current(t), "삭제", "End")
          await t.page.keyboard.press("Home")
          t.eq(await current(t), "수정", "Home")
          await t.page.keyboard.press("ArrowUp")
          t.eq(await current(t), "삭제", "↑ 돌아감")
          await t.page.keyboard.press("o")
          t.eq(await current(t), "Open in admin", "첫 글자")
          await t.page.keyboard.press("Escape")
          await closed(t)
          await focusIs(t, "row", "Esc 트리거")
          await openMenu(t, "row")
          await t.page.keyboard.press("Tab")
          await closed(t)
          t.ok((await focus(t)) !== "row", "Tab은 연 버튼 다음으로")
          await openMenu(t, "row")
          await t.page.keyboard.press("ArrowDown")
          await t.page.keyboard.press("Enter")
          await closed(t)
          await t.page.waitForFunction(
            () =>
              document.querySelector('[data-testid="done"]').textContent ===
              "copy"
          )
          t.eq(await num(t, "opener"), "row", "opener")
          await openMenu(t, "row")
          await t.page.keyboard.press("Space")
          await closed(t)
        },
      "비활성 · 이름 줄 — 방향키가 건너뜀 · 이름 줄은 흐리지 않음 · 비활성 0.5(UC-62-04)":
        async (t) => {
          await t.open()
          await openMenu(t, "row")
          await t.page.keyboard.press("ArrowDown")
          await t.page.keyboard.press("ArrowDown")
          t.eq(await current(t), "Open in admin", "판매 중지를 건너뜀")
          t.eq(
            await t.css('[role="menuitem"][data-disabled="true"]', "opacity"),
            "0.5",
            "0.5"
          )
          await t.page.keyboard.press("Escape")
          await closed(t)
          await openMenu(t, "account-wait")
          t.eq(await current(t), "마이페이지", "이름 줄은 포커스가 안 감")
          t.eq(await t.css(".kui-menu-header", "opacity"), "1", "흐리지 않음")
          t.eq(
            await t.css(".kui-menu-header", "font-weight"),
            "600",
            "굵게(데모)"
          )
          t.eq(
            (await named(t, MENU)).name,
            "계정 메뉴 나란상사 김민지 님 ! 승인 대기".replace(" ! ", " "),
            "배지까지 이름에"
          )
        },
      "행 메뉴 — 이름 「『이름』 행 메뉴」 · 그룹 이름(UC-62-05)": async (
        t
      ) => {
        await t.open()
        t.ok(
          /button "『택배박스』 행 메뉴"/.test(await t.aria("@row")),
          "트리거"
        )
        await openMenu(t, "account-in")
        t.eq(
          await t.page
            .locator(`${MENU} [role="group"]`)
            .evaluateAll((g) => g.map((x) => x.getAttribute("aria-label"))),
          ["계정", "고객센터", "로그아웃"],
          "그룹 이름"
        )
      },
      "위험 항목 → 확인 다이얼로그 — 색 danger · 메뉴가 닫힌 뒤 열림 · 닫으면 메뉴 트리거(UC-62-06)":
        async (t) => {
          await t.open({ theme: "web" })
          await openMenu(t, "row")
          const del = '[role="menuitem"][data-tone="danger"]'
          t.eq(
            await t.css(del, "color"),
            await t.token(MENU, "danger"),
            "danger"
          )
          await t.page.keyboard.press("End")
          await t.page.keyboard.press("Enter")
          await t.page.locator('[data-slot="confirm-dialog"]').waitFor()
          t.eq(await t.page.locator(MENU).count(), 0, "메뉴 닫힘")
          await t.wait(300)
          t.eq(await focus(t), "confirm-dialog", "다이얼로그에 포커스")
          await t.page.keyboard.press("Tab")
          await t.page.keyboard.press("Enter")
          await gone(t, "confirm-dialog")
          await focusIs(t, "row")
        },
      "그룹 선 — 그룹 사이에만 1px · 위아래 4 · 빈 그룹은 선 없음 · 손님(UC-62-07)":
        async (t) => {
          await t.open({ theme: "web" })
          for (const [id, n] of [
            ["account-in", 3],
            ["account-wait", 3],
            ["account-guest", 2],
          ]) {
            await openMenu(t, id)
            const g = t.page.locator(`${MENU} [role="group"]`)
            t.eq(await g.count(), n, `${id} 그룹 수`)
            const lines = await g.evaluateAll((a) =>
              a.map((x) => getComputedStyle(x).borderTopWidth)
            )
            t.eq(lines, ["0px", ...Array(n - 1).fill("1px")], `${id} 선`)
            t.eq(
              await g
                .nth(1)
                .evaluate((x) => [
                  getComputedStyle(x).paddingTop,
                  getComputedStyle(x).marginTop,
                  getComputedStyle(x).borderTopColor,
                ]),
              ["4px", "4px", await t.token(MENU, "separator")],
              `${id} 위아래 4`
            )
            await t.page.keyboard.press("Escape")
            await closed(t)
          }
          await openMenu(t, "row")
          t.eq(
            await t.page.locator(`${MENU} [role="group"]`).count(),
            0,
            "그룹 하나면 선 없음"
          )
        },
      "크기 — 항목 --c-h · 글 · radius · 아이콘 16 · 패널 208-320 · 카드 radius":
        async (t) => {
          for (const [d, h, fs] of [
            ["compact", 32, "14px"],
            ["regular", 40, "16px"],
            ["roomy", 48, "16px"],
          ]) {
            await t.open({ density: d, radius: "base" })
            await openMenu(t, "row")
            const it = await t.page
              .locator('[role="menuitem"]')
              .first()
              .boundingBox()
            t.eq(it.height, h, `${d} 높이`)
            t.eq(await t.css('[role="menuitem"]', "font-size"), fs, `${d} 글`)
            const icon = await t.rect('[role="menuitem"] .kui-menu-icon svg')
            t.eq([icon.w, icon.h], [16, 16], "아이콘")
            const p = await t.rect(PANEL)
            t.ok(p.w >= 208 && p.w <= 320, `${d} 패널 ${p.w}`)
            t.eq(
              await t.css(PANEL, "border-top-left-radius"),
              await t.css(PANEL, "--kui-card-r").then((v) => v.trim()),
              "카드 radius"
            )
          }
        },
      "항목 0 · 1 · 99 · 100 · 긴 글 — 360 · 320에서 줄바꿈 · 넘침 0 · 안에서 스크롤(UC-62-08)":
        async (t) => {
          await quietResize(t)
          for (const w of [360, 320]) {
            await t.page.setViewportSize({ width: w, height: 700 })
            await t.open()
            for (const n of [0, 1, 99, 100]) {
              await openMenu(t, `many-${n}`)
              const p = await t.rect(PANEL)
              t.ok(p.w <= Math.min(320, w * 0.9) + 0.5, `${w} ${n} 너비 ${p.w}`)
              t.ok(p.x >= 0 && p.right <= w, `${w} ${n} 화면 안`)
              t.eq(await t.overflow(), 0, `${w} ${n} 넘침`)
              if (n === 0)
                t.eq(
                  await t.page.locator(`${PANEL} .kui-menu-empty`).innerText(),
                  "항목이 없습니다",
                  "빈 메뉴"
                )
              if (n >= 2) {
                const first = await t.page
                  .locator('[role="menuitem"]')
                  .first()
                  .boundingBox()
                t.ok(first.height > 40, `${w} 긴 글 줄바꿈`)
                t.ok(
                  await t
                    .$(PANEL)
                    .evaluate((e) => e.scrollHeight > e.clientHeight),
                  `${w} ${n} 안에서 스크롤`
                )
                t.ok(p.bottom <= 700.5, "화면 안")
              }
              await t.page.keyboard.press("Escape")
              await closed(t)
            }
          }
        },
      "화면 끝 — 패널이 화면 안으로(UC-62-09)": async (t) => {
        await quietResize(t)
        await t.page.setViewportSize({ width: 600, height: 500 })
        await t.open()
        await t.$("@edge").scrollIntoViewIfNeeded()
        await t.page.evaluate(() =>
          window.scrollTo(0, document.documentElement.scrollHeight)
        )
        await openMenu(t, "edge")
        const p = await t.rect(PANEL)
        t.ok(p.right <= 600 && p.x >= 0 && p.bottom <= 500 && p.y >= 0, "안")
      },
      "선택이 있는 메뉴 — menuitemradio · 체크 · 굵은 글 · 다시 열면 옮김(UC-62-10 · 05 50-10)":
        async (t) => {
          await t.open()
          await openMenu(t, "mode")
          const r = t.page.locator('[role="menuitemradio"]')
          t.eq(await r.count(), 3, "역할")
          t.eq(
            await r.evaluateAll((a) =>
              a.map((x) => x.getAttribute("aria-checked"))
            ),
            ["false", "true", "false"],
            "지금 것"
          )
          t.eq(await r.nth(1).locator(".kui-menu-check").count(), 1, "체크")
          t.eq(
            await r
              .nth(1)
              .locator(".kui-menu-label")
              .evaluate((e) => getComputedStyle(e).fontWeight),
            "600",
            "굵게"
          )
          const c = await r.nth(1).locator(".kui-menu-check").boundingBox()
          const l = await r.nth(1).boundingBox()
          t.ok(c.x + c.width > l.x + l.width - 24, "오른쪽 체크")
          await r.nth(2).click()
          await closed(t)
          await openMenu(t, "mode")
          t.eq(
            await r.evaluateAll((a) =>
              a.map((x) => x.getAttribute("aria-checked"))
            ),
            ["false", "false", "true"],
            "옮김"
          )
        },
      "트리거 두 번 · 다른 트리거 — 겹치지 않음(UC-62-11)": async (t) => {
        await t.open()
        await hydrated(t, '[data-testid="row"]')
        await t.$("@row").click()
        await t.page.locator(MENU).waitFor()
        await t.$("@row").click({ force: true })
        await closed(t)
        await t.$("@row").click()
        await t.page.locator(MENU).waitFor()
        await t.$("@mode").click({ force: true })
        await t.wait(400)
        t.ok((await t.page.locator(MENU).count()) <= 1, "패널 하나 이하")
      },
      "트리거 더블클릭 — 패널은 열린 채 하나(UC-62-11 · 결정 188)": async (
        t
      ) => {
        // 쥔 시계 — 두 클릭 사이 performance.now가 0이라 부하에서도 같은 더블클릭. 두 번째 클릭은 패널 바깥 막에 떨어져 삼켜진다
        await t.openHeld()
        await hydrated(t, '[data-testid="row"]')
        await t.dbl(t.$("@row"))
        await t.page.locator(MENU).waitFor()
        // 닫히는 패널도 모션이 끝날 때까지 문서에 있다 — 들고 나는 모션이 다 끝난 뒤 센다
        await settle(t)
        t.eq(await t.page.locator(MENU).count(), 1, "열린 채 하나")
      },
      "로그아웃 실패 — 메뉴는 닫히고 앱이 토스트로(UC-62-12)": async (t) => {
        await t.open()
        await openMenu(t, "account-in")
        await t.page.getByRole("menuitem", { name: "로그아웃" }).click()
        await closed(t)
        await t.page.locator('[data-slot="toast"]').waitFor()
      },
      "스코프의 밀도 · radius · 모드 · 동작 줄이기 · 강제 색상(UC-62-13)":
        async (t) => {
          await t.page.emulateMedia({ reducedMotion: "reduce" })
          await t.open({ density: "compact" })
          await openMenu(t, "scoped")
          t.eq(await t.$(PANEL).getAttribute("data-density"), "roomy", "루트")
          t.eq(await t.$(PANEL).getAttribute("data-theme"), "dark", "모드")
          t.eq(
            (await t.page.locator('[role="menuitem"]').nth(2).boundingBox())
              .height,
            48,
            "48"
          )
          t.eq(
            await t.page.evaluate(
              (s) => document.querySelector(s).getAnimations().length,
              PANEL
            ),
            0,
            "모션 없음"
          )
          await t.page.keyboard.press("Escape")
          if (t.engine !== "chromium") return
          await t.page.emulateMedia({ forcedColors: "active" })
          await openMenu(t, "row")
          t.eq(
            await t.css(PANEL, "border-top-style"),
            "solid",
            "패널 에러 바운더리"
          )
          t.eq(
            await t.css(
              '[role="menuitem"][data-focused="true"]',
              "outline-style"
            ),
            "solid",
            "포커스 항목"
          )
        },
      "열린 채 axe — 행 메뉴": openAxe((t) => openMenu(t, "row")),
      "열린 채 axe — 계정 메뉴": openAxe((t) => openMenu(t, "account-wait")),
      "열린 채 axe — 선택 메뉴": openAxe((t) => openMenu(t, "mode")),
      "열린 채 axe — popover 패널": openAxe(async (t) => {
        await hydrated(t, '[data-testid="popover"]')
        await t.$("@popover").click()
        await t.page.locator(POP).waitFor()
      }),
      "열린 채 axe — 비모달 popover 카드(isNonModal)": openAxe(async (t) => {
        await hydrated(t, '[data-testid="dev-light"]')
        await t.$("@dev-light").click()
        await t.$("@card-light").waitFor()
      }),
      "열린 채 axe — 몸통이 넘치는 popover 패널": openAxe(async (t) => {
        await t.page.setViewportSize({ width: 1280, height: 500 })
        await hydrated(t, '[data-testid="tall-popover"]')
        await t.$("@tall-popover").click()
        await t.page.locator(POP).waitFor()
      }),
    },
  },
]
