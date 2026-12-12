// 한 페이지 설명(/guide — 액션플랜-디자인시스템 D4 「가이드(사장님 · 개발자 · 디자이너)」)
//  섹션 차례(데이터 SECTIONS) · 목차(78 세로 — 넓으면 왼쪽에 붙고 지금 섹션 표시 · 390은 위 링크 행) · 「누가 무엇을」 세 줄 제거(D4-1) ·
//  녹색 강조(웹 테마 강조 역할 · 대비 글 4.5 · 선 3 · 라이트 · 다크) · 링크가 다 열림(페이지 안 앵커는 그 섹션이 있음) · 첫 화면(/)에서 링크
//  토큰 값 = tokens.json(DTCG — 페이지가 적은 수를 원본과 견줌) · 테마 넷의 색 = docs/명세/테마-값.json · 단계별 수 = 레지스트리
//  axe 0(라이트 · 미리 보기 다크 · 기기 다크) · 너비 390 가로 넘침 0(라이트 · 다크) · 설치 코드 예 = 데이터 · 7절 정한 기준 · 넓히는 법 = 데이터(근거 줄 · 코드 블록)
import { readFileSync } from "node:fs"

import { axe } from "../axe.mjs"
import { layers, parts, screens } from "../../scripts/lib/paths.mjs"
import { readDocs } from "../../scripts/lib/docs.mjs"
import {
  CRITERIA_REFS,
  DENSITY_NAMES,
  DENSITY_ROWS,
  DISPLAY_STEPS,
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
  TEMPLATE_PICK,
  TYPE_STEPS,
} from "../../app/(kui)/guide/data.ts"
import { WAIT_MS, openReady } from "../lib.mjs"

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

const hexRgb = (h) =>
  `rgb(${[1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)).join(", ")})`
const TOC = '[data-testid="toc"]'
const tocLink = (t, title) =>
  t.page.locator(`${TOC} a`).filter({ hasText: title })
/** 목차에서 지금 섹션으로 표시된 링크 — [href, aria-current] */
const currentOf = (t) =>
  t.page
    .locator(`${TOC} a[aria-current]`)
    .evaluateAll((a) =>
      a.map((x) => [x.getAttribute("href"), x.getAttribute("aria-current")])
    )
/** 지금 섹션 표시가 그 제목 하나가 될 때까지 */
const waitCurrent = (t, id) =>
  t.page.waitForFunction(
    ([sel, href]) => {
      const a = document.querySelectorAll(`${sel} a[aria-current]`)
      return a.length === 1 && a[0].getAttribute("href") === href
    },
    [TOC, `#${id}`],
    { timeout: WAIT_MS }
  )
/** 두 목차(세로 · 좁은 행)가 보이는가 */
const shown = (t) =>
  t.page.evaluate(() =>
    ["toc", "toc-narrow"].map((id) =>
      document.querySelector(`[data-testid="${id}"]`).checkVisibility()
    )
  )

/** 강조 영역의 색과 대비 — 글은 그 바탕, 밴드(안쪽 그림자)는 안쪽 바탕 · 바깥 바탕 둘과 */
const accentCheck = (t) =>
  t.page.evaluate((toc) => {
    const rgb = (s) =>
      s
        .match(/[\d.]+/g)
        .slice(0, 3)
        .map(Number)
    const lum = (c) => {
      const [r, g, b] = c.map((v) => {
        v /= 255
        return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
      })
      return 0.2126 * r + 0.7152 * g + 0.0722 * b
    }
    const cr = (a, b) => {
      const [x, y] = [lum(rgb(a)), lum(rgb(b))]
      return (
        Math.round(((Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)) * 100) /
        100
      )
    }
    const bg = (el) => {
      for (let e = el; e; e = e.parentElement) {
        const c = getComputedStyle(e).backgroundColor
        if (!/rgba\(.*, 0\)$|transparent/.test(c)) return c
      }
      return getComputedStyle(document.body).backgroundColor
    }
    const fg = (el) => getComputedStyle(el).color
    const hue = (c) => {
      const [r, g, b] = rgb(c).map((v) => v / 255)
      const mx = Math.max(r, g, b)
      const d = mx - Math.min(r, g, b)
      if (!d) return null
      const h =
        mx === r
          ? ((g - b) / d) % 6
          : mx === g
            ? (b - r) / d + 2
            : (r - g) / d + 4
      return Math.round((h * 60 + 360) % 360)
    }
    const cur = document.querySelector(`${toc} a[aria-current]`)
    const other = document.querySelector(`${toc} a:not([aria-current])`)
    const strip = getComputedStyle(cur).boxShadow.match(/rgba?\([^)]*\)/)?.[0]
    const hero = document.querySelector('[data-testid="guide-hero"]')
    const link = document.querySelector('[data-guide="layers"] [data-sample] a')
    const nav = document.querySelector(toc)
    return {
      colors: {
        "nav-active": bg(cur),
        "accent-soft-foreground": fg(cur),
        accent: strip,
        "accent-soft": bg(hero),
        link: fg(link),
      },
      hue: hue(strip),
      text: {
        "목차 지금 절 글": cr(fg(cur), bg(cur)),
        "목차 다른 절 글": cr(fg(other), bg(nav)),
        "헤더 작은 이름": cr(fg(hero.children[0]), bg(hero)),
        "헤더 제목": cr(fg(hero.querySelector("h1")), bg(hero)),
        "헤더 한 줄": cr(fg(hero.querySelector("h1 + p")), bg(hero)),
        "헤더 링크": cr(fg(hero.querySelector("a")), bg(hero)),
        "절 링크": cr(fg(link), bg(link)),
      },
      line: {
        "밴드 · 지금 절 바탕": cr(strip, bg(cur)),
        "밴드 · 목차 바탕": cr(strip, bg(nav)),
      },
    }
  }, TOC)

