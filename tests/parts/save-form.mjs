// 105 useReady · useSave · fieldsOf · focusFirstError — 명세 70의 테스트 · UC-105 · 05 60·70-21 · 05 「useSave」
import { pick } from "../behavior-lib.mjs"
import { described } from "../input-tools.mjs"
import { WAIT_MS, untouched } from "../lib.mjs"
import { hydrated } from "../overlay-lib.mjs"

const TOAST = '[data-slot="toast"]'
const input = (t, id) => t.page.locator(`[data-testid="${id}"] input`)
const sent = async (t) =>
  ((await t.$("@sent").textContent()) ?? "").split(" ").filter(Boolean)
const answer = (t, label) => pick(t, "answer", label)
const start = async (t) => {
  await t.open()
  await hydrated(t, '[data-testid="save"]')
}
const fill = async (t) => {
  await input(t, "name").fill("나란상사")
  await input(t, "email").fill("buy@naran.kr")
  await input(t, "memo").fill("문 앞")
}
const idle = (t) =>
  t.page.waitForFunction(
    () =>
      !document
        .querySelector('[data-testid="save"]')
        ?.hasAttribute("data-pending"),
    null,
    { timeout: WAIT_MS }
  )
const values = async (t) => [
  await input(t, "name").inputValue(),
  await input(t, "email").inputValue(),
  await input(t, "memo").inputValue(),
]

