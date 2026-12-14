// 이어 읽힘 검사(결정 194) — 눈에는 떨어져 보이는데 NVDA가 한 줄로 붙여 읽는 이웃 글을 찾는다. check:a11y가 페이지마다 호출한다(Chromium만).
// 근거: Chromium은 flex · grid로 놓인 <p> · <div> · <span>을 접근성 트리에서 뺀다(ignored · uninteresting — 블록 흐름의 <p>는 남는다).
//   NVDA는 트리에 남은 요소의 display로만 줄을 나누므로(nvaccess/nvda gecko_ia2.cpp isBlockElement), 빠진 요소끼리는 줄이 나뉘지 않고
//   사이에 공백 글자도 없으면 앞뒤 글이 붙는다 — price 「품절로그인 뒤…」 · product-card 「재고 있음신상품」 · status-badge 「글자제목」(2026-12-11 리눅스 기계 NVDA)
// 보는 것: 접근성 트리에서 사이에 남은 요소 없이 이웃한 글(StaticText) 둘이 공백 없이 맞닿고, 문서에서는 상자 경계(블록 · flex · grid 항목)을
//   사이에 두며, 그려진 위치도 떨어져 있다(한 줄에서 1px 안으로 붙은 「12」「건」은 눈에도 붙은 글이라 뺀다)
//   이름을 내용에서 만드는 요소(링크 · 버튼 · 제목 …) 안은 tests/sr-gaps.mjs ②가 본다
// 고침: 조각 사이 SrGap(components/core/sr-gap.tsx) · 문단은 트리에 남게(flex <p>에 role="paragraph")
const NAMED = new Set(
  "button link heading tab menuitem menuitemradio menuitemcheckbox option checkbox radio switch treeitem LabelText DisclosureTriangle textbox searchbox combobox spinbutton img image".split(
    " "
  )
)
const SPACE = /^[\s ]|^$/
const SPACE_END = /[\s ]$|^$/

/** 브라우저 안 — a = 앞 글 마디, b = 뒤 글 마디. 상자 경계를 사이에 두고 떨어져 그려졌으면 { where, text } */
function judge(a, b) {
  if (a.nodeType !== 3 || b?.nodeType !== 3) return null
  const range = document.createRange()
  range.setStart(a, 0)
  range.setEnd(b, 0)
  const top = range.commonAncestorContainer
  const boxed = (n) => {
    for (let el = n.parentElement; el && el !== top; el = el.parentElement) {
      const cs = getComputedStyle(el)
      if (cs.display === "contents") continue
      if (!/^inline$/.test(cs.display)) return true
      const p = el.parentElement && getComputedStyle(el.parentElement).display
      if (/flex|grid/.test(p ?? "")) return true
    }
    return false
  }
  if (!boxed(a) && !boxed(b)) return null
  const rects = (n) => {
    const r = document.createRange()
    r.selectNodeContents(n)
    return [...r.getClientRects()].filter((x) => x.width > 0 && x.height > 0)
  }
  const ra = rects(a).at(-1)
  const rb = rects(b)[0]
  if (!ra || !rb) return null
  const sameLine = ra.top < rb.bottom && rb.top < ra.bottom
  if (sameLine && Math.abs(rb.left - ra.right) < 1) return null
  const el = top.nodeType === 1 ? top : top.parentElement
  const slot = el.closest("[data-slot]")?.getAttribute("data-slot")
  const cls = [...el.classList].slice(0, 2).join(".")
  return {
    where: `${el.tagName.toLowerCase()}${cls ? `.${cls}` : ""}${slot ? ` [data-slot=${slot}]` : ""}`,
    text: `${a.data.trim().slice(-12)}|${b.data.trim().slice(0, 12)}`,
  }
}

/** 이어 읽힘 — [{ where, text }] */
export async function srJoins(page) {
  const cdp = await page.context().newCDPSession(page)
  try {
    const { nodes } = await cdp.send("Accessibility.getFullAXTree")
    const by = new Map(nodes.map((n) => [n.nodeId, n]))
    const pairs = []
    let prev = null
    const walk = (n) => {
      const role = n.role?.value
      if (!n.ignored && role === "StaticText") {
        const name = n.name?.value ?? ""
        if (prev && !SPACE_END.test(prev.name) && !SPACE.test(name))
          pairs.push([prev.id, n.backendDOMNodeId])
        prev = { name, id: n.backendDOMNodeId }
        return
      }
      if (!n.ignored) prev = null
      if (!n.ignored && NAMED.has(role)) return
      for (const id of n.childIds ?? []) {
        const c = by.get(id)
        if (c) walk(c)
      }
      if (!n.ignored) prev = null
    }
    const root = nodes.find((n) => !n.parentId)
    if (root) walk(root)
    const out = []
    const seen = new Set()
    for (const [a, b] of pairs) {
      const of = async (id) =>
        (await cdp.send("DOM.resolveNode", { backendNodeId: id })).object
          .objectId
      let hit = null
      try {
        const first = await of(a)
        const { result } = await cdp.send("Runtime.callFunctionOn", {
          objectId: first,
          functionDeclaration: judge.toString(),
          arguments: [{ objectId: first }, { objectId: await of(b) }],
          returnByValue: true,
        })
        hit = result.value
      } catch {
        // 측정하는 사이 없어진 마디(다시 그림)
      }
      if (!hit) continue
      const key = `${hit.where} ${hit.text}`
      if (seen.has(key)) continue
      seen.add(key)
      out.push(hit)
    }
    return out
  } finally {
    await cdp.detach().catch(() => {})
  }
}
