// 선택 그룹의 비활성(명세 20의 0-3 「루트 0.5 흐림」) — 라벨 · 필드 · 아래 글이 모두 한 번만 흐리고, 아래 글은 쓸 수 없는 컴포넌트의 글임을 알린다
const ids = {
  checkbox: ["dis", "g-dis"],
  "radio-group": ["dis"],
  "choice-card": ["dis"],
  select: ["dis"],
  "combo-box": ["dis"],
  "multi-select": ["dis"],
  switch: ["dis"],
  "segmented-control": ["dis"],
}

export default Object.entries(ids).map(([slug, all]) => ({
  slug,
  tests: {
    "20:45 비활성은 루트 0.5 — 보이는 글마다 한 번만 흐림 · 아래 글은 aria-disabled":
      async (t) => {
        await t.open()
        for (const id of all) {
          const fades = await t.$(`[data-testid="${id}"]`).evaluate((root) => {
            const out = []
            const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
            for (let n = walk.nextNode(); n; n = walk.nextNode()) {
              const el = n.parentElement
              if (!n.data.trim() || !el.checkVisibility()) continue
              if (el.closest(".kui-sr-only, [aria-hidden='true'], select"))
                continue
              let o = 1
              for (let x = el; x; x = x.parentElement)
                o *= Number(getComputedStyle(x).opacity)
              out.push(`${n.data.trim().slice(0, 12)} ${o}`)
            }
            return out
          })
          t.ok(fades.length >= 2, `${id} 글이 있다`)
          t.eq(
            fades.filter((x) => !x.endsWith(" 0.5")),
            [],
            `${id} 흐림`
          )
          t.ok(
            await t
              .$(`[data-testid="${id}"]`)
              .getByText("관리자만 바꿉니다.")
              .evaluate((el) => Boolean(el.closest('[aria-disabled="true"]'))),
            `${id} 아래 글`
          )
        }
      },
  },
}))
