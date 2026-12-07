// kriedombu-ui/testing — 렌더 검사 도우미(액션플랜 D10 ②). 앱의 Playwright 시험 · `kriedombu-ui render`가 그린 쪽(DOM)에서 잰다.
// 정적 린트가 못 보는 것(부품 경계를 넘는 겹침 · 쪽 전체의 수)을 본다 — 보고서 「에이전트 화면 조립 안정화」 「지키게 하는 장치」:
//   ① 표면 안 표면 0 — 부품이 내는 data-slot으로(`[data-slot=panel] [data-slot=panel]` 꼴 · 공개 사례가 없어 직접 만듦 — 보고서 추론) + 계산 스타일로 본 손 카드
//   ② 주 동작 수 상한 — NVIDIA Elements no-excessive-primary-actions(쪽마다 2) · 열린 대화 창은 따로 센다
//   ③ 모서리 값 하나 — 표면(kui 표면 · 손 카드)의 계산된 모서리 값이 한 가지
//   ④ 글꼴 — Pretendard가 실제로 불러와졌는가(document.fonts) · body 글꼴의 첫 이름이 그것인가(사용자 2026-12-03)
//   ⑤ 자리 — 조립 필드(components/lint/assembly-fields.ts)의 allowedIn · mustNotContain(D10 ⑤): 틀이 놓일 셸 · 틀 안의 틀 0
//   ⑥ 상위 이동 하나 — 보이는 현재 위치(breadcrumb)와 머리 상위 링크(page-parent)가 한 쪽에 함께 있으면 위반(규칙 4.7 · 결정 147 ·
//      Fluent 2 · Primer: 상위 이동 수단은 맥락마다 하나). 문서 틀 앱 바의 뒤로(document-back)는 셈하지 않는다(작업 화면의 따로 된 이동)
//   ⑦ 행동 줄 아이콘 — 머리 행동 자리(page-actions) 한 줄에서 글 앞 아이콘이 있는 단추와 없는 단추를 섞지 않음(결정 161 G3-2 ·
//      Carbon Button 「showing an icon for each button in a button group or showing no icons」). 「더보기」(page-more — 글 + 꺾쇠)는 셈하지 않는다
//   ⑧ 상품 사진 비율 하나 — 한 페이지에 보이는 세로 상품 카드(product-card · data-orientation vertical)의 그림 틀 비율(data-ratio)이 한 가지(기초 5
//      「사진 비율은 한 화면에서 하나」 · docs/기초-나머지.md 5 · 결정 161 ④). 형은 격자 하나 = 비율 하나(G10 CardGrid photoRatio)까지만 지킨다 —
//      격자가 둘이거나 격자 밖 카드(ratio)가 섞이면 여기서 잰다. 가로 꼴(줄 썸네일)은 그림 틀을 비율로 고르지 않아 셈하지 않는다
//   ⑨ 크기 0인 그림 — 보이는(checkVisibility) 그림 틀(Photo 뿌리 data-slot="photo" · 사진 관리 칸 data-photo)의 폭 또는 높이가 1px 아래(빈틈 F9 ·
//      웹 d-l1 상세: 세로 flex 판 안 `mx-auto max-w-36` 감쌈이 교차축 auto 여백이라 내용 폭 0으로 줄고, 제 폭이 없는 비율 틀이 0×0 → 빈 막대)
//   ⑩ 잘린 글 — 글이 보이다 만다: 글 줄이 잘라 내는(overflow hidden · clip) 조상 상자에 걸쳐 일부만 보이면 위반(빈틈 F13 · 웹 /kit/placeholder 16:9
//      표지 글이 그림 틀 밖으로 나가 줄 중간이 잘림). 줄의 세로 끝은 줄 높이(line-height)로 잰다(글자 상자가 줄 높이보다 큰 만큼은 잘림이 아님) ·
//      문턱 1px. 스크롤 칸(overflow auto · scroll — 그 축은 내려 보면 보임) · position: fixed 바깥 · 화면 읽기 전용 숨김(clip · clip-path · 1px 상자)은
//      재지 않는다. 말줄임(text-overflow: ellipsis · -webkit-line-clamp)으로 접힌 요소는 그 상자 안의 접힘이라 그 요소의 내용 상자를 조상에 대고 잰다.
//      줄이 모두 가려진 것(넘김 칸 밖 장 · 닫힌 접힘)은 보이지 않는 것으로 셈하지 않는다 — 주 동작 ②의 clippedOut과 같은 판단(Playwright 공개 자료에
//      「잘린 글」 단언이 없어 직접 만듦 — Range.getClientRects로 줄 상자를 잼)
// 표면 · 자리 이름 · 자리 규칙은 린트 · 조립 측정기 · 부품 매니페스트와 같은 자료(components/lint/assembly-fields.ts → assembly.ts · kui-names.json)
import { CONTROL_TAGS, NESTING_ALLOWED, NOT_SURFACE } from "../lint/assembly.ts"
import { KUI_PLACEMENT, KUI_SURFACES } from "../lint/data.ts"

