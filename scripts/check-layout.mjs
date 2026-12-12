// 레이아웃 게이트 — "반응형 = 너비마다 레이아웃이 바뀐다"를 수치로 막는다. 대상은 이 레포의 데모 앱(scripts/lib/paths.mjs):
//   목차 첫 화면(/) · 샘플 화면 레지스트리(registry.ts)의 화면 · 템플릿 · 컴포넌트 목록의 컴포넌트 페이지(/parts/<slug>)
//   템플릿은 셋이다 — 웹 셸(data-demo="web": 80 StickyHeader + NavLinks · NavDrawer + 82) · 어드민 셸(data-demo="admin": 81 SideNav + 상단 바) ·
//   셸 밖(data-demo="bare": 로그인 · 안내 한 페이지). 컴포넌트 페이지는 셸이 없다(데모 영역만). 셸에 걸리는 항목은 그 셸이 있는 페이지에서만 검사한다
//   1. 모든 너비에서 가로 넘침이 없다 (WCAG 2.2 SC 1.4.10 Reflow — 최소 요건)
//   2. 1280px에서 본문이 넓게 쓰인다 — main이 960 이상이고, 샘플 화면 · 템플릿의 본문 Container(93)는 제 크기(data-size: page 1200 · wide 880 ·
//      text 688 · form 448 · full)만큼 실제로 넓다(데스크톱에서 모바일 1열 레이아웃이면 실패)
//   3. 이동이 너비에 맞게 바뀐다 — 셸 컨테이너 너비가 data-wide-from(768 · 1024) 이상이면 가로 메뉴(nav-links) · 사이드바(side-nav)가 보이고 메뉴 버튼이 없다.
//      아래면 거꾸로. 가로 메뉴 · 사이드바의 지금 있는 곳(aria-current="page")은 하나 이하
//   4. 좁은 너비의 드로어 메뉴(웹 NavDrawer · 어드민 SideNav.Trigger) — 링크마다: 누르면 드로어가 닫히고, 도착 화면에서 다시 열면 그 링크만 aria-current="page"
//      (가로 메뉴 · 사이드바도 그 링크만) — backlog 10 · B2 · 45
//   5. 불러올 때 브라우저 오류(pageerror)가 없다 — 화면이 죽으면 Next 오류 화면을 검사하고 다른 검사가 통과해 버린다
//   6. 응답이 200대다 — 경로가 없으면 404 화면을 검사하고 넘침 · 너비 검사가 통과해 버린다(레지스트리의 틀린 주소를 여기서 막는다)
//   7. 필터 드로어(36 FilterDrawer가 있는 화면 — 화면1) — 360은 버튼이 보이고 누르면 「필터」 다이얼로그가 하나 열린다, 1280은 버튼이 숨겨지고(왼쪽 패널 필터)
//      「필터」 다이얼로그가 열리지 않는다(너비마다 다른 드로어를 두고 숨긴 쪽까지 열던 결함 · backlog 49). 보일러플레이트의 ?state=filters 스위치는 이 레포에 없어 버튼으로 연다
//   8. 고정 헤더(웹 80 [data-slot=site-header] · 어드민 상단 바 [data-slot=top-bar] · backlog 36 · 납품 조건 4-7) —
//      ① 360 · 1280에서 스크롤 뒤 헤더가 화면 위(top 0)에 남는다(짧아 스크롤이 안 되는 화면은 건너뛰고, 너비마다 검사한 곳이 하나는 있어야).
//         웹 헤더는 높이가 줄고 양옆 — 360은 얇아진 헤더 안쪽 여백 8px, 1280은 내용이 옆으로 움직이지 않는다(05 60·70-10).
//         어드민 상단 바는 높이가 그대로다(05 60·70-4 — 헤더와 같은 식의 고정 높이)
//      ② Tab으로 앞으로 · Shift+Tab으로 뒤로 돌며 포커스 요소가 헤더 밑에 통째로 숨지 않는다(WCAG 2.2 SC 2.4.11)
//      ③ 200% 확대(640 × 450 CSS px)에서 내린 뒤 헤더가 화면 높이의 20% 이하 — 정한 값
//      ④ 동작 줄이기면 헤더 · 안쪽 컨테이너에 전환이 없다
//      ② · ③ · ④는 템플릿마다(웹 · 어드민) 레지스트리 앞의 두 화면에서
//   9. 맨 위로 떠 있는 버튼(10 BackToTop [data-slot=back-to-top] — 샘플 화면은 쓰지 않아 컴포넌트 페이지 /parts/back-to-top에서 검사한다 · backlog 37) —
//      ① 360 · 1280 맨 위에서는 없고, 한 화면 넘게 내리면 보인다 ② 24 × 24 이상(SC 2.5.8) · 접근 가능한 이름이 한국어 ③ 맨 아래에서 다른 누르는 요소를
//      가리지 않고, 중간에서 떠 있는 누르는 요소를 가리지 않는다 ④ Tab으로 닿고 Enter면 맨 위 + 포커스가 <main> ⑤ 토스트가 떠도 상자가
//      겹치지 않는다(페이지의 「알림」 버튼) ⑥ 드로어 · 확인 다이얼로그가 열리면 겹치지 않는다(같은 페이지에 메뉴 드로어 버튼이 있을 때 — 없으면 「대상 없음」을 찍는다)
//      ⑦ 하단 고정 액션 바([data-float-avoid])가 생겨도 겹치지 않는다(테스트가 바를 넣는다)
//  10. 하단 고정 바가 쓸 수 있는 화면 높이를 줄인다(결정 161 G14 · WCAG C43 · 2.4.11) — 하단 바 사례(주소에 bottom= — scripts/paths/frames.json:
//      FocusPage · 오류 페이지 · 목록 옆 상세 800+ 옆 StickyBar · 앱 바 + 저장 바) 360 · 1280에서
//      ① `--kui-screen-h`를 잠깐 늘려 상자 높이가 따라 변하는 요소(화면 높이에 묶인 최소 높이 · 높이)만 고르고, 그 아래 끝(문서 맨 위에서) +
//         하단 바 영역(화면 아래 고정 · 너비 절반 넘는 바 가운데 가장 높은 윗변까지)가 화면 높이를 넘으면 실패 — 짧은 페이지 헛 스크롤 · 칸 아래 끝 가림
//      ② 바끼리 겹치지 않는다(스택 — G14-2) ③ `--kui-bottom-h` = 바 영역(쉬는 높이 합 · 띄움 포함)
//      ④ 따라 변하는 요소 · 바가 하나는 있어야(주소마다 — 아니면 「잰 것 없음」 실패)
// 환경: LAYOUT_PATHS(쉼표 — 그것만 · 8-②③④는 그 가운데 템플릿이 있는 앞 둘) · SCREENS · PARTS(레지스트리를 좁힘 · back-to-top이 빠지면 9는 「대상 없음」) ·
//       LAYOUT_PART=k/n(경로를 n샤드로 나눈 k번째 — 모든 샤드가 0이어야 통과)
// 사용: pnpm build 뒤 `pnpm check:layout` (next start를 빈 포트에 스스로 띄우고 끈다 — scripts/lib/server.mjs)
import { chromium } from "playwright"

