// 101 useListQuery 세트 — 명세 70의 테스트 케이스 · UC-101 · 05 70-7 · 05 60·70-17
import { countRsc, holdScripts, pick, press } from "../behavior-lib.mjs"
import { hydrated } from "../overlay-lib.mjs"
import { CLOCK_T0, WAIT_MS } from "../lib.mjs"

const q = (t) => t.page.locator('[data-testid="q"]')
const search = (t) => new URL(t.page.url()).searchParams
const start = async (t, query = "") => {
  await t.page.goto(`${t.base}/parts/list-query${query}`, { waitUntil: "load" })
  await hydrated(t, '[data-testid="q"]')
}
/** 시계를 테스트가 쥐고 연다(t.openHeld와 같은 차례 — 이 세트는 start로 연다). 디바운스 300은 그 뒤 t.tick으로만 간다 */
const startHeld = async (t, query = "") => {
  await t.page.clock.install({ time: new Date(CLOCK_T0) })
  await start(t, query)
  await t.page.clock.pauseAt(new Date(Date.parse(CLOCK_T0) + 3_600_000))
}
const instant = async (t) =>
  ((await t.$("@instant-log").textContent()) ?? "").split("|").filter(Boolean)
/** 알린 차례가 want가 될 때까지(쥔 시계에서 알림 뒤 React가 그리기를 기다림) — 끝내 아니면 그 값으로 실패 */
const instantIs = async (t, want, what) => {
  await t.page
    .waitForFunction(
      (w) =>
        document.querySelector('[data-testid="instant-log"]')?.textContent ===
        w,
      want.join("|"),
      { timeout: WAIT_MS }
    )
    .catch(() => {})
  t.eq(await instant(t), want, what)
}
const len = (t) => t.page.evaluate(() => history.length)
const rows = (t) => t.page.locator('[data-testid="rows"] li').allInnerTexts()
const urlHas = (t, re) =>
  t.page.waitForURL((u) => re.test(decodeURIComponent(u.search)), {
    timeout: WAIT_MS,
  })
/** 앞 화면(미리 받기 없는 파일)을 두고 데모로 — 뒤로 갈 곳 */
const fromBlank = async (t, query = "") => {
  // 하이드레이션 전: 앞 화면(기록 한 항목)만 만든다 — 다음 줄에서 이 페이지를 다시 연다
  await t.page.goto(`${t.base}/icon.svg`)
  await start(t, query)
}

const PURE = {
  "href-empty": "/l?status=wait",
  "href-sort-default": "/l",
  "href-all": "/l?status=all",
  "href-default": "/l",
  "href-page-1": "/l?status=ship",
  "page-of": "1,1,1,1,1,1,2,3",
  "page-count": "1,4,1",
  "keep-for": '{"status":"ship","sort":"name"}',
  "keep-for-state": '{"status":"ship"}',
  "list-back": "/l?status=ship /l /l /l /l",
  "with-from": "/d/1?from=%2Fl%3Fstatus%3Dship",
  "with-from-none": "/d/1",
}