/** page.evaluate가 있는 것(Playwright Page · Frame — playwright를 부르지 않고 꼴만). 메서드 꼴이라 매개변수를 양쪽으로 맞춰 본다 —
 *  화살표 꼴(evaluate: (fn …) => …)로 쓰면 Playwright Page를 넘길 때 형 오류(2026-12-03 tsc로 잼) */
export type EvaluatePage = {
  evaluate<R, A>(fn: (arg: A) => R | Promise<R>, arg: A): Promise<R>
}

export type RenderCheckOptions = {
  /** 쪽(또는 열린 대화 창 하나)마다 주 동작 상한 — 기본 2(NVIDIA no-excessive-primary-actions) */
  maxPrimary?: number
  /** 일부러 겹치는 표면 짝 「바깥 › 안쪽」(자리 이름 · 손 카드는 「손(div)」) */
  allowNested?: readonly string[]
  /** 글꼴 이름 꼴(대소문자 무시) — 기본 "pretendard". false면 글꼴은 재지 않는다 */
  font?: string | false
}

export type RenderReport = {
  /** 고칠 것(빈 배열이면 통과) */
  violations: string[]
  /** 잰 표면 수(kui 표면 · 손 카드) */
  surfaces: number
  /** 겹친 표면 「바깥 › 안쪽」 */
  nested: string[]
  /** 주 동작 수 — 쪽 · 열린 대화 창마다 */
  primary: { where: string; count: number }[]
  /** 표면의 모서리 값(px) → 예 하나 */
  radii: Record<string, string>
  /** 불러온 글꼴 이름 · body 글꼴 첫 이름 */
  font: { loaded: string[]; body: string } | null
  /** 자리 규칙을 어긴 곳 「부품 — 까닭」 */
  placement: string[]
  /** 보이는 상위 이동 — 현재 위치(breadcrumb) 수 · 머리 상위 링크(page-parent) 수 */
  upward: { breadcrumb: number; parent: number }
  /** 보이는 세로 상품 카드의 그림 틀 비율 → 카드 수 */
  photoRatios: Record<string, number>
  /** 보이는데 크기가 0인 그림 틀 「자리 이름 폭×높이」 */
  zeroPhotos: string[]
  /** 잘린 글 「“글 앞머리” 요소 — 잘린 쪽」 */
  clippedText: string[]
}

type Arg = {
  surfaces: Record<string, string>
  notSurface: Record<string, Record<string, string>>
  controls: readonly string[]
  allow: readonly string[]
  maxPrimary: number
  font: string | false
  placement: Record<
    string,
    { names: string[]; allowedIn: string[]; mustNotContain: string[] }
  >
}

