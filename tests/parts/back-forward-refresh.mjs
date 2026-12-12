// 103 BackForwardRefresh — 명세 70의 테스트 케이스 · UC-103 · 05 60·70-19
import { readdirSync, readFileSync, statSync } from "node:fs"
import path from "node:path"

import { countRsc } from "../behavior-lib.mjs"
import { hydrated } from "../overlay-lib.mjs"
import { WAIT_MS } from "../lib.mjs"
import { relPath } from "../../bin/platform.mjs"

const served = (t) => t.$("@served").textContent()
const step = (t) => t.$("@step").textContent()
const start = async (t) => {
  const rsc = countRsc(t.page)
  await t.open()
  await hydrated(t, '[data-testid="to-detail"]')
  return rsc
}
/** 상세로(push) — 서버에서 받은 번호가 바뀔 때까지 */
const toDetail = async (t) => {
  const before = await served(t)
  await t.$("@to-detail").click()
  await t.page.waitForURL(/step=detail$/)
  await t.page.waitForFunction(
    (b) => document.querySelector('[data-testid="served"]')?.textContent !== b,
    before
  )
}
/**
 * 돌아온 뒤 컴포넌트가 할 일을 끝낼 때까지 — <html data-kui-back-refresh>가 빠질 때(0.6초 창의 끝 · 호출한 refresh가 그려짐).
 * 실제 시간을 세지 않는다 — 예전 「1.2초 쉼」은 부하(앱 타이머가 밀림 · LATE_TIMERS 600)에서 창이 끝나기 전에 세어 실패였다(D8 후속).
 * 쥔 시계는 쓰지 않는다 — Playwright 가짜 시계가 performance를 덮어 getEntriesByType이 빈 목록이 되면 컴포넌트의 판단(Next가 스스로 받았나)이 바뀐다.
 * 표시가 빠진 뒤에는 컴포넌트가 더 요청하지 않는다 — 그때까지 나간 요청이 전부다(두 번 받음도 그 안에 보인다)
 */
const settled = (t) =>
  t.page.waitForFunction(
    () => !document.documentElement.hasAttribute("data-kui-back-refresh"),
    null,
    { timeout: WAIT_MS }
  )

