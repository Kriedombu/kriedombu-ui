// 시스템 검사 8 — 선명한 색의 면적과 위치(W1-첫일 3절 11 · 00-공통 4 · 05 60-6 · 05 50-1 · 2 · 01-테마 열린 것 「화면 사진으로 면적(선명한 색의 비율)을
//   재는 것은 W1」 · docs/팔레트.md 「근거 없음: 면적 비」)
// 선명한 역할 = 강조 · 뜻 채움: action · action-hover · accent · accent-hover · danger · danger-fill · danger-fill-hover · success · warning
//   (보조 서피스 *-soft · 글 · 선 · 포커스 링은 바탕이 아니라 뺌. 다크의 action은 채도가 낮아도 역할로 계산)
// 데모 앱의 페이지마다 —
//   가. 위치 — 웹 테마 · 라이트 · 1280 · 촘촘에서, 배경색(::before · ::after 포함)이나 SVG 채움이 그 요소 컨텍스트의 선명한 역할 값과 같은 요소가
//       PLACES(00-공통 4 · 05의 위치)의 컴포넌트 슬롯(data-slot) 안인가. 아니면 위반
//   나. 면적 — 네 테마(웹 · 어드민 × 라이트 · 다크) · 1280에서 글을 투명하게 한 전체 페이지 사진의 화소 가운데 선명한 역할 색(±2)의 비율.
//       임계값 AREA_MAX(기본 아래 값)를 넘으면 위반. **임계값은 명세에 근거가 없어 만든 쪽이 측정한 값으로 제안한 것 — 사람이 정할 것**
// 환경: ONLY=slug,… · AREA_MAX(%) · KUI_BASE · ACCENT_DUMP=1(위치 밖 요소를 모두 보임)
import { chromium } from "playwright"

import {
  closeWithin,
  failLine,
  runUnit,
  unitLimit,
} from "./lib/line-timeout.mjs"
import { startServer } from "./lib/server.mjs"
import { openReady, setLook } from "../tests/lib.mjs"

