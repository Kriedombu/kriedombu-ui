// 템플릿 T1-T10(D10 ④ — 원칙 1 「배치 셋」을 패키지 templates 단계에) — 영역 순서(= 랜드마크 · Tab 순서) · 너비 열거형 · 액션 슬롯 · 좁은 너비의 형태
// 근거: docs/액션플랜-디자인시스템.md:35 · reports/에이전트 화면 컴포지션 안정화.md:23(템플릿은 영역 이름을 닫고 크기는 열거형만) ·
//       Atlassian navigation-system(영역 순서 = 화면 읽기 · Tab 순서) · Primer PageLayout · Polaris s-page · 70 템플릿 공통
// 셸 템플릿 셋은 main을 그리므로 컴포넌트 페이지(main 안)이 아니라 /frame-demo/<slug>를 iframe으로 본다 — 안쪽은 frameLocator로 검사한다

import { axe, axeViolations } from "../axe.mjs"
import { openReady } from "../lib.mjs"
import { openAxe } from "../open-axe.mjs"
import {
  focusIs,
  gone,
  hydrated,
  named,
  settle,
  sheetLines,
  shown as shownSlot,
} from "../overlay-lib.mjs"

// ── 액션 바(결정 161 G3) ──
/** 브라우저가 센 접근 가능한 이름(aria-label이든 내용 · 숨긴 글이든) — ariaSnapshot 첫 줄 */
const accName = async (t, sel) =>
  (await t.page.locator(sel).first().ariaSnapshot()).match(
    /^- '?\w+ "(.*?)"/
  )?.[1] ?? ""
const MENU = '[role="menu"]'
const PANEL = ".kui-menu-popover"
/** 액션 바에 보이는 버튼 — 글 · 슬롯 이름 · variant · 글 앞/뒤 아이콘 슬롯 · 메뉴 여는가 · 상자 */
const actionRow = (t, id) =>
  t.page
    .locator(`[data-testid="${id}"] [data-slot="page-actions"]`)
    .evaluate((r) =>
      [...r.querySelectorAll(".kui-button")]
        .filter((b) => b.getClientRects().length > 0)
        .map((b) => {
          const x = b.getBoundingClientRect()
          const kids = [...b.children]
          return {
            text: b.textContent.trim(),
            slot: b.getAttribute("data-slot"),
            variant: b.getAttribute("data-variant"),
            tone: b.getAttribute("data-tone"),
            lead: kids[0]?.classList.contains("kui-button-icon") ?? false,
            trail:
              kids.length > 1 &&
              kids.at(-1).classList.contains("kui-button-icon"),
            popup: b.getAttribute("aria-haspopup"),
            y: x.y,
            w: x.width,
          }
        })
    )
const menuItems = (t) =>
  t.page
    .locator(`${MENU} [role^="menuitem"]`)
    .evaluateAll((a) =>
      a.map((x) => [
        x.textContent.trim(),
        x.getAttribute("role"),
        x.getAttribute("aria-checked"),
        x.getAttribute("data-tone"),
        Boolean(x.querySelector(".kui-menu-icon")),
      ])
    )
const menuGroups = (t) =>
  t.page
    .locator(`${MENU} [role="group"]`)
    .evaluateAll((a) => a.map((g) => g.getAttribute("aria-label")))
const activeText = (t) =>
  t.page.evaluate(() => document.activeElement?.textContent?.trim())
/** 줄의 보이는 「더보기」를 키보드로 연다(APG Menu Button — Enter) */
const openMore = async (t, id) => {
  await hydrated(t, `[data-testid="${id}"] [data-slot="page-more"]`)
  await t.page
    .locator(`[data-testid="${id}"] [data-slot="page-more"]:visible`)
    .focus()
  await t.page.keyboard.press("Enter")
  await t.page.locator(MENU).waitFor()
  await settle(t)
  await t.still(PANEL)
}
const menuClosed = (t) => t.page.locator(MENU).waitFor({ state: "detached" })

/** 셸 템플릿 iframe 안쪽 — 다 붙을 때까지(t.open의 hydratedPage가 같은 출처 iframe 안 붙기 · 드러냄까지 기다린다 — tests/lib.mjs revealedAndHydrated) */
async function inFrame(t, id = "frame-wide") {
  const f = t.page.frameLocator(`[data-testid="${id}"]`)
  await f.locator('[data-testid="frame"]').waitFor()
  return f
}
/** iframe 안 문서의 지금 상태 한 줄 — 원인 측정용(읽힘 · 하이드레이션 · 주소 · 빵 조각 링크마다 상자 수 · 숨긴 조상 · iframe 크기) */
const frameState = (f) =>
  f.locator("html").evaluate((d) => {
    const doc = d.ownerDocument
    const as = [
      ...doc.querySelectorAll(
        '[data-slot="top-bar"] [data-slot="breadcrumb"] a'
      ),
    ]
    const hid = (a) => {
      for (let x = a; x; x = x.parentElement)
        if (doc.defaultView.getComputedStyle(x).display === "none")
          return x.className || x.tagName
      return ""
    }
    return JSON.stringify({
      t: Math.round(doc.defaultView.performance.now()),
      rs: doc.readyState,
      hyd: d.hasAttribute("data-kui-hydrated"),
      url: doc.URL.replace(/^https?:\/\/[^/]+/, ""),
      bar: !!doc.querySelector('[data-slot="top-bar"]'),
      a: as.map((a) => [
        a.textContent.trim(),
        a.getClientRects().length,
        hid(a),
      ]),
      vw: doc.documentElement.clientWidth,
      css: doc.styleSheets.length,
    })
  })
/** 그 안 랜드마크 순서(문서 순서) — 태그 · data-slot */
const landmarks = (f) =>
  f.locator("body").evaluate((b) =>
    [...b.querySelectorAll("header, nav, main, footer, aside")]
      // 맨 바깥 랜드마크만(헤더 안의 빵 조각 nav 등은 그 영역의 안쪽)
      .filter(
        (e) =>
          !e.closest("[hidden]") &&
          !e.parentElement?.closest("header, nav, main, footer, aside")
      )
      .map((e) => e.tagName.toLowerCase())
  )
const inner = (f) =>
  f.locator("html").evaluate((d) => d.scrollWidth - d.clientWidth)
const box = (t, sel) =>
  t.page
    .locator(sel)
    .first()
    .evaluate((e) => {
      const r = e.getBoundingClientRect()
      return { x: r.x, y: r.y, w: r.width, h: r.height }
    })
// 줄(sel) 안에 보이는 뒤로(9 BackButton) 하나의 형태와 위치 — box = 버튼 상자 왼쪽 − 줄의 시작 끝선(줄 왼쪽 + 안쪽 여백) ·
//   ink = 화살표 잉크 왼쪽(그림 칸 왼쪽 + (첫 path 기하 왼쪽 − 선 굵기 절반) × (그림 너비 ÷ viewBox 24)) − 시작 끝선 · 규칙 4.7 「뒤로 자리」(결정 139 · 146 — 당기지 않음 · 147부터 문서 템플릿 앱 바만)
const backAt = (t, sel) =>
  t.page
    .locator(sel)
    .first()
    .evaluate((b) => {
      const shown = [...b.querySelectorAll('[data-slot="back-button"]')].filter(
        (e) => e.getClientRects().length > 0
      )
      const e = shown[0]
      const line = b.getBoundingClientRect()
      const pad = parseFloat(getComputedStyle(b).paddingInlineStart)
      const svg = e?.querySelector("svg")
      const path = svg?.querySelector("path")
      let edge = null
      const box = e ? e.getBoundingClientRect().left - (line.left + pad) : null
      if (path) {
        // getBBox — 선 굵기를 뺀 기하(엔진마다 같음). getBoundingClientRect는 firefox가 선 일부를 넣어 1.3 갈렸다(2026-12-05)
        const s = svg.getBoundingClientRect().width / 24
        const sw = parseFloat(getComputedStyle(path).strokeWidth)
        const ink =
          svg.getBoundingClientRect().left + (path.getBBox().x - sw / 2) * s
        edge = ink - (line.left + pad)
      }
      return {
        shown: shown.length,
        iconOnly: e?.hasAttribute("data-icon-only") ?? null,
        name: e?.getAttribute("aria-label") ?? e?.textContent.trim(),
        first: b.firstElementChild?.contains(e) ?? false,
        box,
        edge,
      }
    })
// 헤더의 상위 링크(parentLink)와 제목의 위치 — 제목 · 링크 상자 왼쪽이 본문(page-main) 시작선인지 · 링크가 제목 위 자기 줄인지(규칙 4.7 · 결정 147)
const parentLine = (t, id) =>
  t.page.locator(`[data-testid="${id}"]`).evaluate((root) => {
    const R = (e) => e && e.getBoundingClientRect()
    const head = root.querySelector('[data-slot="page-head"]')
    const title = R(head.querySelector("h1, h2"))
    const main = R(root.querySelector('[data-slot="page-main"]'))
    const rows = [...head.querySelectorAll('[data-slot="page-parent"]')]
    const a = rows[0]?.querySelector("a")
    const link = R(a)
    return {
      parents: rows.length,
      titleX: title.x,
      mainX: main.x,
      link: link && {
        x: link.x,
        w: link.width,
        h: link.height,
        bottom: link.bottom,
      },
      titleTop: title.top,
      name: a && (a.getAttribute("aria-label") ?? a.textContent.trim()),
      href: a?.getAttribute("href") ?? null,
    }
  })
/** 제목 시작선 불변 — with는 상위 링크를 전달한 템플릿, without은 전달하지 않은 템플릿. 두 너비 모두 제목 왼쪽 = 본문 시작선.
 *  same이면 두 템플릿의 배치가 같아 제목 X 절대값도 같음(폼은 링크 없는 데모가 가운데 정렬이라 본문 시작선에서의 거리로 견줌) */
const titleStart =
  (withId, withoutId, name, same = true) =>
  async (t) => {
    for (const width of [360, 1280]) {
      await t.page.setViewportSize({ width, height: 900 })
      await t.open()
      const a = await parentLine(t, withId)
      t.eq(a.parents, 1, `${width} 상위 링크 줄 하나`)
      t.near(
        a.titleX,
        a.mainX,
        0.5,
        `${width} 제목 = 본문 시작선(${a.titleX} · ${a.mainX})`
      )
      t.near(a.link.x, a.mainX, 0.5, `${width} 링크 상자 = 본문 시작선`)
      t.ok(a.link.bottom <= a.titleTop, `${width} 링크는 제목 위 자기 줄`)
      t.ok(
        a.link.w >= 24 && a.link.h >= 24,
        `${width} 누르는 상자 24 이상(${a.link.w}×${a.link.h} · WCAG 2.5.8)`
      )
      t.eq(a.name, name, `${width} 이름 = 상위 화면 이름`)
      t.ok(a.href?.startsWith("/"), `${width} 주소`)
      if (withoutId) {
        const b = await parentLine(t, withoutId)
        t.eq(b.parents, 0, `${width} 안 넘긴 템플릿은 상위 링크 없음`)
        t.near(
          b.titleX,
          b.mainX,
          0.5,
          `${width} 안 넘긴 템플릿 제목 = 본문 시작선`
        )
        if (same)
          t.near(a.titleX, b.titleX, 0.5, `${width} 있든 없든 제목 X 같음`)
        else
          t.near(
            a.titleX - a.mainX,
            b.titleX - b.mainX,
            0.5,
            `${width} 있든 없든 본문 시작선에서 제목까지 같음`
          )
      }
    }
  }

// ── 화면 너비 밴드(결정 161 G4 — docs/누락-기능-G-판정.md G4-1 … 9) ──
/** 첫 화면 밴드의 위치 — 밴드 · 글 영역 안쪽(글 영역 Container의 안쪽 상자) · 그림 · 본문 시작선 · 제목 글 · 버튼 · 바탕이 accent-soft인지(같은 값을 칠한 테스트 칸과 견줌).
 *  scope는 밴드와 그 아래 본문을 함께 담은 요소(컴포넌트 페이지 섹션 · 셸 데모 main) */
const heroAt = (loc) =>
  loc.evaluate((scope) => {
    const R = (e) => e && e.getBoundingClientRect()
    const cs = (e) => getComputedStyle(e)
    const hero = scope.querySelector(".kui-hero")
    const box = scope.querySelector(".kui-hero-text > .kui-container")
    const b = R(box)
    const pad = parseFloat(cs(box).paddingInlineStart)
    const padEnd = parseFloat(cs(box).paddingInlineEnd)
    const media = scope.querySelector(".kui-hero-media")
    const h1 = hero.querySelector("h1")
    const main = R(scope.querySelector('[data-slot="page-main"]'))
    const probe = document.createElement("div")
    probe.style.background = "var(--accent-soft)"
    hero.parentElement.append(probe)
    const soft = cs(probe).backgroundColor
    probe.remove()
    const text = scope.querySelector(".kui-hero-text")
    return {
      hero: R(hero),
      textLeft: b.left + pad,
      textRight: b.right - padEnd,
      text: R(text),
      padBlock: [cs(text).paddingTop, cs(text).paddingBottom],
      media: media && R(media),
      main: { x: main.x, w: main.width },
      size: cs(h1).fontSize,
      lh: cs(h1).lineHeight,
      h1s: hero.querySelectorAll("h1").length,
      named: hero.getAttribute("aria-labelledby") === h1.id && h1.id !== "",
      buttons: [...hero.querySelectorAll(".kui-button")].map((x) => {
        const r = R(x)
        return {
          text: x.textContent.trim(),
          v: x.getAttribute("data-variant"),
          x: r.x,
          w: r.width,
        }
      }),
      bg: cs(hero).backgroundColor,
      soft,
      gut: pad,
    }
  })
/** 첫 화면 밴드 판정 형태 세트 — 밴드 너비로 나란히(760부터) · 스택, 제목 단계(1024부터 60/60)를 고른다 */
function heroShape(t, a, where, { media = true } = {}) {
  const W = a.hero.width
  t.eq(a.h1s, 1, `${where} 밴드 안 h1 하나`)
  t.ok(a.named, `${where} 밴드(section) 이름 = h1(aria-labelledby)`)
  t.eq(a.bg, a.soft, `${where} 바탕 accent-soft(G4-5)`)
  t.eq(a.padBlock, ["64px", "64px"], `${where} 글 위아래 64(G4-6)`)
  t.near(
    a.textLeft,
    a.main.x,
    0.5,
    `${where} 글 왼쪽 = 본문 시작선(${a.textLeft} · ${a.main.x})`
  )
  t.eq(
    [a.size, a.lh],
    W >= 1024 ? ["60px", "60px"] : ["35px", "40px"],
    `${where} 밴드 ${W} 제목 디스플레이 스케일(G4-9 · G5)`
  )
  if (W >= 760) {
    // 글 몫 = 페이지 열(c = 본문 너비)의 60%, 그 끝에서 그림 시작(G4-2) · 글과 그림 사이 --gut
    t.near(
      a.textRight + a.gut - a.main.x,
      a.main.w * 0.6,
      1,
      `${where} 글 영역 = 페이지 열의 60%`
    )
    if (!media) {
      t.eq(a.media, null, `${where} 그림 없음`)
      return
    }
    t.near(
      a.media.left - a.main.x,
      a.main.w * 0.6,
      1,
      `${where} 그림 시작 = 페이지 열 60% 위치`
    )
    t.near(a.media.right, a.hero.right, 0.5, `${where} 그림 끝 = 밴드 끝(G4-8)`)
    t.near(a.media.top, a.hero.top, 0.5, `${where} 그림 위 = 밴드 위`)
    t.near(
      a.media.bottom,
      a.hero.bottom,
      0.5,
      `${where} 그림 아래 = 밴드 아래(밴드 높이 전체)`
    )
  } else {
    t.near(
      a.textRight,
      a.main.x + a.main.w,
      0.5,
      `${where} 좁은 밴드 글 = 본문 너비`
    )
    if (!media) return
    t.ok(a.media.top >= a.text.bottom - 0.5, `${where} 그림은 글 아래(G4-3)`)
    t.near(a.media.left, a.hero.left, 0.5, `${where} 그림 왼쪽 = 밴드 끝`)
    t.near(a.media.right, a.hero.right, 0.5, `${where} 그림 오른쪽 = 밴드 끝`)
    t.near(a.media.height, (a.media.width * 9) / 16, 1, `${where} 그림 16:9`)
    t.near(a.media.bottom, a.hero.bottom, 0.5, `${where} 그림 아래 = 밴드 아래`)
  }
}
/** 밴드 헤더의 위치 — 밴드 · 위아래 여백 · 제목 · 본문 시작선 · 상위 링크 글 색 = 제목 글 색 · 바탕 */
const bandAt = (loc) =>
  loc.evaluate((scope) => {
    const R = (e) => e && e.getBoundingClientRect()
    const cs = (e) => getComputedStyle(e)
    const band = scope.querySelector('[data-slot="page-band"]')
    const page = scope.querySelector(".kui-page")
    const h1 = band.querySelector("h1")
    const link = band.querySelector('[data-slot="page-parent"] a')
    // 본문 시작선 — 본문 쪽 템플릿의 안쪽 왼쪽(필터 영역이 있으면 필터 영역 왼쪽 · 폼 한 열이면 그 열 왼쪽)
    const main = R(page.querySelector(".kui-form-column") ?? page)
    const probe = document.createElement("div")
    probe.style.background = "var(--accent-soft)"
    band.append(probe)
    const soft = cs(probe).backgroundColor
    probe.remove()
    return {
      band: R(band),
      pad: [cs(band).paddingTop, cs(band).paddingBottom],
      sec: cs(page).rowGap,
      title: h1 && R(h1),
      hidden: h1 ? R(h1).width <= 1 : null,
      h1s: scope.querySelectorAll("h1").length,
      inBand: band.querySelectorAll("h1").length,
      link: link && {
        color: cs(link).color,
        deco: cs(link).textDecorationLine,
        x: R(link).x,
      },
      titleColor: h1 && cs(h1).color,
      main: { x: main.x, y: main.y },
      bodyTop: R(page).top,
      bg: cs(band).backgroundColor,
      soft,
    }
  })
function bandShape(t, a, where) {
  t.eq(a.bg, a.soft, `${where} 바탕 accent-soft(G4-5)`)
  t.eq(
    a.pad,
    [a.sec, a.sec],
    `${where} 밴드 위아래 = 템플릿 값 --sec(G4-7 · ${a.sec})`
  )
  t.eq(a.inBand, 1, `${where} h1은 밴드 안 하나`)
  t.eq(a.h1s, 1, `${where} 페이지 안 h1 하나`)
  t.ok(a.bodyTop >= a.band.bottom - 0.5, `${where} 본문은 밴드 아래`)
  if (!a.hidden) t.near(a.title.x, a.main.x, 0.5, `${where} 제목 = 본문 시작선`)
  if (a.link) {
    t.eq(
      a.link.color,
      a.titleColor,
      `${where} 밴드 안 상위 링크는 둘레 글 색(--link가 accent-soft 위 4.39 — AA)`
    )
    t.eq(a.link.deco, "underline", `${where} 밑줄 그대로`)
    t.near(a.link.x, a.main.x, 0.5, `${where} 상위 링크 = 본문 시작선`)
  }
}
const section = (t, id) => t.page.locator(`[data-demo="${id}"]`)

