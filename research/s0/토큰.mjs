// S0 토큰의 원본. 실행하면 DTCG 2025.10 형식의 토큰.json과 미리보기 CSS 조각(미리보기/토큰.css)을 만든다.
// 값 출처: Radix Themes 3.2.1 tokens/base.css · components.css. 「추정」은 레퍼런스에 없어 정한 값이다.
import fs from "node:fs"
const FS = [12, 14, 16, 18, 20, 24, 28, 35, 60], LH = [16, 20, 24, 26, 28, 30, 36, 40, 60], SP = [4, 8, 12, 16, 24, 32, 40, 48, 64], RD = [3, 4, 6, 8, 12, 16]
const px = (v) => ({ value: v, unit: "px" }), dim = (v, d) => ({ $type: "dimension", $value: typeof v === "number" ? px(v) : v, ...(d ? { $description: d } : {}) })
const f = (n) => `{글자크기.${n}}`, l = (n) => `{줄높이.${n}}`, s = (n) => `{간격.${n}}`, r = (n) => `{radius.${n}}`, h = (n) => `{높이.${n}}`
const G = (d) => `추정 — ${d}`
// 밀도마다 역할 → 단계. [단계, 추정 설명]
const D = {
  촘촘: { 버튼높이: h(2), 버튼글자: 2, 버튼좌우: s(3), 버튼사이: s(2), 버튼radius: r(2), 입력높이: h(2), 입력글자: 2, 입력좌우: s(2), 입력radius: r(2), 제목: 5, 묶음제목: 3, 본문: 2, 보조: 1, 카드여백: s(3), 카드radius: r(4), 표줄: 36, 표위아래: s(2), 표좌우: s(2), 표글자: 2, 칩글자: 1, 칩위아래: 2, 칩좌우: 6, 칩radius: r(1), 컴포넌트사이: s(2), 묶음사이: s(5), 화면좌우: s(4), 창여백: s(4), 창radius: r(4) },
  보통: { 버튼높이: h(3), 버튼글자: 3, 버튼좌우: s(4), 버튼사이: s(3), 버튼radius: r(3), 입력높이: h(3), 입력글자: 3, 입력좌우: s(3), 입력radius: r(3), 제목: 6, 묶음제목: 4, 본문: 3, 보조: 2, 카드여백: s(4), 카드radius: r(4), 표줄: 44, 표위아래: s(3), 표좌우: s(3), 표글자: 2, 칩글자: 1, 칩위아래: s(1), 칩좌우: s(2), 칩radius: r(2), 컴포넌트사이: s(3), 묶음사이: s(6), 화면좌우: s(4), 창여백: s(5), 창radius: r(5) },
  넉넉: { 버튼높이: h(4), 버튼글자: 4, 버튼좌우: s(5), 버튼사이: s(3), 버튼radius: r(4), 입력높이: h(4), 입력글자: 3, 입력좌우: s(3), 입력radius: r(3), 제목: 7, 묶음제목: 5, 본문: 3, 보조: 2, 카드여백: s(5), 카드radius: r(5), 표줄: 48, 표위아래: s(3), 표좌우: s(4), 표글자: 3, 칩글자: 2, 칩위아래: s(1), 칩좌우: 10, 칩radius: r(2), 컴포넌트사이: s(4), 묶음사이: s(7), 화면좌우: s(4), 창여백: s(6), 창radius: r(5) },
}
const guess = { 제목: G("글자 단계만 Radix, 페이지 제목에 짝지은 것은 추정"), 묶음제목: G("짝은 추정"), 본문: G("짝은 추정 (촘촘 14 · 보통과 넉넉 16)"), 보조: G("짝은 추정"), 컴포넌트사이: G("Radix에 역할 토큰이 없음"), 묶음사이: G("Radix에 역할 토큰이 없음"), 화면좌우: G("Radix에 역할 토큰이 없음") }
const out = { 글자크기: {}, 줄높이: {}, 간격: {}, 높이: {}, radius: {} }
FS.forEach((v, i) => (out.글자크기[i + 1] = dim(v))); LH.forEach((v, i) => (out.줄높이[i + 1] = dim(v))); SP.forEach((v, i) => (out.간격[i + 1] = dim(v))); [24, 32, 40, 48].forEach((v, i) => (out.높이[i + 1] = dim(v))); RD.forEach((v, i) => (out.radius[i + 1] = dim(v)))
out.밀도 = {}
const text = new Set(["버튼글자", "입력글자", "제목", "묶음제목", "본문", "보조", "표글자", "칩글자"])
for (const [d, m] of Object.entries(D)) { out.밀도[d] = {}; for (const [k, v] of Object.entries(m)) { const note = k === "입력높이" && d === "넉넉" ? G("Radix 입력 칸은 24 · 32 · 40까지") : guess[k]
  if (text.has(k)) out.밀도[d][k] = { 크기: dim(f(v), note), 줄: dim(l(v)) }
  else out.밀도[d][k] = dim(v, note) } }
fs.writeFileSync("토큰.json", JSON.stringify(out, null, 2) + "\n")
const val = (x) => (typeof x === "number" ? x : (() => { const [g, n] = x.slice(1, -1).split("."); return out[g][n].$value.value })())
const V = { 버튼높이: "--c-h", 버튼좌우: "--c-px", 버튼사이: "--c-g", 버튼radius: "--c-r", 입력높이: "--i-h", 입력좌우: "--i-px", 입력radius: "--i-r", 카드여백: "--card-p", 카드radius: "--card-r", 표줄: "--row-h", 표위아래: "--row-py", 표좌우: "--row-px", 칩위아래: "--ch-py", 칩좌우: "--ch-px", 칩radius: "--ch-r", 컴포넌트사이: "--k", 묶음사이: "--sec", 화면좌우: "--gut", 창여백: "--dlg", 창radius: "--dlg-r" }
const T = { 버튼글자: ["--c-fs", "--c-lh"], 입력글자: ["--i-fs", "--i-lh"], 제목: ["--t", "--t-lh"], 묶음제목: ["--s", "--s-lh"], 본문: ["--b", "--b-lh"], 보조: ["--x", "--x-lh"], 표글자: ["--row-fs", "--row-lh"], 칩글자: ["--ch-fs", "--ch-lh"] }
let css = ""; Object.entries(D).forEach(([, m], i) => { css += `:root[data-ref=radix][data-d="${i + 1}"]{` + Object.entries(m).map(([k, v]) => (T[k] ? `${T[k][0]}:${FS[v - 1]}px;${T[k][1]}:${LH[v - 1]}px` : `${V[k]}:${val(v)}px`)).join(";") + "}\n" })
fs.writeFileSync("미리보기/토큰.css", css)
const n = Object.keys(D.보통).length; console.log("역할", n, "밀도 3 · 크기 단계", FS.length, "간격", SP.length)
