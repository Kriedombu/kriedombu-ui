// 컴포넌트 테스트의 도구 — 테스트 파일(tests/parts/*.mjs)은 { slug, tests: { 이름: async (t) => {} } }를 기본으로 내보낸다
// t = { page, engine, base, open(질의), $, rect, css, eq, ok, near, … } · 기다림은 조건으로: box · still · frames · settledScroll · scrolledTo(시각을 세지 않는다 — scripts/check-test-waits.mjs가 패턴 넷을 막는다)
import { isDeepStrictEqual } from "node:util"

import { DENSITIES, EASE, MOTION, SIZE } from "../components/tokens/source.mjs"

export class Fail extends Error {}

/**
 * 밀도마다 --kui-k(px) — 토큰 원본(components/tokens/source.mjs)에서 읽는다. 테스트에 수를 따로 적지 않는다
 * (W2 판정 9로 촘촘이 8 → 12가 되며 수를 적은 테스트가 한꺼번에 어긋났다 — 막는 검사는 scripts/check-test-waits.mjs 「토큰 수」)
 */
export const K = Object.fromEntries(DENSITIES.map((d, i) => [d, SIZE.k[i]]))
/** 밀도마다 크기 토큰 전부(px) — 토큰에서 계산하는 값(헤더 높이 = c-h + gut + k 등)도 수로 적지 않는다 */
export const SZ = Object.fromEntries(
  DENSITIES.map((d, i) => [
    d,
    Object.fromEntries(Object.entries(SIZE).map(([n, v]) => [n, v[i]])),
  ])
)
/** 모션 토큰(W2 D2 51) — 시간은 계산된 값의 형식(「0.15s」), 곡선은 「cubic-bezier(0, 0, 0.2, 1)」. 테스트에 수를 따로 적지 않는다 */
export const motionS = (k) => `${MOTION[k] / 1000}s`
export const motionMs = (k) => MOTION[k]
export const ease = (k) => `cubic-bezier(${EASE[k].join(", ")})`
/** 곡선 글 → 네 수(빌드의 CSS 줄임이 「0.2」를 「.2」로 쓰고 엔진마다 띄어 씀이 달라 글로 견주지 않는다) — easeOf(글)과 EASE 원본을 견준다 */
export const easeOf = (s) =>
  String(s)
    .match(/-?(?:\d+\.?\d*|\.\d+)/g)
    ?.map(Number) ?? []
export const easeNums = (k) => EASE[k]
/** 헤더(80) · 상단 바 안쪽 높이 — 60:160 「--c-h + --gut + --k」 · 내리면 「--c-h + --k」 */
export const headerH = (d = "compact") => SZ[d]["c-h"] + SZ[d].gut + K[d]
export const headerThinH = (d = "compact") => SZ[d]["c-h"] + K[d]

/**
 * 새 탭(보조 키 · 가운데 클릭 · target=_blank)을 기다리는 한도 — 기다리는 것은 탭이 생기고 그 주소로 가기 시작하는 조건이고 이 수는 끊는 자리일 뿐이다.
 * 부하(파이어폭스 여섯 벌 × 일꾼 셋)에서 탭이 생기는 데 0.7-28초가 걸렸다(잼 — 36 UC-36-06 · 38 UC-38-05 · 100 UC-100-06 · 61 UC-61-07)
 */
export const NEW_TAB_TIMEOUT = 60000
/**
 * 조건 기다림의 상한(ms) — 조건이 될 때까지 기다리는 도구(waitFor · waitForFunction · t.box · settle …)가 끊는 자리. 수는 끊는 자리일 뿐 측정하는 값이 아니다.
 * 예전에는 도구마다 3-5초였다 — 부하(load 27 · CPU 8)에서 보통 0.15초인 기다림이 5초를 넘겨 맞는 테스트가 실패가 됐다(date-field 「열린 달력 — axe 0」 settle 2026-12-01).
 * Playwright Test의 생각을 따른다 — 동작에는 따로 상한을 두지 않고(actionTimeout 0) 테스트 하나의 시간 제한이 묶는다(https://playwright.dev/docs/test-timeouts).
 * 여기서는 테스트 하나의 제한(scripts/lib/line-timeout.mjs runUnit — 컴포넌트 120초 · 판정 60초)이 묶고, 안쪽 기다림은 이 수 하나를 쓴다.
 * 이보다 작은 수를 timeout에 적으면 scripts/check-test-waits.mjs ⑧이 막는다. 「없음」을 보는 기다림(끝까지 기다리는 것이 맞는 것)은 ABSENT_MS
 */
export const WAIT_MS = Number(process.env.WAIT_TIMEOUT_MS ?? 30_000)
/**
 * 지연 주입(불안정한 테스트 확인 ① — 고친 테스트가 부하에서도 맞는지 옛 패턴 실패 · 새 패턴 통과로 본다). 테스트 도구가 브라우저 · 페이지를 만들 때 호출한다
 * - SLOWMO=ms: Playwright 동작마다 ms를 끼운다(launch slowMo) — 테스트 쪽 시간이 늘어남(부하에서 클릭 · 읽기 사이가 벌어짐)
 * - LATE_TIMERS=ms: 앱의 setTimeout을 ms 늦게 돌린다 — 앱 쪽 타이머가 늦게 돎(부하에서 주 스레드가 밀림). 쥔 시계(t.openHeld)는 이 둘에 흔들리지 않아야 한다
 * - LATE_JS=ms: 앱 스크립트 응답을 ms 늦게 — 하이드레이션이 늦음(injectLate). 페이지를 연 뒤 하이드레이션을 기다리지 않은 테스트가 실패
 * - LATE_REVEAL=ms: 스트리밍 Suspense 경계의 드러냄을 ms 늦게(injectLate). 하이드레이션 표시만 보고 드러냄을 기다리지 않은 배치 단언이 실패
 * - RO_SYNC=1: ResizeObserver 콜백이 관찰 중인 크기를 그 자리에서 바꾸면 console.error(injectLate). 콜백 안에서 배치를 바꾸는 컴포넌트가 실패
 * - LATE_RENDER=ms: MessageChannel 일감(React의 다시 그림)을 ms 늦게(injectLate). 너비를 바꾸고 몇 ms 뒤 읽는 패턴이 실패
 * - LATE_ANIM=ms: 오버레이 · 툴팁 · 다이얼로그의 들어오고 나가는 모션을 ms로 늘림(injectLate). 보임만 기다리고 axe로 대비를 검사한 패턴이 실패(check:test-waits ㉖)
 * - LATE_SCROLL=1: 문서 스크롤을 부드럽게(injectLate). 포커스 · 클릭 바로 뒤 scrollY를 한 번 읽는 패턴이 늦게 끝나는 스크롤을 놓침(결함 F7)
 */
export const launchOpts = (engine) => ({
  ...(process.env.SLOWMO ? { slowMo: Number(process.env.SLOWMO) } : {}),
  // 수정키(⌘ · Ctrl) · 가운데 클릭의 새 탭이 이따금 안 열린다 — Playwright 1.62-1.65의 headless shell 크로미움 결함(Chromium 쪽 고침 2026-10-27 ·
  // Playwright 1.66에 실림 예정 · https://github.com/microsoft/playwright/issues/42142). 우회: 온전한 크로미움(channel "chromium")으로 띄움.
  // 수정키 클릭이 있는 테스트를 도는 테스트 도구는 이것으로 띄운다(check:test-waits ⑩) — 1.66 이상으로 올리면 이 줄을 제거한다
  ...(engine === "chromium" ? { channel: "chromium" } : {}),
})
/**
 * 브라우저의 오전/오후 글을 영어로 심는다 — Intl.DateTimeFormat의 formatToParts · format이 내는 dayPeriod 「오전 · 오후」를 「AM · PM」으로.
 * 같은 Node · 같은 CLDR이어도 리눅스 웹킷 한 기계(리눅스 기계 WSL2 · 2026-12-03)는 ko-KR 시각을 「PM 2:30」으로 냈다(서버 HTML 「오후」 — React #418).
 * 맥 · 맥 Docker 리눅스(arm64 · x86_64 · noble · jammy)에서는 다시 나지 않아 환경을 심어 검사한다. 필드는 오전/오후를 시스템 글로 그리므로 심어도 같아야 한다
 */