// ── 사이드 영역 sticky(결정 161 G7) ──
const ASIDE = (id) => `[data-testid="${id}"] [data-slot="page-aside"]`
const MAIN = (id) => `[data-testid="${id}"] [data-slot="page-main"]`
/** 사이드 영역 슬롯의 sticky — 표시(data-follow) · position · 화면 위 위치 · 높이 · 위 틈(--kui-sec 측정값) · 헤더 높이(--kui-header-h를 길이로 풀어 측정) */
const followAt = (t, sel) =>
  t.page
    .locator(sel)
    .first()
    .evaluate((e) => {
      const c = getComputedStyle(e)
      const probe = document.createElement("div")
      probe.style.cssText =
        "position:absolute;visibility:hidden;height:var(--kui-header-h)"
      e.append(probe)
      const head = probe.offsetHeight
      probe.remove()
      const r = e.getBoundingClientRect()
      return {
        follow: e.getAttribute("data-follow"),
        position: c.position,
        y: r.y,
        h: r.height,
        bottom: r.bottom,
        sec: parseFloat(c.getPropertyValue("--kui-sec")),
        head,
      }
    })
/** 표시(data-follow)가 v가 될 때까지 — 길이 측정은 ResizeObserver 다음 프레임에 돈다(observeSize) */
const followIs = (t, sel, v) =>
  t.page.waitForFunction(
    ([s, want]) =>
      document.querySelector(s)?.getAttribute("data-follow") === want,
    [sel, v]
  )
/** 문서에서 사이드 영역 위 끝 위치(스크롤 0 기준) */
const docTop = (t, sel) =>
  t.page
    .locator(sel)
    .first()
    .evaluate((e) => e.getBoundingClientRect().top + window.scrollY)

const shown = (t, sel) =>
  t.page
    .locator(sel)
    .first()
    .evaluate((e) => getComputedStyle(e).display !== "none")

// 테스트 이름은 글자 그대로 적는다 — 점검 표(check:checklist)가 이름으로 행을 찾는다
const regionOrder = (order) => async (t) => {
  await t.open()
  t.eq(await t.page.locator("main").count(), 1, "컴포넌트 페이지 main 하나")
  const f = await inFrame(t)
  const marks = await landmarks(f)
  t.eq(
    marks.filter((m) => order.includes(m)),
    order,
    "영역 순서"
  )
  t.eq(await f.locator("main").count(), 1, "템플릿 안 main 하나")
  t.eq(await f.locator("main").getAttribute("id"), "main", "id=main")
  t.eq(await f.locator("main").getAttribute("tabindex"), "-1", "tabindex")
  t.eq(await f.locator("h1").count(), 1, "h1 하나")
}
const narrowNoOverflow = async (t) => {
  await t.open()
  const f = await inFrame(t, "frame-narrow")
  t.eq(await inner(f), 0, "넘침")
}

/** 본문 건너뛰기 링크 — 템플릿의 첫 포커스 · #main · 포커스 전에는 1px 숨김 · 포커스이면 보임(결정 174 D4) */
const skipLink = async (t) => {
  await t.open()
  const f = await inFrame(t)
  const a = f.locator('[data-slot="skip-link"]')
  t.eq(await a.count(), 1, "하나")
  t.eq(await a.getAttribute("href"), "#main", "#main으로")
  t.eq((await a.textContent()).trim(), "본문 바로 가기", "글")
  t.eq(
    await f
      .locator("body")
      .evaluate(
        (b) =>
          b.querySelector(
            "a[href], button, input, select, textarea, [tabindex]:not([tabindex='-1'])"
          )?.dataset.slot
      ),
    "skip-link",
    "첫 포커스 위치"
  )
  const hidden = await a.boundingBox()
  t.ok(hidden && hidden.width <= 1 && hidden.height <= 1, "포커스 전 감춤")
  await a.focus()
  // 포커스가 옮긴 위치가 멈춘 뒤 측정한다(check:test-waits ⑪)
  const shown = await t.box(a, { frames: 3 })
  t.ok(shown && shown.width > 40 && shown.height > 16, "포커스이면 보임")
  t.eq(
    await a.evaluate((e) => getComputedStyle(e).position),
    "fixed",
    "왼쪽 위에 고정"
  )
}

const siteFrame = {
  slug: "site-frame",
  tests: {
    "site-frame 본문 건너뛰기 링크(결정 174 D4)": skipLink,
    "site-frame 영역 순서 header → main → footer — main 하나 · id=main · 컴포넌트 페이지 main도 하나":
      regionOrder(["header", "main", "footer"]),
    "site-frame 너비 360 — 템플릿 안 가로 넘침 0": narrowNoOverflow,
    "site-frame 로고 글 14/20 · 600(W2 판정 7 — 81 로고 행과 같은 값) · 좁으면 가로 메뉴 대신 드로어 버튼":
      async (t) => {
        await t.open()
        const f = await inFrame(t)
        const brand = f.locator('[data-slot="site-brand"]')
        t.eq(
          await brand.evaluate((e) => {
            const s = getComputedStyle(e)
            return [s.fontSize, s.lineHeight, s.fontWeight]
          }),
          ["14px", "20px", "600"],
          "로고 글"
        )
        const n = await inFrame(t, "frame-narrow")
        t.eq(
          await n
            .locator('[data-slot="site-brand"]')
            .evaluate((e) => getComputedStyle(e).display !== "none"),
          true,
          "좁아도 로고"
        )
      },
  },
}

// ── 셸 슬롯(결정 161 G1) — 셸 템플릿 데모(/frame-demo/site-frame)을 페이지로 열어 검사한다(iframe 없이 — 너비를 바꿔 컨테이너 쿼리를 본다) ──
const SF = {
  brand: '[data-slot="site-brand"]',
  nav: '[data-slot="nav-links"]',
  search: '[data-slot="site-search"]',
  searchOpen: '[data-slot="site-search-open"]',
  tool: '[data-slot="header-icon-link"]',
  theme: '[data-slot="site-theme"]',
  action: '[data-slot="site-action"]',
  account: '[data-slot="site-header"] [data-slot="site-account"]',
  drawerOpen: '[data-slot="site-header"] [data-nav-trigger]',
}
/** 헤더 안 슬롯마다 보이면 왼쪽 끝(보이지 않으면 null) */
const slotsAt = (t) =>
  t.page.evaluate((m) => {
    const out = {}
    for (const [k, sel] of Object.entries(m)) {
      const el = document.querySelector(sel)
      const r = el?.getBoundingClientRect()
      out[k] =
        el && el.getClientRects().length && r.width > 0 ? Math.round(r.x) : null
    }
    return out
  }, SF)
/** 드로어(메뉴) 아래 그룹 — 행마다 [슬롯 이름, 글] */
const drawerRows = (t) =>
  t.page
    // 드로어 아래 묶음(div) — 주 메뉴 · 영역 문서 메뉴의 목록(ul)도 같은 클래스라 요소로 가린다
    .locator('[data-slot="drawer"] div.kui-nav-rows')
    .evaluate((box) =>
      [...box.children].map((c) => [
        c.getAttribute("data-slot") ??
          c.querySelector("[data-slot]")?.getAttribute("data-slot"),
        c.textContent.trim(),
      ])
    )
/** 메뉴 드로어를 열고 다 나타날 때까지 */
const openNavDrawer = async (t) => {
  await hydrated(t, SF.drawerOpen)
  await t.page.locator(SF.drawerOpen).click()
  await shownSlot(t, "drawer")
}

const siteSlots = {
  slug: "site-frame",
  path: "/frame-demo/site-frame",
  tests: {
    "site-frame 헤더 슬롯 순서(결정 161 G1-1) — 로고 → 메뉴 → 검색 → 아이콘 링크 → 모드 → 주요 액션 → 계정 · 1280 · 1024 드로어 버튼 없음 · 가로 넘침 0":
      async (t) => {
        for (const width of [1280, 1024]) {
          await t.page.setViewportSize({ width, height: 800 })
          await t.open()
          const at = await slotsAt(t)
          const order = [
            "brand",
            "nav",
            "search",
            "tool",
            "theme",
            "action",
            "account",
          ]
          for (const k of order) t.ok(at[k] != null, `${width} ${k} 보임`)
          for (let i = 1; i < order.length; i++)
            t.ok(
              at[order[i - 1]] < at[order[i]],
              `${width} ${order[i - 1]} → ${order[i]}`
            )
          t.eq(at.searchOpen, null, `${width} 돋보기 버튼 없음`)
          t.eq(at.drawerOpen, null, `${width} 드로어 버튼 없음`)
          t.eq(await t.overflow(), 0, `${width} 넘침`)
        }
      },
    "site-frame 좁은 너비 옮김(결정 161 G1-2 · 3) — 1023 검색은 돋보기 · 메뉴 · 모드 · 계정은 드로어 · 800 주요 액션은 헤더(드로어 줄 없음) · 639 · 360 주요 액션은 드로어 줄 · 넘침 0":
      async (t) => {
        await t.page.setViewportSize({ width: 1023, height: 800 })
        await t.open()
        let at = await slotsAt(t)
        t.eq(at.search, null, "1023 검색 필드 숨음")
        t.ok(at.searchOpen != null, "1023 돋보기 버튼")
        t.eq(
          [at.nav, at.theme, at.account],
          [null, null, null],
          "1023 메뉴 · 모드 · 계정 숨음"
        )
        t.ok(
          at.action != null && at.drawerOpen != null,
          "1023 주요 액션 · 드로어 버튼"
        )
        await t.page.setViewportSize({ width: 800, height: 800 })
        await t.open()
        at = await slotsAt(t)
        t.ok(at.action != null, "800 주요 액션 헤더")
        await openNavDrawer(t)
        t.eq(
          (await drawerRows(t)).map((r) => r[0]),
          ["site-account", "theme-toggle"],
          "800 드로어 아래 그룹 — 계정 · 모드(주요 액션은 헤더에 있어 없음)"
        )
        for (const width of [639, 360]) {
          await t.page.setViewportSize({ width, height: 800 })
          await t.open()
          at = await slotsAt(t)
          t.eq(at.action, null, `${width} 주요 액션 헤더에서 숨음`)
          t.eq(await t.overflow(), 0, `${width} 넘침`)
          await openNavDrawer(t)
          const lines = await sheetLines(t)
          t.eq(
            lines.start,
            lines.title,
            `${width} 드로어 행 상자 = 제목 시작선(${lines.at} — 결정 225)`
          )
          const rows = await drawerRows(t)
          t.eq(
            rows.map((r) => r[0]),
            ["site-action-row", "site-account", "theme-toggle"],
            `${width} 드로어 아래 그룹 — 주요 액션 · 계정 · 모드`
          )
          t.eq(rows[0][1], "견적 요청", `${width} 주요 액션 바 글`)
        }
      },
    "site-frame 검색 돋보기 → 위 드로어(결정 161 G1-2) — 360 버튼 이름 = 검색 이름 · 위 끝 화면 너비 · 필드에 포커스 · 보내면 드로어가 닫히고 결과 주소 q · Esc는 버튼으로":
      async (t) => {
        await t.page.setViewportSize({ width: 360, height: 800 })
        await t.open()
        await hydrated(t, SF.searchOpen)
        t.eq((await named(t, SF.searchOpen)).name, "상품 검색", "버튼 이름")
        await t.page.locator(SF.searchOpen).click()
        await shownSlot(t, "drawer")
        const d = await t.box('[data-slot="drawer"]')
        t.near(d.y, 0, 0.5, "위 끝")
        t.near(d.w, 360, 0.5, "화면 너비")
        const form = t.page.locator('[data-slot="drawer"] [role="search"]')
        t.eq(
          await form.getAttribute("aria-label"),
          "상품 검색",
          "검색 영역 이름"
        )
        await t.page.waitForFunction(
          () =>
            document.activeElement?.closest(
              '[data-slot="drawer"] [role="search"]'
            ) != null
        )
        await t.type("담요")
        await t.page.keyboard.press("Enter")
        await t.page.waitForURL(/[?&]q=%EB%8B%B4%EC%9A%94/)
        await gone(t, "drawer")
        t.eq(await form.count(), 0, "보내면 드로어 닫힘")
        await t.page.locator(SF.searchOpen).click()
        await shownSlot(t, "drawer")
        await t.page.keyboard.press("Escape")
        await gone(t, "drawer")
        await focusIs(t, "site-search-open", "Esc 뒤 포커스")
      },
    "site-frame 계정 메뉴(결정 161 G1-4) — 1280 이니셜 32 + 이름 · 이름 「사용자 메뉴: 김담당」 · Enter로 열면 첫 항목 · 두 그룹 · Esc는 버튼으로 · 로그아웃은 메뉴가 닫힌 뒤 누름":
      async (t) => {
        await t.page.setViewportSize({ width: 1280, height: 800 })
        await t.open()
        await hydrated(t, SF.account)
        const btn = t.page.locator(SF.account)
        t.eq(await accName(t, SF.account), "사용자 메뉴: 김담당", "버튼 이름")
        t.eq(
          await btn.locator('[data-slot="avatar"]').evaluate((e) => {
            const r = e.getBoundingClientRect()
            return [
              r.width,
              r.height,
              e.querySelector("[data-initial]")?.getAttribute("data-initial"),
            ]
          }),
          [32, 32, "김"],
          "이니셜 32"
        )
        t.eq(
          await btn.locator(".kui-site-account-name").textContent(),
          "김담당",
          "이름 글"
        )
        await btn.focus()
        await t.page.keyboard.press("Enter")
        await t.page.locator(MENU).waitFor()
        await settle(t)
        t.eq(
          (await menuItems(t)).map((i) => i[0]),
          ["내 계정", "주문 내역", "로그아웃"],
          "항목"
        )
        t.eq(await menuGroups(t).then((g) => g.length), 2, "두 그룹(구분선)")
        t.eq(await activeText(t), "내 계정", "첫 항목 포커스")
        await t.page.keyboard.press("Escape")
        await menuClosed(t)
        await focusIs(t, "site-account", "Esc 뒤 포커스")
        await btn.click()
        await t.page.locator(MENU).waitFor()
        await settle(t)
        await t.page
          .locator(`${MENU} [role^="menuitem"]`, { hasText: "로그아웃" })
          .click()
        await menuClosed(t)
        await t.page.waitForFunction(() =>
          location.search.includes("at=logout")
        )
        t.ok(true, "로그아웃 누름")
      },
    "site-frame 헤더 위 밴드(결정 161 G1-6) — 붙은 헤더 밖 위(region · 헤더 앞) · --kui-top-h = 밴드 높이 · 내리면 밴드는 사라지고 헤더는 화면 위에 붙음":
      async (t) => {
        await t.page.setViewportSize({ width: 1280, height: 700 })
        await t.open({ shell: "long" })
        const top = await t.page.evaluate(() => {
          const note = document.querySelector('[data-slot="site-top"]')
          const head = document.querySelector('[data-slot="site-header"]')
          const box = note.closest('[data-slot="banner"]')
          const probe = document.createElement("div")
          probe.style.cssText = "position:absolute;height:var(--kui-top-h)"
          document.body.append(probe)
          const topH = probe.offsetHeight
          probe.remove()
          return {
            role: note.getAttribute("role"),
            inHeader: !!note.closest("header"),
            before: !!(
              box.compareDocumentPosition(head) &
              Node.DOCUMENT_POSITION_FOLLOWING
            ),
            h: box.getBoundingClientRect().height,
            headY: head.getBoundingClientRect().y,
            topH,
          }
        })
        t.eq(top.role, "region", "밴드 region(이름 있는 랜드마크 — axe region)")
        t.eq(top.inHeader, false, "헤더 밖")
        t.eq(top.before, true, "헤더 앞")
        t.ok(top.h > 0, "밴드 높이")
        t.near(top.headY, top.h, 0.5, "헤더는 밴드 아래에서 시작")
        t.near(top.topH, top.h, 0.5, "--kui-top-h = 밴드 높이")
        await t.scrolledTo(600, { scrolled: true })
        const after = await t.page.evaluate(() => ({
          strip: document
            .querySelector('[data-slot="site-top"]')
            .closest('[data-slot="banner"]')
            .getBoundingClientRect().bottom,
          head: document
            .querySelector('[data-slot="site-header"]')
            .getBoundingClientRect().y,
        }))
        t.ok(after.strip <= 0, `밴드가 화면 위로 사라짐(${after.strip})`)
        t.near(after.head, 0, 0.5, "헤더는 화면 위에 붙음")
      },
    "site-frame 푸터(결정 161 G1-5) — 여러 열 → 로고 행 → 글 행 → 하단 메뉴 · 열 제목 h2 · 1280 열 나란히 · 360 한 열 · 짧은 페이지는 셸이 화면을 채워 푸터가 화면 아래":
      async (t) => {
        for (const width of [1280, 360]) {
          await t.page.setViewportSize({ width, height: 900 })
          await t.open()
          const f = await t.page.evaluate(() => {
            const foot = document.querySelector('[data-slot="site-footer"]')
            const y = (sel) => foot.querySelector(sel).getBoundingClientRect().y
            return {
              order: [
                y('[data-slot="site-footer-groups"]'),
                y('[data-slot="site-footer-brand"]'),
                y(".kui-site-frame-line"),
                y(".kui-site-footer-nav"),
              ],
              heads: [...foot.querySelectorAll("h2")].map((h) =>
                h.textContent.trim()
              ),
              groups: [...foot.querySelectorAll(".kui-site-frame-group")].map(
                (g) => g.getBoundingClientRect().y
              ),
              bottom: foot.getBoundingClientRect().bottom,
              doc: document.documentElement.scrollHeight,
              vh: innerHeight,
            }
          })
          for (let i = 1; i < f.order.length; i++)
            t.ok(f.order[i - 1] < f.order[i], `${width} 푸터 차례 ${i}`)
          t.eq(f.heads, ["쇼핑", "고객 지원"], `${width} 열 제목 h2`)
          if (width === 1280) {
            t.near(f.groups[0], f.groups[1], 0.5, "1280 열 나란히")
            t.eq(f.doc, f.vh, "1280 짧은 페이지 — 스크롤 없음")
            t.near(f.bottom, f.vh, 0.5, "1280 푸터 아래 끝 = 화면 아래")
          } else t.ok(f.groups[1] > f.groups[0], "360 한 열씩")
          t.eq(await t.overflow(), 0, `${width} 넘침`)
        }
      },
    "site-frame 새 슬롯 없이(shell=bare · 결정 161 G1) — 검색 · 주요 액션 · 계정 · 위 밴드 · 푸터 열 · 로고 행 없음 · 360 드로어 아래 그룹은 모드 행만":
      async (t) => {
        await t.page.setViewportSize({ width: 360, height: 800 })
        await t.open({ shell: "bare" })
        t.eq(
          await t.page.evaluate(() =>
            [
              "site-search",
              "site-search-open",
              "site-action",
              "site-account",
              "site-top",
              "site-footer-groups",
              "site-footer-brand",
            ].map((s) => document.querySelectorAll(`[data-slot="${s}"]`).length)
          ),
          [0, 0, 0, 0, 0, 0, 0],
          "새 슬롯 없음"
        )
        await openNavDrawer(t)
        t.eq(
          (await drawerRows(t)).map((r) => r[0]),
          ["theme-toggle"],
          "드로어 아래 그룹"
        )
        t.eq(
          await t.page.locator('[data-slot="site-settings-open"]').count(),
          0,
          "보기 설정 없음"
        )
      },
    "site-frame 보기 설정(결정 214) — 1280 아이콘 링크 → 설정 → 모드 순서 · 이름 = label · Enter로 열면 팝오버 안으로 · 묶음 셋(이름 · 설명) · 지금 것 aria-current · 선택지는 주소만 바꿈(기록 그대로 · 스크롤 그대로) · Esc는 버튼으로":
      async (t) => {
        await t.page.setViewportSize({ width: 1280, height: 800 })
        await t.open({ shell: "settings", density: "compact" })
        const OPEN = '[data-slot="site-settings-open"]'
        const at = await t.page.evaluate(
          (sels) =>
            sels.map((s) =>
              Math.round(document.querySelector(s).getBoundingClientRect().x)
            ),
          [SF.tool, OPEN, SF.theme]
        )
        t.ok(at[0] < at[1] && at[1] < at[2], `아이콘 링크 → 설정 → 모드 ${at}`)
        await hydrated(t, OPEN)
        t.eq((await named(t, OPEN)).name, "보기 설정", "버튼 이름")
        await t.page.locator(OPEN).focus()
        await t.page.keyboard.press("Enter")
        await shownSlot(t, "site-settings")
        await settle(t)
        t.ok(
          await t.page.evaluate(() =>
            Boolean(
              document.activeElement?.closest('[data-slot="popover-panel"]')
            )
          ),
          "포커스가 팝오버 안"
        )
        const groups = await t.page.$$eval(
          '[data-slot="site-settings-group"]',
          (gs) =>
            gs.map((g) => [
              document.getElementById(g.getAttribute("aria-labelledby"))
                .textContent,
              Boolean(g.getAttribute("aria-describedby")),
              [...g.querySelectorAll('[aria-current="true"]')].map(
                (a) => a.textContent
              ),
            ])
        )
        t.eq(
          groups,
          [
            ["테마", true, ["기본"]],
            ["밀도", true, ["촘촘"]],
            ["radius", true, ["기본"]],
          ],
          "묶음 · 설명 · 지금 것"
        )
        const before = await t.page.evaluate(() => history.length)
        await t.page
          .locator('[data-slot="site-settings"] a', { hasText: "넉넉" })
          .click()
        await t.page.waitForFunction(() =>
          location.search.includes("density=roomy")
        )
        await t.page
          .locator('[data-slot="site-settings"] a[aria-current="true"]', {
            hasText: "넉넉",
          })
          .waitFor()
        t.eq(
          await t.page.evaluate(() => history.length),
          before,
          "기록을 더하지 않음(replace)"
        )
        t.ok(
          await t.page.locator('[data-slot="site-settings"]').isVisible(),
          "고른 뒤에도 팝오버가 열려 있음"
        )
        await t.page.keyboard.press("Escape")
        await gone(t, "site-settings")
        await focusIs(t, "site-settings-open", "Esc 뒤 포커스")
      },
    "site-frame 보기 설정 좁은 너비(결정 214) — 1023 헤더 설정 버튼 숨음 · 360 드로어 아래 그룹 영역 문서 메뉴 → 모드 → 보기 설정(묶음 셋) · 넘침 0":
      async (t) => {
        await t.page.setViewportSize({ width: 1023, height: 800 })
        await t.open({ shell: "settings" })
        t.eq(
          await t.page
            .locator('[data-slot="site-settings-bar"]')
            .evaluate((e) => e.getClientRects().length),
          0,
          "1023 헤더 설정 버튼 숨음"
        )
        await t.page.setViewportSize({ width: 360, height: 800 })
        await t.open({ shell: "settings" })
        t.eq(await t.overflow(), 0, "360 넘침")
        await openNavDrawer(t)
        t.eq(
          (await drawerRows(t)).map((r) => r[0]),
          ["site-section-nav", "theme-toggle", "site-settings-row"],
          "드로어 아래 그룹"
        )
        t.eq(
          await t.page.$$eval(
            '[data-slot="drawer"] [data-slot="site-settings-group"]',
            (gs) => gs.length
          ),
          3,
          "드로어 안 묶음 셋"
        )
      },
    "site-frame 영역 문서 메뉴(sectionNav) — 360 드로어 안 주 메뉴 아래 · 이름 nav · 지금 위치를 품은 묶음만 펼침 · 지금 줄 aria-current · 묶음 머리 Enter로 펼침 · 넓으면 없음":
      async (t) => {
        await t.page.setViewportSize({ width: 1280, height: 800 })
        await t.open({ shell: "settings" })
        t.eq(
          await t.page.locator('[data-slot="site-section-nav"]').count(),
          0,
          "넓으면 그리지 않음(드로어 닫힘)"
        )
        await t.page.setViewportSize({ width: 360, height: 800 })
        await t.open({ shell: "settings" })
        await openNavDrawer(t)
        const nav = t.page.getByRole("navigation", { name: "도움말" })
        t.eq(await nav.count(), 1, "nav 이름")
        const groups = () =>
          nav
            .locator("details")
            .evaluateAll((ds) =>
              ds.map((d) => [d.querySelector("summary").textContent, d.open])
            )
        t.eq(
          await groups(),
          [
            ["주문하기", true],
            ["배송 · 반품", false],
          ],
          "지금 위치를 품은 묶음만 펼침"
        )
        t.eq(
          await nav.locator('[aria-current="page"]').allTextContents(),
          ["보기 설정 데모"],
          "지금 줄"
        )
        const head = nav.locator("summary", { hasText: "배송 · 반품" })
        await head.focus()
        await t.page.keyboard.press("Enter")
        await t.page.waitForFunction(
          () =>
            [...document.querySelectorAll('[data-slot="site-section-group"]')]
              .map((d) => d.open)
              .join() === "true,true"
        )
        t.eq((await groups())[1], ["배송 · 반품", true], "Enter로 펼침")
        t.eq(
          await nav
            .locator("details")
            .nth(1)
            .locator("a")
            .evaluateAll((as) =>
              as.map((a) => a.getBoundingClientRect().height > 0)
            ),
          [true, true],
          "펼친 묶음의 줄 보임"
        )
      },
  },
}

