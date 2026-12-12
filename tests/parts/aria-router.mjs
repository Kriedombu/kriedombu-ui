// 100 AriaRouter · AppLink · RouteAnnouncer — 명세 70의 테스트 케이스 · UC-100 · 05 60·70-34
import { holdScripts } from "../behavior-lib.mjs"
import { ABSENT_MS, NEW_TAB_TIMEOUT, WAIT_MS } from "../lib.mjs"
import { gone, hydrated, settle } from "../overlay-lib.mjs"

const ASK = '[data-leave="screen"]'
const start = async (t) => {
  await t.open()
  await hydrated(t, '[data-testid="menu"]')
  await t.page.evaluate(() => (window.__same = 1))
}
const same = (t) => t.page.evaluate(() => window.__same === 1)
const atMark = (t) => t.page.waitForURL("**/parts/mark")
const menuItem = async (t, trigger, label) => {
  await t.$(`@${trigger}`).click()
  const item = t.page.getByRole("menuitem", { name: label })
  await item.waitFor()
  await item.click()
}

export default {
  slug: "aria-router",
  tests: {
    "UC-100-01 주소 있는 메뉴 항목 · 안쪽 글 링크 · 링크 버튼 — 앱 이동, 문서 새로 부름 0":
      async (t) => {
        for (const go of [
          (x) => menuItem(x, "menu", "표시 데모로"),
          (x) => x.$("@inner").click(),
          (x) => x.$("@button-link").click(),
        ]) {
          await start(t)
          await go(t)
          await atMark(t)
          await t.page.locator("h1").filter({ hasText: "Mark" }).waitFor()
          t.ok(await same(t), "같은 문서")
        }
      },
    "UC-100-02 적던 글이 있으면 메뉴 항목(누름이 클릭보다 먼저) · 링크에도 이탈 확인 · 화면 그대로":
      async (t) => {
        for (const go of [
          (x) => menuItem(x, "dirty-menu", "표시 데모로"),
          (x) => x.$("@dirty-link").click(),
        ]) {
          await start(t)
          await t.$("@router-memo").fill("문 앞에 놓아 주십시오")
          await t.wait(100)
          await go(t)
          await t.page
            .locator(ASK)
            .waitFor({ state: "visible", timeout: WAIT_MS })
          await settle(t)
          t.eq(new URL(t.page.url()).pathname, "/parts/aria-router", "그대로")
          t.eq(
            await t.$("@router-memo").inputValue(),
            "문 앞에 놓아 주십시오",
            "글 그대로"
          )
          await t.$(`${ASK} [data-slot="confirm-action"]`).click()
          await atMark(t)
          t.ok(await same(t), "떠나기는 앱 이동")
        }
      },
    "UC-100-10 고스트 클릭 — 누르면 사라지는 버튼의 둘째 누름은 아래 버튼에 닿지 않음 · 500ms 뒤 누름은 지나감 · 운영 체제가 따로 본 누름(클릭 수 1)은 사이가 0이어도 지나감 · 같은 버튼 두 번은 둘 다(결정 186)":
      async (t) => {
        // 지킴이(components/behavior/ghost-click.ts)는 DOM 사건 단계에서 듣는다 — 데모를 바꾸지 않고 네이티브 버튼 둘을 겹쳐 놓고 검사한다.
        // 쥔 시계라 두 클릭 사이 performance.now가 0 — 부하로 두 클릭 사이가 늘어도 같은 연속 클릭으로 갈린다(옛 패턴 아래 1번)
        await t.openHeld()
        await hydrated(t, '[data-testid="menu"]')
        await t.page.evaluate(() => {
          const at = (b, top) =>
            (b.style.cssText = `position:fixed;left:40px;top:${top}px;width:120px;height:40px;z-index:99`)
          const button = (id) => {
            const b = document.createElement("button")
            b.id = id
            b.textContent = id
            return b
          }
          window.__ghost = { under: 0, same: 0 }
          const under = button("ghost-under")
          at(under, 40)
          const top = button("ghost-top")
          at(top, 40)
          const same = button("ghost-same")
          at(same, 120)
          under.addEventListener("click", () => window.__ghost.under++)
          top.addEventListener("click", () => top.remove())
          same.addEventListener("click", () => window.__ghost.same++)
          document.body.append(under, top, same)
        })
        const press = async (y, clickCount) => {
          await t.page.mouse.move(100, y)
          await t.page.mouse.down({ clickCount })
          await t.page.mouse.up({ clickCount })
        }
        const got = () => t.page.evaluate(() => ({ ...window.__ghost }))
        await press(60, 1)
        t.eq(await t.page.locator("#ghost-top").count(), 0, "첫 누름이 지움")
        await press(60, 2)
        t.eq((await got()).under, 0, "둘째 누름은 아래 버튼에 닿지 않음")
        t.ok(
          await t.page.evaluate(
            () => document.activeElement?.id !== "ghost-under"
          ),
          "아래 버튼에 포커스 없음"
        )
        await t.tick(600)
        await press(60, 1)
        t.eq((await got()).under, 1, "500ms 뒤 누름은 지나감")
        // 같은 연속 클릭인가는 운영 체제의 클릭 수로 가른다 — 클릭 수 1이면 쥔 시계로 사이가 0이어도 따로 누른 한 번(옛 패턴 아래 1번)
        await t.tick(600)
        await t.page.evaluate(() => {
          const top = document.createElement("button")
          top.id = "ghost-top"
          top.textContent = "ghost-top"
          top.style.cssText =
            "position:fixed;left:40px;top:40px;width:120px;height:40px;z-index:99"
          top.addEventListener("click", () => top.remove())
          document.body.append(top)
        })
        await press(60, 1)
        t.eq(await t.page.locator("#ghost-top").count(), 0, "다시 지움")
        await press(60, 1)
        t.eq((await got()).under, 2, "클릭 수 1은 지나감")
        await t.tick(600)
        await t.dbl(t.page.locator("#ghost-same"))
        t.eq((await got()).same, 2, "같은 버튼 두 번은 둘 다")
      },
    "UC-100-09 이탈 확인 — 묻는 동안 · 「계속 입력」 뒤 내비게이션 진행 바(72)가 돌지 않음 · 떠나기는 그대로 앱 이동(W2 D2 100)":
      async (t) => {
        // 지연 주입 — 메뉴 패널이 닫히는 모션을 3초로(안내는 메뉴가 닫힌 뒤 · 최대 21프레임 뒤에 묻는다). 부하의 파이어폭스에서
        // 메뉴가 늦게 닫혀 누른 뒤 150ms가 지나 바가 먼저 떴다(21ms 깜박임 — 측정). 이 주입으로 그 늦음을 늘 만든다
        await t.page.addInitScript(() =>
          document.addEventListener("DOMContentLoaded", () => {
            const st = document.createElement("style")
            st.textContent =
              ".kui-menu-popover[data-exiting]{animation-duration:3s !important}"
            document.head.append(st)
          })
        )
        for (const [how, go] of [
          ["메뉴", (x) => menuItem(x, "dirty-menu", "표시 데모로")],
          ["링크", (x) => x.$("@dirty-link").click()],
        ]) {
          await start(t)
          await t.$("@router-memo").fill("문 앞에 놓아 주십시오")
          await t.wait(100)
          // 바가 붙고 떨어진 것을 페이지 안에서 적는다(누른 때부터)
          await t.page.evaluate(() => {
            const now = () =>
              Boolean(document.querySelector('[data-slot="nav-progress"]'))
            window.__bar = []
            window.__at = performance.now()
            let was = now()
            new MutationObserver(() => {
              if (now() === was) return
              was = now()
              window.__bar.push({
                on: was,
                at: performance.now() - window.__at,
              })
            }).observe(document.body, { childList: true, subtree: true })
          })
          await go(t)
          await t.page
            .locator(ASK)
            .waitFor({ state: "visible", timeout: WAIT_MS })
          await settle(t)
          // 바가 보이는 때(누른 뒤 150ms)를 넉넉히 지난 뒤 — 옛 패턴은 이때 바가 떠 15초 돌았다
          await t.page.waitForFunction(
            () => performance.now() - window.__at > 400
          )
          await t.$(`${ASK} [data-slot="confirm-cancel"]`).click()
          await gone(t, "confirm-dialog")
          await t.frames(10)
          t.eq(
            await t.page.evaluate(() => window.__bar),
            [],
            `${how} 진행 바 0번`
          )
          t.eq(
            await t.$('[data-slot="nav-progress-status"]').textContent(),
            "",
            `${how} 읽는 글 없음`
          )
          t.eq(
            new URL(t.page.url()).pathname,
            "/parts/aria-router",
            `${how} 그대로`
          )
          // 다시 누르고 떠나기 — 앱 이동
          await go(t)
          await t.page
            .locator(ASK)
            .waitFor({ state: "visible", timeout: WAIT_MS })
          await settle(t)
          await t.$(`${ASK} [data-slot="confirm-action"]`).click()
          await atMark(t)
          t.ok(await same(t), `${how} 떠나기는 앱 이동`)
        }
      },
    "UC-100-03 링크 컴포넌트를 주지 않은 앱 — 안쪽 링크가 <a>로 문서를 새로 부름":
      async (t) => {
        await start(t)
        await t.$("@plain").click()
        await atMark(t)
        await t.page.waitForLoadState("load")
        t.ok(!(await same(t)), "새 문서")
      },
    "UC-100-04 브라우저 언어가 영어여도 서버와 브라우저 모두 ko-KR · react-aria 글도 한국어":
      Object.assign(
        async (t) => {
          const html = await (
            await t.page.request.get(`${t.base}/parts/aria-router`, {
              headers: { "accept-language": "en-US,en" },
            })
          ).text()
          const server = [
            ...html.matchAll(/role="spinbutton"[^>]*aria-label="([^"]+)"/g),
          ]
            .map((m) => m[1])
            .concat(
              [
                ...html.matchAll(/aria-label="([^"]+)"[^>]*role="spinbutton"/g),
              ].map((m) => m[1])
            )
          await start(t)
          t.eq(
            await t.page.evaluate(() => navigator.language),
            "en-US",
            "브라우저 언어"
          )
          const client = await t.page
            .locator('[data-testid="date"] [role="spinbutton"]')
            .evaluateAll((a) => a.map((x) => x.getAttribute("aria-label")))
          t.ok(client.length >= 3, `세그먼트 ${client.length}`)
          t.ok(
            client.every((x) => !/year|month|day/i.test(x ?? "")),
            `영어 없음 ${client}`
          )
          t.ok(
            client.some((x) => /년/.test(x ?? "")),
            `한국어 세그먼트 ${client}`
          )
          t.ok(server.length >= 3, "서버 HTML의 세그먼트")
          t.eq(
            [...new Set(server)].sort(),
            [...new Set(client)].sort(),
            "서버 = 브라우저"
          )
        },
        { context: { locale: "en-US" } }
      ),
    "UC-100-06 Enter는 앱 이동 · 가운데 누름 · ⌘/Ctrl 누름은 새 탭(지금 화면 그대로)":
      async (t, { ctx }) => {
        await start(t)
        // 웹킷(Playwright)의 가운데 클릭은 지금 탭을 옮겨 버린다(브라우저 흉내 — 컴포넌트 밖) — 보조 키 클릭만 검사한다
        const hows =
          t.engine === "webkit" ? ["modifier"] : ["middle", "modifier"]
        for (const how of hows) {
          // 새 탭이 생길 때까지 — 시각 한도로 끊지 않는다(부하의 파이어폭스는 탭이 생기는 데 2-20초 · 36 UC-36-06에서 잼).
          // 웹킷(Playwright)은 보조 클릭의 새 탭을 만들지 않으므로 「안 생김」을 검사하는 그 엔진만 4초를 본다
          const tab = ctx
            .waitForEvent(
              "page",
              t.engine === "webkit"
                ? { timeout: ABSENT_MS }
                : { timeout: NEW_TAB_TIMEOUT }
            )
            .catch((e) => {
              if (t.engine === "webkit") return null
              throw e
            })
          if (how === "middle") await t.$("@inner").click({ button: "middle" })
          else await t.$("@inner").click({ modifiers: ["ControlOrMeta"] })
          const p = await tab
          // 웹킷(Playwright)은 보조 클릭의 새 탭을 만들지 않는다 — 앱 이동이 아니라는 것(지금 화면 · 같은 문서)만 검사한다
          if (p) {
            // 그 주소로 가기 시작할 때까지(다 받기는 검사하지 않음)
            await p.waitForURL(/\/parts\/mark$/, {
              waitUntil: "commit",
              timeout: NEW_TAB_TIMEOUT,
            })
            t.ok(/\/parts\/mark$/.test(p.url()), `${how} 새 탭 ${p.url()}`)
            await p.close()
          } else t.eq(t.engine, "webkit", `${how} 새 탭이 열리지 않음`)
          await t.wait(300)
          t.ok(await same(t), `${how} 같은 문서`)
          t.eq(
            new URL(t.page.url()).pathname,
            "/parts/aria-router",
            `${how} 지금 화면 그대로`
          )
        }
        await t.$("@inner").focus()
        await t.page.keyboard.press("Enter")
        await atMark(t)
        t.ok(await same(t), "Enter는 앱 이동")
      },
    "바깥 · 새 탭 링크는 <a> 그대로(앱 이동 아님)": async (t) => {
      await start(t)
      t.eq(await t.$("@new-tab").getAttribute("target"), "_blank", "새 탭")
      t.eq(
        await t.$("@out").getAttribute("href"),
        "https://example.com/",
        "바깥"
      )
    },
    "UC-100-07 · 05 60·70-34 이동 뒤 제목을 한 번 읽음 · 포커스를 옮기지 않음":
      async (t) => {
        await start(t)
        const live = t.page.locator('[data-slot="route-announcer"]')
        t.eq(await live.getAttribute("role"), "status", "라이브 리전")
        t.eq((await live.textContent()).trim(), "", "첫 렌더에는 읽지 않음")
        await t.$("@inner").click()
        await atMark(t)
        await t.page.waitForFunction(() =>
          document
            .querySelector('[data-slot="route-announcer"]')
            ?.textContent?.includes("Mark")
        )
        t.eq(
          (await live.textContent()).trim(),
          (await t.page.locator("h1").textContent()).trim(),
          "새 화면의 제목"
        )
        t.ok(
          await t.page.evaluate(() => document.activeElement?.tagName !== "H1"),
          "포커스는 제목으로 옮기지 않음"
        )
      },
    "UC-100-08 하이드레이션 전에 안쪽 링크를 누름 — 브라우저가 그 주소로 감":
      async (t) => {
        const release = await holdScripts(
          t,
          "/parts/aria-router",
          '[data-testid="inner"]'
        )
        await t.page.unrouteAll({ behavior: "ignoreErrors" })
        await t.$("@inner").click({ noWaitAfter: true })
        await atMark(t)
        await t.page.locator("h1").filter({ hasText: "Mark" }).waitFor()
        void release
      },
  },
}