// 브라우저에서 도는 몸 — 바깥 이름을 부르지 않는다(Playwright가 글로 옮겨 보냄)
async function inPage(arg: Arg): Promise<RenderReport> {
  const slotSurface = new Set(Object.values(arg.surfaces))
  const px = (v: string) => parseFloat(v) || 0
  const shown = (el: Element) =>
    el.getClientRects().length > 0 &&
    getComputedStyle(el).visibility !== "hidden"
  /** 상자를 그리는가 — 보이는 테두리 · 그림자 · 배경 중 하나. 표면 이름의 부품이라도 상자를 그리지 않는 감싸개(filter-panel · list-panel ·
   *  choice-card 묶음 · stat-tiles 격자)는 표면이 아니다 — 상자는 안쪽 칸이 그린다(샘플 화면 대조 2026-12-03) */
  const drawsBox = (cs: CSSStyleDeclaration) =>
    (["top", "right", "bottom", "left"] as const).some(
      (s) =>
        px(cs.getPropertyValue(`border-${s}-width`)) > 0 &&
        cs.getPropertyValue(`border-${s}-style`) !== "none"
    ) ||
    cs.boxShadow !== "none" ||
    !/^(transparent|rgba\(0, 0, 0, 0\))$/.test(cs.backgroundColor)
  const kuiSurface = (el: Element) => {
    const slot = el.getAttribute("data-slot")
    if (!slot || !slotSurface.has(slot)) return false
    const not = arg.notSurface[slot]
    if (
      not &&
      Object.entries(not).every(([k, v]) => el.getAttribute(`data-${k}`) === v)
    )
      return false
    return drawsBox(getComputedStyle(el))
  }
  const CONTROL_ROLES =
    "[role=button],[role=switch],[role=checkbox],[role=radio],[role=tab],[role=option],[role=combobox],[role=slider],[role=textbox],[role=spinbutton]"
  /** 손 카드 · 알약 — 자리 이름이 없는 요소가 둥근 모서리 + (테두리 또는 그림자) + 안쪽 여백. 표면이 아닌 kui 부품 안쪽은 부품의 것이라 뺀다 */
  const handSurface = (el: Element): "카드" | "알약" | null => {
    if (el.hasAttribute("data-slot")) return null
    if (arg.controls.includes(el.localName) || el.matches(CONTROL_ROLES))
      return null
    const cs = getComputedStyle(el)
    const r = px(cs.borderTopLeftRadius)
    if (!r) return null
    const pad =
      px(cs.paddingTop) +
        px(cs.paddingRight) +
        px(cs.paddingBottom) +
        px(cs.paddingLeft) >
      0
    const border =
      (["top", "right", "bottom", "left"] as const).some(
        (s) =>
          px(cs.getPropertyValue(`border-${s}-width`)) > 0 &&
          cs.getPropertyValue(`border-${s}-style`) !== "none"
      ) || cs.boxShadow !== "none"
    if (!pad || !border) return null
    const owner = el.parentElement?.closest("[data-slot]")
    if (owner && !kuiSurface(owner)) return null
    return r >= el.getBoundingClientRect().height / 2 - 0.5 ? "알약" : "카드"
  }
  const label = (el: Element) =>
    kuiSurface(el) ? el.getAttribute("data-slot")! : `손(${el.localName})`

  const surfaces: Element[] = []
  for (const el of document.body.querySelectorAll("*"))
    if (shown(el) && (kuiSurface(el) || handSurface(el) === "카드"))
      surfaces.push(el)
  const set = new Set(surfaces)
  const violations: string[] = []
  const nested: string[] = []
  for (const el of surfaces) {
    let up = el.parentElement
    while (up && !set.has(up)) up = up.parentElement
    if (!up) continue
    const pair = `${label(up)} › ${label(el)}`
    if (!arg.allow.includes(pair)) nested.push(pair)
  }
  if (nested.length)
    violations.push(
      `표면 안 표면 ${nested.length} — ${[...new Set(nested)].join(" · ")}. 안쪽을 평평한 배치(Stack · Row · DetailList)로 바꾸거나 바깥 표면을 걷습니다`
    )

  const radii: Record<string, string> = {}
  for (const el of surfaces) {
    const r = `${Math.round(px(getComputedStyle(el).borderTopLeftRadius) * 10) / 10}px`
    radii[r] ??= label(el)
  }
  if (Object.keys(radii).length > 1)
    violations.push(
      `표면 모서리 값 ${Object.keys(radii).length}가지 — ${Object.entries(radii)
        .map(([r, w]) => `${r}(${w})`)
        .join(
          " · "
        )}. 손 카드를 kui 표면 부품으로 바꾸면 모서리는 시스템(data-radius) 하나가 됩니다`
    )

  // kui Button은 꼴과 상관없이 HeroUI 클래스 button--primary를 단다 — data-variant가 있으면 그것만 본다(샘플 화면 대조 2026-12-03).
  // 클래스는 data-variant가 없는 단추(HeroUI를 바로 쓴 것)에만
  // 잘려 안 보이는 단추는 세지 않는다 — overflow가 visible이 아닌 조상(스크롤 칸 · 잘라 냄)의 보이는 상자와 겹치는 곳이 1px 아래면 안 보임.
  // 한 장씩 보이는 Rail itemSize="full" 배너는 칸을 모두 DOM에 둔다(D5) — 장마다 primary를 다 세면 화면에 하나뿐인데 넷이 됨(D10 F5 · 웹 /presets/d-l1 · /kit/rail).
  // 문서 스크롤(html · body)은 자르지 않는다(아래로 내리면 보임) · position: fixed는 조상의 잘라 냄을 벗어나므로 거기서 멈춘다
  const clippedOut = (el: Element) => {
    const r = el.getBoundingClientRect()
    let [L, T, R, B] = [r.left, r.top, r.right, r.bottom]
    for (
      let cur: Element | null = el;
      cur &&
      cur.parentElement &&
      cur.parentElement !== document.body &&
      cur.parentElement !== document.documentElement;
      cur = cur.parentElement
    ) {
      if (getComputedStyle(cur).position === "fixed") break
      const cs = getComputedStyle(cur.parentElement)
      const cx = cs.overflowX !== "visible"
      const cy = cs.overflowY !== "visible"
      if (!cx && !cy) continue
      const a = cur.parentElement.getBoundingClientRect()
      if (cx) [L, R] = [Math.max(L, a.left), Math.min(R, a.right)]
      if (cy) [T, B] = [Math.max(T, a.top), Math.min(B, a.bottom)]
      if (R - L < 1 || B - T < 1) return true
    }
    return false
  }
  const isPrimary = (el: Element) =>
    shown(el) &&
    !clippedOut(el) &&
    (el.hasAttribute("data-variant")
      ? el.getAttribute("data-variant") === "primary"
      : el.classList.contains("button--primary")) &&
    (el.localName === "button" ||
      el.localName === "a" ||
      el.getAttribute("role") === "button")
  const dialogs = [
    ...document.querySelectorAll("[role=dialog],[role=alertdialog]"),
  ].filter(shown)
  const primary: { where: string; count: number }[] = []
  const all = [...document.querySelectorAll("button,a,[role=button]")].filter(
    isPrimary
  )
  primary.push({
    where: "페이지",
    count: all.filter((el) => !dialogs.some((d) => d.contains(el))).length,
  })
  dialogs.forEach((d, i) =>
    primary.push({
      where: `대화 창 ${i + 1}(${d.getAttribute("aria-label") ?? d.querySelector("h1,h2,h3")?.textContent?.trim() ?? ""})`,
      count: all.filter((el) => d.contains(el)).length,
    })
  )
  for (const p of primary)
    if (p.count > arg.maxPrimary)
      violations.push(
        `주 동작 ${p.count}개(${p.where}) — 한 자리에 ${arg.maxPrimary}개까지. 나머지는 variant="secondary" · "outline" · "ghost"로 낮춥니다`
      )

  let font: RenderReport["font"] = null
  if (arg.font !== false) {
    await document.fonts.ready
    const want = new RegExp(arg.font, "i")
    const loaded = [
      ...new Set(
        [...document.fonts]
          .filter(
            (f) =>
              f.status === "loaded" &&
              want.test(f.family) &&
              !/fallback/i.test(f.family)
          )
          .map((f) => f.family.replace(/^["']|["']$/g, ""))
      ),
    ]
    const body = getComputedStyle(document.body)
      .fontFamily.split(",")[0]
      .trim()
      .replace(/^["']|["']$/g, "")
    font = { loaded, body }
    if (!loaded.length)
      violations.push(
        `글꼴 ${arg.font}을 불러오지 않았습니다 — 앱 루트 레이아웃에서 next/font/local로 싣습니다(README 5)`
      )
    else if (!loaded.includes(body))
      violations.push(
        `body 글꼴의 첫 이름이 ${body} — 불러온 ${loaded.join(" · ")}가 아닙니다(next/font/local의 variable을 --kui-font-body로 · html에 className)`
      )
  }

  // ⑤ 자리 — 자리 이름 → 놓일 곳(조상 자리) · 안에 두지 않을 것(자손 자리)
  const placement: string[] = []
  for (const [slot, rule] of Object.entries(arg.placement)) {
    const who = rule.names.join(" · ")
    for (const el of document.querySelectorAll(`[data-slot="${slot}"]`)) {
      if (!shown(el)) continue
      if (
        rule.allowedIn.length &&
        !rule.allowedIn.some((a) =>
          el.parentElement?.closest(`[data-slot="${a}"]`)
        )
      )
        placement.push(
          `${who} — ${rule.allowedIn.join(" · ")} 안에 둡니다(지금 밖)`
        )
      for (const n of rule.mustNotContain) {
        const inner = [...el.querySelectorAll(`[data-slot="${n}"]`)].filter(
          shown
        )
        if (inner.length)
          placement.push(`${who} — 안에 ${n}을 두지 않습니다(${inner.length})`)
      }
    }
  }
  if (placement.length)
    violations.push(
      `자리 규칙 ${placement.length} — ${[...new Set(placement)].join(" / ")}. 셸 틀은 앱 레이아웃에 하나, 페이지 틀은 화면마다 하나(템플릿 선택 — README 6절)`
    )

  // ⑥ 상위 이동 하나 — 현재 위치와 머리 상위 링크가 함께 보이면 둘
  const upward = {
    breadcrumb: [
      ...document.querySelectorAll('[data-slot="breadcrumb"]'),
    ].filter(shown).length,
    parent: [...document.querySelectorAll('[data-slot="page-parent"]')].filter(
      shown
    ).length,
  }
  // ⑦ 행동 줄 아이콘 — 보이는 단추마다 첫 자식이 아이콘 칸(kui-button-icon)인지
  const mixed: string[] = []
  for (const row of document.querySelectorAll('[data-slot="page-actions"]')) {
    if (!shown(row)) continue
    const buttons = [...row.querySelectorAll(".kui-button")].filter(
      (b) => shown(b) && b.getAttribute("data-slot") !== "page-more"
    )
    const lead = buttons.filter((b) =>
      b.firstElementChild?.classList.contains("kui-button-icon")
    )
    if (lead.length && lead.length < buttons.length)
      mixed.push(
        `${buttons.length - lead.length}개 없음(${buttons
          .filter((b) => !lead.includes(b))
          .map((b) => b.textContent?.trim())
          .join(" · ")})`
      )
  }
  if (mixed.length)
    violations.push(
      `행동 줄 아이콘 섞임 ${mixed.length} — ${mixed.join(" / ")}. 한 줄의 행동은 모두 icon을 주거나 모두 뺍니다(결정 161 G3-2 · 인쇄 그림은 틀이 줄을 따름)`
    )

  // ⑧ 상품 사진 비율 하나 — 보이는 세로 상품 카드의 그림 틀 비율(카드가 data-ratio로 냄 — 격자 photoRatio · 카드 ratio · 기본 1:1)
  const photoRatios: Record<string, number> = {}
  for (const el of document.querySelectorAll(
    '[data-slot="product-card"][data-orientation="vertical"]'
  )) {
    if (!shown(el)) continue
    const r = el.getAttribute("data-ratio") ?? "1:1"
    photoRatios[r] = (photoRatios[r] ?? 0) + 1
  }
  if (Object.keys(photoRatios).length > 1)
    violations.push(
      `상품 사진 비율 ${Object.keys(photoRatios).length}가지 — ${Object.entries(
        photoRatios
      )
        .map(([r, n]) => `${r}(카드 ${n})`)
        .join(
          " · "
        )}. 한 화면의 상품 사진 비율은 하나입니다(기초 5) — 격자마다 CardGrid photoRatio를 같게, 격자 밖 카드는 ProductCard ratio를 같게 줍니다`
    )

  if (upward.breadcrumb && upward.parent)
    violations.push(
      `상위 이동 둘 — 현재 위치(Breadcrumb ${upward.breadcrumb})와 머리 상위 링크(parentLink ${upward.parent})가 함께 있습니다. 현재 위치가 있는 셸(AdminFrame)에서는 header.parentLink를 넘기지 않습니다(목록 조건은 SetCrumb parentHref · 규칙 4.7)`
    )
  // ⑨ 크기 0인 그림 — 보이는 그림 틀(체크: display · content-visibility · visibility)의 폭 · 높이
  const seen = (el: Element) =>
    typeof el.checkVisibility === "function"
      ? el.checkVisibility({ visibilityProperty: true })
      : shown(el)
  const zeroPhotos: string[] = []
  for (const el of document.querySelectorAll(
    '[data-slot="photo"],[data-photo]'
  )) {
    if (!seen(el)) continue
    const r = el.getBoundingClientRect()
    if (r.width >= 1 && r.height >= 1) continue
    const name =
      el.getAttribute("aria-label") ?? el.querySelector("img")?.alt ?? ""
    zeroPhotos.push(
      `${el.getAttribute("data-slot") ?? el.localName}${name ? `(${name})` : ""} ${Math.round(r.width * 10) / 10}×${Math.round(r.height * 10) / 10}`
    )
  }
  if (zeroPhotos.length)
    violations.push(
      `크기 0인 그림 ${zeroPhotos.length} — ${[...new Set(zeroPhotos)].join(" · ")}. 그림 틀(Photo)은 폭을 감싸는 칸에서 받고 높이는 비율이 정합니다 — 세로 flex 안의 mx-auto 감쌈 · 폭 없는 감쌈은 내용 폭(0)으로 줄어듭니다: 감쌈에 폭을 주거나 Row · Split의 칸에 둡니다(빈틈 F9)`
    )

  // ⑩ 잘린 글 — 글 줄 상자(Range.getClientRects)를 잘라 내는 조상들의 보이는 상자와 대어 「일부만 보이는 줄」을 센다
  type Box = { l: number; t: number; r: number; b: number }
  const EDGE = 1
  const SKIP_TEXT = new Set([
    "script",
    "style",
    "noscript",
    "template",
    "title",
    "textarea",
    "select",
    "option",
  ])
  /** 화면 읽기 전용 숨김(sr-only · visually-hidden) — clip · clip-path · 잘라 내는 1px 상자(자기 또는 조상) */
  const srMemo = new Map<Element, boolean>()
  const srOnly = (el: Element | null): boolean => {
    if (!el || el === document.body || el === document.documentElement)
      return false
    const memo = srMemo.get(el)
    if (memo !== undefined) return memo
    const cs = getComputedStyle(el)
    const r = el.getBoundingClientRect()
    const hit =
      (cs.position === "absolute" && cs.clip !== "auto" && cs.clip !== "") ||
      cs.clipPath !== "none" ||
      (cs.overflowX !== "visible" && (r.width <= 1 || r.height <= 1)) ||
      srOnly(el.parentElement)
    srMemo.set(el, hit)
    return hit
  }
  /** 요소의 안쪽(패딩) 상자 — 넘친 것을 자르는 자리 */
  const paddingBox = (el: Element, cs: CSSStyleDeclaration): Box => {
    const r = el.getBoundingClientRect()
    return {
      l: r.left + px(cs.borderLeftWidth),
      t: r.top + px(cs.borderTopWidth),
      r: r.right - px(cs.borderRightWidth),
      b: r.bottom - px(cs.borderBottomWidth),
    }
  }
  const boxOnly = /^(?:inline|contents|none|table-row|table-row-group)$/
  /** 글을 품은 요소에서 위로 — 잘라 내는 상자들의 겹친 곳(축마다: hidden · clip이면 자름 · auto · scroll이면 그 축은 거기서 멈춤 ·
   *  말줄임 요소는 가로 축을 자르는 곳이 아니라 접는 곳(fl · fr — 가장 가까운 것 하나: 줄의 가로 끝을 그 상자로 접은 뒤 바깥 조상에 댐) ·
   *  position: absolute는 담는 블록까지 건너뜀 · fixed에서 멈춤 · 문서 스크롤 html · body는 자르지 않음) */
  type Clip = Box & { fl: number; fr: number }
  const clipMemo = new Map<Element, Clip | null>()
  const clipOf = (from: Element): Clip | null => {
    if (clipMemo.has(from)) return clipMemo.get(from)!
    const c: Clip = {
      l: -Infinity,
      t: -Infinity,
      r: Infinity,
      b: Infinity,
      fl: -Infinity,
      fr: Infinity,
    }
    let folded = false
    let doneX = false
    let doneY = false
    let any = false
    const apply = (a: Element, cs: CSSStyleDeclaration) => {
      if (boxOnly.test(cs.display)) return
      const ox = cs.overflowX
      const oy = cs.overflowY
      if (ox === "visible" && oy === "visible") return
      const p = paddingBox(a, cs)
      if (!doneX) {
        if (ox === "auto" || ox === "scroll") doneX = true
        else if (ox !== "visible" && cs.textOverflow === "ellipsis") {
          if (!folded) [c.fl, c.fr, folded] = [p.l, p.r, true]
        } else if (ox !== "visible") {
          c.l = Math.max(c.l, p.l)
          c.r = Math.min(c.r, p.r)
          any = true
        }
      }
      if (!doneY) {
        if (oy === "auto" || oy === "scroll") doneY = true
        else if (oy !== "visible") {
          c.t = Math.max(c.t, p.t)
          c.b = Math.min(c.b, p.b)
          any = true
        }
      }
    }
    apply(from, getComputedStyle(from))
    let x: Element = from
    let abs = false
    while (!(doneX && doneY)) {
      const xs = getComputedStyle(x)
      if (xs.position === "fixed") break
      if (xs.position === "absolute") abs = true
      const a = x.parentElement
      if (!a || a === document.body || a === document.documentElement) break
      const as = getComputedStyle(a)
      x = a
      if (abs) {
        if (as.position === "static" && as.transform === "none") continue
        abs = false
      }
      apply(a, as)
    }
    const out = any ? c : null
    clipMemo.set(from, out)
    return out
  }
  const clipped = new Map<Element, string>()
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  const range = document.createRange()
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const text = (n.nodeValue ?? "").trim()
    const el = n.parentElement
    if (!text || !el || clipped.has(el)) continue
    if (SKIP_TEXT.has(el.localName) || el.closest("svg")) continue
    if (
      (typeof el.checkVisibility === "function" &&
        !el.checkVisibility({
          visibilityProperty: true,
          opacityProperty: true,
        })) ||
      !shown(el) ||
      srOnly(el)
    )
      continue
    const c = clipOf(el)
    if (!c) continue
    const lh = px(getComputedStyle(el).lineHeight)
    range.selectNodeContents(n)
    for (const q of range.getClientRects()) {
      if (q.width < EDGE || q.height < EDGE) continue
      // 줄의 세로 끝은 줄 높이 — 글자 상자(글꼴의 오름 · 내림)가 줄 높이보다 크면 그만큼은 잘려도 글이 아니다
      const half = lh && lh < q.height ? lh / 2 : q.height / 2
      const mid = (q.top + q.bottom) / 2
      // 말줄임 요소 안 줄은 그 상자에서 접힌다 — 가로 끝을 그 상자로
      const line = {
        l: Math.max(q.left, c.fl),
        r: Math.min(q.right, c.fr),
        t: mid - half,
        b: mid + half,
      }
      // 모두 가려진 줄은 보이지 않는 것(넘김 칸 밖 장 · 닫힌 접힘)
      if (
        Math.min(line.r, c.r) - Math.max(line.l, c.l) < EDGE ||
        Math.min(line.b, c.b) - Math.max(line.t, c.t) < EDGE
      )
        continue
      const sides = [
        line.t < c.t - EDGE && "위",
        line.b > c.b + EDGE && "아래",
        line.l < c.l - EDGE && "왼쪽",
        line.r > c.r + EDGE && "오른쪽",
      ].filter(Boolean)
      if (!sides.length) continue
      const cls = [...el.classList].find((k) => k.startsWith("kui-"))
      const slot = el.closest("[data-slot]")?.getAttribute("data-slot")
      clipped.set(
        el,
        `“${text.slice(0, 16)}${text.length > 16 ? "…" : ""}” ${el.localName}${cls ? `.${cls}` : ""}${slot ? `(${slot})` : ""} — ${sides.join(" · ")}`
      )
      break
    }
  }
  const clippedText = [...clipped.values()]
  if (clippedText.length)
    violations.push(
      `잘린 글 ${clippedText.length} — ${clippedText.slice(0, 6).join(" / ")}${clippedText.length > 6 ? ` 외 ${clippedText.length - 6}` : ""}. 글 줄이 잘라 내는 상자(overflow hidden) 밖으로 나가 보이다 맙니다 — 줄 수를 칸에 맞추거나(줄 제한은 그 글 요소에 — 말줄임) 상자가 글을 담게 크기를 풉니다(빈틈 F13)`
    )

  return {
    violations,
    surfaces: surfaces.length,
    nested,
    primary,
    radii,
    font,
    placement,
    upward,
    photoRatios,
    zeroPhotos,
    clippedText,
  }
}

/** 그린 쪽을 잰다 — violations가 비면 통과 */
export async function checkRender(
  page: EvaluatePage,
  options: RenderCheckOptions = {}
): Promise<RenderReport> {
  const notSurface: Record<string, Record<string, string>> = {}
  for (const [name, not] of Object.entries(NOT_SURFACE))
    if (not !== true && KUI_SURFACES[name])
      notSurface[KUI_SURFACES[name]] = { ...not }
  const arg: Arg = {
    surfaces: { ...KUI_SURFACES },
    notSurface,
    controls: CONTROL_TAGS,
    allow: [...NESTING_ALLOWED, ...(options.allowNested ?? [])],
    maxPrimary: options.maxPrimary ?? 2,
    font: options.font ?? "pretendard",
    placement: KUI_PLACEMENT,
  }
  return page.evaluate(inPage, arg)
}
