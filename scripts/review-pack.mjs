// 검토 패키지 — docs/검토-패키지.md(원본 · W2에서 판정 칸을 채운다)에서 docs/검토-패키지.html(보기 쉬운 한 장)을 만든다
//   원문: 수주-워크플로 W1 결과물 「검토 패키지(맨 위에 경로 · 열 파일 · 실행 명령 · 판정 칸 · 가정 목록)」 ·
//   W1-지시문 33 「새 모양 … 05의 「[만든 쪽]」은 W2에서 하나씩 보이게 docs/검토-패키지.md에 모은다. 「권고대로」 하나로 묶지 않는다」
// 사용: `node scripts/review-pack.mjs`(HTML을 다시 쓴다) · `node scripts/review-pack.mjs --check`(쓰지 않고 본다 — 하나라도 어긋나면 exit 1)
// --check가 보는 것
//   ① HTML이 지금 md로 만든 것과 바이트까지 같다(md를 고치고 HTML을 안 만들었으면 빨강)
//   ② 원료의 줄이 패키지에서 빠지지 않았다 — 줄마다 「파일:줄」이 md에 있어야 한다
//      05의 [만든 쪽] 줄(묶음 표의 [만든 쪽] · 「사람이 정한 것」의 「W2에서 보임」 · 명세끼리 어긋난 것 · 유즈케이스 빈 곳 · 부품 코드를 쓰며 정한 것)과
//      [권고] 줄(절 머리나 절 글에 [권고]가 있는 절의 표 줄) · 명세 본문의 「만든 쪽」 줄 · 규칙.md 7.2 · 「[해석 — 사람이 확인할 것]」 ·
//      그림 가림 문서 셋의 「새 모양 후보」 줄 · 판정된 차이의 짝(새 모양 후보 · 배치·내용은 판정 칸이 있는 줄로) · 이월 · 업계 대조의 표 줄 ·
//      점검 표의 사람 몫(5 · 7 · 13 · 16 · 17)이 있는 줄(손 시험 표에 slug로)
//   ③ 줄 id(새-001 꼴)가 두 번 나오지 않고, id가 있는 표 줄은 마지막 칸(판정 · 정함)이 비지 않았다 · 판정 칸 머리에 「권고대로」가 없다
import { readFileSync, writeFileSync } from "node:fs"
import path from "node:path"
import { pathToFileURL } from "node:url"

const root = path.resolve(import.meta.dirname, "..")
const MD = "docs/검토-패키지.md"
const HTML = "docs/검토-패키지.html"
const SPEC = [
  "00-공통.md",
  "01-테마.md",
  "10-단추-선택.md",
  "20-입력.md",
  "30-표와-목록.md",
  "40-카드-사진-배치-차트.md",
  "50-창-알림-상태.md",
  "60-이동-글.md",
  "70-화면틀-동작.md",
]
const HAND = [5, 7, 13, 16, 17]

/** 표 줄 → 칸 — `\|`와 코드 조각(`…`) 안의 세로줄은 나누지 않는다(05의 `status="todo | done"` 꼴) */
export function cellsOf(line) {
  const out = []
  let cur = ""
  let code = false
  for (let i = 0; i < line.length; i++) {
    const ch = line[i]
    if (ch === "`") code = !code
    if (ch === "|" && !code && line[i - 1] !== "\\") {
      out.push(cur)
      cur = ""
    } else cur += ch
  }
  out.push(cur)
  return out.slice(1, -1).map((x) => x.trim())
}
const isRow = (l) => l.startsWith("| ")
const isSep = (l) => /^\|\s*-{3}/.test(l)