export function englishDayPeriod() {
  const P = Intl.DateTimeFormat.prototype
  const parts = P.formatToParts
  const swap = (v) => (v === "오전" ? "AM" : v === "오후" ? "PM" : v)
  P.formatToParts = function (d) {
    return parts
      .call(this, d)
      .map((p) => (p.type === "dayPeriod" ? { ...p, value: swap(p.value) } : p))
  }
  const fmt = Object.getOwnPropertyDescriptor(P, "format")
  Object.defineProperty(P, "format", {
    configurable: true,
    get() {
      const real = fmt.get.call(this)
      return (d) =>
        this.resolvedOptions().hour === undefined
          ? real(d)
          : P.formatToParts
              .call(this, d)
              .map((p) => p.value)
              .join("")
    },
  })
}
export const injectLate = async (ctx) => {
  // FAKE_ICU=dayperiod: 모든 페이지에 englishDayPeriod를 심는다(환경 주입 — 리눅스 기계 리눅스 웹킷의 「PM」)
  if ((process.env.FAKE_ICU ?? "").split(",").includes("dayperiod"))
    await ctx.addInitScript(englishDayPeriod)
  const ms = Number(process.env.LATE_TIMERS ?? 0)
  if (ms)
    await ctx.addInitScript((late) => {
      const real = window.setTimeout.bind(window)
      window.setTimeout = (fn, d, ...a) =>
        real(fn, (Number(d) || 0) + late, ...a)
    }, ms)
  // LATE_JS=ms: 앱 스크립트(_next/static …js) 응답을 ms 늦게 — 하이드레이션이 늦음(부하 걸린 기계). 「load 뒤 몇 백 ms」를 하이드레이션된 때로 쓴 패턴이
  // 실패가 된다(check:test-waits ⑰ · 2026-12-03 리눅스 기계 browser-items ④)
  const js = Number(process.env.LATE_JS ?? 0)
  if (js)
    await ctx.route("**/_next/static/**/*.js*", async (r) => {
      await new Promise((ok) => setTimeout(ok, js))
      await r.continue().catch(() => {})
    })
  // LATE_REVEAL=ms: 스트리밍으로 온 Suspense 경계의 드러냄(React의 $RV — 앞 드러냄에서 300ms 뒤 · setTimeout/rAF)을 ms 늦게 —
  // 느린 기계에서 드러냄이 하이드레이션 후로 밀림. 페이지를 연 뒤 하이드레이션 표시만 보고 배치를 측정한 패턴이 실패(2026-12-04 리눅스 기계 create-r 5-1 — 검토 바 88px)
  const reveal = Number(process.env.LATE_REVEAL ?? 0)
  if (reveal)
    await ctx.addInitScript((late) => {
      const real = window.setTimeout.bind(window)
      const raf = window.requestAnimationFrame.bind(window)
      const isReveal = (fn) =>
        typeof fn === "function" && fn.name === "bound $RV"
      window.setTimeout = (fn, d, ...a) =>
        real(fn, (Number(d) || 0) + (isReveal(fn) ? late : 0), ...a)
      window.requestAnimationFrame = (fn) =>
        isReveal(fn) ? real(() => raf(fn), late) : raf(fn)
    }, reveal)
  // LATE_ANIM=ms: 오버레이 · 툴팁 · 다이얼로그(settle이 보는 것)의 모션을 ms로 — 부하 걸린 기계에서 들어오는 모션(투명도)이 늦게 끝남.
  // 보임만 기다리고 axe로 검사한 패턴이 섞인 색으로 대비 실패(2026-12-07 admin-frame 툴팁 3.87 — 부하 180회 중 1 · check:test-waits ㉖)
  const anim = Number(process.env.LATE_ANIM ?? 0)
  if (anim)
    await ctx.addInitScript((late) => {
      const put = () => {
        const st = document.createElement("style")
        st.textContent = `.kui-backdrop, .kui-dialog-container, .kui-sheet, .kui-popover, .kui-tooltip { animation-duration: ${late}ms !important; transition-duration: ${late}ms !important; }`
        document.head.append(st)
      }
      if (document.head) put()
      else addEventListener("DOMContentLoaded", put)
    }, anim)
  // LATE_SCROLL=1: 문서 스크롤을 부드럽게(html scroll-behavior: smooth) — 포커스 · 클릭이 건 문서 스크롤이 여러 프레임에 걸쳐 늦게 끝남(앱이 부드러운 굴림을 켠 패턴).
  // 클릭 · 포커스 바로 뒤 scrollY를 한 번 읽는 패턴은 굴림이 시작도 안 한 값을 읽어 놓친다 — 멈춘 뒤(t.settledScroll) 읽는 테스트가 옛 패턴(결함 F7 되돌림)에서 실패여야 한다(2026-12-08)
  if (process.env.LATE_SCROLL)
    await ctx.addInitScript(() => {
      const put = () => {
        const st = document.createElement("style")
        st.textContent = "html { scroll-behavior: smooth !important; }"
        document.head.append(st)
      }
      if (document.head) put()
      else addEventListener("DOMContentLoaded", put)
    })
  // LATE_RENDER=ms: MessageChannel 일감(React 스케줄러가 상태 바뀜을 그리는 일감)을 ms 늦게 — 느린 기계에서 ResizeObserver가 건 다시 그림이 늦음.
  // 모든 MessageChannel을 같은 만큼 늦춰 일감 차례는 그대로. 「너비를 바꾸고 몇 ms 뒤 읽기」가 실패(2026-12-04 리눅스 기계 screen-7 상태 warn)
  const render = Number(process.env.LATE_RENDER ?? 0)
  if (render)
    await ctx.addInitScript((late) => {
      const Real = window.MessageChannel
      const real = window.setTimeout.bind(window)
      window.MessageChannel = class extends Real {
        constructor() {
          super()
          const port = this.port1
          let fn = null
          Object.defineProperty(port, "onmessage", {
            configurable: true,
            get: () => fn,
            set: (f) => {
              fn = f
              MessagePort.prototype
                .__lookupSetter__("onmessage")
                .call(port, f ? (e) => real(() => f.call(port, e), late) : null)
            },
          })
        }
      }
    }, render)
  // RO_SYNC=1: ResizeObserver(ResizeObserver) 콜백이 끝났을 때 관찰 중인 요소의 크기가 콜백 앞과 다르면 console.error — 콜백이 그 자리에서
  // (같은 그림 안) 배치를 바꿔 알림이 남는 패턴을 기계 빠르기와 상관없이 잡는다. 느린 리눅스 웹킷에서는 이것이 「ResizeObserver loop completed
  // with undelivered notifications」로 나왔다(2026-12-04 리눅스 기계 form-dialog UC-57-14 · 15번 중 13번)
  if (process.env.RO_SYNC)
    await ctx.addInitScript(() => {
      const Real = window.ResizeObserver
      const watched = new Set()
      const size = (el) => {
        if (el instanceof HTMLElement)
          return `${el.offsetWidth}x${el.offsetHeight}`
        const r = el.getBoundingClientRect()
        return `${Math.round(r.width)}x${Math.round(r.height)}`
      }
      const name = (el) =>
        el === document.documentElement
          ? "html"
          : (el.getAttribute?.("data-slot") ??
            (el.getAttribute?.("class") ?? el.tagName.toLowerCase()).split(
              " "
            )[0])
      window.ResizeObserver = class extends Real {
        constructor(cb) {
          super((entries, obs) => {
            const before = [...watched]
              .filter((el) => el.isConnected)
              .map((el) => [el, size(el)])
            cb(entries, obs)
            for (const [el, was] of before) {
              const now = el.isConnected ? size(el) : was
              if (now !== was)
                console.error(
                  `ResizeObserver 콜백이 관찰 중인 크기를 그 자리에서 바꿈 — ${entries.map((e) => name(e.target)).join(",")}의 콜백 → ${name(el)} ${was} → ${now}`
                )
            }
          })
        }
        observe(el, opts) {
          watched.add(el)
          super.observe(el, opts)
        }
      }
    })
  // LATE_IO=ms: IntersectionObserver 알림을 ms 늦게 — 보이면 거는 일(차트 들어옴 모션 useEnter)이 부하에서 늦게 시작함.
  // 알림 차례는 그대로(먼저 만든 관찰자가 먼저) — t.entered가 이 손잡이에도 흔들리지 않아야 한다(2026-12-02 donut UC-98-05)
  const io = Number(process.env.LATE_IO ?? 0)
  if (io)
    await ctx.addInitScript((late) => {
      const Real = window.IntersectionObserver
      const real = window.setTimeout.bind(window)
      window.IntersectionObserver = class extends Real {
        constructor(cb, opts) {
          super((entries, obs) => real(() => cb(entries, obs), late), opts)
        }
      }
    }, io)
}
/** 「없음」을 보는 기다림 — 나타나지 않아야 하는 것을 이만큼 기다려 본다(끝까지 기다리는 것이 통과의 길이라 크게 잡으면 모든 통과가 느려진다) */
export const ABSENT_MS = 4000
/** 테스트가 쥔 시계의 처음 시각(t.openHeld) — 날짜를 검사하는 테스트는 제 시각을 준다 */
export const CLOCK_T0 = "2026-11-26T00:00:00Z"
export const ok = (v, what) => {
  if (!v) throw new Fail(what)
}
export const eq = (a, b, what) => {
  if (!isDeepStrictEqual(a, b))
    throw new Fail(`${what}: ${JSON.stringify(a)} ≠ ${JSON.stringify(b)}`)
}
export const near = (a, b, tol, what) => {
  if (Math.abs(a - b) > tol) throw new Fail(`${what}: ${a} ≠ ${b} (±${tol})`)
}

/**
 * 처리 중 글을 보이는 버튼(showPendingLabel — 1 · 56 · 57 · 72 BusyNote) — 스피너(16)가 글 앞에 나란히: 겹침 0 · 사이 = 버튼의 아이콘 ↔ 글 사이(column-gap) ·
 * 세로 가운데(±0.5) · 버튼 안쪽 여백 안(W2 D2 1 — 스피너가 왼쪽 여백 위에 떠 「저장 중」과 겹쳤다)
 */
/** 처리 중 글 옆 스피너 — placement start면 글 앞 · end면 글 뒤(1 Button spinnerPlacement · W2 D2 1) */
export const busyBeside = async (t, sel, what, placement = "start") => {
  const m = await t.$(sel).evaluate((b) => {
    const r = (el) => el && el.getBoundingClientRect()
    const dot = r(b.querySelector(".kui-busy-dot"))
    // 보이는 글의 실제 글자 상자(겹친 너비 잡이 글 · 스피너 밖의 글자 마디)
    const shown = b.querySelector(".kui-stable > :first-child")
    const w = shown && document.createTreeWalker(shown, NodeFilter.SHOW_TEXT)
    const texts = []
    while (w?.nextNode())
      if (
        w.currentNode.data.trim() &&
        !w.currentNode.parentElement.closest(".kui-busy-dot")
      )
        texts.push(w.currentNode)
    const range = document.createRange()
    if (texts.length) {
      range.setStart(texts[0], 0)
      range.setEnd(texts.at(-1), texts.at(-1).length)
    }
    const label = texts.length ? range.getBoundingClientRect() : null
    const box = r(b)
    const s = getComputedStyle(b)
    return dot && label
      ? {
          dot: [dot.x, dot.y, dot.width, dot.height],
          label: [label.x, label.y, label.width, label.height],
          box: [box.x, box.right],
          pad: parseFloat(s.paddingLeft),
          gap: parseFloat(s.columnGap),
        }
      : null
  })
  ok(m, `${what}: 스피너와 글이 함께 있음`)
  const [dx, dy, dw, dh] = m.dot
  const [lx, ly, lw, lh] = m.label
  eq([dw, dh], [16, 16], `${what}: 스피너 16`)
  if (placement === "end") {
    ok(
      lx + lw <= dx + 0.5,
      `${what}: 글 뒤 · 겹침 0(글 끝 ${lx + lw} · 표시 시작 ${dx})`
    )
    near(dx - (lx + lw), m.gap, 0.5, `${what}: 사이 = 글 ↔ 아이콘`)
  } else {
    ok(
      dx + dw <= lx + 0.5,
      `${what}: 겹침 0(표시 끝 ${dx + dw} · 글 시작 ${lx})`
    )
    near(lx - (dx + dw), m.gap, 0.5, `${what}: 사이 = 아이콘 ↔ 글`)
  }
  near(dy + dh / 2, ly + lh / 2, 0.5, `${what}: 세로 가운데`)
  ok(dx >= m.box[0] + m.pad - 0.5, `${what}: 왼쪽 여백 안`)
  ok(lx + lw <= m.box[1] - m.pad + 0.5, `${what}: 오른쪽 여백 안`)
}