export default {
  slug: "save-form",
  tests: {
    "UC-105-01 · 05-21 하이드레이션 전 누른 저장 — 전송 0 · 새로고침 0 · 주소 그대로 · 모양 그대로":
      async (t) => {
        let release
        const gate = new Promise((r) => (release = r))
        await t.page.route("**/_next/static/**/*.js", async (route) => {
          await gate
          await route.continue()
        })
        let docs = 0
        t.page.on("request", (r) => {
          if (r.resourceType() === "document") docs++
        })
        // 하이드레이션 전: 스크립트를 붙잡아 하이드레이션 전 상태를 검사한 뒤 놓고 ready를 기다린다
        await t.page.goto(`${t.base}/parts/save-form`, {
          waitUntil: "commit",
        })
        await t.page.waitForSelector('[data-testid="save"]')
        t.ok(await untouched(t.page), "아직 붙지 않음")
        t.eq(
          await t.$("@save").getAttribute("aria-disabled"),
          "true",
          "aria-disabled"
        )
        t.eq(await t.css("@save", "opacity"), "1", "흐리지 않음")
        await input(t, "name").fill("나란상사")
        // aria-disabled는 Playwright가 막힘으로 본다 — 사람의 클릭처럼 밀어 누른다
        await t.$("@save").click({ force: true })
        await input(t, "name").press("Enter")
        await t.wait(300)
        release()
        await t.page.waitForFunction(
          () =>
            document.querySelector('[data-testid="ready"]')?.textContent ===
            "true",
          null,
          { timeout: WAIT_MS }
        )
        await t.wait(300)
        t.eq(docs, 1, "문서 요청 한 번(새로고침 0)")
        t.eq(new URL(t.page.url()).search, "", "주소 그대로")
        t.eq(await sent(t), [], "전송 0")
        t.eq(await t.$("@save").getAttribute("aria-disabled"), null, "풀림")
      },
    "UC-105-10 서버 첫 렌더는 useReady false · 붙은 뒤 true · 하이드레이션 경고 0":
      async (t) => {
        const html = await (
          await t.page.request.get(`${t.base}/parts/save-form`)
        ).text()
        t.ok(/data-testid="ready"[^>]*>false</.test(html), "서버 HTML은 false")
        await start(t)
        t.eq(await t.$("@ready").textContent(), "true", "붙은 뒤")
      },
    "UC-105-02 필드 셋이 비고 Enter — 보내지 않고 첫 오류 필드(DOM 순서)에 포커스 · 설명으로 읽힘":
      async (t) => {
        await start(t)
        await input(t, "memo").focus()
        await t.page.keyboard.press("Enter")
        await t.page.waitForFunction(
          () => document.activeElement?.closest('[data-testid="name"]') !== null
        )
        t.eq(await sent(t), [], "전송 0")
        t.ok(
          /상호를 입력해 주십시오/.test(await described(input(t, "name"))),
          "오류가 설명으로"
        )
        t.eq(
          await input(t, "name").getAttribute("aria-invalid"),
          "true",
          "aria-invalid"
        )
      },
    "UC-105-03 두 번 누름 — 전송 1 · isPending(흐리지 않음 · 너비 그대로 · 처리 중 글)":
      async (t) => {
        // 데모의 응답 0.4초(setTimeout) — 쥔 시계로. 실제 시간이면 부하에서 다시 클릭이 응답 뒤에 와 처리 중을 놓쳤다(SLOWMO=1500 옛 패턴 실패).
        // 쥔 시계는 다시 연 문서에도 이어진다(page.clock — 심기 · 멈춤을 새 문서에 다시 건다)
        await t.openHeld()
        await hydrated(t, '[data-testid="save"]')
        await fill(t)
        const w = (await t.rect("@save")).w
        await t.$("@save").click()
        await t.$("@save").click({ force: true })
        await t.page.keyboard.press("Enter")
        await t.page.waitForSelector('[data-testid="save"][data-pending]')
        t.eq(await t.css("@save", "opacity"), "1", "흐리지 않음")
        t.eq((await t.rect("@save")).w, w, "너비")
        t.ok(/처리 중/.test(await t.$("@save").innerText()), "읽는 글")
        await t.tick(400)
        await idle(t)
        t.eq((await sent(t)).length, 1, "전송 1")
        // 다시 그리기 전에 두 번(같은 일 안의 제출 둘) — 버튼이 아니라 훅이 막는다
        await t.open()
        await hydrated(t, '[data-testid="save"]')
        await fill(t)
        await t.$("@form").evaluate((f) => {
          f.requestSubmit()
          f.requestSubmit()
        })
        await t.page.waitForSelector('[data-testid="save"][data-pending]')
        await t.tick(400)
        await idle(t)
        t.eq((await sent(t)).length, 1, "같은 일 안의 두 제출도 전송 1")
      },
    "UC-105-04 성공 — 토스트 · 폼 높이 변화 0 · refresh 한 번": async (t) => {
      await start(t)
      await fill(t)
      const h = (await t.rect("@form")).h
      await t.$("@save").click()
      await t.page.locator(TOAST).first().waitFor({ timeout: WAIT_MS })
      await idle(t)
      t.ok(/저장했습니다/.test(await t.page.locator(TOAST).first().innerText()))
      t.eq((await t.rect("@form")).h, h, "폼 높이")
      t.eq(await t.$("@refreshes").textContent(), "1", "refresh")
      t.eq(await t.page.locator('[data-testid="notice"]').count(), 0, "알림 0")
    },
    "UC-105-09 성공 뒤 새로고침 — 다시 보내지 않음(문서는 GET · 전송 0)":
      async (t) => {
        await start(t)
        await fill(t)
        await t.$("@save").click()
        await t.page.locator(TOAST).first().waitFor({ timeout: WAIT_MS })
        await idle(t)
        const methods = []
        t.page.on("request", (r) => {
          if (r.resourceType() === "document") methods.push(r.method())
        })
        await t.page.reload()
        await hydrated(t, '[data-testid="save"]')
        t.eq(methods, ["GET"], "새로고침은 GET")
        t.eq(await sent(t), [], "전송 0")
      },
    "UC-105-05 거절 — 폼 위 알림 role=alert · 값 그대로 · 토스트 0": async (
      t
    ) => {
      await start(t)
      await answer(t, "거절").click()
      await fill(t)
      await t.$("@save").click()
      await t.$("@notice").waitFor({ timeout: WAIT_MS })
      await idle(t)
      t.eq(await t.$("@notice").getAttribute("role"), "alert", "role")
      t.ok(/이미 쓰는 이메일입니다/.test(await t.$("@notice").innerText()))
      const notice = await t.rect("@notice")
      const first = await t.rect('[data-testid="name"]')
      t.ok(notice.bottom <= first.y, "폼 위")
      t.eq(await values(t), ["나란상사", "buy@naran.kr", "문 앞"], "값")
      t.eq(await t.page.locator(TOAST).count(), 0, "토스트 0")
      t.eq(await t.$("@refreshes").textContent(), "0", "refresh 0")
    },
    "UC-105-06 끊김 · 500 → 다시 저장 — 알림 · 값 그대로 · 같은 키 · 버튼 글 「저장」":
      async (t) => {
        for (const label of ["끊김", "500"]) {
          await start(t)
          await answer(t, label).click()
          await fill(t)
          await t.$("@save").click()
          await t.$("@notice").waitFor({ timeout: WAIT_MS })
          await idle(t)
          t.eq(await values(t), ["나란상사", "buy@naran.kr", "문 앞"], "값")
          t.eq((await t.$("@save").innerText()).trim(), "저장", "버튼 글")
          await t.$("@save").click()
          await t.page.waitForFunction(
            () =>
              (
                document.querySelector('[data-testid="sent"]')?.textContent ??
                ""
              ).split(" ").length === 2
          )
          await idle(t)
          const [a, b] = await sent(t)
          t.eq(a, b, `${label} 뒤 같은 키`)
        }
      },
    "UC-105-07 fieldsOf — 앞뒤 빈칸을 떼고 없는 이름은 빈 글": async (t) => {
      await start(t)
      await t.$("@read").click()
      t.eq(await t.$("@fields-out").textContent(), "원두|", "값")
    },
    "UC-105-08 문제 코드로 화면을 옮김 — 앱이 보고 옮기고 알림 0": async (
      t
    ) => {
      await start(t)
      await answer(t, "다시 확인").click()
      await fill(t)
      await t.$("@save").click()
      await idle(t)
      await t.wait(100)
      t.eq(await t.$("@moved").textContent(), "RECHECK", "앱이 옮김")
      t.eq(await t.page.locator('[data-testid="notice"]').count(), 0, "알림 0")
    },
    "UC-105-11 · 05-22 성공 + 경고 — 토스트와 폼 위 주의 알림(값 그대로)":
      async (t) => {
        await start(t)
        await answer(t, "성공 + 경고").click()
        await fill(t)
        await t.$("@save").click()
        await t.$("@notice").waitFor({ timeout: WAIT_MS })
        await idle(t)
        t.ok(
          /변경 알림 메일은 보내지 못했습니다/.test(
            await t.$("@notice").innerText()
          ),
          "주의 글"
        )
        t.eq(await t.$("@notice").getAttribute("role"), "status", "role")
        t.eq(await t.page.locator(TOAST).count(), 1, "토스트")
        t.eq(await t.$("@refreshes").textContent(), "1", "refresh")
      },
    "서버 필드 오류 — 그 필드에 포커스 · 알림 0": async (t) => {
      await start(t)
      await answer(t, "필드 오류").click()
      await fill(t)
      await t.$("@save").click()
      await t.page.waitForFunction(
        () => document.activeElement?.closest('[data-testid="email"]') !== null
      )
      t.ok(
        /쓸 수 없는 이메일입니다/.test(await described(input(t, "email"))),
        "칸 오류"
      )
      t.eq(await input(t, "email").inputValue(), "buy@naran.kr", "값")
    },
  },
}
