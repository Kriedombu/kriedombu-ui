// 읽기 전용 이름 검사(결정 184) — NVDA가 말하지 않는 읽기 전용을 찾는다. check:a11y가 페이지마다 호출한다(Chromium만).
// 근거: NVDA 2026.3.2 processAndLabelStates.py 84–85줄 — 편집창 · 체크박스 밖 역할의 READONLY 상태를 버린다(스위치는 체크박스로 읽음).
//   NVDA 2차 기록(.sr-out/nvda-text): 라디오 그룹 「라디오 버튼, 체크함」 · 날짜 · 시각 조각 「값조절기, 오후」 · 콤보 「편집 가능」 —
//   읽기 전용이라는 말이 없다. 고침: 이름에 「읽기 전용」 시각적으로 숨긴 텍스트(SaidLabel · copy select.readOnly — 05 정-18) · 콤보는 글로(결정 182)
// 보는 것: 읽기 전용인 요소(aria-readonly="true" · readonly 입력)마다 Chromium이 스크린 리더에 전달하는 역할 · 이름(CDP 접근성 트리 —
//   트리에는 읽기 전용 속성이 없어 DOM에서 고른다)을 받아, 역할이 편집창 · 체크박스 · 스위치가 아니면 이름에 「읽기 전용」이 있어야 한다.
//   저장 중(data-pending-field — 잠깐 막힌 것 · 상태 글이 따로 알림) · 숨긴 것은 뺀다
// 스크린 리더가 실제로 그렇게 읽는지는 sr:record로 다시 기록해 확인한다 — 이 검사는 다시 생기는 것을 막는 그물이다

/** NVDA가 읽기 전용을 말하는 역할(Chromium 역할 이름) */
const SAID = new Set(["textbox", "searchbox", "checkbox", "switch"])
/** copy select.readOnly(components/copy/ko.ts) */
const WORD = "읽기 전용"
const PICK =
  '[aria-readonly="true"],input[readonly]:not([type="hidden"]),textarea[readonly]'

/** [{ role, name, where }] — 이름에 「읽기 전용」이 없는 읽기 전용 요소 */
export async function srReadOnly(page) {
  const where = await page.$$eval(PICK, (els) =>
    els.map((el, i) => {
      if (
        el.closest('[data-pending-field],[aria-hidden="true"],[hidden],[inert]')
      )
        return null
      el.setAttribute("data-kui-ro", String(i))
      const slot = el.closest("[data-slot]")?.getAttribute("data-slot")
      const tid = el.closest("[data-testid]")?.getAttribute("data-testid")
      return `${el.tagName.toLowerCase()}${slot ? ` [data-slot=${slot}]` : ""}${tid ? ` [data-testid=${tid}]` : ""}`
    })
  )
  if (!where.some(Boolean)) return []
  // 보이는 글의 「읽기 전용」은 세지 않는다 — 데모 라벨이 「읽기 전용」이면 시각적으로 숨긴 텍스트 없이도 통과했다(결정 184 훑기).
  // 검사하는 동안만 시각적으로 숨긴 텍스트(.kui-sr-only) 밖 글 마디의 그 낱말을 가리고 끝에 되돌린다
  await page.evaluate((WORD) => {
    const keep = []
    const walker = document.createTreeWalker(
      document.body,
      NodeFilter.SHOW_TEXT
    )
    for (let t = walker.nextNode(); t; t = walker.nextNode())
      if (t.data.includes(WORD) && !t.parentElement?.closest(".kui-sr-only")) {
        keep.push([t, t.data])
        t.data = t.data.replaceAll(WORD, "＿")
      }
    window.__kuiRoKeep = keep
  }, WORD)
  const cdp = await page.context().newCDPSession(page)
  try {
    const { root } = await cdp.send("DOM.getDocument", { depth: 0 })
    const out = []
    for (const [i, at] of where.entries()) {
      if (!at) continue
      const { nodeId } = await cdp.send("DOM.querySelector", {
        nodeId: root.nodeId,
        selector: `[data-kui-ro="${i}"]`,
      })
      if (!nodeId) continue
      const { nodes } = await cdp.send("Accessibility.getPartialAXTree", {
        nodeId,
        fetchRelatives: false,
      })
      const n = nodes.find((x) => !x.ignored)
      if (!n) continue
      const role = n.role?.value ?? ""
      const name = String(n.name?.value ?? "")
      if (SAID.has(role) || name.includes(WORD)) continue
      out.push({ role, name, where: at })
    }
    return out
  } finally {
    await page
      .evaluate(() => {
        for (const [t, data] of window.__kuiRoKeep ?? []) t.data = data
        delete window.__kuiRoKeep
        for (const el of document.querySelectorAll("[data-kui-ro]"))
          el.removeAttribute("data-kui-ro")
      })
      .catch(() => {})
    await cdp.detach().catch(() => {})
  }
}
