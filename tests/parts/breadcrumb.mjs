// 76 Breadcrumb · SetCrumb — 명세 60의 테스트 케이스 · UC-76
import { spawnSync } from "node:child_process"
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs"
import os from "node:os"
import path from "node:path"

import { axe } from "../axe.mjs"
import { WAIT_MS } from "../lib.mjs"

const tab = (t, shift = "") =>
  t.page.keyboard.press(`${shift}${t.engine === "webkit" ? "Alt+Tab" : "Tab"}`)
const crumbs = (t, id) =>
  t
    .$(id)
    .locator(".breadcrumbs__link")
    .evaluateAll((a) =>
      a.map((x) => ({
        tag: x.tagName,
        text: x.textContent,
        current: x.getAttribute("aria-current"),
        w: x.getBoundingClientRect().width,
        h: x.getBoundingClientRect().height,
      }))
    )

/** @set 상단 바의 마지막 항목이 그 글이 될 때까지(5초) — 끝내 다르면 그때 글로 실패 */
async function setLast(t, want) {
  const sel = '[data-testid="set"] [aria-current="page"]'
  await t.page
    .waitForFunction(
      ([s, w]) => document.querySelector(s)?.textContent === w,
      [sel, want],
      { timeout: WAIT_MS }
    )
    .catch(() => {})
  t.eq(await t.page.locator(sel).textContent(), want, `마지막 항목 ${want}`)
}

