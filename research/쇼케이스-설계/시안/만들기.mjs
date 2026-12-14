// 쇼케이스 재설계 시안(mid-fi 정적 HTML) — 레지스트리 · 매니페스트 · 명세의 실제 데이터로 만든다. 레포 루트에서:
//   node research/쇼케이스-설계/시안/만들기.mjs
// 미리보기 칸의 그림은 조각-찍기.mjs가 공개 미리보기 서버의 테스트 캔버스에서 찍은 지금 데모 조각(임시 — 구현 때 새 예제 파일에서 찍음)
// 색 · 크기는 패키지 CSS(tokens.css · 기본 테마 · 시드)를 그대로 링크 — 문서 사이트 크롬은 청록(크리돔부) 시드 seed-8(설계 8절 ①)
import fs from "node:fs"
import path from "node:path"
import { parts } from "../../../scripts/lib/paths.mjs"

const DIR = "research/쇼케이스-설계/시안"
const SNAP = "../캡처/조각"
const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")

// ── 데이터 ──────────────────────────────────────────────
const all = parts()
const comps = all.filter((p) => p.group !== "템플릿")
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
const snap = (slug) => (fs.existsSync(`research/쇼케이스-설계/캡처/조각/${slug}.png`) ? `${SNAP}/${slug}.png` : null)

