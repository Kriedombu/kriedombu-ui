// 53 EditableSection · EditableSections — 명세 40의 테스트 케이스와 유즈케이스
const DENS = [
  ["compact", 0],
  ["regular", 1],
  ["roomy", 2],
]
const tab = (t, shift = "") =>
  t.page.keyboard.press(`${shift}${t.engine === "webkit" ? "Alt+Tab" : "Tab"}`)
const sec = (t, id) => t.page.locator(`[data-testid="${id}"]`)
const btn = (t, id, name) =>
  sec(t, id).getByRole("button", { name, exact: true })
const edit = (t, id, title) => btn(t, id, `${title} 수정`)
const kind = (t, k) => t.$(`@kind-${k}`).click()
const editing = (t, id) =>
  t.page.waitForFunction(
    (x) =>
      document
        .querySelector(`[data-testid="${x}"]`)
        .hasAttribute("data-editing"),
    id
  )
const viewing = (t, id) =>
  t.page.waitForFunction(
    (x) =>
      !document
        .querySelector(`[data-testid="${x}"]`)
        .hasAttribute("data-editing"),
    id
  )
/** 섹션 안에서의 위치 — 문서가 스크롤돼도 같은 값 */
const at = (t, sel) =>
  t.page.locator(`[data-testid="ship"] ${sel}`).evaluate((e) => {
    const r = e.getBoundingClientRect()
    const s = e.closest("[data-testid]").getBoundingClientRect()
    return [r.x - s.x, r.y - s.y, r.width, r.height]
  })
const active = (t) =>
  t.page.evaluate(() => {
    const e = document.activeElement
    return (
      e.closest("[data-testid]")?.getAttribute("data-testid") +
      ":" +
      (e.getAttribute("aria-label") ?? e.textContent?.trim())
    )
  })