import {
  closeWithin,
  failLine,
  runUnit,
  unitLimit,
} from "./lib/line-timeout.mjs"
import { layoutPaths, screens, share } from "./lib/paths.mjs"
import { startServer } from "./lib/server.mjs"
import { WAIT_MS, openReady } from "../tests/lib.mjs"

const PATHS = share(layoutPaths(), "LAYOUT_PART")
const SCREEN_PATHS = new Set(
  process.env.LAYOUT_PATHS ? [] : screens().map((s) => s.path)
)
const WIDTHS = [360, 768, 1280]
const DESKTOP_MIN_MAIN = 960 // 1280px에서 main 최소 너비
const SIZE_MAX = { page: 1200, wide: 880, text: 688, form: 448, full: Infinity }
const HEADER = "[data-slot=site-header], [data-slot=top-bar]"
const NAV_WIDE = "[data-slot=nav-links], [data-slot=side-nav]"
const NAV_NARROW = "[data-slot=nav-drawer], [data-slot=side-nav-trigger]"
const ZOOM_MAX_RATIO = 0.2 // 200% 확대에서 내린 뒤 헤더 높이 / 화면 높이 상한(8-③)
// 시간 제한 단위 = 경로 × 너비 한 장(1-3 · 5 · 6 · 8-① · 9-①-③) 또는 검사 하나(4 드로어 메뉴 · 7 필터 드로어 너비 하나 · 8-② · 8-③④ · 9-④-⑦ 하나).
//   상한 = 120초 — 2026-12-01 측정한 가장 긴 단위 2.4초(/screens/products 드로어 메뉴 — 링크 4)의 50배. 어드민 사이드바처럼 링크가 많은 드로어(링크마다 클릭 · 옮김 10초 · 닫힘 3초까지)를 덮게 · LINE_TIMEOUT_MS로 오버라이드
const LIMIT = unitLimit(120_000)
/** 단위 하나(scripts/lib/line-timeout.mjs) — 멈추면 그 단위 이름으로 실패 한 줄 */
const unit = (name, fn) =>
  runUnit(name, LIMIT, fn).catch((e) => failures.push(failLine(name, e)))

const failures = []
const notes = []
const seenMenus = new Set() // 검사한 드로어 메뉴(링크 그룹)
const frameOf = new Map() // 경로 → web · admin · bare · parts
const server = await startServer("LAYOUT_PORT")
const BASE = server.base

/** 맥락 하나에 페이지 하나 — 맥락은 단위(own)에 맡겨 단위가 끝나든 넘든 닫힌다 */
async function newPage(own, browser, viewport, extra = {}) {
  const ctx = own(
    await browser.newContext({ viewport, locale: "ko-KR", ...extra })
  )
  const page = await ctx.newPage()
  const close = page.close.bind(page)
  page.close = async () => {
    await close()
    await ctx.close()
  }
  return page
}

/** 보이는 메뉴 버튼(웹 드로어 · 어드민 사이드바 드로어) */
const menuTrigger = (page) =>
  page
    .locator(
      "[data-slot=nav-drawer] button, [data-slot=side-nav-trigger] button, button[data-slot=side-nav-trigger]"
    )
    .filter({ visible: true })
    .first()

// 4. 드로어 메뉴 — 같은 메뉴(링크 그룹)는 한 번만 검사한다. 링크마다(바깥 주소 · #해시 링크는 건너뛴다) 지금 페이지가 아닌 첫 링크부터 한 바퀴 돌아
//    늘 다른 화면으로 옮겨 간다. 도착 화면에서는 드로어 메뉴와 가로 메뉴 · 사이드바(좁은 너비에서는 감춰졌지만 문서에 있다) 모두 그 링크만 aria-current
//    페이지를 새로 불러오면(없는 페이지 404 · Next 이동이 아닌 링크) 드로어가 저절로 사라져 닫힘을 검사할 수 없다 — 그것도 실패로 적는다
async function checkMenuDrawer(own, browser, path, seen) {
  const at = `${path} @ 360px 드로어 메뉴`
  const page = await newPage(own, browser, { width: 360, height: 900 })
  try {
    await openReady(page, BASE + path)
    const trigger = menuTrigger(page)
    if (!(await trigger.count())) return // 셸이 없거나 버튼이 없으면 3번 검사가 이미 적는다
    const menu = page.getByRole("dialog").first()
    // 접힌 그룹(사이드바의 하위 메뉴 — 81 Disclosure)을 모두 펼쳐 링크를 다 보이게 한다
    //   메뉴 버튼(aria-haspopup — 드로어 안 계정 메뉴 · 결정 161 G1)은 펼침 그룹이 아니다: 누르면 팝오버가 드로어를 덮어 링크를 누를 수 없다
    const expand = async () => {
      for (let i = 0; i < 10; i++) {
        const closed = menu
          .locator('[aria-expanded="false"]:not([aria-haspopup])')
          .filter({ visible: true })
        if (!(await closed.count())) return
        await closed.first().click()
        await page.waitForTimeout(150)
      }
    }
    const open = async () => {
      await menuTrigger(page).click()
      await menu.waitFor({ state: "visible", timeout: WAIT_MS })
      await page.waitForTimeout(300)
      await expand()
    }
    await open()
    const linksOf = () =>
      menu.locator("a[href]").evaluateAll((as) =>
        as
          .filter((a) => a.getClientRects().length)
          .map((a) => ({
            href: a.getAttribute("href"),
            same: a.origin === location.origin && !a.hash,
          }))
      )
    const links = await linksOf()
    if (!links.length) {
      failures.push(`${at}: 드로어 안 메뉴에 보이는 링크가 없다`)
      return
    }
    const key = links.map((l) => l.href).join(" ")
    if (seen.has(key)) return
    seen.add(key)
    const hrefs = [...new Set(links.filter((l) => l.same).map((l) => l.href))]
    if (!hrefs.length) {
      failures.push(`${at}: 드로어 안 메뉴에 이 사이트의 페이지 링크가 없다`)
      return
    }
    const here = (h) => {
      const t = new URL(h, BASE)
      const n = new URL(page.url())
      return t.pathname === n.pathname && t.search === n.search
    }
    const from = Math.max(
      0,
      hrefs.findIndex((h) => !here(h))
    )
    const order = [...hrefs.slice(from), ...hrefs.slice(0, from)]
    const currentOf = (sel) =>
      page
        .locator(
          sel
            .split(", ")
            .map((x) => `${x} a[aria-current="page"]`)
            .join(", ")
        )
        .evaluateAll((as) => [
          ...new Set(as.map((a) => a.getAttribute("href"))),
        ])
    for (const href of order) {
      if (here(href)) continue
      const target = new URL(href, BASE)
      const link = menu.locator(`a[href="${href}"]`).filter({ visible: true })
      if (!(await link.count())) {
        failures.push(`${at}: 링크(${href})가 다시 연 드로어에 보이지 않는다`)
        return
      }
      await page.evaluate(() => (window.__layoutGateMark = true))
      await link.first().click()
      await page.waitForURL(
        (u) => u.pathname === target.pathname && u.search === target.search,
        { timeout: WAIT_MS, waitUntil: "commit" }
      )
      await page.waitForLoadState("load")
      const sameDocument = await page
        .evaluate(() => window.__layoutGateMark === true)
        .catch(() => false)
      if (!sameDocument) {
        failures.push(
          `${at}: 링크(${href})가 페이지를 새로 불러왔다 — 없는 페이지(404)를 가리키거나 Next 이동이 아니다. 드로어가 닫히는지 잴 수 없다`
        )
        return
      }
      const closed = await page
        .getByRole("dialog")
        .first()
        .waitFor({ state: "hidden", timeout: WAIT_MS })
        .then(() => true)
        .catch(() => false)
      if (!closed) {
        failures.push(
          `${at}: 링크(${href})를 눌러 옮겼는데 드로어가 열린 채다 — 링크를 누르면 닫아야 한다`
        )
        return
      }
      await page.waitForTimeout(200)
      // 셸 밖 화면(로그인 · 안내 한 페이지)으로 옮겼으면 메뉴가 없다 — 처음 화면으로 돌아가 다음 링크를 검사한다
      if (!(await menuTrigger(page).count())) {
        await openReady(page, BASE + path)
        await open()
        continue
      }
      await open()
      for (const [name, sel] of [
        ["드로어 메뉴", "[role=dialog]"],
        ["가로 메뉴 · 사이드바", NAV_WIDE],
      ]) {
        const exists = await page.locator(sel).count()
        if (!exists) continue
        const current = await currentOf(sel)
        if (current.length !== 1 || current[0] !== href)
          failures.push(
            `${at}: 도착 화면(${href})의 ${name}에 aria-current="page" 링크가 ${current.length}개${current.length ? ` (${current.join(", ")})` : ""} — 그 링크 하나여야 한다`
          )
      }
    }
  } catch (error) {
    failures.push(`${at}: 실행 오류 ${error.message.split("\n")[0]}`)
  } finally {
    await page.close()
  }
}