/**
 * 페이지 안에서 프레임을 돌며 「조건이 될 때까지 다시 읽는다」(Playwright web-first assertion · expect.poll과 같은 생각 — 시각을 세지 않는다).
 * 읽은 열쇠가 프레임 o.frames 번 잇달아 같고 o.kind의 조건이 맞으면 값을 돌려주고, o.timeout(ms)을 넘으면 실패한다(조용히 통과하지 않는다).
 * 시계를 심은 페이지(page.clock)에서도 진짜 프레임 · 진짜 시각으로 돈다(__pwClock.builtins — 심은 시계는 requestAnimationFrame · Date를 바꾼다).
 * locator.evaluate(fn, o)로 호출하면 a가 그 요소, page.evaluate(fn, o)로 호출하면 a가 o다(페이지 안으로 보내는 함수라 바깥 이름을 쓰지 않는다).
 * waitForFunction에 약속을 돌려주는 판정을 전달하지 않는다 — 약속 자체가 참으로 셈해 그 약속이 false로 풀려도 다시 검사하지 않고 끝난다(playwright-core coreBundle waitForFunctionExpression)
 */
const settleInPage = (a, b) => {
  const [handle, o] = b === undefined ? [null, a] : [a, b]
  const B = globalThis.__pwClock?.builtins
  const raf = B?.requestAnimationFrame ?? requestAnimationFrame.bind(window)
  const now = () => (B?.Date ?? Date).now()
  const end = now() + o.timeout
  const find = () =>
    handle ??
    (o.q === ":focus"
      ? document.activeElement
      : o.q
        ? document.querySelector(o.q)
        : null)
  // 그 요소나 감싼 것에 걸린 모션 — 안쪽 막대 시계처럼 그 요소의 위치를 바꾸지 않는 것은 세지 않는다
  const moving = (el) =>
    document.getAnimations().some((x) => {
      const on = x.effect?.target
      return on instanceof Element && on.contains(el)
    })
  const read = () => {
    if (o.kind === "frames") return { key: "", ok: true }
    if (o.kind === "scroll") {
      const el = find() ?? document.scrollingElement
      if (!el) return { key: "없음", ok: false }
      const v = { top: el.scrollTop, left: el.scrollLeft }
      return { key: `${v.left},${v.top}`, ok: true, value: v }
    }
    if (o.kind === "page") {
      // 문서 스크롤 · 헤더(80 StickyHeader)의 얇아짐 표시 · 헤더 안의 모션
      const heads = [...document.querySelectorAll('[data-slot="site-header"]')]
      const flags = heads.map((h) => h.hasAttribute("data-scrolled"))
      const quiet = heads.every(
        (h) => !h.getAnimations({ subtree: true }).length
      )
      const want =
        o.scrolled === undefined || flags.every((f) => f === o.scrolled)
      return {
        key: `${scrollX},${scrollY},${flags}`,
        ok: quiet && want,
        value: { x: scrollX, y: scrollY },
      }
    }
    // box — 화면 기준 상자(문서 스크롤도 계산). 포커스가 문서 몸에 있으면 문서 스크롤만 본다
    const el = find()
    if (!el) return { key: "없음", ok: false }
    if (el === document.body || el === document.documentElement)
      return { key: `몸 ${scrollX},${scrollY}`, ok: true, value: null }
    const r = el.getBoundingClientRect()
    const v = {
      x: r.x,
      y: r.y,
      w: r.width,
      h: r.height,
      width: r.width,
      height: r.height,
      right: r.right,
      bottom: r.bottom,
    }
    return {
      key: JSON.stringify([r.x, r.y, r.width, r.height]),
      ok: !moving(el) && (o.empty || (r.width > 0 && r.height > 0)),
      value: v,
    }
  }
  // 프레임이 아예 돌지 않으면(파이어폭스 rAF가 풀리지 않는 사례 — Mozilla 1937118 · Playwright 30399) 시간 초과를 tick 안에서만 세면
  // 영원히 기다린다(page.evaluate에는 시간 제한이 없다). 그래서 setTimeout 대비로 끝을 한 번 더 검사한다 — 멈춤을 이름 있는 실패로
  const later = B?.setTimeout ?? setTimeout
  return new Promise((resolve, reject) => {
    let over = false
    let ticks = 0
    const done = (v) => {
      if (over) return
      over = true
      resolve(v)
    }
    const fail = (e) => {
      if (over) return
      over = true
      reject(e)
    }
    later(
      () =>
        fail(
          new Error(
            `${o.what} — ${o.timeout}ms 안에 멈추지 않음(프레임이 돌지 않음 · rAF ${ticks}번 · ${o.kind})`
          )
        ),
      o.timeout + 1000
    )
    let last = read()
    let same = 0
    raf(function tick() {
      if (over) return
      ticks++
      let r
      try {
        r = read()
      } catch (e) {
        return fail(e)
      }
      same = r.key === last.key ? same + 1 : 0
      last = r
      if (same >= o.frames && r.ok) return done(r.value ?? null)
      if (now() > end)
        return fail(
          new Error(
            `${o.what} — ${o.timeout}ms 안에 멈추지 않음(${o.kind} ${r.key}${r.ok ? "" : " · 조건 아님"})`
          )
        )
      raf(tick)
    })
  })
}

/**
 * 51 펼침 그룹(details · divided)의 모션 측정 — 페이지 안에서 헤더를 누르고 그 자리에서 항목 안의 모션을 모두 멈춰 at ms 지점의 값을 읽는다
 * (모션 붙잡기 — 시각을 세지 않아 부하에서도 같다). 돌려줌: 누른 뒤 open · 접는 중 표시 · 전환 이름 · 누른 그때(now)와 at 지점(mid)의
 * 펼친 안 높이 · 투명도 · 꺾쇠 각도, 안(.kui-faq-body) 높이. 멈춘 모션은 다시 돌려 둔다 — 끝은 foldSettled로 기다린다
 */
export const foldMotion = (page, sel, at = 75) =>
  page.evaluate(
    ([s, ms]) => {
      const det = document.querySelector(s)
      const p = det.querySelector(".kui-faq-panel")
      const chev = det.querySelector(".kui-fold-chevron")
      const read = () => {
        const m = new DOMMatrix(getComputedStyle(chev).transform)
        return {
          h: p.getBoundingClientRect().height,
          op: Number(getComputedStyle(p).opacity),
          deg: Math.round((Math.atan2(m.b, m.a) * 180) / Math.PI),
        }
      }
      det.querySelector("summary").click()
      const now = read()
      const anims = document
        .getAnimations()
        .filter((a) => a.effect?.target && det.contains(a.effect.target))
      for (const a of anims) {
        a.pause()
        a.currentTime = ms
      }
      const mid = read()
      for (const a of anims) a.play()
      return {
        open: det.open,
        closing: det.hasAttribute("data-closing"),
        props: anims.map((a) => a.transitionProperty).sort(),
        now,
        mid,
        body: p.firstElementChild.getBoundingClientRect().height,
      }
    },
    [sel, at]
  )

/**
 * 전환 붙잡기 — 페이지 안에서 steps를 차례로 누르고(element.click) 누를 때마다 새로 생긴 target(과 그 가상 요소)의 prop 전환을 길이의 at 몫(0-1) 지점에 둔다.
 * 「누른 뒤 몇 프레임 지나 읽은 값」을 고정 여유와 견주면 클릭 · 템플릿 · 읽기 사이의 실제 시간만큼 더 가 있어 부하에서 한도를 넘는다
 * (79 stepper 지연 주입 「이전 — 줄어드는 중」 · 여유 0.01 = 60초 전환의 0.6초 · 크로미움 동시 4에서 실패 2026-12-04).
 * 모두 한 일감 안에서 돈다 — 그동안 문서 시계가 가지 않아 앞 전환은 둔 지점 그대로이고, 다음 클릭의 새 전환은 그 값에서 시작한다
 * (CSS Transitions — 바뀌기 전 값 = 지금 모션의 값). 앞 전환을 멈춰(pause) 두면 파이어폭스는 되돌아가는 전환을 0에서 시작했다(10번에 4 · 2026-12-04) —
 * 그래서 마지막 전환만 멈춰 둔다(그 뒤 테스트가 읽는 값이 실제 시간에 흔들리지 않게).
 * 돌려줌: 단계마다 { n: 새 전환 수, value: 둔 지점의 계산값(getComputedStyle(target, pseudo)[prop]) }
 */