const adminFrame = {
  slug: "admin-frame",
  tests: {
    "admin-frame 본문 건너뛰기 링크(결정 174 D4)": skipLink,
    "admin-frame 영역 순서 nav → header → main — main 하나 · id=main · 컴포넌트 페이지 main도 하나(사이드 내비게이션은 aside가 아닌 nav — 결정 174 D2)":
      regionOrder(["nav", "header", "main"]),
    "admin-frame 너비 360 — 템플릿 안 가로 넘침 0": narrowNoOverflow,
    "admin-frame 상단 바 높이 = 헤더와 같은 식(토큰 c-h · gut · k의 합 — 측정한 값끼리 비교) · 인쇄에서 빠지는 영역(data-slot top-bar)":
      async (t) => {
        await t.open()
        const f = await inFrame(t)
        const bar = f.locator('[data-slot="top-bar"]')
        const [h, want] = await bar.evaluate((e) => {
          const s = getComputedStyle(e)
          const d = document.createElement("i")
          d.style.height =
            "calc(var(--kui-c-h) + var(--kui-gut) + var(--kui-k))"
          d.style.position = "absolute"
          e.append(d)
          const w = d.getBoundingClientRect().height
          d.remove()
          return [parseFloat(s.height), w]
        })
        t.near(h, want, 0.5, "상단 바 높이")
      },
    "admin-frame 너비 360 상단 바 현재 위치 — 링크마다 누르는 상자 24×24 이상(WCAG 2.5.8 · 상위 이동을 혼자 맡음 · 결정 147)":
      async (t) => {
        await t.open()
        const f = await inFrame(t, "frame-narrow")
        const crumbLinks = f.locator(
          '[data-slot="top-bar"] [data-slot="breadcrumb"] a'
        )
        // 보일 때까지 다시 측정하며 기다린 뒤 읽는다(한 번 읽기 아님 — 리눅스 기계 webkit 10회 중 2 「0개」 · 2026-12-06 · 원인 확인 못 함).
        // 처음 읽기가 0개면 그때의 iframe 문서 상태를 기록에 남긴다(원인 측정 — frameState)
        const read = () =>
          crumbLinks.evaluateAll((as) =>
            as
              .filter((a) => a.getClientRects().length > 0)
              .map((a) => {
                const r = a.getBoundingClientRect()
                return [a.textContent.trim(), r.width, r.height]
              })
          )
        let links = await read()
        if (!links.length) {
          const at = await frameState(f)
          console.log(`관찰 admin-frame 상단 바 — 처음 읽기 0개 · ${at}`)
          await crumbLinks
            .first()
            .waitFor({ state: "visible" })
            .catch(async () => {
              throw new Error(
                `상단 바 링크가 끝내 보이지 않음 — ${await frameState(f)}`
              )
            })
          links = await read()
        }
        t.ok(links.length > 0, "보이는 링크 있음")
        for (const [name, w, h] of links)
          t.ok(w >= 24 && h >= 24, `${name} ${w}×${h}`)
      },
  },
}

// ── 어드민 셸 슬롯(결정 161 G2) — 셸 템플릿 데모(/frame-demo/admin-frame)을 페이지로 열어 검사한다(iframe 없이 — 너비 · 쿠키를 바꿔 봄) ──
const AF = {
  side: '[data-slot="side-nav"]',
  user: '[data-slot="side-nav"] [data-slot="admin-user"]',
  railToggle: '[data-slot="side-nav-rail-toggle"] button',
  drawerOpen: '[data-slot="side-nav-trigger"] button',
  drawerUser: '[data-slot="drawer"] [data-slot="admin-user"]',
}
/** 사이드바를 접기 버튼으로 접고 너비 전환이 끝날 때까지 */
const railByToggle = async (t) => {
  await hydrated(t, AF.railToggle)
  await t.page.locator(AF.railToggle).click()
  await t.page.locator(`${AF.side}[data-rail]`).waitFor()
  await t.still(AF.side)
}
/** 사이드 내비게이션에서 지금 위치로 칠한 링크 글 */
const currentLinks = (t) =>
  t.page
    .locator(`${AF.side} a[aria-current="page"]`)
    .evaluateAll((as) => as.map((a) => a.textContent.trim()))

/** 아래 슬롯 · 메뉴 항목 · 패널(scope 안) · 드로어의 선(결정 225) — 왼쪽 · 오른쪽 · 아래 끝, 가운데 */
const footGeo = (t, scope) =>
  t.page.evaluate((sc) => {
    const root = document.querySelector(sc)
    const r = (b) =>
      b && {
        l: Math.round(b.left),
        r: Math.round(b.right),
        b: Math.round(b.bottom),
        cx: Math.round(b.left + b.width / 2),
      }
    const q = (s) => r(root?.querySelector(s)?.getBoundingClientRect())
    return {
      item: q("a.kui-side-item"),
      btn: q(".kui-side-foot .kui-button"),
      face: q(".kui-side-foot .kui-avatar"),
      name: q(".kui-side-foot .kui-person-name"),
      desc: q(".kui-side-foot .kui-person-desc"),
      foot: q(".kui-side-foot"),
      panel: q(".kui-side-panel"),
      sheet: r(root?.closest(".kui-sheet")?.getBoundingClientRect()),
    }
  }, scope)

const adminSlots = {
  slug: "admin-frame",
  path: "/frame-demo/admin-frame",
  tests: {
    "admin-frame 사용자 메뉴(결정 161 G2-1 · 2 · 4) — 1280 사람 줄이 메뉴 버튼 · 이름 「사용자 메뉴: 김담당 관리자」 · Enter로 열면 첫 항목 · 메뉴는 버튼 위 · 두 그룹(구분선) · 로그아웃도 보통 글 · Esc는 버튼으로 · 로그아웃은 메뉴가 닫힌 뒤 누름":
      async (t) => {
        await t.page.setViewportSize({ width: 1280, height: 800 })
        await t.open()
        await hydrated(t, AF.user)
        const btn = t.page.locator(AF.user)
        t.eq(
          await accName(t, AF.user),
          "사용자 메뉴: 김담당 관리자",
          "버튼 이름"
        )
        t.ok(await btn.getAttribute("aria-haspopup"), "메뉴 버튼")
        t.eq(
          await btn.locator(".kui-person-name").textContent(),
          "김담당",
          "보이는 이름"
        )
        await btn.focus()
        await t.page.keyboard.press("Enter")
        await t.page.locator(MENU).waitFor()
        await settle(t)
        await t.still(PANEL)
        const items = await menuItems(t)
        t.eq(
          items.map((i) => i[0]),
          ["내 계정", "로그아웃"],
          "항목"
        )
        t.eq(
          items.map((i) => i[3]),
          [null, null],
          "글 색 — 위험 없음(G2-2)"
        )
        t.eq(await menuGroups(t).then((g) => g.length), 2, "두 그룹(구분선)")
        t.ok(
          await t.page
            .locator(`${MENU} [role^="menuitem"]`, { hasText: "내 계정" })
            .evaluate((a) => a.tagName === "A" && /at=me/.test(a.href)),
          "내 계정은 링크"
        )
        t.eq(await activeText(t), "내 계정", "첫 항목 포커스")
        const panel = await t.box(PANEL)
        const b = await t.box(AF.user)
        t.ok(panel.y + panel.h <= b.y + 0.5, "메뉴는 버튼 위(top start)")
        await t.page.keyboard.press("Escape")
        await menuClosed(t)
        await focusIs(t, "admin-user", "Esc 뒤 포커스")
        await btn.click()
        await t.page.locator(MENU).waitFor()
        await settle(t)
        await t.page
          .locator(`${MENU} [role^="menuitem"]`, { hasText: "로그아웃" })
          .click()
        await menuClosed(t)
        await t.page.waitForFunction(() =>
          location.search.includes("at=logout")
        )
        t.ok(true, "로그아웃 누름")
      },
    "admin-frame 접힌 사이드바 사용자 버튼(결정 161 G2-3) — 얼굴 32만 사이드바 가운데(이름 · 보조는 숨은 글) · 올리면 이름 툴팁(describedby 없음) · 눌러 메뉴 · axe 0":
      async (t) => {
        await t.page.setViewportSize({ width: 1280, height: 800 })
        await t.open()
        await railByToggle(t)
        await hydrated(t, AF.user)
        const btn = t.page.locator(AF.user)
        const face = await t.page.evaluate((sel) => {
          const b = document.querySelector(sel)
          const side = b.closest('[data-slot="side-nav"]')
          const av = b
            .querySelector('[data-slot="avatar"]')
            .getBoundingClientRect()
          const s = side.getBoundingClientRect()
          const text = b
            .querySelector(".kui-person-text")
            .getBoundingClientRect()
          return {
            av: [av.width, av.height],
            inside: av.x >= s.x && av.x + av.width <= s.x + s.width,
            mid: av.x + av.width / 2 - (s.x + s.width / 2),
            text: [text.width, text.height],
          }
        }, AF.user)
        t.eq(face.av, [32, 32], "얼굴 32")
        t.ok(face.inside, "사이드바 안")
        t.near(face.mid, 0, 0.5, "얼굴 가운데(W2 판정 3-2)")
        t.ok(face.text[0] <= 1 && face.text[1] <= 1, "이름 · 보조는 숨은 글")
        t.eq(
          await accName(t, AF.user),
          "사용자 메뉴: 김담당 관리자",
          "접혀도 이름"
        )
        await btn.hover()
        await t.page.waitForSelector('[role="tooltip"]')
        t.eq(
          await t.page.locator('[role="tooltip"]').textContent(),
          "김담당",
          "툴팁 글 = 이름"
        )
        t.eq(
          await btn.getAttribute("aria-describedby"),
          null,
          "describedby 없음"
        )
        // 툴팁이 다 들어온 뒤 측정한다 — 들어오는 모션(투명도) 중에는 글 대비가 섞인 색으로 읽힘(부하 180회 중 1 · check:test-waits ㉖)
        await settle(t)
        t.eq(await axe(t.page), "", "axe 0(접힘 · 툴팁)")
        await btn.click()
        await t.page.locator(MENU).waitFor()
        await settle(t)
        t.eq(
          (await menuItems(t)).map((i) => i[0]),
          ["내 계정", "로그아웃"],
          "접혀도 같은 메뉴"
        )
        t.eq(
          await t.page.locator('[role="tooltip"]').count(),
          0,
          "누르면 툴팁 닫힘"
        )
      },
    "admin-frame 접힘 기억(결정 161 G2-1 — 앱이 맡는 쿠키) — 접으면 앱이 쿠키에 적고 다시 열면 서버 HTML부터 접힘 · 360 드로어 패널은 펼친 형태(이름 보임 · 툴팁 없음)":
      async (t) => {
        await t.page.setViewportSize({ width: 1280, height: 800 })
        await t.open()
        t.eq(
          await t.page.locator(`${AF.side}[data-rail]`).count(),
          0,
          "처음은 펼침"
        )
        await railByToggle(t)
        const jar = await t.page.context().cookies()
        t.eq(
          jar.find((c) => c.name === "kui-frame-rail")?.value,
          "rail",
          "앱이 적은 쿠키"
        )
        const res = await t.page.request.get(`${t.base}/frame-demo/admin-frame`)
        t.ok(
          /data-slot="side-nav"[^>]*data-rail=""|data-rail=""[^>]*data-slot="side-nav"/.test(
            await res.text()
          ),
          "서버 HTML부터 접힘(깜박임 0)"
        )
        await t.page.setViewportSize({ width: 360, height: 800 })
        await t.open()
        await hydrated(t, AF.drawerOpen)
        await t.page.locator(AF.drawerOpen).click()
        await shownSlot(t, "drawer")
        await t.still(AF.drawerUser)
        const du = t.page.locator(AF.drawerUser)
        t.ok(
          await du
            .locator(".kui-person-name")
            .evaluate((e) => e.getBoundingClientRect().width > 1),
          "드로어는 이름 보임"
        )
        await du.hover()
        await t.frames(2)
        t.eq(
          await t.page.locator('[role="tooltip"]').count(),
          0,
          "드로어 툴팁 없음"
        )
      },
    "admin-frame 지금 위치를 앱이 정함(결정 161 G2-1 current) — 안 주면 주소로 고름(대시보드) · ?current=reports면 주소와 달라도 「보고서」 하나만":
      async (t) => {
        await t.page.setViewportSize({ width: 1280, height: 800 })
        await t.open()
        await hydrated(t, AF.side)
        t.eq(await currentLinks(t), ["대시보드"], "주소로 고름")
        await t.open({ current: "reports" })
        await hydrated(t, AF.side)
        t.eq(await currentLinks(t), ["보고서"], "앱이 정함")
      },
    "admin-frame 결함 F7 ⓑ 밴드 없음 · 문서 아래 여백 52(앱의 하단 고정 바 40 + 12 — 어드민 앱 형태) — 1280×900 긴 본문: 사이드바 아래 끝 = 고정 바 위(860) · 맨 위와 300 내린 위치에서 사용자 메뉴 버튼 클릭 · 포커스 + Enter · Tab으로 닿아도 문서 그대로":
      async (t) => {
        await t.page.setViewportSize({ width: 1280, height: 900 })
        await t.open({ bottom: "app", shell: "long" })
        await hydrated(t, AF.user)
        await t.page.waitForFunction(
          () =>
            getComputedStyle(document.documentElement).scrollPaddingBottom ===
            "52px"
        )
        await scrollAt(t, 0)
        const g = await sideGeo(t)
        t.near(g.bottom, g.vh - 40, 0.5, "사이드바 아래 끝 = 앱 바 위")
        t.ok(
          g.btn > g.vh - 52,
          `버튼 아래 끝 ${g.btn}이 아래 여백 밴드(${g.vh - 52} 아래) 안 — 재는 경우가 맞음`
        )
        t.ok(
          await t.page.evaluate(
            () => document.documentElement.scrollHeight > innerHeight + 300
          ),
          "문서가 300 넘게 내려감"
        )
        await userStill(t, 0, "맨 위")
        await userStill(t, 300, "300 내림")
      },
    "admin-frame 결함 F7 같은 패턴(붙은 상단 바) — 300 내린 뒤 사이드바 끝에서 Tab으로 상단 바에 들어오거나 상단 바 링크에 포커스를 줘도 문서 그대로(위 여백 72가 sticky 바를 「가려졌다」고 봄 — 고치기 전 크로미움 맨 위까지 300 · 웹킷 58)":
      async (t) => {
        await t.page.setViewportSize({ width: 1280, height: 800 })
        await t.open({ shell: "long" })
        await hydrated(t, AF.user)
        const y0 = await scrollAt(t, 300)
        t.eq(y0, 300, "300 내림")
        await t.page
          .locator(AF.user)
          .evaluate((el) => el.focus({ preventScroll: true }))
        await t.page.keyboard.press("Tab")
        await t.page.waitForFunction(() =>
          document.activeElement?.closest('[data-slot="top-bar"]')
        )
        t.eq((await t.settledScroll()).top, y0, "Tab으로 상단 바 — 그대로")
        await t.page
          .locator('[data-slot="top-bar"] [data-slot="breadcrumb"] a')
          .first()
          .focus()
        t.eq((await t.settledScroll()).top, y0, "상단 바 링크 포커스 — 그대로")
      },
    "admin-frame 사용자 메뉴 없이(shell=bare · 결정 161 G2) — user.items가 없으면 사람만(메뉴 버튼 없음 · 이름 · 역할 보임)":
      async (t) => {
        await t.page.setViewportSize({ width: 1280, height: 800 })
        await t.open({ shell: "bare" })
        t.eq(await t.page.locator(AF.user).count(), 0, "메뉴 버튼 없음")
        t.eq(
          await t.page
            .locator(`${AF.side} .kui-side-foot`)
            .evaluate((f) => [
              f.querySelectorAll("button").length,
              f.querySelector(".kui-person-name")?.textContent,
              f.querySelector(".kui-person-desc")?.textContent,
            ]),
          [0, "김담당", "관리자"],
          "사람만"
        )
        const g = await footGeo(t, AF.side)
        t.eq(
          g.face.l,
          g.item.l,
          "사람만 얼굴 왼쪽 끝 = 메뉴 항목 상자 왼쪽 끝(결정 225)"
        )
      },
    "admin-frame 정렬선(결정 225) — 1280 펼침: 사용자 메뉴 버튼 상자 = 메뉴 항목 상자(왼쪽 · 오른쪽 끝) · 얼굴 왼쪽 끝 = 항목 상자 왼쪽 끝 · 이름과 보조 글 왼쪽 끝 같음(가운데 정렬 아님) · 접힘은 얼굴이 패널 가운데 · 360 드로어: 패널이 드로어 가장자리까지(좌우 · 아래 — 아래 슬롯 구분선이 끝까지) · 행 상자 = 제목 시작선 · 얼굴 = 항목 상자 왼쪽 끝":
      async (t) => {
        await t.page.setViewportSize({ width: 1280, height: 800 })
        await t.open()
        await hydrated(t, AF.user)
        await t.still(AF.user)
        let g = await footGeo(t, AF.side)
        t.eq(
          [g.btn.l, g.btn.r],
          [g.item.l, g.item.r],
          "1280 버튼 상자 = 항목 상자"
        )
        t.eq(g.face.l, g.item.l, "1280 얼굴 = 항목 상자 왼쪽 끝")
        t.eq(g.desc.l, g.name.l, "1280 이름 · 보조 글 왼쪽 끝 같음")
        await railByToggle(t)
        g = await footGeo(t, AF.side)
        t.near(g.face.cx, g.panel.cx, 1, "접힘 얼굴 가운데")
        await t.page.setViewportSize({ width: 360, height: 800 })
        await t.open()
        await hydrated(t, AF.drawerOpen)
        await t.page.locator(AF.drawerOpen).click()
        await shownSlot(t, "drawer")
        await t.still(AF.drawerUser)
        const s = await sheetLines(t)
        t.eq(s.start, s.title, `360 행 상자 = 제목 시작선(${s.at})`)
        g = await footGeo(t, '[data-slot="drawer"]')
        t.eq(
          [g.panel.l, g.panel.r, g.panel.b],
          [g.sheet.l, g.sheet.r, g.sheet.b],
          "360 패널 = 드로어 가장자리"
        )
        t.eq(
          [g.foot.l, g.foot.r],
          [g.sheet.l, g.sheet.r],
          "360 아래 슬롯 구분선이 드로어 끝까지"
        )
        t.eq(g.face.l, g.item.l, "360 얼굴 = 항목 상자 왼쪽 끝")
      },
  },
}

