// 빈줄 검사(결정 183 N2) — NVDA 브라우즈 모드가 「빈줄」로 읽는 시각적으로 숨긴 텍스트 위치를 문서에서 찾는다. check:a11y가 페이지마다 호출한다(Chromium만).
// 근거: 시각적으로 숨긴 텍스트(.kui-sr-only)의 앞뒤 공백 의사 요소(::before · ::after "\00a0" — 결정 177 띄어쓰기)는 줄바꿈 없는 공백뿐이라,
//   그것만 한 줄이 되면 NVDA가 「빈줄」로 읽는다(NVDA speech — 공백뿐인 줄).
//   리눅스 기계 NVDA 2026.3.2 빈줄 탐침(tests/sr/blank-probe.spec.mjs · 4차)과 원인 가르기(tests/sr/blank-cause.spec.mjs · 2026-12-10):
//     블록 사이 빈 숨긴 요소 → 빈줄(banner 제목 h → 설명 div 12곳 · 의사 요소를 끄면 0) · 숨긴 표 싸개 → 빈줄(chart-bars 16 · chart-area-donut 6 · 의사 요소를 끄면 0)
//     글 안 요소(span) 옆 빈 숨긴 요소 → 빈줄 없음(banner 눈썹 글 span → 제목 · list · checkbox · choice-card — 의사 요소를 끄면 오히려 띄어쓰기가 붙음)
//   그래서 숨김은 두 가지다: 글 줄 안 = .kui-sr-only(공백 의사 요소) · 블록을 싸는 것 = .kui-sr-block(의사 요소 없음 — components/styles/base.css)
// 보는 것(셋):
//   ① 블록 싸개 — .kui-sr-only 안에 블록으로 그려지는 요소(표 · div · 목록 …)가 있다 → .kui-sr-block
//   ② 블록 사이 빈 숨긴 요소 — 글 없는 .kui-sr-only(SrGap 등)의 양옆(공백 · 주석 마디를 건넌 가장 가까운 마디)에 글 마디도 글 안 요소도 없다
//      → 지운다(블록 사이는 줄이 나뉘어 띄울 일이 없다). 이름을 내용에서 만드는 요소(링크 · 버튼 …) 안에서 블록 둘을 띄워야 하면
//      SrGap을 뒤 블록의 글 첫머리에 둔다(banner 패널 전체 링크 — 제목 ↔ 설명)
//   글 안 요소는 태그로 가른다 — flex · grid 항목이 된 span도 NVDA는 한 줄로 이어 읽었다(list 「2026.11.23 4,920,000원」 · 의사 요소를 끄면 붙음)
//   비어 있는 라이브 리전(aria-live · status · alert · log) 안과 입력 요소는 뺀다(NVDA 3차 전체 기록: line-card · file-field에 빈줄 없음)
//   ③ 빈 포커스 자리 — 글 · 그림 · 컨트롤이 없는데 tabindex(-1 포함)가 붙은 요소. NVDA는 포커스를 받는 요소가 비어 있으면 그 위치에 빈칸을 그린다
//      (nvaccess/nvda gecko_ia2.cpp 「If the node is interactive or otherwise relevant even when empty … render a space」 — 포커스 · 막힘 · 클릭 · 이름 · 설명)
//      → 비었을 때는 tabindex를 떼고, 옮길 때만 붙였다 포커스가 떠나면 뗀다(GOV.UK Frontend setFocus). 역할을 읽어 주는 것(구분선 · 진행 바 등)은 빈줄이 아니라 뺀다
//      리눅스 기계 NVDA 빈줄 2차 탐침(2026-12-11): command-result 빈 자리 3 · tabs 모두 막힌 패널 1 — tabindex를 떼면 0
// 스크린 리더가 실제로 그렇게 읽는지는 sr:record로 다시 기록해 확인한다 — 이 검사는 다시 생기는 것을 막는 그물이다

/** 글 안 요소(HTML phrasing content 가운데 그려지는 것) — 계산된 display가 flex · grid 항목으로 블록이 되어도 NVDA는 줄을 나누지 않았다 */
const PHRASING = [
  "a",
  "abbr",
  "b",
  "bdi",
  "bdo",
  "br",
  "button",
  "cite",
  "code",
  "data",
  "dfn",
  "em",
  "i",
  "img",
  "input",
  "kbd",
  "label",
  "mark",
  "meter",
  "output",
  "progress",
  "q",
  "s",
  "samp",
  "select",
  "small",
  "span",
  "strong",
  "sub",
  "sup",
  "svg",
  "textarea",
  "time",
  "u",
  "var",
  "wbr",
]