const VIVID = [
  "action",
  "action-hover",
  "accent",
  "accent-hover",
  "danger",
  "danger-fill",
  "danger-fill-hover",
  "success",
  "warning",
]
// 위치 — 요소가 slots 가운데 하나의 안이고(cls가 있으면 요소 클래스도 맞고, roles가 있으면 그 역할만) tier "공통"은 00-공통 4 · 05가 근거,
//   "컴포넌트 명세"는 컴포넌트 명세 줄만 근거라 05(00-공통 4의 목록)에 더할 줄이 필요한 것
const ACCENT = ["action", "action-hover", "accent", "accent-hover"]
const PLACES = [
  {
    place: "primary 버튼 · 위험 버튼",
    tier: "공통",
    basis: "00-공통 4 「primary 버튼」 · 01-테마 2 `danger-fill`(삭제 버튼)",
    // 어느 컴포넌트 안이든 solid 버튼 variant — HeroUI variant 클래스(컴포넌트가 직접 감싼 HeroUI Button) 또는 1 · 2의 data-variant="primary"(ButtonLink 포함)
    slots: null,
    test: (f) =>
      /\bbutton--(primary|danger)\b/.test(f.cls) ||
      (/\bkui-button\b/.test(f.cls) && f.variant === "primary"),
  },
  {
    place: "체크 · 라디오 · 스위치 · 선택 칸 표시 · 목록 앞 체크",
    tier: "공통",
    basis: "00-공통 4 · 05 10-17 · 05 60-6 · 10:496",
    slots: [
      "checkbox",
      "checkbox-group",
      "radio-group",
      "switch",
      "choice-card",
    ],
    roles: ACCENT,
  },
  {
    place: "체크 · 라디오 오류 네모",
    tier: "컴포넌트 명세",
    basis: "10:436 「오류 선과 네모 danger」",
    slots: ["checkbox", "checkbox-group", "radio-group"],
    roles: ["danger", "danger-fill"],
  },
  {
    place: "수 배지",
    tier: "공통",
    basis: "00-공통 4 · 05 50-1 · 2",
    slots: ["count-badge"],
  },
  {
    place: "진행 바 · 미터",
    tier: "공통",
    basis: "00-공통 4 · 05 50-1 · 2 「72 · 73 채움」(73 tone은 시맨틱 색)",
    slots: ["progress-bar", "meter", "busy-note"],
  },
  {
    place: "슬라이더",
    tier: "공통",
    basis: "00-공통 4 · 05 20-9 「슬라이더 채움 강조」",
    slots: ["slider"],
  },
  {
    place: "막대 · 영역 · 도넛 · 축 막대 · 간트 차트",
    tier: "공통",
    basis:
      "00-공통 4 「막대 차트」 · 05 40-9 · 16 · 05 「40」 34 · 40 99-2 Gantt 「진행만큼 tone 채움」(결정 226 — 축 막대와 같은 tone)",
    slots: [
      "bars",
      "chart-legend",
      "donut-chart",
      "area-chart",
      "chart-dot",
      "radar-chart",
      "axis-bars",
      "gantt",
    ],
  },
  {
    place: "이력의 점",
    tier: "공통",
    basis: "00-공통 4 · 05 30-2 · 60-6",
    slots: ["timeline"],
    cls: /\bkui-timeline-dot\b/,
  },
  {
    place: "배너 바탕",
    tier: "공통",
    basis: "00-공통 4 · 05 40-4",
    slots: ["banner"],
  },
  {
    place: "토스트 남은 시간 바",
    tier: "공통",
    basis: "05 50-1 · 2",
    slots: ["toast-timer", "toast"],
  },
  {
    place: "찜 하트",
    tier: "공통",
    basis: "00-공통 4 「찜 하트」",
    slots: ["save-toggle", "save-toggle-button"],
  },
  {
    place: "단계 오류 바",
    tier: "컴포넌트 명세",
    basis: "60:135 「error 막대 --danger」",
    slots: ["stepper"],
    roles: ["danger", "danger-fill"],
  },
  {
    place: "페이지 번호 지금 페이지 채움",
    tier: "컴포넌트 명세",
    basis:
      "30 41 상태 「지금 페이지 = 강조색 채움 바탕 accent」 — 11A 「강조색 채움 금지」의 예외(W2 판정 10 · 사용자가 짚어 고름)",
    slots: ["pagination"],
    cls: /\bkui-pager-link\b/,
    roles: ACCENT,
  },
  {
    place: "사이드 내비게이션 지금 위치 밴드",
    tier: "컴포넌트 명세",
    basis: "60 81 상태 「판 왼쪽 끝 2px --accent 밴드」",
    slots: ["side-nav"],
    cls: /\bkui-side-item\b/,
  },
]
// 면적 임계값 — 명세에 근거 없음. docs/팔레트.md W0 실측(1280 라이트 · 데모 밴드 뺌) 웹 4.4% · 어드민 0.9%와 이 검사의 컴포넌트 페이지 최대(배너 8.04%)를 보고
//   만든 쪽이 제안하는 값 [사람이 정할 것]
const AREA_MAX = Number(process.env.AREA_MAX ?? 10)

// 시간 제한 단위 = 한 페이지(/parts/<slug> — 위치 한 번 + 네 테마 페이지 전체 사진 · 화소 계산). 상한 = 60초 — 2026-12-01 측정한 가장 긴 페이지 2.1초(/parts/button)의 약 29배. 긴 페이지는 전체 페이지 사진 넷이 커지므로 넉넉히 · LINE_TIMEOUT_MS로 오버라이드
const LIMIT = unitLimit(60_000)
const only = process.env.ONLY?.split(",").filter(Boolean)
const server = process.env.KUI_BASE
  ? { base: process.env.KUI_BASE, stop() {} }
  : await startServer("ACCENT_PORT")
