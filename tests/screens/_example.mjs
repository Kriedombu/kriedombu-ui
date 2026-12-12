// 예제 페이지 테스트(D10 ⑤) — examples/<slug>.tsx를 그 셸 템플릿 안에 그린 /examples/<slug>. 테스트 몸은 여기, 이름은 example-<slug>.mjs에 글자 그대로
// (점검 표 check:checklist가 테스트 파일에서 이름으로 행을 찾는다)
//  frameCheck  템플릿 하나가 셸 안에 · main 하나 · h1 하나 · 렌더 검사(kriedombu-ui/testing checkRender) 위반 0 — 앱이 같은 파일을 옮겨 쓴 모습에서 오탐 · 컴포지션 위반이 없다
//  widthCheck  너비 넷(320 · 360 · 768 · 1280) 넘침 0
//  jsOffCheck  자바스크립트 끔 — 서버 그림에 템플릿 · h1 · 링크가 있다(예제 페이지는 서버 컴포넌트 · 링크 · 폼 — 하이드레이션 전에도 읽히고 옮겨 간다)
//  postCheck   자바스크립트 끔 — 폼을 채워 내면 POST로 가고 친 값이 주소에 없다(결함 F18 — 예제 로그인이 GET으로 비밀번호를 주소에 실었음 · 결정 198 ③)
import { checkRender } from "../../components/testing/index.ts"
import { WAIT_MS } from "../lib.mjs"
import { WIDTHS, layoutFaults } from "./_lib.mjs"

export const frameCheck = (slug) => async (t) => {
  await t.page.setViewportSize({ width: 1280, height: 900 })
  await t.open()
  t.eq(
    await t.page.locator(`[data-slot="${slug}"]`).count(),
    1,
    `템플릿 ${slug}`
  )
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
      // 하이드레이션 전: 자바스크립트 끔 — 하이드레이션되지 않는 페이지의 서버 그림만 읽는다
      await page.goto(`${t.base}/examples/${slug}`, { waitUntil: "load" })
      t.eq(
        await page.locator(`[data-slot="${slug}"]`).count(),
        1,
        `템플릿 ${slug}`
      )
      t.eq(await page.locator("h1").count(), 1, "h1 하나")
      t.ok((await page.locator("a[href]").count()) > 0, "링크")
    } finally {
      await off.close()
    }
  }

export const postCheck =
  (slug) =>
  async (t, { ctx }) => {
    const off = await ctx.browser().newContext({
      javaScriptEnabled: false,
      locale: "ko-KR",
    })
    try {
      const page = await off.newPage()
      // 하이드레이션 전: 자바스크립트 끔 — 하이드레이션되지 않는 페이지의 브라우저 기본 제출을 검사한다
      await page.goto(`${t.base}/examples/${slug}`, { waitUntil: "load" })
      // 보내는 폼 하나(셸의 검색 폼 등 GET 폼은 뺌 — 예제 폼은 method="post"를 적는다)
      const form = page.locator('form[method="post"]')
      t.eq(await form.count(), 1, "보내는 폼 하나")
      // 글 필드는 모두 알아볼 값으로(필수 필드 · 비밀번호 포함) · 필수 확인란은 켬 — 브라우저 검사에 막히지 않게
      const typed = []
      const boxes = form.locator(
        'input:not([type]), input[type="text"], input[type="password"], input[type="email"], input[type="tel"], textarea'
      )
      for (let i = 0; i < (await boxes.count()); i++) {
        const v = `probe${i}x`
        await boxes.nth(i).fill(v)
        typed.push(v)
      }
      // 필수 확인란은 라벨을 눌러 켠다 — 숨긴 입력에 check()는 firefox · webkit에서 상태를 못 바꾼다(자바스크립트 끔 · 라벨 클릭은 브라우저 기본 동작)
      const must = form.locator('label:has(input[type="checkbox"][required])')
      for (let i = 0; i < (await must.count()); i++) {
        await must.nth(i).click()
        t.ok(
          await must.nth(i).locator("input").isChecked(),
          `필수 확인란 ${i + 1} 켬`
        )
      }
      t.ok(typed.length > 0, "친 필드")
      const sent = page.waitForRequest(
        (r) => r.isNavigationRequest() && r.frame() === page.mainFrame(),
        { timeout: WAIT_MS }
      )
      await form.locator('button[type="submit"]').first().click()
      const req = await sent
      t.eq(req.method(), "POST", "POST로 감")
      const url = new URL(req.url())
      t.eq(
        typed.filter((v) => url.search.includes(v)),
        [],
        "친 값이 주소에 없음"
      )
      t.ok(
        typed.every((v) => (req.postData() ?? "").includes(v)),
        "친 값은 본문에"
      )
    } finally {
      await off.close()
    }
  }