export const holdTransition = (page, { target, prop, pseudo = null, steps }) =>
  page.evaluate(
    async ([tg, pr, ps, list]) => {
      const el = document.querySelector(tg)
      const style = () => getComputedStyle(el, ps)
      const out = []
      for (const [i, { press, at }] of list.entries()) {
        const before = new Set(document.getAnimations())
        document.querySelector(press).click()
        // 클릭의 화면 갱신(React의 동기 갱신은 마이크로태스크)을 기다리고 스타일을 계산시킨다 — 전환은 스타일 계산에서 생긴다
        let xs = []
        for (let k = 0; k < 5 && !xs.length; k++) {
          await Promise.resolve()
          void style()[pr]
          xs = document
            .getAnimations()
            .filter(
              (a) =>
                !before.has(a) &&
                a.transitionProperty === pr &&
                a.effect?.target === el
            )
        }
        for (const a of xs) {
          if (i === list.length - 1) a.pause()
          a.currentTime = a.effect.getComputedTiming().duration * at
        }
        out.push({ n: xs.length, value: style()[pr] })
      }
      return out
    },
    [target, prop, pseudo, steps]
  )

/** 펼침 그룹 한 항목의 모션이 끝날 때까지(data-moving이 빠지고 항목 안에 도는 모션이 없을 때) — 그 뒤의 높이 · open */
export const foldSettled = async (page, sel) => {
  await page.waitForFunction(
    (s) => {
      const det = document.querySelector(s)
      return (
        !det.querySelector(".kui-faq-panel[data-moving]") &&
        !document
          .getAnimations()
          .some((a) => a.effect?.target && det.contains(a.effect.target))
      )
    },
    sel,
    { timeout: WAIT_MS }
  )
  return page.evaluate((s) => {
    const det = document.querySelector(s)
    const p = det.querySelector(".kui-faq-panel")
    return {
      open: det.open,
      h: det.open ? p.getBoundingClientRect().height : 0,
      body: det.open ? p.firstElementChild.getBoundingClientRect().height : 0,
      style: p.getAttribute("style"),
    }
  }, sel)
}

/**
 * 하이드레이션 후(커밋 · 효과까지) — 데모 앱 루트(app/providers.tsx HydratedMark)가 react-aria useIsSSR가 false로 바뀐 그림의 효과에서
 * html에 찍는 data-kui-hydrated를 기다린다. 하이드레이션을 기다리는 테스트는 모두 이것(또는 hydratedEl)으로 — React 키(__react…)는 렌더 단계에 붙어
 * 커밋 · 효과 전이다. 그 틈에 누르면 react-aria 펼침이 모션 없이 열려 전환을 기다리던 테스트가 30초를 넘겼다(W2 D2 51 · 주입 12/12).
 * 이 파일 밖 테스트에 「__react」 글이 있으면 scripts/check-test-waits.mjs ⑥이 막는다
 */
export const hydratedPage = (page, timeout = WAIT_MS) =>
  page.waitForFunction(revealedAndHydrated, null, { timeout })
/**
 * 하이드레이션 표시 + 스트리밍으로 온 Suspense 경계가 모두 드러남. React 19 서버 스트림은 다 온 경계를 바로 넣지 않고 「$~」(줄 선 것)로 두었다가
 * 앞 드러냄에서 300ms 뒤(setTimeout · 처음은 rAF — react-dom-server $RC · $RV)에 한꺼번에 넣는다. 그 사이 붙기는 경계 밖을 먼저 붙여
 * 하이드레이션 표시가 찍힌다 — 느린 기계에서는 드러냄이 하이드레이션 후로 밀려, 페이지를 연 직후 측정한 배치가 측정하는 도중 아래로 밀린다
 * (2026-12-04 리눅스 기계 create-r 5-1 — 샘플 화면 검토 바 88px · 주입 LATE_REVEAL). 경계 주석이 「$?」(아직 옴) · 「$~」(줄 섬)인 것이 없어야 한다
 */
export function revealedAndHydrated() {
  // 같은 출처 앱 페이지를 띄운 iframe(src="/…" — 셸 템플릿 데모 /frame-demo)도 그 안 문서가 다 읽히고 하이드레이션되고 드러날 때까지. 바깥 load는 iframe의 load를
  // 기다리지만 그 안 하이드레이션(동시 모드 — 일감을 나눠 load 뒤에 끝남)은 기다리지 않는다. 바깥만 보고 iframe 안을 한 번 읽으면 부하 걸린
  // 리눅스 웹킷에서 상단 바 빵 조각 링크가 0개로 읽혔다(리눅스 기계 admin-frame 「상단 바 현재 위치」 10회 중 2 · 2026-12-06). srcDoc iframe(src 없음)은 앱 페이지가 아니라 뺀다.
  // 바깥 문서는 읽힘을 보지 않는다(load 전에 일부러 검사하는 테스트 — waitUntil commit). iframe 안만 다 읽힘(readyState complete)까지
  const ready = (doc, isFrame) => {
    if (isFrame && doc.readyState !== "complete") return false
    if (!doc.documentElement.hasAttribute("data-kui-hydrated")) return false
    const w = doc.createTreeWalker(doc, NodeFilter.SHOW_COMMENT)
    for (let n = w.nextNode(); n; n = w.nextNode())
      if (n.data === "$?" || n.data === "$~") return false
    for (const f of doc.querySelectorAll('iframe[src^="/"]')) {
      const inner = f.contentDocument
      if (!inner || inner.URL === "about:blank" || !ready(inner, true))
        return false
    }
    return true
  }
  return ready(document, false)
}
/**
 * 페이지를 열고 하이드레이션될 때까지 — goto(load) → 글꼴 → data-kui-hydrated. 테스트 도구(scripts)와 테스트의 직접 goto는 이것으로(check:test-waits ⑰).
 * 「load 뒤 몇 백 ms」는 붙은 때가 아니다 — 부하 걸린 기계에서 하이드레이션 전에 누르거나 표시를 달면, 붙으면서 다시 그려진 요소
 * (react-aria-components 표의 셀은 하이드레이션할 때 새로 만들어짐 — 263 링크 중 116)에서 표시가 사라지고 클릭이 헛돈다(2026-12-03 리눅스 기계 browser-items ④).
 * 응답이 400 이상인 페이지는 하이드레이션을 기다리되 오지 않아도 던지지 않는다(그 페이지의 실패는 호출한 쪽이 응답으로 센다)
 */
export async function openReady(
  page,
  url,
  { waitUntil = "load", timeout = WAIT_MS } = {}
) {
  const res = await page.goto(url, { waitUntil })
  await page.evaluate(() => document.fonts.ready)
  const wait = hydratedPage(page, timeout)
  if (res && res.status() >= 400) await wait.catch(() => {})
  else {
    await wait
    // ResizeObserver가 첫 잼으로 건 다시 그림까지 · 모션은 세지 않음(tools open과 같음 · check:test-waits ㉔)
    await resizeSettled(page, timeout, { moving: "skip" })
  }
  return res
}
/**
 * 너비를 바꾼 뒤 크기가 멈출 때까지 — 컴포넌트가 ResizeObserver로 측정한 너비를 상태에 넣고(차트 useBox · ButtonGroup · SplitPane …) React가 다시 그린다.
 * 그 그림은 ResizeObserver 알림(그림 갱신 단계) 뒤 React 스케줄러의 일감(MessageChannel)에서 나와, 느린 기계에서는 「바꾼 뒤 120ms」 안에 오지 않는다
 * (2026-12-04 리눅스 기계 webkit screen-7 상태 warn — 320에서 차트 svg가 아직 앞 너비 331). 반복마다 ① 내 MessageChannel 일감 하나(컴포넌트 알림이 건
 * React 일감 뒤 — 같은 일감 줄은 먼저 건 것이 먼저) ② 두 프레임(그 그림의 크기 바뀜이 내 관찰자에 닿음)을 돌고, 한 반복 동안 크기 알림이 없으면 끝.
 * 관찰자는 문서 · [data-slot] · svg(만든 차례로 알림 — 컴포넌트의 관찰자가 먼저 돎). 시각을 세지 않는다(상한 o.timeout에서 이름 있는 실패)
 * o.moving === "skip"(페이지 열기): 제 몸에 도는 모션(CSS 전환 · 키프레임 · Web Animations — getAnimations()의 playState "running")이 있는 요소의
 * 크기 알림은 세지 않는다. 그 바뀜은 ResizeObserver가 건 다시 그림이 아니라 모션이다 — 열기가 모션 끝까지 기다리면 처음 그림을 늦춰 검사하는 테스트
 * (meter 「처음 그림은 0에서 차오르는 중」 — 차오름 60초)이 30초 상한에 걸렸다(리눅스 기계 firefox · webkit 2026-12-06 · check:test-waits ㉔).
 * 너비 바꾸기(setViewport · guardPage)는 모두 센다. 근거: MDN Element.getAnimations · Animation.playState
 */
/**
 * 쥔 시계를 ms 옮기고, 그 사이 돈 타이머가 건 다시 그림이 끝날 때까지 — 가짜 시계를 옮기는 곳은 이것 하나(t.tick · 판정 표 「시계」 · check:test-waits ㉘).
 * 타이머 콜백의 상태 바뀜은 React 스케줄러가 MessageChannel 일감으로 그린다 — 이 일감은 가짜 시계 밖이라 runFor가 돌아올 때 아직 그려지지 않았을 수 있다.
 * 옮긴 바로 뒤 한 번 읽으면 느린 엔진에서 앞 그림을 읽는다(리눅스 기계 Windows WebKit search-field 「0.3초 앞뒤」 — +301에 「」 17/20 · 실제 0.5초 뒤 13/13 「감」 2026-12-10).
 * 그래서 내 MessageChannel 일감(React 일감 뒤 — 같은 줄은 건 차례대로) → 진짜 프레임 → 다시 일감(그림 뒤 효과가 건 일감)을 돈다. 시각을 세지 않는다
 * 근거: Playwright Clock(https://playwright.dev/docs/clock) · HTML 일감 차례(https://html.spec.whatwg.org/multipage/web-messaging.html#message-ports)
 */
