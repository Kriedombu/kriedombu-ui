// 황금 페이지 시험(D10 ⑤) — golden/<slug>.tsx를 그 셸 틀 안에 그린 /golden/<slug>. 시험 몸은 여기, 이름은 golden-<slug>.mjs에 글자 그대로
// (점검 표 check:checklist가 시험 파일에서 이름으로 줄을 찾는다)
//  frameCheck  틀 하나가 셸 안에 · main 하나 · h1 하나 · 렌더 검사(kriedombu-ui/testing checkRender) 위반 0 — 앱이 같은 파일을 옮겨 쓴 모습에서 헛경보 · 조립 위반이 없다
//  widthCheck  폭 넷(320 · 360 · 768 · 1280) 넘침 0
//  jsOffCheck  자바스크립트 끔 — 서버 그림에 틀 · h1 · 링크가 있다(황금 페이지는 서버 컴포넌트 · 링크 · 폼 — 붙기 전에도 읽히고 옮겨 간다)
import { checkRender } from "../../components/testing/index.ts"
import { WIDTHS, layoutFaults } from "./_lib.mjs"

export const frameCheck = (slug) => async (t) => {
  await t.page.setViewportSize({ width: 1280, height: 900 })
  await t.open()
  t.eq(await t.page.locator(`[data-slot="${slug}"]`).count(), 1, `틀 ${slug}`)
  t.eq(await t.page.locator("main").count(), 1, "main 하나")
  t.eq(await t.page.locator("h1").count(), 1, "h1 하나")
  const r = await checkRender(t.page)
  t.eq(r.violations, [], "렌더 검사")
  t.eq(r.placement, [], "자리 규칙")
}

export const widthCheck = () => async (t) => {
  for (const w of WIDTHS) {
    await t.page.setViewportSize({ width: w, height: 800 })
    await t.open()
    const f = await layoutFaults(t.page)
    t.eq(f.over, 0, `${w} 넘침 ${f.who}`)
  }
}

export const jsOffCheck =
  (slug) =>
  async (t, { ctx }) => {
    const off = await ctx.browser().newContext({
      javaScriptEnabled: false,
      locale: "ko-KR",
    })
    try {
      const page = await off.newPage()
      // 붙기 전: 자바스크립트 끔 — 붙지 않는 쪽의 서버 그림만 읽는다
      await page.goto(`${t.base}/golden/${slug}`, { waitUntil: "load" })
      t.eq(await page.locator(`[data-slot="${slug}"]`).count(), 1, `틀 ${slug}`)
      t.eq(await page.locator("h1").count(), 1, "h1 하나")
      t.ok((await page.locator("a[href]").count()) > 0, "링크")
    } finally {
      await off.close()
    }
  }
