// 낭독 경계 검사(결정 174 A) — NVDA + Chromium이 붙여 읽는 글 조각을 문서에서 찾는다. check:a11y가 페이지마다 호출한다.
// 스크린 리더를 돌리지 않고 검사하는 패턴 둘(리눅스 기계 NVDA 2026.3.2 탐침 tests/sr/gap-probe.spec.mjs — Chromium 접근성 트리에는 공백이 남아 axe · 트리로는 안 보임):
//   ① 주석 사이 공백 — 서버 그림이 이웃한 글 마디 사이에 끼운 <!-- --> 옆의 공백만 있는 마디는 NVDA가 버린다(탐침 24 「1Button」 · 23은 주석 없이 띄움).
//      양옆(주석 너머)에 글이 있는 위치만 센다. 고침: 글 마디 하나(템플릿 글) · SrGap(components/core/sr-gap.tsx) · 린트 kui-local/sr-gap이 JSX에서 먼저 막는다
//   ② 상자 경계 — 이름을 내용에서 만드는 요소(링크 · 버튼 · 제목 · label · 탭 · 메뉴 항목 · 고르기 항목 …) 안에서 블록 · flex · grid 항목의 경계를
//      사이에 둔 두 글이 공백 없이 맞닿음(탐침 7 · 15 · 17 붙음). 경계 옆 공백 마디는 그려지지 않아 계산하지 않고(탐침 15), 시각적으로 숨긴 텍스트(.kui-sr-only —
//      ::before · ::after 줄바꿈 없는 공백)은 공백으로 센다(탐침 9 · 19 · 22 · 25 · 26 띄움).
// 스크린 리더가 실제로 그렇게 읽는지는 sr:record로 다시 기록해 확인한다 — 이 검사는 다시 생기는 것을 막는 그물이다

const NAMED =
  'a[href],button,h1,h2,h3,h4,h5,h6,label,summary,legend,[role="link"],[role="button"],[role="heading"],[role="tab"],[role="menuitem"],[role="menuitemradio"],[role="menuitemcheckbox"],[role="option"],[role="checkbox"],[role="radio"],[role="switch"],[role="treeitem"]'

