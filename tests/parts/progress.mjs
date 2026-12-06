// 72 NavProgress · ProgressBar · BusyNote — 명세 50의 시험 줄 · UC-72
import { axe } from "../axe.mjs"
import { WAIT_MS, busyBeside } from "../lib.mjs"
import { focusIsHeld } from "../overlay-lib.mjs"

const BAR = '[data-slot="nav-progress"]'
const STATUS = '[data-slot="nav-progress-status"]'

/** 막대가 나오고 사라진 때와 읽은 글을 쪽 안에서 적는다(누른 때부터 ms — 쥔 시계(t.openHeld)면 performance.now도 쥔 시각) */
const watch = (t) =>
  t.page.evaluate(
    ([bar, status]) => {
      window.__log = []
      window.__said = []
      let shown = false
      let said = ""
      let t0 = performance.now()
      document.addEventListener("click", () => (t0 = performance.now()), true)
      new MutationObserver(() => {
        const now = Boolean(document.querySelector(bar))
        if (now !== shown)
          window.__log.push([
            now ? "on" : "off",
            Math.round(performance.now() - t0),
          ])
        shown = now
        const s = document.querySelector(status)?.textContent ?? ""
        if (s && s !== said) window.__said.push(s)
        said = s
      }).observe(document.body, {
        subtree: true,
        childList: true,
        characterData: true,
      })
    },
    [BAR, STATUS]
  )
const log = (t) => t.page.evaluate(() => window.__log)
/**
 * 막대가 붙을 · 떨어질 때까지(조건). 쥔 시계에서는 타이머가 t.tick 안에서 돌고 그림은 그 뒤에 붙으므로 읽기 전에 기다린다
 * — 쥔 시각은 다음 t.tick까지 서 있어 적힌 때는 그 tick의 끝이다
 */
const barIs = (t, state) =>
  t.page.locator(BAR).waitFor({ state, timeout: WAIT_MS })
const said = (t) => t.page.evaluate(() => window.__said)
const bar = (t, id) =>
  t.$(`@${id}`).evaluate((el) => ({
    role: el.getAttribute("role"),
    now: el.getAttribute("aria-valuenow"),
    text: el.getAttribute("aria-valuetext"),
    name: document.getElementById(el.getAttribute("aria-labelledby"))
      ?.textContent,
  }))

