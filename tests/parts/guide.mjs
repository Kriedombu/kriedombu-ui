// 한 페이지 설명(/guide — 액션플랜-디자인시스템 D4 「한 페이지 설명(사장님 · 개발자 · 디자이너)」)
//  절 차례(데이터 SECTIONS) · 누가 무엇을 세 줄 · 링크가 다 열림(페이지 안 앵커는 그 절이 있음) · 첫 화면(/)에서 링크
//  토큰 값 = tokens.json(DTCG — 페이지가 적은 수를 원본과 견줌) · 테마 넷의 색 = docs/명세/테마-값.json · 층별 수 = 대장
//  axe 0(라이트 · 미리 보기 다크 · 기기 다크) · 폭 360 가로 넘침 0 · 설치 토막 = 데이터 · 7절 정한 기준 · 넓히는 법 = 데이터(근거 줄 · 코드 블록)
import { readFileSync } from "node:fs"

import { axe } from "../axe.mjs"
import { layers, parts, screens } from "../../scripts/lib/paths.mjs"
import {
  AUDIENCE,
  CRITERIA_REFS,
  DENSITY_NAMES,
  DENSITY_ROWS,
  INSTALL,
  LAYER_SAMPLES,
  MOTION_ROWS,
  PALETTE_NEW_BRAND,
  PALETTE_NEW_ROLE,
  PALETTE_RULES,
  PART_PICK,
  PART_QUESTIONS,
  PART_SOURCES,
  RADIUS_ROWS,
  ROLE_GROUPS,
  SECTIONS,
  TYPE_STEPS,
} from "../../app/(kui)/guide/data.ts"

const TOKENS = JSON.parse(readFileSync("components/tokens/tokens.json", "utf8"))
const THEMES = JSON.parse(readFileSync("docs/명세/테마-값.json", "utf8"))
const v = (d) => String(d.$value.value)
const ROWS = [...parts(), ...screens()]

const overflow = (t) =>
  t.page.evaluate(
    () =>
      document.scrollingElement.scrollWidth -
      document.documentElement.clientWidth
  )

/** 미리 보기의 테마 · 모드를 누르고, 그려진 칸에서 읽은 색 글이 원본과 같아질 때까지 */
async function pick(t, theme, mode) {
  const seg = (id, text) =>
    t.page
      .locator(`[data-testid="${id}"] .kui-seg-item`)
      .filter({ hasText: text })
  await seg("guide-theme", theme === "web" ? "웹" : "어드민").click()
  await seg("guide-mode", mode === "light" ? "라이트" : "다크").click()
  const want = THEMES[`${theme}-${mode}`]
  const roles = ROLE_GROUPS.flatMap((g) => g.roles)
  await t.page
    .waitForFunction(
      ([roles, want]) =>
        roles.every(
          (r) =>
            document.querySelector(`[data-value="${r}"]`)?.textContent ===
            want[r]
        ),
      [roles, want],
      { timeout: 10000 }
    )
    .catch(() => {})
  // 테마를 바꾸면 색이 옮겨 가는 전환이 돈다 — 끝난 뒤에 잰다(전환 중의 색으로 대비를 재지 않게)
  await t.page.waitForFunction(() => document.getAnimations().length === 0)
  return t.page.evaluate(
    (roles) =>
      Object.fromEntries(
        roles.map((r) => [
          r,
          document.querySelector(`[data-value="${r}"]`)?.textContent,
        ])
      ),
    roles
  )
}