export async function clockRun(page, ms) {
  await page.clock.runFor(ms)
  await page.evaluate(renderFlushedInPage)
}
/** 브라우저 안 — MessageChannel 일감 · 진짜 프레임 · 일감(쥔 시계의 requestAnimationFrame은 멈춰 있어 원래 것을 쓴다) */
export function renderFlushedInPage() {
  const B = globalThis.__pwClock?.builtins
  const raf = B?.requestAnimationFrame ?? requestAnimationFrame.bind(window)
  const task = () =>
    new Promise((r) => {
      const c = new MessageChannel()
      c.port1.onmessage = () => {
        c.port1.close()
        r()
      }
      c.port2.postMessage(null)
    })
  return task()
    .then(() => new Promise((r) => raf(() => r())))
    .then(task)
}
export function sizeSettledInPage(o) {
  const B = globalThis.__pwClock?.builtins
  const raf = B?.requestAnimationFrame ?? requestAnimationFrame.bind(window)
  const now = () => (B?.Date ?? Date).now()
  const end = now() + o.timeout
  let changed = 0
  const counts = (e) =>
    o.moving !== "skip" ||
    !e.target.getAnimations().some((a) => a.playState === "running")
  const ro = new ResizeObserver((es) => {
    changed += es.filter(counts).length
  })
  for (const el of [
    document.documentElement,
    ...document.querySelectorAll("[data-slot], svg"),
  ])
    ro.observe(el)
  const task = () =>
    new Promise((r) => {
      const c = new MessageChannel()
      c.port1.onmessage = () => {
        c.port1.close()
        r()
      }
      c.port2.postMessage(null)
    })
  const frame = () => new Promise((r) => raf(() => r()))
  return (async () => {
    try {
      for (let first = true; ; first = false) {
        const before = changed
        await task()
        await frame()
        await frame()
        if (!first && changed === before) return
        if (now() > end)
          throw new Error(
            `너비를 바꾼 뒤 크기가 ${o.timeout}ms 동안 멈추지 않는다`
          )
      }
    } finally {
      ro.disconnect()
    }
  })()
}
/** 너비를 바꾼 뒤 크기가 멈출 때까지(sizeSettledInPage) — 페이지 열기는 { moving: "skip" } */
export const resizeSettled = (page, timeout = WAIT_MS, { moving } = {}) =>
  page.evaluate(sizeSettledInPage, { timeout, moving })
/** 너비를 바꾸고 크기가 멈출 때까지 — 테스트 도구(scripts)의 페이지는 이것으로(check:test-waits ⑲). 테스트의 t.page는 guardPage가 감쌌다 */
export async function setViewport(page, size) {
  await page.setViewportSize(size)
  await resizeSettled(page)
}
/**
 * 테마 · 밀도 · radius(data-kui-theme · data-density · data-radius · data-theme)를 바꾸고 크기가 멈출 때까지 — 테스트 · 테스트 도구는 이것으로(check:test-waits ㉙).
 * 밀도를 바꾸면 ResizeObserver(observeSize)가 건 React 다시 그림(ButtonGroup 스택 등)이 뒤에 온다 — 바꾼 바로 뒤나 몇 ms 뒤 한 번 읽으면 옛 형태를 읽는다
 * (0.8.0 게이트 check:common screen-fail 「올리면 크기가 바뀜」 — roomy에서 스택된 버튼 그룹을 compact로 바꾼 직후 측정 · 너비 374 → 183 · 부하 32회 중 12 · 2026-12-12).
 * 테마를 바꾸면 색 전환(버튼 background-color 100ms 등)도 돈다 — 크기가 멈춘 뒤 끝이 있는 모션(전환 · 유한 키프레임)이 끝날 때까지 기다린다
 * (무한 모션 — 스피너 · 반짝임 — 은 뺀다). 그래서 바꾼 뒤 axe · 색 읽기도 섞인 색을 읽지 않는다(㉖과 같은 이유). 시각을 세지 않는다(상한 WAIT_MS)
 * look: { kuiTheme, density, radius, theme } — null이면 그 속성을 뺀다. on: "html"(기본 · 문서) · "all"(문서 + 모든 .kui-scope) · 고르개(첫 요소)
 */
export async function setLook(page, look, { on = "html" } = {}) {
  await page.evaluate(
    ([look, on]) => {
      const els =
        on === "html"
          ? [document.documentElement]
          : on === "all"
            ? [
                document.documentElement,
                ...document.querySelectorAll(".kui-scope"),
              ]
            : [document.querySelector(on)]
      for (const el of els)
        for (const [k, v] of Object.entries(look))
          if (v == null) delete el.dataset[k]
          else el.dataset[k] = v
    },
    [look, on]
  )
  await resizeSettled(page)
  await page.evaluate(async (timeout) => {
    const B = globalThis.__pwClock?.builtins
    const later = B?.setTimeout ?? setTimeout
    const finite = document
      .getAnimations()
      .filter(
        (a) =>
          a.playState === "running" &&
          Number.isFinite(a.effect?.getComputedTiming().endTime)
      )
    let timer
    const cap = new Promise((_, no) => {
      timer = later(
        () => no(new Error(`setLook — 모션이 ${timeout}ms 동안 끝나지 않는다`)),
        timeout
      )
    })
    try {
      await Promise.race([
        Promise.all(finite.map((a) => a.finished.catch(() => {}))),
        cap,
      ])
    } finally {
      ;(B?.clearTimeout ?? clearTimeout)(timer)
    }
  }, WAIT_MS)
}
/**
 * 테스트 페이지의 두 기다림을 감싼다(tools가 호출 · check:test-waits ⑲ · ⑳)
 * - setViewportSize: 바꾼 뒤 크기가 멈출 때까지(resizeSettled) — 「너비를 바꾸고 몇 ms 뒤 한 번 읽기」 대신
 * - waitForURL: 페이지를 연(goto · reload) 뒤 주 템플릿이 한 번도 옮기지 않았는데 지금 주소가 이미 맞으면 실패 — Playwright waitForURL은 지금 주소가 맞으면 곧바로 돌아온다(playwright-core frame.waitForURL:
 *   urlMatches(this.url()) → waitForLoadState). 보내기 · 클릭 뒤 그 기다림은 아무것도 검사하지 않아 옛 주소를 읽는다
 *   (2026-12-04 리눅스 기계 webkit list-query UC-101-13 — 처음 주소에 q=old가 있어 /q=/가 곧바로 맞음). 바뀐 값을 고르는 식으로 기다린다
 */
/** 「지금 맞는가」만 묻는 상한 — 기다림이 아니다(맞지 않으면 곧바로 끝남) */
const NOW_MS = 1
/** 앱 요청 · 옮김 뒤 이만큼 조용해야 「다 옮김」(check:a11y 2026-11-28에 정한 값) */
const QUIET_MS = 600
/** 끝없이 요청하는 앱(주기 받기 · 미리 받기 연속)에서 조용함을 기다리는 상한 — 넘으면 그 문서를 검사한다 */
const QUIET_MAX_MS = 5_000
/**
 * 앱 요청 · 옮김 기록을 단다(한 페이지에 한 번 — 페이지를 만든 직후에. guardPage가 테스트 페이지에 건다 · 테스트 도구 쪽은 newPage 뒤 호출한다).
 * 앱이 보낸 요청 = 주 템플릿의 document · fetch · xhr(자동 제출의 POST · 새로고침 router.refresh의 RSC — 주소가 그대로라 framenavigated가 늦거나 없음)
 */
export function trackApp(page) {
  if (page.__kuiApp) return page
  const s = (page.__kuiApp = { last: Date.now(), inflight: 0 })
  page.on("framenavigated", (f) => {
    if (f === page.mainFrame()) s.last = Date.now()
  })
  const app = (r) =>
    ["fetch", "xhr", "document"].includes(r.resourceType()) &&
    r.frame() === page.mainFrame()
  page.on("request", (r) => {
    if (!app(r)) return
    s.inflight++
    s.last = Date.now()
  })
  for (const ev of ["requestfinished", "requestfailed"])
    page.on(ev, (r) => {
      if (!app(r)) return
      s.inflight = Math.max(0, s.inflight - 1)
      s.last = Date.now()
    })
  return page
}
/**
 * 앱 요청 · 옮김이 조용해질 때까지 — 문서 전체를 검사하기(axe) 전에(tests/axe.mjs axeViolations · check:test-waits ㉒).
 * 자동 제출 뒤 새로고침(router.refresh)이 머리를 다시 그리는 동안 Next 스트리밍 메타데이터의 <title>이 잠깐 빠진다
 * (https://nextjs.org/docs/app/api-reference/functions/generate-metadata#streaming-metadata — 화면 결함이 아니라 검사하는 때).
 * 그 틈에 검사한 axe가 document-title로 실패이었다(check:a11y 2026-11-28 · 12-03 → 03d6054 · 컴포넌트 테스트 frame-3a 상태 success 게이트 a296a2a).
 * 마지막 옮김 · 앱 요청 뒤 QUIET_MS 조용하고 걸린 앱 요청이 없을 때까지 · 최대 QUIET_MAX_MS. 이미 조용하면 곧바로 돌아온다(쉼이 아니다)
 */
export async function appQuiet(page) {
  const s = trackApp(page).__kuiApp
  const until = Date.now() + QUIET_MAX_MS
  while (
    Date.now() < until &&
    (s.inflight > 0 || Date.now() - s.last < QUIET_MS)
  )
    await new Promise((r) => setTimeout(r, 50))
}
/**
 * 스크린 리더가 읽는 글 — 시각적으로 숨긴 텍스트(.kui-sr-only) 경계를 공백으로 센다(앞뒤 공백 의사 요소 · SrGap — 결정 174 A). locator.evaluate(srText)로 호출한다.
 * 날 textContent에는 의사 요소 공백이 없어 「신청자 정보완료」, innerText는 절대 위치 시각적으로 숨긴 텍스트를 블록으로 보고 줄바꿈을 끼운다(「결과\n 31건」) —
 * 띄어쓰기를 검사하는 테스트는 이것으로(stepper · filter-chips가 d154dd6 뒤 날 글 읽기로 실패 · 2026-12-10)
 */