export default {
  slug: "back-forward-refresh",
  tests: {
    "UC-103-01 캐시에 페이지가 있는 뒤로 — 그려진 뒤 refresh 한 번 · 새 값이 보임":
      async (t) => {
        const rsc = await start(t)
        const first = await served(t)
        await toDetail(t)
        rsc.reset()
        await t.page.goBack()
        await t.page.waitForURL(/back-forward-refresh$/)
        await t.page.waitForFunction(
          (f) => {
            const v = document.querySelector(
              '[data-testid="served"]'
            )?.textContent
            return v && v !== f
          },
          first,
          { timeout: WAIT_MS }
        )
        await settled(t)
        t.eq(rsc.n, 1, `서버 요청 한 번 ${rsc.list.join(" ")}`)
        t.eq(await step(t), "지금 화면: 목록", "목록")
        t.ok((await served(t)) !== first, "새로 받은 값")
      },
    "UC-103-02 캐시에 페이지가 없는 앞으로 · 뒤로 — 각각 한 번만(두 번 0)":
      async (t) => {
        const rsc = await start(t)
        await toDetail(t)
        await t.page.goBack()
        await t.page.waitForURL(/back-forward-refresh$/)
        await settled(t)
        // 앞의 refresh가 캐시를 비웠다 — 앞으로는 서버에서 새로 받는다
        rsc.reset()
        await t.page.goForward()
        await t.page.waitForURL(/step=detail$/)
        await settled(t)
        t.eq(rsc.n, 1, `앞으로 — 한 번 ${rsc.list.join(" ")}`)
        t.eq(await step(t), "지금 화면: 상세", "상세")
        rsc.reset()
        await t.page.goBack()
        await t.page.waitForURL(/back-forward-refresh$/)
        await settled(t)
        t.eq(rsc.n, 1, `다시 뒤로 — 한 번 ${rsc.list.join(" ")}`)
      },
    "UC-103-03 해시만 바뀐 뒤로 · 링크 · push · 조건 바꾸기에는 부르지 않음":
      async (t) => {
        const rsc = await start(t)
        rsc.reset()
        await t.$("@to-hash").click()
        await t.page.waitForURL(/#bfr-bottom$/)
        await t.page.goBack()
        await t.page.waitForURL(/back-forward-refresh$/)
        await settled(t)
        t.eq(rsc.n, 0, "해시 뒤로 — 0번")
        await t.page.evaluate(() => window.scrollTo(0, 0))
        rsc.reset()
        await toDetail(t)
        await settled(t)
        t.eq(rsc.n, 1, "링크(push) — 이동 한 번뿐")
        rsc.reset()
        await t.$("@filter").click()
        await t.page.waitForURL(/status=ship/)
        await settled(t)
        t.eq(rsc.n, 1, "조건 바꾸기(replace) — 이동 한 번뿐")
      },
    "UC-103-04 적던 글 · 스크롤 — 돌아와 새로 받아도 남음": async (t) => {
      const rsc = await start(t)
      await toDetail(t)
      await t.$("@bfr-memo").fill("경비실에 맡겨 주십시오")
      await t.page.evaluate(() => window.scrollTo(0, 400))
      await t.wait(100)
      const first = await served(t)
      rsc.reset()
      await t.page.goBack()
      await t.page.waitForURL(/back-forward-refresh$/)
      await t.page.goForward()
      await t.page.waitForURL(/step=detail$/)
      const y = await t.page.evaluate(() => Math.round(scrollY))
      await settled(t)
      t.ok(rsc.n >= 1, "새로 받음")
      t.ok((await served(t)) !== first, "서버 값이 새것")
      t.eq(
        await t.$("@bfr-memo").inputValue(),
        "경비실에 맡겨 주십시오",
        "적던 글"
      )
      t.eq(
        await t.page.evaluate(() => Math.round(scrollY)),
        y,
        "새로 받는 동안 스크롤 그대로"
      )
    },
    "UC-103-07 · 05-19 다른 사이트에 갔다가 뒤로(bfcache) — pageshow persisted에 한 번":
      async (t) => {
        await t.page.addInitScript(() => {
          window.addEventListener("pageshow", (e) => {
            if (e.persisted) window.__persisted = true
          })
        })
        const rsc = await start(t)
        const first = await served(t)
        await t.page.goto(`${t.base}/icon.svg`)
        rsc.reset()
        await t.page.goBack()
        await t.page.waitForURL(/back-forward-refresh$/)
        await hydrated(t, '[data-testid="to-detail"]')
        await settled(t)
        const persisted = await t.page.evaluate(
          () => window.__persisted === true
        )
        if (persisted) {
          t.eq(rsc.n, 1, "bfcache에서 살아나면 한 번 새로 받음")
          t.ok((await served(t)) !== first, "새 값")
        } else {
          // 이 엔진(Playwright)은 bfcache를 쓰지 않아 문서를 새로 받았다 — 새 문서는 이미 새 값
          t.ok((await served(t)) !== first, "새 문서의 새 값")
          t.eq(rsc.n, 0, "새 문서에서 refresh 0")
        }
      },
    "UC-103-06 next/* 는 kriedombu-ui/next 진입점에만": async (t) => {
      const root = path.resolve("components")
      const bad = []
      const walk = (d) => {
        for (const n of readdirSync(d)) {
          const p = path.join(d, n)
          if (statSync(p).isDirectory()) {
            if (n !== "next") walk(p)
          } else if (/\.(ts|tsx)$/.test(n)) {
            if (/from "next\//.test(readFileSync(p, "utf8")))
              bad.push(relPath(root, p))
          }
        }
      }
      walk(root)
      t.eq(bad, [], "next/*를 import하는 패키지 밖 파일")
      t.ok(
        !/BackForwardRefresh/.test(
          readFileSync(path.join(root, "behavior/index.ts"), "utf8")
        ),
        "본 진입점에 없음"
      )
    },
  },
}