// 8-① 고정 헤더 — 지금 페이지를 내려 헤더의 위치 · 높이를 측정한다. 짧은 화면(더 내릴 곳이 200px 미만)은 null(건너뜀). 내린 채로 둔다
async function measureStickyHeader(page) {
  return page.evaluate(async (sel) => {
    const header = document.querySelector(sel)
    if (!header) return { missing: true }
    const before = header.getBoundingClientRect().height
    // 양옆 — 웹 헤더의 안쪽 컨테이너(.kui-site-header-in)의 여백 · 첫 링크(로고)의 왼쪽 끝
    const frame = header.querySelector(":scope > .kui-site-header-in")
    const side = () =>
      frame && {
        padLeft: parseFloat(getComputedStyle(frame).paddingLeft),
        padRight: parseFloat(getComputedStyle(frame).paddingRight),
        logo: frame.querySelector("a")?.getBoundingClientRect().left ?? null,
      }
    const sideBefore = side()
    const room = document.documentElement.scrollHeight - window.innerHeight
    if (room < 200) return null
    window.scrollTo(0, Math.min(400, room))
    await new Promise((r) => setTimeout(r, 400)) // 얇아지는 전환(200ms)이 끝난 시점
    const box = header.getBoundingClientRect()
    return {
      shrinks: header.matches("[data-slot=site-header]"),
      before,
      after: box.height,
      top: box.top,
      sideBefore,
      sideAfter: side(),
    }
  }, HEADER)
}
const stickyMeasured = { 360: 0, 1280: 0 }

// 8-② 포커스가 헤더 밑에 숨지 않는다 — Tab STEPS번 · Shift+Tab STEPS번. 헤더 안 · 떠 있는(fixed) 요소 · 대화 상자 안은 검사하지 않는다
const FOCUS_STEPS = 40
let focusChecked = 0
async function checkFocusObscured(own, browser, path, width) {
  const at = `${path} @ ${width}px 포커스 · 헤더`
  const page = await newPage(own, browser, {
    width,
    height: width < 768 ? 800 : 900,
  })
  try {
    await openReady(page, BASE + path)
    await page.waitForTimeout(300)
    const hidden = []
    let seen = 0
    for (const key of [
      ...Array(FOCUS_STEPS).fill("Tab"),
      ...Array(FOCUS_STEPS).fill("Shift+Tab"),
    ]) {
      await page.keyboard.press(key)
      const r = await page.evaluate((sel) => {
        const el = document.activeElement
        const header = document.querySelector(sel)
        if (!el || el === document.body || !header || header.contains(el))
          return null
        for (let n = el; n && n !== document.body; n = n.parentElement)
          if (
            getComputedStyle(n).position === "fixed" ||
            n.matches("[role=dialog],[role=alertdialog]")
          )
            return null
        const h = header.getBoundingClientRect()
        const b = el.getBoundingClientRect()
        if (!b.width && !b.height) return null
        const top = Math.max(b.top, h.bottom)
        const bottom = Math.min(b.bottom, window.innerHeight)
        const name = (
          el.getAttribute("aria-label") ||
          el.textContent ||
          el.tagName
        )
          .trim()
          .slice(0, 24)
        return { hidden: bottom <= top && b.bottom > h.top - 1, name }
      }, HEADER)
      if (!r) continue
      seen++
      if (r.hidden) hidden.push(`${key} → 「${r.name}」`)
    }
    if (!seen) failures.push(`${at}: Tab으로 닿은 본문 요소가 없다`)
    if (hidden.length)
      failures.push(
        `${at}: 포커스 요소가 헤더 밑에 숨었다 ${hidden.length}번(SC 2.4.11) — ${hidden.slice(0, 3).join(" · ")}`
      )
    focusChecked++
  } catch (error) {
    failures.push(`${at}: 실행 오류 ${error.message.split("\n")[0]}`)
  } finally {
    await page.close()
  }
}

// 8-③ 200% 확대 — 640 × 450 CSS px. 내린 뒤 헤더가 위에 남고 화면 높이의 ZOOM_MAX_RATIO 이하
// 8-④ 동작 줄이기 — 헤더와 그 안쪽 컨테이너에 걸린 전환 시간이 0
let zoomChecked = 0
async function checkZoomAndMotion(own, browser, path) {
  const at = `${path} @ 200%(640 × 450)`
  const page = await newPage(
    own,
    browser,
    { width: 640, height: 450 },
    { reducedMotion: "reduce" }
  )
  try {
    await openReady(page, BASE + path)
    await page.waitForTimeout(300)
    const motion = await page.evaluate((sel) => {
      const header = document.querySelector(sel)
      if (!header) return null
      // transition-none은 속성만 none으로 둔다(시간은 남는다) — 속성이 none이 아니고 시간이 0보다 큰 것만 전환이다
      return [header, ...header.querySelectorAll(":scope > *")]
        .map((el) => getComputedStyle(el))
        .filter(
          (cs) =>
            cs.transitionProperty !== "none" &&
            // 동작 줄이기 공통 규칙(0.01ms 아래)은 전환 없음으로 본다
            cs.transitionDuration.split(",").some((v) => parseFloat(v) > 0.01)
        )
        .map((cs) => `${cs.transitionProperty} ${cs.transitionDuration}`)
    }, HEADER)
    if (motion === null) {
      failures.push(`${at}: 헤더(${HEADER})가 없다`)
      return
    }
    if (motion.length)
      failures.push(
        `${path}: 동작 줄이기인데 헤더에 전환이 남았다(${motion.join(" · ")})`
      )
    const m = await measureStickyHeader(page)
    if (!m || m.missing) return
    zoomChecked++
    if (Math.abs(m.top) > 1)
      failures.push(
        `${at}: 내린 뒤 헤더가 화면 위에 없다(top ${Math.round(m.top)}px)`
      )
    if (m.after > 450 * ZOOM_MAX_RATIO)
      failures.push(
        `${at}: 내린 뒤 헤더 ${Math.round(m.after)}px = 화면 높이의 ${Math.round((m.after / 450) * 100)}% > ${ZOOM_MAX_RATIO * 100}% — 본문을 너무 가린다`
      )
  } catch (error) {
    failures.push(`${at}: 실행 오류 ${error.message.split("\n")[0]}`)
  } finally {
    await page.close()
  }
}

