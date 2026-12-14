// 쇼케이스 재설계 시안 v2(결정 211 · mid-fi 정적 HTML) — 레지스트리 · 매니페스트 · 명세 · 문서의 실제 데이터로 만든다. 레포 루트에서:
//   node research/쇼케이스-설계/시안/만들기.mjs
// 미리보기 그림은 미리보기-찍기.mjs가 실제 컴포넌트를 렌더해 찍은 것(../캡처/미리보기 — git 밖).
// 원본은 research/쇼케이스-설계/미리보기/(card 125 · ex/button 8 · hero) — 구현 때 그대로 예제 파일이 된다.
// 색 · 크기는 패키지 CSS(tokens.css · 기본 테마 · 시드)를 그대로 링크 — 크롬은 무채색 바탕 + 청록 강조(시안.css 머리)
// 숫자는 손으로 적지 않는다 — 레지스트리 · examples.json · RULES · tokens.json에서 센다(결정 209)
import fs from "node:fs"
import path from "node:path"
import { parts } from "../../../scripts/lib/paths.mjs"
import { RULES } from "../../../components/lint/rules.ts"

const DIR = "research/쇼케이스-설계/시안"
const PVSRC = "research/쇼케이스-설계/미리보기"
const PVIMG = "research/쇼케이스-설계/캡처/미리보기"
const PV = "../캡처/미리보기"
const SNAP = "../캡처/조각"
const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")
const code = (s) => esc(s).replace(/`([^`]+)`/g, "<code>$1</code>")

// ── 데이터 ──────────────────────────────────────────────
const all = parts()
const comps = all.filter((p) => p.group !== "템플릿")
const tmpls = all.filter((p) => p.group === "템플릿")
const groups = []
for (const p of comps) {
  let g = groups.find((x) => x.name === p.group)
  if (!g) groups.push((g = { name: p.group, items: [] }))
  g.items.push(p)
}
const MANI = "components/manifest/components"
const manifests = fs.readdirSync(MANI).map((f) => JSON.parse(fs.readFileSync(path.join(MANI, f), "utf8")))
const first = (p) => p.name.split(" · ")[0].replace(/\*$/, "")
const mani = (p) =>
  manifests.find((m) => m.part?.slug === p.slug && m.name === first(p)) ?? manifests.find((m) => m.part?.slug === p.slug)
const pvImg = (slug) => (fs.existsSync(`${PVIMG}/card-${slug}.png`) ? `${PV}/card-${slug}.png` : null)
const EXJ = JSON.parse(fs.readFileSync("examples/examples.json", "utf8"))
const ruleCount = Object.keys(RULES).length
const tokenCount = (() => {
  let n = 0
  const walk = (o) => {
    if (o && typeof o === "object") {
      if ("$value" in o) n++
      else for (const v of Object.values(o)) walk(v)
    }
  }
  walk(JSON.parse(fs.readFileSync("components/tokens/tokens.json", "utf8")))
  return n
})()
const SEEDS = JSON.parse(fs.readFileSync("app/_themes/seeds.json", "utf8"))

// 명세의 컴포넌트 절 — 속성 표(뜻) · 키보드 표 · 접근성 · 테스트 줄
function spec(p) {
  for (const f of fs.readdirSync("docs/명세").filter((f) => f.endsWith(".md"))) {
    const src = fs.readFileSync(`docs/명세/${f}`, "utf8")
    const at = src.search(new RegExp(`^### ${p.no} `, "m"))
    if (at < 0) continue
    const rest = src.slice(at + 4)
    const end = rest.search(/^### /m)
    const body = end > 0 ? rest.slice(0, end) : rest
    const table = (re) => {
      const m = body.match(re)
      return m ? m[1].trim().split("\n").slice(2).map((l) => l.split(/(?<!\\)\|/).slice(1, -1).map((c) => c.trim().replace(/\\\|/g, "|"))) : []
    }
    const meaning = {}
    for (const [names, , def, mean] of table(/- 속성:\s*\n\n((?:\|[^\n]*\n)+)/)) {
      const ns = [...names.matchAll(/`([^`]+)`/g)].map((x) => x[1])
      // 이름 셋 이상을 한 줄에 묶은 행(RAC 그대로 넘기는 속성들)의 「뜻」은 속성 하나의 설명이 아니다 — 묶음 표시만 남긴다
      const clean = (t) => t.replace(/\s*\[만든 쪽[^\]]*\]/g, "").trim()
      const defs = ns.length === 2 && def.includes(" · ") ? def.split(" · ") : null
      ns.forEach((n, i) => (meaning[n] = ns.length > 2 ? { mean: "", def, group: clean(mean) } : { mean: clean(mean), def: defs ? defs[i] : def }))
    }
    return {
      file: f,
      meaning,
      keys: table(/- 키보드[^\n]*\n\n((?:\|[^\n]*\n)+)/),
      keyNote: body.match(/^- 키보드: ([^\n]*)/m)?.[1] ?? "",
      a11y: body.match(/^- 접근성: ([^\n]*)/m)?.[1] ?? "",
      tests: body.match(/^- 테스트: ([^\n]*)/m)?.[1] ?? "",
      focus: body.match(/포커스 공통 가-8/) ? (fs.readFileSync("docs/명세/00-공통.md", "utf8").match(/^- (포커스 링: [^\n]*)/m)?.[1] ?? "") + " (00-공통 5절)" : "",
    }
  }
  return { meaning: {}, keys: [], keyNote: "", a11y: "", tests: "", focus: "" }
}
// 원본 JSDoc(dist .d.ts) — 매니페스트 생성기가 아직 읽지 않는 설명(설계 7-⑤)
function jsdoc(m) {
  const f = (m?.path ?? "").replace(/^dist\//, "dist/")
  if (!fs.existsSync(f)) return {}
  const src = fs.readFileSync(f, "utf8")
  const out = {}
  for (const x of src.matchAll(/\/\*\*\s*([\s\S]*?)\s*\*\/\s*\n\s*([\w$]+)\??:/g)) out[x[2]] = x[1].replace(/\n\s*\*\s?/g, " ").trim()
  return out
}

// ── 검색 색인(헤더 · 결과 페이지가 같은 것) ─────────────
const DOCS = [
  ["docs/intro.md", "시작하기", "/get-started"],
  ["docs/getting-started.md", "시작하기", "/get-started/install"],
  ["docs/ai-agents.md", "시작하기", "/get-started/ai-agents"],
  ["docs/checks.md", "시작하기", "/get-started/checks"],
  ["docs/theming.md", "파운데이션", "/foundations/theming"],
  ["docs/composition.md", "패턴", "/patterns"],
  ["docs/templates.md", "템플릿", "/templates"],
  ["docs/support.md", "가이드라인", "/guidelines/accessibility"],
]
const slugify = (s) => s.toLowerCase().replace(/`/g, "").replace(/[^a-z0-9가-힣]+/g, "-").replace(/^-|-$/g, "")
const INDEX = [
  ...all.map((p) => {
    const m = mani(p)
    const aliases = [...new Set([...(m?.replaces?.heroui ?? []), ...p.name.split(" · ").slice(1).map((x) => x.replace(/\*$/, ""))])]
    return {
      k: p.group === "템플릿" ? "템플릿" : "컴포넌트",
      t: first(p),
      ko: p.title,
      p: p.group === "템플릿" ? "템플릿" : `컴포넌트 › ${p.group}`,
      d: m?.summary ?? "",
      a: aliases,
      u: p.slug === "button" ? "button.html" : `#/components/${p.slug}`,
    }
  }),
  ...DOCS.flatMap(([f, k, base]) => {
    const out = []
    let page = ""
    let head = null
    for (const line of fs.readFileSync(f, "utf8").split("\n")) {
      const h = line.match(/^(#{1,3}) (.+)/)
      if (h) {
        if (h[1] === "#") page = h[2]
        head = { k, t: h[2].replace(/`/g, ""), ko: "", p: h[1] === "#" ? k : `${k} › ${page}`, d: "", a: [], u: `#${base}${h[1] === "#" ? "" : "#" + slugify(h[2])}` }
        out.push(head)
      } else if (head && !head.d && line.trim() && !/^[|`>-]/.test(line.trim())) head.d = line.replace(/[`*]/g, "").slice(0, 140)
    }
    return out
  }),
]
const KINDS = ["컴포넌트", "시작하기", "파운데이션", "패턴", "템플릿", "가이드라인"]

// ── 공용 조각 ────────────────────────────────────────────
const svg = (d, extra = "") => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"${extra}>${d}</svg>`
const I = {
  search: svg('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>'),
  gear: svg('<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>'),
  moon: svg('<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>'),
  sun: svg('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'),
  gh: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-3.2 19.5c.5.1.7-.2.7-.5v-1.7c-2.8.6-3.4-1.3-3.4-1.3-.5-1.2-1.1-1.5-1.1-1.5-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.6 2.4 1.1 3 .9.1-.7.4-1.1.6-1.4-2.2-.3-4.6-1.1-4.6-5 0-1.1.4-2 1-2.7-.1-.3-.4-1.3.1-2.7 0 0 .8-.3 2.8 1a9.6 9.6 0 0 1 5 0c1.9-1.3 2.8-1 2.8-1 .5 1.4.2 2.4.1 2.7.6.7 1 1.6 1 2.7 0 3.9-2.4 4.7-4.6 5 .4.3.7.9.7 1.9V21c0 .3.2.6.7.5A10 10 0 0 0 12 2z"/></svg>`,
  menu: svg('<path d="M4 7h16M4 12h16M4 17h16"/>'),
  close: svg('<path d="M6 6l12 12M18 6 6 18"/>'),
}
const NAV = [
  ["시작하기", "get-started"],
  ["파운데이션", "foundations"],
  ["컴포넌트", "components"],
  ["패턴", "patterns"],
  ["템플릿", "templates"],
  ["가이드라인", "guidelines"],
]
// 보기 설정 — 각 설정이 무엇을 바꾸는지와 실제 토큰 값(components/styles/tokens.css · 보통 밀도 기준)
const DENS = [
  ["촘촘", "compact", "높이 32 · 글 14"],
  ["보통", "regular", "높이 40 · 글 16"],
  ["넉넉", "roomy", "높이 48 · 글 18"],
]
const RADI = [
  ["기본", "base", "컨트롤 6 · 카드 8 · 다이얼로그 12"],
  ["한 단계 둥글게", "up", "컨트롤 8 · 카드 12 · 다이얼로그 16"],
]
// 설정 조작 — 넓은 화면은 헤더 메뉴, 좁은 화면은 드로어에 같은 것(id 앞붙이로 나눔)
const settingsBody = (px) => `    <div class="opt"><span class="lb" id="${px}o-theme">테마</span><p class="ds">컴포넌트의 색 묶음(강조 · 바탕 · 글 · 선)을 바꿉니다. 모양 · 크기는 그대로입니다.</p>
      <div class="sel" role="button" tabindex="0" aria-labelledby="${px}o-theme" aria-haspopup="listbox"><span class="sw" style="background:#5d811e"></span>기본(대런 연두)<span class="chev" aria-hidden="true">▾</span></div>
      <span class="val">기본 테마 + 시드 ${SEEDS.length}개(${SEEDS.slice(0, 4).map((s) => s.name).join(" · ")} …)</span></div>
    <div class="opt"><span class="lb" id="${px}o-dens">밀도</span><p class="ds">컨트롤의 높이 · 글 크기 · 안쪽 여백을 함께 바꿉니다.</p>
      <div class="seg" role="radiogroup" aria-labelledby="${px}o-dens">${DENS.map(([t, , v], i) => `<span role="radio" tabindex="${i === 1 ? 0 : -1}" aria-checked="${i === 1}" title="${v}">${t}</span>`).join("")}</div>
      <span class="val">${DENS.map(([t, , v]) => `${t} ${v}`).join(" · ")}</span></div>
    <div class="opt"><span class="lb" id="${px}o-rad">Radius</span><p class="ds">버튼 · 입력 · 카드 · 다이얼로그의 radius를 바꿉니다.</p>
      <div class="seg" role="radiogroup" aria-labelledby="${px}o-rad">${RADI.map(([t], i) => `<span role="radio" tabindex="${i === 0 ? 0 : -1}" aria-checked="${i === 0}">${t}</span>`).join("")}</div>
      <span class="val">${RADI.map(([t, , v]) => `${t}: ${v}`).join(" / ")} (보통 밀도)</span></div>`
const settings = `<div class="set">
  <button class="ib d-only" id="set-btn" aria-label="미리보기 설정" aria-haspopup="dialog" aria-expanded="false" aria-controls="set-pop">${I.gear}</button>
  <div class="pop" id="set-pop" role="dialog" aria-labelledby="set-h" hidden>
    <h2 id="set-h">미리보기 설정</h2>
    <p class="scope">문서 안 미리보기 상자에만 닿습니다. 문서 글 · 사이드바 · 헤더는 그대로입니다.</p>
    ${settingsBody("")}
    <p class="mode">${I.moon.replace("<svg", '<svg width="16" height="16"')}라이트 · 다크는 헤더의 달 버튼입니다 — 문서 사이트 전체에 닿습니다.</p>
    <div class="foot"><span class="dim" style="font-size:12px;color:var(--muted)">고른 값은 주소에 남습니다(?theme · density · radius)</span><span class="btn o s">기본값으로</span></div>
  </div>
</div>`
const header = (active, { q = "" } = {}) => `<header class="hd" id="hd">
  <button class="ib m-only" id="menu-btn" aria-label="메뉴" aria-expanded="false" aria-controls="drawer">${I.menu}</button>
  <a class="brand" href="home.html"><span class="mark" aria-hidden="true"></span>kriedombu-ui<span class="ver">v0.9.1</span></a>
  <nav class="nav" aria-label="주 메뉴">${NAV.map(([t, k]) => `<a href="${k === "components" ? "components.html" : "#"}"${k === active ? ' aria-current="page"' : ""}>${t}</a>`).join("")}</nav>
  <div class="tools">
    <form class="qs" role="search" action="search.html">
      <div class="box">${I.search}<label class="sr" for="q">문서 검색</label><input id="q" name="q" type="search" placeholder="문서 검색" autocomplete="off" role="combobox" aria-expanded="false" aria-controls="q-list" aria-autocomplete="list" value="${esc(q)}"><kbd class="k d-only" aria-hidden="true">/</kbd></div>
      <div class="drop" id="q-drop" hidden><div role="listbox" id="q-list" aria-label="검색 결과"></div></div>
    </form>
    <button class="ib m-only" id="q-open" aria-label="문서 검색">${I.search}</button>
    <button class="ib m-close" id="q-close" aria-label="검색 닫기">${I.close}</button>
    ${settings}
    <button class="ib" id="mode" aria-label="다크 모드로 변경">${I.moon}</button>
    <a class="ib d-only" href="#" aria-label="GitHub">${I.gh}</a>
  </div>
</header>`
const sideTree = (current) => `<a class="gl" href="components.html"${current ? "" : ' aria-current="page"'}>컴포넌트 개요</a>
  ${groups
    .map((g) => {
      const open = current ? g.items.some((p) => p.slug === current) : false
      return `<details${open ? " open" : ""}><summary><span>${esc(g.name)}</span><small>${g.items.length}</small></summary>${g.items
        .map((p) => `<a href="${p.slug === "button" ? "button.html" : "#"}"${p.slug === current ? ' aria-current="page"' : ""}>${esc(first(p))}</a>`)
        .join("")}</details>`
    })
    .join("")}`
const sidebar = (current) => `<aside class="side" aria-label="컴포넌트">${sideTree(current)}</aside>`
const drawer = (active, current) => `<div class="drawer" id="drawer" hidden>
  ${NAV.map(([t, k]) => `<a href="${k === "components" ? "components.html" : "#"}"${k === active ? ' aria-current="page"' : ""}>${t}</a>`).join("")}
  ${active === "components" ? `<div class="grp2"><h2>컴포넌트</h2><nav class="side" aria-label="컴포넌트">${sideTree(current)}</nav></div>` : ""}
  <div class="grp2 dset"><h2>미리보기 설정</h2><p class="scope">문서 안 미리보기 상자에만 닿습니다.</p>${settingsBody("d-")}</div>
  <div class="grp2"><a href="#">GitHub</a></div>
</div>`

// 페이지 스크립트 — 검색 combobox · 설정 메뉴 · 모드 · 드로어 · 단축키(시안 전용 · 구현 때 패키지 · 쇼케이스 코드)
const SCRIPT = `
const INDEX = ${JSON.stringify(INDEX)}
const KINDS = ${JSON.stringify(KINDS)}
const $ = (s) => document.querySelector(s)
const escH = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
const hl = (s, q) => { const t = String(s ?? ""); const i = t.toLowerCase().indexOf(q.toLowerCase()); return i < 0 ? escH(t) : escH(t.slice(0, i)) + "<mark>" + escH(t.slice(i, i + q.length)) + "</mark>" + escH(t.slice(i + q.length)) }
function find(q) {
  q = q.trim().toLowerCase(); if (!q) return []
  const out = []
  for (const it of INDEX) {
    const t = it.t.toLowerCase(), ko = (it.ko || "").toLowerCase()
    let score = -1, why = ""
    if (t === q || ko === q) score = 100
    else if (t.startsWith(q) || ko.startsWith(q)) score = 80
    else if (t.includes(q) || ko.includes(q)) score = 60
    else { const a = it.a.find((x) => x.toLowerCase().includes(q)); if (a) { score = 50; why = a } else if ((it.d || "").toLowerCase().includes(q)) score = 20 }
    if (score >= 0) out.push({ ...it, score, why })
  }
  return out.sort((a, b) => b.score - a.score || KINDS.indexOf(a.k) - KINDS.indexOf(b.k))
}
window.__find = find
const row = (it, q, id) => '<div role="option" id="' + id + '" aria-selected="false" data-u="' + it.u + '"><span class="p">' + escH(it.p) + '</span><span class="t">' + hl(it.t, q) + (it.ko ? '<small>' + hl(it.ko, q) + '</small>' : '') + '</span>' + (it.why ? '<span class="d">별칭 일치: ' + hl(it.why, q) + '</span>' : it.d ? '<span class="d">' + hl(it.d, q) + '</span>' : '') + '</div>'
addEventListener("DOMContentLoaded", () => {
  const p = new URLSearchParams(location.search)
  const body = document.body
  // 모드(라이트 · 다크) — 문서 전체
  const mode = $("#mode")
  const setMode = (dark) => {
    body.dataset.theme = dark ? "dark" : "light"
    mode.setAttribute("aria-label", dark ? "라이트 모드로 변경" : "다크 모드로 변경")
    mode.innerHTML = dark ? ${JSON.stringify(I.sun)} : ${JSON.stringify(I.moon)}
    for (const img of document.querySelectorAll("img[data-dark]")) { img.dataset.light ??= img.getAttribute("src"); img.src = dark ? img.dataset.dark : img.dataset.light }
    for (const s of document.querySelectorAll("source[data-dark]")) { s.dataset.light ??= s.getAttribute("srcset"); s.srcset = dark ? s.dataset.dark : s.dataset.light }
  }
  setMode(p.has("dark"))
  mode.addEventListener("click", () => setMode(body.dataset.theme !== "dark"))
  // 설정 메뉴 — 열고 닫기 · Esc · 바깥 누름 → 연 버튼으로 포커스
  const sb = $("#set-btn"), sp = $("#set-pop")
  const setOpen = (o, back = true) => { sp.hidden = !o; sb.setAttribute("aria-expanded", String(o)); if (o) sp.querySelector("[tabindex='0']")?.focus(); else if (back) sb.focus() }
  sb.addEventListener("click", () => setOpen(sp.hidden))
  sp.addEventListener("keydown", (e) => { if (e.key === "Escape") { e.stopPropagation(); setOpen(false) } })
  document.addEventListener("pointerdown", (e) => { if (!sp.hidden && !e.target.closest(".set")) setOpen(false, false) })
  if (p.has("menu")) setOpen(true)
  // 드로어(좁은 화면)
  const mb = $("#menu-btn"), dr = $("#drawer")
  const drOpen = (o) => { dr.hidden = !o; mb.setAttribute("aria-expanded", String(o)); if (!o) mb.focus() }
  mb.addEventListener("click", () => drOpen(dr.hidden))
  dr.addEventListener("keydown", (e) => { if (e.key === "Escape") drOpen(false) })
  if (p.has("drawer")) drOpen(true)
  // 검색 combobox
  const hd = $("#hd"), q = $("#q"), drop = $("#q-drop"), list = $("#q-list")
  let act = -1, items = []
  const close = () => { drop.hidden = true; q.setAttribute("aria-expanded", "false"); q.removeAttribute("aria-activedescendant"); act = -1 }
  const render = () => {
    const v = q.value
    const hits = find(v)
    items = hits.slice(0, 8)
    if (!v.trim()) { close(); return }
    let html = "", last = ""
    if (!items.length) html = '<div class="none">「' + escH(v) + '」와 맞는 문서가 없습니다. 다른 낱말로 찾거나 <a class="ln" href="components.html">컴포넌트 목록</a>을 보십시오.</div>'
    items.forEach((it, i) => { if (it.k !== last) { html += '<div class="gh" role="presentation">' + it.k + '</div>'; last = it.k } html += row(it, v.trim(), "q-o" + i) })
    if (hits.length) html += '<a class="all" href="search.html?q=' + encodeURIComponent(v) + '">모든 결과 ' + hits.length + '건 보기</a><div class="keys" aria-hidden="true"><span>↑↓ 고르기</span><span>↵ 열기</span><span>Esc 닫기</span></div>'
    list.innerHTML = html
    drop.hidden = false; q.setAttribute("aria-expanded", "true"); act = -1; q.removeAttribute("aria-activedescendant")
  }
  const move = (d) => {
    if (!items.length) return
    act = (act + d + items.length) % items.length
    for (const o of list.querySelectorAll("[role=option]")) o.setAttribute("aria-selected", String(o.id === "q-o" + act))
    q.setAttribute("aria-activedescendant", "q-o" + act)
    document.getElementById("q-o" + act)?.scrollIntoView({ block: "nearest" })
  }
  q.addEventListener("input", render)
  q.addEventListener("focus", () => { if (q.value.trim()) render() })
  q.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); if (drop.hidden) render(); move(1) }
    else if (e.key === "ArrowUp") { e.preventDefault(); move(-1) }
    else if (e.key === "Enter" && act >= 0) { e.preventDefault(); location.href = items[act].u }
    else if (e.key === "Escape") { if (!drop.hidden) { e.preventDefault(); close() } else if (hd.classList.contains("searching")) mClose() }
  })
  list.addEventListener("click", (e) => { const o = e.target.closest("[role=option]"); if (o) location.href = o.dataset.u })
  document.addEventListener("pointerdown", (e) => { if (!e.target.closest(".qs")) close() })
  // 좁은 화면 — 돋보기를 누르면 헤더가 검색 줄로
  const mOpen = () => { hd.classList.add("searching"); q.focus() }
  const mClose = () => { hd.classList.remove("searching"); close(); $("#q-open").focus() }
  $("#q-open").addEventListener("click", mOpen)
  $("#q-close").addEventListener("click", mClose)
  // 단축키 — 「/」와 ⌘K · Ctrl+K(글을 쓰는 중이 아닐 때)
  document.addEventListener("keydown", (e) => {
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName ?? "") || document.activeElement?.isContentEditable
    if ((e.key === "/" && !typing) || (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey))) {
      e.preventDefault()
      if (getComputedStyle($(".qs")).display === "none") mOpen(); else q.focus()
    }
  })
  if (p.has("typed")) { q.value = p.get("typed"); if (getComputedStyle($(".qs")).display === "none") hd.classList.add("searching"); q.focus(); render(); if (p.has("arrow")) move(1) }
  window.__ready = true
})
`
const doc = (title, body, { note = "" } = {}) => `<!doctype html>
<html lang="ko" data-kui-theme="seed-8" data-density="regular" data-radius="base">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)} — 시안</title>
<link rel="stylesheet" href="../../../components/styles/tokens.css">
<link rel="stylesheet" href="../../../components/themes/darren-web.css">
<link rel="stylesheet" href="../../../app/_themes/seeds.css">
<link rel="stylesheet" href="시안.css">
</head>
<body data-theme="light">
<script>${SCRIPT}</script>
<a class="skip" href="#main">본문 바로가기</a>
${body}
<div class="wf-note" aria-hidden="true">시안 · ${esc(note || title)}</div>
</body></html>
`

// ── 홈 ──────────────────────────────────────────────────
const DIAG = {
  "get-started": `<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="4" y="12" width="56" height="40" rx="6" fill="var(--surface-secondary)" stroke="var(--border)"/><path d="M14 28l6 4-6 4" stroke="var(--foreground)" stroke-width="2.5" fill="none" stroke-linecap="round"/><rect x="26" y="34" width="18" height="3" rx="1.5" fill="var(--muted)"/></svg>`,
  foundations: `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="20" cy="22" r="10" fill="var(--foreground)"/><circle cx="40" cy="22" r="10" fill="var(--surface-tertiary)" stroke="var(--border)"/><text x="10" y="54" font-size="18" font-weight="700" fill="var(--foreground)">Aa</text><rect x="36" y="42" width="22" height="3" rx="1.5" fill="var(--muted)"/><rect x="36" y="50" width="14" height="3" rx="1.5" fill="var(--muted)"/></svg>`,
  components: `<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="6" y="12" width="26" height="12" rx="4" fill="var(--foreground)"/><rect x="36" y="12" width="22" height="12" rx="4" fill="var(--background)" stroke="var(--control-line)"/><rect x="6" y="32" width="52" height="12" rx="4" fill="var(--background)" stroke="var(--control-line)"/><rect x="44" y="35" width="11" height="6" rx="3" fill="var(--foreground)"/><rect x="6" y="50" width="20" height="6" rx="3" fill="var(--surface-tertiary)"/></svg>`,
  patterns: `<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="6" y="8" width="16" height="14" rx="3" fill="var(--background)" stroke="var(--border)"/><rect x="24" y="8" width="16" height="14" rx="3" fill="var(--background)" stroke="var(--border)"/><rect x="42" y="8" width="16" height="14" rx="3" fill="var(--background)" stroke="var(--border)"/><rect x="6" y="28" width="34" height="28" rx="3" fill="var(--surface-tertiary)" stroke="var(--border)"/><rect x="42" y="28" width="16" height="28" rx="3" fill="var(--background)" stroke="var(--border)"/></svg>`,
  templates: `<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="4" y="6" width="56" height="52" rx="5" fill="var(--background)" stroke="var(--border)"/><rect x="4" y="6" width="56" height="9" rx="4" fill="var(--surface-tertiary)"/><rect x="9" y="20" width="12" height="33" rx="2" fill="var(--surface-secondary)"/><rect x="25" y="20" width="30" height="7" rx="2" fill="var(--surface-tertiary)"/><rect x="25" y="31" width="30" height="22" rx="2" fill="var(--surface-secondary)"/></svg>`,
  guidelines: `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="22" cy="32" r="15" fill="var(--surface-secondary)" stroke="var(--foreground)" stroke-width="2"/><path d="m15 32 5 5 9-10" stroke="var(--foreground)" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/><rect x="42" y="24" width="16" height="3" rx="1.5" fill="var(--muted)"/><rect x="42" y="31" width="12" height="3" rx="1.5" fill="var(--muted)"/><rect x="42" y="38" width="14" height="3" rx="1.5" fill="var(--muted)"/></svg>`,
}
// 영역마다 역할(무엇을 하러 가는 곳) · 들어 있는 것 · 센 수
const AREAS = [
  ["get-started", "시작하기", "처음 설치해 첫 화면을 띄울 때 갑니다.", "설치 · PostCSS · 앱 CSS · 루트 레이아웃 · 검사 도구 · AI 에이전트", `문서 ${DOCS.filter(([, k]) => k === "시작하기").length}개`],
  ["foundations", "파운데이션", "색 · 글 · 간격 값이 어디서 오고 어떻게 고르는지 볼 때 갑니다.", "테마 만들기 · 색 역할 · 타이포그래피 · 간격 · Radius · 밀도", `토큰 ${tokenCount}개 · 시드 테마 ${SEEDS.length}개`],
  ["components", "컴포넌트", "화면에 놓을 컴포넌트를 고르고 속성 · 키보드 동작을 확인할 때 갑니다.", "기능별 묶음 — 버튼 · 선택 · 입력 · 다이얼로그 · 표와 목록 …", `${groups.length}개 묶음 · ${comps.length}개`],
  ["patterns", "패턴", "컴포넌트를 어떻게 놓고 묶는지(간격 · 카드 그리드 · 열 나눔) 정할 때 갑니다.", "부모가 쥐는 간격 · 카드 그리드 · 열 나눔 · 필터 열", `컴포지션 린트 ${ruleCount}규칙`],
  ["templates", "템플릿", "화면의 뼈대(셸 · 페이지 템플릿)를 고를 때 갑니다.", "셸 — 사이트 · 어드민 · 빈 셸 / 페이지 템플릿 — 목록 · 상세 · 폼 …", `셸 ${EXJ.frames.length} · 페이지 ${EXJ.pages.length} · 템플릿 컴포넌트 ${tmpls.length}`],
  ["guidelines", "가이드라인", "접근성 기준 · 지원 브라우저 · 버전 규칙을 확인할 때 갑니다.", "접근성(WCAG 2.2 AA) · 스크린 리더 · 브라우저 · 버전", "문서 1개"],
]
const BOXES = (() => {
  try { return JSON.parse(fs.readFileSync(`${PVIMG}/boxes.json`, "utf8")).hero ?? [] } catch { return [] }
})()
const HERO_W = 560
const HERO_H = 400
const markMani = (name) => manifests.find((m) => m.name === name)
const home = doc(
  "개요",
  `${header("")}
