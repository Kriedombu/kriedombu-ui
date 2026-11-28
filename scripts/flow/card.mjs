// 동작 시험 — 카드 전체 누르기 (backlog 16 · B7 · B15). check:flow가 scripts/flow/*.mjs를 모두 읽어 돌린다
// 보일러플레이트 /kit/card(item-card)의 짝은 50 ProductCard(docs/보일러플레이트-짝.md) — 사진과 품목 정보는 링크 하나, 값 · 동작은 링크 밖(05 40-4)
// 부품 목차의 견본 쪽 /parts/product-card에서:
// 1. 카드의 이름이 아닌 곳(링크 안 품목 코드 글)을 눌러도 카드 링크 주소로 간다 — 링크가 사진 · 품목 정보를 통째로 덮는다
// 2. 동작 칸([data-slot=product-buy])은 링크 밖 — 수량 「+」를 누르면 수량이 바뀌고(단추가 일함) 카드 링크로 가지 않는다
// 사람이 누르듯 화면 좌표로 누른다
const PATH = "/parts/product-card" // 50 ProductCard 견본 쪽(부품 목차)

export const name = "카드 전체 누르기"

const center = async (loc) => {
  const b = await loc.boundingBox()
  if (!b) throw new Error("요소가 화면에 없다")
  return [b.x + b.width / 2, b.y + b.height / 2]
}

export async function run({ browser, base }) {
  const failures = []
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } })
  try {
    const res = await page.goto(base + PATH, { waitUntil: "load" })
    if (!res || res.status() >= 400)
      throw new Error(
        `${PATH} 응답 ${res?.status()} — 부품 목차의 견본 쪽이 있는가`
      )
    // 동작(수량)이 있는 첫 카드
    const card = page
      .locator("[data-slot=product-card]")
      .filter({ has: page.locator("[data-slot=product-buy] button") })
      .first()
    const link = card.locator("[data-slot=product-link]")
    const href = await link.getAttribute("href")
    const sub = link.locator(".kui-product-sub").first()
    await sub.scrollIntoViewIfNeeded()
    const [x, y] = await center(sub)
    await page.mouse.click(x, y)
    const went = await page
      .waitForURL((u) => u.href.endsWith(href), { timeout: 5000 })
      .then(() => true)
      .catch(() => false)
    if (!went)
      failures.push(
        `카드의 품목 코드 글을 눌렀는데 ${href}로 가지 않았다 — 링크가 품목 정보를 덮지 않는다`
      )

    await page.goto(base + PATH, { waitUntil: "load" })
    const card2 = page
      .locator("[data-slot=product-card]")
      .filter({ has: page.locator("[data-slot=product-buy] button") })
      .first()
    const buy = card2.locator("[data-slot=product-buy]")
    const value = () =>
      buy.evaluate(
        (el) =>
          el.querySelector("input")?.value ??
          el.textContent.replace(/\s+/g, " ")
      )
    const before = await value()
    const plus = buy.getByRole("button").last()
    await plus.scrollIntoViewIfNeeded()
    const [bx, by] = await center(plus)
    await page.mouse.click(bx, by)
    await page.waitForTimeout(300)
    const after = await value()
    const url = new URL(page.url())
    if (url.hash)
      failures.push(
        `동작 칸 단추를 눌렀는데 카드 링크로 갔다(${url.hash}) — 동작은 링크 밖이어야 한다`
      )
    if (after === before)
      failures.push(`동작 칸 단추를 눌렀는데 수량이 그대로다(${before})`)
  } finally {
    await page.close()
  }
  if (failures.length) throw new Error(failures.join(" / "))
}
