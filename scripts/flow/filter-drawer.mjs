// 동작 시험 — 필터 서랍 (backlog 18 · B5 · 42). check:flow가 scripts/flow/*.mjs를 모두 읽어 돌린다
// 보일러플레이트 /kit/list · 프리셋 견본 목록의 짝은 견본 화면1(상품 목록 — 36 FilterDrawer · 37 칩 · 35 필터 칸). 화면1에서:
// 1. 360: 「필터」 → 서랍 → 분류를 바꾸면 주소(?cat=)가 바로 바뀌고 닫는 단추의 「N개 보기」 글이 따라온다 →
//    「N개 보기」를 누르면 서랍이 닫히고 조건은 남는다 · 단추 이름에 걸린 조건 수
// 2. 700(폰보다 넓고 왼쪽 칸 필터가 나오기 전 — 화면1은 칸 760부터 왼쪽 칸): 단추가 보이면 오른쪽 서랍(화면 오른쪽에 붙음) → 닫기 단추로 닫힌다(넓어 단추가 감춰진 폭이면 그 까닭을 적는다)
// 3. 닫는 단추 글은 목록 모델의 글(resultLabel — 견본은 「N개 보기」)이고 N = 걸러진 목록의 수(공용 부품이 단위를 박지 않는다 · backlog 42)
import { screens } from "../lib/paths.mjs"

export const name = "필터 서랍"

const triggerOf = (page) =>
  page
    .locator(
      "[data-slot=filter-drawer] button, button[data-slot=filter-drawer]"
    )
    .filter({ visible: true })
    .first()

export async function run({ browser, base }) {
  const target = screens().find((s) => s.slug === "screen-1")
  if (!target) throw new Error("견본 화면 대장에 화면1(screen-1)이 없다")
  const PATH = target.path
  const notes = []
  const narrow = await browser.newPage({
    viewport: { width: 360, height: 800 },
  })
  try {
    const res = await narrow.goto(base + PATH, { waitUntil: "load" })
    if (!res || res.status() >= 400)
      throw new Error(`${PATH} 응답 ${res?.status()}`)
    const trigger = triggerOf(narrow)
    await trigger.waitFor({ timeout: 5000 })
    await trigger.click()
    const dialog = narrow.getByRole("dialog", { name: /필터/ }).first()
    await dialog.waitFor({ timeout: 5000 })
    const box = await dialog.boundingBox()
    const resultBtn = dialog.getByRole("button", { name: /개 보기/ }).first()
    const before = (await resultBtn.innerText()).trim()
    const link = dialog.locator('a[href*="cat="]').first()
    const href = await link.getAttribute("href")
    const want = new URL(href, base).searchParams.get("cat")
    await link.click()
    await narrow.waitForURL((u) => u.searchParams.get("cat") === want, {
      timeout: 5000,
    })
    await narrow
      .waitForFunction(
        (b) =>
          [...document.querySelectorAll("[role=dialog] button")].some(
            (x) => /개 보기/.test(x.textContent) && x.textContent.trim() !== b
          ),
        before,
        { timeout: 5000 }
      )
      .catch(() => {})
    const after = (await resultBtn.innerText()).trim()
    if (after === before)
      throw new Error(`분류를 바꿨는데 닫는 단추 글이 그대로다(${before})`)
    const n = Number(after.replace(/[^\d]/g, ""))
    await resultBtn.click()
    await dialog.waitFor({ state: "hidden", timeout: 5000 })
    if (new URL(narrow.url()).searchParams.get("cat") !== want)
      throw new Error("「N개 보기」로 닫았는데 조건(?cat=)이 사라졌다")
    const label = (await triggerOf(narrow).getAttribute("aria-label")) ?? ""
    if (!/1/.test(label))
      throw new Error(`단추 이름에 걸린 조건 수(1)가 없다 — 「${label}」`)
    // 3. N = 걸러진 목록의 수(한 쪽 안이면 카드 수와 같다)
    const cards = await narrow.locator("[data-slot=product-card]").count()
    if (n <= 12 && cards !== n)
      throw new Error(`닫는 단추 「${after}」의 수 ${n} ≠ 목록 카드 ${cards}`)
    if (box && box.y + box.height < 800 - 2 && box.x + box.width < 360 - 2)
      notes.push("360 서랍이 화면 가장자리에 붙지 않았다")
  } finally {
    await narrow.close()
  }

  const mid = await browser.newPage({ viewport: { width: 700, height: 900 } })
  try {
    await mid.goto(base + PATH, { waitUntil: "load" })
    await mid.waitForTimeout(400)
    const trigger = triggerOf(mid)
    if (!(await trigger.count())) {
      notes.push(
        "700 — 단추가 감춰진 폭(왼쪽 칸 필터)이라 오른쪽 서랍을 잴 수 없다"
      )
    } else {
      await trigger.click()
      const dialog = mid.getByRole("dialog", { name: /필터/ }).first()
      await dialog.waitFor({ timeout: 5000 })
      await mid.waitForTimeout(400)
      const b = await dialog.boundingBox()
      if (!b || Math.abs(b.x + b.width - 700) > 2 || b.width >= 700 - 2)
        throw new Error(
          `700에서 오른쪽 서랍이 아니다(x ${Math.round(b?.x)} · 폭 ${Math.round(b?.width)})`
        )
      await dialog.getByRole("button", { name: /닫기/ }).first().click()
      await dialog.waitFor({ state: "hidden", timeout: 5000 })
    }
  } finally {
    await mid.close()
  }
  if (notes.some((n) => n.startsWith("360"))) throw new Error(notes.join(" / "))
  return notes.length ? notes.join(" / ") : undefined
}