// ── 붙은 사이드바 · 상단 바 안 포커스가 문서를 밀지 않음(결함 F7 — 검사한 경우 둘 · 같은 패턴 훑기에서 나온 상단 바) ──
// 붙은 영역은 문서를 밀어도 위치가 그대로라, 브라우저가 그 안 포커스를 「가려졌다」(scroll-padding 밴드 안 · 화면 밖)고 보면 헛되이 문서를 민다.
// 측정하는 값은 길마다 스크롤이 멈춘 뒤(t.settledScroll — 웹킷 · 파이어폭스는 포커스 스크롤을 다음 프레임에 함 · 부드러운 굴림이면 여러 프레임)
const USER_WAYS = ["누름", "포커스 + Enter", "Tab"]
/** 사용자 메뉴 버튼에 닿는 길 — 클릭은 크로미움 locator.click · 파이어폭스 · 웹킷은 좌표 클릭(두 엔진의 Playwright 클릭은 요소가 아니라 상자로
 *  스크롤해 scroll-margin을 보지 않는다 — 웹킷 4 · 파이어폭스 가운데로 374를 측정함 2026-12-08. 사람의 클릭은 화면 안 버튼을 스크롤하지 않음 — 세 엔진 0) */
async function reachUser(t, way) {
  const btn = t.page.locator(AF.user)
  if (way === "누름") {
    if (t.engine === "chromium") return btn.click()
    const b = await t.box(AF.user)
    return t.page.mouse.click(b.x + b.w / 2, b.y + b.h / 2)
  }
  if (way === "포커스 + Enter") {
    await btn.focus()
    return t.page.keyboard.press("Enter")
  }
  // Tab — 사이드바에서 바로 앞 요소에 (스크롤 없이) 포커스를 둔 뒤
  await btn.evaluate((el) => {
    const all = [
      ...el
        .closest('[data-slot="side-nav"]')
        .querySelectorAll("a[href], button:not([disabled])"),
    ]
    all[all.indexOf(el) - 1].focus({ preventScroll: true })
  })
  return t.page.keyboard.press("Tab")
}
/** 문서를 y에 바로(instant — 앱이 부드러운 굴림을 켜도 · LATE_SCROLL) 두고 멈출 때까지. 돌려주는 값은 멈춘 위치 */
async function scrollAt(t, y) {
  await t.page.evaluate(
    (v) => window.scrollTo({ top: v, behavior: "instant" }),
    y
  )
  await t.scrolledTo(null)
  return (await t.settledScroll()).top
}
/** 문서를 at에 두고 길 셋으로 사용자 메뉴 버튼에 닿아도 문서 스크롤이 그대로 */
async function userStill(t, at, label) {
  for (const way of USER_WAYS) {
    const y0 = await scrollAt(t, at)
    await reachUser(t, way)
    if (way === "Tab") await focusIs(t, "admin-user", `${label} Tab 포커스`)
    else {
      await t.page.locator(MENU).waitFor()
      await settle(t)
    }
    const y1 = (await t.settledScroll()).top
    t.eq(y1, y0, `${label} ${way} — 문서 스크롤 그대로`)
    if (way === "Tab") await t.page.locator(AF.user).blur()
    else {
      await t.page.keyboard.press("Escape")
      await menuClosed(t)
    }
  }
}
/** 사이드바 · 사용자 버튼 · 화면 높이(측정값) */
const sideGeo = (t) =>
  t.page.evaluate((sel) => {
    const s = document.querySelector(".kui-admin-side").getBoundingClientRect()
    const b = document.querySelector(sel).getBoundingClientRect()
    return {
      top: s.top,
      bottom: s.bottom,
      btn: b.bottom,
      vh: innerHeight,
      band:
        parseFloat(
          document.documentElement.style.getPropertyValue("--kui-top-h")
        ) || 0,
    }
  }, AF.user)

const adminBand = {
  slug: "admin-frame",
  path: "/screens/admin/orders",
  tests: {
    "admin-frame 결함 F7 ⓐ 템플릿 위 흐름 속 밴드(데모 검토 바 → --kui-top-h) — 1280×720 첫 화면에서 사이드바 = 밴드 아래 ~ 화면 아래(사용자 메뉴 버튼이 화면 안) · 밴드를 반 · 다 내려도 사이드바 아래 끝 = 화면 아래 · 첫 화면에서 버튼 클릭 · 포커스 + Enter · Tab으로 닿아도 문서 그대로":
      async (t) => {
        await t.page.setViewportSize({ width: 1280, height: 720 })
        await t.open()
        // 검토 바는 하이드레이션 후 효과에서 높이를 적는다 — 적기 전에 측정하면 밴드 없는 페이지를 측정한다(늦은 드러냄 · LATE_REVEAL)
        await t.page.waitForFunction(() => {
          const bar = document.querySelector("[data-review-top]")
          const v =
            parseFloat(
              document.documentElement.style.getPropertyValue("--kui-top-h")
            ) || 0
          return bar && bar.offsetHeight > 0 && v >= bar.offsetHeight - 0.5
        })
        await hydrated(t, AF.user)
        await scrollAt(t, 0)
        const g = await sideGeo(t)
        t.ok(g.band > 0, `밴드 ${g.band}`)
        t.near(g.top, g.band, 0.5, "사이드바 위 = 밴드 아래")
        t.near(g.bottom, g.vh, 0.5, "사이드바 아래 끝 = 화면 아래")
        t.ok(g.btn <= g.vh, `버튼 아래 끝 ${g.btn} ≤ 화면 ${g.vh}`)
        for (const y of [Math.round(g.band / 2), g.band]) {
          await scrollAt(t, y)
          const h = await sideGeo(t)
          t.near(
            h.bottom,
            h.vh,
            0.5,
            `${y} 내림 — 사이드바 아래 끝 = 화면 아래`
          )
          t.near(h.top, Math.max(0, g.band - y), 0.5, `${y} 내림 — 사이드바 위`)
        }
        await userStill(t, 0, "첫 화면")
      },
  },
}

const plainFrame = {
  slug: "plain-frame",
  tests: {
    "plain-frame 영역 순서 main — main 하나 · id=main · 컴포넌트 페이지 main도 하나":
      regionOrder(["main"]),
    "plain-frame 너비 360 — 템플릿 안 가로 넘침 0": narrowNoOverflow,
    "plain-frame 바닥(footer) 짧은 내용 — 1280×800(FocusPage · 오류 페이지) · 1920×1080: 바닥 아래 끝 = 화면 아래 끝 · 세로 넘침 0 · 밴드는 칸 끝까지 · 줄은 --gut 안":
      async (t) => {
        for (const [w, h, bodies] of [
          [1280, 800, ["footer", "footer-error"]],
          [1920, 1080, ["footer"]],
        ]) {
          await t.page.setViewportSize({ width: w, height: h })
          for (const body of bodies) {
            await openReady(
              t.page,
              `${t.base}/frame-demo/plain-frame?body=${body}`
            )
            const m = await plainFoot(t)
            const at = `${w}×${h} ${body}`
            t.near(m.bottom, m.vh, 1, `${at} 바닥 아래 끝 = 화면 아래 끝`)
            t.ok(m.over <= 0, `${at} 세로 넘침 ${m.over}`)
            t.ok(
              m.overlap <= 0.5,
              `${at} 바닥이 내용과 겹치지 않음 ${m.overlap}`
            )
            t.near(m.stripL, 0, 0.5, `${at} 밴드 왼쪽 = 칸 끝`)
            t.near(m.stripR, m.vw, 0.5, `${at} 밴드 오른쪽 = 칸 끝`)
            t.near(m.linePad, m.gut, 0.5, `${at} 줄 왼쪽 여백 = --gut`)
          }
        }
      },
    "plain-frame 바닥(footer) 긴 내용 — 바닥은 내용 뒤(겹침 없음) · 내려야 보임 · 바닥이 없으면 지금 그림 그대로(flex 아님)":
      async (t) => {
        await t.page.setViewportSize({ width: 1280, height: 800 })
        await openReady(
          t.page,
          `${t.base}/frame-demo/plain-frame?body=footer-long`
        )
        const m = await plainFoot(t)
        t.ok(m.over > 0, `긴 내용은 내림 ${m.over}`)
        t.ok(m.top >= m.vh, `바닥은 첫 화면 밖 ${m.top} ≥ ${m.vh}`)
        t.ok(m.overlap <= 0.5, `겹침 없음 ${m.overlap}`)
        t.near(m.docBottom, m.bottom, 1, "바닥 = 문서 끝")
        await openReady(t.page, `${t.base}/frame-demo/plain-frame`)
        t.eq(
          await t.page
            .locator('[data-slot="plain-frame"]')
            .evaluate((e) => [
              getComputedStyle(e).display,
              e.hasAttribute("data-footer"),
            ]),
          ["block", false],
          "바닥 없음 — 그대로"
        )
      },
  },
}

/** 셸 없는 템플릿 바닥의 자리 — 문서 기준 위 · 아래(스크롤 0) · 앞 내용과 겹침 · 밴드 좌우 · 줄 여백 · 세로 넘침 */
const plainFoot = (t) =>
  t.page.evaluate(() => {
    const d = document.documentElement
    const foot = document.querySelector('[data-testid="plain-footer"]')
    const f = foot.getBoundingClientRect()
    const prev = foot.previousElementSibling.getBoundingClientRect()
    const strip = foot.querySelector('[role="region"]').getBoundingClientRect()
    const line = foot.querySelector(".kui-plain-foot-line")
    const probe = document.createElement("i")
    probe.style.cssText =
      "position:absolute;visibility:hidden;width:var(--kui-gut)"
    line.append(probe)
    const gut = probe.getBoundingClientRect().width
    probe.remove()
    return {
      top: f.top + scrollY,
      bottom: f.bottom + scrollY,
      docBottom: d.scrollHeight,
      overlap: prev.bottom - f.top,
      vh: innerHeight,
      vw: d.clientWidth,
      over: d.scrollHeight - d.clientHeight,
      stripL: strip.left,
      stripR: strip.right,
      linePad: parseFloat(getComputedStyle(line).paddingLeft),
      gut,
    }
  })