export default {
  slug: "guide",
  path: "/guide",
  tests: {
    "D4 절 차례 · 누가 무엇을 세 줄(사장님 · 개발자 · 디자이너)": async (t) => {
      await t.open()
      const got = await t.page
        .locator("section[data-guide]")
        .evaluateAll((s) =>
          s.map((x) => [x.id, x.querySelector("h2")?.textContent])
        )
      t.eq(
        got,
        SECTIONS.map((s) => [s.id, s.title]),
        "절"
      )
      const who = await t.page
        .locator('[data-testid="audience"] li')
        .evaluateAll((li) =>
          li.map((x) => [
            x.dataset.who,
            [...x.querySelectorAll("a")].map((a) => a.getAttribute("href")),
          ])
        )
      t.eq(
        who,
        AUDIENCE.map((a) => [a.who, a.sections.map((id) => `#${id}`)]),
        "누가 무엇을"
      )
      t.eq(
        await t.page.evaluate(
          () => document.querySelector("h1").nextElementSibling?.tagName
        ),
        "P",
        "h1 뒤 한 줄"
      )
    },
    "D4 링크가 다 열림 — 페이지 밖은 400 미만 · 앵커는 그 절 · 첫 화면에서 링크":
      async (t) => {
        await t.open()
        const hrefs = await t.page
          .locator("main a[href]")
          .evaluateAll((a) => a.map((x) => x.getAttribute("href")))
        t.ok(hrefs.length > 10, `링크 수 ${hrefs.length}`)
        const bad = []
        for (const h of new Set(hrefs)) {
          if (h.startsWith("#")) {
            if (!(await t.page.locator(h).count())) bad.push(`${h} 절 없음`)
            continue
          }
          const r = await t.page.context().request.get(t.base + h)
          if (r.status() >= 400) bad.push(`${h} → ${r.status()}`)
        }
        t.eq(bad, [], "열리지 않는 링크")
        for (const [layer, slugs] of Object.entries(LAYER_SAMPLES))
          for (const s of slugs)
            t.eq(
              await t.page
                .locator(`[data-layer="${layer}"] [data-sample="${s}"] a`)
                .count(),
              1,
              `${layer} 대표 ${s}`
            )
        await t.page.goto(`${t.base}/`)
        const link = t.page.locator(
          '[data-testid="guide-link"] a[href="/guide"]'
        )
        t.eq(await link.count(), 1, "첫 화면 링크")
        await link.click()
        await t.page.waitForURL((u) => u.pathname === "/guide")
        t.eq(
          (await t.page.locator("h1").textContent()).trim(),
          "디자인 시스템 한 페이지 설명",
          "눌러서 열림"
        )
      },
    "D4 토큰 값 = tokens.json(글 단계 · 간격 · 모서리 · 밀도 · 움직임)": async (
      t
    ) => {
      await t.open()
      const cells = (sel) =>
        t.page
          .locator(`${sel} [data-token]`)
          .evaluateAll((rows) =>
            rows.map((r) => [
              r.dataset.token,
              [...r.querySelectorAll("td")].map((td) => td.textContent),
              r.textContent,
            ])
          )
      const D = DENSITY_NAMES.map((d) => d.id)
      const dens = await cells('[data-testid="density"]')
      t.eq(
        dens.map(([k, tds]) => [k, tds.slice(1)]),
        DENSITY_ROWS.map((r) => [
          r.token,
          D.map((d) => v(TOKENS.density[d][r.token])),
        ]),
        "밀도 표"
      )
      const type = await cells('[data-testid="type-steps"]')
      t.eq(
        type.map(([k, tds]) => [k, tds[1]]),
        TYPE_STEPS.map((s) => [
          s.size,
          D.map(
            (d) =>
              `${v(TOKENS.density[d][s.size])}/${v(TOKENS.density[d][s.lh])}`
          ).join(" · "),
        ]),
        "글 단계"
      )
      const rad = await cells('[data-testid="radius"]')
      t.eq(
        rad.map(([k, tds]) => [k, tds.slice(1)]),
        RADIUS_ROWS.map((r) => [
          r.token,
          ["base", "up"].map((k) =>
            D.map((d) => v(TOKENS.radius[k][d][r.token])).join(" · ")
          ),
        ]),
        "모서리"
      )
      const space = await cells('[data-testid="space"]')
      t.eq(
        space.map(([k, , text]) => [k, text]),
        Object.entries(TOKENS.space).map(([k, d]) => [k, `${k} · ${v(d)}`]),
        "간격"
      )
      // 막대 폭이 토큰 변수에서 옴 — 그려진 폭 = 값
      const bars = await t.page
        .locator('[data-testid="space"] [data-token] span[aria-hidden]')
        .evaluateAll((s) => s.map((x) => x.getBoundingClientRect().width))
      t.eq(
        bars,
        Object.values(TOKENS.space).map((d) => d.$value.value),
        "간격 막대 폭"
      )
      const motion = await cells('[data-testid="motion"]')
      t.eq(
        motion.map(([k, , text]) => [
          k,
          text.includes(`${TOKENS.motion[k].$value.value}ms`),
        ]),
        MOTION_ROWS.map((r) => [r.token, true]),
        "움직임 시간"
      )
      // 밀도 셋 견본 — 구역의 밀도대로 단추 높이
      const h = await t.page
        .locator('[data-testid="density-live"] [data-density-sample] button')
        .evaluateAll((b) => b.map((x) => x.getBoundingClientRect().height))
      t.eq(
        h,
        D.map((d) => TOKENS.density[d]["c-h"].$value.value),
        "밀도 견본 단추 높이"
      )
    },
    "D4 테마 넷 — 미리 보기의 색 = docs/명세/테마-값.json · axe": async (t) => {
      await t.open()
      for (const theme of ["web", "admin"])
        for (const mode of ["light", "dark"]) {
          const got = await pick(t, theme, mode)
          const want = THEMES[`${theme}-${mode}`]
          t.eq(
            got,
            Object.fromEntries(Object.keys(got).map((r) => [r, want[r]])),
            `${theme}-${mode} 색`
          )
          const box = t.page.locator('[data-testid="theme-box"]')
          t.eq(
            await box.evaluate((b) => [
              b.closest("[data-kui-theme]")?.dataset.kuiTheme,
              b.closest("[data-theme]")?.dataset.theme,
            ]),
            [theme, mode],
            `${theme}-${mode} 구역`
          )
          t.eq(
            await axe(t.page, '[data-testid="theme-preview"]'),
            "",
            `${theme}-${mode} axe`
          )
        }
    },
    "D4 층별 부품 수 = 대장 · 층 다섯": async (t) => {
      await t.open()
      const got = await t.page
        .locator('[data-guide="layers"] [data-layer]')
        .evaluateAll((p) =>
          p.map((x) => [
            x.dataset.layer,
            x.querySelector('[data-testid="layer-count"]')?.textContent,
          ])
        )
      t.eq(
        got,
        layers().map((l) => [
          l.name,
          `${ROWS.filter((r) => r.layer === l.name).length}개`,
        ]),
        "층별 수"
      )
    },
    "D4 설치 토막 = 데이터 · 패키지 README와 같은 글": async (t) => {
      await t.open()
      const got = await t.page
        .locator("[data-install]")
        .evaluateAll((d) =>
          d.map((x) => [
            x.dataset.install,
            x.querySelector('[data-slot="code-block-code"]')?.textContent,
            x.querySelector('[data-slot="code-block-lang"]')?.textContent,
            x.querySelectorAll('[data-slot="copy-button"]').length,
          ])
        )
      t.eq(
        got,
        INSTALL.map((c) => [c.id, c.code, c.lang, 1]),
        "설치 토막 · 언어 · 복사 단추(121 코드 블록)"
      )
      const readme = readFileSync("README.md", "utf8")
      t.eq(
        INSTALL.filter((c) => !readme.includes(c.code)).map((c) => c.id),
        [],
        "README에 없는 토막"
      )
    },
    "D4 7절 정한 기준 · 넓히는 법 — 따른 곳 · 고른 기준 · 묻는 순서 · 팔레트 규칙 · 넓히는 법 = 데이터 · 근거 줄 · 코드 블록 · axe":
      async (t) => {
        await t.open()
        const sec = '[data-guide="criteria"]'
        const items = (id) =>
          t.page
            .locator(`${sec} [data-testid="${id}"] li`)
            .evaluateAll((li) => li.map((x) => x.textContent))
        t.eq(
          await t.page
            .locator(`${sec} [data-testid="part-sources"] tbody tr`)
            .evaluateAll((r) =>
              r.map((x) =>
                [...x.querySelectorAll("td")].map((d) => d.textContent)
              )
            ),
          PART_SOURCES.map((r) => [r.what, r.from, r.note]),
          "따른 곳"
        )
        t.eq(await items("part-pick"), [...PART_PICK], "고른 기준")
        t.eq(await items("part-questions"), [...PART_QUESTIONS], "묻는 순서")
        t.eq(await items("palette-rules"), [...PALETTE_RULES], "팔레트 규칙")
        t.eq(
          await items("palette-new-brand"),
          [...PALETTE_NEW_BRAND.steps],
          "새 브랜드 색"
        )
        t.eq(
          await items("palette-new-role"),
          [...PALETTE_NEW_ROLE.steps],
          "새 역할 색"
        )
        t.eq(
          await t.page
            .locator(
              `${sec} [data-testid="palette-new-brand"] [data-slot="code-block"]`
            )
            .evaluate((b) => [
              b.querySelector('[data-slot="code-block-lang"]').textContent,
              b.querySelector('[data-slot="code-block-code"]').textContent,
              b.querySelectorAll('[data-slot="copy-button"]').length,
            ]),
          [PALETTE_NEW_BRAND.lang, PALETTE_NEW_BRAND.code, 1],
          "넓히는 법 코드 블록"
        )
        const refs = await t.page
          .locator(`${sec} [data-testid="criteria-refs"] [data-ref]`)
          .evaluateAll((r) => r.map((x) => x.dataset.ref))
        t.eq(
          refs,
          CRITERIA_REFS.map((r) => `${r.file}:${r.line}`),
          "근거 줄"
        )
        // 근거 줄은 절 끝의 작은 글(--x · 흐린 색)
        const [fs, xs, last] = await t.page
          .locator(`${sec} [data-testid="criteria-refs"]`)
          .evaluate((p) => [
            getComputedStyle(p).fontSize,
            getComputedStyle(document.documentElement)
              .getPropertyValue("--kui-x")
              .trim(),
            p.parentElement.lastElementChild === p,
          ])
        t.eq([fs, last], [xs, true], "근거 줄 작은 글 · 절 끝")
        t.eq(await axe(t.page, sec), "", "7절 axe")
      },
    "D4 axe 0 · 넘침 0 — 1280 라이트": async (t) => {
      await t.open()
      t.eq(await axe(t.page), "", "axe")
      t.eq(await overflow(t), 0, "가로 넘침")
    },
    "D4 폭 360 · 기기 다크 — 넘침 0 · axe 0": Object.assign(
      async (t) => {
        await t.open()
        await t.page.waitForFunction(
          () => document.documentElement.dataset.theme === "dark"
        )
        t.eq(await overflow(t), 0, "360 가로 넘침")
        t.eq(await axe(t.page), "", "다크 axe")
      },
      {
        context: { viewport: { width: 360, height: 800 }, colorScheme: "dark" },
      }
    ),
  },
}