// 9. 맨 위로 떠 있는 버튼 — 페이지 안 도우미(addScriptTag): 보이는가 · 버튼이 가리는 누르는 요소
const FAB = "[data-slot=back-to-top]"
const TOAST = "[data-slot=toast]"
const FAB_HELPER = `window.__fab = {
  el: () => document.querySelector(${JSON.stringify(FAB)}),
  visible(el = this.el()) {
    if (!el) return false
    const r = el.getBoundingClientRect()
    return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== "hidden" && el.checkVisibility()
  },
  box() { const r = this.el().getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height } },
  covered(scope) {
    const fab = this.el()
    const b = fab.getBoundingClientRect()
    const floating = (el) => {
      for (let n = el; n; n = n.parentElement) {
        const p = getComputedStyle(n).position
        if (p === "fixed" || p === "sticky") return true
      }
      return false
    }
    const out = []
    const sel = 'a[href],button,input,select,textarea,summary,[role=button],[role=link],[role=switch],[role=checkbox],[role=radio],[role=tab],[tabindex]:not([tabindex="-1"])'
    for (const el of document.querySelectorAll(sel)) {
      if (fab.contains(el)) continue
      const r = el.getBoundingClientRect()
      // 닫힌 <details> 안은 상자가 있어도 그려지지 않는다 — checkVisibility
      if (!r.width || !r.height || !el.checkVisibility()) continue
      const x1 = Math.max(b.left, r.left), x2 = Math.min(b.right, r.right)
      const y1 = Math.max(b.top, r.top), y2 = Math.min(b.bottom, r.bottom)
      if (x2 <= x1 || y2 <= y1) continue
      if (scope === "fixed" && !floating(el)) continue
      const top = document.elementFromPoint((x1 + x2) / 2, (y1 + y2) / 2)
      if (top && fab.contains(top))
        out.push((el.getAttribute("aria-label") || el.textContent || el.tagName).trim().slice(0, 24))
    }
    return out
  },
  overlaps(sel) {
    if (!this.visible()) return []
    const b = this.el().getBoundingClientRect()
    return [...document.querySelectorAll(sel)].filter((el) => {
      const r = el.getBoundingClientRect()
      return r.width && r.height && el.checkVisibility() && r.left < b.right && r.right > b.left && r.top < b.bottom && r.bottom > b.top
    }).map((el) => (el.getAttribute("aria-label") || el.textContent || el.tagName).trim().slice(0, 24))
  },
}`
const fabSeen = { 360: 0, 1280: 0 }
const fabPaths = new Set() // 맨 위로 버튼이 나온 경로
const fabRuns = { keys: 0, toast: 0, dialog: 0, bar: 0 }
const settle = (page, ms = 400) => page.waitForTimeout(ms)
const scrollTo = (page, where) =>
  page.evaluate((w) => {
    const room = document.documentElement.scrollHeight - window.innerHeight
    const y =
      w === "max"
        ? room
        : w === "mid"
          ? Math.round(window.innerHeight + (room - window.innerHeight) / 2)
          : 0
    window.scrollTo({ top: y, behavior: "instant" })
    return { room, inner: window.innerHeight }
  }, where)

// 9-① · ② · ③ — 지금 페이지(맨 위)에서. 버튼이 문서에 한 번도 나오지 않는 페이지(맨 위로 버튼을 두지 않은 페이지)은 null
async function checkBackToTop(page, at, width, path) {
  await page.addScriptTag({ content: FAB_HELPER })
  const atTop = await page.evaluate(() => window.__fab.visible())
  const { room, inner } = await scrollTo(page, "max")
  if (room < inner * 1.25) return
  await settle(page)
  const m = await page.evaluate(() => {
    const f = window.__fab
    if (!f.el()) return null
    if (!f.visible()) return { shown: false }
    const btn = f.el().querySelector("button") ?? f.el()
    return {
      shown: true,
      box: f.box(),
      name: btn.getAttribute("aria-label") || btn.textContent.trim(),
      covered: f.covered("all"),
    }
  })
  if (!m) {
    if (atTop)
      failures.push(`${at}: 맨 위에서 맨 위로 버튼이 보인다 — 내린 뒤에만`)
    return
  }
  fabPaths.add(path)
  if (atTop)
    failures.push(`${at}: 맨 위에서 맨 위로 버튼이 보인다 — 내린 뒤에만`)
  if (!m.shown) {
    failures.push(`${at}: 맨 아래까지 내렸는데 맨 위로 버튼이 보이지 않는다`)
    return
  }
  fabSeen[width]++
  if (m.box.w < 24 || m.box.h < 24)
    failures.push(
      `${at}: 맨 위로 버튼이 ${Math.round(m.box.w)} × ${Math.round(m.box.h)}px — 24 × 24 이상(SC 2.5.8)`
    )
  if (!/[가-힣]/.test(m.name))
    failures.push(
      `${at}: 맨 위로 버튼의 접근 가능한 이름이 한국어가 아니다(「${m.name}」)`
    )
  if (m.covered.length)
    failures.push(
      `${at}: 맨 아래에서 맨 위로 버튼이 누르는 요소를 가린다 — ${m.covered.join(" · ")}`
    )
  await scrollTo(page, "mid")
  await settle(page)
  const mid = await page.evaluate(() =>
    window.__fab.visible() ? window.__fab.covered("fixed") : []
  )
  if (mid.length)
    failures.push(
      `${at}: 중간에서 맨 위로 버튼이 떠 있는 누르는 요소를 가린다 — ${mid.join(" · ")}`
    )
}