export default [
  {
    slug: "editable-section",
    tests: {
      "UC-53-01 「수정」 → [취소 · 저장]이 같은 위치 · 헤더 높이 · 위치 변화 0 · 높이(세 밀도)":
        async (t) => {
          for (const [d, i] of DENS) {
            await t.open({ density: d })
            const head = await at(t, ".kui-edit-head")
            const act = await at(t, ".kui-edit-actions")
            const e = edit(t, "ship", "배송지")
            t.eq((await e.boundingBox()).height, [28, 32, 40][i], `${d} 수정`)
            await e.click()
            await editing(t, "ship")
            t.eq(await at(t, ".kui-edit-head"), head, `${d} 헤더`)
            t.eq(await at(t, ".kui-edit-actions"), act, `${d} 동작 영역`)
            for (const n of ["취소", "저장"])
              t.eq(
                (await btn(t, "ship", n).boundingBox()).height,
                [32, 40, 48][i],
                `${d} ${n}`
              )
          }
        },
      "UC-53-02 「수정」 Enter → 첫 필드(숨은 필드 건너뜀) · 필드에서 Enter로 저장":
        async (t) => {
          await t.open()
          await edit(t, "ship", "배송지").focus()
          await t.page.keyboard.press("Enter")
          await editing(t, "ship")
          await t.page.waitForFunction(
            () => document.activeElement.closest('[data-testid="who"]') !== null
          )
          await t.page.keyboard.press("End")
          await t.type("님")
          await t.page.keyboard.press("Enter")
          await viewing(t, "ship")
          t.eq(await t.$("@sent").textContent(), "1", "저장 한 번")
          t.ok(/김민지님/.test(await sec(t, "ship").innerText()), "새 값")
        },
      "UC-53-03 수정 중 Tab 차례 — 필드 → 취소 → 저장 · 안 보이는 「수정」에 서지 않음 · Esc로 닫지 않음":
        async (t) => {
          await t.open()
          await edit(t, "ship", "배송지").click()
          await editing(t, "ship")
          await t.page.waitForFunction(
            () => document.activeElement.closest('[data-testid="who"]') !== null
          )
          await tab(t)
          t.ok(
            await t.page.evaluate(
              () =>
                document.activeElement.closest('[data-testid="addr"]') !== null
            ),
            "둘째 필드"
          )
          await tab(t)
          t.eq(await active(t), "ship:취소", "취소")
          await tab(t)
          t.eq(await active(t), "ship:저장", "저장")
          t.eq(
            await sec(t, "ship")
              .locator('[data-slot="section-edit"]')
              .evaluate((e) => getComputedStyle(e).visibility),
            "hidden",
            "수정 감춤"
          )
          await t.page.keyboard.press("Escape")
          await t.wait(150)
          t.eq(
            await sec(t, "ship").getAttribute("data-editing"),
            "",
            "Esc로 닫지 않음"
          )
        },
      "UC-53-04 이름 — 「배송지 수정」 버튼 · form 「배송지 수정」 · 영역 「배송지」":
        async (t) => {
          await t.open()
          t.ok(/region "배송지"/.test(await t.aria("@ship")), "영역")
          t.ok(/button "배송지 수정"/.test(await t.aria("@ship")), "버튼")
          await edit(t, "ship", "배송지").click()
          await editing(t, "ship")
          t.ok(/form "배송지 수정"/.test(await t.aria("@ship")), "폼")
        },
      "UC-53-05 · 104 저장 두 번 → 요청 1 · 스피너 + 「저장 중」 · 흐리지 않음 · 너비 0 · 취소 잠김":
        async (t) => {
          // 데모의 저장 흉내 0.6초(setTimeout) — 쥔 시계로. 두 번 클릭 · 읽기가 저장 안에 드는지를 실제 시간에 맡기면 부하에서 저장이 먼저 끝난다
          await t.openHeld()
          await edit(t, "ship", "배송지").click()
          await editing(t, "ship")
          const save = btn(t, "ship", "저장")
          const w = (await save.boundingBox()).width
          await save.click()
          await sec(t, "ship")
            .locator('[data-slot="section-save"]')
            .click({ force: true })
          t.eq(await t.$("@sent").textContent(), "1", "요청 1")
          const s = sec(t, "ship").locator('[data-slot="section-save"]')
          // 「저장 처리 중」 — 「저장 저장 중」이 아님(결정 174 C4)
          t.ok(/저장 처리 중/.test(await s.ariaSnapshot()), "읽는 글")
          t.ok(!/저장 저장/.test(await s.ariaSnapshot()), "같은 말 두 번 아님")
          t.eq(
            await s.evaluate((e) => getComputedStyle(e).opacity),
            "1",
            "흐림"
          )
          t.eq((await s.boundingBox()).width, w, "너비")
          t.eq(await btn(t, "ship", "취소").isDisabled(), true, "취소 잠김")
          await t.tick(600)
          await viewing(t, "ship")
        },
      "UC-53-06 성공 — 보기로 · 토스트(폼을 밀지 않음) · 포커스는 「수정」":
        async (t) => {
          await t.open()
          await edit(t, "ship", "배송지").click()
          await editing(t, "ship")
          await btn(t, "ship", "저장").click()
          await viewing(t, "ship")
          await t.page.getByText("배송지를 저장했습니다").waitFor()
          await t.page.waitForFunction(
            () =>
              document.activeElement.getAttribute("aria-label") ===
              "배송지 수정"
          )
          t.eq(
            await sec(t, "ship")
              .locator('.kui-edit-notice [data-slot="alert"]')
              .count(),
            0,
            "섹션 안 알림 없음"
          )
        },
      "UC-53-07 거절 — 섹션 안 role=alert 한 번 · 입력 그대로 · 저장 글 그대로":
        async (t) => {
          await t.open()
          await kind(t, "거절")
          await edit(t, "ship", "배송지").click()
          await editing(t, "ship")
          await t.page.locator('[data-testid="addr"] input').fill("서울시 중구")
          await btn(t, "ship", "저장").click()
          const a = sec(t, "ship").locator('[role="alert"]')
          await a.waitFor()
          t.eq(await a.count(), 1, "알림 하나")
          t.ok(/다른 사람이 먼저 수정했습니다/.test(await a.innerText()), "글")
          t.eq(
            await t.page.locator('[data-testid="addr"] input').inputValue(),
            "서울시 중구",
            "입력 그대로"
          )
          t.eq(await btn(t, "ship", "저장").count(), 1, "「저장」 그대로")
          t.eq(
            await a.evaluate((e) => e.closest("[aria-live]")),
            null,
            "두 번 읽지 않음(알림 영역 밖)"
          )
        },
      "UC-53-08 필드 오류 — 첫 오류 필드 포커스 · 오류 글이 설명으로": async (
        t
      ) => {
        await t.open()
        await kind(t, "칸 오류")
        await edit(t, "ship", "배송지").click()
        await editing(t, "ship")
        await btn(t, "ship", "저장").click()
        await t.page.waitForFunction(
          () => document.activeElement.closest('[data-testid="who"]') !== null
        )
        t.ok(
          /쓸 수 없는 이름입니다/.test(
            await t.page.locator('[data-testid="who"] input').ariaSnapshot()
          ) ||
            (
              await t.page.locator('[data-testid="who"] input').evaluate((e) =>
                (e.getAttribute("aria-describedby") ?? "")
                  .split(" ")
                  .map((id) => document.getElementById(id)?.textContent ?? "")
                  .join(" ")
              )
            ).includes("쓸 수 없는 이름입니다"),
          "설명으로 이어짐"
        )
      },
      "UC-53-09 · D-12 끊김 — 「저장하지 못했습니다」 + 다시 시도 안내 · 입력 그대로 · 같은 시도는 같은 키":
        async (t) => {
          await t.open()
          await kind(t, "끊김")
          await edit(t, "ship", "배송지").click()
          await editing(t, "ship")
          await btn(t, "ship", "저장").click()
          const a = sec(t, "ship").locator('[role="alert"]')
          await a.waitFor()
          t.ok(
            /저장하지 못했습니다[\s\S]*다시 시도해 주십시오/.test(
              await a.innerText()
            ),
            "글"
          )
          await t.page.waitForFunction(
            () =>
              !document
                .querySelector(
                  '[data-testid="ship"] [data-slot="section-save"]'
                )
                .hasAttribute("data-pending")
          )
          await btn(t, "ship", "저장").click()
          await t.page.waitForFunction(
            () =>
              document.querySelector('[data-testid="sent"]').textContent === "2"
          )
          await t.wait(700)
          const keys = (await t.$("@keys").textContent()).split(",")
          t.eq(keys[0], keys[1], "끊긴 시도를 다시 — 같은 키")
          await t.page.locator('[data-testid="addr"] input').fill("다른 주소")
          await btn(t, "ship", "저장").click()
          await t.page.waitForFunction(
            () =>
              document.querySelector('[data-testid="sent"]').textContent === "3"
          )
          const k3 = (await t.$("@keys").textContent()).split(",")
          t.ok(k3[2] !== k3[1], "내용이 바뀌면 새 키")
        },
      "05 40-12 성공 + 경고 — 보기로 돌아가고 섹션 안 주의 알림": async (t) => {
        await t.open()
        await kind(t, "성공 + 경고")
        await edit(t, "ship", "배송지").click()
        await editing(t, "ship")
        await btn(t, "ship", "저장").click()
        await viewing(t, "ship")
        const n = sec(t, "ship").locator('.kui-edit-notice [data-slot="alert"]')
        await n.waitFor()
        t.eq(await n.getAttribute("data-tone"), "warning", "주의")
        t.ok(/메일은 보내지 못했습니다/.test(await n.innerText()), "글")
        await edit(t, "ship", "배송지").click()
        t.eq(await n.count(), 0, "다시 열면 제거")
      },
      "UC-53-10 한 섹션을 열면 나머지 「수정」 비활성(0.5) · 취소하면 다시":
        async (t) => {
          await t.open()
          await edit(t, "ship", "배송지").click()
          await editing(t, "ship")
          for (const [id, title] of [
            ["contact", "담당자"],
            ["password", "비밀번호"],
          ]) {
            t.eq(await edit(t, id, title).isDisabled(), true, `${id} 잠김`)
            t.eq(
              await edit(t, id, title).evaluate(
                (e) => getComputedStyle(e).opacity
              ),
              "0.5",
              `${id} 0.5`
            )
          }
          await btn(t, "ship", "취소").click()
          await viewing(t, "ship")
          t.eq(
            await edit(t, "contact", "담당자").isDisabled(),
            false,
            "다시 눌림"
          )
          await t.page.waitForFunction(
            () =>
              document.activeElement.getAttribute("aria-label") ===
              "배송지 수정"
          )
        },
      "UC-53-11 · 12 · 05 40-13 바꾼 채 떠나면 안내 · 「취소」는 안내 없이 되돌림 · 안 바꾸면 안내 없음":
        async (t) => {
          await t.open()
          const leave = () =>
            t.page.evaluate(() => {
              const e = new Event("beforeunload", { cancelable: true })
              window.dispatchEvent(e)
              return e.defaultPrevented
            })
          await edit(t, "ship", "배송지").click()
          await editing(t, "ship")
          t.eq(await leave(), false, "안 바꾸면 안내 없음")
          const len = await t.page.evaluate(() => history.length)
          await t.page.locator('[data-testid="addr"] input').fill("바꾼 주소")
          await t.wait(100)
          t.eq(await leave(), true, "바꾸면 이탈 확인")
          t.eq(
            await t.page.evaluate(() => history.length),
            len + 1,
            "뒤로 가기를 막는 기록 한 칸"
          )
          await btn(t, "ship", "취소").click()
          await viewing(t, "ship")
          await t.wait(300)
          t.eq(await leave(), false, "취소하면 안내 없음")
          t.ok(
            /경기도 성남시 분당구/.test(await sec(t, "ship").innerText()),
            "되돌림"
          )
        },
      "UC-53-13 · 05 40-14 비밀번호 — 가린 글 한 줄(muted) · 필드 둘 · 서버 필드 오류면 열린 채 첫 오류 필드 · 다른 섹션 잠김":
        async (t) => {
          await t.open()
          const h = t.$("@hidden-value").locator("span")
          t.eq(await h.innerText(), "보안을 위해 표시하지 않습니다", "글")
          t.eq(
            await h.evaluate((e) => getComputedStyle(e).color),
            await t.token("@hidden-value", "muted"),
            "muted"
          )
          await editing(t, "pw2")
          await t.page.waitForFunction(
            () =>
              document.activeElement.closest('[data-testid="pw2-again"]') !==
              null
          )
          t.ok(
            /두 비밀번호가 다릅니다/.test(await sec(t, "pw2").innerText()),
            "오류 글"
          )
          t.eq(
            await edit(t, "other", "이메일").isDisabled(),
            true,
            "다른 섹션 잠김"
          )
          await edit(t, "password", "비밀번호").click()
          await editing(t, "password")
          t.eq(
            await sec(t, "password").locator('input[type="password"]').count(),
            2,
            "필드 둘"
          )
        },
      "UC-53-14 375 · 1280 × 세 밀도 — 긴 제목 · 긴 값 · 헤더와 버튼이 겹치지 않음 · 넘침 0":
        async (t) => {
          for (const vw of [375, 1280])
            for (const [d] of DENS) {
              await t.page.setViewportSize({ width: vw, height: 900 })
              await t.open({ density: d })
              t.eq(await t.overflow(), 0, `${vw} ${d} 넘침`)
              const title = await t.rect('[data-testid="long"] .kui-edit-head')
              const act = await t.rect('[data-testid="long"] .kui-edit-actions')
              t.ok(title.right <= act.x + 0.5, `${vw} ${d} 겹침 없음`)
              await edit(
                t,
                "long",
                "온누리농산물영농조합법인경기남부지점온라인구매담당자전용이중골택배박스대형묶음상품이름이아주길게이어지는경우를테스트하는글자"
              ).click()
              await editing(t, "long")
              t.eq(await t.overflow(), 0, `${vw} ${d} 수정 중 넘침`)
            }
        },
    },
  },
]