/** 05의 줄 갈래 — maker: [만든 쪽](새 모양 모음) · advise: [권고](가정 목록). 줄 번호는 1부터 */
export function scope05(lines) {
  const maker = []
  const advise = []
  let h2 = ""
  let h3 = ""
  // 절(### 하나)마다 [권고]가 머리나 표 밖 글에 있는가
  const adviseSection = new Map()
  {
    let cur = null
    for (const l of lines) {
      if (l.startsWith("## ")) cur = null
      if (l.startsWith("### ")) cur = l
      if (cur && !isRow(l) && l.includes("[권고]")) adviseSection.set(cur, true)
    }
  }
  lines.forEach((l, i) => {
    if (l.startsWith("## ")) {
      h2 = l
      h3 = ""
    } else if (l.startsWith("### ")) h3 = l
    if (!isRow(l) || isSep(l) || isSep(lines[i + 1] ?? "")) return
    const line = i + 1
    const section = h3 || h2
    if (h2.startsWith("## 사람이 정한 것")) {
      if (l.includes("W2에서 보임"))
        maker.push({ line, kind: "human", section })
    } else if (/^## (10|20|30|40|50|60) /.test(h2)) {
      if (l.includes("[만든 쪽]")) maker.push({ line, kind: "jeong", section })
    } else if (h2.startsWith("## 명세끼리 어긋난 것"))
      maker.push({ line, kind: "conflict", section })
    else if (h2.startsWith("## 유즈케이스에서 드러난 빈 곳"))
      maker.push({
        line,
        kind: "uc",
        section,
        group: h3.replace(/^### /, "").trim(),
      })
    else if (h2.startsWith("## 부품 코드를 쓰며 정한 것")) {
      if (adviseSection.get(h3)) advise.push({ line, section })
      else maker.push({ line, kind: "code", section })
    }
  })
  return { maker, advise }
}

// ── md → HTML(이 패키지가 쓰는 꼴만: 머리 · 글 · 목록 · 표 · 굵게 · 코드 · 링크) ──
const escHtml = (s) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
function inline(s) {
  const parts = []
  // 코드 조각을 먼저 떼어 둔다(안의 * · [ 를 꾸밈으로 읽지 않게)
  const t = s.replace(/`([^`]+)`/g, (_, c) => {
    parts.push(`<code>${escHtml(c.replace(/\\\|/g, "|"))}</code>`)
    return `\u0000${parts.length - 1}\u0000`
  })
  return escHtml(t.replace(/\\\|/g, "|"))
    .replace(
      /\[([^\]]+)\]\(([^)\s]+)\)/g,
      (_, txt, href) => `<a href="${href.replace(/"/g, "%22")}">${txt}</a>`
    )
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/\u0000(\d+)\u0000/g, (_, n) => parts[Number(n)])
}
const slugOf = (s) =>
  s
    .replace(/[`*[\]()「」]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^\p{L}\p{N}.-]/gu, "")
const JUDGE_HEAD = /^(판정|정함)$/

export function render(md) {
  const L = md.split("\n")
  const body = []
  const toc = []
  let i = 0
  let title = "검토 패키지"
  while (i < L.length) {
    const l = L[i]
    if (!l.trim()) {
      i++
      continue
    }
    const h = l.match(/^(#{1,4}) (.*)$/)
    if (h) {
      const lv = h[1].length
      if (lv === 1) title = h[2]
      const id = slugOf(h[2])
      if (lv === 2 || lv === 3) toc.push({ lv, id, text: h[2] })
      body.push(`<h${lv} id="${id}">${inline(h[2])}</h${lv}>`)
      i++
      continue
    }
    if (isRow(l) && isSep(L[i + 1] ?? "")) {
      const head = cellsOf(l)
      const judgeAt = head.length - 1
      const hasJudge = JUDGE_HEAD.test(head[judgeAt])
      const out = [
        `<div class="tw"><table${hasJudge ? ' class="judged"' : ""}><thead><tr>${head.map((c) => `<th>${inline(c)}</th>`).join("")}</tr></thead><tbody>`,
      ]
      i += 2
      while (i < L.length && isRow(L[i])) {
        const c = cellsOf(L[i])
        const id = /^[가-힣]+-[\d]+$/.test(c[0]) ? c[0] : ""
        out.push(
          `<tr${id ? ` id="${id}"` : ""}>${c
            .map((x, k) =>
              hasJudge && k === judgeAt && id
                ? `<td class="judge" contenteditable="plaintext-only" data-id="${id}" data-hint="${escHtml(x)}"></td>`
                : `<td${/^(`[^`]+`( · )?)+$/.test(x) ? ' class="ev"' : ""}>${inline(x)}</td>`
            )
            .join("")}</tr>`
        )
        i++
      }
      out.push("</tbody></table></div>")
      body.push(out.join("\n"))
      continue
    }
    if (/^\s*([-*]|\d+\.) /.test(l)) {
      // 목록(들여쓰기 2칸마다 한 단)
      const out = []
      const stack = []
      while (i < L.length && /^\s*([-*]|\d+\.) /.test(L[i])) {
        const m = L[i].match(/^(\s*)([-*]|\d+\.) (.*)$/)
        const depth = Math.floor(m[1].length / 2)
        const tag = /\d/.test(m[2]) ? "ol" : "ul"
        while (stack.length > depth + 1) out.push(`</li></${stack.pop()}>`)
        if (stack.length === depth + 1) out.push("</li>")
        while (stack.length < depth + 1) {
          out.push(`<${tag}>`)
          stack.push(tag)
        }
        out.push(`<li>${inline(m[3])}`)
        i++
      }
      while (stack.length) out.push(`</li></${stack.pop()}>`)
      body.push(out.join(""))
      continue
    }
    if (l.startsWith("> ")) {
      const q = []
      while (i < L.length && L[i].startsWith("> ")) q.push(L[i++].slice(2))
      body.push(`<blockquote>${inline(q.join(" "))}</blockquote>`)
      continue
    }
    const p = []
    while (
      i < L.length &&
      L[i].trim() &&
      !/^(#{1,4} |\| |\s*([-*]|\d+\.) |> )/.test(L[i])
    )
      p.push(L[i++])
    body.push(`<p>${inline(p.join(" "))}</p>`)
  }
  const nav = toc
    .map(
      (t) =>
        `<a class="l${t.lv}" href="#${t.id}">${inline(t.text).replace(/<\/?a[^>]*>/g, "")}</a>`
    )
    .join("\n")
  return `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escHtml(title.split("—")[0].trim())}</title>
<!-- 만든 곳: scripts/review-pack.mjs ← docs/검토-패키지.md(원본). 손으로 고치지 않는다 -->
<style>
:root{--bg:#f7f7f4;--fg:#1d1f1a;--muted:#5d6156;--line:#d9dbd2;--card:#ffffff;--accent:#4d6f12;--code:#eef0e8;--mark:#fff4c2;--judge:#fffbea}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){--bg:#16181a;--fg:#e8e9e4;--muted:#a3a79c;--line:#33372f;--card:#1e2123;--accent:#a9cf5c;--code:#272b2d;--mark:#4a4220;--judge:#24251c}}
:root[data-theme="dark"]{--bg:#16181a;--fg:#e8e9e4;--muted:#a3a79c;--line:#33372f;--card:#1e2123;--accent:#a9cf5c;--code:#272b2d;--mark:#4a4220;--judge:#24251c}
*{box-sizing:border-box}
html{scroll-padding-top:64px}
body{margin:0;background:var(--bg);color:var(--fg);font:14px/1.6 -apple-system,BlinkMacSystemFont,"Apple SD Gothic Neo","Pretendard",sans-serif}
.top{position:sticky;top:0;z-index:2;display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:8px 16px;background:var(--card);border-bottom:1px solid var(--line)}
.top input{flex:1 1 220px;min-width:0;padding:6px 10px;border:1px solid var(--line);border-radius:6px;background:var(--bg);color:var(--fg);font:inherit}
.top button{padding:6px 12px;border:1px solid var(--line);border-radius:6px;background:var(--bg);color:var(--fg);font:inherit;cursor:pointer}
.top .n{color:var(--muted);font-size:12px}
.wrap{display:grid;grid-template-columns:240px minmax(0,1fr);gap:24px;max-width:1600px;margin:0 auto;padding:16px}
nav{position:sticky;top:64px;align-self:start;max-height:calc(100vh - 80px);overflow:auto;font-size:13px}
nav a{display:block;padding:2px 0;color:var(--muted);text-decoration:none}
nav a.l3{padding-left:12px}
nav a:hover{color:var(--accent)}
main{min-width:0}
h1{font-size:22px;margin:8px 0 12px}
h2{font-size:18px;margin:32px 0 8px;padding-top:8px;border-top:1px solid var(--line)}
h3{font-size:15px;margin:20px 0 6px}
a{color:var(--accent)}
code{background:var(--code);padding:0 4px;border-radius:4px;font-size:12px;overflow-wrap:anywhere}
td:first-child{white-space:nowrap}
td.ev{min-width:200px}
.tw{overflow-x:auto;margin:8px 0 16px;border:1px solid var(--line);border-radius:8px;background:var(--card)}
table{border-collapse:collapse;width:100%;font-size:13px}
th,td{border-bottom:1px solid var(--line);padding:6px 8px;text-align:left;vertical-align:top}
th{position:sticky;top:0;background:var(--card);font-weight:600}
td.judge{min-width:180px;background:var(--judge);outline:none}
td.judge:empty::before{content:attr(data-hint);color:var(--muted)}
td.judge:focus{box-shadow:inset 0 0 0 2px var(--accent)}
tr.hide{display:none}
blockquote{margin:8px 0;padding:8px 12px;border-left:3px solid var(--accent);background:var(--card)}
@media (max-width:900px){.wrap{grid-template-columns:minmax(0,1fr)}nav{position:static;max-height:none}}
@media print{.top,nav{display:none}.wrap{display:block}}
</style>
</head>
<body>
<div class="top">
<input id="q" type="search" placeholder="표 줄 거르기 — 부품 번호 · 이름 · 낱말" aria-label="표 줄 거르기">
<span class="n" id="n"></span>
<button id="copy" type="button">적은 판정 복사</button>
</div>
<div class="wrap">
<nav aria-label="차례">
${nav}
</nav>
<main>
${body.join("\n")}
</main>
</div>
<script>
// 판정 칸 — 적은 글은 이 브라우저에만 남는다(localStorage). 「적은 판정 복사」로 모아 md의 「사용자 판정」에 붙인다
(function(){
  var KEY="kui-review-pack:";
  var get=function(k){try{return localStorage.getItem(KEY+k)}catch(e){return null}};
  var set=function(k,v){try{v?localStorage.setItem(KEY+k,v):localStorage.removeItem(KEY+k)}catch(e){}};
  var cells=[].slice.call(document.querySelectorAll("td.judge"));
  cells.forEach(function(td){var v=get(td.dataset.id);if(v)td.textContent=v;td.addEventListener("input",function(){set(td.dataset.id,td.textContent.trim())})});
  document.getElementById("copy").addEventListener("click",function(){
    var lines=cells.filter(function(td){return td.textContent.trim()}).map(function(td){return "- "+td.dataset.id+" — "+td.textContent.trim()});
    var text=lines.join("\\n");
    var done=function(){document.getElementById("copy").textContent="복사함("+lines.length+"줄)"};
    if(navigator.clipboard){navigator.clipboard.writeText(text).then(done,function(){prompt("복사할 글",text)})}else{prompt("복사할 글",text)}
  });
  var q=document.getElementById("q"),n=document.getElementById("n");
  var rows=[].slice.call(document.querySelectorAll("tbody tr"));
  var count=function(){var shown=rows.filter(function(r){return !r.classList.contains("hide")}).length;n.textContent="줄 "+shown+" / "+rows.length};
  q.addEventListener("input",function(){var w=q.value.trim().toLowerCase();rows.forEach(function(r){r.classList.toggle("hide",!!w&&r.textContent.toLowerCase().indexOf(w)<0)});count()});
  count();
})();
</script>
</body>
</html>
`
}