// 9-④ 키보드 — 맨 아래에서 버튼 바로 앞 요소에 포커스 → Tab이면 버튼 → Enter면 맨 위 + 포커스가 <main>(또는 그 안)
async function checkBackToTopKeys(own, browser, path, width) {
  const at = `${path} @ ${width}px 맨 위로 키보드`
  const page = await newPage(own, browser, {
    width,
    height: width < 768 ? 800 : 900,
  })
  try {
    await openReady(page, BASE + path)
    await page.addScriptTag({ content: FAB_HELPER })
    const { room, inner } = await scrollTo(page, "max")
    if (room < inner * 1.25) return
    await settle(page)
    const ready = await page.evaluate(() => {
      const f = window.__fab
      if (!f.visible()) return "없음"
      const sel =
        'a[href],button:not([disabled]),input:not([disabled]),select,textarea,[tabindex]:not([tabindex="-1"])'
      const all = [...document.querySelectorAll(sel)].filter(
        (el) => el.getClientRects().length && el.tabIndex >= 0
      )
      const btn = f.el().querySelector("button")
      const i = all.indexOf(btn)
      if (i < 1) return "앞 요소 없음"
      all[i - 1].focus({ preventScroll: true })
      return "준비"
    })
    if (ready !== "준비") {
      failures.push(`${at}: 맨 아래에서 잴 수 없다(${ready})`)
      return
    }
    await page.keyboard.press("Tab")
    const reached = await page.evaluate(() =>
      window.__fab.el().contains(document.activeElement)
    )
    if (!reached) {
      failures.push(`${at}: 버튼 앞 요소 다음 Tab이 맨 위로 버튼에 닿지 않는다`)
      return
    }
    await page.keyboard.press("Enter")
    await page
      .waitForFunction(() => window.scrollY <= 1, null, { timeout: WAIT_MS })
      .catch(() => {})
    const after = await page.evaluate(() => {
      const main = document.querySelector("main")
      const a = document.activeElement
      return {
        y: Math.round(window.scrollY),
        focus: !!main && (a === main || main.contains(a)),
        active: a?.tagName ?? "없음",
      }
    })
    fabRuns.keys++
    if (after.y > 1)
      failures.push(
        `${at}: Enter를 눌렀는데 맨 위가 아니다(scrollY ${after.y})`
      )
    if (!after.focus)
      failures.push(
        `${at}: Enter 뒤 포커스가 본문 첫머리(<main>)가 아니다(${after.active})`
      )
  } catch (error) {
    failures.push(`${at}: 실행 오류 ${error.message.split("\n")[0]}`)
  } finally {
    await page.close()
  }
}

// 9-⑤ 토스트 — 맨 아래에서 알림 버튼(화면 밖이어도 클릭 — 스크롤하지 않게 element.click())를 누르고, 토스트와 버튼의 상자가 겹치지 않는다
async function checkBackToTopToast(own, browser, path, width) {
  const at = `${path} @ ${width}px 맨 위로 · 알림`
  const page = await newPage(own, browser, {
    width,
    height: width < 768 ? 800 : 900,
  })
  try {
    await openReady(page, BASE + path)
    await page.addScriptTag({ content: FAB_HELPER })
    const { room, inner } = await scrollTo(page, "max")
    if (room < inner * 1.25) {
      failures.push(
        `${at}: 화면이 짧아 맨 위로 버튼이 나오지 않는다 — 알림 겹침을 잴 수 없다`
      )
      return
    }
    await settle(page)
    const fired = await page.evaluate(() => {
      const b = [...document.querySelectorAll("button")].find(
        (x) => x.textContent.trim() === "알림"
      )
      b?.click()
      return !!b
    })
    if (!fired) {
      notes.push(`9-⑤ 알림 ${path}: 쪽에 「알림」 버튼이 없다 — 대상 없음`)
      return
    }
    await page.locator(TOAST).first().waitFor({ timeout: WAIT_MS })
    await settle(page, 900) // 토스트가 들어오는 모션 + 버튼이 비키는 재기(450ms)
    const r = await page.evaluate(
      (t) => ({
        shown: window.__fab.visible(),
        hits: window.__fab.overlaps(t),
      }),
      TOAST
    )
    fabRuns.toast++
    if (!r.shown) failures.push(`${at}: 알림이 뜨자 맨 위로 버튼이 사라졌다`)
    if (r.hits.length)
      failures.push(
        `${at}: 맨 위로 버튼이 알림과 겹친다 — ${r.hits.join(" · ")}`
      )
  } catch (error) {
    failures.push(`${at}: 실행 오류 ${error.message.split("\n")[0]}`)
  } finally {
    await page.close()
  }
}

// 9-⑦ 하단 고정 액션 바 — 맨 아래에서 너비 전체 · 높이 72px 바([data-float-avoid] · 오른쪽 끝에 버튼)를 문서에 넣고, 버튼이 그 위로 비켜 겹치지 않는지
async function checkBackToTopBar(own, browser, path, width) {
  const at = `${path} @ ${width}px 맨 위로 · 아래 고정 막대`
  const page = await newPage(own, browser, {
    width,
    height: width < 768 ? 800 : 900,
  })
  try {
    await openReady(page, BASE + path)
    await page.addScriptTag({ content: FAB_HELPER })
    const { room, inner } = await scrollTo(page, "max")
    if (room < inner * 1.25) {
      failures.push(
        `${at}: 화면이 짧아 맨 위로 버튼이 나오지 않는다 — 막대 겹침을 잴 수 없다`
      )
      return
    }
    await settle(page)
    await page.evaluate(() => {
      const bar = document.createElement("div")
      bar.setAttribute("data-float-avoid", "")
      bar.setAttribute("data-gate-bar", "")
      bar.style.cssText =
        "position:fixed;left:0;right:0;bottom:0;height:72px;z-index:20;display:flex;justify-content:flex-end;align-items:center;padding:0 16px;background:#eee"
      const b = document.createElement("button")
      b.textContent = "액션"
      b.style.cssText = "width:120px;height:44px"
      bar.append(b)
      document.body.append(bar)
    })
    await settle(page, 900)
    const r = await page.evaluate(() => ({
      shown: window.__fab.visible(),
      hits: window.__fab.overlaps("[data-gate-bar]"),
    }))
    fabRuns.bar++
    if (!r.shown) failures.push(`${at}: 막대가 생기자 맨 위로 버튼이 사라졌다`)
    if (r.hits.length)
      failures.push(
        `${at}: 맨 위로 버튼이 아래 고정 막대([data-float-avoid])와 겹친다 — 막대 위로 비켜야`
      )
  } catch (error) {
    failures.push(`${at}: 실행 오류 ${error.message.split("\n")[0]}`)
  } finally {
    await page.close()
  }
}

// 9-⑥ 드로어 · 확인 다이얼로그 — 맨 아래에서 360 메뉴 드로어를 열면 버튼 상자가 열린 다이얼로그와 겹치지 않는다(덮개 아래 · 또는 숨김)
async function checkBackToTopDialog(own, browser, path) {
  const at = `${path} @ 360px 맨 위로 · 드로어`
  const page = await newPage(own, browser, { width: 360, height: 800 })
  try {
    await openReady(page, BASE + path)
    await page.addScriptTag({ content: FAB_HELPER })
    const { room, inner } = await scrollTo(page, "max")
    if (room < inner * 1.25) return
    await settle(page)
    if (!(await page.evaluate(() => window.__fab.visible()))) return
    const trigger = menuTrigger(page)
    if (!(await trigger.count())) {
      notes.push(
        `9-⑥ 드로어 ${path}: 맨 위로 버튼이 있는 쪽에 메뉴 드로어 버튼이 없다 — 대상 없음(샘플 화면은 맨 위로 버튼을 쓰지 않는다)`
      )
      return
    }
    await trigger.click()
    await page
      .getByRole("dialog")
      .first()
      .waitFor({ state: "visible", timeout: WAIT_MS })
    await settle(page, 500)
    const hits = await page.evaluate(() =>
      window.__fab.overlaps("[role=dialog],[role=alertdialog]")
    )
    fabRuns.dialog++
    if (hits.length)
      failures.push(
        `${at}: 열린 창과 맨 위로 버튼의 상자가 겹친다 — 창이 열리면 버튼을 감춘다`
      )
  } catch (error) {
    failures.push(`${at}: 실행 오류 ${error.message.split("\n")[0]}`)
  } finally {
    await page.close()
  }
}