export default [
  {
    slug: "progress",
    tests: {
      "0.1초 이동 — 막대 0번 · 읽기 0번": async (t) => {
        // 견본의 0.06초 이동 · 막대의 150ms 지연(setTimeout) — 쥔 시계로. 실제 시간이면 주 스레드가 0.15초 넘게 막힐 때 두 타이머가 한꺼번에 돌아 막대가 잠깐 뜬다
        await t.openHeld()
        await watch(t)
        await t.$("@fast").click()
        await t.tick(60)
        await t.page
          .locator('[data-testid="here"]', { hasText: "go=fast" })
          .waitFor({ timeout: WAIT_MS })
        await t.tick(740)
        t.eq(await t.$("@here").textContent(), "go=fast", "옮겨짐")
        t.eq([await log(t), await said(t)], [[], []], "보이지 않음")
      },
      "3초 이동 — 150ms 뒤 보이고 주소가 바뀌면 바로 사라짐 · 한 번 읽힘":
        async (t) => {
          // 막대의 150ms 지연 · 견본의 3초 이동(setTimeout) — 쥔 시계로. 실제 시간이면 부하에서 읽기가 3초를 넘겨 막대가 먼저 사라진다
          await t.openHeld({ theme: "web" })
          await watch(t)
          await t.$("@slow").click()
          await t.tick(150)
          await barIs(t, "attached")
          await t.tick(850)
          const s = await t.$(BAR).evaluate((el) => {
            const c = getComputedStyle(el)
            const b = el.getBoundingClientRect()
            const i = getComputedStyle(el.firstElementChild)
            return {
              box: [b.x, b.y, b.width, b.height],
              position: c.position,
              z: c.zIndex,
              hidden: el.getAttribute("aria-hidden"),
              events: c.pointerEvents,
              bar: i.animationDuration,
              width: Math.round((parseFloat(i.width) / b.width) * 100),
              print: el.hasAttribute("data-print-hide"),
            }
          })
          t.eq(
            s,
            {
              box: [0, 0, 1280, 4],
              position: "fixed",
              z: "50",
              hidden: "true",
              events: "none",
              bar: "1.1s",
              width: 33,
              print: true,
            },
            "막대"
          )
          t.eq(
            await t.css(BAR, "background-color"),
            await t.token(BAR, "lite"),
            "바탕"
          )
          t.eq(
            await t.css(".kui-nav-progress-bar", "background-color"),
            await t.token(BAR, "foreground"),
            "막대 색"
          )
          await t.tick(2000)
          await barIs(t, "detached")
          const l = await log(t)
          t.eq(
            l.map((x) => x[0]),
            ["on", "off"],
            "한 번 나왔다 사라짐"
          )
          t.near(l[0][1], 150, 120, "150ms 뒤")
          t.near(l[1][1], 3000, 250, "주소가 바뀌면 바로")
          t.eq(await said(t), ["페이지를 불러오는 중입니다"], "한 번 읽힘")
          t.eq(
            await t.$(STATUS).getAttribute("role"),
            "status",
            "늘 있는 status"
          )
        },
      "응답 없는 이동 — 15초 뒤 거둠": async (t) => {
        // 막대의 15초 거둠(setTimeout) — 쥔 시계로(실제 14 · 15.8초 쉼은 부하에서 늦은 타이머에 15.6초가 됐다)
        await t.openHeld()
        await watch(t)
        await t.$("@never").click()
        await t.tick(150)
        await barIs(t, "attached")
        await t.tick(13850)
        t.eq((await log(t)).length, 1, "14초에는 보임")
        await t.tick(1000)
        await barIs(t, "detached")
        const l = await log(t)
        t.eq(l.at(-1)[0], "off", "사라짐")
        t.near(l.at(-1)[1], 15000, 300, "누른 때부터 15초")
      },
      "도는 중 다른 링크 — 시간을 다시 세고 깜박이지 않음": async (t) => {
        // 막대의 15초 거둠(setTimeout) — 쥔 시계로
        await t.openHeld()
        await watch(t)
        await t.$("@never").click()
        await t.tick(150)
        await barIs(t, "attached")
        await t.tick(5850)
        await t.$("@other").click()
        await t.tick(10500)
        t.eq(
          (await log(t)).map((x) => x[0]),
          ["on"],
          "처음 누른 뒤 16초에도 보임"
        )
        await t.tick(4500)
        await barIs(t, "detached")
        const l = await log(t)
        t.eq(
          l.map((x) => x[0]),
          ["on", "off"],
          "거둠"
        )
        t.near(l[1][1], 15000, 300, "다시 누른 때부터 15초")
      },
      "새 탭 · 내려받기 · 같은 주소 · 해시 · 바깥 · 보조 키 — 0번": async (
        t
      ) => {
        await t.open()
        await watch(t)
        await t.page.evaluate(() =>
          document.addEventListener("click", (e) => {
            if (e.target.closest("a")) e.preventDefault()
          })
        )
        const links = t.page.locator('[data-testid="skip"] a')
        const n = await links.count()
        for (let i = 0; i < n; i++) {
          await links.nth(i).evaluate((el) => el.click())
          await t.wait(350)
        }
        for (const key of ["ctrlKey", "metaKey", "shiftKey", "altKey"]) {
          await t.$("@never").evaluate((el, k) => {
            el.dispatchEvent(
              new MouseEvent("click", {
                bubbles: true,
                cancelable: true,
                [k]: true,
              })
            )
          }, key)
          await t.wait(250)
        }
        t.eq([await log(t), await said(t)], [[], []], "0번")
      },
      "진짜 이동(앱 링크) — 기다리는 동안 보이고 도착하면 사라짐": async (
        t
      ) => {
        // 미리 불러오기까지 붙잡아 서버를 기다리게 한다 — 막대를 읽은 뒤 놓는다(실제 1.5초 늦춤은 부하에서 읽기보다 먼저 풀려 도착했다)
        let answer
        const held = new Promise((r) => (answer = r))
        await t.page.route("**/*_rsc=*", async (r) => {
          await held
          await r.continue().catch(() => {})
        })
        // 막대의 150ms 지연(setTimeout) — 쥔 시계로(실제 0.7초 쉼은 늦은 타이머에 막대가 아직 없었다)
        await t.openHeld()
        await watch(t)
        await t.$("@real").click()
        await t.tick(700)
        await barIs(t, "attached")
        t.eq((await log(t)).length, 1, "보임")
        answer()
        await t.page.waitForURL("**/parts/mark")
        await t.wait(400)
        t.eq(await t.page.locator(BAR).count(), 0, "사라짐")
      },
      "뒤로 가기 — 주소가 바뀐 바로 뒤(그림 전)에 뒤로 · 막대가 남지 않음":
        async (t) => {
          // 느린 기계에서 주소가 바뀐 그림이 그려지기 전에 뒤로 가면 currentKey가 누르기 전 값 그대로다(웹킷은 둘이 한 번에 그려짐) —
          // 스팀덱 리눅스 웹킷에서 막대가 15초 돌았다(2026-12-03). 그 늦음을 주입한다: 주소가 바뀐 그 타이머 안에서 뒤로
          // 관찰 둘째(스팀덱 firefox 30벌 중 5 — 기록에 pop만 있고 url · here 없음 = 견본의 pushState를 Next가 그리기 전에 popstate):
          // 창의 popstate 듣개마다 돈 때(popL · 듣개 몸 앞 40자 — NavProgress onPop이 도는가) · 주소 쓰기(push · replace — Next가 뒤로 뒤에 주소를 다시 쓰는가)
          await t.page.addInitScript(() => {
            window.__trace = []
            window.__clickAt = 0
            // 관찰 셋째(고침 실험 8c00a48 뒤에도 firefox 30벌 중 2): React가 그릴(커밋) 때마다 NavProgress 훅의 막대 상태(link · list의 go)가
            // 바뀌면 적는다 — 개발 도구 훅(React가 커밋마다 부름)으로. 상태 칸 div(data-slot nav-progress-status)의 부모 섬유가 NavProgress
            const find = (f) => {
              for (let n = f; n; n = n.child ?? null) {
                for (let c = n; c; c = c.sibling) {
                  if (c.memoizedProps?.["data-slot"] === "nav-progress-status")
                    return c.return
                  const got = c.child && find(c.child)
                  if (got) return got
                }
                return null
              }
              return null
            }
            let last = ""
            window.__REACT_DEVTOOLS_GLOBAL_HOOK__ = {
              supportsFiber: true,
              renderers: new Map(),
              inject: () => 1,
              checkDCE() {},
              onScheduleFiberRoot() {},
              onCommitFiberUnmount() {},
              onPostCommitFiberRoot() {},
              onCommitFiberRoot(_, root) {
                window.__kuiRoot = root
                if (!window.__clickAt) return
                const np = find(root.current)
                const goes = []
                for (let h = np?.memoizedState; h; h = h.next) {
                  const v = h.memoizedState
                  if (v && typeof v === "object" && "go" in v)
                    goes.push(v.go ? `${v.go.run}:${v.go.again}` : "-")
                }
                const now = goes.join("/") || "없음"
                if (now !== last) window.__trace.push(["commit", at(), now])
                last = now
              },
            }
            const at = () => Math.round(performance.now() - window.__clickAt)
            const add = EventTarget.prototype.addEventListener
            const remove = EventTarget.prototype.removeEventListener
            EventTarget.prototype.addEventListener = function (type, fn, o) {
              if (
                this === window &&
                type === "popstate" &&
                typeof fn === "function"
              ) {
                const name = fn.toString().replace(/\s+/g, " ").slice(0, 40)
                fn.__kuiW ??= function (e) {
                  window.__trace.push(["popL", at(), name])
                  return fn.call(this, e)
                }
                return add.call(this, type, fn.__kuiW, o)
              }
              return add.call(this, type, fn, o)
            }
            EventTarget.prototype.removeEventListener = function (type, fn, o) {
              return remove.call(this, type, fn?.__kuiW ?? fn, o)
            }
          })
          await t.open()
          await watch(t)
          // 관찰(스팀덱 firefox 한 번 15초 · 맥 firefox 부하 15벌 0 · 2026-12-06 — 원인 확인 못 함): popstate · 주소 · 「여기」 글이 바뀐 때(누른 때부터 ms)
          await t.page.evaluate(() => {
            const at = () => Math.round(performance.now() - window.__clickAt)
            for (const k of ["pushState", "replaceState"]) {
              const real = history[k]
              history[k] = function (data, u, url) {
                window.__trace.push([
                  k,
                  at(),
                  String(url ?? ""),
                  Boolean(data?.__NA),
                ])
                return real.call(this, data, u, url)
              }
            }
            document.addEventListener(
              "click",
              () => (window.__clickAt = performance.now()),
              true
            )
            addEventListener("popstate", () =>
              window.__trace.push(["pop", at(), location.search])
            )
            let url = location.href
            const here = document.querySelector('[data-testid="here"]')
            new MutationObserver(() => {
              if (location.href !== url)
                window.__trace.push(["url", at(), location.search])
              url = location.href
              window.__trace.push(["here", at(), here.textContent])
            }).observe(here, {
              childList: true,
              subtree: true,
              characterData: true,
            })
          })
          await t.$("@slow").click()
          await t.page.evaluate(
            () =>
              new Promise((r) => {
                const id = setInterval(() => {
                  if (!location.search.includes("go=slow")) return
                  clearInterval(id)
                  history.back()
                  r()
                }, 0)
              })
          )
          // 관찰 넷째(스팀덱 셋째: 지움은 상태에 들었는데 15초 거둠의 다른 갱신까지 커밋이 없음): 뒤로 300ms 뒤 React 뿌리 — 차선(대기 · 멈춤 · 핑 · 얽힘)
          // · 예약된 일 · 대기 커밋. 멈춘 그림(데이터 기다림)인지 대기 커밋(자원 기다림)인지 가른다
          await t.page.evaluate(
            () =>
              new Promise((r) =>
                setTimeout(() => {
                  const x = window.__kuiRoot
                  const b = (n) => (n >>> 0).toString(2)
                  window.__trace.push([
                    "root",
                    Math.round(performance.now() - window.__clickAt),
                    x
                      ? {
                          pending: b(x.pendingLanes),
                          suspended: b(x.suspendedLanes),
                          pinged: b(x.pingedLanes),
                          entangled: b(x.entangledLanes),
                          callback: Boolean(x.callbackNode),
                          priority: x.callbackPriority,
                          cancelCommit: Boolean(x.cancelPendingCommit),
                          timeout: x.timeoutHandle,
                        }
                      : "없음",
                  ])
                  r()
                }, 300)
              )
          )
          // 막대가 떨어질 때까지(조건) — 옛 꼴은 15초 거둠에야 떨어진다. 그래서 떨어진 때(누른 때부터)를 본다: 3초 이동 + 그림 몇 백 ms
          await barIs(t, "detached")
          // 막대는 주소가 바뀐 그림에서 떨어지고 뒤로 가기는 그 뒤에 닿는다(파이어폭스는 history.back이 비동기 — 관찰 3012 → 3022ms) — 돌아옴은 조건으로
          await t.page.waitForFunction(
            () =>
              document.querySelector('[data-testid="here"]').textContent ===
              "처음",
            null,
            { timeout: WAIT_MS }
          )
          const l = await log(t)
          t.eq(l.map((x) => x[0]).at(-1), "off", "마지막은 꺼짐")
          const late = l.at(-1)[1] >= 10_000
          if (late)
            console.log(
              `관찰 progress 뒤로 — 막대 ${JSON.stringify(l)} · ${JSON.stringify(await t.page.evaluate(() => window.__trace))}`
            )
          t.ok(
            !late,
            `15초 거둠 전에 꺼짐(${l.at(-1)[1]}ms)${late ? ` · ${JSON.stringify(await t.page.evaluate(() => window.__trace))}` : ""}`
          )
        },
      "뒤로 가기 — 막대가 돌지도 남지도 않음": async (t) => {
        await t.open()
        await t.$("@slow").click()
        await t.page.waitForURL("**?go=slow")
        await watch(t)
        await t.page.evaluate(() => history.back())
        await t.wait(1500)
        t.eq(await t.$("@here").textContent(), "처음", "돌아옴")
        t.eq([await log(t), await said(t)], [[], []], "0번")
      },
      "useNavBusy — 같은 막대가 보였다 사라짐": async (t) => {
        // 막대의 150ms 지연 · 견본의 0.9초 바쁨(setTimeout) — 쥔 시계로
        await t.openHeld()
        await watch(t)
        await t.$("@list").click()
        await t.tick(150)
        await barIs(t, "attached")
        await t.tick(750)
        await barIs(t, "detached")
        const l = await log(t)
        t.eq(
          l.map((x) => x[0]),
          ["on", "off"],
          "나왔다 사라짐"
        )
        t.near(l[0][1], 150, 120, "150ms 뒤")
        t.near(l[1][1], 900, 200, "끝나면 바로")
        t.eq(await said(t), ["페이지를 불러오는 중입니다"], "한 번 읽힘")
      },
      "useNavBusy — 응답이 없으면 15초 뒤 거둠": async (t) => {
        // 막대의 15초 거둠(setTimeout) — 쥔 시계로
        await t.openHeld()
        await watch(t)
        await t.$("@stuck").click()
        await t.tick(150)
        await barIs(t, "attached")
        await t.tick(14850)
        await barIs(t, "detached")
        const l = await log(t)
        t.eq(
          l.map((x) => x[0]),
          ["on", "off"],
          "나왔다 거둠"
        )
        t.near(l[1][1], 15000, 300, "15초")
      },
      "막대가 도는 동안 창을 열고 닫음 — 초점을 빼앗지 않음": async (t) => {
        // 막대의 150ms 지연(setTimeout) — 쥔 시계로(실제 0.4초 쉼은 늦은 타이머에 막대가 아직 없었다). 창의 초점 옮김(rAF)도 쥔 시계 안
        await t.openHeld()
        await t.$("@never").click()
        await t.tick(400)
        await barIs(t, "attached")
        await t.$("@pop").click()
        await t.page.locator('[data-slot="popover"]').waitFor()
        await t.tick(100)
        t.eq(await t.page.locator(BAR).count(), 1, "막대")
        t.ok(
          await t.page.evaluate(() =>
            Boolean(document.activeElement.closest('[data-slot="popover"]'))
          ),
          "초점은 창"
        )
        await t.page.keyboard.press("Escape")
        await t.tick(300)
        await focusIsHeld(t, "pop", "연 단추로")
      },
      "움직임 줄이기 — 온 폭 · 흐림 0.6 · 멈춤": Object.assign(
        async (t) => {
          await t.open()
          await t.$("@never").click()
          await t.wait(400)
          t.eq(
            await t.$(".kui-nav-progress-bar").evaluate((el) => {
              const c = getComputedStyle(el)
              return [
                c.animationName,
                c.opacity,
                el.getBoundingClientRect().width ===
                  el.parentElement.getBoundingClientRect().width,
              ]
            }),
            ["none", "0.6", true],
            "이동 막대"
          )
          t.eq(
            await t.css(
              '[data-testid="unknown"] .kui-progress-fill',
              "animation-name"
            ),
            "none",
            "정해지지 않은 막대"
          )
        },
        { context: { reducedMotion: "reduce" } }
      ),
      "진행 막대 — 역할 · 이름 · 값 · 퍼센트 · 앱의 값 글 · 자른 값": async (
        t
      ) => {
        await t.open({ theme: "web" })
        for (const v of [0, 1, 60, 99, 100])
          t.eq(
            await bar(t, `v-${v}`),
            {
              role: "progressbar",
              now: String(v),
              text: `${v}%`,
              name: "송장.pdf 올리는 중",
            },
            `${v}`
          )
        t.eq(
          await bar(t, "text"),
          {
            role: "progressbar",
            now: "3",
            text: "3 / 8개",
            name: "명세서.xlsx 올리는 중",
          },
          "앱의 글"
        )
        for (const [id, now, text] of [
          ["over", "100", "100%"],
          ["minus", "0", "0%"],
        ]) {
          const b = await bar(t, id)
          t.eq([b.now, b.text], [now, text], id)
        }
        const f = '[data-testid="v-60"] .kui-progress-fill'
        t.eq(
          await t.css(f, "background-color"),
          await t.token("@v-60", "action"),
          "채움"
        )
        t.eq(
          (await t.rect('[data-testid="v-60"] .kui-progress-track')).h,
          8,
          "높이 8"
        )
        t.eq(
          (await t.rect('[data-testid="row"] .kui-progress-track')).h,
          4,
          "줄 안 4"
        )
        t.near(
          (await t.rect(f)).w,
          (await t.rect('[data-testid="v-60"] .kui-progress-track')).w * 0.6,
          1,
          "60%"
        )
      },
      "정해지지 않음 — 흐르고 값 속성이 없음": async (t) => {
        await t.open()
        const b = await bar(t, "unknown")
        t.eq([b.role, b.now, b.text], ["progressbar", null, null], "값 없음")
        t.eq(b.name, "내보내는 중", "이름")
        const x = () =>
          t
            .$('[data-testid="unknown"] .kui-progress-fill')
            .evaluate((el) => el.getBoundingClientRect().x)
        const a = await x()
        await t.wait(300)
        t.ok((await x()) !== a, "흐름")
        t.eq(
          await t.page
            .locator('[data-testid="unknown"] .kui-progress-value')
            .count(),
          0,
          "값 글 없음"
        )
      },
      "이름 감춤 — 안 보이되 읽힘 · 초점 없음": async (t) => {
        await t.open()
        t.eq((await bar(t, "hidden")).name, "숨은 이름", "이름")
        t.ok(
          (await t.rect('[data-testid="hidden"] .kui-sr-only')).w <= 1,
          "안 보임"
        )
        t.eq(
          await t.page
            .locator('[data-slot="progress-bar"], [data-slot="progress-bar"] *')
            .evaluateAll((a) => a.filter((x) => x.tabIndex >= 0).length),
          0,
          "Tab"
        )
      },
      "BusyNote — 글 · 도는 표시 16 · 단계가 바뀔 때만 읽힘 · 시간은 장식":
        async (t) => {
          await t.open({ theme: "web" })
          const s = '[data-testid="busy"]'
          t.ok(
            /2단계 가운데 1단계 · \d+초 지남/.test(await t.$(s).innerText()),
            "글"
          )
          t.eq(
            await t.page.locator(`${s} [role="status"]`).count(),
            1,
            "status 하나"
          )
          t.eq(
            await t.$(`${s} .kui-busy-note-time`).getAttribute("aria-hidden"),
            "true",
            "시간은 장식"
          )
          const dot = await t.rect(`${s} .kui-busy-dot`)
          t.eq([dot.w, dot.h], [16, 16], "도는 표시")
          t.eq(
            await t.css(`${s} .kui-busy-note-title`, "font-size"),
            "14px",
            "--b"
          )
          t.eq(
            await t.css(`${s} .kui-busy-note-note`, "font-size"),
            "12px",
            "--x"
          )
          t.eq(
            await t.css(`${s} .kui-busy-note-note`, "color"),
            await t.token(s, "muted"),
            "보조 글"
          )
          // 읽히는 글(장식 밖)의 바뀜만 센다
          await t.page.evaluate(() => {
            window.__read = 0
            new MutationObserver((m) => {
              for (const x of m)
                if (!x.target.parentElement?.closest('[aria-hidden="true"]'))
                  window.__read++
            }).observe(
              document.querySelector('[data-testid="busy"] [role="status"]'),
              { subtree: true, childList: true, characterData: true }
            )
          })
          await t.wait(3300)
          t.eq(await t.page.evaluate(() => window.__read), 0, "초마다 안 읽힘")
          await t.$("@next-step").click()
          await t.wait(100)
          t.eq(
            await t.page.evaluate(() => window.__read),
            1,
            "단계가 바뀌면 한 번"
          )
          t.ok(
            !/Loading/.test(await t.$(s).ariaSnapshot()),
            "영어 Loading 없음"
          )
        },
      "중단 단추 — spinnerPlacement end면 「중단하는 중」 뒤에 도는 표시(W2 D2 1)":
        async (t) => {
          await t.open()
          const b = '[data-testid="busy-end"] button'
          await t.$(b).click()
          await busyBeside(t, b, "중단하는 중 end", "end")
        },
      "BusyNote 중단 — 두 번 눌러도 한 번 · 중단하는 중 · 없으면 단추 없음":
        async (t) => {
          await t.open()
          const b = t.$('[data-testid="busy"] button')
          t.eq((await b.innerText()).trim().split("\n")[0], "중단", "글")
          const w = (await t.rect('[data-testid="busy"] button')).w
          await t.dbl(b)
          await b.click({ force: true })
          t.eq(await t.$("@aborts").textContent(), "1", "한 번")
          t.ok(/중단하는 중/.test(await b.ariaSnapshot()), "중단하는 중")
          t.eq((await t.rect('[data-testid="busy"] button')).w, w, "폭")
          await busyBeside(t, '[data-testid="busy"] button', "중단하는 중")
          t.eq(
            await t.page.locator('[data-testid="busy-only"] button').count(),
            0,
            "없음"
          )
        },
      "긴 글 — 320 · 360에서 넘침 0": async (t) => {
        for (const w of [320, 360]) {
          await t.page.setViewportSize({ width: w, height: 800 })
          await t.open()
          t.eq(await t.overflow(), 0, `${w} 넘침`)
          for (const k of ["ko", "en"]) {
            const l = await t.rect(`[data-testid="${k}"] .kui-progress-label`)
            const v = await t.rect(`[data-testid="${k}"] .kui-progress-value`)
            t.ok(l.right <= v.x + 0.5, `${w} ${k}`)
          }
        }
      },
      "axe — 막대가 도는 동안 네 테마": async (t) => {
        if (t.engine !== "chromium") return
        for (const theme of ["web", "admin"])
          for (const mode of ["light", "dark"]) {
            await t.page.emulateMedia({ colorScheme: mode })
            await t.open({ theme, mode })
            await t.$("@never").click()
            await t.wait(400)
            t.eq(await axe(t.page), "", `${theme} ${mode}`)
          }
      },
      "강제 색 — 채움이 보임": Object.assign(
        async (t) => {
          if (t.engine !== "chromium") return
          await t.open()
          await t.$("@never").click()
          await t.wait(400)
          t.ok(
            (await t.css(".kui-nav-progress-bar", "background-color")) !==
              (await t.css(BAR, "background-color")),
            "이동 막대"
          )
          t.ok(
            (await t.css(
              '[data-testid="v-60"] .kui-progress-fill',
              "background-color"
            )) !==
              (await t.css(
                '[data-testid="v-60"] .kui-progress-track',
                "background-color"
              )),
            "진행 막대"
          )
          t.eq(
            await t.css(
              '[data-testid="v-60"] .kui-progress-track',
              "border-top-width"
            ),
            "1px",
            "테두리"
          )
        },
        { context: { forcedColors: "active" } }
      ),
    },
  },
]