const listPage = {
  slug: "list-page",
  tests: {
    "헤더 데이터의 data-* — 헤더 루트(page-head)에 그대로 · 하나(쓰는 앱 요청 K-40)":
      async (t) => {
        await t.open()
        for (const [root, id, slot] of [
          ["lp-basic", "lp-basic-head", "page-head"],
        ]) {
          const m = await t.page.evaluate(
            ([r, x]) => {
              const els = [...document.querySelectorAll(`[data-testid="${x}"]`)]
              const box = document.querySelector(`[data-testid="${r}"]`)
              return {
                n: els.length,
                slot: els[0]?.getAttribute("data-slot"),
                inside: Boolean(els[0] && box?.contains(els[0])),
                h1: Boolean(els[0]?.querySelector("h1")),
              }
            },
            [root, id]
          )
          t.eq(m.n, 1, `${id} 하나`)
          t.eq(m.slot, slot, `${id} 헤더 루트`)
          t.ok(m.inside, `${id} 템플릿 안`)
          t.ok(m.h1, `${id} 안에 제목 h1`)
        }
      },
    "list-page 제목 시작선 — 상위 링크(parentLink)가 있든 없든 h1 왼쪽 = 본문 시작선 · 링크는 제목 위 자기 줄 · 누르는 상자 24 · 이름(360 · 1280 · 결정 147)":
      titleStart("lp-parent", "lp-basic", "내 계정"),
    "list-page 헤더(h1 · 건수) → 본문 · 주요 액션은 링크 버튼 하나 · 너비 page 1200":
      async (t) => {
        await t.page.setViewportSize({ width: 1440, height: 900 })
        await t.open()
        t.eq(
          await t.page.locator('[data-testid="lp-basic"] h1').count(),
          1,
          "h1"
        )
        const a = t.page.locator(
          '[data-testid="lp-basic"] a[href="/parts/list-page?at=new"]'
        )
        t.eq(await a.count(), 1, "주요 액션 링크")
        t.eq(await a.getAttribute("data-variant"), "primary", "primary")
        const r = await box(t, '[data-testid="lp-basic"]')
        t.ok(r.w <= 1200 - 32 + 0.5, `너비 ${r.w}`)
        // 결정 161 G3-1 — 아이콘은 글 앞 · 읽지 않음(이름은 글)
        t.eq(
          (await actionRow(t, "lp-basic")).map((b) => [b.text, b.lead]),
          [["상품 등록", true]],
          "글 앞 아이콘"
        )
        t.eq(
          await a
            .locator(".kui-button-icon")
            .first()
            .getAttribute("aria-hidden"),
          "true",
          "아이콘은 읽지 않음"
        )
        t.ok(/link "상품 등록"/.test(await a.ariaSnapshot()), "이름 = 글")
      },
    "list-page 필터 영역 — 넓으면 영역이 보이고 드로어 버튼 영역은 숨음, 360은 거꾸로":
      async (t) => {
        await t.page.setViewportSize({ width: 1280, height: 900 })
        await t.open()
        t.eq(
          await shown(t, '[data-testid="lp-filter-aside"]'),
          true,
          "넓음 영역"
        )
        t.eq(await shown(t, '[data-testid="lp-toggle"]'), false, "넓음 버튼")
        const aside = await t.page
          .locator('[data-testid="lp-filter-aside"]')
          .evaluate((e) => [e.tagName, e.getAttribute("aria-label")])
        t.eq(aside, ["ASIDE", "필터"], "영역은 이름 있는 aside")
        await t.page.setViewportSize({ width: 360, height: 800 })
        await t.open()
        t.eq(await shown(t, '[data-testid="lp-toggle"]'), true, "좁음 버튼")
        t.eq(await t.overflow(), 0, "넘침")
      },
    "list-page 밴드 헤더(header.band · 결정 161 G4) · 필터 영역 — 밴드는 필터 영역 위 · 필터 영역과 결과는 밴드 아래에서 나뉨(1280 · 360)":
      async (t) => {
        for (const width of [1280, 360]) {
          await t.page.setViewportSize({ width, height: 900 })
          await t.open()
          const a = await bandAt(section(t, "band"))
          bandShape(t, a, `${width}`)
          if (width === 1280) {
            const f = await box(t, '[data-demo="band"] .kui-list-filter')
            t.ok(f.y >= a.band.bottom - 0.5, "필터 영역은 밴드 아래")
            const m = await box(t, '[data-demo="band"] [data-slot="page-main"]')
            t.ok(f.x + f.w <= m.x, "필터 영역은 결과 왼쪽")
            t.near(
              f.x,
              a.main.x,
              0.5,
              "필터 영역 = 본문 시작선(밴드 안 제목과 같은 선)"
            )
          }
          t.eq(await t.overflow(), 0, `${width} 넘침`)
        }
      },
    "list-page 불러오는 중 — 템플릿이 스켈레톤 그룹(aria-busy · 읽는 글 하나)":
      async (t) => {
        await t.open()
        const g = t.page.locator('[data-testid="lp-sk"]')
        t.eq(await g.getAttribute("aria-busy"), "true", "busy")
        t.eq(
          (await g.locator('[role="status"]').textContent()).trim(),
          "주문을 불러오는 중",
          "읽는 글"
        )
      },
    "list-page 불러오는 중 — 남긴 본문은 inert(Tab · 누름 0 · axe aria-hidden-focus 0)":
      async (t) => {
        await t.open()
        const body = '[data-testid="lp-sk-kept"] .kui-skeleton-body'
        t.eq(await t.$(body).evaluate((e) => e.inert), true, "inert")
        t.eq(await t.$(body).getAttribute("aria-hidden"), "true", "aria-hidden")
        await t.$("@lp-kept-button").focus()
        t.eq(
          await t
            .$("@lp-kept-button")
            .evaluate((e) => e === document.activeElement),
          false,
          "포커스 못 받음"
        )
        const n = await t.page
          .locator(
            '[data-testid="lp-loading-kept"] a, [data-testid="lp-loading-kept"] button'
          )
          .count()
        t.ok(n >= 1, `안쪽 조작 ${n}`)
        if (t.engine === "chromium")
          t.eq(
            (await axeViolations(t.page, { rules: ["aria-hidden-focus"] }))
              .map((v) => `${v.id} ${v.target}`)
              .join(),
            "",
            "axe"
          )
      },
  },
}

const detailPage = {
  slug: "detail-page",
  tests: {
    "헤더 데이터의 data-* — 헤더 루트(page-head)에 그대로 · 하나(쓰는 앱 요청 K-40)":
      async (t) => {
        await t.open()
        for (const [root, id, slot] of [
          ["dp-more", "dp-more-head", "page-head"],
          ["dp-aside-head", "dp-ah-header", "page-head"],
        ]) {
          const m = await t.page.evaluate(
            ([r, x]) => {
              const els = [...document.querySelectorAll(`[data-testid="${x}"]`)]
              const box = document.querySelector(`[data-testid="${r}"]`)
              return {
                n: els.length,
                slot: els[0]?.getAttribute("data-slot"),
                inside: Boolean(els[0] && box?.contains(els[0])),
                h1: Boolean(els[0]?.querySelector("h1")),
              }
            },
            [root, id]
          )
          t.eq(m.n, 1, `${id} 하나`)
          t.eq(m.slot, slot, `${id} 헤더 루트`)
          t.ok(m.inside, `${id} 템플릿 안`)
          t.ok(m.h1, `${id} 안에 제목 h1`)
        }
      },
    "detail-page 주요 액션 비활성 이유(disabledReason) — aria-disabled · 포커스 받음 · 이유와 잇기(aria-describedby) · 이유는 보이는 글(흐리지 않음) · 눌러도 · Enter도 안 됨 · 이유 없으면 네이티브 비활성":
      async (t) => {
        await t.open()
        const b = t.$("@dp-blocked-approve")
        await hydrated(t, '[data-testid="dp-blocked-approve"]')
        const st = await b.evaluate((e) => {
          const id = e.getAttribute("aria-describedby")
          const r = id && document.getElementById(id)
          return {
            aria: e.getAttribute("aria-disabled"),
            native: e.disabled,
            reason: r?.textContent?.trim(),
            reasonOpacity: r && getComputedStyle(r).opacity,
            reasonShown: !!r?.checkVisibility(),
            opacity: getComputedStyle(e).opacity,
          }
        })
        t.eq(st.aria, "true", "aria-disabled")
        t.eq(st.native, false, "네이티브 비활성 아님(포커스 받음)")
        t.eq(
          st.reason,
          "승인 권한이 없습니다. 관리자에게 요청하십시오.",
          "이유와 잇기"
        )
        t.ok(st.reasonShown, "이유 보임")
        t.eq(st.reasonOpacity, "1", "이유는 흐리지 않음")
        t.eq(st.opacity, "0.5", "버튼은 비활성 모양")
        await b.focus()
        t.ok(
          await b.evaluate((e) => e === document.activeElement),
          "포커스 받음"
        )
        await t.page.keyboard.press("Enter")
        await b.click({ force: true })
        await t.frames(2)
        t.eq(
          await t.$("@dp-blocked-log").textContent(),
          "아직 누른 액션이 없습니다",
          "눌러도 동작 없음"
        )
        t.eq(
          await t.$("@dp-blocked-plain-approve").evaluate((e) => e.disabled),
          true,
          "이유 없으면 네이티브 비활성"
        )
      },
    "detail-page 제목 시작선 — 상위 링크(parentLink)가 있든 없든 h1 왼쪽 = 본문 시작선 · 링크는 제목 위 자기 줄 · 누르는 상자 24 · 이름(360 · 1280 · 결정 147)":
      titleStart("dp-320", "dp-256", "주문 목록"),
    "detail-page 사이드 영역 너비 열거형 — 320 · 256 · half 최대 448(부모 1280)":
      async (t) => {
        await t.page.setViewportSize({ width: 1280, height: 900 })
        await t.open()
        const w = async (id) =>
          (await box(t, `[data-testid="${id}"] [data-slot="page-aside"]`)).w
        t.near(await w("dp-320"), 320, 0.5, "320")
        t.near(await w("dp-256"), 256, 0.5, "256")
        t.ok((await w("dp-half")) <= 448.5, "half 최대 448")
        t.eq(
          await t.page
            .locator('[data-testid="dp-one"] [data-slot="page-aside"]')
            .count(),
          0,
          "사이드 영역 없음"
        )
      },
    "detail-page 사이드 영역 헤더(headerAt aside · 결정 162 G16-1 · 2) — 1280 제목 h1은 사이드 영역 맨 위 하나(두 열 위 헤더 행 없음 · 사진 옆) · 360 한 열은 사진 → 제목 → 구매 영역 · 넘침 0":
      async (t) => {
        const at = () =>
          t.page.locator('[data-testid="dp-aside-head"]').evaluate((p) => {
            const R = (e) => e.getBoundingClientRect()
            const aside = p.querySelector('[data-slot="page-aside"]')
            const h1 = p.querySelector("h1")
            return {
              h1s: p.querySelectorAll("h1").length,
              inAside: aside.contains(h1),
              first: aside.firstElementChild?.getAttribute("data-slot"),
              topHead: [...p.children].some(
                (e) => e.getAttribute("data-slot") === "page-head"
              ),
              title: R(h1),
              aside: R(aside),
              photo: R(p.querySelector('[data-testid="dp-ah-photo"]')),
              buy: R(p.querySelector('[data-testid="dp-ah-buy"]')),
              afterPhoto: Boolean(
                p
                  .querySelector('[data-testid="dp-ah-photo"]')
                  .compareDocumentPosition(h1) &
                Node.DOCUMENT_POSITION_FOLLOWING
              ),
            }
          })
        await t.page.setViewportSize({ width: 1280, height: 900 })
        await t.open()
        const w = await at()
        t.eq(w.h1s, 1, "h1 하나")
        t.ok(w.inAside, "제목은 사이드 영역 안")
        t.eq(w.first, "page-head", "사이드 영역 맨 위 = 헤더(83 PageHead)")
        t.ok(!w.topHead, "두 열 위 헤더 행 없음")
        t.near(w.title.top, w.aside.top, 0.5, "제목 위 = 사이드 영역 위")
        t.near(w.title.top, w.photo.top, 0.5, "사진 옆(같은 위)")
        t.ok(w.buy.top >= w.title.bottom - 0.5, "구매 영역은 제목 아래")
        t.ok(w.afterPhoto, "DOM 순서 사진 → 제목(읽는 순서)")
        await t.page.setViewportSize({ width: 360, height: 800 })
        await t.open()
        const n = await at()
        t.ok(n.title.top >= n.photo.bottom - 0.5, "360 사진 → 제목(G16-2 나)")
        t.ok(n.buy.top >= n.title.bottom - 0.5, "360 제목 → 구매 영역")
        t.eq(await t.overflow(), 0, "360 넘침")
      },
    "detail-page 사이드 영역 sticky(asideSticky · 결정 161 G7-2 · 3 · UC-54-02) — 1280 두 열에서 내리면 사이드 영역이 자리째 헤더 아래 --sec(촘촘 24 · 보통 32 · 넉넉 40)에 붙음 · 헤더가 얇아지면 따라감 · 패널에는 sticky 없음":
      async (t) => {
        await t.page.setViewportSize({ width: 1280, height: 900 })
        const A = ASIDE("dp-sticky")
        for (const [d, sec] of [
          ["compact", 24],
          ["regular", 32],
          ["roomy", 40],
        ]) {
          await t.open({ density: d })
          const a0 = await followAt(t, A)
          t.eq(a0.follow, "on", `${d} 표지`)
          t.eq(a0.position, "sticky", `${d} 사이드 영역이 sticky`)
          t.eq(a0.sec, sec, `${d} 위 틈 = --sec`)
          await t.scrolledTo((await docTop(t, A)) + 600)
          const a = await followAt(t, A)
          t.near(a.y, a.head + a.sec, 0.5, `${d} 헤더 + --sec 아래`)
          const m = await box(t, MAIN("dp-sticky"))
          t.ok(m.y + m.h > a.bottom, `${d} 본문은 사이드 영역 아래로 이어짐`)
          t.ok(
            (await t.page
              .locator(`${A} [data-slot="summary-panel"]`)
              .evaluate((e) => getComputedStyle(e).position)) !== "sticky",
            `${d} 안의 패널은 붙지 않음(사이드 영역째 sticky)`
          )
        }
        await t.page.evaluate(() =>
          document.documentElement.style.setProperty("--kui-header-h", "40px")
        )
        const thin = await followAt(t, A)
        t.near(thin.y, 40 + thin.sec, 0.5, "얇아진 헤더 아래")
      },
    "detail-page 사이드 영역 sticky — 길면 sticky가 아님(G7-4 · D-16) · 기준은 --kui-screen-h − 헤더 − 틈이라 하단 고정 바가 생겨 넘치면 풀리고 걷으면 다시 sticky(G7-7 · 9)":
      async (t) => {
        await t.page.setViewportSize({ width: 1280, height: 900 })
        await t.open()
        const T = ASIDE("dp-sticky-tall")
        const tall = await followAt(t, T)
        t.eq(tall.follow, "tall", "긴 사이드 영역 표지")
        t.ok(tall.position !== "sticky", "긴 사이드 영역은 따라오지 않음")
        t.ok(
          tall.h > 900 - tall.head - tall.sec,
          `사이드 영역 ${tall.h} > 화면 − 헤더 − 틈`
        )
        const A = ASIDE("dp-sticky")
        const a = await followAt(t, A)
        t.eq(a.follow, "on", "짧은 사이드 영역은 따라옴")
        // 막대 높이 — 사이드 영역이 (화면 − 막대 − 헤더 − 틈)에 8 모자라게
        const bar = Math.ceil(900 - a.head - a.sec - a.h + 8)
        await t.page.evaluate(
          (b) =>
            document.documentElement.style.setProperty(
              "--kui-bottom-h",
              `${b}px`
            ),
          bar
        )
        await followIs(t, A, "tall")
        t.ok(
          (await followAt(t, A)).position !== "sticky",
          `고정 바 ${bar} — 풀림(고정 바가 사이드 영역 아래를 덮지 않게)`
        )
        await t.page.evaluate(() =>
          document.documentElement.style.removeProperty("--kui-bottom-h")
        )
        await followIs(t, A, "on")
        t.eq((await followAt(t, A)).position, "sticky", "고정 바를 걷으면 다시")
        await t.page.setViewportSize({ width: 1280, height: 2400 })
        await followIs(t, T, "on")
        t.eq(
          (await followAt(t, T)).position,
          "sticky",
          "화면이 길어지면 긴 사이드 영역도 따라옴"
        )
      },
    "detail-page 본문 영역 sticky(mainSticky · 결정 162 G17-1 · 2 · 3 · 4) — 1280 내리면 사진 영역이 헤더 + --sec에 붙음 · 긴 구매 영역은 풀림(영역마다 따로) · 사진 영역이 쓸 수 있는 높이보다 길어지면 풀리고 줄면 다시 · 360 한 열은 sticky가 아님":
      async (t) => {
        await t.page.setViewportSize({ width: 1280, height: 900 })
        const M = MAIN("dp-sticky-main")
        const A = ASIDE("dp-sticky-main")
        for (const [d, sec] of [
          ["compact", 24],
          ["roomy", 40],
        ]) {
          await t.open({ density: d })
          const m0 = await followAt(t, M)
          t.eq(m0.follow, "on", `${d} 본문 영역 표시`)
          t.eq(m0.position, "sticky", `${d} 본문 영역이 sticky`)
          t.eq(m0.sec, sec, `${d} 위 틈 = --sec(사이드 영역과 같음 · G17-2)`)
          const a0 = await followAt(t, A)
          t.eq(a0.follow, "tall", `${d} 긴 구매 영역은 풀림(G17-4)`)
          await t.scrolledTo((await docTop(t, M)) + 600)
          const m = await followAt(t, M)
          t.near(m.y, m.head + m.sec, 0.5, `${d} 헤더 + --sec 아래`)
        }
        // 본문 영역이 (화면 − 헤더 − 틈)보다 길어지면 풀림 · 줄면 다시(G17-3 — G7과 같은 기준 · ResizeObserver)
        await t.page.evaluate((s) => {
          const tall = document.createElement("div")
          tall.id = "dp-sm-grow"
          tall.style.height = "1200px"
          document.querySelector(s).append(tall)
        }, M)
        await followIs(t, M, "tall")
        t.ok(
          (await followAt(t, M)).position !== "sticky",
          "긴 본문 영역은 sticky가 아님"
        )
        await t.page.evaluate(() =>
          document.getElementById("dp-sm-grow").remove()
        )
        await followIs(t, M, "on")
        t.eq((await followAt(t, M)).position, "sticky", "줄면 다시 sticky")
        await t.page.setViewportSize({ width: 360, height: 800 })
        await t.open()
        t.ok(
          (await followAt(t, M)).position !== "sticky",
          "360 한 열은 따라오지 않음"
        )
        t.eq(await t.overflow(), 0, "360 넘침")
      },
    "detail-page 사이드 영역 sticky — 반반(half) 구매 영역은 부모 760부터(G7-5 · 페이지 800 = 부모 768에서 두 열 · sticky) · 360 한 열은 본문 아래 · sticky가 아님(G7-6 · UC-54-03) · 높이 480 아래 화면은 풂(C34)":
      async (t) => {
        await t.page.setViewportSize({ width: 1280, height: 900 })
        await t.open()
        const H = ASIDE("dp-sticky-half")
        const pw = await box(t, '[data-testid="dp-sticky-half"] .kui-grid-box')
        t.ok(pw.w >= 760 && pw.w < 800, `부모 ${pw.w}(760 이상 800 아래)`)
        const h = await followAt(t, H)
        t.eq(h.position, "sticky", "반반 구매 영역 sticky")
        const hm = await box(t, MAIN("dp-sticky-half"))
        t.ok(h.y < hm.y + hm.h, "본문 옆(나란히)")
        await t.page.setViewportSize({ width: 360, height: 800 })
        await t.open()
        for (const id of ["dp-sticky", "dp-sticky-half"]) {
          const a = await followAt(t, ASIDE(id))
          t.ok(a.position !== "sticky", `360 ${id} 따라오지 않음`)
          const m = await box(t, MAIN(id))
          t.ok(a.y >= m.y + m.h - 0.5, `360 ${id} 본문 아래`)
        }
        t.eq(await t.overflow(), 0, "360 넘침")
        await t.page.setViewportSize({ width: 1280, height: 470 })
        await t.open()
        const low = await followAt(t, ASIDE("dp-sticky-half"))
        t.ok(low.position !== "sticky", "높이 470 — 풂")
      },
    "detail-page 밴드 헤더(header.band · 결정 161 G4-7) — 상위 링크 · 제목 · 상태 · 번호 · 액션이 밴드 안 · 위아래 --sec · 본문 · 사이드 영역은 밴드 아래 · 불러오는 중에도 밴드 영역과 상위 링크(1280 · 360)":
      async (t) => {
        for (const width of [1280, 360]) {
          await t.page.setViewportSize({ width, height: 900 })
          await t.open()
          const a = await bandAt(section(t, "band"))
          bandShape(t, a, `${width}`)
          const band = section(t, "band").locator('[data-slot="page-band"]')
          t.eq(
            await band.locator('[data-slot="status-badge"]').count(),
            1,
            `${width} 상태 배지 밴드 안`
          )
          t.eq(
            await band.locator('[data-slot="page-actions"]').count(),
            1,
            `${width} 액션 바 밴드 안`
          )
          const aside = await box(
            t,
            '[data-demo="band"] [data-slot="page-aside"]'
          )
          t.ok(
            aside.y >= a.band.bottom - 0.5,
            `${width} 사이드 영역은 밴드 아래`
          )
          const l = await bandAt(section(t, "band-loading"))
          bandShape(t, l, `${width} 불러오는 중`)
          t.ok(l.hidden, `${width} 불러오는 중 제목은 숨은 h1`)
          t.ok(l.link != null, `${width} 불러오는 중에도 상위 링크`)
          t.eq(await t.overflow(), 0, `${width} 넘침`)
        }
      },
    "detail-page 영역 순서 헤더 → 얼럿 → 본문 · 액션은 [인쇄 보조][승인 주]":
      async (t) => {
        await t.page.setViewportSize({ width: 1280, height: 900 })
        await t.open()
        const head = await box(t, '[data-testid="dp-320"] h1')
        const note = await box(
          t,
          '[data-testid="dp-320"] [data-slot="page-notice"]'
        )
        const main = await box(
          t,
          '[data-testid="dp-320"] [data-slot="page-main"]'
        )
        t.ok(head.y < note.y && note.y < main.y, "헤더 → 얼럿 → 본문")
        const btns = await t.page
          .locator(
            '[data-testid="dp-320"] [data-slot="button-group"] .kui-button:visible'
          )
          .evaluateAll((bs) =>
            bs.map((b) => [
              b.textContent.trim(),
              b.getAttribute("data-variant"),
            ])
          )
        t.eq(
          btns,
          [
            ["인쇄", "outline"],
            ["승인", "primary"],
          ],
          "보조 왼쪽 · 주 오른쪽"
        )
      },
    "detail-page 액션 넘침(결정 161 G3-5 · 6) — 1280 보조 둘 + 「더보기」(글 + 꺾쇠) + 주 한 줄 · 360 보조 둘 이상은 모두 「더보기」 하나 · [더보기][주] 같은 너비 · 넘침 0":
      async (t) => {
        await t.page.setViewportSize({ width: 1280, height: 900 })
        await t.open()
        const wide = await actionRow(t, "dp-more")
        t.eq(
          wide.map((b) => b.text),
          ["역할 변경", "초대 링크 복사", "더보기", "초대 다시 보내기"],
          "보조 둘 → 더보기 → 주(규칙 12)"
        )
        t.ok(
          wide.every((b) => Math.abs(b.y - wide[0].y) < 0.5),
          "한 줄"
        )
        const more = wide[2]
        t.eq(
          [more.slot, more.variant, more.lead, more.trail, more.popup],
          ["page-more", "outline", false, true, "true"],
          "더보기 — 테두리 · 글 + 꺾쇠(글 뒤) · 메뉴를 엶"
        )
        t.eq(
          (await actionRow(t, "dp-status")).map((b) => b.text),
          ["상태 변경", "삭제"],
          "보조 둘이면 접지 않음"
        )
        await t.page.setViewportSize({ width: 360, height: 800 })
        await t.open()
        for (const [id, want] of [
          ["dp-more", ["더보기", "초대 다시 보내기"]],
          ["dp-status", ["더보기"]],
        ]) {
          const r = await actionRow(t, id)
          t.eq(
            r.map((b) => b.text),
            want,
            `${id} 좁으면 보조 둘 이상은 모두 더보기 · 주는 남음`
          )
          t.ok(
            r.every((b) => Math.abs(b.y - r[0].y) < 0.5),
            `${id} 한 줄`
          )
          if (r.length === 2) t.near(r[0].w, r[1].w, 1, `${id} 같은 너비 두 칸`)
        }
        const [one] = await actionRow(t, "dp-status")
        const head = await box(
          t,
          '[data-testid="dp-status"] [data-slot="page-head"]'
        )
        t.near(one.w, head.w, 1, "더보기 하나면 줄을 채움")
        t.eq(await t.overflow(), 0, "넘침")
      },
    "detail-page 보조 하나는 접지 않음(결정 227) — 360에서도 버튼 그대로 · 「더보기」 없음 · [보조][주] 같은 너비 한 줄 · 칸에 안 들어가는 글은 한 열로 쌓음 · 보조만 하나면 줄을 채움 · Tab은 보조 → 주":
      async (t) => {
        await t.page.setViewportSize({ width: 360, height: 800 })
        await t.open()
        for (const id of [
          "dp-320",
          "dp-blocked",
          "dp-one-menu",
          "dp-one-long",
          "dp-one-only",
        ])
          t.eq(
            await t.page
              .locator(`[data-testid="${id}"] [data-slot="page-more"]`)
              .count(),
            0,
            `${id} 더보기 없음`
          )
        for (const [id, want] of [
          ["dp-320", ["인쇄", "승인"]],
          ["dp-blocked", ["복사", "승인"]],
          ["dp-one-menu", ["상태 변경", "승인"]],
        ]) {
          const r = await actionRow(t, id)
          t.eq(
            r.map((b) => b.text),
            want,
            `${id} 보조 하나는 버튼 그대로`
          )
          t.ok(
            r.every((b) => Math.abs(b.y - r[0].y) < 0.5),
            `${id} 한 줄`
          )
          t.near(r[0].w, r[1].w, 1, `${id} 같은 너비 두 칸`)
        }
        const long = await actionRow(t, "dp-one-long")
        t.eq(
          long.map((b) => b.text),
          ["거래처에 보낼 견적서 다시 만들기", "승인"],
          "긴 글 보조도 버튼 그대로"
        )
        t.ok(long[1].y > long[0].y + 1, "칸에 안 들어가면 한 열로 쌓음")
        t.near(long[0].w, long[1].w, 1, "쌓인 두 버튼 같은 너비")
        const only = await actionRow(t, "dp-one-only")
        t.eq(
          only.map((b) => b.text),
          ["데모 안내"],
          "보조만 하나 — 버튼 그대로"
        )
        const head = await box(
          t,
          '[data-testid="dp-one-only"] [data-slot="page-head"]'
        )
        t.near(only[0].w, head.w, 1, "보조만 하나면 줄을 채움")
        const print = '[data-testid="dp-320"] [data-slot="print-button"]'
        await hydrated(t, print)
        await t.page.locator(print).focus()
        await t.page.keyboard.press("Tab")
        t.eq(await activeText(t), "승인", "Tab — 보조 → 주(DOM 순서)")
        t.eq(await t.overflow(), 0, "넘침")
      },
    "detail-page 아이콘(G3-1 · 2) · 메뉴 버튼(G3-3) — 글 앞 · 줄 전체 아니면 없음 · 인쇄 그림은 줄을 따름 · 메뉴 버튼은 테두리 + 글 + 꺾쇠 · 넘친 메뉴 항목도 아이콘":
      async (t) => {
        await t.page.setViewportSize({ width: 1280, height: 900 })
        await t.open()
        const icons = (await actionRow(t, "dp-more")).filter(
          (b) => b.slot !== "page-more"
        )
        t.eq(
          icons.map((b) => b.lead),
          [true, true, true],
          "아이콘 줄 — 글 앞(메뉴 · 보조 · 주)"
        )
        const role = icons[0]
        t.eq(
          [role.variant, role.trail, role.popup, role.tone],
          ["outline", true, "true", null],
          "이름 붙은 메뉴 — 테두리 · 꺾쇠 글 뒤 · 메뉴를 엶"
        )
        for (const id of ["dp-status", "dp-320"])
          t.eq(
            (await actionRow(t, id)).map((b) => b.lead),
            [false, false],
            `${id} 아이콘 없는 줄 — 인쇄도 글만`
          )
        // 넓은 「더보기」 — 넘친 둘(인쇄 · 위험)만, 줄이 아이콘이면 항목도
        await openMore(t, "dp-more")
        t.eq(
          await menuItems(t),
          [
            ["인쇄", "menuitem", null, null, true],
            ["비활성화", "menuitem", null, "danger", true],
          ],
          "넘친 보조 — 위험은 맨 아래"
        )
        await t.page.keyboard.press("Escape")
        await menuClosed(t)
      },
    "detail-page 「더보기」 메뉴 키보드(360) — Enter로 엶 · 이름 · 섹션(이름 붙은 메뉴 → 버튼 → 위험 맨 아래) · Esc는 연 버튼으로 · 고르면 onAction · 위험은 확인 다이얼로그 → 닫히면 연 버튼으로 포커스":
      async (t) => {
        await t.page.setViewportSize({ width: 360, height: 800 })
        await t.open()
        await openMore(t, "dp-more")
        t.eq((await named(t, MENU)).name, "더보기", "메뉴 이름")
        t.eq(
          await menuItems(t),
          [
            ["최고 관리자", "menuitemradio", "false", null, false],
            ["관리자", "menuitemradio", "true", null, false],
            ["보기 전용", "menuitemradio", "false", null, false],
            ["초대 링크 복사", "menuitem", null, null, true],
            ["인쇄", "menuitem", null, null, true],
            ["비활성화", "menuitem", null, "danger", true],
          ],
          "항목 · 고른 것 · 위험 맨 아래"
        )
        t.eq(
          (await menuGroups(t))[0],
          "역할 변경",
          "이름 붙은 메뉴는 제 그룹(이름 = 메뉴 이름)"
        )
        await t.page.keyboard.press("Escape")
        await menuClosed(t)
        await focusIs(t, "page-more", "Esc — 연 버튼으로")
        // 역할 고르기 — End(위험) → ↑ 셋 = 보기 전용
        await openMore(t, "dp-more")
        await t.page.keyboard.press("End")
        t.eq(await activeText(t), "비활성화", "End — 맨 아래 위험")
        for (let i = 0; i < 3; i++) await t.page.keyboard.press("ArrowUp")
        t.eq(await activeText(t), "보기 전용", "↑ 셋")
        await t.page.keyboard.press("Enter")
        await menuClosed(t)
        await t.page.waitForFunction(
          () =>
            document.querySelector('[data-testid="dp-log"]')?.textContent ===
            "역할 보기 전용"
        )
        // 위험 — 확인 다이얼로그 · 닫히면 「더보기」로
        await openMore(t, "dp-more")
        await t.page.keyboard.press("End")
        await t.page.keyboard.press("Enter")
        await menuClosed(t)
        await shownSlot(t, "confirm-dialog")
        t.eq(
          (await named(t, '[data-slot="confirm-dialog"]')).name,
          "「김담당」을 비활성화할까요?",
          "확인 다이얼로그"
        )
        await t.page.locator('[data-slot="confirm-cancel"]').click()
        await gone(t, "confirm-dialog")
        await focusIs(t, "page-more", "닫히면 연 버튼(더보기)으로")
      },
    "detail-page 위험(G3-4) · 메뉴 버튼 처리 중(1280) — 삭제는 테두리 + 위험 글 · 확인 다이얼로그가 닫히면 삭제로 포커스 · 상태 메뉴를 고르면 처리 중 뒤 배지가 바뀜":
      async (t) => {
        await t.page.setViewportSize({ width: 1280, height: 900 })
        await t.open()
        const del = '[data-testid="dp-delete"]'
        t.eq(
          [
            await t.page.locator(del).getAttribute("data-variant"),
            await t.page.locator(del).getAttribute("data-tone"),
          ],
          ["outline", "danger"],
          "테두리 + 위험"
        )
        t.eq(
          await t.css(del, "color"),
          await t.token(del, "danger-soft-foreground"),
          "위험 글색"
        )
        await hydrated(t, del)
        await t.page.locator(del).click()
        await shownSlot(t, "confirm-dialog")
        await t.page.locator('[data-slot="confirm-cancel"]').click()
        await gone(t, "confirm-dialog")
        await focusIs(t, "dp-delete", "닫히면 연 버튼(삭제)으로")
        // 상태 변경 — 메뉴 버튼(Enter · End · Enter) → 처리 중 → 배지
        await hydrated(t, '[data-testid="dp-status-menu"]')
        await t.$("@dp-status-menu").focus()
        await t.page.keyboard.press("Enter")
        await t.page.locator(MENU).waitFor()
        await settle(t)
        t.eq((await named(t, MENU)).name, "상태 변경", "메뉴 이름 = 버튼 글")
        await t.page.keyboard.press("End")
        await t.page.keyboard.press("Enter")
        await menuClosed(t)
        await t.page
          .locator('[data-testid="dp-status-menu"][data-pending="true"]')
          .waitFor()
        await t.page.waitForFunction(
          () =>
            document
              .querySelector(
                '[data-testid="dp-status"] [data-slot="status-badge"]'
              )
              ?.textContent.trim() === "완료"
        )
        t.ok(true, "처리 중 → 완료")
      },
    "detail-page 헤더 글줄(G3-7 · 8) — 360 긴 이메일 meta는 칸 안에서 끊음(글 그대로 · 헤더 넘침 0) · 배지는 앱이 준 뜻 있는 아이콘":
      async (t) => {
        await t.page.setViewportSize({ width: 360, height: 800 })
        await t.open()
        const m = await t.page
          .locator('[data-testid="dp-more"] [data-slot="page-head"]')
          .evaluate((h) => {
            const sub = h.querySelector(".kui-page-sub[data-num]")
            const lh = parseFloat(getComputedStyle(sub).lineHeight)
            const badge = h.querySelector('[data-slot="status-badge"] svg')
            return {
              text: sub.textContent,
              lines: Math.round(sub.getBoundingClientRect().height / lh),
              over: h.scrollWidth - h.clientWidth,
              subOver: sub.scrollWidth - sub.clientWidth,
              lucide: badge?.classList.contains("lucide") ?? false,
              hidden: badge?.getAttribute("aria-hidden"),
            }
          })
        t.eq(
          m.text,
          "kim.damdang.operations-team-lead.seoul-head-office@example-company.co.kr · #A-1001",
          "글 그대로(자르지 않음)"
        )
        t.ok(m.lines >= 2, `칸 안에서 끊음(${m.lines}줄)`)
        t.eq([m.over, m.subOver], [0, 0], "헤더 · 글줄 넘침 0")
        t.eq(
          [m.lucide, m.hidden],
          [true, "true"],
          "배지 아이콘 = 앱 아이콘 · 읽지 않음"
        )
        t.eq(await t.overflow(), 0, "페이지 넘침")
      },
    "detail-page 열린 「더보기」(360) — 네 테마 axe 0": openAxe(async (t) => {
      await t.page.setViewportSize({ width: 360, height: 800 })
      await openMore(t, "dp-more")
    }),
    "detail-page 주요 액션이 처리 중이면 보조(인쇄)도 잠김 — 액션 바 ButtonGroup isPending":
      async (t) => {
        await t.page.setViewportSize({ width: 1280, height: 900 })
        await t.open()
        await t.hydrated()
        await t.page.locator('[data-testid="dp-approve"]').click()
        const print = t.page
          .locator(
            '[data-testid="dp-320"] [data-slot="button-group"] .kui-button:visible'
          )
          .first()
        await t.page.waitForFunction(
          (e) =>
            e.disabled ||
            e.getAttribute("aria-disabled") === "true" ||
            e.hasAttribute("data-disabled"),
          await print.elementHandle()
        )
        t.ok(true, "보조 잠김")
      },
  },
}

