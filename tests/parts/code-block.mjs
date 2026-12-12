// 121 CodeBlock — 명세 60의 121 테스트 케이스 · D4 사용자 말 2026-12-01(복사 버튼 오른쪽 위 · 언어 왼쪽 위 작은 글)
import { axe } from "../axe.mjs"
import { SZ, WAIT_MS } from "../lib.mjs"

const TSX = `import { Button } from "kriedombu-ui"

<Button onPress={save}>저장</Button>`

/** 클립보드를 바꿔 끼운다 — 넣은 글을 window.__got에 */
const clip = (t) =>
  t.page.addInitScript(() => {
    window.__got = []
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      get: () => ({
        writeText: async (v) => {
          window.__got.push(v)
        },
      }),
    })
  })
const got = (t) => t.page.evaluate(() => window.__got)
const btn = (id) => `[data-testid="${id}"] [data-slot="copy-button"]`
/** 버튼에 보이는 글(StableLabel의 지금 글) */
const shown = (t, id) =>
  t.page
    .locator(`${btn(id)} .kui-stable > :first-child`)
    .first()
    .innerText()
    .then((s) => s.trim())
const until = async (t, id, want) => {
  await t.page.waitForFunction(
    ([sel, w]) =>
      document
        .querySelector(`${sel} .kui-stable > :first-child`)
        ?.textContent.trim() === w,
    [btn(id), want],
    { timeout: WAIT_MS }
  )
  t.eq(await shown(t, id), want, `${id} 버튼 글`)
}