// 7. 필터 드로어 — 360은 버튼이 보이고 누르면 「필터」 다이얼로그가 하나 열린다 · 1280은 버튼이 숨겨지고 열린 「필터」 다이얼로그가 없다
let filterChecks = 0
async function checkFilterDrawer(own, browser, path, width, height) {
  {
    const at = `${path} @ ${width}px 필터 드로어`
    const page = await newPage(own, browser, { width, height })
    try {
      await openReady(page, BASE + path)
      await page.waitForTimeout(400)
      const trigger = page
        .locator(
          "[data-slot=filter-drawer] button, button[data-slot=filter-drawer]"
        )
        .filter({ visible: true })
      const visible = await trigger.count()
      filterChecks++
      if (width < 768) {
        if (!visible) {
          failures.push(`${at}: 필터 버튼이 보이지 않는다`)
          return
        }
        await trigger.first().click()
        const dialog = page.getByRole("dialog", { name: /필터/ })
        await dialog
          .first()
          .waitFor({ state: "visible", timeout: WAIT_MS })
          .catch(() => {})
        await page.waitForTimeout(400)
        const n = await dialog.filter({ visible: true }).count()
        if (n !== 1)
          failures.push(
            `${at}: 버튼을 눌렀는데 열린 「필터」 창이 ${n}개 — 하나여야`
          )
      } else {
        if (visible)
          failures.push(
            `${at}: 넓은 너비에 필터 드로어 버튼이 보인다(왼쪽 패널 필터와 두 벌)`
          )
        const n = await page
          .getByRole("dialog", { name: /필터/ })
          .filter({ visible: true })
          .count()
        if (n)
          failures.push(
            `${at}: 넓은 너비에 「필터」 창이 열려 있다(${n}) — 감춘 드로어를 열었다`
          )
      }
    } catch (error) {
      failures.push(`${at}: 실행 오류 ${error.message.split("\n")[0]}`)
    } finally {
      await page.close()
    }
  }
}

// 10. 하단 고정 바 — 화면 높이에 묶인 요소 + 바 영역 ≤ 화면(결정 161 G14). 위반 주입: tokens 식에서 `- var(--kui-bottom-h)`를 뺌
const BOTTOM_PATHS = PATHS.filter((p) => /[?&]bottom=/.test(p))
const bottomSeen = new Map() // 경로 → 따라 변하는 요소를 검사한 너비 수
async function checkBottomBars(own, browser, path, width) {
  const at = `${path} @ ${width}px 아래 막대 · 화면 높이`
  const page = await newPage(own, browser, { width, height: 800 })
  try {
    await openReady(page, BASE + path)
    await settle(page)
    const m = await page.evaluate((BUMP) => {
      window.scrollTo(0, 0)
      const html = document.documentElement
      const els = [...document.body.querySelectorAll("*")].filter(
        (e) => e.getClientRects().length
      )
      const before = els.map((e) => e.getBoundingClientRect())
      // 화면 높이를 잠깐 늘려 따라 변하는 요소만 고른다(내용이 정한 높이는 그대로)
      const had = html.style.getPropertyValue("--kui-screen-h")
      html.style.setProperty("--kui-screen-h", `calc(100dvh + ${BUMP}px)`)
      const after = els.map((e) => e.getBoundingClientRect().height)
      if (had) html.style.setProperty("--kui-screen-h", had)
      else html.style.removeProperty("--kui-screen-h")
      const name = (e) =>
        e.getAttribute("data-slot") ||
        (typeof e.className === "string" && e.className.split(" ")[0]) ||
        e.tagName.toLowerCase()
      const followers = els
        .map((e, i) => ({ e, r: before[i], grew: after[i] - before[i].height }))
        .filter((x) => x.grew > BUMP / 2)
        .map((x) => ({ name: name(x.e), bottom: x.r.bottom + window.scrollY }))
      // 하단 바 — 화면 아래에 고정 · 너비 절반 넘음 · 화면 아래 절반
      const H = window.innerHeight
      const bars = [...document.body.querySelectorAll("*")]
        .filter((e) => getComputedStyle(e).position === "fixed")
        .map((e) => ({ name: name(e), r: e.getBoundingClientRect() }))
        .filter(
          ({ r }) =>
            r.height > 0 && r.width > window.innerWidth / 2 && r.top > H / 2
        )
        .map(({ name, r }) => ({ name, top: r.top, bottom: r.bottom }))
      const overlaps = []
      for (let i = 0; i < bars.length; i++)
        for (let j = i + 1; j < bars.length; j++) {
          const o =
            Math.min(bars[i].bottom, bars[j].bottom) -
            Math.max(bars[i].top, bars[j].top)
          if (o > 0.5)
            overlaps.push(
              `${bars[i].name} · ${bars[j].name} ${Math.round(o)}px`
            )
        }
      const top = Math.min(H, ...bars.map((b) => b.top))
      return {
        H,
        reserve: H - top,
        bars: bars.length,
        overlaps,
        followers,
        bottomH:
          parseFloat(
            getComputedStyle(html).getPropertyValue("--kui-bottom-h")
          ) || 0,
      }
    }, 100)
    if (!m.bars) {
      failures.push(
        `${at}: 아래 고정 막대가 없다 — 사례가 막대를 그리지 않는다`
      )
      return
    }
    if (m.followers.length)
      bottomSeen.set(path, (bottomSeen.get(path) ?? 0) + 1)
    for (const f of m.followers)
      if (f.bottom + m.reserve > m.H + 0.5)
        failures.push(
          `${at}: 화면 높이에 묶인 ${f.name}의 아래 끝 ${Math.round(f.bottom)} + 막대 자리 ${Math.round(m.reserve)} > 화면 ${m.H} — 짧은 쪽이 ${Math.round(f.bottom + m.reserve - m.H)}px 헛 스크롤되거나 칸 아래가 막대에 가린다(--kui-screen-h가 --kui-bottom-h를 빼야)`
        )
    for (const o of m.overlaps)
      failures.push(`${at}: 아래 막대끼리 겹친다(${o}) — 쌓아 올려야(G14-2)`)
    if (Math.abs(m.bottomH - m.reserve) > 1)
      failures.push(
        `${at}: --kui-bottom-h ${m.bottomH}px ≠ 막대 자리 ${Math.round(m.reserve)}px — 막대의 쉬는 높이(띄움 포함) 합이어야`
      )
  } catch (error) {
    failures.push(`${at}: 실행 오류 ${error.message.split("\n")[0]}`)
  } finally {
    await page.close()
  }
}