${drawer("")}
<main id="main">
  <section class="hero"><div class="wrap">
    <div>
      <p class="eyebrow">kriedombu-ui 디자인 시스템</p>
      <h1 class="h1x">웹과 어드민이 함께 쓰는<br>React 디자인 시스템</h1>
      <p class="lead">값은 Radix Themes, 쓰는 규칙은 Carbon, 동작은 WAI-ARIA APG를 따릅니다. 접근성은 WCAG 2.2 AA를 지킵니다. 화면은 색 · 밀도 · 배치만 고릅니다.</p>
      <div class="cta"><span class="btn p">시작하기</span><a class="btn o" href="components.html">컴포넌트 보기</a></div>
      <div class="install"><code>pnpm add kriedombu-ui</code><span class="cp">복사</span></div>
    </div>
    <figure style="margin:0"><div class="anno">
      <div class="scene">
        <img src="${PV}/hero.png" data-dark="${PV}/hero-dark.png" alt="프로젝트 설정 화면 — 제목, 이름 필드, 공개 범위 선택, 알림 스위치, 취소와 저장 버튼">
        ${BOXES.map((b, i) => `<span class="box" style="left:${((b.x - 4) / HERO_W) * 100}%;top:${((b.y - 4) / HERO_H) * 100}%;width:${((b.w + 8) / HERO_W) * 100}%;height:${((b.h + 8) / HERO_H) * 100}%"></span><span class="pin" style="left:${((b.x + b.w + 2) / HERO_W) * 100}%;top:${((b.y - 2) / HERO_H) * 100}%" aria-hidden="true">${i + 1}</span>`).join("")}
      </div>
      <ol aria-label="그림 속 컴포넌트">${BOXES.map((b) => `<li><span><b>${esc(b.mark)}</b>${esc(markMani(b.mark)?.summary ?? "")}</span></li>`).join("")}</ol>
    </div><figcaption class="anno-note">실제 컴포넌트를 렌더한 장면입니다. 번호 옆 설명은 각 컴포넌트 매니페스트의 「사용할 때」 글입니다.</figcaption></figure>
  </div></section>

  <div class="wrap lift">
    <section aria-labelledby="areas-h"><h2 class="sr" id="areas-h">시스템 구성</h2>
      <div class="areas">${AREAS.map(([k, t, role, has, n]) => `<a class="area" href="${k === "components" ? "components.html" : "#"}">${DIAG[k]}<span><span class="t" style="display:block">${t}</span><span class="role" style="display:block">${role}</span><span class="has" style="display:block">${has}</span><span class="n" style="display:block">${n}</span></span></a>`).join("")}</div>
    </section>
    <section class="sec"><h2 class="h2x">누가 쓰나요</h2><p class="sub">하는 일에 맞는 곳에서 시작합니다.</p>
      <div class="tiles3">
        <a class="box3" href="#"><span class="t">앱 개발자</span><span class="d">설치부터 첫 화면까지 — PostCSS · 앱 CSS · 루트 레이아웃 · 오류 화면</span><span class="n ln">시작하기 → 설치</span></a>
        <a class="box3" href="#"><span class="t">AI 에이전트</span><span class="d">컴포넌트 매니페스트 · 예제 페이지 ${EXJ.pages.length}개 · 앱 AGENTS.md · 컴포지션 린트로 화면을 조합</span><span class="n ln">시작하기 → AI 에이전트</span></a>
        <a class="box3" href="#"><span class="t">기여자</span><span class="d">새 컴포넌트를 두는 자리 · 검사 · 버전 올리기</span><span class="n ln">가이드라인 → 기여</span></a>
      </div>
    </section>
    <section class="sec"><h2 class="h2x">원칙</h2><p class="sub">이 시스템이 결정을 내리는 방법입니다.</p>
      <div class="principles">
        <div><div class="no">01</div><h3>시스템이 정하고 화면이 따릅니다</h3><p>화면이 고르는 것은 색 값 · 밀도 하나 · 배치 셋뿐입니다. 컴포넌트 모양을 화면에서 덮어쓰지 않습니다.</p></div>
        <div><div class="no">02</div><h3>지어내지 않고 레퍼런스에서 고릅니다</h3><p>값 = Radix Themes · 쓰는 규칙 = Carbon · 동작 = WAI-ARIA APG · 토큰 형식 = DTCG 2025.10.</p></div>
        <div><div class="no">03</div><h3>규칙은 코드가 지킵니다</h3><p>컴포지션 린트 ${ruleCount}규칙과 렌더 검사가 화면이 시스템을 벗어나는 것을 막습니다.</p></div>
      </div>
    </section>
  </div>

  <section class="showcase"><div class="wrap">
    <div class="head"><h2>활용 사례</h2><a class="cp" href="#">모두 보기</a></div>
    <p>이 시스템으로 만든 예시 화면입니다. 실제 서비스가 아닙니다.</p>
    <div class="thumbs">${EXJ.pages.slice(0, 4).map((e) => `<a class="thumb" href="#"><img src="${SNAP}/ex-${e.slug}.png" alt=""><span>${esc(e.title)}</span></a>`).join("")}</div>
  </div></section>