const bad = []
const areas = []
const offPlace = new Map()
const usedPlaces = new Set()
try {
  const browser = await chromium.launch()
  const all = await runUnit("목차", LIMIT, async (own) => {
    const home = own(await browser.newPage())
    // 하이드레이션 전 읽기: 목차 링크 주소만
    await home.goto(server.base)
    return home
      .locator('a[href^="/parts/"]')
      .evaluateAll((a) => a.map((x) => x.getAttribute("href").slice(7)))
  })
  const slugs = all.filter((s) => !only || only.includes(s))
  const one = async (own, slug) => {
    const ctx = own(
      await browser.newContext({
        viewport: { width: 1280, height: 900 },
        locale: "ko-KR",
        reducedMotion: "reduce",
      })
    )
    const page = await ctx.newPage()
    await openReady(page, `${server.base}/parts/${slug}`)
    await page.waitForTimeout(300)
    // 테마 · 밀도 · radius · 라이트/다크를 바꾸고 크기가 멈출 때까지(setLook — check:test-waits ㉙)
    const set = async (theme, mode) => {
      await page.evaluate((m) => {
        const html = document.documentElement
        html.classList.remove("light", "dark")
        html.classList.add(m)
      }, mode)
      await setLook(page, {
        kuiTheme: theme,
        density: "compact",
        radius: theme === "admin" ? "base" : "up",
        theme: mode,
      })
    }
    // 가. 위치
    await set("web", "light")
    const found = await page.evaluate((VIVID) => {
      const cv = document.createElement("canvas").getContext("2d")
      const cache = new Map()
      const rgb = (v) => {
        if (!v) return ""
        if (cache.has(v)) return cache.get(v)
        cv.fillStyle = "#010203"
        cv.fillStyle = v
        const out = cv.fillStyle === "#010203" ? "" : cv.fillStyle
        cache.set(v, out)
        return out
      }
      const hex = (c) => {
        const m = c.match(
          /rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?/
        )
        if (!m || (m[4] !== undefined && Number(m[4]) < 0.99)) return ""
        return rgb(`rgb(${m[1]},${m[2]},${m[3]})`)
      }
      const out = []
      for (const el of document.body.querySelectorAll("*")) {
        const cs = getComputedStyle(el)
        if (cs.visibility === "hidden" || cs.display === "none") continue
        const r = el.getBoundingClientRect()
        if (r.width < 1 || r.height < 1) continue
        const roles = new Map()
        for (const k of VIVID) {
          const v = rgb(cs.getPropertyValue(`--${k}`).trim())
          if (v) roles.set(v, k)
        }
        const paints = [
          ["바탕", cs.backgroundColor],
          [
            "::before",
            getComputedStyle(el, "::before").content !== "none"
              ? getComputedStyle(el, "::before").backgroundColor
              : "",
          ],
          [
            "::after",
            getComputedStyle(el, "::after").content !== "none"
              ? getComputedStyle(el, "::after").backgroundColor
              : "",
          ],
          [
            "채움",
            el instanceof SVGElement && !(el instanceof SVGSVGElement)
              ? cs.fill
              : "",
          ],
        ]
        for (const [how, c] of paints) {
          const h = c ? hex(c) : ""
          const role = h && roles.get(h)
          if (!role) continue
          const slots = []
          for (let p = el; p; p = p.parentElement?.closest("[data-slot]"))
            if (p.dataset?.slot) slots.push(p.dataset.slot)
          out.push({
            role,
            how,
            slots,
            tag: el.tagName.toLowerCase(),
            variant: el.dataset?.variant ?? "",
            cls: String(el.className?.baseVal ?? el.className ?? "")
              .split(/\s+/)
              .filter(Boolean)
              .join("."),
            area: Math.round(r.width * r.height),
          })
        }
      }
      return out
    }, VIVID)
    for (const f of found) {
      const place = PLACES.find(
        (p) =>
          (!p.slots || f.slots.some((x) => p.slots.includes(x))) &&
          (!p.cls || p.cls.test(f.cls)) &&
          (!p.test || p.test(f)) &&
          (!p.roles || p.roles.includes(f.role))
      )
      if (place) {
        usedPlaces.add(place.place)
        continue
      }
      const cls = f.cls.split(".").slice(0, 3).join(".")
      const key = `${f.slots.slice(0, 3).join(" < ") || "슬롯 없음"} | ${f.tag}${cls ? "." + cls : ""} ${f.how} ${f.role}`
      if (!offPlace.has(key)) offPlace.set(key, new Set())
      offPlace.get(key).add(slug)
    }
    // 나. 면적
    await page.addStyleTag({
      content:
        "*, *::before, *::after { color: transparent !important; -webkit-text-fill-color: transparent !important; text-shadow: none !important; caret-color: transparent !important; } img, picture, video, canvas, iframe { visibility: hidden !important; }",
    })
    for (const [theme, mode] of [
      ["web", "light"],
      ["web", "dark"],
      ["admin", "light"],
      ["admin", "dark"],
    ]) {
      await set(theme, mode)
      const colors = await page.evaluate((VIVID) => {
        const cv = document.createElement("canvas").getContext("2d")
        const s = new Set()
        for (const el of [
          document.documentElement,
          ...document.querySelectorAll(
            "[data-kui-theme], .kui-scope, [data-theme]"
          ),
        ]) {
          const cs = getComputedStyle(el)
          for (const k of VIVID) {
            const v = cs.getPropertyValue(`--${k}`).trim()
            if (!v) continue
            cv.fillStyle = "#010203"
            cv.fillStyle = v
            if (cv.fillStyle !== "#010203") s.add(cv.fillStyle)
          }
        }
        return [...s]
      }, VIVID)
      const shot = await page.screenshot({ fullPage: true, type: "png" })
      const ratio = await page.evaluate(
        async ([b64, colors]) => {
          const img = new Image()
          img.src = `data:image/png;base64,${b64}`
          await img.decode()
          const c = document.createElement("canvas")
          c.width = img.width
          c.height = img.height
          const x = c.getContext("2d", { willReadFrequently: true })
          x.drawImage(img, 0, 0)
          const d = x.getImageData(0, 0, c.width, c.height).data
          const want = colors.map((h) =>
            [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
          )
          let hit = 0
          for (let i = 0; i < d.length; i += 4)
            for (const [r, g, b] of want)
              if (
                Math.abs(d[i] - r) <= 2 &&
                Math.abs(d[i + 1] - g) <= 2 &&
                Math.abs(d[i + 2] - b) <= 2
              ) {
                hit++
                break
              }
          return { hit, total: d.length / 4, w: c.width, h: c.height }
        },
        [shot.toString("base64"), colors]
      )
      areas.push({
        slug,
        theme,
        mode,
        pct: (100 * ratio.hit) / ratio.total,
        h: ratio.h,
      })
    }
  }
  const queue = [...slugs]
  await Promise.all(
    Array.from({ length: 4 }, async () => {
      while (queue.length) {
        // 페이지 하나가 시간 제한 단위(scripts/lib/line-timeout.mjs) — 멈추면 그 페이지 이름으로 실패
        const slug = queue.shift()
        await runUnit(`/parts/${slug}`, LIMIT, (own) => one(own, slug)).catch(
          (e) => bad.push(failLine(`/parts/${slug}`, e))
        )
      }
    })
  )
  await closeWithin(browser)
} catch (e) {
  // 목차 단위가 넘음 — 이름 있는 실패 한 줄로
  bad.push(failLine("실행 오류", e))
} finally {
  server.stop()
}
for (const [k, s] of offPlace)
  bad.push(
    `가. 위치 밖 ${k} — ${[...s].slice(0, 5).join(" · ")}${s.size > 5 ? ` 외 ${s.size - 5}` : ""}`
  )
for (const a of areas)
  if (a.pct > AREA_MAX)
    bad.push(
      `나. 면적 ${a.slug} ${a.theme}-${a.mode} ${a.pct.toFixed(2)}% > ${AREA_MAX}%`
    )
if (!areas.length) {
  console.error("선명한 색 검사 실패 — 측정한 페이지가 없다")
  for (const b of bad) console.error(`- ${b}`)
  process.exit(1)
}
const sorted = [...areas].sort((a, b) => b.pct - a.pct)
const pct = (q) => sorted[Math.floor((sorted.length - 1) * q)].pct.toFixed(2)
// 페이지마다 네 테마 가운데 큰 값
const perSlug = new Map()
for (const a of areas)
  if (!perSlug.has(a.slug) || perSlug.get(a.slug).pct < a.pct)
    perSlug.set(a.slug, a)
const top = [...perSlug.values()]
  .sort((a, b) => b.pct - a.pct)
  .filter((a) => a.pct > 0)
const unusedPlaces = PLACES.filter((p) => !usedPlaces.has(p.place)).map(
  (p) => p.place
)
const tail = [
  `면적(페이지 ${perSlug.size} × 테마 4 = ${areas.length}): 최대 ${pct(0)}% · 상위 10% ${pct(0.1)}% · 중앙 ${pct(0.5)}% · 임계값 ${AREA_MAX}%(만든 쪽 제안 — 사람이 정할 것)`,
  `0보다 큰 페이지(네 테마 가운데 큰 값): ${top.map((a) => `${a.slug} ${a.pct.toFixed(2)}%(${a.theme}-${a.mode})`).join(" · ")}`,
  `컴포넌트 명세만이 근거인 자리(05에 더할 줄): ${PLACES.filter(
    (p) => p.tier === "컴포넌트 명세"
  )
    .map((p) => p.place)
    .join(" · ")}`,
  unusedPlaces.length
    ? `데모가 처음 그린 모습에서 만나지 않은 위치(누른 뒤 · 켠 뒤에 나타남 — 확인 못 함): ${unusedPlaces.join(" · ")}`
    : "",
]
  .filter(Boolean)
  .join("\n")
if (bad.length) {
  console.error(`선명한 색 검사 실패 ${bad.length}건`)
  for (const b of bad) console.error(`- ${b}`)
  console.error(tail)
  process.exit(1)
}
console.log(`선명한 색 검사 통과\n${tail}`)