try {
  const browser = await chromium.launch()
  const filterPaths = []
  for (const path of PATHS) {
    for (const width of WIDTHS)
      await unit(`${path} @ ${width}px`, async (own) => {
        const page = await newPage(own, browser, { width, height: 900 })
        const errors = []
        page.on("pageerror", (e) => errors.push(e.message.split("\n")[0]))
        const res = await openReady(page, BASE + path)
        // 6. 응답 — 너비마다 같으니 첫 너비에서만 적는다
        if (width === WIDTHS[0] && (!res || res.status() >= 400))
          failures.push(
            `${path}: 응답 ${res?.status() ?? "없음"} — ${(res?.status() ?? 0) >= 500 ? "화면이 죽었다(서버 오류)" : "없는 경로다(샘플 화면 레지스트리 · 컴포넌트 목록의 주소를 확인한다)"}`
          )
        await page.waitForTimeout(150) // 그린 뒤 첫 측정(ResizeObserver 등)에서 나는 오류까지
        const m = await page.evaluate(
          ({ wideSel, narrowSel }) => {
            const shown = (el) => {
              if (!el) return null
              const s = getComputedStyle(el)
              return (
                s.display !== "none" &&
                s.visibility !== "hidden" &&
                el.getBoundingClientRect().width > 0
              )
            }
            const shell = document.querySelector("[data-slot=shell]")
            const main = document.querySelector("main")
            const container = main?.querySelector("[data-slot=container]")
            const navs = (sel) =>
              [...document.querySelectorAll(sel)].map((el) => ({
                slot: el.getAttribute("data-slot"),
                from: Number(el.getAttribute("data-wide-from")),
                shown: shown(el),
              }))
            return {
              frame:
                document
                  .querySelector(
                    "[data-slot=shell][data-demo], main[data-demo]"
                  )
                  ?.getAttribute("data-demo") ?? "parts",
              shellWidth: shell ? shell.getBoundingClientRect().width : null,
              overflow:
                document.documentElement.scrollWidth - window.innerWidth,
              mainWidth: main
                ? Math.round(main.getBoundingClientRect().width)
                : null,
              container: container && {
                width: container.getBoundingClientRect().width,
                size: container.getAttribute("data-size"),
                room: container.parentElement.getBoundingClientRect().width,
              },
              wide: navs(wideSel),
              narrow: navs(narrowSel),
              currentPerNav: [...document.querySelectorAll(wideSel)].map(
                (nav) =>
                  new Set(
                    [...nav.querySelectorAll('[aria-current="page"]')].map(
                      (a) => a.getAttribute("href") ?? a.textContent
                    )
                  ).size
              ),
              filter: !!document.querySelector("[data-slot=filter-drawer]"),
            }
          },
          { wideSel: NAV_WIDE, narrowSel: NAV_NARROW }
        )
        const at = `${path} @ ${width}px`
        if (width === WIDTHS[0]) frameOf.set(path, m.frame)
        if (width === WIDTHS[0] && m.filter && SCREEN_PATHS.has(path))
          filterPaths.push(path) // 샘플 화면만 — 컴포넌트 페이지(36 데모)은 드로어를 너비마다 늘어놓는다
        // 5. 브라우저 오류
        if (errors.length)
          failures.push(
            `${at}: 브라우저 오류 ${errors.length}건 — ${errors[0]}`
          )
        // 1. 가로 넘침
        if (m.overflow > 0) failures.push(`${at}: 가로 넘침 ${m.overflow}px`)
        // 3. 이동 — 셸 컨테이너 너비와 data-wide-from으로 보일 쪽을 정한다
        // 셸(웹 · 어드민)에 걸리는 항목 — 컴포넌트 페이지(셸 없음)의 데모 바(80 · 81 데모는 지금 위치를 일부러 고정해 늘어놓는다)는 컴포넌트 테스트가 검사한다
        const shellFrame = m.frame === "web" || m.frame === "admin"
        if (shellFrame && m.currentPerNav.some((n) => n > 1))
          failures.push(
            `${at}: 가로 메뉴 · 사이드바에 지금 있는 곳(aria-current="page")이 둘 이상`
          )
        if (shellFrame) {
          if (!m.wide.length || !m.narrow.length)
            failures.push(
              `${at}: ${m.frame} 셸에 가로 메뉴 · 사이드바(${NAV_WIDE}) 또는 메뉴 버튼(${NAV_NARROW})이 없다`
            )
          // 어느 너비에서든 이동할 길은 꼭 하나 — 가로 메뉴 · 사이드바와 메뉴 버튼이 둘 다 숨거나 둘 다 보이면 실패(두 컴포넌트의 wide-from이 어긋남)
          const wideShown = m.wide.some((n) => n.shown)
          const narrowShown = m.narrow.some((n) => n.shown)
          if (wideShown === narrowShown)
            failures.push(
              `${at}: 가로 메뉴 · 사이드바와 메뉴 버튼이 ${wideShown ? "둘 다 보인다" : "둘 다 없다 — 이동할 길이 없다"}(wide-from ${[...m.wide, ...m.narrow].map((n) => `${n.slot} ${n.from}`).join(" · ")})`
            )
          for (const n of m.wide) {
            const wide = m.shellWidth >= n.from
            if (n.shown !== wide)
              failures.push(
                `${at}: ${n.slot}(wide-from ${n.from})가 셸 너비 ${Math.round(m.shellWidth)}에서 ${n.shown ? "보인다" : "보이지 않는다"} — ${wide ? "넓은 너비는 보여야" : "좁은 너비는 감춰야"}`
              )
          }
          for (const n of m.narrow) {
            const wide = m.shellWidth >= n.from
            if (n.shown === wide)
              failures.push(
                `${at}: 메뉴 버튼 ${n.slot}(wide-from ${n.from})가 셸 너비 ${Math.round(m.shellWidth)}에서 ${n.shown ? "보인다" : "보이지 않는다"} — ${wide ? "넓은 너비는 감춰야" : "좁은 너비는 보여야"}`
              )
          }
        }
        // 2. 넓은 너비의 본문
        if (width >= 1280) {
          if (m.mainWidth === null) failures.push(`${at}: <main>이 없다`)
          else if (m.mainWidth < DESKTOP_MIN_MAIN)
            failures.push(
              `${at}: 본문(main) 너비 ${m.mainWidth}px < ${DESKTOP_MIN_MAIN}px — 데스크톱에서 좁은 한 줄 레이아웃`
            )
          if (SCREEN_PATHS.has(path) && m.container) {
            const max = SIZE_MAX[m.container.size] ?? Infinity
            const want = Math.min(max, m.container.room)
            if (m.container.width < want - 1)
              failures.push(
                `${at}: 본문 Container(${m.container.size})가 ${Math.round(m.container.width)}px — 제 크기 ${Math.round(want)}px만큼 넓어야`
              )
          }
        }
        // 9-① · ② · ③ 맨 위로 버튼 · 8-① 고정 헤더 — 360 · 1280
        if (width in fabSeen) await checkBackToTop(page, at, width, path)
        if (shellFrame && width in stickyMeasured) {
          await scrollTo(page, "top")
          await settle(page, 350)
          const h = await measureStickyHeader(page)
          const needsHeader = m.frame === "web" || m.frame === "admin"
          if (h?.missing) {
            if (needsHeader) failures.push(`${at}: 헤더(${HEADER})가 없다`)
          } else if (h) {
            stickyMeasured[width]++
            if (Math.abs(h.top) > 1)
              failures.push(
                `${at}: 내린 뒤 헤더가 화면 위에 남지 않았다(top ${Math.round(h.top)}px) — sticky top-0`
              )
            if (h.shrinks) {
              if (h.after >= h.before - 1)
                failures.push(
                  `${at}: 내린 뒤 헤더가 얇아지지 않았다(${Math.round(h.before)} → ${Math.round(h.after)}px)`
                )
              const [sb, sa] = [h.sideBefore, h.sideAfter]
              if (!sb || !sa)
                failures.push(
                  `${at}: 헤더 안쪽 칸(.kui-site-header-in)이 없다 — 양옆을 잴 수 없다`
                )
              else if (width < 768) {
                if (
                  Math.abs(sa.padLeft - 8) > 0.5 ||
                  Math.abs(sa.padRight - 8) > 0.5
                )
                  failures.push(
                    `${at}: 얇아진 헤더의 양옆 여백이 8px이 아니다(${sa.padLeft} · ${sa.padRight}px — 맨 위 ${sb.padLeft}px)`
                  )
              } else if (
                sb.logo !== null &&
                sa.logo !== null &&
                Math.abs(sa.logo - sb.logo) > 1
              )
                failures.push(
                  `${at}: 넓은 화면에서 내린 뒤 헤더 내용이 옆으로 움직였다(로고 왼쪽 ${Math.round(sb.logo)} → ${Math.round(sa.logo)}px)`
                )
            } else if (Math.abs(h.after - h.before) > 1)
              failures.push(
                `${at}: 어드민 상단 바 높이가 내린 뒤 바뀌었다(${Math.round(h.before)} → ${Math.round(h.after)}px) — 고정 높이`
              )
          }
        }
        await page.close()
      })
    if (["web", "admin"].includes(frameOf.get(path)))
      await unit(`${path} @ 360px 드로어 메뉴`, (own) =>
        checkMenuDrawer(own, browser, path, seenMenus)
      )
  }
  // 7. 필터 드로어
  for (const p of filterPaths)
    for (const [width, height] of [
      [360, 800],
      [1280, 900],
    ])
      await unit(`${p} @ ${width}px 필터 드로어`, (own) =>
        checkFilterDrawer(own, browser, p, width, height)
      )
  // 8-② · ③ · ④ — 템플릿마다(웹 · 어드민) 레지스트리 앞의 두 화면. LAYOUT_PATHS면 그 가운데 템플릿(헤더)이 있는 앞 둘 —
  //   컴포넌트 페이지(/parts/<slug>)는 셸이 없어 헤더 · 본문 포커스를 검사할 것이 없다(D5 권고 10 — 컴포넌트 하나만 좁히면 건너뜀)
  const focusPaths = process.env.LAYOUT_PATHS
    ? PATHS.filter((p) => ["web", "admin"].includes(frameOf.get(p))).slice(0, 2)
    : ["web", "admin"].flatMap((f) =>
        PATHS.filter((p) => SCREEN_PATHS.has(p) && frameOf.get(p) === f).slice(
          0,
          2
        )
      )
  for (const path of focusPaths) {
    for (const width of [360, 1280])
      await unit(`${path} @ ${width}px 포커스 · 헤더`, (own) =>
        checkFocusObscured(own, browser, path, width)
      )
    await unit(`${path} @ 200%(640 × 450)`, (own) =>
      checkZoomAndMotion(own, browser, path)
    )
  }
  // 9-④ · ⑤ · ⑥ · ⑦ — 맨 위로 버튼이 나온 경로마다
  for (const path of fabPaths) {
    for (const width of [360, 1280]) {
      await unit(`${path} @ ${width}px 맨 위로 키보드`, (own) =>
        checkBackToTopKeys(own, browser, path, width)
      )
      await unit(`${path} @ ${width}px 맨 위로 · 알림`, (own) =>
        checkBackToTopToast(own, browser, path, width)
      )
      await unit(`${path} @ ${width}px 맨 위로 · 아래 고정 막대`, (own) =>
        checkBackToTopBar(own, browser, path, width)
      )
    }
    await unit(`${path} @ 360px 맨 위로 · 드로어`, (own) =>
      checkBackToTopDialog(own, browser, path)
    )
  }
  // 10. 하단 고정 바 — 사례마다 360 · 1280
  for (const path of BOTTOM_PATHS)
    for (const width of [360, 1280])
      await unit(`${path} @ ${width}px 아래 막대 · 화면 높이`, (own) =>
        checkBottomBars(own, browser, path, width)
      )
  for (const path of BOTTOM_PATHS)
    if (!bottomSeen.get(path))
      failures.push(
        `${path}: 화면 높이에 묶인 요소를 한 너비에서도 찾지 못했다 — 아래 막대 사례가 재는 것이 없다`
      )
  // 샤드로 나눠 돌면 그 샤드에 그 대상이 없을 수 있다 — 샤드가 없을 때만 「하나는 재야」를 본다
  if (!process.env.LAYOUT_PART && !process.env.LAYOUT_PATHS) {
    // PARTS로 좁혀 맨 위로 버튼 페이지가 빠졌으면 검사할 대상이 없다 — 「대상 없음」을 찍고 넘긴다(D5 권고 10)
    if (
      process.env.PARTS &&
      !PATHS.some((p) => p.startsWith("/parts/back-to-top"))
    )
      console.log("맨 위로 버튼(9): 대상 없음 — PARTS에 back-to-top이 없다")
    else {
      for (const [width, n] of Object.entries(fabSeen))
        if (!n)
          failures.push(
            `${width}px: 맨 위로 버튼을 하나도 재지 못했다(컴포넌트 쪽 /parts/back-to-top이 있는가)`
          )
      if (!fabRuns.keys) failures.push(`맨 위로 키보드: 잰 화면이 없다`)
    }
    for (const [width, n] of Object.entries(stickyMeasured))
      if (!n)
        failures.push(
          `${width}px: 스크롤할 만큼 긴 경로가 없어 고정 헤더를 하나도 재지 못했다`
        )
    if (!zoomChecked)
      failures.push(`200% 확대: 스크롤할 만큼 긴 경로가 없어 재지 못했다`)
    if (!filterChecks)
      failures.push(`필터 드로어: 필터 드로어가 있는 화면이 없다(화면1)`)
    if (!seenMenus.size) failures.push(`드로어 메뉴: 잰 메뉴가 없다`)
    if (!BOTTOM_PATHS.length)
      failures.push(
        `아래 막대(10): 사례가 없다(scripts/paths/frames.json의 bottom= 주소)`
      )
  }
  await closeWithin(browser)
} catch (error) {
  failures.push(`실행 오류: ${error.message.split("\n")[0]}`)
} finally {
  server.stop()
}