// ── 빠짐 검사 ──
const R = (p) => readFileSync(path.join(root, p), "utf8")
function cites(md, file, line) {
  return new RegExp(
    `${file.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}:${line}(?!\\d)`
  ).test(md)
}
/** 점검 표 칸의 사람 몫(check-checklist.mjs ②와 같은 풀이) — 없으면 null */
export function humanOf(it, base) {
  if (!base) return null
  if (it.사람 && base.칸 === "검사" && base.사람 === undefined) return it.사람
  if (base.사람) return base.사람
  if (base.칸 === "W2") return base.까닭 ?? null
  return null
}
export async function check(md) {
  const out = []
  const fail = (m) => out.push(m)
  // ① 05
  const L05 = R("docs/명세/05-정한-것.md").split("\n")
  const sc = scope05(L05)
  for (const r of [...sc.maker, ...sc.advise])
    if (!cites(md, "05-정한-것.md", r.line))
      fail(`05-정한-것.md:${r.line}(${r.section}) — 패키지에 없음`)
  // 명세 본문의 「만든 쪽」
  for (const f of SPEC)
    R(`docs/명세/${f}`)
      .split("\n")
      .forEach((l, i) => {
        if (l.includes("만든 쪽") && !cites(md, f, i + 1))
          fail(`${f}:${i + 1} — 「만든 쪽」 줄이 패키지에 없음`)
      })
  // 규칙.md 7.2 · [해석 — 사람이 확인할 것]
  const RU = R("docs/규칙.md").split("\n")
  const a72 = RU.findIndex((l) => l.startsWith("### 7.2"))
  for (let i = a72 + 1; i < RU.length && !/^#{2,3} /.test(RU[i]); i++)
    if (/^\| \d/.test(RU[i]) && !cites(md, "규칙.md", i + 1))
      fail(`규칙.md:${i + 1} — 7.2 줄이 패키지에 없음`)
  RU.forEach((l, i) => {
    if (l.includes("[해석 — 사람이 확인할 것]") && !cites(md, "규칙.md", i + 1))
      fail(`규칙.md:${i + 1} — [해석 — 사람이 확인할 것] 줄이 패키지에 없음`)
  })
  // 그림 가림 문서의 새 모양 후보
  for (const f of [
    "그림-가림-동작.md",
    "그림-가림-보이기.md",
    "그림-가림-입력.md",
  ]) {
    const L = R(`docs/${f}`).split("\n")
    const at = L.findIndex((l) => l.startsWith("## 새 모양 후보"))
    if (at < 0) fail(`${f} — 「새 모양 후보」 절이 없음`)
    for (let i = at + 1; i < L.length && !L[i].startsWith("## "); i++) {
      const l = L[i]
      const item =
        (isRow(l) && !isSep(l) && !isSep(L[i + 1] ?? "")) ||
        /^(\d+\.|-) /.test(l)
      if (item && !cites(md, f, i + 1))
        fail(`${f}:${i + 1} — 새 모양 후보가 패키지에 없음`)
    }
  }
  // 그림 가림 문서의 멈춤 · 넘김 절(「없음」 줄은 뺌)
  for (const f of [
    "그림-가림-동작.md",
    "그림-가림-보이기.md",
    "그림-가림-입력.md",
  ]) {
    const L = R(`docs/${f}`).split("\n")
    let on = false
    L.forEach((l, i) => {
      if (l.startsWith("## ")) on = /^## (멈춤|넘김)/.test(l)
      if (
        on &&
        /^(\d+\.|-) /.test(l) &&
        !/^- 없음/.test(l) &&
        !cites(md, f, i + 1)
      )
        fail(`${f}:${i + 1} — 멈춤 · 넘김 줄이 패키지에 없음`)
    })
  }
  // 판정된 차이의 짝
  const judged = JSON.parse(R("research/기준-그림/판정된-차이.json")).차이
  const rowsOf = (key) =>
    md.split("\n").filter((l) => isRow(l) && l.includes(`\`${key}\``))
  for (const r of judged) {
    const rows = rowsOf(r.짝)
    if (!rows.length) fail(`판정된 차이 ${r.짝}(${r.분류}) — 패키지에 없음`)
    else if (
      ["새 모양 후보", "배치·내용"].includes(r.분류) &&
      !rows.some((l) => /^\| [가-힣]+-\d+ \|/.test(l))
    )
      fail(`판정된 차이 ${r.짝}(${r.분류}) — 판정 칸이 있는 줄이 아님`)
  }
  // 이월 · 업계 대조의 표 줄
  R("docs/이월.md")
    .split("\n")
    .forEach((l, i) => {
      if (/^\| C-\d/.test(l) && !cites(md, "이월.md", i + 1))
        fail(`이월.md:${i + 1} — 패키지에 없음`)
    })
  const UP = R("docs/업계-대조.md").split("\n")
  UP.forEach((l, i) => {
    if (
      isRow(l) &&
      !isSep(l) &&
      !isSep(UP[i + 1] ?? "") &&
      !cites(md, "업계-대조.md", i + 1)
    )
      fail(`업계-대조.md:${i + 1} — 패키지에 없음`)
  })
  // 점검 표의 사람 몫
  const CL = JSON.parse(R("docs/점검-표.json"))
  const { parts, screens } = await import(
    pathToFileURL(path.join(root, "scripts/lib/paths.mjs")).href
  )
  const rows = [
    ...parts().map((p) => ({ kind: "부품", slug: p.slug })),
    ...screens().map((s) => ({ kind: "화면", slug: s.slug })),
  ]
  const handSlugs = new Set(
    md
      .split("\n")
      .filter((l) => l.startsWith("| 손-"))
      .map((l) => cellsOf(l)[1].match(/`([^`]+)`/)?.[1])
  )
  for (const r of rows) {
    const own = CL.줄[r.slug] ?? {}
    const human = HAND.some((h) => {
      const it = CL.항목[h - 1]
      return humanOf(it, own[h] ?? it.기본?.[r.kind])
    })
    if (human && !handSlugs.has(r.slug))
      fail(`점검 표 ${r.slug} — 사람 몫이 있는데 손 시험 표에 없음`)
  }
  // ③ id · 판정 칸
  const seen = new Set()
  md.split("\n").forEach((l, i) => {
    if (isRow(l) && isSep(md.split("\n")[i + 1] ?? "")) {
      const head = cellsOf(l)
      if (head.some((c) => c.includes("권고대로")))
        fail(`md:${i + 1} — 판정 칸 머리에 「권고대로」(묶어 판정하지 않는다)`)
    }
    const m = l.match(/^\| ([가-힣]+-\d+) \|/)
    if (!m) return
    if (seen.has(m[1])) fail(`md:${i + 1} — id ${m[1]}가 두 번`)
    seen.add(m[1])
    const c = cellsOf(l)
    if (!c[c.length - 1]) fail(`md:${i + 1} — ${m[1]}의 판정 칸이 빔`)
  })
  return { fail: out, ids: seen.size }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const md = R(MD)
  const html = render(md)
  if (process.argv.includes("--check")) {
    const { fail, ids } = await check(md)
    let now = ""
    try {
      now = R(HTML)
    } catch {
      now = ""
    }
    if (now !== html)
      fail.unshift(
        `${HTML}이 ${MD}로 만든 것과 다름 — node scripts/review-pack.mjs로 다시 만든다`
      )
    if (fail.length) {
      console.error(`검토 패키지 검사 실패 ${fail.length}건`)
      for (const f of fail.slice(0, 40)) console.error(`- ${f}`)
      if (fail.length > 40) console.error(`… 그 밖 ${fail.length - 40}건`)
      process.exit(1)
    }
    console.log(`검토 패키지 검사 통과 — 판정 칸 ${ids}줄 · HTML = md`)
  } else {
    writeFileSync(path.join(root, HTML), html)
    console.log(`${HTML} 씀(${html.length.toLocaleString()}자)`)
  }
}
