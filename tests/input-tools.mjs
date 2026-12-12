// 20 입력 그룹의 테스트 도구 — 이름 · 설명 · 라이브 리전 · 하이드레이션 전에 친 글
import { WAIT_MS, englishDayPeriod, hydratedPage, untouched } from "./lib.mjs"

export const DENSITIES = ["compact", "regular", "roomy"]
/** 네 테마 — 대런 웹 · 어드민 × 라이트 · 다크 */
export const THEMES = ["web", "admin"].flatMap((theme) =>
  ["light", "dark"].map((mode) => ({ theme, mode }))
)

/** 필드(@이름) 안의 입력 */
export const control = (t, id) =>
  t.page.locator(
    `[data-testid="${id}"] :is(input:not([type="hidden"]), textarea)`
  )

/** aria-describedby로 이어진 글 */
export const described = (loc) =>
  loc.evaluate((el) =>
    (el.getAttribute("aria-describedby") ?? "")
      .split(/\s+/)
      .filter(Boolean)
      .map((id) => document.getElementById(id)?.textContent?.trim() ?? "?")
      .join(" / ")
  )

/** 브라우저가 계산한 이름(크롬 접근성 나무) — 다른 엔진은 null */
export async function axName(t, loc) {
  if (t.engine !== "chromium") return null
  const cdp = await t.page.context().newCDPSession(t.page)
  const h = await loc.elementHandle()
  const box = await h.evaluateHandle((el) => {
    window.__ax = el
    return el
  })
  await box.dispose()
  const { result } = await cdp.send("Runtime.evaluate", {
    expression: "window.__ax",
  })
  const { nodes } = await cdp.send("Accessibility.getPartialAXTree", {
    objectId: result.objectId,
    fetchRelatives: false,
  })
  return nodes[0]?.name?.value ?? ""
}

/** 라이브 리전(aria-live)에 들어간 글을 모은다 */
export async function spyLive(t, id) {
  await t.page.evaluate((testid) => {
    const el = document.querySelector(
      `[data-testid="${testid}"] [data-field-live]`
    )
    window.__live = []
    new MutationObserver(() => {
      if (el.textContent) window.__live.push(el.textContent)
    }).observe(el, { childList: true, characterData: true, subtree: true })
  }, id)
}
export const liveLog = (t) => t.page.evaluate(() => window.__live)
/**
 * 라이브 리전에 글이 들어올 때까지 본 뒤 그림 템플릿 둘을 더 지나(같은 글이 또 들어오는지) 모은 글.
 * 쥔 시계(t.openHeld)에서 t.tick으로 SETTLE 150(use-field-live)을 지난 뒤에 쓴다 — 실제 0.4-0.5초 뒤 한 번 읽으면 부하에서 SETTLE 앞을 읽는다
 */
export const liveSaid = async (t) => {
  await t.page
    .waitForFunction(() => window.__live?.length > 0, null, {
      timeout: WAIT_MS,
    })
    .catch(() => {})
  await t.frames(2)
  return liveLog(t)
}

/** 자바스크립트를 붙잡아 두고 친 다음 놓는다(0-7) */
export async function beforeHydration(t, slug, act) {
  let release
  const gate = new Promise((r) => (release = r))
  await t.page.route("**/_next/static/**/*.js", async (route) => {
    await gate
    await route.continue()
  })
  await t.page.goto(`${t.base}/parts/${slug}`, { waitUntil: "commit" })
  await t.page.waitForSelector('[data-testid="early"]')
  t.ok(await untouched(t.page), "아직 붙지 않음")
  await act()
  release()
  await hydratedPage(t.page)
  await t.wait(300)
}

/** 필드 안 글자의 왼쪽과 아래 글의 왼쪽 */
export const lefts = (t, id) =>
  t.page.locator(`[data-testid="${id}"]`).evaluate((root) => {
    const box = root.querySelector(".kui-box")
    const s = getComputedStyle(box)
    const note = root.querySelector(".kui-field-note")
    return {
      text:
        box.getBoundingClientRect().left +
        parseFloat(s.borderLeftWidth) +
        (box.matches("input, textarea")
          ? parseFloat(s.paddingLeft)
          : parseFloat(getComputedStyle(root).getPropertyValue("--kui-i-px"))),
      note: note.getBoundingClientRect().left,
    }
  })