</main>
<footer class="ft"><div class="wrap"><span>kriedombu-ui v0.9.1</span><a href="#">변경 기록</a><a href="#">GitHub</a></div></footer>`,
  { note: "홈" },
)

// ── 목록 ────────────────────────────────────────────────
// 묶음마다 한 줄 설명(무엇을 하는 컴포넌트들인가)
const GROUP_NOTE = {
  버튼: "누르면 그 자리에서 일을 하거나 다른 곳으로 가는 컴포넌트입니다.",
  선택: "보기 가운데 고르거나 켜고 끄는 컴포넌트입니다.",
  입력: "글 · 수 · 날짜 · 파일을 받는 필드입니다.",
  "다이얼로그와 시트": "화면 위에 겹쳐 묻거나 받는 창입니다.",
  알림: "일의 결과 · 문제를 알리는 줄과 상자입니다.",
  "상태 표시": "진행 · 상태 · 개수를 보이는 표시입니다.",
  "표와 목록": "여러 항목을 줄로 보이고 고치는 컴포넌트입니다.",
  "카드와 패널": "관련된 내용을 한 덩어리로 묶는 컴포넌트입니다.",
  사진: "사진 · 비율 · 갤러리를 보이는 컴포넌트입니다.",
  차트: "수를 그림으로 비교하는 컴포넌트입니다.",
  배치: "컴포넌트 사이의 너비 · 열 · 나눔을 정하는 컴포넌트입니다.",
  이동: "현재 위치를 알리고 다른 곳으로 옮겨 가는 컴포넌트입니다.",
  "글과 값": "글 · 수 · 코드를 형식에 맞게 보이는 컴포넌트입니다.",
  "화면 없는 동작": "화면에 그리지 않고 동작만 더하는 훅 · 도우미입니다. 미리보기는 부르는 코드입니다.",
  "상세 값": "상세 화면의 값 자리에 놓는 컴포넌트입니다.",
}
const pcard = (p) => {
  const m = mani(p)
  const img = pvImg(p.slug)
  return `<a class="pc" href="${p.slug === "button" ? "button.html" : "#"}"><div class="media">${img ? `<img src="${img}" data-dark="${img.replace(".png", "-dark.png")}" alt="" loading="lazy">` : ""}</div><div class="body"><div class="t">${esc(first(p))} <small>${esc(p.title)}</small></div><div class="d">${esc(m?.summary ?? "")}</div><div class="n"><span class="badge">${esc(p.layer)}</span></div></div></a>`
}
const list = doc(
  "컴포넌트",
  `${header("components")}
${drawer("components", null)}
<div class="docs wide">
  ${sidebar(null)}
  <main class="main" id="main">
    <h1 class="h1d">컴포넌트</h1>
    <p class="summary">웹과 어드민이 함께 쓰는 ${comps.length}개를 기능별 ${groups.length}개 묶음으로 나눴습니다. 미리보기는 실제 컴포넌트이고 기본 테마 · 보통 밀도입니다.</p>
    <div class="tools-row"><div class="find">${I.search}<span>이 목록에서 찾기</span></div><div class="sel" style="width:180px">단계: 모두<span class="chev" aria-hidden="true">▾</span></div></div>
    ${groups.map((g) => `<section aria-labelledby="g-${slugify(g.name)}"><div class="grp-h"><h2 id="g-${slugify(g.name)}">${esc(g.name)} <small>${g.items.length}</small></h2><p>${esc(GROUP_NOTE[g.name] ?? "")}</p></div><div class="cards">${g.items.map(pcard).join("")}</div></section>`).join("")}
  </main>
</div>`,
  { note: "컴포넌트 목록 — 미리보기는 실제 렌더" },
)