const formPage = {
  slug: "form-page",
  tests: {
    "헤더 데이터의 data-* — 헤더 루트(page-head)에 그대로 · 하나(쓰는 앱 요청 K-40)":
      async (t) => {
        await t.open()
        for (const [root, id, slot] of [
          ["fp-center", "fp-center-head", "page-head"],
        ]) {
          const m = await t.page.evaluate(
            ([r, x]) => {
              const els = [...document.querySelectorAll(`[data-testid="${x}"]`)]
              const box = document.querySelector(`[data-testid="${r}"]`)
              return {
                n: els.length,
                slot: els[0]?.getAttribute("data-slot"),
                inside: Boolean(els[0] && box?.contains(els[0])),
                h1: Boolean(els[0]?.querySelector("h1")),
              }
            },
            [root, id]
          )
          t.eq(m.n, 1, `${id} 하나`)
          t.eq(m.slot, slot, `${id} 헤더 루트`)
          t.ok(m.inside, `${id} 템플릿 안`)
          t.ok(m.h1, `${id} 안에 제목 h1`)
        }
      },
    "form-page 제목 시작선 — 상위 링크(parentLink)가 있든 없든 h1 왼쪽 = 본문 시작선 · 링크는 제목 위 자기 줄 · 누르는 상자 24 · 이름(360 · 1280 · 결정 147)":
      titleStart("fp-two", "fp-center", "상품 목록", false),
    "form-page two — 머리 오른쪽 [취소][저장] · 저장은 type submit · 사이드 영역 320 · 사이드 영역 sticky(asideSticky)":
      async (t) => {
        await t.page.setViewportSize({ width: 1280, height: 900 })
        await t.open()
        const head = await box(t, '[data-testid="fp-two"] h1')
        const g = await box(
          t,
          '[data-testid="fp-two"] [data-slot="button-group"]'
        )
        t.ok(Math.abs(g.y - head.y) < 40, "헤더 행에")
        t.eq(
          await t.page
            .locator('[data-testid="fp-two"] button[type="submit"]')
            .textContent(),
          "저장",
          "제출"
        )
        t.near(
          (await box(t, '[data-testid="fp-two"] [data-slot="page-aside"]')).w,
          320,
          0.5,
          "사이드 영역 320"
        )
        // 두 열 폼의 사이드 영역 sticky(asideSticky — 결정 161 G7) · 한 열(one)은 받지 않음
        const f = await followAt(t, ASIDE("fp-two"))
        t.eq(
          [f.follow, f.position],
          ["on", "sticky"],
          "두 열 사이드 영역 따라옴"
        )
        t.eq(
          await t.page.locator(ASIDE("fp-one")).getAttribute("data-follow"),
          null,
          "한 열 표지 없음"
        )
      },
    "form-page 좁은 너비(360)에서도 [취소][저장]은 접지 않음 — 「더보기」 없음 · 같은 너비 두 칸(결정 161 G3-5)":
      async (t) => {
        await t.page.setViewportSize({ width: 360, height: 800 })
        await t.open()
        const r = await actionRow(t, "fp-two")
        t.eq(
          r.map((b) => [b.text, b.slot]),
          [
            ["취소", "button-link"],
            ["저장", "button"],
          ],
          "폼 줄은 그대로"
        )
        t.eq(
          await t.page
            .locator('[data-testid="fp-two"] [data-slot="page-more"]')
            .count(),
          0,
          "더보기 없음"
        )
        t.near(r[0].w, r[1].w, 1, "같은 너비 두 칸")
      },
    "form-page 밴드 헤더(header.band · 결정 161 G4) · 한 열 가운데 — 밴드 안 헤더도 본문 열(560)과 같은 왼쪽 선 · 버튼은 맨 아래 그대로(1280 · 360)":
      async (t) => {
        for (const width of [1280, 360]) {
          await t.page.setViewportSize({ width, height: 900 })
          await t.open()
          const a = await bandAt(section(t, "band"))
          bandShape(t, a, `${width}`)
          const band = section(t, "band").locator('[data-slot="page-band"]')
          t.eq(
            await band.locator(".kui-button").count(),
            0,
            `${width} 버튼은 밴드에 없음`
          )
          const btn = await box(t, '[data-testid="fp-band"] .kui-button')
          const main = await box(
            t,
            '[data-testid="fp-band"] [data-slot="page-main"]'
          )
          t.ok(btn.y >= main.y + main.h - 0.5, `${width} 버튼은 본문 아래`)
        }
      },
    "form-page one — 한 열 560 · 버튼은 맨 아래(사이드 영역 다음) · center는 가운데":
      async (t) => {
        await t.page.setViewportSize({ width: 1280, height: 900 })
        await t.open()
        const col = await box(t, '[data-testid="fp-one"] .kui-form-column')
        t.near(col.w, 560, 0.5, "560")
        const g = await box(
          t,
          '[data-testid="fp-one"] [data-slot="button-group"]'
        )
        const sale = await box(
          t,
          '[data-testid="fp-one"] [data-testid="fp-sale"]'
        )
        t.ok(g.y > sale.y + sale.h - 1, "맨 아래")
        const c = await box(t, '[data-testid="fp-center"] .kui-form-column')
        const page = await box(t, '[data-testid="fp-center"]')
        t.near(c.x - page.x, page.x + page.w - (c.x + c.w), 1, "가운데")
      },
  },
}

