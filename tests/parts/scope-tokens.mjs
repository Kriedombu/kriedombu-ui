// 구역(Scope) 공용 — 05 60-33 · 00-공통 3. 견본 쪽 하나를 빌려 쪽의 밀도 · 모서리 위에 구역을 얹어 잰다
const read = (t, attrs, name) =>
  t.page.evaluate(
    ([a, n]) => {
      const box = document.createElement("div")
      for (const [k, v] of Object.entries(a)) box.setAttribute(k, v)
      box.className = "kui-scope"
      const probe = document.createElement("span")
      probe.textContent = "글"
      box.append(probe)
      document.querySelector(`[data-slot="scope"]`).append(box)
      const s = getComputedStyle(probe)
      const v = n === "color" ? s.color : s.getPropertyValue(n).trim()
      box.remove()
      return v
    },
    [attrs, name]
  )

export default {
  slug: "button",
  tests: {
    "모서리만 바꾼 구역 — 밀도는 쪽에서 물려받고 모서리 값만 바뀜": async (
      t
    ) => {
      for (const [d, up, base] of [
        ["compact", "6px", "4px"],
        ["regular", "8px", "6px"],
        ["roomy", "12px", "8px"],
      ]) {
        await t.open({ density: d, radius: "up" })
        t.eq(await read(t, {}, "--kui-c-r"), up, `${d} 쪽`)
        t.eq(
          await read(t, { "data-radius": "base" }, "--kui-c-r"),
          base,
          `${d} 구역 base`
        )
        await t.open({ density: d, radius: "base" })
        t.eq(
          await read(t, { "data-radius": "up" }, "--kui-c-r"),
          up,
          `${d} 구역 up`
        )
      }
    },
    "다크 구역 — 글은 쪽의 글색이 아니라 구역 테마의 글색": async (t) => {
      await t.open({ mode: "light" })
      const page = await read(t, {}, "color")
      const dark = await read(t, { "data-theme": "dark" }, "color")
      t.ok(page !== dark, `쪽 ${page} · 구역 ${dark}`)
      const want = await t.page.evaluate(() => {
        const box = document.createElement("div")
        box.setAttribute("data-theme", "dark")
        const i = document.createElement("i")
        i.style.color = "var(--foreground)"
        box.append(i)
        document.querySelector(`[data-slot="scope"]`).append(box)
        const v = getComputedStyle(i).color
        box.remove()
        return v
      })
      t.eq(dark, want, "구역의 foreground")
    },
  },
}
