// 오류 화면(결정 198 ④ E3 · E4 · E9) — 데모 앱 app/error.tsx · app/global-error.tsx · app/not-found.tsx가 패키지 형태(PlainFrame + ErrorState page)로
// 그려지는가 · 그려지면 제목에 포커스(focusTitle — 누른 버튼이 사라져 body로 떨어지던 것) · 다시 시도로 걷힘 · 너비 넷 · 네 테마 axe 0
// 데모 /screens/fail은 열 때 던지지 않는다 — 버튼을 누르면 다음 그림에서 던진다(사건 처리기 안의 throw는 경계가 잡지 않음)
import { axeViolations } from "../axe.mjs"
import { WAIT_MS } from "../lib.mjs"
import { begin, hydrated, stateCheck, stateTests } from "./_lib.mjs"

const ERR = '[data-slot="error-state"]'
/** 일부러 던진 오류 — 데모의 throw 글 · React와 error.tsx의 console.error · firefox는 첫 줄이 「Error」뿐. 다른 오류는 그대로 실패 */
const THROWN = /데모 — (그리다|루트까지) 실패|^Error$/
const thrown = (f) => Object.assign(f, { allowErrors: THROWN })

/** 버튼을 키보드로 눌러 오류 화면이 뜰 때까지 */
const boom = async (t, id) => {
  await hydrated(t, `[data-testid="${id}"]`)
  await t.$(`@${id}`).focus()
  await t.page.keyboard.press("Enter")
  await t.page.waitForSelector(ERR, { timeout: WAIT_MS })
}

/** 오류 화면 한 페이지의 공통 — main 하나 · h1 하나(숨은 「오류 n — 」 + 제목) · 포커스가 제목 · 고리 보임 */
const errorPage = async (t, code, title) => {
  t.eq(await t.page.locator("main").count(), 1, "main 하나")
  t.eq(
    await t.page.locator("h1").allTextContents(),
    [`오류 ${code} — ${title}`],
    "h1 하나"
  )
  await t.page.waitForFunction(
    () => document.activeElement?.matches("h1.kui-error-title"),
    null,
    { timeout: WAIT_MS }
  )
  t.eq(
    await t.page.evaluate(
      () => getComputedStyle(document.activeElement).outlineStyle
    ),
    "solid",
    "제목의 포커스 링"
  )
}

export default {
  slug: "screen-fail",
  path: "/screens/fail",
  tests: {
    ...stateTests(),
    "결정 198 ④ error.tsx — 그리다 던지면 PlainFrame + ErrorState page 500 · 제목에 포커스 · 문서 제목 · 다시 시도(주) · 홈으로(보조)":
      thrown(async (t) => {
        await begin(t)
        await t.open()
        await boom(t, "boom")
        await errorPage(t, 500, "잠시 문제가 생겼습니다")
        t.eq(
          await t.page.locator('[data-slot="plain-frame"]').count(),
          1,
          "셸 없는 템플릿"
        )
        await t.page.waitForFunction(
          () => document.title.startsWith("잠시 문제가 생겼습니다"),
          null,
          { timeout: WAIT_MS }
        )
        // 접근 가능한 이름 순서(다시 시도 버튼 안의 숨은 쉬는 시간 글은 이름이 아님)
        const acts = t.page.locator(`${ERR} .kui-error-actions`)
        t.eq(
          [
            await acts.getByRole("link").textContent(),
            (await acts.getByRole("button").getAttribute("data-error-retry")) ??
              "없음",
          ],
          ["홈으로", ""],
          "홈으로 · 다시 시도"
        )
        // 제목 포커스가 건 스크롤이 멈춘 뒤 위치를 읽는다
        await t.still(`${ERR} .kui-error-actions`, { frames: 3 })
        const [home, retry] = [
          await acts.getByRole("link").boundingBox(),
          await acts.getByRole("button").boundingBox(),
        ]
        t.ok(home.x < retry.x, "보조 왼쪽 · 주 오른쪽")
        t.eq(await axeViolations(t.page), [], "axe")
      }),
    "결정 198 ④ error.tsx 다시 시도 — 오류 화면이 걷히고 화면이 다시 그려짐(Next retry)":
      thrown(async (t) => {
        await begin(t)
        await t.open()
        await boom(t, "boom")
        await t.page.locator(`${ERR} [data-error-retry]`).click()
        await t.page.waitForSelector('[data-testid="boom"]', {
          timeout: WAIT_MS,
        })
        t.eq(await t.page.locator(ERR).count(), 0, "오류 화면 걷힘")
      }),
    "결정 198 ④ error.tsx — 너비 320 · 360 · 768 · 1280 넘침 0 · 네 테마 axe 0":
      thrown((t) => stateCheck(t, "error", { ready: (t) => boom(t, "boom") })),
    "결정 198 ④ global-error.tsx — 루트 레이아웃까지 던지면 제 문서(html lang · 전역 CSS · 글꼴 · 테마) · 제목에 포커스 · 홈으로는 네이티브 링크":
      thrown(async (t) => {
        await begin(t)
        await t.open()
        await boom(t, "global-boom")
        await errorPage(t, 500, "잠시 문제가 생겼습니다")
        const doc = await t.page.evaluate(() => ({
          lang: document.documentElement.lang,
          theme: document.documentElement.getAttribute("data-theme"),
          font: getComputedStyle(document.body).fontFamily,
          title: document.title,
          bg: getComputedStyle(document.querySelector("main")).backgroundColor,
        }))
        t.eq(doc.lang, "ko", "html lang")
        t.ok(/light|dark/.test(doc.theme ?? ""), `테마 ${doc.theme}`)
        t.ok(/Pretendard/.test(doc.font), `글꼴 ${doc.font}`)
        t.eq(doc.title, "잠시 문제가 생겼습니다", "문서 제목(<title>)")
        t.ok(doc.bg !== "rgba(0, 0, 0, 0)", `페이지 바탕 ${doc.bg}`)
        t.eq(
          await t.page.locator(`${ERR} a`).getAttribute("href"),
          "/",
          "홈으로"
        )
        t.eq(await axeViolations(t.page), [], "axe")
      }),
    "결정 198 ④ not-found.tsx — 없는 주소는 404 · PlainFrame + ErrorState page 404 · 제목에 포커스 · 홈으로":
      async (t) => {
        await begin(t)
        // 하이드레이션 전: 응답 코드를 먼저 읽고 하이드레이션은 아래 waitForFunction(제목 포커스 — 하이드레이션 후 효과)이 기다린다
        const res = await t.page.goto(`${t.base}/screens/없는-주소`)
        t.eq(res?.status(), 404, "응답 404")
        await errorPage(t, 404, "페이지를 찾을 수 없습니다")
        t.eq(
          await t.page.locator(`${ERR} a`).allTextContents(),
          ["홈으로"],
          "홈으로"
        )
        t.eq(await axeViolations(t.page), [], "axe")
      },
  },
}