export default {
  slug: "list-query",
  tests: {
    "UC-101-04 · 05 · 11 · 05-17 순수 함수 — 빈 값 · 기본값 · all · 페이지(소수 내림) · keepFor · listBack · withFrom":
      async (t) => {
        await start(t)
        const got = {}
        for (const k of Object.keys(PURE))
          got[k] = (await t.$(`[data-key="${k}"]`).textContent()).trim()
        t.eq(got, PURE, "값")
      },
    "UC-101-01 3페이지에서 필터 — page가 빠짐 · 스크롤 그대로 · 도는 동안 「목록을 불러오는 중」":
      async (t) => {
        await t.page.setViewportSize({ width: 1280, height: 600 })
        await start(t, "?page=3")
        t.ok(/3\/4 페이지/.test(await t.$("@count").textContent()), "3페이지")
        await t.page.route(/_rsc=/, async (route) => {
          await new Promise((r) => setTimeout(r, 600))
          await route.continue()
        })
        await t.page.evaluate(() => {
          window.scrollTo(0, 200)
          window.__pending = []
          const el = document.querySelector('[data-testid="pending"]')
          new MutationObserver(() => {
            if (el.hasAttribute("data-pending"))
              window.__pending.push(el.textContent)
          }).observe(el, { attributes: true, childList: true, subtree: true })
        })
        const y = await t.page.evaluate(() => Math.round(scrollY))
        await press(t, "status", "배송 중")
        await urlHas(t, /status=ship/)
        await t.wait(300)
        t.ok(!search(t).has("page"), "page 빠짐")
        t.eq(
          await t.page.evaluate(() => Math.round(scrollY)),
          y,
          "스크롤 그대로"
        )
        const seen = await t.page.evaluate(() => window.__pending)
        t.ok(
          seen.some((x) => /목록을 불러오는 중/.test(x)),
          `도는 동안 읽는 글 ${seen}`
        )
        t.eq(
          await t.$("@pending").getAttribute("role"),
          "status",
          "라이브 리전은 늘 있음"
        )
        t.eq(await t.$("@pending").getAttribute("data-pending"), null, "끝남")
      },
    "UC-101-02 · 05 70-7 필터 · 정렬은 replace(뒤로는 목록 앞) · 페이지는 push":
      async (t) => {
        await fromBlank(t)
        const before = await len(t)
        await press(t, "status", "대기")
        await urlHas(t, /status=wait/)
        await press(t, "status", "완료")
        await urlHas(t, /status=done/)
        await t.$("@sort").click()
        await urlHas(t, /sort=name/)
        await t.wait(200)
        t.eq(await len(t), before, "기록 수 그대로")
        await t.page.goBack()
        t.eq(new URL(t.page.url()).pathname, "/icon.svg", "뒤로는 목록 앞")
        // 페이지 이동은 쌓음
        await start(t)
        const b2 = await len(t)
        await t.$("@page-2").click()
        await urlHas(t, /page=2/)
        await t.wait(200)
        t.eq(await len(t), b2 + 1, "페이지는 한 칸")
        await t.page.goBack()
        await t.page.waitForURL((u) => !u.search.includes("page="))
        await t.page.waitForFunction(() =>
          /1\/4 페이지/.test(
            document.querySelector('[data-testid="count"]')?.textContent ?? ""
          )
        )
      },
    "05 60·70-17 앱이 push를 골라도 검색어는 replace": async (t) => {
      await fromBlank(t, "?history=push")
      const before = await len(t)
      await press(t, "status", "대기")
      await urlHas(t, /status=wait/)
      await t.wait(200)
      t.eq(await len(t), before + 1, "필터는 앱이 고른 push")
      await q(t).fill("원두")
      await urlHas(t, /q=원두/)
      await t.wait(200)
      t.eq(await len(t), before + 1, "검색어는 쌓지 않음")
    },
    "UC-101-06 한글 조합 — 조합 중에도 필드의 글로 0.3초 뒤 한 번 · 조합 끝의 같은 값은 다시 안 보냄":
      async (t) => {
        // 디바운스 300은 앱의 setTimeout — 쥔 시계로(실제 0.45초 뒤 한 번 읽으면 부하에서 알림 앞을 읽는다)
        await startHeld(t)
        await q(t).focus()
        if (t.engine === "chromium") {
          const cdp = await t.page.context().newCDPSession(t.page)
          for (const s of ["ㄱ", "가", "가나", "가낟", "가나다"])
            await cdp.send("Input.imeSetComposition", {
              text: s,
              selectionStart: s.length,
              selectionEnd: s.length,
            })
          t.eq(await q(t).inputValue(), "가나다", "조합 중 글")
          await t.tick(450)
          await instantIs(t, ["가나다"], "조합 중에도 한 번")
          await cdp.send("Input.insertText", { text: "가나다" })
        } else {
          await q(t).evaluate((x) =>
            x.dispatchEvent(
              new CompositionEvent("compositionstart", { bubbles: true })
            )
          )
          await q(t).fill("가나다")
          await t.tick(450)
          await instantIs(t, ["가나다"], "조합 중에도 한 번")
          await q(t).evaluate((x) =>
            x.dispatchEvent(
              new CompositionEvent("compositionend", {
                bubbles: true,
                data: "가나다",
              })
            )
          )
        }
        await t.tick(450)
        t.eq(await instant(t), ["가나다"], "조합 끝의 같은 값은 한 번")
      },
    "UC-101-07 「커피 」를 치고 바로 Enter — 기다리지 않고 한 번 · 빈칸 뗌 · 0.3초 뒤 또 안 나감":
      async (t) => {
        await start(t)
        await q(t).focus()
        await t.type("커피 ")
        await t.page.keyboard.press("Enter")
        t.eq(await instant(t), ["커피"], "바로 한 번")
        await urlHas(t, /q=커피$/)
        await t.wait(500)
        t.eq(await instant(t), ["커피"], "또 안 나감")
      },
    "UC-101-08 필드에 포커스가 있으면 밖 검색어가 덮지 않음 · 떠나 있으면 주소 값":
      async (t) => {
        await start(t)
        await t.$("@outside-q").click()
        await urlHas(t, /q=박스/)
        await t.page.waitForFunction(
          () => document.querySelector('[data-testid="q"]')?.value === "박스"
        )
        await start(t)
        await q(t).focus()
        await t.$("@outside-q").evaluate((b) => b.click())
        await urlHas(t, /q=박스/)
        await t.wait(300)
        t.eq(await q(t).inputValue(), "", "포커스 중 — 덮지 않음")
        t.ok(
          await t.page.evaluate(
            () =>
              document.activeElement ===
              document.querySelector('[data-testid="q"]')
          ),
          "포커스 그대로"
        )
      },
    "UC-101-09 하이드레이션 전에 친 「원두」 — 하이드레이션 직후 필드에 남고 그 값으로 검색":
      async (t) => {
        const release = await holdScripts(
          t,
          "/parts/list-query",
          '[data-testid="q"]'
        )
        await q(t).focus()
        await t.type("원두")
        await release()
        t.eq(await q(t).inputValue(), "원두", "글이 남음")
        await urlHas(t, /q=원두/)
      },
    "UC-101-10 받은 행이 전부면 브라우저에서 거름(서버 0) · 아니면 서버에 한 번":
      async (t) => {
        await start(t, "?status=done")
        const rsc = countRsc(t.page)
        await q(t).fill("원두")
        await t.page.waitForFunction(() =>
          /브라우저에서 거름/.test(
            document.querySelector('[data-testid="count"]')?.textContent ?? ""
          )
        )
        // 거른 글이 뜬 때 = 디바운스가 돌아 브라우저에서 거르기로 정한 때(서버로 보낸다면 같은 위치에서 나감) — 나간 요청이 끝난 뒤 센다
        await rsc.settled()
        t.eq(rsc.n, 0, "서버 요청 0")
        t.ok(!search(t).has("q"), "주소에 검색어 없음")
        const shown = await rows(t)
        t.ok(
          shown.length > 0 && shown.every((r) => /원두/.test(r)),
          `거른 행 ${shown}`
        )
        // 전부가 아님 — 서버
        await start(t)
        rsc.reset()
        await q(t).fill("원두")
        await urlHas(t, /q=원두/)
        // 고정 쉼(0.4초) 뒤 한 번 읽지 않고 — 받기가 나가 끝날 때까지(조건)
        await rsc.settled(1)
        t.eq(rsc.n, 1, "서버에 한 번")
      },
    "UC-101-13 자바스크립트 없이 검색 폼 — GET · keepFor가 다른 조건을 싣고 검색어 · 페이지는 뺌":
      Object.assign(
        async (t) => {
          // 하이드레이션 전: 자바스크립트 끔 — 서버 HTML · 브라우저 기본 동작을 검사한다
          await t.page.goto(
            `${t.base}/parts/list-query?status=ship&sort=name&page=2&q=old`
          )
          await q(t).fill("커피")
          await t.$("@submit").click()
          // 처음 주소에 이미 q=old — 보낸 뒤의 주소(검색어가 바뀐 것)를 기다린다(guardPage · ⑳)
          await t.page.waitForURL((u) => u.searchParams.get("q") === "커피")
          const s = search(t)
          t.eq(
            [s.get("status"), s.get("sort"), s.get("q"), s.has("page")],
            ["ship", "name", "커피", false],
            "보낸 값"
          )
          t.eq(s.getAll("q").length, 1, "검색어는 하나")
        },
        { context: { javaScriptEnabled: false } }
      ),
    "UC-101-13 검색 필드 종류 — 검색어가 있을 때만 다시 거름 · 필드만 바꾸면 주소 그대로":
      async (t) => {
        await start(t)
        await pick(t, "field", "주문번호").click()
        await t.wait(400)
        t.ok(!search(t).has("field"), "검색어 없으면 주소 그대로")
        await pick(t, "field", "전체").click()
        await q(t).fill("ORD-001")
        await urlHas(t, /q=ORD-001/)
        await pick(t, "field", "주문번호").click()
        await urlHas(t, /field=id/)
        t.eq(search(t).get("q"), "ORD-001", "같은 검색어로")
        await t.wait(400)
        t.eq(await instant(t), ["ORD-001"], "기다리던 질의를 다시 보내지 않음")
      },
    "05 60·70-17 늦게 온 앞 응답은 버림 — 마지막 조건의 화면": async (t) => {
      await start(t)
      let n = 0
      await t.page.route(/_rsc=/, async (route) => {
        const delay = n++ === 0 ? 1500 : 100
        await new Promise((r) => setTimeout(r, delay))
        await route.continue()
      })
      await press(t, "status", "대기")
      await t.wait(50)
      await press(t, "status", "완료")
      await urlHas(t, /status=done/)
      await t.wait(2000)
      t.eq(search(t).get("status"), "done", "주소")
      const shown = await rows(t)
      t.ok(
        shown.length === 6 && shown.every((r) => /완료/.test(r)),
        `행 ${shown.length}`
      )
    },
    "Esc · 지움 — Esc는 비우고 바로 · 다 지우면 0.3초 뒤 검색어가 빠짐": async (
      t
    ) => {
      // 디바운스 300을 쥔 시계로 — Esc 뒤에는 시계를 옮기지 않는다: 주소가 빠지면 디바운스가 아니라 「바로」다
      // (예전 상한 1초는 0.3초 뒤에 빠져도 통과해 바로와 디바운스를 가르지 못했다)
      await startHeld(t)
      await q(t).fill("원두")
      await t.tick(300)
      await urlHas(t, /q=원두/)
      await q(t).focus()
      await t.page.keyboard.press("Escape")
      t.eq(await q(t).inputValue(), "", "비움")
      await t.page.waitForURL((u) => !u.search.includes("q="), {
        timeout: WAIT_MS,
      })
      await q(t).fill("커피")
      await t.tick(300)
      await urlHas(t, /q=커피/)
      await q(t).fill("")
      await t.tick(300)
      await t.page.waitForURL((u) => !u.search.includes("q="), {
        timeout: WAIT_MS,
      })
      t.eq(
        await t.$("@instant-log").textContent(),
        "원두||커피|",
        "보낸 차례(빈 글 포함)"
      )
    },
    "새로고침 · 공유 주소에서 같은 화면": async (t) => {
      await start(t, "?status=ship&sort=name&page=2")
      const a = [await t.$("@count").textContent(), await rows(t)]
      await t.page.reload()
      await hydrated(t, '[data-testid="q"]')
      t.eq([await t.$("@count").textContent(), await rows(t)], a, "새로고침")
      const other = await t.page.context().newPage()
      // 하이드레이션 전 읽기: 서버가 그린 글 · 값만 읽는다(클릭 · 표시 없음)
      await other.goto(
        `${t.base}/parts/list-query?status=ship&sort=name&page=2`
      )
      t.eq(
        [
          await other.locator('[data-testid="count"]').textContent(),
          await other.locator('[data-testid="rows"] li').allInnerTexts(),
        ],
        a,
        "공유 주소"
      )
      await other.close()
    },
  },
}