export function srText(el) {
  const c = el.cloneNode(true)
  for (const s of c.querySelectorAll(".kui-sr-only")) {
    s.before(" ")
    s.after(" ")
  }
  return c.textContent.replace(/\s+/g, " ").trim()
}
/**
 * Playwright waitForURL의 맞춤을 주어진 주소에 — 정규식 · 함수(URL을 받음) · glob 글(** = 아무 글 · * = / 밖 글 · 나머지는 글자 그대로)
 * (https://playwright.dev/docs/api/class-page#page-wait-for-url) · 글은 앞뒤를 묶는다
 */
export function urlMatches(match, href) {
  if (match instanceof RegExp) {
    match.lastIndex = 0
    return match.test(href)
  }
  if (typeof match === "function") return Boolean(match(new URL(href)))
  const glob = String(match)
  let re = ""
  for (let i = 0; i < glob.length; i++) {
    const c = glob[i]
    if (c === "*" && glob[i + 1] === "*") {
      re += ".*"
      i++
    } else if (c === "*") re += "[^/]*"
    else re += c.replace(/[.+?^${}()|[\]\\]/g, "\\$&")
  }
  return new RegExp(`^${re}$`).test(href)
}
export function guardPage(page) {
  if (page.__kuiGuard) return page
  page.__kuiGuard = true
  trackApp(page)
  const rawSize = page.setViewportSize.bind(page)
  page.setViewportSize = async (size) => {
    await rawSize(size)
    await resizeSettled(page)
  }
  // 페이지를 연(goto · reload) 뒤 주 템플릿의 이동 수 — 아직 한 번도 옮기지 않았는데 기다릴 주소가 이미 맞으면 그 기다림은 빈 것
  page.__kuiNav = 0
  page.__kuiBase = 0
  page.on("framenavigated", (f) => {
    if (f === page.mainFrame()) page.__kuiNav++
  })
  for (const name of ["goto", "reload"]) {
    const raw = page[name].bind(page)
    page[name] = async (...a) => {
      const r = await raw(...a)
      page.__kuiBase = page.__kuiNav
      page.__kuiStep = page.url()
      return r
    }
  }
  // 앞 단계 주소(페이지를 연 때 · 앞 waitForURL이 끝난 때) — 기다릴 주소가 이것과 맞으면 클릭 앞뒤를 가르지 못한다(늘 실패).
  //   이동 사건이 오는 때와 무관하다 — 옛 패턴(이동 수만 봄)은 사건이 늦은 엔진에서만 실패라 흔들렸다
  //   (firefox card UC-55-09 — 데모 링크가 지금 페이지 /parts/banner · 같은 테스트 20회 중 9 실패 · chromium · webkit 0 — 2026-12-10)
  const rawUrl = page.waitForURL.bind(page)
  page.waitForURL = async (url, opts = {}) => {
    if (page.__kuiStep && urlMatches(url, page.__kuiStep))
      throw new Fail(
        `waitForURL(${String(url)}) — 앞 단계 주소 ${page.__kuiStep}에 이미 맞아 누름 · 보내기 앞뒤를 가르지 못한다(데모 링크를 다른 주소로 · 바뀐 값을 고르는 식으로)`
      )
    if (page.__kuiNav === page.__kuiBase) {
      // 지금 주소가 맞는지 — Playwright의 맞춤(glob · 정규식 · 함수)을 그대로 쓴다: 맞으면 곧바로 돌아오고, 아니면 1ms에 끝남
      const already = await rawUrl(url, {
        timeout: NOW_MS,
        waitUntil: "commit",
      }).then(
        () => true,
        () => false
      )
      // 탐침도 1ms를 기다리므로 그 사이 진짜 이동(누른 뒤 늦게 온 사건)이 탐침을 풀 수 있다 — 이동 수가 그대로일 때만 빈 기다림.
      // Playwright 클라이언트는 주 템플릿 이동을 framenavigated(세는 곳)로 먼저 내보낸 뒤 기다림을 푼다(패턴: 누른 뒤 사건이 늦게 와 거짓 실패 1/1470 · 2026-12-08)
      if (already && page.__kuiNav === page.__kuiBase)
        throw new Fail(
          `waitForURL(${String(url)}) — 페이지를 연 뒤 아직 옮기지 않았는데 지금 주소 ${page.url()}가 이미 맞아 기다림이 아무것도 검사하지 않는다(바뀐 값을 고르는 식으로)`
        )
    }
    const r = await rawUrl(url, opts)
    page.__kuiStep = page.url()
    return r
  }
  return page
}
/** 하이드레이션 후 + 그 요소가 React 것일 때까지(하이드레이션 후 늦게 그려지는 요소 — 다이얼로그 안 · 옮겨 간 화면) */
export const hydratedEl = async (page, sel, timeout = WAIT_MS) => {
  await hydratedPage(page, timeout)
  await page.waitForFunction(
    (s) => {
      const el = document.querySelector(s)
      return Boolean(
        el && Object.keys(el).some((k) => k.startsWith("__reactProps"))
      )
    },
    sel,
    { timeout }
  )
}
/**
 * 앱이 미룬 포커스 이동이 끝날 때까지 — 키보드로 치기 전에(t.type · typeInto · 판정 표 침 · 키). check:test-waits ⑭가 직접 치기를 막는다.
 * 앱 · 컴포넌트는 포커스를 setTimeout(0) · requestAnimationFrame(두 겹까지)으로 미룬다(focusFirstError · refocus · Alert · segment-field).
 * 그 전에 치기 시작하면 치는 도중 포커스가 첫 세그먼트로 돌아가 글이 갈린다(stats-toolbar/시1 끝 필드 「1125.11.26」 — 부하에서 1번 ·
 * 데모 기록: 낸 때 1055ms → 치기 시작 1081 → 데모의 포커스 1105. 포커스를 한 프레임 늦춘 주입 20번에 2번 실패 2026-12-03).
 * 브라우저 안에서 setTimeout 0 → rAF → rAF를 기다리면 그 앞에 걸린 콜백이 차례상 먼저 돈다 — 실제 시간을 세지 않는다(부하로 프레임이 늦어도
 * 차례는 같다). 심은 시계(page.clock)가 흐르는 동안(install · setFixedTime — 페이지의 타이머 · rAF가 가짜여도 흐름)도 같은 가짜 타이머 차례라 같다.
 * 테스트가 시계를 멈췄으면(pauseAt 뒤 resume 전) 앱의 미룬 일도 시계를 옮길 때만 돈다 — 그때는 기다리지 않는다(기다리면 멈춘 시계에 걸려 끝나지 않음).
 * 하이드레이션 전(React 키가 없음)에도 프레임을 기다리지 않는다 — 앱 코드가 돌지 않고, 웹킷은 그동안 rAF를 돌리지 않을 수 있다.
 * 근거: 키는 그때 포커스 있는 요소로 간다 — 치기 전에 포커스가 자리 잡아야 한다(Playwright 입력 안내 「pressSequentially」 · toBeFocused)
 */
export const focusSettled = (page) => {
  if (clockHeld(page)) return
  return page
    .evaluate(
      () =>
        new Promise((done) => {
          // 하이드레이션 전(React가 아직 손대지 않음)에는 앱 코드가 돌지 않아 미룬 포커스도 없다 — 프레임을 기다리지 않는다.
          // 웹킷은 스크립트를 붙잡아 둔 동안 프레임을 돌리지 않아 rAF가 오지 않는다(캔버스 보기 헤더에서 측정 — otp-field 「하이드레이션 전에 친 번호」 멈춤 2026-12-03)
          const el = document.querySelector("main") ?? document.body
          const live = Object.keys(el ?? {}).some((k) =>
            k.startsWith("__react")
          )
          setTimeout(() =>
            live
              ? requestAnimationFrame(() => requestAnimationFrame(() => done()))
              : done()
          )
        })
    )
    .catch((e) => {
      // 치기 직전에 페이지가 바뀌는 중(앞 동작의 이동) — 기다릴 페이지가 없다
      if (!/context was destroyed|navigation/i.test(String(e?.message))) throw e
    })
}

/**
 * 테스트가 시계를 멈췄나 — 시계는 컨텍스트(BrowserContext)마다 하나라 컨텍스트에 적는다. tools()가 page.clock의 pauseAt · resume · install을 감싸
 * 멈춤(pauseAt) · 흐름(resume · install)을 적는다(runFor · fastForward · setSystemTime · setFixedTime은 멈춤 여부를 바꾸지 않는다 — Playwright Clock)
 */
const HELD = Symbol("kui-clock-held")
const clockHeld = (page) => Boolean(page.context()[HELD])
const watchClock = (page) => {
  const ctx = page.context()
  const clock = page.clock
  if (clock[HELD] !== undefined) return
  clock[HELD] = true
  for (const [name, held] of [
    ["pauseAt", true],
    ["resume", false],
    ["install", false],
  ]) {
    const real = clock[name].bind(clock)
    clock[name] = async (...args) => {
      const r = await real(...args)
      ctx[HELD] = held
      return r
    }
  }
}

/**
 * 빠르게 두 번 클릭(더블클릭 — 두 번째 클릭은 clickCount 2) · 두 번째 클릭은 그 요소가 모션을 마친 위치로.
 * Playwright dblclick은 첫 클릭의 위치에 두 번 누른다 — 두 클릭 사이 실제 시간이 기계 빠르기를 따라(맥 몇 ms · 부하 걸린 리눅스 300-1,000ms)
 * 그 사이 첫 클릭이 건 모션(81 접기 버튼이 너비 전환 200ms를 따라 옮겨 감)이 진행되면 두 번째 클릭이 옆 것(이동 경로 ol)에 닿았다
 * (2026-12-03 리눅스 기계 side-nav/동1 · 맥 Docker 리눅스 CPU 1 · 동시 4에서 12번 중 3번). 움직이는 중의 위치를 읽어 누르는 것도 읽고 누르는 사이에
 * 더 움직여 빗나간다(같은 조건 12번 중 9번). 그래서 첫 클릭 뒤 문서의 CSS 전환을 끝 값으로 보내고(Web Animations finish — 무한 반복인
 * keyframes는 건드리지 않음) 요소가 멈춘 위치를 누른다 — 기계 빠르기와 상관없이 두 클릭이 같은 요소에 간다.
 * 누를 수 있을 때까지는 dblclick과 같이 기다린다(trial). 요소가 사라졌거나 상자가 비면 첫 위치에. 지연 주입: DOUBLE_GAP=ms(두 클릭 사이)
 */