for (const n of notes) console.log(`대상 없음 — ${n}`)
if (failures.length) {
  console.error(
    `레이아웃 게이트 실패 ${failures.length}건\n- ${failures.join("\n- ")}`
  )
  process.exit(1)
}
console.log(
  `레이아웃 게이트 통과${process.env.LAYOUT_PART ? `(몫 ${process.env.LAYOUT_PART})` : ""} — ${PATHS.length}개 경로 × ${WIDTHS.join("/")}px · 드로어 메뉴 ${seenMenus.size}벌(링크마다 닫힘 · 그 링크만 aria-current) · 필터 드로어 ${filterChecks}(360 하나 열림 · 1280 버튼 없음) · 고정 헤더 360 ${stickyMeasured[360]} · 1280 ${stickyMeasured[1280]}곳 · 포커스 ${focusChecked}화면(Tab · Shift+Tab ${FOCUS_STEPS}번씩) · 200% 확대 ${zoomChecked}곳 · 맨 위로 버튼 360 ${fabSeen[360]} · 1280 ${fabSeen[1280]}곳 · 키보드 ${fabRuns.keys} · 알림 ${fabRuns.toast} · 드로어 ${fabRuns.dialog} · 아래 고정 막대 ${fabRuns.bar} · 아래 막대 화면 높이 ${BOTTOM_PATHS.length}사례 × 360/1280`
)