export default {
  slug: "breadcrumb",
  tests: {
    "page — nav와 목록의 이름이 「현재 위치」(영어 Breadcrumbs 0) · 마지막은 링크가 아니고 aria-current":
      async (t) => {
        await t.open()
        t.eq(await t.$("@page").getAttribute("aria-label"), "현재 위치", "nav")
        // 이름은 nav 하나에만 — 목록에도 달면 「현재 위치」를 두 번 듣는다(결정 174 C3)
        t.eq(
          await t.$('[data-testid="page"] ol').getAttribute("aria-label"),
          null,
          "목록 이름 없음"
        )
        t.ok(
          !/Breadcrumbs/.test(await t.page.locator("main").ariaSnapshot()),
          "영어 이름 없음"
        )
        const c = await crumbs(t, "@page")
        t.eq(
          c.map((x) => x.tag),
          ["A", "A", "SPAN"],
          "링크 · 링크 · 글"
        )
        t.eq(
          c.map((x) => x.current),
          [null, null, "page"],
          "aria-current"
        )
        t.eq(
          await t.page.locator('[data-testid="page"] [aria-current]').count(),
          1,
          "지금 하나"
        )
      },
    "page — --x 보조 텍스트 · 사이 8 · 구분 14 · 줄바꿈 · 지금은 본문색":
      async (t) => {
        for (const [d, fs] of [
          ["compact", "12px"],
          ["roomy", "14px"],
        ]) {
          await t.open({ density: d })
          const a = '[data-testid="page"] .breadcrumbs__link >> nth=0'
          t.eq(await t.css(a, "font-size"), fs, `${d} 글`)
          t.eq(
            await t.css(a, "color"),
            await t.token("@page", "muted"),
            `${d} 색`
          )
          t.eq(
            await t.css('[data-testid="page"] ol', "column-gap"),
            "8px",
            "사이"
          )
          t.eq(
            await t.css('[data-testid="page"] ol', "flex-wrap"),
            "wrap",
            "줄바꿈"
          )
          const sep = await t.rect(
            '[data-testid="page"] [data-slot="breadcrumbs-separator"]'
          )
          t.eq([sep.w, sep.h], [14, 14], "구분 아이콘")
          t.eq(
            await t.css('[data-testid="page"] [aria-current="page"]', "color"),
            await t.token("@page", "foreground"),
            "지금"
          )
        }
      },
    "bar — --b · 사이 6 · 구분 12 · 칸 24 × 24 · 지금 본문색 600 · 줄바꿈 없음":
      async (t) => {
        for (const [d, fs] of [
          ["compact", "14px"],
          ["roomy", "16px"],
        ]) {
          await t.open({ density: d })
          // 바쁜 기계의 웹킷은 하이드레이션 직후 한 번 너비 0으로 측정할 때가 있다 — 그려질 때까지 기다린 뒤 측정한다
          await t.page.waitForFunction(
            () =>
              document
                .querySelector('[data-testid="bar28"] .breadcrumbs__link')
                ?.getBoundingClientRect().width > 0,
            null,
            { timeout: WAIT_MS }
          )
          const c = await crumbs(t, "@bar28")
          t.ok(
            c.every((x) => x.w >= 24 && x.h >= 24),
            `${d} 24 ${JSON.stringify(c)}`
          )
          const cur = '[data-testid="bar28"] [aria-current="page"]'
          t.eq(await t.css(cur, "font-size"), fs, `${d} 글`)
          t.eq(await t.css(cur, "font-weight"), "600", "굵기")
          t.eq(
            await t.css(cur, "color"),
            await t.token("@bar28", "foreground"),
            "색"
          )
          t.eq(
            await t.css('[data-testid="bar28"] ol', "column-gap"),
            "6px",
            "사이"
          )
          t.eq(
            await t.css('[data-testid="bar28"] ol', "flex-wrap"),
            "nowrap",
            "줄바꿈"
          )
          const sep = await t.rect(
            '[data-testid="bar28"] [data-slot="breadcrumbs-separator"]'
          )
          t.eq([sep.w, sep.h], [12, 12], "구분")
        }
      },
    "bar — 28자는 그대로 · 29자는 28자 + 「…」": async (t) => {
      await t.open()
      const a = await crumbs(t, "@bar28")
      const b = await crumbs(t, "@bar29")
      t.eq([...a[2].text].length, 28, "28자")
      t.ok(!a[2].text.endsWith("…"), "28자는 자르지 않음")
      t.eq([...b[2].text].length, 29, "28 + …")
      t.ok(b[2].text.endsWith("…"), "29자는 …")
      t.eq(b[2].text.slice(0, 28), a[2].text, "앞 28자 그대로")
    },
    "bar — 360 · 320에서 넘침 0 · 앞 항목은 24 아래로 줄지 않고 마지막 항목만 말줄임":
      async (t) => {
        for (const vw of [360, 320]) {
          await t.page.setViewportSize({ width: vw, height: 800 })
          await t.open()
          t.eq(await t.overflow(), 0, `${vw} 넘침`)
        }
        await t.page.setViewportSize({ width: 1280, height: 800 })
        await t.open()
        for (const w of [360, 320]) {
          const c = await crumbs(t, `@bar-${w}`)
          t.ok(c[0].w >= 24 && c[1].w >= 24, `${w} 앞 항목 ${c[0].w} ${c[1].w}`)
          const box = await t.rect(`@bar-${w}`)
          t.ok(box.w <= w + 0.5, `${w} 너비 ${box.w}`)
          const last = await t
            .$(`[data-testid="bar-${w}"] .kui-crumb-text >> nth=2`)
            .evaluate((el) => [
              el.scrollWidth > el.clientWidth,
              getComputedStyle(el).textOverflow,
            ])
          t.eq(last, [true, "ellipsis"], `${w} 마지막 항목 말줄임`)
        }
      },
    "SetCrumb — 붙이면 마지막 항목이 그 글, 떼면 원래 글": async (t) => {
      await t.open()
      const last = () =>
        t.$('[data-testid="set"] [aria-current="page"]').textContent()
      t.eq(await last(), "상세", "처음")
      await t.$("@toggle").click()
      await t.page.waitForFunction(
        () =>
          document.querySelector('[data-testid="set"] [aria-current="page"]')
            ?.textContent === "A-012 한빛식품"
      )
      await t.$("@toggle").click()
      await t.page.waitForFunction(
        () =>
          document.querySelector('[data-testid="set"] [aria-current="page"]')
            ?.textContent === "상세"
      )
    },
    "SetCrumb — 상단 바(bar)만 바꾸고 본문 위(page)는 그대로(원본 웹 page-crumbs는 읽지 않음 · 문서 높이 그대로)":
      async (t) => {
        await t.open()
        const read = () =>
          t.page.evaluate(() => ({
            page: ["page", "sample-page", "long"].map(
              (id) =>
                document.querySelector(
                  `[data-testid="${id}"] [aria-current="page"]`
                )?.textContent
            ),
            h: document.documentElement.scrollHeight,
          }))
        const before = await read()
        await t.$("@toggle").click()
        await setLast(t, "A-012 한빛식품")
        const after = await read()
        t.eq(after.page, before.page, "본문 위 마지막 항목")
        t.eq(after.h, before.h, "문서 높이")
      },
    "SetCrumb 둘 — 나중에 붙은 것의 글 · 하나를 떼면 남은 것의 글 · 모두 떼면 원래 글":
      async (t) => {
        await t.open()
        await t.$("@toggle").click()
        await setLast(t, "A-012 한빛식품")
        await t.$("@toggle2").click()
        await setLast(t, "B-034 바른유통")
        await t.$("@toggle2").click()
        await setLast(t, "A-012 한빛식품")
        await t.$("@toggle2").click()
        await setLast(t, "B-034 바른유통")
        await t.$("@toggle").click()
        await setLast(t, "B-034 바른유통")
        await t.$("@toggle2").click()
        await setLast(t, "상세")
      },
    "SetCrumb parentHref — 바로 위 항목 주소만 바뀜(첫 항목 · 마지막 항목 링크 없음 그대로) · 떼면 원래 주소":
      async (t) => {
        await t.open()
        const hrefs = () =>
          t.page.$$eval('[data-testid="set"] li', (lis) =>
            lis.map((li) => li.querySelector("a")?.getAttribute("href") ?? null)
          )
        t.eq(
          await hrefs(),
          ["/parts/breadcrumb?at=home", "/parts/breadcrumb?at=list", null],
          "처음"
        )
        await t.$("@toggle2").click()
        await setLast(t, "B-034 바른유통")
        t.eq(
          await hrefs(),
          [
            "/parts/breadcrumb?at=home",
            "/parts/breadcrumb?at=list&page=3",
            null,
          ],
          "붙인 뒤"
        )
        await t.$("@toggle2").click()
        await setLast(t, "상세")
        t.eq(
          await hrefs(),
          ["/parts/breadcrumb?at=home", "/parts/breadcrumb?at=list", null],
          "뗀 뒤"
        )
      },
    "서버 첫 렌더와 붙은 뒤가 같음(하이드레이션 경고 0)": async (t) => {
      const res = await t.page.request.get(`${t.base}/parts/breadcrumb`)
      const html = await res.text()
      t.ok(html.includes('aria-label="현재 위치"'), "서버의 이름")
      await t.open()
      // 콘솔 오류(하이드레이션 경고 포함)는 테스트 템플릿이 실패로 센다
      t.eq(
        await t.$('[data-testid="set"] [aria-current="page"]').textContent(),
        "상세",
        "붙은 뒤"
      )
    },
    "키보드 — Tab은 링크 항목에만 · 고리 안쪽 2px · Enter로 이동(문서 새로 부름 없음)":
      async (t) => {
        await t.open()
        const first = t.page.locator('[data-testid="page"] a').first()
        await first.focus()
        await tab(t)
        t.eq(
          await t.page.evaluate(() => document.activeElement?.textContent),
          "상품",
          "둘째 링크"
        )
        await tab(t)
        t.ok(
          !(await t.page.evaluate(
            () =>
              document.activeElement?.closest('[data-testid="page"]') !== null
          )),
          "지금 항목에는 서지 않음"
        )
        await tab(t, "Shift+")
        const ring = await t.page.evaluate(() => {
          const s = getComputedStyle(document.activeElement)
          return [s.outlineWidth, s.outlineOffset]
        })
        t.eq(ring, ["2px", "-2px"], "고리")
        await t.page.evaluate(() => (window.__same = 1))
        await t.page.keyboard.press("Enter")
        await t.page.waitForURL("**/parts/button")
        t.eq(await t.page.evaluate(() => window.__same), 1, "같은 문서")
      },
    "긴 이름 여럿 — 360에서 줄바꿈 · 넘침 0": async (t) => {
      await t.page.setViewportSize({ width: 360, height: 800 })
      await t.open()
      t.eq(await t.overflow(), 0, "넘침")
      t.ok((await t.rect("@long")).h > 40, "줄바꿈")
    },
    "인쇄에서 사라짐": async (t) => {
      await t.open()
      await t.page.emulateMedia({ media: "print" })
      for (const id of ["@page", "@bar28"])
        t.eq(await t.css(id, "display"), "none", id)
    },
    "SetCrumb 저장소는 패키지 안 — 사본 둘로 설치하면 피어 설치 검사가 kriedombu-ui ×2로 실패, 하나면 통과":
      async (t) => {
        if (t.engine !== "chromium") return
        const app = mkdtempSync(path.join(os.tmpdir(), "kui-crumb-copies-"))
        const put = (dir, name) => {
          const at = path.join(app, dir, "node_modules", name)
          mkdirSync(at, { recursive: true })
          writeFileSync(
            path.join(at, "package.json"),
            JSON.stringify({ name, version: "1.0.0" })
          )
        }
        const run = () =>
          spawnSync(process.execPath, ["scripts/check-copies.mjs", app], {
            encoding: "utf8",
          })
        try {
          put("", "kriedombu-ui")
          t.eq(run().status, 0, "중복 설치 없음")
          // 앱의 다른 패키지가 제 kriedombu-ui를 따로 가짐 — 상단 바와 화면이 다른 저장소를 봄
          put("", "admin-shell")
          put("node_modules/admin-shell", "kriedombu-ui")
          const two = run()
          t.eq(two.status, 1, "두 벌이면 실패")
          t.ok(/kriedombu-ui ×2/.test(two.stderr), "이름과 수")
        } finally {
          rmSync(app, { recursive: true, force: true })
        }
      },
    "axe — 네 테마": async (t) => {
      if (t.engine !== "chromium") return
      for (const theme of ["web", "admin"])
        for (const mode of ["light", "dark"]) {
          await t.page.emulateMedia({ colorScheme: mode })
          await t.open({ theme, mode })
          t.eq(await axe(t.page), "", `${theme} ${mode}`)
        }
    },
  },
}