/** 브라우저 안에서 호출 — [{ kind: "wrap" | "lone" | "focus", where, inner? }] */
function findBlanks(PHRASING) {
  const phrasing = new Set(PHRASING)
  const out = []
  const where = (el) => {
    const slot = el.closest("[data-slot]")?.getAttribute("data-slot")
    const tid = el.closest("[data-testid]")?.getAttribute("data-testid")
    const p = el.parentElement
    const pc = p ? [...p.classList].slice(0, 2).join(".") : ""
    return `${p?.tagName.toLowerCase() ?? ""}${pc ? `.${pc}` : ""} > ${el.tagName.toLowerCase()}.${el.classList[0]}${slot ? ` [data-slot=${slot}]` : ""}${tid ? ` [data-testid=${tid}]` : ""}`
  }
  /** 제 이름부터 — 시각적으로 숨긴 텍스트가 아닌 요소(클래스가 없을 수 있음) */
  const whereOwn = (el) => {
    const slot = el.getAttribute("data-slot")
    const tid = el.closest("[data-testid]")?.getAttribute("data-testid")
    return `${el.localName}${el.classList[0] ? `.${el.classList[0]}` : ""}${slot ? ` [data-slot=${slot}]` : ""}${tid ? ` [data-testid=${tid}]` : ""}`
  }
  const hidden = (el) =>
    Boolean(el.closest('[aria-hidden="true"],[hidden],[inert]')) ||
    getComputedStyle(el).display === "none"
  const inlineDisplay = (d) => d.startsWith("inline") || d === "contents"
  const isComment = (n) => n?.nodeType === Node.COMMENT_NODE
  /** 공백 글 · 주석 마디를 건넌 가장 가까운 이웃 */
  const near = (n, dir) => {
    let c = n[dir]
    while (c && (isComment(c) || (c.nodeType === 3 && !c.data.trim())))
      c = c[dir]
    return c
  }
  /** 글 줄로 이어지는 이웃인가 — 글 마디 · 글 안 요소(태그) · 인라인으로 그려지는 요소(시각적으로 숨긴 텍스트 · 숨긴 것은 빼고) */
  const PRESS =
    'a[href],button,input,select,textarea,summary,[tabindex],[role="button"],[role="link"]'
  const joins = (c, el) => {
    if (!c) return false
    if (c.nodeType === 3) return true
    if (c.nodeType !== 1 || hidden(c) || c.classList.contains("kui-sr-only"))
      return false
    if (
      !phrasing.has(c.localName) &&
      !inlineDisplay(getComputedStyle(c).display)
    )
      return false
    // 포커스를 받는 것은 NVDA가 제 줄로 읽어 숨긴 공백과 이어지지 않는다 — 그 밖의 글이 있어야 이웃(file-button 잘린 이름 ↔ 버튼 · 2026-12-11)
    if (c.matches("img,svg,canvas")) return true
    const walker = document.createTreeWalker(c, NodeFilter.SHOW_TEXT)
    for (let t = walker.nextNode(); t; t = walker.nextNode())
      if (
        t.data.trim() &&
        !t.parentElement.closest(PRESS) &&
        !hidden(t.parentElement)
      )
        return true
      else if (t.data.trim() && t.parentElement.closest(PRESS)?.contains(el))
        return true
    return false
  }
  // .sr-only(Tailwind — 데모 · 앱의 시각적으로 숨긴 텍스트)는 빈 것만 본다 — 결정 194 뒤 rail 데모에서 빠져나갔다
  for (const el of document.querySelectorAll(".kui-sr-only, .sr-only")) {
    if (hidden(el)) continue
    if (!el.classList.contains("kui-sr-only") && el.textContent.trim()) continue
    // ① 블록 싸개
    //   글 안 요소는 블록이 아니다 — 시각적으로 숨긴 텍스트 안 시각적으로 숨긴 텍스트(「필수」 span)는 절대 위치라 계산된 display가 block이어도 한 줄로 읽혔다(select)
    const block = [...el.querySelectorAll("*")].find(
      (d) =>
        !hidden(d) &&
        !phrasing.has(d.localName) &&
        !inlineDisplay(getComputedStyle(d).display)
    )
    if (block) {
      out.push({
        kind: "wrap",
        where: where(el),
        inner: block.tagName.toLowerCase(),
      })
      continue
    }
    // ② 블록 사이 빈 숨긴 요소
    //   입력 요소(숨긴 file input — 글 필드 이름으로 읽힘)와 라이브 리전 안(line-card 「줄을 지웠습니다」 영역 — 비어 있을 때)은 뺀다:
    //   NVDA 3차 전체 기록 135쪽에서 file-field · line-card에 빈줄이 없었다
    if (
      el.textContent.trim() ||
      /^(input|select|textarea|button)$/.test(el.localName)
    )
      continue
    if (
      el.closest(
        '[aria-live],[role="status"],[role="alert"],[role="log"],[role="timer"],[role="marquee"]'
      )
    )
      continue
    if (
      joins(near(el, "previousSibling"), el) ||
      joins(near(el, "nextSibling"), el)
    )
      continue
    out.push({ kind: "lone", where: where(el) })
  }
  // ③ 빈 포커스 자리
  const SPEAKS =
    "a[href],button,input,select,textarea,summary,iframe,img[alt]:not([alt='']),video,audio,canvas,[role='img'],svg[aria-label]"
  for (const el of document.querySelectorAll("[tabindex]")) {
    if (hidden(el) || getComputedStyle(el).visibility === "hidden") continue
    if (el.matches(SPEAKS) || el.querySelector(SPEAKS)) continue
    // 역할을 읽어 주는 것은 빈줄이 아니다 — 역할 없음 · 숨긴 역할 · 탭 패널만
    const role = el.getAttribute("role")
    if (role && !/^(none|presentation|generic|group|tabpanel)$/.test(role))
      continue
    const said = [...el.querySelectorAll("*"), el].some(
      (d) =>
        !hidden(d) &&
        [...d.childNodes].some((c) => c.nodeType === 3 && c.data.trim())
    )
    if (!said) out.push({ kind: "focus", where: whereOwn(el) })
  }
  return out
}

/** [{ kind, where, inner? }] — 빈줄이 날 시각적으로 숨긴 텍스트 위치 */
export async function srBlanks(page) {
  return page.evaluate(
    `(${findBlanks.toString()})(${JSON.stringify(PHRASING)})`
  )
}