export async function pressTwice(page, locator, { force = false } = {}) {
  await locator.click({ trial: true, force, timeout: WAIT_MS })
  const h = await locator.elementHandle({ timeout: WAIT_MS })
  const at = () =>
    h
      .evaluate((e) => {
        if (!e.isConnected) return null
        const r = e.getBoundingClientRect()
        return r.width && r.height
          ? [r.x + r.width / 2, r.y + r.height / 2]
          : null
      })
      .catch(() => null)
  const first = await at()
  if (!first) throw new Error("두 번 누름 — 누를 요소의 상자가 없음")
  const press = async ([x, y], clickCount) => {
    await page.mouse.move(x, y)
    await page.mouse.down({ clickCount })
    await page.mouse.up({ clickCount })
  }
  await press(first, 1)
  const gap = Number(process.env.DOUBLE_GAP ?? 0)
  if (gap) await new Promise((r) => setTimeout(r, gap))
  await page
    .evaluate(() => {
      // 첫 클릭이 바꾼 형태의 전환을 지금 만든다(스타일 계산) — 그리고 끝 값으로
      document.documentElement.getBoundingClientRect()
      for (const a of document.getAnimations())
        if (a instanceof CSSTransition && a.playState === "running") a.finish()
    })
    .catch(() => {})
  // 멈춘 위치 — 전환 밖의 모션(첫 클릭이 건 부드러운 스크롤 — 78 바로가기)은 끝 값으로 보낼 수 없어, 두 번 측정한 위치가 같을 때까지
  // (40ms 사이 · 2초까지) 기다린다. 움직이는 중의 위치를 쫓으면 읽고 누르는 사이에 더 움직여 옆 링크에 닿았다(anchor-nav/동1 기록 +2 · 맥 동시 2)
  let at2 = await at()
  for (const end = Date.now() + 2000; at2 && Date.now() < end;) {
    await new Promise((r) => setTimeout(r, 40))
    const next = await at()
    if (
      next &&
      Math.abs(next[0] - at2[0]) < 0.5 &&
      Math.abs(next[1] - at2[1]) < 0.5
    )
      break
    at2 = next
  }
  // 멈춘 위치가 화면 밖(첫 클릭이 그 요소를 스크롤로 밀어냄)이면 첫 위치에 — 사람의 빠른 두 번째 클릭도, Playwright dblclick도 그 위치를 누른다
  const vp = page.viewportSize()
  const inView =
    at2 &&
    (!vp ||
      (at2[0] >= 0 && at2[1] >= 0 && at2[0] < vp.width && at2[1] < vp.height))
  await press(inView ? at2 : first, 2)
  await h.dispose().catch(() => {})
}

/** 그 요소에 글을 한 자씩 친다 — 앱이 미룬 포커스 이동이 끝난 뒤(focusSettled). 판정 표 「침」 */
export async function typeInto(page, locator, text) {
  await focusSettled(page)
  return locator.pressSequentially(text)
}

/** React가 아직 손대지 않음(스크립트를 붙잡아 둔 동안 — 「하이드레이션 전」 단언) */
export const untouched = (page) =>
  page.evaluate(
    () =>
      !Object.keys(document.querySelector("main") ?? {}).some((k) =>
        k.startsWith("__react")
      )
  )

/**
 * 토스트(64 Toast)의 남은 시간을 테스트가 쥔다 — 토스트 수명은 setTimeout이 아니라 남은 시간 바의 Web Animation이라
 * (components/notice/Toaster.tsx Timer — onfinish가 닫는다) page.clock(t.openHeld) 밖이다. 실제 시간(t.wait)으로 「아직 · 이미」를 검사하면
 * 부하에서 테스트 쪽 시간이 늘어 3초를 넘긴다(옛 패턴 SLOWMO=1000 · 바 10배속 탐침에서 실패 2026-12-02).
 * 쥐면 바 모션의 재생 속도를 0으로 둔다(playbackRate 0 — playState는 그대로라 컴포넌트 스스로의 멈춤 · 이어 감(pause · play)이 그대로 보인다).
 * 쥔 뒤 새로 뜨는 토스트도 쥔다(페이지의 Element.animate를 감싼다 — 새로 열면 다시 쥔다). 근거: Web Animations playbackRate · currentTime ·
 * finish(https://developer.mozilla.org/en-US/docs/Web/API/Animation)
 */
const TOAST_TIMER = '[data-slot="toast-timer"]'
const holdToastsInPage = (sel) => {
  const isTimer = (a) => a.effect?.target?.matches?.(sel)
  if (!window.__kuiToastHeld) {
    window.__kuiToastHeld = true
    window.__kuiToastNow = 0
    const real = Element.prototype.animate
    Element.prototype.animate = function (...args) {
      const a = real.apply(this, args)
      if (this.matches?.(sel)) a.playbackRate = 0
      return a
    }
  }
  for (const a of document.getAnimations())
    if (isTimer(a) && a.playState !== "finished") a.playbackRate = 0
}
/** 쥔 바를 ms 옮긴다 — 컴포넌트가 멈추지 않은(running) 것만. 끝에 닿은 것은 속도를 되돌려 끝낸다(onfinish가 닫는다). 쥔 시각(__kuiToastNow)을 돌려준다 */
const tickToastsInPage = ([sel, ms]) => {
  window.__kuiToastNow += ms
  for (const a of document.getAnimations()) {
    if (!a.effect?.target?.matches?.(sel) || a.playState !== "running") continue
    const at = Number(a.currentTime) + ms
    if (at >= a.effect.getComputedTiming().endTime) {
      a.playbackRate = 1
      a.finish()
    } else a.currentTime = at
  }
  return window.__kuiToastNow
}