/** 미리 보기의 테마 · 모드를 누르고, 그려진 영역에서 읽은 색 글이 원본과 같아질 때까지 */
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
      { timeout: WAIT_MS }
    )
    .catch(() => {})
  // 테마를 바꾸면 색이 옮겨 가는 전환이 돈다 — 끝난 뒤에 검사한다(전환 중의 색으로 대비를 검사하지 않게)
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
    "D4 섹션 차례 · 목차 = 섹션 · 「누가 무엇을」 세 줄 제거 · 헤더(이름 · 제목 · 한 줄)":
      async (t) => {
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
        const toc = (sel) =>
          t.page
            .locator(`${sel} a`)
            .evaluateAll((a) =>
              a.map((x) => [x.getAttribute("href"), x.textContent])
            )
        const want = SECTIONS.map((s) => [`#${s.id}-h`, s.title])
        t.eq(await toc(TOC), want, "목차(세로)")
        t.eq(await toc('[data-testid="toc-narrow"]'), want, "목차(좁은 줄)")
        t.eq(
          await t
            .$(TOC)
            .evaluate((n) => [
              n.tagName,
              n.getAttribute("aria-label"),
              n.dataset.orientation,
            ]),
          ["NAV", "가이드 목차", "vertical"],
          "목차 = 78 세로 · 이름"
        )
        // D4-1 「사장님이 먼저 볼곳, 개발자가 먼저 볼곳, 디자이너가 먼저 볼곳 삭제」
        const text = await t.page.locator("main").innerText()
        t.eq(
          [
            await t.page.locator('[data-testid="audience"]').count(),
            /누가 무엇을 보면|먼저 볼 ?곳/.test(text),
            ["사장님", "개발자", "디자이너"].filter((w) =>
              text.includes(`${w} —`)
            ),
          ],
          [0, false, []],
          "제거한 세 줄 없음"
        )
        t.eq(
          await t.page.evaluate(() => {
            const h1 = document.querySelector("h1")
            return [
              h1.previousElementSibling?.textContent,
              h1.nextElementSibling?.tagName,
              h1.parentElement.dataset.testid,
              getComputedStyle(h1).fontSize,
            ]
          }),
          ["kriedombu-ui", "P", "guide-hero", "28px"],
          "헤더 — 이름 · 제목(넉넉 밀도의 t 28) · 한 줄"
        )
      },
    "D4 목차 — 넓으면 왼쪽에 붙음 · 지금 섹션 표시(처음 · 스크롤 · 클릭 · 페이지 끝) · 포커스가 섹션 제목":
      Object.assign(
        async (t) => {
          await t.open()
          t.eq(await shown(t), [true, false], "1440 — 세로 목차만 보임")
          await waitCurrent(t, "what-h")
          t.eq(await currentOf(t), [["#what-h", "location"]], "처음 — 1절")
          // 스크롤 — 2절 제목이 위 여백 줄을 지나면 2절
          const y = await t.page.evaluate(() => {
            const pad = parseFloat(
              getComputedStyle(document.documentElement).scrollPaddingTop
            )
            const h = document.getElementById("tokens-h")
            return h.getBoundingClientRect().top + scrollY - pad + 40
          })
          await t.scrolledTo(y)
          await waitCurrent(t, "tokens-h")
          // sticky — 내려도 목차가 화면 위쪽에 남음
          const r = await t.rect(TOC)
          t.ok(r.y >= 0 && r.y < 80 && r.bottom <= 900, `붙은 목차 위 ${r.y}`)
          // 클릭 — 그 섹션으로 가고 포커스가 제목 · 주소 해시 · 지금 섹션
          await tocLink(t, "5. 배치 규칙").click()
          await t.settledScroll(null, { frames: 7 })
          await waitCurrent(t, "layout-h")
          t.eq(await t.focused(), "5. 배치 규칙", "포커스가 절 제목")
          t.ok(t.page.url().endsWith("#layout-h"), "주소 해시")
          // 페이지 끝 — 해시 섹션이 화면 밖이면 마지막 섹션
          await t.scrolledTo(
            await t.page.evaluate(() => document.documentElement.scrollHeight)
          )
          await waitCurrent(t, "version-h")
          // 페이지 끝에서 짧은 끝 섹션을 클릭 — 스크롤이 일지 않아도 누른 섹션
          await tocLink(t, "8. 새 컴포넌트를 만드는 위치").click()
          await t.settledScroll(null, { frames: 7 })
          await waitCurrent(t, "new-part-h")
          t.eq(await currentOf(t), [["#new-part-h", "location"]], "표시는 하나")
        },
        { context: { viewport: { width: 1440, height: 900 } } }
      ),
    "D4 녹색 강조 — 웹 테마 강조 역할 · 대비 AA(글 4.5 · 선 3) · 라이트 · 다크":
      Object.assign(
        async (t) => {
          for (const mode of ["light", "dark"]) {
            await t.page.emulateMedia({ colorScheme: mode })
            await t.open()
            await t.page.waitForFunction(
              (m) => document.documentElement.dataset.theme === m,
              mode
            )
            await waitCurrent(t, "what-h")
            const want = THEMES[`web-${mode}`]
            const got = await accentCheck(t)
            t.eq(
              got.colors,
              Object.fromEntries(
                Object.keys(got.colors).map((r) => [r, hexRgb(want[r])])
              ),
              `${mode} 강조 영역 = 웹 테마 역할`
            )
            t.ok(
              got.hue >= 60 && got.hue <= 160,
              `${mode} 밴드 색상 ${got.hue}° — 녹색`
            )
            for (const [k, v] of Object.entries(got.text))
              t.ok(v >= 4.5, `${mode} ${k} 대비 ${v}`)
            for (const [k, v] of Object.entries(got.line))
              t.ok(v >= 3, `${mode} ${k} 대비 ${v}`)
          }
        },
        { context: { viewport: { width: 1440, height: 900 } } }
      ),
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
        // 하이드레이션 후에 눌러 앱 이동 길을 검사한다(하이드레이션 전이면 브라우저 이동 — check:test-waits ⑰)
        await openReady(t.page, `${t.base}/`)
        const link = t.page.locator(
          '[data-testid="guide-link"] a[href="/guide"]'
        )
        t.eq(await link.count(), 1, "첫 화면 링크")
        await link.click()
        await t.page.waitForURL((u) => u.pathname === "/guide")
        t.eq(
          (await t.page.locator("h1").textContent()).trim(),
          "디자인 시스템 가이드",
          "눌러서 열림"
        )
      },
    "D4 토큰 값 = tokens.json(타이포그래피 스케일 · 간격 · radius · 밀도 · 모션)":
      async (t) => {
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
          "타이포그래피 스케일"
        )
        // 디스플레이 스케일(결정 161 G5) — 밀도와 상관없는 한 값
        const display = await cells('[data-testid="display-steps"]')
        t.eq(
          display.map(([k, , text]) => [k, text.split(" — ")[0]]),
          DISPLAY_STEPS.map((s) => [
            `display-${s.step}`,
            `${s.step} · ${v(TOKENS.display[`display-${s.step}`])}/${v(TOKENS.display[`display-${s.step}-lh`])} · 자간 ${v(TOKENS.display[`display-${s.step}-ls`])}`,
          ]),
          "디스플레이 스케일"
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
          "radius"
        )
        const space = await cells('[data-testid="space"]')
        t.eq(
          space.map(([k, , text]) => [k, text]),
          Object.entries(TOKENS.space).map(([k, d]) => [k, `${k} · ${v(d)}`]),
          "간격"
        )
        // 막대 너비가 토큰 변수에서 옴 — 그려진 너비 = 값
        const bars = await t.page
          .locator('[data-testid="space"] [data-token] span[aria-hidden]')
          .evaluateAll((s) => s.map((x) => x.getBoundingClientRect().width))
        t.eq(
          bars,
          Object.values(TOKENS.space).map((d) => d.$value.value),
          "간격 막대 너비"
        )
        const motion = await cells('[data-testid="motion"]')
        t.eq(
          motion.map(([k, , text]) => [
            k,
            text.includes(`${TOKENS.motion[k].$value.value}ms`),
          ]),
          MOTION_ROWS.map((r) => [r.token, true]),
          "모션 시간"
        )
        // 밀도 셋 데모 — 스코프의 밀도대로 버튼 높이
        const h = await t.page
          .locator('[data-testid="density-live"] [data-density-sample] button')
          .evaluateAll((b) => b.map((x) => x.getBoundingClientRect().height))
        t.eq(
          h,
          D.map((d) => TOKENS.density[d]["c-h"].$value.value),
          "밀도 데모 버튼 높이"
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
            `${theme}-${mode} 스코프`
          )
          t.eq(
            await axe(t.page, '[data-testid="theme-preview"]'),
            "",
            `${theme}-${mode} axe`
          )
          // 미리 보기는 그 영역만 — 페이지의 녹색 강조(목차 지금 섹션)는 페이지 테마(웹 · 라이트) 그대로
          t.eq(
            await t.page
              .locator(`${TOC} a[aria-current]`)
              .evaluate((a) => getComputedStyle(a).backgroundColor),
            hexRgb(THEMES["web-light"]["nav-active"]),
            `${theme}-${mode} 뒤 목차 강조`
          )
        }
    },
    "D4 단계별 컴포넌트 수 = 레지스트리 · 단계 다섯": async (t) => {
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
        "단계별 수"
      )
    },
    "D4 설치 코드 예 = 데이터 · 패키지 문서(README · docs/)와 같은 글": async (
      t
    ) => {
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
        "설치 코드 예 · 언어 · 복사 버튼(121 코드 블록)"
      )
      const readme = readDocs(".")
      t.eq(
        INSTALL.filter((c) => !readme.includes(c.code)).map((c) => c.id),
        [],
        "패키지 문서에 없는 코드 예"
      )
    },
    "D10 ④ 템플릿 선택 — 행 = 데이터(템플릿 이름 · 예제 페이지 링크 · 샘플 화면 링크 · 링크는 샘플 화면 레지스트리 경로) · 배치 규칙 섹션 안":
      async (t) => {
        await t.open()
        const got = await t.page
          .locator('[data-guide="layout"] [data-testid="template-pick"] li')
          .evaluateAll((li) =>
            li.map((x) => [
              x.dataset.template,
              [...x.querySelectorAll("a")].map((a) => a.getAttribute("href")),
            ])
          )
        t.eq(
          got,
          TEMPLATE_PICK.map((r) => [r.name, [r.example, ...r.samples]]),
          "템플릿 행 · 예제 페이지 · 샘플 화면"
        )
        const known = new Set(screens().map((s) => s.path))
        t.eq(
          got.flatMap(([, h]) => h).filter((h) => !known.has(h)),
          [],
          "레지스트리에 없는 예제 페이지"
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
        // 근거 줄은 섹션 끝의 작은 글(--x · 보조 텍스트 색)
        const [fs, xs, last] = await t.page
          .locator(`${sec} [data-testid="criteria-refs"]`)
          .evaluate((p) => [
            getComputedStyle(p).fontSize,
            getComputedStyle(document.documentElement)
              .getPropertyValue("--kui-x")
              .trim(),
            p.parentElement.lastElementChild === p,
          ])
        t.eq([fs, last], [xs, true], "근거 줄 작은 글 · 섹션 끝")
        t.eq(await axe(t.page, sec), "", "7절 axe")
      },
    "D4 axe 0 · 넘침 0 — 1280 라이트": async (t) => {
      await t.open()
      t.eq(await axe(t.page), "", "axe")
      t.eq(await overflow(t), 0, "가로 넘침")
    },
    ...Object.fromEntries(
      ["light", "dark"].map((mode) => [
        `D4 너비 390 · 기기 ${mode === "light" ? "라이트" : "다크"} — 목차가 위 링크 줄 · 넘침 0 · axe 0`,
        Object.assign(
          async (t) => {
            await t.open()
            await t.page.waitForFunction(
              (m) => document.documentElement.dataset.theme === m,
              mode
            )
            t.eq(await shown(t), [false, true], "390 — 위 링크 줄만 보임")
            const nav = await t.rect('[data-testid="toc-narrow"]')
            const hero = await t.rect('[data-testid="guide-hero"]')
            t.ok(
              nav.bottom <= hero.y,
              `링크 줄이 헤더 위 ${nav.bottom} ≤ ${hero.y}`
            )
            t.eq(await overflow(t), 0, "390 가로 넘침")
            t.eq(await axe(t.page), "", `${mode} axe`)
          },
          {
            context: {
              viewport: { width: 390, height: 844 },
              colorScheme: mode,
            },
          }
        ),
      ])
    ),
    "D4 1440 기기 다크 — 넘침 0 · axe 0": Object.assign(
      async (t) => {
        await t.open()
        await t.page.waitForFunction(
          () => document.documentElement.dataset.theme === "dark"
        )
        t.eq(await overflow(t), 0, "1440 가로 넘침")
        t.eq(await axe(t.page), "", "다크 axe")
      },
      {
        context: {
          viewport: { width: 1440, height: 900 },
          colorScheme: "dark",
        },
      }
    ),
  },
}