/** 상태 표 0-3과 겹침 — s-<이름> 필드들의 상자 색을 역할 값으로 검사한다 */
export async function checkStates(t, names, extra = {}) {
  const want = {
    plain: ["surface", "field-border"],
    invalid: ["surface", "danger"],
    warning: ["warning-soft", "warning-soft-foreground"],
    readonly: ["surface-secondary", "border"],
    disabled: ["surface", "field-border"],
    pending: ["surface", "field-border"],
    "invalid-warning": ["surface", "danger"],
    "invalid-readonly": ["surface-secondary", "danger"],
    "warning-readonly": ["warning-soft", "warning-soft-foreground"],
    "invalid-warning-readonly": ["surface-secondary", "danger"],
    "disabled-invalid": ["surface", "danger"],
    "disabled-warning": ["warning-soft", "warning-soft-foreground"],
    ...extra,
  }
  for (const th of THEMES)
    for (const density of DENSITIES) {
      await t.open({ ...th, density })
      for (const n of names) {
        const box = `[data-testid="s-${n}"] .kui-box`
        const at = `${th.theme}-${th.mode} ${density} ${n}`
        t.eq(
          [
            await t.css(box, "background-color"),
            await t.css(box, "border-top-color"),
            await t.css(box, "border-top-width"),
          ],
          [
            await t.token(`@s-${n}`, want[n][0]),
            await t.token(`@s-${n}`, want[n][1]),
            "1px",
          ],
          at
        )
        t.eq(
          [
            await t.css(box, "outline-style"),
            /invalid/.test(n) && (await t.css(box, "outline-width")),
          ],
          /invalid/.test(n) ? ["solid", "1px"] : ["none", false],
          `${at} 바깥 선`
        )
        t.eq(
          await t.css(`@s-${n}`, "opacity"),
          n.startsWith("disabled") ? "0.5" : "1",
          `${at} 흐림`
        )
        const note = t.page.locator(`[data-testid="s-${n}"] .kui-field-note`)
        const kinds = await note.evaluateAll((a) =>
          a.map((x) => x.dataset.kind)
        )
        if (/invalid/.test(n) && n !== "invalid-only")
          t.eq(kinds, ["error"], `${at} 아래 글`)
        else if (/warning/.test(n)) t.eq(kinds, ["warning"], `${at} 아래 글`)
        if (kinds.includes("error"))
          t.eq(
            await t.css(`[data-testid="s-${n}"] .kui-field-note`, "color"),
            await t.token(`@s-${n}`, "danger"),
            `${at} 오류 글 색`
          )
      }
    }
}

/**
 * 브라우저의 ICU 구분자를 바꿔 심는다 — Intl.DateTimeFormat의 formatToParts가 내는 세그먼트 사이 글(literal)을 모두 「/」로.
 * CLDR 49는 한국어 숫자 날짜를 「2026/11/25」로 바꿨다(CLDR 48까지 「2026. 11. 25.」). 서버(Node)와 브라우저의 ICU 버전이 다르면
 * 서버 HTML과 첫 렌더가 갈린다(React #418). 필드는 런타임 구분자를 그리지 않으므로 심어도 보이는 형태가 같아야 한다. t.open 앞에 호출한다
 */
/** 브라우저의 오전/오후 글을 「AM · PM」으로 심는다(tests/lib.mjs englishDayPeriod) — t.open 앞에 호출한다 */
export const otherIcuDayPeriod = (t) => t.page.addInitScript(englishDayPeriod)

export const otherIcuLiterals = (t) =>
  t.page.addInitScript(() => {
    const parts = Intl.DateTimeFormat.prototype.formatToParts
    Intl.DateTimeFormat.prototype.formatToParts = function (d) {
      return parts
        .call(this, d)
        .map((p) => (p.type === "literal" ? { ...p, value: "/" } : p))
    }
  })