/** 화면 하나 — 컴포넌트 페이지(/parts/<slug>)를 연다. 샘플 화면 테스트(tests/screens)은 path(그 화면의 주소)를 준다 */
export function tools({ page, engine, base, slug, path }) {
  watchClock(page)
  guardPage(page)
  const at = path ?? `/parts/${slug}`
  const open = async (query = {}) => {
    // 화면 주소에 이미 있는 값은 query가 오버라이드한다
    const u = new URL(at, "http://x")
    for (const [k, v] of Object.entries(query)) u.searchParams.set(k, v)
    await page.goto(`${base}${u.pathname}${u.search}`, {
      waitUntil: "load",
    })
    await page.evaluate(() => document.fonts.ready)
    // 하이드레이션 후(커밋 · 효과까지) — 테스트마다 같은 위치에서 시작한다
    await hydratedPage(page)
    // ResizeObserver(observeSize)가 첫 측정으로 건 다시 그림까지 — 측정한 너비에서 나온 값(SplitPane aria-valuemin · max 등)을 하이드레이션 직후 한 번 읽으면
    // 느린 기계에서 측정 전 기본값을 읽는다(split-pane UC-94-09 「범위」 webkit · 주입 LATE_RENDER=200 옛 패턴 6/6 실패 · 2026-12-06 · check:test-waits ㉔).
    // 모션(처음 그림의 차오름 등)은 세지 않는다 — 열기가 모션 끝을 기다리면 처음 그림을 늦춰 검사하는 테스트가 막힌다(meter · ㉔)
    await resizeSettled(page, WAIT_MS, { moving: "skip" })
  }
  const css = (s) => (s.startsWith("@") ? `[data-testid="${s.slice(1)}"]` : s)
  const $ = (s) => page.locator(css(s)).first()
  /** 고르개 글(「@아이디」 · CSS · 「:focus」 = 포커스 있는 것)이나 Locator에서 settleInPage를 돈다 */
  const settle = (target, o) =>
    target && typeof target === "object"
      ? target.evaluate(settleInPage, o, { timeout: o.timeout + 1000 })
      : page.evaluate(settleInPage, {
          ...o,
          q:
            target == null
              ? null
              : target === ":focus"
                ? ":focus"
                : css(target),
        })
  const what = (target) =>
    target && typeof target === "object" ? String(target) : (target ?? "문서")
  /**
   * 상자가 비지 않고(empty: true면 비어도 됨) 프레임 frames(기본 2) 동안 같으며, 그 요소나 감싼 것에 도는 모션이 없을 때의 위치(화면 기준).
   * 들어오는 모션(다이얼로그 · 드로어 · 툴팁 · 메뉴 패널 · 바)의 첫 프레임 값을 「다 들어온 값」으로 측정하지 않게 한다.
   * 파이어폭스는 scaleY(0)인 막대의 상자를 svg 원점의 0×0으로 준다(측정 2026-11-29 · chart-bars) — 그래서 「비지 않음」이 기본.
   * 파이어폭스는 셀 포커스의 스크롤을 다음 프레임에 한다 — 포커스 뒤에는 frames 3
   */
  const box = (target, { timeout = WAIT_MS, frames = 2, empty = false } = {}) =>
    settle(target, { kind: "box", timeout, frames, empty, what: what(target) })
  return {
    page,
    engine,
    base,
    $,
    ok,
    eq,
    near,
    box,
    /**
     * 멈춘 상자(t.box와 같은 판정)의 너비 · 높이만 — 「크기 · 너비 그대로」 단언은 이것으로 비교한다(check:test-waits ㉚).
     * 화면 기준 위치(x · y)는 키보드 포커스 · hover가 건 스크롤이 부하에서 몇 프레임 뒤에 와 바뀐다 — 크기 단언이 위치까지 비교하면 흔들린다
     * (filter 포커스 링 webkit 「항목 크기 그대로」 y 856 ≠ 466 · 2026-12-02 · 12-18 — 프레임 3 기다림으로도 남음)
     */
    /** 잰 상자(t.rect · t.box 값)의 너비 · 높이만 — t.size와 비교할 앞 값 */
    sizeOf: (b) => ({ w: b.w ?? b.width, h: b.h ?? b.height }),
    size: async (target, opts) => {
      // 옵션이 있으면 t.box(멈출 때까지) · 없으면 t.rect처럼 바로 읽는다 — 기다리는 방식은 바꾸지 않고 비교만 크기로
      const b = opts
        ? await box(target, opts)
        : await $(target).evaluate((el) => el.getBoundingClientRect().toJSON())
      return { w: b.w ?? b.width, h: b.h ?? b.height }
    },
    /** 빠르게 두 번 클릭 — 두 번째 클릭은 요소의 지금 위치로(pressTwice · check:test-waits ⑯) */
    dbl: (locator, o) => pressTwice(page, locator, o),
    /** 포커스 있는 요소에 글을 친다(keyboard.type) — 앱이 미룬 포커스 이동이 끝난 뒤(focusSettled · check:test-waits ⑭) */
    type: async (text, opts) => {
      await focusSettled(page)
      return page.keyboard.type(text, opts)
    },
    /**
     * 그 요소(와 감싼 것)의 모션이 끝나고 위치가 프레임 frames(기본 2) 동안 같을 때까지 — 시각을 세지 않는다(부하에서 움직이는 중에 측정하던 불안정).
     * t.box와 같은 판정에 상자가 비어도 된다. 「:focus」는 포커스 있는 것(Tab 뒤 브라우저 · 웹킷 보정의 밀기가 끝날 때까지)
     */
    still: async (target, opts = {}) => {
      await box(target, { ...opts, empty: true })
    },
    /**
     * 화면에 들어온 뒤 거는 일(IntersectionObserver — 차트 들어옴 모션 useEnter · threshold 0.3)이 끝난 뒤 — 스크롤해 넣고, 같은 요소를 같은 임계값으로
     * 보는 관찰자의 알림을 받은 뒤(알림은 한 일감 안에서 만든 차례대로 — 컴포넌트의 관찰자가 먼저 돎) 모션이 끝나고 위치가 멈출 때까지.
     * scrollIntoViewIfNeeded 뒤 「도는 모션 없음」만 보면 알림이 아직 안 와 모션이 시작 전이다(근거: IntersectionObserver 알림은
     * 그림 갱신 단계에서 계산하고 일감으로 늦게 옴 — https://bugzilla.mozilla.org/show_bug.cgi?id=1608931 · W3C IntersectionObserver
     * 「queue an intersection observer task」). check:test-waits ⑫가 차트 테스트의 위치 읽기 앞에 이것을 요구한다
     */
    entered: async (target, { threshold = 0.3 } = {}) => {
      const loc = typeof target === "string" ? $(target) : target
      await loc.scrollIntoViewIfNeeded()
      await loc.evaluate(
        (el, th) =>
          new Promise((done) => {
            // 알림 뒤 그 요소 안(감싼 그림 레이어 포함)의 모션이 다 끝날 때까지 프레임마다 본다
            const quiet = () =>
              el
                .getAnimations({ subtree: true })
                .every((a) => a.playState !== "running")
                ? done()
                : requestAnimationFrame(quiet)
            const io = new IntersectionObserver(
              ([e]) => {
                if (!e.isIntersecting) return
                io.disconnect()
                requestAnimationFrame(quiet)
              },
              { threshold: th }
            )
            io.observe(el)
          }),
        threshold
      )
      await box(loc, { empty: true })
    },
    /** 프레임 n개가 지날 때까지(기본 2) — 「다음 프레임에 하는 일」 뒤에 */
    frames: (n = 2) =>
      settle(null, {
        kind: "frames",
        timeout: WAIT_MS,
        frames: n,
        what: "템플릿",
      }),
    /**
     * 브라우저가 스스로 거는 스크롤(선택 · 포커스 · 붙임 · 부드러운 굴림)이 끝난 뒤의 { top, left } — 프레임 frames(기본 2) 동안 같을 때.
     * target이 없으면 문서. 파이어폭스는 select() 뒤 다음 프레임에 선택 끝을 보이게 굴린다(잼 2026-11-29 · text-area UC-14-05)
     */
    settledScroll: (target, { timeout = WAIT_MS, frames = 2 } = {}) =>
      settle(target, { kind: "scroll", timeout, frames, what: what(target) }),
    /**
     * 문서를 y로 내리고(y가 null이면 내리지 않고) 스크롤 · 헤더가 멈출 때까지 — 헤더(80)가 줄어드는 모션(0.2초 — 그동안 아래 내용이 16 올라감)이
     * 끝나고 문서 스크롤이 프레임 frames 동안 같을 때. scrolled가 참 · 거짓이면 헤더의 얇아짐 표시가 그렇게 될 때까지도.
     * 움직이는 동안 누르면 Playwright가 「자리 안 정함」으로 다시 시도하며 문서를 맨 위로 굴린다(부하에서 측정)
     */
    scrolledTo: async (y, { scrolled, timeout = WAIT_MS, frames = 2 } = {}) => {
      if (y != null) await page.evaluate((v) => window.scrollTo(0, v), y)
      return settle(null, {
        kind: "page",
        scrolled,
        timeout,
        frames,
        what: `스크롤 ${y ?? "그대로"}`,
      })
    },
    open,
    /**
     * 앱 시계를 테스트가 쥐고 연다 — 열기 전에 심고(page.clock.install) 하이드레이션 후 멈춘다(pauseAt 한 시간 뒤). 그 뒤 앱의 타이머
     * (setTimeout · setInterval · Date · requestAnimationFrame)는 t.tick(ms)로만 간다. 앱 타이머의 앞 · 뒤(툴팁 지연 200 · 저장 흉내 500 ·
     * 디바운스 300)를 실제 시간(t.wait)으로 검사하면 부하에서 테스트 쪽 시간이 늘어 경계를 넘는다(tooltip 「200 앞」 · 판정 quantity-field/동1 2026-12-01).
     * 근거: Playwright Clock(https://playwright.dev/docs/clock) — 「pauseAt 뒤에는 runFor · fastForward를 부르기 전에 타이머가 돌지 않는다」.
     * CSS 모션(전환 · 키프레임 · Web Animations)은 이 시계 밖이다 — 그 끝은 t.still · settle로 기다린다. 테스트 도구의 기다림(t.box 등)은 진짜 프레임으로 돈다
     */
    openHeld: async (query = {}, time = CLOCK_T0) => {
      await page.clock.install({ time: new Date(time) })
      await open(query)
      await page.clock.pauseAt(new Date(Date.parse(time) + 3_600_000))
    },
    /** 쥔 시계를 ms만큼 옮긴다(그 사이 타이머가 차례로 돈다 — page.clock.runFor) */
    tick: (ms) => clockRun(page, ms),
    /** 토스트 바 시계를 쥔다(holdToastsInPage) — 연 뒤 · 띄우기 전에 */
    holdToasts: () => page.evaluate(holdToastsInPage, TOAST_TIMER),
    /** 쥔 토스트 바를 ms 옮긴다(tickToastsInPage) — 닫힘(onfinish 뒤 setTimeout 0 · 나가는 모션)은 조건으로 기다린다 */
    toastTick: (ms) => page.evaluate(tickToastsInPage, [TOAST_TIMER, ms]),
    hydrated: (timeout) => hydratedPage(page, timeout),
    rect: async (s) => {
      const r = await $(s).evaluate((el) => {
        const b = el.getBoundingClientRect()
        return {
          x: b.x,
          y: b.y,
          w: b.width,
          h: b.height,
          right: b.right,
          bottom: b.bottom,
        }
      })
      return r
    },
    css: (s, prop, pseudo) =>
      $(s).evaluate(
        (el, [p, ps]) => getComputedStyle(el, ps).getPropertyValue(p),
        [prop, pseudo ?? null]
      ),
    /** 역할 색의 실제 값(rgb) — 컴포넌트가 놓인 위치에서 */
    token: (s, name) =>
      $(s).evaluate((el, n) => {
        const d = document.createElement("i")
        d.style.color = `var(--${n})`
        el.append(d)
        const v = getComputedStyle(d).color
        d.remove()
        return v
      }, name),
    /** 접근 가능한 이름 · 역할 · 설명 */
    aria: (s) => $(s).ariaSnapshot(),
    focused: () =>
      page.evaluate(
        () =>
          document.activeElement?.getAttribute("data-testid") ??
          document.activeElement?.textContent?.trim().slice(0, 40) ??
          ""
      ),
    overflow: () =>
      page.evaluate(
        () =>
          document.documentElement.scrollWidth -
          document.documentElement.clientWidth
      ),
    wait: (ms) => page.waitForTimeout(ms),
  }
}

/** WCAG 상대 휘도 대비 — 계산된 색 rgb(...) 둘(알파는 보지 않음 · 불투명 색끼리) */

/**
 * 88 Avatar의 그려진 첫 글자 — 첫 글자는 DOM 글이 아니라 CSS 생성 글(::before content: attr(data-initial))이다(이름 = 보이는 글 · axe label-content-name-mismatch).
 * innerText · textContent · allTextContents로 읽으면 ""가 나온다 — 첫 글자는 이 도우미로 읽는다(check:test-waits ㉜). locator는 [data-slot="avatar"] 여럿이어도 됨
 */
export const avatarInitials = (locator) =>
  locator.evaluateAll((els) =>
    els.map((el) => {
      const f = el.querySelector("[data-initial]")
      if (!f) return ""
      const c = getComputedStyle(f, "::before").content
      return c === "none" ? "" : c.replace(/^"|"$/g, "")
    })
  )

export const contrast = (a, b) => {
  const lum = (c) => {
    const [r, g, bl] = c
      .match(/[\d.]+/g)
      .slice(0, 3)
      .map((x) => Number(x) / 255)
      .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl
  }
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p)
  return (x + 0.05) / (y + 0.05)
}
