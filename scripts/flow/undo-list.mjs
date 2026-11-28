// 동작 시험 — 지우기 + 실행 취소 (backlog 24 · B11). check:flow가 scripts/flow/*.mjs를 모두 읽어 돌린다
// 이 레포의 43 UndoList는 지운 줄 그 자리에 「삭제했습니다 · 실행 취소」가 남는다(줄마다 따로 — 05 30-3 · 30-15 · 30-19 · 30-20).
// 부품 목차의 견본 쪽 /parts/undo-list 첫 목록에서:
// 1. 둘째 줄을 지우면 남은 「삭제」가 하나 줄고, 알림 줄(role=status)에 그 이름이 보이고, 그 자리에 실행 취소가 남고 포커스는 그 실행 취소로
// 2. 실행 취소하면 「삭제」 수 · 순서가 처음과 같고, 포커스는 살린 줄의 삭제 단추로
// 3. 다 지우면 줄마다 실행 취소가 남고(다음 삭제가 앞 것을 지우지 않음) → 하나를 실행 취소하면 그 줄만 돌아온다
const PATH = "/parts/undo-list" // 43 UndoList 견본 쪽(부품 목차)

export const name = "삭제 + 실행 취소"

export async function run({ browser, base }) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } })
  try {
    const res = await page.goto(base + PATH, { waitUntil: "load" })
    if (!res || res.status() >= 400)
      throw new Error(
        `${PATH} 응답 ${res?.status()} — 부품 목차의 견본 쪽이 있는가`
      )
    const root = page.locator("[data-slot=undo-list]").first()
    const removes = root.locator("[data-undo-remove]")
    const undos = root.locator("[data-undo-undo]")
    const ids = (loc, attr) =>
      loc.evaluateAll((bs, a) => bs.map((b) => b.getAttribute(a)), attr)
    const focused = () =>
      page.evaluate(() => {
        const el = document.activeElement
        if (!el || el === document.body) return "(포커스 잃음)"
        return el.getAttribute("data-undo-undo")
          ? `undo:${el.getAttribute("data-undo-undo")}`
          : el.getAttribute("data-undo-remove")
            ? `remove:${el.getAttribute("data-undo-remove")}`
            : el.tagName
      })
    const status = root.locator("[role=status]")
    // 지우기 단추는 준비된 뒤 켜진다(isDisabled={!ready})
    await page.waitForFunction(
      () =>
        document.querySelector("[data-slot=undo-list] [data-undo-remove]") &&
        !document
          .querySelector("[data-slot=undo-list] [data-undo-remove]")
          .hasAttribute("disabled") &&
        document
          .querySelector("[data-slot=undo-list] [data-undo-remove]")
          .getAttribute("aria-disabled") !== "true",
      null,
      { timeout: 5000 }
    )
    const start = await ids(removes, "data-undo-remove")
    if (start.length < 3)
      throw new Error(`줄이 ${start.length}개 — 셋 이상이어야 잴 수 있다`)
    const label = await removes.nth(1).getAttribute("aria-label")
    const name = label.replace(/^『|』 삭제$/g, "")

    // 1. 둘째 줄 지우기
    await removes.nth(1).click()
    await page.waitForTimeout(150)
    const after = await ids(removes, "data-undo-remove")
    if (after.length !== start.length - 1)
      throw new Error(
        `지웠는데 삭제 단추가 ${start.length} → ${after.length}개 — 하나 줄어야`
      )
    if (!(await status.innerText()).includes(name))
      throw new Error(`알림 줄에 지운 줄 이름(${name})이 없다`)
    if (!(await ids(undos, "data-undo-undo")).includes(start[1]))
      throw new Error(`지운 줄(${start[1]}) 자리에 실행 취소가 없다`)
    if ((await focused()) !== `undo:${start[1]}`)
      throw new Error(
        `지운 뒤 포커스가 그 줄의 실행 취소가 아니다 — ${await focused()}`
      )

    // 2. 실행 취소 — 지운 뒤 0.5초 안의 누름은 삭제의 두 번째 누름으로 버린다(05 30-15 · 부품 시험 UC-43-02)
    await page.waitForTimeout(600)
    await undos.first().click()
    // 살린 줄의 삭제 단추가 다시 그려질 때까지
    await page
      .waitForFunction(
        (n) =>
          document
            .querySelectorAll("[data-slot=undo-list]")[0]
            ?.querySelectorAll("[data-undo-remove]").length === n,
        start.length,
        { timeout: 3000 }
      )
      .catch(() => {})
    const back = await ids(removes, "data-undo-remove")
    if (JSON.stringify(back) !== JSON.stringify(start))
      throw new Error(
        `실행 취소 뒤 줄이 처음과 다르다 — ${back.join(",")} ≠ ${start.join(",")}`
      )
    if ((await focused()) !== `remove:${start[1]}`)
      throw new Error(
        `실행 취소 뒤 포커스가 살린 줄의 삭제 단추가 아니다 — ${await focused()}`
      )

    // 3. 다 지우기 → 줄마다 실행 취소 → 하나만 되돌림
    for (let i = 0; i < start.length; i++) {
      await removes.first().click()
      await page.waitForTimeout(600)
    }
    const allUndo = await ids(undos, "data-undo-undo")
    if (allUndo.length !== start.length)
      throw new Error(
        `다 지웠는데 실행 취소가 ${allUndo.length}개 — 줄마다(${start.length}) 남아야`
      )
    await undos.first().click()
    await page.waitForTimeout(400)
    if ((await ids(removes, "data-undo-remove")).length !== 1)
      throw new Error("하나를 실행 취소했는데 돌아온 줄이 하나가 아니다")
  } finally {
    await page.close()
  }
}