// 명세에서 컴포넌트 절의 키보드 표 · 접근성 줄
function spec(p) {
  for (const f of fs.readdirSync("docs/명세").filter((f) => f.endsWith(".md"))) {
    const src = fs.readFileSync(`docs/명세/${f}`, "utf8")
    const at = src.search(new RegExp(`^### ${p.no} `, "m"))
    if (at < 0) continue
    const rest = src.slice(at + 4)
    const body = rest.slice(0, rest.search(/^### /m) > 0 ? rest.search(/^### /m) : undefined)
    const kb = body.match(/- 키보드[^\n]*\n\n((?:\|[^\n]*\n)+)/)
    const rows = kb
      ? kb[1].trim().split("\n").slice(2).map((l) => l.split("|").slice(1, -1).map((c) => c.trim()))
      : []
    const a11y = body.match(/^- 접근성: ([^\n]*)/m)?.[1] ?? ""
    return { rows, a11y }
  }
  return { rows: [], a11y: "" }
}

// ── 공용 조각 ────────────────────────────────────────────
const I = {
  search: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>`,
  gear: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/></svg>`,
  moon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg>`,
  gh: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-3.2 19.5c.5.1.7-.2.7-.5v-1.7c-2.8.6-3.4-1.3-3.4-1.3-.5-1.2-1.1-1.5-1.1-1.5-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.6 2.4 1.1 3 .9.1-.7.4-1.1.6-1.4-2.2-.3-4.6-1.1-4.6-5 0-1.1.4-2 1-2.7-.1-.3-.4-1.3.1-2.7 0 0 .8-.3 2.8 1a9.6 9.6 0 0 1 5 0c1.9-1.3 2.8-1 2.8-1 .5 1.4.2 2.4.1 2.7.6.7 1 1.6 1 2.7 0 3.9-2.4 4.7-4.6 5 .4.3.7.9.7 1.9V21c0 .3.2.6.7.5A10 10 0 0 0 12 2z"/></svg>`,
  menu: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>`,
}
const NAV = [
  ["시작하기", "get-started"],
  ["파운데이션", "foundations"],
  ["컴포넌트", "components"],
  ["패턴", "patterns"],
  ["템플릿", "templates"],
  ["가이드라인", "guidelines"],
]
const settingsPanel = `<div class="pop" role="dialog" aria-label="미리보기 설정">
  <h2>미리보기 설정</h2>
  <label class="row"><span>테마</span><div class="sel">기본 <span aria-hidden="true">▾</span></div></label>
  <div class="row"><span>밀도</span><div class="seg"><i>촘촘</i><b>보통</b><i>넉넉</i></div></div>
  <div class="row"><span>radius</span><div class="seg"><b>기본</b><i>크게</i></div></div>
  <p class="hint">미리보기 상자에만 닿습니다. 문서 글 · 사이드바는 그대로입니다.</p>
  <div class="foot"><span class="btn o s">기본값으로</span></div>
</div>`
const header = (active, { menu = false } = {}) => `<header class="hd">
  <a class="brand" href="home.html"><span class="mark" aria-hidden="true"></span>kriedombu-ui<span class="ver">v0.9.1</span></a>
  <nav class="nav" aria-label="주 메뉴">${NAV.map(([t, k]) => `<a href="${k === "components" ? "components.html" : "#"}"${k === active ? ' aria-current="page"' : ""}>${t}</a>`).join("")}</nav>
  <div class="tools">
    <div class="sf w">${I.search.replace("<svg", '<svg width="16" height="16"')}<span>문서 검색</span><kbd>⌘K</kbd></div>
    <span class="ib m-only" aria-label="문서 검색">${I.search}</span>
    <span class="ib d-only" aria-label="미리보기 설정" aria-expanded="${menu}">${I.gear}${menu ? settingsPanel : ""}</span>
    <span class="ib" aria-label="다크 모드로 변경">${I.moon}</span>
    <span class="ib d-only" aria-label="GitHub">${I.gh}</span>
    <span class="ib m-only" aria-label="메뉴">${I.menu}</span>
  </div>
</header>`
const drawer = (active) => `<div class="drawer" aria-label="메뉴">
  ${NAV.map(([t, k]) => `<a href="#"${k === active ? ' aria-current="page"' : ""}>${t}</a>`).join("")}
  <div class="grp2"><h2>미리보기 설정</h2>
    <label class="row"><span>테마</span><div class="sel">기본 <span aria-hidden="true">▾</span></div></label>
    <div class="row"><span>밀도</span><div class="seg"><i>촘촘</i><b>보통</b><i>넉넉</i></div></div>
    <div class="row"><span>radius</span><div class="seg"><b>기본</b><i>크게</i></div></div>
    <p class="hint" style="font-size:12px;color:var(--muted);margin:0">미리보기 상자에만 닿습니다.</p>
  </div>
  <div class="grp2"><a href="#">GitHub</a></div>
</div>`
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
<script>
  const q = new URLSearchParams(location.search)
  if (q.has("dark")) document.body.dataset.theme = "dark"
  addEventListener("DOMContentLoaded", () => {
    if (q.has("dark")) for (const img of document.querySelectorAll("img[data-dark]")) img.src = img.dataset.dark
    if (!q.has("drawer")) document.querySelector(".drawer")?.remove()
    for (const img of document.querySelectorAll("img.n2")) {
      const fit = () => (img.style.width = (img.naturalWidth / 2) * Number(img.dataset.scale ?? 1) + "px")
      img.complete ? fit() : img.addEventListener("load", fit)
    }
  })
</script>
${body}
<div class="wf-note">시안 · ${esc(note || title)}</div>
</body></html>
`

const sidebar = (current) => `<aside class="side" aria-label="컴포넌트">
  <a class="gl" href="components.html"${current ? "" : ' aria-current="page"'}>컴포넌트 개요</a>
  ${groups
    .map((g) => {
      const open = current ? g.items.some((p) => p.slug === current) : g === groups[0]
      return `<div class="grp"><div>${open ? "▾" : "▸"} ${esc(g.name)} <small>${g.items.length}</small></div>${
        open ? g.items.map((p) => `<a href="${p.slug === "button" ? "button.html" : "#"}"${p.slug === current ? ' aria-current="page"' : ""}>${esc(first(p))}</a>`).join("") : ""
      }</div>`
    })
    .join("")}
</aside>`

// ── 홈 ──────────────────────────────────────────────────
const DIAG = {
  "get-started": `<svg viewBox="0 0 160 100"><rect x="10" y="14" width="140" height="72" rx="8" fill="var(--background)" stroke="var(--border)"/><rect x="10" y="14" width="140" height="14" rx="8" fill="var(--surface-tertiary)"/><text x="22" y="50" font-size="10" fill="var(--accent)" font-family="monospace">$ pnpm add</text><rect x="22" y="58" width="80" height="5" rx="2" fill="var(--border)"/><rect x="22" y="68" width="56" height="5" rx="2" fill="var(--border)"/></svg>`,
  foundations: `<svg viewBox="0 0 160 100"><circle cx="38" cy="38" r="16" fill="var(--accent)"/><circle cx="66" cy="38" r="16" fill="var(--accent-soft)" stroke="var(--border)"/><circle cx="94" cy="38" r="16" fill="var(--foreground)"/><text x="22" y="86" font-size="26" font-weight="700" fill="var(--foreground)">Aa</text><rect x="70" y="70" width="70" height="4" rx="2" fill="var(--border)"/><rect x="70" y="80" width="48" height="4" rx="2" fill="var(--border)"/></svg>`,
  components: `<svg viewBox="0 0 160 100"><rect x="16" y="18" width="62" height="24" rx="6" fill="var(--accent)"/><rect x="86" y="18" width="58" height="24" rx="6" fill="var(--background)" stroke="var(--control-line)"/><rect x="16" y="54" width="128" height="24" rx="6" fill="var(--background)" stroke="var(--control-line)"/><rect x="112" y="60" width="24" height="12" rx="6" fill="var(--accent)"/></svg>`,
  patterns: `<svg viewBox="0 0 160 100"><rect x="14" y="14" width="40" height="32" rx="5" fill="var(--background)" stroke="var(--border)"/><rect x="60" y="14" width="40" height="32" rx="5" fill="var(--background)" stroke="var(--border)"/><rect x="106" y="14" width="40" height="32" rx="5" fill="var(--background)" stroke="var(--border)"/><rect x="14" y="54" width="86" height="32" rx="5" fill="var(--accent-soft)" stroke="var(--border)"/><rect x="106" y="54" width="40" height="32" rx="5" fill="var(--background)" stroke="var(--border)"/></svg>`,
  templates: `<svg viewBox="0 0 160 100"><rect x="12" y="10" width="136" height="80" rx="6" fill="var(--background)" stroke="var(--border)"/><rect x="12" y="10" width="136" height="14" rx="6" fill="var(--surface-tertiary)"/><rect x="20" y="32" width="30" height="50" rx="3" fill="var(--surface-secondary)"/><rect x="58" y="32" width="82" height="10" rx="3" fill="var(--accent-soft)"/><rect x="58" y="48" width="82" height="34" rx="3" fill="var(--surface-secondary)"/></svg>`,
  guidelines: `<svg viewBox="0 0 160 100"><circle cx="50" cy="50" r="26" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="2"/><path d="m38 50 8 8 16-16" stroke="var(--accent)" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><rect x="90" y="34" width="52" height="5" rx="2" fill="var(--border)"/><rect x="90" y="46" width="40" height="5" rx="2" fill="var(--border)"/><rect x="90" y="58" width="46" height="5" rx="2" fill="var(--border)"/></svg>`,
}
const CATS = [
  ["get-started", "시작하기", "설치 · 테마 적용 · 검사 도구 · AI 에이전트", "6페이지"],
  ["foundations", "파운데이션", "색 · 타이포그래피 · 간격 · radius · 밀도 · 모션", `색 역할 84 · 토큰 172`],
  ["components", "컴포넌트", "기능별로 묶은 React 컴포넌트", `기능 그룹 ${groups.length} · ${comps.length}개`],
  ["patterns", "패턴", "간격 · 카드 그리드 · 열 나눔 · 폼 · 목록과 필터", "컴포지션 린트 17규칙"],
  ["templates", "템플릿", "셸과 페이지 템플릿 — 화면의 뼈대", "셸 3 · 페이지 7"],
  ["guidelines", "가이드라인", "접근성 · 설계 원칙 · 문구 · 기여", "WCAG 2.2 AA"],
]
const EX = JSON.parse(fs.readFileSync("examples/examples.json", "utf8")).pages
const home = doc(
  "개요",
  `${header("")}
${drawer("")}
<main>
  <section class="hero"><div class="wrap">
    <div>
      <p class="eyebrow">kriedombu-ui 디자인 시스템</p>
      <h1 class="h1x">웹과 어드민이 함께 쓰는<br>React 디자인 시스템</h1>
      <p class="lead">값은 Radix Themes, 쓰는 규칙은 Carbon, 동작은 WAI-ARIA APG를 따릅니다. 접근성은 WCAG 2.2 AA를 지킵니다. 화면은 색 · 밀도 · 배치만 고릅니다.</p>
      <div class="cta"><span class="btn p">시작하기</span><a class="btn o" href="components.html">컴포넌트 보기</a></div>
      <div class="install"><code>pnpm add kriedombu-ui</code><span class="cp">복사</span></div>
    </div>
    <div class="figwrap"><div class="fig" aria-label="컴포넌트 조각과 이름">
      ${[
        ["field", "1", "Field"],
        ["segmented-control", "2", "SegmentedControl"],
        ["button", "3", "Button"],
      ]
        .map(([s, n, t]) => `<div class="piece"><div class="clip"><img class="n2" data-scale="0.85" src="${snap(s)}" alt=""></div><span class="tag"><i>${n}</i>${t}</span></div>`)
        .join("")}
    </div><p class="fig-note">주석 그림 — 실제 컴포넌트를 찍은 조각에 이름을 붙임(구현 때는 중립 문구 예제에서 찍은 그림 한 장)</p></div>
  </div></section>

  <div class="wrap">
    <section class="sec"><h2 class="h2x">시스템 구성</h2><p class="sub">여섯 영역으로 나뉩니다.</p>
      <div class="tiles">${CATS.map(([k, t, d, n]) => `<a class="card" href="${k === "components" ? "components.html" : "#"}"><div class="media">${DIAG[k]}</div><div class="body"><div class="t">${t}</div><div class="d">${d}</div><div class="n">${n}</div></div></a>`).join("")}</div>
    </section>
    <section class="sec"><h2 class="h2x">누가 쓰나요</h2><p class="sub">하는 일에 맞는 곳에서 시작합니다.</p>
      <div class="tiles three">
        <a class="card" href="#"><div class="body"><div class="t">앱 개발자</div><div class="d">설치부터 첫 화면까지 여섯 단계 — PostCSS · 앱 CSS · 루트 레이아웃 · 오류 화면</div><div class="n">시작하기 → 설치</div></div></a>
        <a class="card" href="#"><div class="body"><div class="t">AI 에이전트</div><div class="d">컴포넌트 매니페스트 · 예제 페이지 · 앱 AGENTS.md · 컴포지션 린트로 화면을 조합</div><div class="n">시작하기 → AI 에이전트</div></div></a>
        <a class="card" href="#"><div class="body"><div class="t">기여자</div><div class="d">새 컴포넌트를 두는 자리 · 검사 · 버전 올리기</div><div class="n">가이드라인 → 기여</div></div></a>
      </div>
    </section>
    <section class="sec"><h2 class="h2x">원칙</h2><p class="sub">이 시스템이 결정을 내리는 방법입니다.</p>
      <div class="principles">
        <div><div class="no">01</div><h3>시스템이 정하고 화면이 따릅니다</h3><p>화면이 고르는 것은 색 값 · 밀도 하나 · 배치 셋뿐입니다. 컴포넌트 모양을 화면에서 덮어쓰지 않습니다.</p></div>
        <div><div class="no">02</div><h3>지어내지 않고 레퍼런스에서 고릅니다</h3><p>값 = Radix Themes · 쓰는 규칙 = Carbon · 동작 = WAI-ARIA APG · 토큰 형식 = DTCG 2025.10.</p></div>
        <div><div class="no">03</div><h3>모양은 사람이 판정합니다</h3><p>컴포넌트마다 사람이 보고 판정한 기록이 있고, 그림 기준과 검사가 그 판정을 지킵니다.</p></div>
      </div>
    </section>
  </div>

  <section class="showcase"><div class="wrap">
    <div class="head"><h2>활용 사례</h2><a class="cp" href="#">모두 보기 →</a></div>
    <p>이 시스템으로 만든 예시 화면입니다. 실제 서비스가 아닙니다.</p>
    <div class="thumbs">${EX.slice(0, 4).map((e) => `<a class="thumb" href="#"><img src="${SNAP}/ex-${e.slug}.png" alt=""><span>${esc(e.title)} <small style="color:var(--muted);font-weight:500">· ${esc(e.slug)}</small></span></a>`).join("")}</div>
  </div></section>
</main>
<footer class="ft"><div class="wrap"><span>kriedombu-ui v0.9.1</span><a href="#">변경 기록</a><a href="#">GitHub</a></div></footer>`,
  { note: "홈" },
)

// ── 목록 ────────────────────────────────────────────────
const card = (p) => {
  const m = mani(p)
  const img = snap(p.slug)
  return `<a class="card" href="${p.slug === "button" ? "button.html" : "#"}"><div class="media snap">${img ? `<img class="n2" data-scale="0.55" src="${img}" alt="">` : ""}</div><div class="body"><div class="t">${esc(p.name)} <small>${esc(p.title)}</small></div><div class="d">${esc(m?.summary ?? "")}</div><div class="n"><span class="badge">${esc(p.layer)}</span></div></div></a>`
}
const list = doc(
  "컴포넌트",
  `${header("components")}
${drawer("components")}
<div class="docs wide">
  ${sidebar(null)}
  <main class="main">
    <h1 class="h1d">컴포넌트</h1>
    <p class="summary">웹과 어드민이 함께 쓰는 ${comps.length}개입니다. 기능별로 묶었습니다. 미리보기는 기본 테마 · 보통 밀도입니다.</p>
    <div class="tools-row"><div class="sf">${I.search.replace("<svg", '<svg width="16" height="16"')}<span>이 목록에서 찾기</span></div><div class="sel" style="width:180px">단계: 모두 <span aria-hidden="true">▾</span></div></div>
    ${groups.map((g) => `<div class="grp-h"><h2>${esc(g.name)}</h2><small>${g.items.length}</small></div><div class="cards3">${g.items.map(card).join("")}</div>`).join("")}
  </main>
</div>`,
  { note: "컴포넌트 목록 — 미리보기는 지금 데모 첫 섹션(임시)" },
)

// ── Button 상세 ─────────────────────────────────────────
const bp = comps.find((p) => p.slug === "button")
const bm = mani(bp)
const sp = spec(bp)
const idx = comps.indexOf(bp)
const prev = comps[idx - 1]
const next = comps[idx + 1]
const EXAMPLES = [
  ["variants", "변형", "primary · secondary · outline · ghost · danger · text. 한 화면에서 primary는 하나만 둡니다.", `<Button>저장</Button>\n<Button variant="secondary">미리 보기</Button>\n<Button variant="outline">취소</Button>\n<Button variant="ghost">더 보기</Button>\n<Button variant="danger">삭제</Button>\n<Button variant="text">초기화</Button>`],
  ["sizes", "크기", "md(기본) · sm(섹션의 「수정」 · 표 안 처리) · xs(좁은 영역의 작은 버튼 그룹).", `<Button>저장</Button>\n<Button size="sm">수정</Button>`],
  ["icons", "아이콘", "앞 · 뒤 아이콘은 16 크기의 장식입니다. 이름은 보이는 글이 맡습니다.", `import { Plus } from "lucide-react"\n\n<Button startIcon={<Plus />}>추가</Button>`],
  ["pending", "처리 중", "흐리지 않고, 다시 눌러도 한 번만 나갑니다. 처리 중 글과 스피너 자리를 고릅니다.", `<Button isPending={saving} pendingLabel="저장 중" showPendingLabel onPress={save}>\n  저장\n</Button>`],
  ["disabled", "비활성", "누를 수 없는 이유를 가까이에 적을 수 있을 때만 씁니다.", `<Button isDisabled>저장</Button>`],
  ["full", "꽉 채움", "좁은 화면의 주 버튼입니다. narrow는 480 아래에서만 꽉 채웁니다.", `<Button fullWidth="narrow">결제하기</Button>`],
  ["labels", "글이 바뀌는 버튼", "나올 글을 미리 알려 주면 글이 바뀌어도 너비가 그대로입니다.", `<Button labels={["담기", "담았습니다"]} onPress={toggle}>\n  {added ? "담았습니다" : "담기"}\n</Button>`],
]
const exBox = (img, imgDark, code, tmp = true) => `<div class="ex"><div class="pv">${tmp ? '<span class="tmp">미리보기: 지금 데모 조각(임시)</span>' : ""}<img src="${img}" data-dark="${imgDark}" alt="" class="n2"></div><div class="cb"><div class="bar"><span>tsx</span><span class="cp">복사</span></div><pre><code>${esc(code)}</code></pre></div></div>`
const props = Object.entries(bm.props)
const TOC = [
  ["overview", "개요"],
  ["examples", "예제"],
  ...EXAMPLES.map(([id, t]) => [`examples-${id}`, t, true]),
  ["guidelines", "사용 지침"],
  ["api", "API"],
  ["accessibility", "접근성"],
]
const variantNote = bm.props.variant?.description ?? ""
const buttonPage = (menu) => doc(
  "Button",
  `${header("components", { menu: menu })}
${drawer("components")}
<div class="docs">
  ${sidebar("button")}
  <main class="main">
    <nav class="crumb" aria-label="경로"><a href="components.html">컴포넌트</a><span aria-hidden="true">/</span><a href="#">${esc(bp.group)}</a></nav>
    <h1 class="h1d">${esc(bm.name)} <small>${esc(bp.title)}</small></h1>
    <p class="summary">${esc(bm.summary)}</p>
    <div class="meta"><span class="badge">${esc(bp.layer)}</span><span class="badge">WCAG 2.2 AA</span><span class="sep"></span><a href="#">GitHub 원본</a><a href="#">변경 기록</a></div>
    <div class="imp"><code>${esc(bm.import)}</code><span class="cp">복사</span></div>

    <h2 class="h2d" id="overview">개요</h2>
    ${exBox(`${SNAP}/button-icons.png`, `${SNAP}/button-icons-dark.png`, bm.stories?.[0]?.snippet ?? "")}

    <h2 class="h2d" id="examples">예제</h2>
    ${EXAMPLES.map(([id, t, d, code]) => `<h3 class="h3d" id="examples-${id}">${t}</h3><p class="note">${esc(d)}</p>${exBox(`${SNAP}/button-${id}.png`, `${SNAP}/button-${id}-dark.png`, code)}`).join("\n")}

    <h2 class="h2d" id="guidelines">사용 지침</h2>
    <div class="dd">
      <div><h4>쓸 때</h4><p>${esc(bm.summary)}</p></div>
      <div class="no"><h4>쓰지 않을 때</h4><p>${esc(bm.avoid).replace(/(ButtonLink|IconButton|ToggleButton)/g, '<a href="#">$1</a>')}</p></div>
    </div>
    <h3 class="h3d">변형별 쓰임</h3><p class="p">${esc(variantNote)}</p>
    <h3 class="h3d">조합</h3>
    <table class="tbl"><tbody>
      <tr><td style="width:180px" class="dim">대신하는 것</td><td>${(bm.replaces?.heroui ?? []).map((n) => `<code>${esc(n)}</code>`).join(" ")} (HeroUI) — 앱은 HeroUI를 직접 import하지 않습니다(린트 <code>no-heroui-import</code>)</td></tr>
      <tr><td class="dim">넣어도 되는 곳</td><td class="dim">제한 없음</td></tr>
      <tr><td class="dim">관련 패턴</td><td><a href="#" style="color:var(--link)">폼</a> · <a href="#" style="color:var(--link)">간격은 부모가 쥠</a></td></tr>
    </tbody></table>

    <h2 class="h2d" id="api">API</h2>
    <p class="note">${props.length}개 속성 · 그 밖에 ${(bm.passthrough ?? []).map((x) => `<code>${esc(x)}</code>`).join(" ")}를 넘깁니다.</p>
    <table class="tbl"><thead><tr><th>이름</th><th>형</th><th class="hide-m">기본</th><th>설명</th></tr></thead><tbody>
      ${props
        .map(([k, v]) => `<tr><td><code>${esc(k)}</code>${v.required ? ' <span class="req">필수</span>' : ""}</td><td><code>${esc(v.tsType?.raw ?? v.tsType?.name ?? "")}</code></td><td class="hide-m dim">${esc(v.defaultValue?.value ?? "—")}</td><td${v.description ? "" : ' class="dim"'}>${esc(v.description || "—")}</td></tr>`)
        .join("")}
    </tbody></table>

    <h2 class="h2d" id="accessibility">접근성</h2>
    <h3 class="h3d" style="margin-top:0">키보드</h3>
    <table class="tbl"><thead><tr><th style="width:180px">키</th><th>하는 일</th></tr></thead><tbody>
      ${sp.rows.map(([k, d]) => `<tr><td>${k.split(" · ").map((x) => `<kbd class="k" style="margin:0 4px 0 0">${esc(x)}</kbd>`).join("")}</td><td>${esc(d)}</td></tr>`).join("")}
    </tbody></table>
    <h3 class="h3d">접근 가능한 이름</h3><p class="p">${esc(sp.a11y)}</p>
    <h3 class="h3d">검사한 것</h3>
    <table class="tbl"><tbody>
      <tr><td style="width:180px" class="dim">자동 검사</td><td>axe(WCAG 2.2 AA) · 네 테마 대비 · 세 엔진</td></tr>
      <tr><td class="dim">스크린 리더</td><td>NVDA 2026.3 + Chrome · VoiceOver + Safari</td></tr>
    </tbody></table>

    <nav class="prevnext" aria-label="이전 · 다음">
      <a href="#"><small>이전</small><b>${esc(prev ? first(prev) : "")}</b></a>
      <a href="#"><small>다음</small><b>${esc(next ? first(next) : "")}</b></a>
    </nav>
  </main>
  <nav class="toc" aria-label="이 페이지"><b>이 페이지</b>
    ${TOC.map(([id, t, sub], i) => `<a href="#${id}"${sub ? ' class="s2"' : ""}${i === 0 ? ' aria-current="location"' : ""}>${t}</a>`).join("")}
  </nav>
</div>`,
  { note: menu ? "헤더 · 미리보기 설정 열림" : "컴포넌트 상세 — Button" },
)

// ── 검색 결과 ───────────────────────────────────────────
const Q = "Dialog"
const re = new RegExp(Q, "i")
const hit = (s) => esc(s).replace(new RegExp(`(${Q})`, "ig"), "<mark>$1</mark>")
const compHits = comps
  .map((p) => ({ p, m: mani(p) }))
  .filter(({ p, m }) => re.test(p.name) || re.test(m?.summary ?? "") || re.test(m?.avoid ?? ""))
const DOCMAP = [
  ["docs/composition.md", "패턴", "/patterns"],
  ["docs/intro.md", "시작하기", "/get-started"],
  ["docs/support.md", "가이드라인", "/guidelines/accessibility"],
  ["docs/templates.md", "템플릿", "/templates"],
  ["docs/theming.md", "시작하기", "/get-started/theming"],
]
const docHits = []
for (const [f, kind, base] of DOCMAP) {
  let head = ""
  for (const line of fs.readFileSync(f, "utf8").split("\n")) {
    if (/^#{2,3} /.test(line)) head = line.replace(/^#+ /, "")
    else if (re.test(line) && head && !docHits.some((h) => h.f === f && h.head === head)) {
      const i = line.search(re)
      docHits.push({ f, kind, base, head, snip: line.slice(Math.max(0, i - 50), i + 70).replace(/[`*|]/g, "") })
    }
  }
}
const search = doc(
  "검색",
  `${header("")}
${drawer("")}
<div class="docs wide">
  ${sidebar(null).replace('aria-current="page"', "")}
  <main class="main">
    <h1 class="h1d">「${Q}」 검색 결과</h1>
    <p class="summary">${compHits.length + docHits.length}건 — 결과는 문서 안 위치로 바로 갑니다.</p>
    <div class="res-h"><span class="chip" aria-current="true">모두 ${compHits.length + docHits.length}</span><span class="chip">컴포넌트 ${compHits.length}</span>${[...new Set(docHits.map((d) => d.kind))].map((k) => `<span class="chip">${k} ${docHits.filter((d) => d.kind === k).length}</span>`).join("")}</div>
    <h2 class="h3d">컴포넌트</h2>
    <ul class="res">${compHits.map(({ p, m }) => `<li><span class="where">/components/${p.slug}</span><a class="ttl" href="#">${hit(p.name)} <span style="color:var(--muted);font-weight:500">${esc(p.title)}</span></a><span class="snip">${hit(m?.summary ?? "")}</span></li>`).join("")}</ul>
    <h2 class="h3d">문서</h2>
    <ul class="res">${docHits.map((d) => `<li><span class="where">${d.kind} › ${esc(d.base)}#${esc(d.head.toLowerCase().replace(/[^a-z0-9가-힣]+/g, "-"))}</span><a class="ttl" href="#">${esc(d.head)}</a><span class="snip">…${hit(d.snip)}…</span></li>`).join("")}</ul>
  </main>
</div>`,
  { note: "검색 결과 — 실제 매니페스트 · 문서에서 찾음" },
)

fs.writeFileSync(`${DIR}/home.html`, home)
fs.writeFileSync(`${DIR}/components.html`, list)
fs.writeFileSync(`${DIR}/button.html`, buttonPage(false))
fs.writeFileSync(`${DIR}/header-menu.html`, buttonPage(true))
fs.writeFileSync(`${DIR}/search.html`, search)
console.log(`시안: home · components(${comps.length}) · button(props ${props.length} · 키보드 ${sp.rows.length}) · search(${compHits.length}+${docHits.length})`)