const overviewPage = {
  slug: "overview-page",
  tests: {
    "헤더 데이터의 data-* — 헤더 루트(page-head)에 그대로 · 하나(쓰는 앱 요청 K-40)":
      async (t) => {
        await t.open()
        for (const [root, id, slot] of [
          ["op-basic", "op-basic-head", "page-head"],
        ]) {
          const m = await t.page.evaluate(
            ([r, x]) => {
              const els = [...document.querySelectorAll(`[data-testid="${x}"]`)]
              const box = document.querySelector(`[data-testid="${r}"]`)
              return {
                n: els.length,
                slot: els[0]?.getAttribute("data-slot"),
                inside: Boolean(els[0] && box?.contains(els[0])),
                h1: Boolean(els[0]?.querySelector("h1")),
              }
            },
            [root, id]
          )
          t.eq(m.n, 1, `${id} 하나`)
          t.eq(m.slot, slot, `${id} 헤더 루트`)
          t.ok(m.inside, `${id} 템플릿 안`)
          t.ok(m.h1, `${id} 안에 제목 h1`)
        }
      },
    "overview-page 제목 시작선 — 상위 링크(parentLink)가 있든 없든 h1 왼쪽 = 본문 시작선 · 링크는 제목 위 자기 줄 · 누르는 상자 24 · 이름(360 · 1280 · 결정 147)":
      titleStart("op-parent", "op-basic", "홈"),
    "overview-page 헤더 → 얼럿 → 패널 · 패널 사이 --sec": async (t) => {
      await t.page.setViewportSize({ width: 1280, height: 900 })
      await t.open()
      const head = await box(t, '[data-testid="op-basic"] h1')
      const note = await box(
        t,
        '[data-testid="op-basic"] [data-slot="page-notice"]'
      )
      t.ok(head.y < note.y, "헤더 → 얼럿")
      t.eq(
        await t.css(
          '[data-testid="op-basic"] [data-slot="page-main"]',
          "row-gap"
        ),
        await t.page
          .locator('[data-testid="op-basic"]')
          .evaluate((e) => getComputedStyle(e).rowGap),
        "패널 사이 = 템플릿 영역 사이(--sec)"
      )
    },
    "overview-page 첫 화면 밴드(결정 161 G4-2 · 3 · 4 · 5 · 6 · 9) — 1280 · 360 밴드 너비 760부터 글 60 : 그림 40 · 그림은 끝 쪽 밴드 끝까지 · 아래는 글 아래 16:9 · 글 = 본문 시작선 · 바탕 accent-soft · 위아래 64 · 제목 디스플레이 스케일 · 넘침 0":
      async (t) => {
        for (const width of [1280, 360]) {
          await t.page.setViewportSize({ width, height: 900 })
          await t.open()
          const a = await heroAt(section(t, "hero"))
          heroShape(t, a, `${width} 그림`)
          const b = await heroAt(section(t, "hero-text"))
          heroShape(t, b, `${width} 그림 없음`, { media: false })
          t.eq(
            a.buttons.map((x) => [x.text, x.v]),
            [
              ["상품 보기", "primary"],
              ["견적 요청", "outline"],
            ],
            `${width} 액션 [주][보조](Primer Hero)`
          )
          if (width === 360) {
            t.near(
              a.buttons[0].w,
              a.buttons[1].w,
              0.5,
              "360 버튼 같은 너비(부모 480 아래 꽉 참)"
            )
            t.near(
              a.buttons[1].x + a.buttons[1].w - a.buttons[0].x,
              a.textRight - a.textLeft,
              0.5,
              "360 버튼 그룹 = 글 영역 너비"
            )
          }
          t.eq(await t.overflow(), 0, `${width} 넘침`)
        }
      },
    "overview-page 첫 화면 밴드 eyebrow(hero.eyebrow · 결정 162 G22-1 · 2 · 3) — h1 밖 위 · --kui-x 보조 텍스트 색 · 제목과 사이 4 · 제목 글에 들지 않음 · 없으면 자리 없음(1280 · 360)":
      async (t) => {
        for (const width of [1280, 360]) {
          await t.page.setViewportSize({ width, height: 900 })
          await t.open()
          const a = await section(t, "hero").evaluate((sec) => {
            const cs = (e) => getComputedStyle(e)
            const eb = sec.querySelector('[data-slot="page-eyebrow"]')
            const h1 = sec.querySelector("h1")
            const probe = document.createElement("i")
            probe.style.cssText =
              "position:absolute;font-size:var(--kui-x);line-height:var(--kui-x-lh);color:var(--muted)"
            eb.parentElement.append(probe)
            const x = [
              cs(probe).fontSize,
              cs(probe).lineHeight,
              cs(probe).color,
            ]
            probe.remove()
            return {
              text: eb.textContent,
              inH1: h1.contains(eb),
              before: eb.nextElementSibling === h1,
              font: [cs(eb).fontSize, cs(eb).lineHeight, cs(eb).color],
              x,
              gap:
                h1.getBoundingClientRect().top -
                eb.getBoundingClientRect().bottom,
              h1: h1.textContent,
              left: [
                eb.getBoundingClientRect().left,
                h1.getBoundingClientRect().left,
              ],
            }
          })
          t.eq(a.text, "거래처 전용 자재몰", `${width} 표지 글`)
          t.ok(!a.inH1 && a.before, `${width} h1 밖 바로 위(G22-3)`)
          t.eq(a.font, a.x, `${width} --kui-x 보조 텍스트 색(G22-2)`)
          t.near(a.gap, 4, 0.5, `${width} 제목과 사이 4`)
          t.ok(
            !a.h1.includes("거래처 전용"),
            `${width} 페이지 제목은 핵심 문장 그대로`
          )
          t.near(a.left[0], a.left[1], 0.5, `${width} 제목과 같은 왼쪽 선`)
          t.eq(
            await section(t, "hero-text")
              .locator('[data-slot="page-eyebrow"]')
              .count(),
            0,
            `${width} eyebrow가 없으면 자리 없음`
          )
          t.eq(await t.overflow(), 0, `${width} 넘침`)
        }
      },
    "overview-page 첫 화면 밴드 설명(hero.text · 결정 162 G26-1 · 2 · 3) — --kui-s 보조 텍스트 · 제목과 사이 24(표지 글 있음 · 없음) · 설명 ↔ 액션 바 사이는 그대로 · 밀도마다 16 · 18 · 20(1280 · 360)":
      async (t) => {
        for (const width of [1280, 360]) {
          await t.page.setViewportSize({ width, height: 900 })
          await t.open()
          for (const id of ["hero", "hero-text"]) {
            const a = await section(t, id).evaluate((sec) => {
              const R = (e) => e.getBoundingClientRect()
              const cs = (e) => getComputedStyle(e)
              const h1 = sec.querySelector("h1")
              const sub = sec.querySelector(".kui-hero-sub")
              const acts = sec.querySelector('[data-slot="page-actions"]')
              const probe = document.createElement("i")
              probe.style.cssText =
                "position:absolute;font-size:var(--kui-s);line-height:var(--kui-s-lh);color:var(--muted)"
              sub.parentElement.append(probe)
              const s = [
                cs(probe).fontSize,
                cs(probe).lineHeight,
                cs(probe).color,
              ]
              probe.style.cssText = "position:absolute;width:var(--kui-card-p)"
              const cardP = parseFloat(cs(probe).width)
              probe.remove()
              return {
                font: [cs(sub).fontSize, cs(sub).lineHeight, cs(sub).color],
                s,
                gap: R(sub).top - R(h1).bottom,
                toActs: R(acts).top - R(sub).bottom,
                cardP,
              }
            })
            t.eq(a.font, a.s, `${width} ${id} 설명 --kui-s 보조 텍스트(G26-1)`)
            t.near(a.gap, 24, 0.5, `${width} ${id} 제목과 사이 24(G26-2)`)
            t.near(
              a.toActs,
              a.cardP,
              0.5,
              `${width} ${id} 설명 ↔ 액션 바 사이 그대로(--kui-card-p)`
            )
          }
        }
        // 밀도마다 --kui-s 값(촘촘 16 · 보통 18 · 넉넉 20 — G26-1 나)
        const sizes = await section(t, "hero").evaluate((sec) => {
          const sub = sec.querySelector(".kui-hero-sub")
          const out = []
          for (const d of ["compact", "regular", "roomy"]) {
            // 크기 안 읽음: 계산된 글자 크기(--kui-s)만 — 바꾼 즉시 다시 계산
            sub.closest(".kui-hero").setAttribute("data-density", d)
            out.push(getComputedStyle(sub).fontSize)
          }
          sub.closest(".kui-hero").removeAttribute("data-density")
          return out
        })
        t.eq(sizes, ["16px", "18px", "20px"], "밀도마다 16 · 18 · 20")
      },
    "overview-page 밴드 헤더(header.band · 결정 161 G4-1 · 5 · 7) — 밴드 위아래 --sec · 제목 · 상위 링크 = 본문 시작선 · 링크는 둘레 글 색(1280 · 360)":
      async (t) => {
        for (const width of [1280, 360]) {
          await t.page.setViewportSize({ width, height: 900 })
          await t.open()
          bandShape(t, await bandAt(section(t, "band")), `${width}`)
        }
      },
    "overview-page 첫 화면 밴드 · 밴드 헤더 — 네 테마 axe 0": openAxe(
      async () => {}
    ),
    "overview-page 헤더 없이 불러오는 중 — 제목 위치 스켈레톤(40%)가 본문 위 · h1 없음":
      async (t) => {
        await t.page.setViewportSize({ width: 1280, height: 900 })
        await t.open()
        const g = t.page.locator('[data-testid="op-sk"]')
        const bars = await g
          .locator(".kui-skeleton")
          .evaluateAll((bs) => bs.map((b) => b.style.width))
        t.eq(bars[0], "40%", "제목 위치")
        t.eq(
          await t.page.locator('[data-testid="op-loading"] h1').count(),
          0,
          "h1 없음"
        )
      },
  },
}

const listDetailPage = {
  slug: "list-detail-page",
  tests: {
    "헤더 데이터의 data-* — 헤더 루트(page-head)에 그대로 · 하나(쓰는 앱 요청 K-40)":
      async (t) => {
        await t.open()
        for (const [root, id, slot] of [
          ["ld-basic", "ld-basic-head", "page-head"],
        ]) {
          const m = await t.page.evaluate(
            ([r, x]) => {
              const els = [...document.querySelectorAll(`[data-testid="${x}"]`)]
              const box = document.querySelector(`[data-testid="${r}"]`)
              return {
                n: els.length,
                slot: els[0]?.getAttribute("data-slot"),
                inside: Boolean(els[0] && box?.contains(els[0])),
                h1: Boolean(els[0]?.querySelector("h1")),
              }
            },
            [root, id]
          )
          t.eq(m.n, 1, `${id} 하나`)
          t.eq(m.slot, slot, `${id} 헤더 루트`)
          t.ok(m.inside, `${id} 템플릿 안`)
          t.ok(m.h1, `${id} 안에 제목 h1`)
        }
      },
    "list-detail-page 1280 — 목록 1fr + 상세 400 · 목록 영역은 Tab에 섬 · 빈 목록은 상세 영역 없음":
      async (t) => {
        await t.page.setViewportSize({ width: 1280, height: 900 })
        await t.open()
        t.near((await box(t, '[data-testid="ld-panel"]')).w, 400, 0.5, "400")
        const list = t.page.locator(
          '[data-testid="ld-basic"] [data-slot="list-detail-list"]'
        )
        t.eq(await list.getAttribute("tabindex"), "0", "Tab")
        t.eq(await list.getAttribute("role"), "region", "region")
        const empty = t.page.locator(
          '[data-testid="ld-empty"] [data-slot="list-detail-list"]'
        )
        t.eq(await empty.getAttribute("tabindex"), null, "빈 목록 Tab 없음")
        t.eq(
          await t.page
            .locator('[data-testid="ld-empty"] [data-slot="list-detail-panel"]')
            .count(),
          0,
          "빈 목록 상세 영역 없음"
        )
      },
    "list-detail-page 목록 칸 안 표 — 최소 너비 기본 0(칸을 따름): 1280 · 768에서 칸 안 가로로 넘쳐 스크롤되는 상자 0 · 표 너비 ≤ 칸 · minWidth 760을 주면 그 값(넘침)":
      async (t) => {
        const list = '[data-testid="ld-table"] [data-slot="list-detail-list"]'
        /** 칸 안(칸 포함) 가로로 넘쳐 스크롤되는 상자 수 · 칸 · 표 너비 · 표 최소 너비 */
        const measure = () =>
          t.page.locator(list).evaluate((root) => {
            const shown = (e) => e.getClientRects().length > 0
            const scrolls = [root, ...root.querySelectorAll("*")].filter(
              (e) =>
                shown(e) &&
                ["auto", "scroll"].includes(getComputedStyle(e).overflowX) &&
                e.scrollWidth - e.clientWidth > 1
            ).length
            const grid = root.querySelector(".kui-table-grid")
            const cs = getComputedStyle(root)
            return {
              scrolls,
              // 칸의 내용 너비(좌우 --gut을 뺌)
              list:
                root.clientWidth -
                parseFloat(cs.paddingLeft) -
                parseFloat(cs.paddingRight),
              table: grid.getBoundingClientRect().width,
              min: getComputedStyle(grid).minWidth,
            }
          })
        for (const w of [1280, 768]) {
          await t.page.setViewportSize({ width: w, height: 900 })
          await t.open()
          const m = await measure()
          t.ok(
            m.list < 760,
            `${w} 칸 내용 너비 ${m.list} < 760(기본 760이면 넘칠 너비)`
          )
          t.eq(m.min, "0px", `${w} 표 최소 너비 0`)
          t.eq(m.scrolls, 0, `${w} 가로로 넘쳐 스크롤되는 상자 0`)
          t.ok(m.table <= m.list + 0.5, `${w} 표 ${m.table} ≤ 칸 ${m.list}`)
        }
        // 앱이 minWidth를 주면 그 값이 이김 — 칸보다 넓어 가로 스크롤
        await t.open({ tablemin: "760" })
        const app = await measure()
        t.eq(app.min, "760px", "minWidth 760 — 표 최소 너비 760")
        t.ok(app.scrolls > 0, `minWidth 760 — 넘쳐 스크롤 ${app.scrolls}`)
      },
    "list-detail-page 360 — 한 번에 하나(고른 항목 없음: 헤더 · 목록 / showDetail: 상세만)":
      async (t) => {
        await t.page.setViewportSize({ width: 360, height: 800 })
        await t.open()
        t.eq(await shown(t, '[data-testid="ld-panel"]'), false, "상세 숨음")
        t.eq(
          await shown(
            t,
            '[data-testid="ld-basic"] [data-slot="list-detail-list"]'
          ),
          true,
          "목록"
        )
        await t.open({ detail: "1" })
        t.eq(await shown(t, '[data-testid="ld-panel"]'), true, "상세")
        t.eq(
          await shown(
            t,
            '[data-testid="ld-basic"] [data-slot="list-detail-list"]'
          ),
          false,
          "목록 숨음"
        )
        t.eq(await t.overflow(), 0, "넘침")
      },
    "list-detail-page 360 showDetail — 헤더는 보이지 않되 h1은 읽힘 · 헤더 안은 Tab에 서지 않음(axe page-has-heading-one)":
      async (t) => {
        await t.page.setViewportSize({ width: 360, height: 800 })
        await t.open({ detail: "1" })
        const head = '[data-testid="ld-basic"] .kui-list-detail-head'
        const r = await t.rect(head)
        t.ok(r.w <= 1 && r.h <= 1, `헤더 안 보임 ${r.w}×${r.h}`)
        t.eq(
          await t.page
            .locator('[data-testid="ld-basic"]')
            .getByRole("heading", { level: 1, name: "신청서" })
            .count(),
          1,
          "h1 읽힘"
        )
        const inHead = await t.page
          .locator(`${head} a, ${head} button, ${head} [tabindex]`)
          .evaluateAll(
            (a) =>
              a.filter((e) => getComputedStyle(e).visibility !== "hidden")
                .length
          )
        t.eq(inHead, 0, "헤더 안 조작은 숨음(visibility)")
      },
    "list-detail-page 예제 페이지 360 · 고른 행 — h1 하나 · axe page-has-heading-one 0":
      async (t) => {
        await t.page.setViewportSize({ width: 360, height: 800 })
        await openReady(t.page, `${t.base}/examples/list-detail-page?id=ap-001`)
        t.eq(await t.page.getByRole("heading", { level: 1 }).count(), 1, "h1")
        if (t.engine === "chromium")
          t.eq(
            (await axeViolations(t.page, { rules: ["page-has-heading-one"] }))
              .map((v) => v.id)
              .join(),
            "",
            "axe"
          )
      },
    "list-detail-page 상세 칸 안쪽 여백(detail.variant 기본 inset) — 예제 페이지 1280 · 768 · 360 첫 자식 왼쪽 · 위 · 오른쪽 틈 ≥ card-p":
      async (t) => {
        for (const w of [1280, 768, 360]) {
          await t.page.setViewportSize({ width: w, height: 800 })
          await openReady(
            t.page,
            `${t.base}/examples/list-detail-page?id=ap-001`
          )
          const g = await panelGap(t, '[data-slot="list-detail-panel"]')
          t.ok(g.cardP > 0, `${w} card-p ${g.cardP}`)
          for (const k of ["left", "top", "right"])
            t.ok(
              g[k] >= g.cardP - 0.5,
              `${w} ${k} 틈 ${g[k]} ≥ card-p ${g.cardP}`
            )
        }
        // flush는 안쪽 여백 0 — 앱이 안에서 스크롤 칸 · 칸 끝까지 닿는 선을 그림
        await t.page.setViewportSize({ width: 1280, height: 800 })
        await t.open()
        t.eq(
          await t.css('[data-testid="ld-flush-panel"]', "padding-left"),
          "0px",
          "flush 여백 0"
        )
        const inset = await panelGap(t, '[data-testid="ld-panel"]')
        t.near(
          inset.left - 1,
          inset.cardP,
          0.5,
          "inset 왼쪽 = 세로선 1 + card-p"
        )
      },
    "list-detail-page 머리 액션 · 얼럿 1280 — 주요 액션은 헤더 행 · 보조 둘 + 「더보기」 · 얼럿은 머리 아래 전체 너비 칸(목록 · 상세 위)":
      async (t) => {
        await t.page.setViewportSize({ width: 1280, height: 900 })
        await t.open()
        t.eq(
          (await actionRow(t, "ld-actions")).map((b) => b.text),
          ["내보내기", "일괄 승인", "더보기", "신청서 등록"],
          "보조 둘 → 더보기 → 주"
        )
        const id = '[data-testid="ld-actions"]'
        const head = await box(t, `${id} [data-slot="page-head"]`)
        const notice = await box(t, `${id} [data-slot="list-detail-notice"]`)
        const list = await box(t, `${id} [data-slot="list-detail-list"]`)
        const panel = await box(t, '[data-testid="ld-actions-panel"]')
        const grid = await box(t, `${id} .kui-list-detail-grid`)
        t.ok(notice.y >= head.y + head.h - 0.5, "얼럿은 머리 아래")
        t.ok(list.y >= notice.y + notice.h - 0.5, "목록은 얼럿 아래")
        t.ok(panel.y >= notice.y + notice.h - 0.5, "상세는 얼럿 아래")
        t.near(notice.w, grid.w, 0.5, "얼럿 칸은 전체 너비")
        t.ok(
          (await t.$("@ld-notice").textContent()).includes(
            "AP-002를 승인했습니다"
          ),
          "얼럿 글"
        )
      },
    "list-detail-page 머리 액션 · 얼럿 360 — 보조 셋은 「더보기」 하나 + 주 · showDetail이면 머리 칸은 숨되 얼럿은 보임":
      async (t) => {
        await t.page.setViewportSize({ width: 360, height: 800 })
        await t.open()
        t.eq(
          (await actionRow(t, "ld-actions")).map((b) => b.text),
          ["더보기", "신청서 등록"],
          "좁으면 보조 셋은 더보기 하나"
        )
        await t.open({ detail: "1" })
        const head = await t.rect(
          '[data-testid="ld-actions"] .kui-list-detail-head'
        )
        t.ok(head.w <= 1 && head.h <= 1, `머리 칸 숨음 ${head.w}×${head.h}`)
        const n = await t.rect('[data-testid="ld-notice"]')
        t.ok(n.w > 200 && n.h > 0, `얼럿 보임 ${n.w}×${n.h}`)
        t.eq(await shown(t, '[data-testid="ld-actions-panel"]'), true, "상세")
        t.eq(await t.overflow(), 0, "넘침")
      },
    "list-detail-page 셸(AdminFrame) 안 머리 액션 — 1280 보조 둘 + 「더보기」 · 360 보조 셋은 「더보기」 하나 + 주(접기 규칙이 셸 안에서도 걸림)":
      async (t) => {
        for (const [w, want] of [
          [1280, ["내보내기", "일괄 승인", "더보기", "신청서 등록"]],
          [360, ["더보기", "신청서 등록"]],
        ]) {
          await t.page.setViewportSize({ width: w, height: 800 })
          await openReady(
            t.page,
            `${t.base}/frame-demo/admin-frame?body=list-detail`
          )
          t.eq(
            (await actionRow(t, "list-detail")).map((b) => b.text),
            want,
            `${w} 액션 줄`
          )
        }
      },
  },
}