// ── Button 상세 ─────────────────────────────────────────
const bp = comps.find((p) => p.slug === "button")
const bm = mani(bp)
const sp = spec(bp)
const jd = jsdoc(bm)
const idx = comps.indexOf(bp)
const prev = comps[idx - 1]
const next = comps[idx + 1]
// 상황 예제 — 원본 파일(머리 주석 「제목 — 설명」)과 그 렌더
const EXORDER = ["overview", "form-actions", "variants", "danger", "pending", "toolbar", "full-width", "labels"]
const exs = EXORDER.map((id) => {
  const src = fs.readFileSync(`${PVSRC}/ex/button/${id}.tsx`, "utf8")
  const head = src.match(/^\/\/ (.+)$/m)?.[1] ?? id
  const [title, ...rest] = head.split(" — ")
  const body = src
    .replace(/^"use client"\n/, "")
    .replace(/^\/\/ .+\n/, "")
    .replace(/^export const frame = .+\n\n?/m, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
  return { id, title, desc: rest.join(" — "), body }
})
const exBox = (e) => {
  const lines = e.body.split("\n")
  return `<div class="ex"><div class="pv"><picture><source media="(max-width: 639px)" srcset="${PV}/ex-button-${e.id}-n.png" data-dark="${PV}/ex-button-${e.id}-n-dark.png"><img src="${PV}/ex-button-${e.id}.png" data-dark="${PV}/ex-button-${e.id}-dark.png" alt="${esc(e.title)} 예제 미리보기"></picture></div><details><summary><span>tsx · ${lines.length}줄</span><span><b>코드</b> <span class="cp">복사</span></span></summary><pre><code>${esc(e.body)}</code></pre></details><pre class="peek" aria-hidden="true"><code>${esc(lines.slice(0, 4).join("\n"))}</code></pre></div>`
}
// API — 역할별 묶음. 설명은 명세 속성 표 「뜻」 → 매니페스트 → 원본 JSDoc 순. 없으면 「설명 없음」과 채울 우선순위(설계 7-⑤)
const props = Object.entries(bm.props)
const ROLE = [
  ["내용", "버튼에 보이는 것", (k) => /^(children|startIcon|endIcon|labels|icon|title|description)$/.test(k)],
  ["모양", "강조 · 크기 · 너비", (k) => /^(variant|tone|size|fullWidth|layout|align)$/.test(k)],
  ["상태", "처리 중 · 비활성", (k) => /^(is[A-Z]\w*|pendingLabel|showPendingLabel|spinnerPlacement)$/.test(k)],
  ["동작 · 폼", "누를 때 · 폼 제출", (k) => /^(on[A-Z]\w*|type|form|formAction|name|value|href)$/.test(k)],
  ["접근성 · 포커스", "읽히는 이름 · 첫 포커스", (k) => /^(aria-.*|autoFocus|tabIndex|label)$/.test(k)],
  ["내부", "보통 쓰지 않음", () => true],
]
const PRIO = (k, v) => (/^(id|ref|slot|className|style)$/.test(k) ? "P4" : /^(aria-|autoFocus|tabIndex)/.test(k) ? "P3" : v.required || /^(children|onPress|variant)$/.test(k) ? "P1" : "P2")
const descOf = (k, v) => {
  const s = sp.meaning[k]
  if (s?.mean && !/^공통 /.test(s.mean) && s.mean !== "—") return [s.mean, "명세(내부 글 — 다듬을 것)"]
  if (v.description) return [v.description, "매니페스트"]
  if (jd[k]) return [jd[k], "원본 JSDoc"]
  if (s?.mean) return [s.mean, "명세"]
  return null
}
const roleOf = (k) => ROLE.find(([, , f]) => f(k))
const apiGroups = ROLE.map((r) => ({ r, rows: props.filter(([k]) => roleOf(k) === r) })).filter((g) => g.rows.length)
const blanks = props.filter(([k, v]) => !descOf(k, v)).length
const TOC = [
  ["overview", "개요"],
  ["examples", "예제"],
  ...exs.filter((e) => e.id !== "overview").map((e) => [`ex-${e.id}`, e.title, true]),
  ["guidelines", "사용 지침"],
  ["api", "API"],
  ["accessibility", "접근성"],
]
const tocLinks = (cls = "") => TOC.map(([id, t, sub], i) => `<a href="#${id}"${sub ? ' class="s2"' : ""}${i === 0 && cls ? ' aria-current="location"' : ""}>${esc(t)}</a>`).join("")
const buttonPage = doc(
  "Button",
  `${header("components")}
${drawer("components", "button")}
<div class="docs">
  ${sidebar("button")}
  <main class="main" id="main">
    <nav class="crumb" aria-label="경로"><a href="components.html">컴포넌트</a><span aria-hidden="true">/</span><a href="#">${esc(bp.group)}</a></nav>
    <h1 class="h1d">${esc(bm.name)} <small>${esc(bp.title)}</small></h1>
    <p class="summary">${esc(bm.summary)}</p>
    <div class="meta"><span class="badge">${esc(bp.layer)}</span><span class="sep"></span><a href="#">GitHub 원본</a><a href="#">변경 기록</a></div>
    <div class="imp"><code>${esc(bm.import)}</code><span class="cp">복사</span></div>
    <details class="toc-m"><summary>이 페이지 <span>${TOC.length}개 절</span></summary><nav aria-label="이 페이지">${tocLinks()}</nav></details>

    <h2 class="h2d" id="overview">개요</h2>
    <p class="note">${esc(exs[0].desc)}</p>
    ${exBox(exs[0])}

    <h2 class="h2d" id="examples">예제</h2>
    <p class="note">실제 화면에서 버튼을 놓는 자리마다 하나씩입니다. 코드는 그대로 복사해 쓸 수 있습니다.</p>
    ${exs.slice(1).map((e) => `<h3 class="h3d" id="ex-${e.id}">${esc(e.title)}</h3><p class="note">${esc(e.desc)}</p>${exBox(e)}`).join("\n")}

    <h2 class="h2d" id="guidelines">사용 지침</h2>
    <div class="dd">
      <div><h4>쓸 때</h4><p>${esc(bm.summary)}</p></div>
      <div class="no"><h4>쓰지 않을 때</h4><p>${esc(bm.avoid).replace(/(ButtonLink|IconButton|ToggleButton)/g, '<a href="#">$1</a>')}</p></div>
    </div>
    <h3 class="h3d">변형별 쓰임</h3><p class="p">${code(sp.meaning.variant?.mean ?? "")} ${esc(bm.props.variant?.description ?? "")}</p>
    <h3 class="h3d">대신하는 것</h3><p class="p">${(bm.replaces?.heroui ?? []).map((n) => `<code>${esc(n)}</code>`).join(" ")}(HeroUI) — 앱은 HeroUI를 직접 import하지 않습니다(린트 <code>no-heroui-import</code>).</p>

    <h2 class="h2d" id="api">API</h2>
    <p class="note">${props.length}개 속성을 역할별로 묶었습니다. 그 밖에 ${(bm.passthrough ?? []).map((x) => `<code>${esc(x)}</code>`).join(" ")}를 그대로 넘깁니다. 설명 출처: 명세 · 매니페스트 · 원본 JSDoc. 설명이 없는 ${blanks}개는 채울 우선순위를 표시했습니다.</p>
    ${apiGroups
      .map(
        ({ r: [name, hint], rows }) => `<h3 class="apig">${name}<small>${hint}</small></h3>
    <table class="tbl"><thead><tr><th style="width:30%">이름</th><th>설명</th><th class="hide-m" style="width:22%">형 · 기본</th></tr></thead><tbody>
      ${rows
        .map(([k, v]) => {
          const d = descOf(k, v)
          const def = v.defaultValue?.value ?? sp.meaning[k]?.def
          return `<tr><td><code>${esc(k)}</code>${v.required ? '<span class="req">필수</span>' : ""}</td><td>${d ? `${code(d[0])}<span class="src">${d[1]}</span>` : `<span class="gap">설명 없음 · ${PRIO(k, v)}</span>${sp.meaning[k]?.group ? `<span class="src">명세 묶음 줄: ${code(sp.meaning[k].group)}</span>` : ""}`}</td><td class="hide-m"><code>${esc(v.tsType?.name ?? "")}</code>${def && def !== "없음" ? `<span class="src">기본 ${code(def)}</span>` : ""}</td></tr>`
        })
        .join("")}
    </tbody></table>`,
      )
      .join("\n")}

    <h2 class="h2d" id="accessibility">접근성</h2>
    <h3 class="h3d" style="margin-top:8px">키보드</h3>
    <table class="tbl"><thead><tr><th style="width:180px">키</th><th>하는 일</th></tr></thead><tbody>
      ${sp.keys.map(([k, d]) => `<tr><td>${k.split(" · ").map((x) => `<kbd class="k" style="margin:0 4px 0 0">${esc(x)}</kbd>`).join("")}</td><td>${code(d)}</td></tr>`).join("")}
    </tbody></table>
    ${sp.keyNote ? `<p class="note" style="margin-top:8px">${code(sp.keyNote)}</p>` : ""}
    <div class="acc" style="margin-top:20px">
      <div><h4>읽히는 이름</h4><p>${code(sp.a11y.split(". ")[0])}</p></div>
      <div><h4>포커스</h4><p>${code(sp.focus) || '<span class="unk">확인 필요</span>'}</p></div>
      <div><h4>앱이 할 일</h4><p>${code(sp.a11y.split(". ").slice(1).join(". ") || "")}${sp.a11y.includes("앱이") ? "" : '<span class="unk">확인 필요</span>'}</p></div>
      <div><h4>검사한 것</h4><p>${code(sp.tests)}<br>스크린 리더: NVDA · VoiceOver 읽은 말 기록 대상(<code>tests/sr/sr.config.mjs</code>)</p></div>
    </div>
    <p class="note" style="margin-top:8px">출처: <code>docs/명세/${esc(sp.file)}</code> ${bp.no}절</p>

    <nav class="prevnext" aria-label="이전 · 다음">
      <a href="#"><small>이전</small><b>${esc(prev ? first(prev) : "")}</b></a>
      <a href="#"><small>다음</small><b>${esc(next ? first(next) : "")}</b></a>
    </nav>
  </main>
  <nav class="toc" aria-label="이 페이지"><b>이 페이지</b>${tocLinks("cur")}</nav>
</div>`,
  { note: "컴포넌트 상세 — Button" },
)

// ── 검색 결과 페이지 ────────────────────────────────────
const searchPage = doc(
  "검색",
  `${header("")}
${drawer("")}
<div class="docs wide">
  ${sidebar(null).replace(' aria-current="page"', "")}
  <main class="main" id="main">
    <h1 class="h1d" id="sr-h">검색</h1>
    <form class="sr-box" role="search" action="search.html">${I.search}<label class="sr" for="sq">문서 검색</label><input id="sq" name="q" type="search" autocomplete="off"></form>
    <p class="summary" id="sr-sum" aria-live="polite"></p>
    <div class="res-h" id="sr-chips" role="group" aria-label="종류로 좁히기"></div>
    <ul class="res" id="sr-list"></ul>
    <div class="empty" id="sr-empty" hidden><h2>맞는 문서가 없습니다</h2><p>낱말을 바꾸거나 짧게 줄여 보십시오. 영어 이름(Dialog)과 한국어 이름(다이얼로그) 모두 찾습니다.</p><a class="btn o" href="components.html">컴포넌트 목록 보기</a></div>
  </main>
</div>
<script>
addEventListener("DOMContentLoaded", () => {
  const q = new URLSearchParams(location.search).get("q") ?? ""
  const hits = window.__find(q)
  document.getElementById("sq").value = q
  document.getElementById("sr-h").textContent = q ? "「" + q + "」 검색 결과" : "검색"
  let kind = null
  const draw = () => {
    const shown = hits.filter((h) => !kind || h.k === kind)
    document.getElementById("sr-sum").textContent = hits.length ? hits.length + "건" + (kind ? " 가운데 " + kind + " " + shown.length + "건" : "") : ""
    document.getElementById("sr-empty").hidden = !!hits.length
    document.getElementById("sr-chips").innerHTML = hits.length ? ['<button class="chip" aria-pressed="' + !kind + '" data-k="">모두 ' + hits.length + '</button>', ...KINDS.filter((k) => hits.some((h) => h.k === k)).map((k) => '<button class="chip" aria-pressed="' + (kind === k) + '" data-k="' + k + '">' + k + ' ' + hits.filter((h) => h.k === k).length + '</button>')].join("") : ""
    document.getElementById("sr-list").innerHTML = shown.map((h) => '<li><span class="where">' + escH(h.p) + '</span><a class="ttl" href="' + h.u + '">' + hl(h.t, q) + (h.ko ? '<small>' + hl(h.ko, q) + '</small>' : '') + '</a>' + (h.d ? '<span class="snip">' + hl(h.d, q) + '</span>' : '') + (h.why ? '<span class="why">별칭 일치: ' + hl(h.why, q) + '</span>' : '') + '</li>').join("")
  }
  document.getElementById("sr-chips").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) { kind = b.dataset.k || null; draw() } })
  draw()
})
</script>`,
  { note: "검색 결과 — 실제 색인(레지스트리 · 매니페스트 별칭 · 패키지 문서 제목)" },
)

fs.writeFileSync(`${DIR}/home.html`, home)
fs.writeFileSync(`${DIR}/components.html`, list)
fs.writeFileSync(`${DIR}/button.html`, buttonPage)
fs.rmSync(`${DIR}/header-menu.html`, { force: true }) // 설정 메뉴는 button.html?menu로 연다(JS로 실제 열림)
fs.writeFileSync(`${DIR}/search.html`, searchPage)
console.log(
  `시안 v2: home(그림 표시 ${BOXES.length}) · components(${comps.length} · 그림 ${comps.filter((p) => pvImg(p.slug)).length}) · button(예제 ${exs.length} · props ${props.length} · 설명 없음 ${blanks} · 키보드 ${sp.keys.length}) · search(색인 ${INDEX.length})`,
)