/** 브라우저 안에서 호출 — [{ kind: "comment" | "box", where, text }] */
function findGaps(NAMED) {
  const out = []
  const where = (el) => {
    const slot = el.closest("[data-slot]")?.getAttribute("data-slot")
    const cls = [...el.classList].slice(0, 2).join(".")
    return `${el.tagName.toLowerCase()}${cls ? `.${cls}` : ""}${slot ? ` [data-slot=${slot}]` : ""}`
  }
  const shown = (el) => {
    if (el.closest('[aria-hidden="true"],[hidden],[inert]')) return false
    const cs = getComputedStyle(el)
    return cs.display !== "none" && cs.visibility !== "hidden"
  }
  const isComment = (n) => n?.nodeType === Node.COMMENT_NODE
  const dropped = (t) =>
    !t.data.trim() && (isComment(t.previousSibling) || isComment(t.nextSibling))
  // ① 주석 사이 공백 — 주석 너머 양쪽에 글이 있는 위치
  const side = (n, dir) => {
    let c = n[dir]
    while (c && (isComment(c) || (c.nodeType === 3 && !c.data.trim())))
      c = c[dir]
    return c
  }
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  for (let t = walker.nextNode(); t; t = walker.nextNode()) {
    if (!dropped(t) || !t.parentElement || !shown(t.parentElement)) continue
    const a = side(t, "previousSibling")
    const b = side(t, "nextSibling")
    if (!a || !b || !a.textContent.trim() || !b.textContent.trim()) continue
    // 옆이 누를 수 있는 요소면 NVDA가 줄을 바꿔 읽어 붙지 않는다(2차 기록 text-link 「자세한 것은」 다음 줄 링크) · 시각적으로 숨긴 텍스트는 제 공백이 있다
    //   옆 요소가 누를 수 있는 요소로 시작하거나(뒤) 끝나도(앞) 같다(field 안내 글 뒤 「로그인 · 비밀번호 재설정」 링크 그룹)
    const PRESS =
      'a[href],button,input,select,textarea,[role="link"],[role="button"]'
    const edge = (n, first) => {
      if (n.nodeType !== 1) return false
      // 스크린 리더가 읽지 않는 이웃(aria-hidden — 데모의 테스트용 값 칸)과는 붙을 일이 없다
      if (n.matches(`${PRESS},.kui-sr-only,[aria-hidden="true"]`)) return true
      const all = [...n.querySelectorAll(PRESS)]
      const p = first ? all[0] : all.at(-1)
      if (!p) return false
      const t = n.textContent.trim()
      const pt = p.textContent.trim()
      return pt !== "" && (first ? t.startsWith(pt) : t.endsWith(pt))
    }
    if (edge(a, false) || edge(b, true)) continue
    const text = `${a.textContent.slice(-12)}|${b.textContent.slice(0, 12)}`
    out.push({ kind: "comment", where: where(t.parentElement), text })
  }
  // ② 상자 경계 — 이름을 내용에서 만드는 요소 안
  const B = "\u0001" // 상자 경계
  const G = "\u0002" // 시각적으로 숨긴 텍스트의 앞뒤 공백
  const boxed = (el) => {
    const d = getComputedStyle(el).display
    if (d === "contents") return false
    if (!/^inline/.test(d)) return true
    const p = el.parentElement && getComputedStyle(el.parentElement).display
    return /flex|grid/.test(p ?? "")
  }
  const flat = (root) => {
    let s = ""
    const walk = (n) => {
      for (const c of n.childNodes) {
        if (c.nodeType === 3) {
          // 줄바꿈 없는 공백 글자는 경계 옆에서도 남는다(탐침 4 · 9번) — 시각적으로 숨긴 텍스트의 공백과 같이 센다
          if (!dropped(c)) s += c.data.replace(/ /g, G).replace(/[^\S ]+/g, " ")
        } else if (c.nodeType === 1) {
          if (c.getAttribute("aria-hidden") === "true") continue
          const cs = getComputedStyle(c)
          if (cs.display === "none" || cs.visibility === "hidden") continue
          if (c.matches("input,select,textarea,svg,img")) continue
          if (c.classList.contains("kui-sr-only")) {
            s += G
            walk(c)
            s += G
            continue
          }
          // 다른 시각적으로 숨긴 텍스트(1px · 잘라 냄 — 데모의 Tailwind sr-only)는 자리를 차지하지 않아 상자 경계가 아니다(안의 줄바꿈 없는 공백만 공백으로 셈)
          const hidden = cs.position === "absolute" && parseFloat(cs.width) <= 1
          const b = !hidden && boxed(c)
          if (b) s += B
          walk(c)
          if (b) s += B
        }
      }
    }
    walk(root)
    // 경계 옆 공백은 그려지지 않는다 — 지우고 경계 하나로
    return s.replace(/[ \u0001]*\u0001[ \u0001]*/g, B)
  }
  const seen = new Set()
  for (const el of document.body.querySelectorAll(NAMED)) {
    if (!shown(el)) continue
    if (el.hasAttribute("aria-label") || el.hasAttribute("aria-labelledby"))
      continue
    const s = flat(el)
    const re = /([^\s\u0001\u0002]{1,12})\u0001([^\s\u0001\u0002]{1,12})/g
    for (const m of s.matchAll(re)) {
      const text = `${m[1]}|${m[2]}`
      const key = `${where(el)} ${text}`
      if (seen.has(key)) continue
      seen.add(key)
      out.push({ kind: "box", where: where(el), text })
    }
  }
  return out
}

/** 낭독 경계 위반 — check:a11y · 컴포넌트 테스트가 호출한다 */
export const srGaps = (page) => page.evaluate(findGaps, NAMED)