/** 상세 칸 안 첫 자식과 칸 경계 사이 틈 · 그 자리의 --kui-card-p 값(px) */
const panelGap = (t, sel) =>
  t.page
    .locator(sel)
    .first()
    .evaluate((p) => {
      const probe = document.createElement("i")
      probe.style.cssText =
        "position:absolute;visibility:hidden;width:var(--kui-card-p)"
      p.append(probe)
      const cardP = probe.getBoundingClientRect().width
      probe.remove()
      const r = p.getBoundingClientRect()
      const c = p.firstElementChild.getBoundingClientRect()
      return {
        cardP,
        left: c.left - r.left,
        top: c.top - r.top,
        right: r.right - c.right,
      }
    })

const documentPage = {
  slug: "document-page",
  tests: {
    "헤더 데이터의 data-* — 헤더 루트(document-bar)에 그대로 · 하나(쓰는 앱 요청 K-40)":
      async (t) => {
        await t.open()
        for (const [root, id, slot] of [
          ["doc-full", "doc-full-bar", "document-bar"],
        ]) {
          const m = await t.page.evaluate(
            ([r, x]) => {
              const els = [...document.querySelectorAll(`[data-testid="${x}"]`)]
              const box = document.querySelector(`[data-testid="${r}"]`)
              return {
                n: els.length,
                slot: els[0]?.getAttribute("data-slot"),
                inside: Boolean(els[0] && box?.contains(els[0])),
                h1: Boolean(els[0]?.querySelector("h1")),
              }
            },
            [root, id]
          )
          t.eq(m.n, 1, `${id} 하나`)
          t.eq(m.slot, slot, `${id} 헤더 루트`)
          t.ok(m.inside, `${id} 템플릿 안`)
          t.ok(m.h1, `${id} 안에 제목 h1`)
        }
      },
    "document-page 위 줄 — 뒤로 → 제목 h1 한 줄 말줄임 → 앞뒤 이동 · phone 최대 480 가운데":
      async (t) => {
        await t.page.setViewportSize({ width: 1280, height: 900 })
        await t.open()
        const bar = '[data-testid="doc-full"] [data-slot="document-bar"]'
        const order = await t.page
          .locator(bar)
          .evaluate((b) => [...b.children].map((c) => c.tagName.toLowerCase()))
        t.eq(order[1], "h1", "가운데 h1")
        const phone = await box(t, '[data-testid="doc-phone"]')
        t.ok(phone.w <= 480.5, `phone ${phone.w}`)
        const title = await t.page
          .locator('[data-testid="doc-phone"] h1')
          .evaluate((e) => {
            const r = e.getBoundingClientRect()
            return r.height <= parseFloat(getComputedStyle(e).lineHeight) + 1
          })
        t.ok(title, "긴 제목 한 줄")
      },
    "document-page 뒤로 — 앱 바 형태: 같은 줄 맨 앞 · 너비와 상관없이 왼쪽 화살표만(이름 · 툴팁은 상위 화면 이름) · 버튼 상자는 시작 끝선 · 당기지 않음(결정 146 · 156)":
      async (t) => {
        const bar = '[data-testid="doc-full"] [data-slot="document-bar"]'
        const names = []
        for (const [w, h] of [
          [1280, 900],
          [360, 800],
        ]) {
          await t.page.setViewportSize({ width: w, height: h })
          await t.open()
          const b = await backAt(t, bar)
          t.eq(b.shown, 1, `${w} — 보이는 뒤로 하나`)
          t.eq(b.iconOnly, true, `${w} — 화살표만`)
          t.ok(b.first, `${w} — 줄 맨 앞`)
          t.near(b.box, 0, 0.5, `${w} — 버튼 상자가 시작 끝선(${b.box})`)
          t.ok(b.edge > 4, `${w} — 화살표 잉크는 끝선 안쪽(${b.edge})`)
          names.push(b.name)
          // 화살표만 variant는 툴팁이 이름(상위 화면 이름)을 보인다(규칙 3)
          await t.page
            .locator(`${bar} [data-slot="back-button"][data-icon-only]`)
            .hover()
          // 툴팁은 aria-hidden(글은 연 요소의 이름 · 설명) — 역할 질의가 아니라 요소 + 글로 찾는다
          await t.page
            .locator('[role="tooltip"]', { hasText: b.name })
            .waitFor({ state: "visible" })
          await t.page.mouse.move(0, 0)
        }
        t.ok(Boolean(names[0]), `이름 있음(${names[0]})`)
        t.eq(names[1], names[0], "좁아도 이름 그대로")
      },
  },
}

// 가운데 한 페이지 — 패널은 템플릿이 그림(결정 162 G15): 한 열 > [top] > [알림] > 패널(48 Panel)
const FOCUS_PANEL = (id) =>
  `[data-testid="${id}"] [data-slot="focus-main"] > [data-slot="panel"]`
/** 가운데 한 페이지 헤더의 위치 · 글 형식 — 패널 안 첫 칸이 헤더인지 · h1 · 설명 · 사이 · 밀도 값(--kui-t · --kui-x · --kui-k) */
const focusHeadAt = (t, id) =>
  t.page.locator(FOCUS_PANEL(id)).evaluate((panel) => {
    const R = (e) => e.getBoundingClientRect()
    const cs = (e) => getComputedStyle(e)
    const head = panel.querySelector('[data-slot="focus-head"]')
    const h1 = head.querySelector("h1")
    const sub = head.querySelector("p")
    const probe = document.createElement("i")
    probe.style.cssText =
      "position:absolute;font-size:var(--kui-t);line-height:var(--kui-t-lh);color:var(--muted)"
    panel.append(probe)
    const title = [cs(probe).fontSize, cs(probe).lineHeight, cs(probe).color]
    probe.style.cssText =
      "position:absolute;font-size:var(--kui-x);line-height:var(--kui-x-lh)"
    const x = [cs(probe).fontSize, cs(probe).lineHeight]
    probe.style.cssText = "position:absolute;width:var(--kui-k)"
    const k = parseFloat(cs(probe).width)
    probe.remove()
    const next = head.nextElementSibling
    return {
      first: panel.firstElementChild === head,
      h1s: panel.closest('[data-slot="focus-page"]').querySelectorAll("h1")
        .length,
      title: [cs(h1).fontSize, cs(h1).lineHeight, cs(h1).fontWeight],
      sub: [cs(sub).fontSize, cs(sub).lineHeight, cs(sub).color],
      t: title,
      x,
      k,
      gap: R(sub).top - R(h1).bottom,
      toForm: next ? R(next).top - R(head).bottom : null,
    }
  })

const focusPage = {
  slug: "focus-page",
  tests: {
    "헤더 데이터의 data-* — 헤더 루트(focus-head)에 그대로 · 하나(쓰는 앱 요청 K-40)":
      async (t) => {
        await t.open()
        for (const [root, id, slot] of [
          ["fo-center", "fo-center-head", "focus-head"],
        ]) {
          const m = await t.page.evaluate(
            ([r, x]) => {
              const els = [...document.querySelectorAll(`[data-testid="${x}"]`)]
              const box = document.querySelector(`[data-testid="${r}"]`)
              return {
                n: els.length,
                slot: els[0]?.getAttribute("data-slot"),
                inside: Boolean(els[0] && box?.contains(els[0])),
                h1: Boolean(els[0]?.querySelector("h1")),
              }
            },
            [root, id]
          )
          t.eq(m.n, 1, `${id} 하나`)
          t.eq(m.slot, slot, `${id} 헤더 루트`)
          t.ok(m.inside, `${id} 템플릿 안`)
          t.ok(m.h1, `${id} 안에 제목 h1`)
        }
      },
    "focus-page center — 한 열 최대 400 · 가운데 · 로고 행(top)과 패널 사이 16":
      async (t) => {
        await t.page.setViewportSize({ width: 1280, height: 900 })
        await t.open()
        const m = await box(
          t,
          '[data-testid="fo-center"] [data-slot="focus-main"]'
        )
        t.near(m.w, 400, 0.5, "400")
        const page = await box(t, '[data-testid="fo-center"]')
        t.near(m.x - page.x, page.x + page.w - (m.x + m.w), 1, "가운데")
        const n = await box(t, '[data-testid="fo-name"]')
        const p = await box(t, FOCUS_PANEL("fo-center"))
        t.near(p.y - (n.y + n.h), 16, 0.5, "사이 16")
      },
    "focus-page 헤더(결정 162 G15-1 · 2 · 3) — 패널 안 맨 위 h1 하나 · 제목 --kui-t 700 · 설명 --kui-x 보조 텍스트 색 · 사이 --kui-k · 헤더 → 폼 --kui-k":
      async (t) => {
        for (const width of [1280, 360]) {
          await t.page.setViewportSize({ width, height: 900 })
          await t.open()
          const a = await focusHeadAt(t, "fo-center")
          t.ok(a.first, `${width} 헤더는 패널 안 맨 위`)
          t.eq(a.h1s, 1, `${width} h1 하나`)
          t.eq(
            a.title,
            [...a.t.slice(0, 2), "700"],
            `${width} 제목 --kui-t 700`
          )
          t.eq(a.sub, [...a.x, a.t[2]], `${width} 설명 --kui-x 보조 텍스트 색`)
          t.near(a.gap, a.k, 0.5, `${width} 제목 ↔ 설명 --kui-k(${a.k})`)
          t.near(a.toForm, a.k, 0.5, `${width} 헤더 ↔ 폼 --kui-k`)
          t.eq(await t.overflow(), 0, `${width} 넘침`)
        }
      },
    "focus-page 얼럿(notice · 결정 162 G15-1 · 결정 148) — 패널 밖 위 · 로고 행 → 얼럿 → 패널 사이 16 · 패널 안에 얼럿 없음":
      async (t) => {
        await t.page.setViewportSize({ width: 1280, height: 900 })
        await t.open()
        const at = await t.page
          .locator('[data-testid="fo-notice"] [data-slot="focus-main"]')
          .evaluate((m) => {
            const kids = [...m.children]
            const R = (e) => e.getBoundingClientRect()
            return {
              order: kids.map((e) => e.getAttribute("data-slot") ?? e.tagName),
              gaps: kids.slice(1).map((e, i) => R(e).top - R(kids[i]).bottom),
              inPanel: m.querySelector(
                '[data-slot="panel"] [data-slot="alert"]'
              )
                ? 1
                : 0,
            }
          })
        t.eq(at.order, ["P", "page-notice", "panel"], "로고 행 → 얼럿 → 패널")
        for (const g of at.gaps) t.near(g, 16, 0.5, "사이 16")
        t.eq(at.inPanel, 0, "패널 안 얼럿 없음")
      },
    "focus-page 아래(bottom) — 패널 밖 · 패널 바로 아래 사이 16 · 서피스 아님 · 360도 넘침 0":
      async (t) => {
        for (const width of [1280, 360]) {
          await t.page.setViewportSize({ width, height: 900 })
          await t.open()
          const at = await t.page
            .locator('[data-testid="fo-bottom"] [data-slot="focus-main"]')
            .evaluate((m) => {
              const R = (e) => e.getBoundingClientRect()
              const kids = [...m.children]
              const bottom = m.querySelector('[data-slot="focus-bottom"]')
              const panel = m.querySelector(':scope > [data-slot="panel"]')
              const cs = bottom && getComputedStyle(bottom)
              return {
                order: kids.map(
                  (e) => e.getAttribute("data-slot") ?? e.tagName
                ),
                gap: bottom ? R(bottom).top - R(panel).bottom : null,
                inPanel: panel.contains(bottom),
                surface: cs && [
                  cs.backgroundColor,
                  cs.borderTopWidth,
                  cs.paddingTop,
                ],
              }
            })
          t.eq(at.order, ["P", "panel", "focus-bottom"], `${width} 순서`)
          t.near(at.gap, 16, 0.5, `${width} 패널 아래 사이 16`)
          t.eq(at.inPanel, false, `${width} 패널 밖`)
          t.eq(
            at.surface,
            ["rgba(0, 0, 0, 0)", "0px", "0px"],
            `${width} 서피스 아님`
          )
          t.eq(await t.overflow(), 0, `${width} 넘침`)
        }
      },
    "focus-page split — 넓으면 소개 왼쪽 · 360은 위아래": async (t) => {
      await t.page.setViewportSize({ width: 1280, height: 900 })
      await t.open()
      const i = await box(t, '[data-testid="fo-intro"]')
      const p = await box(t, FOCUS_PANEL("fo-split"))
      t.ok(i.x + i.w <= p.x + 1, "왼쪽 소개")
      await t.page.setViewportSize({ width: 360, height: 800 })
      await t.open()
      const i2 = await box(t, '[data-testid="fo-intro"]')
      const p2 = await box(t, FOCUS_PANEL("fo-split"))
      t.ok(p2.y >= i2.y + i2.h - 1, "위아래")
      t.eq(await t.overflow(), 0, "넘침")
    },
  },
}

// 셸 안 화면 너비 밴드(결정 161 G4) — 셸 템플릿 데모(/frame-demo/site-frame?body=)을 페이지로 열어 밴드가 화면(셸 main) 끝까지 닿는지 · 아주 넓은 화면(1584 위)
const heroInFrame = {
  slug: "overview-page",
  path: "/frame-demo/site-frame",
  tests: {
    "overview-page 셸 안 첫 화면 밴드(결정 161 G4-3 · 4 · 8 · 9) — 1920 · 1280 · 800 · 360 밴드 · 그림이 화면 끝까지(1584 위도) · 글 = 본문 시작선 · 밴드 760부터 나란히 · 1024부터 제목 60/60 · 가로 넘침 0":
      async (t) => {
        for (const width of [1920, 1280, 800, 360]) {
          await t.page.setViewportSize({ width, height: 900 })
          await t.open({ body: "hero" })
          const a = await heroAt(t.page.locator("main"))
          const vw = await t.page.evaluate(
            () => document.documentElement.clientWidth
          )
          t.near(a.hero.left, 0, 0.5, `${width} 밴드 왼쪽 = 화면 끝`)
          t.near(a.hero.right, vw, 0.5, `${width} 밴드 오른쪽 = 화면 끝`)
          heroShape(t, a, `${width}`)
          t.eq(await t.overflow(), 0, `${width} 넘침`)
        }
      },
  },
}
const bandInFrame = {
  slug: "detail-page",
  path: "/frame-demo/site-frame",
  tests: {
    "detail-page 셸 안 밴드 헤더(결정 161 G4-7) — 1920 · 360 밴드가 화면 끝에서 끝까지 · 위아래 --sec · 제목 = 본문 시작선 · 가로 넘침 0":
      async (t) => {
        for (const width of [1920, 360]) {
          await t.page.setViewportSize({ width, height: 900 })
          await t.open({ body: "band" })
          const a = await bandAt(t.page.locator("main"))
          const vw = await t.page.evaluate(
            () => document.documentElement.clientWidth
          )
          t.near(a.band.left, 0, 0.5, `${width} 밴드 왼쪽 = 화면 끝`)
          t.near(a.band.right, vw, 0.5, `${width} 밴드 오른쪽 = 화면 끝`)
          bandShape(t, a, `${width}`)
          t.eq(await t.overflow(), 0, `${width} 넘침`)
        }
      },
  },
}

export default [
  siteFrame,
  siteSlots,
  adminFrame,
  adminSlots,
  adminBand,
  plainFrame,
  listPage,
  detailPage,
  formPage,
  overviewPage,
  heroInFrame,
  bandInFrame,
  listDetailPage,
  documentPage,
  focusPage,
]