export default {
  slug: "code-block",
  tests: {
    "위치 — 언어 글은 왼쪽 위 · 복사 버튼은 오른쪽 위 · 코드는 그 아래 · 글 그대로":
      async (t) => {
        await t.open()
        const m = await t.page.evaluate(() => {
          const b = document.querySelector('[data-testid="tsx"]')
          const r = (el) => el.getBoundingClientRect()
          const box = r(b)
          const lang = b.querySelector('[data-slot="code-block-lang"]')
          const copy = b.querySelector('[data-slot="copy-button"]')
          const code = b.querySelector('[data-slot="code-block-code"]')
          return {
            box: [box.left, box.top, box.right],
            lang: [r(lang).left, r(lang).top, r(lang).bottom],
            copy: [r(copy).left, r(copy).top, r(copy).right, r(copy).bottom],
            code: [r(code).top],
            text: lang.textContent,
            data: b.dataset.lang,
            codeText: code.textContent,
            tag: code.parentElement.tagName,
          }
        })
        t.eq(m.text, "tsx", "언어 글")
        t.eq(m.data, "tsx", "data-lang")
        t.eq(m.tag, "PRE", "pre 안 code")
        t.eq(m.codeText, TSX, "코드 글 그대로")
        // 왼쪽 위: 패널 왼쪽 안쪽 · 패널 위에서 버튼 높이 안
        t.ok(m.lang[0] - m.box[0] < 20, `언어 왼쪽 ${m.lang[0] - m.box[0]}`)
        t.ok(m.lang[1] - m.box[1] < 20, `언어 위 ${m.lang[1] - m.box[1]}`)
        // 오른쪽 위: 패널 오른쪽 안쪽 · 패널 위
        t.ok(m.box[2] - m.copy[2] < 12, `버튼 오른쪽 ${m.box[2] - m.copy[2]}`)
        t.ok(m.copy[1] - m.box[1] < 12, `버튼 위 ${m.copy[1] - m.box[1]}`)
        t.ok(m.copy[0] > m.lang[0], "버튼이 언어 오른쪽")
        // 코드는 헤더 행 아래
        t.ok(m.code[0] >= m.copy[3] - 0.5, "코드가 헤더 행 아래")
        t.ok(m.code[0] >= m.lang[2] - 0.5, "코드가 언어 아래")
      },
    "언어 글 — 작은 글(x 토큰) · 보조 텍스트 색(muted) · 고정폭 · 본문은 b 토큰":
      async (t) => {
        for (const d of ["compact", "regular", "roomy"]) {
          await t.open({ density: d })
          const lang = '[data-testid="tsx"] [data-slot="code-block-lang"]'
          const code = '[data-testid="tsx"] [data-slot="code-block-code"]'
          t.eq(await t.css(lang, "font-size"), `${SZ[d].x}px`, `${d} 언어 크기`)
          t.eq(await t.css(code, "font-size"), `${SZ[d].b}px`, `${d} 코드 크기`)
          t.ok(SZ[d].x < SZ[d].b, `${d} 언어가 코드보다 작음`)
          t.eq(
            await t.css(lang, "color"),
            await t.token(lang, "muted"),
            "보조 텍스트 색"
          )
          for (const s of [lang, code])
            t.ok(
              /mono|Menlo|Consolas|SFMono/i.test(await t.css(s, "font-family")),
              `${s} 고정폭`
            )
        }
      },
    "복사 — 코드 글 그대로 · 「복사했습니다」 · 한 번 읽음 · 1500 뒤 평소로":
      async (t) => {
        await clip(t)
        await t.open()
        await t.page.locator(btn("tsx")).click()
        await until(t, "tsx", "복사했습니다")
        t.eq(await got(t), [TSX], "넣은 글")
        t.eq(
          await t.page
            .locator('[data-testid="tsx"] [role="status"]')
            .textContent(),
          "복사했습니다",
          "라이브 리전"
        )
        await until(t, "tsx", "복사")
      },
    "여러 언어 — 블록마다 제 코드 · 제 언어": async (t) => {
      await clip(t)
      await t.open()
      for (const id of ["css", "bash", "named"]) {
        await t.page.locator(btn(id)).click()
        await until(t, id, "복사했습니다")
      }
      const want = await t.page.evaluate(() =>
        ["css", "bash", "named"].map((id) => [
          document.querySelector(
            `[data-testid="${id}"] [data-slot="code-block-lang"]`
          ).textContent,
          document.querySelector(
            `[data-testid="${id}"] [data-slot="code-block-code"]`
          ).textContent,
        ])
      )
      t.eq(
        want.map(([l]) => l),
        ["css", "bash", "yaml"],
        "언어"
      )
      t.eq(
        await got(t),
        want.map(([, c]) => c),
        "넣은 글"
      )
    },
    "키보드 — 블록 안 포커스는 복사 버튼 하나 · Tab · Enter · Space": async (
      t
    ) => {
      await clip(t)
      await t.open()
      t.eq(
        await t.page.evaluate(
          () =>
            document
              .querySelector('[data-testid="tsx"]')
              .querySelectorAll(
                "a[href], button, input, select, textarea, [tabindex]"
              ).length
        ),
        1,
        "포커스 가는 것"
      )
      // 앞 블록이 없는 첫 블록 — 문서 처음에서 Tab으로 닿을 때까지
      for (let i = 0; i < 60; i++) {
        await t.page.keyboard.press("Tab")
        const on = await t.page.evaluate(() =>
          Boolean(
            document.activeElement?.closest(
              '[data-testid="tsx"] [data-slot="copy-button"]'
            )
          )
        )
        if (on) break
      }
      t.ok(
        await t.page.evaluate(() =>
          Boolean(
            document.activeElement?.closest(
              '[data-testid="tsx"] [data-slot="copy-button"]'
            )
          )
        ),
        "Tab으로 복사 버튼"
      )
      await t.page.keyboard.press("Enter")
      await until(t, "tsx", "복사했습니다")
      await until(t, "tsx", "복사")
      await t.page.keyboard.press("Space")
      await until(t, "tsx", "복사했습니다")
      t.eq(await got(t), [TSX, TSX], "Enter · Space 두 번")
      t.ok(
        await t.page.evaluate(() =>
          Boolean(
            document.activeElement?.closest(
              '[data-testid="tsx"] [data-slot="copy-button"]'
            )
          )
        ),
        "포커스가 남음"
      )
    },
    "이름 — 기본 「<언어> 코드 복사」 · 앱의 글 · 보이는 글 「복사」를 담음":
      async (t) => {
        await t.open()
        const name = (id) =>
          t.page.locator(btn(id)).evaluate((b) => b.getAttribute("aria-label"))
        t.eq(await name("tsx"), "tsx 코드 복사", "기본")
        t.eq(await name("bash"), "bash 코드 복사", "기본 bash")
        t.eq(await name("named"), "pnpm-workspace.yaml 복사", "앱의 글")
        for (const id of ["tsx", "bash", "named"])
          t.ok((await name(id)).includes(await shown(t, id)), `${id} 보이는 글`)
      },
    "터치 영역 — 24 이상 · 1의 sm 높이(밀도 셋)": async (t) => {
      for (const d of ["compact", "regular", "roomy"]) {
        await t.open({ density: d })
        const r = await t.rect(btn("tsx"))
        t.ok(r.w >= 24 && r.h >= 24, `${d} ${r.w}×${r.h}`)
        t.near(r.h, SZ[d]["c-h-sm"], 0.5, `${d} 높이 = c-h-sm 토큰`)
      }
    },
    "긴 줄 — 너비 360 · 320에서 블록 · 코드 넘침 0 · 패널 안에서 끊음":
      Object.assign(
        async (t) => {
          for (const w of [360, 320]) {
            await t.page.setViewportSize({ width: w, height: 800 })
            await t.open()
            const o = await t.page.evaluate(() => {
              const b = document.querySelector('[data-testid="long"]')
              const pre = b.querySelector("pre")
              return [
                b.scrollWidth - b.clientWidth,
                pre.scrollWidth - pre.clientWidth,
                b.getBoundingClientRect().right <=
                  document.documentElement.clientWidth + 0.5,
              ]
            })
            t.eq(o, [0, 0, true], `${w} 넘침`)
            t.eq(await t.overflow(), 0, `${w} 문서 가로 넘침`)
          }
        },
        { context: { viewport: { width: 360, height: 800 } } }
      ),
    "강제 색상 — 패널 테두리가 보임": Object.assign(
      async (t) => {
        if (t.engine !== "chromium") return
        await t.open()
        const w = await t.css('[data-testid="tsx"]', "border-top-width")
        const s = await t.css('[data-testid="tsx"]', "border-top-style")
        t.eq([w, s], ["1px", "solid"], "테두리")
        const bc = await t.css('[data-testid="tsx"]', "border-top-color")
        const bg = await t.css("body", "background-color")
        t.ok(bc !== "rgba(0, 0, 0, 0)" && bc !== bg, `테두리 색 ${bc}`)
      },
      { context: { forcedColors: "active" } }
    ),
    "axe — 라이트 · 다크 × 웹 · 어드민 · 복사한 뒤": async (t) => {
      await clip(t)
      for (const theme of ["web", "admin"])
        for (const mode of ["light", "dark"]) {
          // 페이지 전체를 그 모드로(데모 섹션 제목도 같은 바탕 위) — 112 code-kbd 테스트와 같은 패턴
          await t.page.emulateMedia({ colorScheme: mode })
          await t.open({ theme, mode })
          t.eq(await axe(t.page, "main"), "", `${theme}-${mode} axe`)
        }
      await t.page.locator(btn("tsx")).click()
      await until(t, "tsx", "복사했습니다")
      t.eq(await axe(t.page, "main"), "", "복사한 뒤 axe")
    },
  },
}
