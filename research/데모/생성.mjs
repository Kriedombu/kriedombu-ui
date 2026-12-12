// 시드 색 하나에서 팔레트 한 세트(라이트 · 다크)을 만든다.
// 스케일: Radix Colors 3.0.0에서 시드에 가장 가까운 두 스케일을 섞고 색상을 시드에 맞춘다(Radix 「사용자 팔레트」 만드는 법을 따라 씀 — 원문 코드는 이번에 다시 열지 않음).
// v=1: 규칙 그대로 · v=2: 15종에서 어색했던 것을 막는 규칙을 더함(R1-R6)
import { Hct, argbFromHex, hexFromArgb } from "@material/material-color-utilities"
import RX from "./radix-스케일.json" with { type: "json" }
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
const lin = (c) => c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4
const gam = (c) => c <= .0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - .055
const lab3 = ([r, g, b]) => { const l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459083 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b); return [.2104542553 * l + .793617785 * m - .0040720468 * s, 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, .0259040371 * l + .7827717662 * m - .808675766 * s] }
export const lab = (h) => lab3(rgb(h).map(lin))
export const lch = (h) => { const [L, a, b] = lab(h); return [L, Math.hypot(a, b), (Math.atan2(b, a) * 180 / Math.PI + 360) % 360] }
const raw = (L, C, H) => { const a = C * Math.cos(H * Math.PI / 180), b = C * Math.sin(H * Math.PI / 180), l = (L + .3963377774 * a + .2158037573 * b) ** 3, m = (L - .1055613458 * a - .0638541728 * b) ** 3, s = (L - .0894841775 * a - 1.291485548 * b) ** 3; return [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s] }
// sRGB 밖이면 색상과 밝기를 지키고 채도만 줄인다
export const hex = (L, C, H) => { L = Math.min(1, Math.max(0, L)); let c = C; for (let i = 0; i < 60; i++) { const v = raw(L, c, H); if (v.every((x) => x >= -.0005 && x <= 1.0005)) break; c *= .96 } return "#" + raw(L, c, H).map((x) => Math.round(Math.min(1, Math.max(0, gam(Math.max(0, x)))) * 255).toString(16).padStart(2, "0")).join("") }
const Y = (h) => { const [r, g, b] = rgb(h).map(lin); return .2126 * r + .7152 * g + .0722 * b }
export const cr = (a, b) => { const x = Y(a), y = Y(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05) }
const M = { p: [[.152286, 1.052583, -.204868], [.114503, .786281, .099216], [-.003882, -.048116, 1.051998]], d: [[.367322, .860646, -.227968], [.280085, .672501, .047413], [-.01182, .04294, .968881]] }
export const dE = (a, b, k) => { const f = (h) => { const v = rgb(h).map(lin); return k ? lab3(M[k].map((r) => Math.min(1, Math.max(0, r[0] * v[0] + r[1] * v[1] + r[2] * v[2])))) : lab3(v) }; const x = f(a), y = f(b); return 100 * Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]) }
const until = (h, bgs, t, up) => { let [L, C, H] = lch(h), x = h; for (let i = 0; i < 500 && Math.min(...bgs.map((b) => cr(x, b))) < t; i++) { L += up ? .002 : -.002; if (L < .05 || L > .995) break; x = hex(L, C, H) } return x }
const GR = ["gray", "mauve", "slate", "sage", "olive", "sand"], CH = Object.keys(RX).filter((n) => !GR.includes(n))
const hueGap = (a, b) => Math.min(Math.abs(a - b), 360 - Math.abs(a - b))
// 시드 → 12단계
function scale(seed, mode) {
  const [sL, sC, sH] = lch(seed)
  if (sC < .03) return RX.gray[mode]
  const near = CH.map((n) => { let best = [1e9, ""]; for (const x of RX[n][mode]) { const d = dE(seed, x); if (d < best[0]) best = [d, x] } return [n, best[0], best[1]] }).sort((a, b) => a[1] - b[1])
  const A = near[0], B = near[1], t = A[1] + B[1] === 0 ? 0 : A[1] / (A[1] + B[1])
  const mix = RX[A[0]][mode].map((x, i) => { const p = lab(x), q = lab(RX[B[0]][mode][i]), r = p.map((v, k) => v + (q[k] - v) * t); return [r[0], Math.hypot(r[1], r[2])] })
  let bi = 0, bd = 1e9; mix.forEach(([L, C], i) => { const d = Math.abs(L - sL) + Math.abs(C - sC); if (i > 5 && d < bd) { bd = d; bi = i } })
  const ratio = mix[bi][1] ? sC / mix[bi][1] : 1
  return mix.map(([L, C]) => hex(L, Math.min(sC * 1.5, C * ratio), sH))
}
// 중립 12단계: 밝기는 Radix gray, 채도는 Radix의 물든 회색(v1 다섯의 평균 · v2 시드 색상에 가까운 두 회색), 색상은 시드
function neutral(seed, mode, v) {
  const [, sC, sH] = lch(seed); if (sC < .03) return RX.gray[mode]
  const T = GR.slice(1).map((n) => ({ h: lch(RX[n].light[8])[2], s: RX[n][mode].map((x) => lch(x)[1]) }))
  const w = v === 1 ? T.map(() => 1 / T.length) : (() => { const o = T.map((x, i) => [hueGap(x.h, sH), i]).sort((a, b) => a[0] - b[0]).slice(0, 2), z = o[0][0] + o[1][0] || 1, r = T.map(() => 0); r[o[0][1]] = o[1][0] / z; r[o[1][1]] += o[0][0] / z; return r })()
  return RX.gray[mode].map((x, i) => hex(lch(x)[0], T.reduce((a, t, k) => a + t.s[i] * w[k], 0), sH))
}
const WHITE = "#ffffff"
const ST = { // 대런 값 + 팔레트 판정 2C(색각 거리 8)
  light: { success: ["#1d7744", "#ffffff", "#dcf7e8", "#1d7744"], warning: ["#f5a524", "#18181b", "#fef2de", "#8f662b"], danger: ["#c51e21", "#fcfcfc", "#f6ddde", "#9e1a16"] },
  dark: { success: ["#6fd59a", "#111214", "#1d3522", "#6fd59a"], warning: ["#f7b750", "#18181b", "#383320", "#f2c46b"], danger: ["#ff7b72", "#060607", "#402f27", "#ff9a92"] },
}
// 포인트 색의 기준(머티리얼 HCT — 채도 C · 톤 T). 대런 #5d811e = C 52 · T 50 · 다크 #3b4d23 = C 28 · T 30
export const BASIS = [["raw", "Radix 9단계 그대로"], ["darren", "대런만큼"], ["pastel", "대런만큼 + 밝은 색은 파스텔"], ["m3", "머티리얼 3"]]
export const hct = (h) => { const x = Hct.fromInt(argbFromHex(h)); return [x.hue, x.chroma, x.tone] }
const ht = (h, c, t) => hexFromArgb(Hct.from(h, c, t).toInt())
function point(seed, basis) { // 시드 → 포인트 색 [라이트, 다크, 밝은 칸인지]
  const [h, c, t] = hct(seed)
  if (basis === "m3") return [ht(h, 36, 40), ht(h, 36, 30), false]
  const lt = (w, c0, t0) => { let x = ht(h, c0, t0), T = t0; while (cr(WHITE, x) < 4.6) x = ht(h, c0, T -= .25); return x }
  if (basis === "pastel" && t > 70) return [ht(h, Math.min(c, 36), Math.max(80, Math.min(t, 86))), ht(h, Math.min(c, 36), 78), true]
  return [lt(0, Math.min(c, 52), Math.max(26, Math.min(t, 50))), ht(h, Math.min(c * .54, 28), 30), false]
}
// 잉크 색 — 라이트 [포인트 톤, 본문 톤] · 다크 [포인트 밝기, 본문 밝기(OKLCH L)]. 다크 본문 0.913은 대런 #dfe4db
export const INKS = [["조금", [20, 14], [.89, .913]], ["보통", [26, 18], [.85, .89]], ["많이", [32, 22], [.81, .865]]]
export function make(seed, mode, v = 2, tint = false, basis = "raw", inkStep = 1) {
  const orig = seed, gr0 = lch(seed)[1] < .03, pt = v === 2 && basis !== "raw" && !gr0 ? point(seed, basis) : null
  if (pt) seed = pt[0]
  const dark = mode === "dark", A = scale(seed, mode), N = [...neutral(seed, mode, v)], [sL, sC, sH] = lch(seed), gray = sC < .03, notes = [], R = {}
  const IK = INKS[inkStep], soft12 = v === 2 && basis !== "raw"
  let inkPt = N[11]
  if (soft12) { // R11 검정과 흰색을 누그러뜨림: 잉크 색은 포인트와 본문을 따로, 다크 본문 흰색은 대런 밝기(0.913)까지
    if (gray) { inkPt = dark ? hex(IK[2][0], 0, 0) : ht(0, 0, IK[1][0]); N[11] = dark ? hex(IK[2][1], 0, 0) : ht(0, 0, IK[1][1]); notes.push("R11 잉크 색의 검정과 흰색을 누그러뜨림") }
    else if (dark) { const [, c, h] = lch(N[11]); N[11] = hex(.913, Math.max(c, .012), h) }
  }
  const set = (k, x) => (R[k] = x)
  // 바탕(연한 밴드 구조 — 판정 3 · 6 · 9)
  let page = A[1], card = dark ? N[1] : WHITE
  if (v === 2 && !gray) { // R4 바탕의 물든 정도를 색상과 상관없이 같게
    const warm = dark && sH > 35 && sH < 115 // R7 어두운 노랑 · 갈색은 올리브로 보인다 — 다크에서 따뜻한 색상의 기운을 줄임
    const c = warm ? .005 : Math.min(.014, sC); if (warm) notes.push("R7 다크 바탕의 기운을 줄임(올리브로 탁해지는 색상)")
    page = dark ? hex(.187, c * .85, sH) : hex(.982, Math.min(.009, sC * .5), sH); card = dark ? hex(.235, c, sH) : WHITE
    if (!warm) for (let i = 0; i < 8; i++) { const [l, k] = lch(N[i]); N[i] = hex(l, Math.max(k, dark ? c : lch(page)[1] * .6), sH) } // R9 표 헤더 · 이미지 영역 · 선도 패널과 같은 기운
    if (warm) for (let i = 0; i < 9; i++) { const [l, k] = lch(N[i]); N[i] = hex(l, Math.min(k, .006), sH) }
  }
  if (gray) { page = A[v === 2 ? 0 : 1] } // 무채는 한 단계 아래에서 시작해야 패널과 갈린다
  set("background", page); set("page", page); set("bandbg", dark ? card : page); set("surface", card); set("overlay", dark ? N[2] : WHITE)
  let sec = N[2]; if (v === 2 && dE(sec, page) < 1.5) sec = N[3]
  for (const k of ["surface-secondary", "band", "panel"]) set(k, sec)
  set("surface-tertiary", N[3]); set("default", dark ? N[3] : N[2]); set("default-soft", N[3]); set("segment", dark ? N[5] : WHITE)
  for (const k of ["foreground", "default-foreground", "default-soft-foreground", "field-foreground", "nav-foreground", "th-foreground"]) set(k, N[11])
  set("border", N[5]); set("chrome-line", N[5]); set("control-line", dark ? N[6] : N[5]); set("separator", N[4])
  set("field-background", dark && v === 1 ? N[1] : card); set("field-border", until(N[8], [card, page], 3.05, dark)); set("control-bg", card)
  if (v === 2 && dark) set("control-line", until(R["control-line"], [card, page], 2.2, true)) // R13 다크 outline 버튼의 선(판정 C)
  // 상태 색(8A 무채) — v2 R3: 놓이는 바탕(페이지 · 패널) 모두와 2 이상 갈릴 때까지 한 단계씩
  const gr = v === 2 && tint && !gray ? N.map((x) => { const [l, c] = lch(x); return hex(l, Math.max(c, dark ? lch(card)[1] : lch(page)[1] * .6), sH) }) : RX.gray[mode], // 8A 무채(기본) · tint = 물든 회색
     pick = (from, grounds, min) => { for (let i = from; i < 9; i++) if (grounds.every((g) => dE(gr[i], g) >= min)) return gr[i]; return gr[8] }
  set("press", v === 1 ? gr[1 + (dark ? 1 : 0)] : pick(dark ? 2 : 1, [page], 1.2)); set("sel", v === 1 ? gr[2 + (dark ? 1 : 0)] : pick(dark ? 3 : 2, [page, card], 2)); set("hover", v === 1 ? (dark ? N[3] : N[2]) : pick(dark ? 3 : 2, [page, card, sec], 2))
  set("rowh", v === 1 ? R.press : pick(dark ? 2 : 1, [card], 1.2)) // 패널 위에서 올린 행
  set("press-border", gr[dark ? 4 : 4]); set("sel-border", gr[10]); set("lite", gr[5])
  // 글
  set("muted", until(N[10], [page, card, sec, R.sel], 4.6, dark)); set("field-placeholder", R.muted); set("nav-icon", R.muted)
  // 채움
  let fill, on, mode1 = "흰 글자"
  if (!dark) {
    fill = until(gray ? inkPt : seed, [WHITE], 4.6); on = WHITE
    if (v === 2 && !gray && dE(fill, seed) > 11) { // R1 어둡게 하면 다른 색이 되는 밝은 시드는 시드 그대로 + 짙은 글자
      fill = seed; on = until(hex(.28, Math.min(.06, sC * .4), sH), [seed], 4.6); mode1 = "짙은 글자"; notes.push(`R1 흰 글자를 쓰려면 ${dE(until(seed, [WHITE], 4.6), seed).toFixed(0)}만큼 달라져 시드 그대로 두고 짙은 글자`) }
  } else {
    if (gray) { fill = soft12 ? N[6] : N[5]; on = N[11] } else { fill = hex(.394, Math.min(sC * .53, .1), sH); on = hex(.913, .04, sH) }
    if (v === 2 && !gray) { const bright = dE(until(seed, [WHITE], 4.6), seed) > 11
      if (bright) { fill = hex(Math.min(sL, .82), Math.min(sC, .15), sH); on = until(hex(.25, .04, sH), [fill], 4.6); mode1 = "짙은 글자"; notes.push("R1 다크도 밝은 칸 + 짙은 글자(짙은 칸은 다른 색이 됨)") }
      else if (dE(fill, card) < 14) { let L = .394; while (dE(fill, card) < 14 && L < .56) { L += .01; fill = hex(L, Math.min(sC * .6, .13), sH) } on = until(on, [fill], 4.6, true); notes.push("R5 다크 채움을 패널과 14 이상 갈리게") } }
  }
  if (pt) { fill = dark ? pt[1] : pt[0]; on = pt[2] ? until(hex(.28, Math.min(.06, sC * .4), sH), [fill], 4.6) : dark ? until(hex(.913, .04, sH), [fill], 4.6, true) : WHITE; mode1 = pt[2] ? "짙은 글자" : "흰 글자" ; for (let i = notes.length; i--;) if (/^R[15]/.test(notes[i])) notes.splice(i, 1) }
  const [fL, fC, fH] = lch(fill), up = mode1 === "짙은 글자" || dark
  const hv = hex(fL + ((up && mode1 !== "짙은 글자") || (gray && soft12) ? .05 : -.05), fC, fH)
  set("action", fill); set("action-foreground", on); set("action-hover", cr(hv, on) >= 4.5 ? hv : hex(fL + (cr(WHITE, on) > cr("#000000", on) ? .05 : -.05), fC, fH))
  // 강조 글 · 보조 서피스
  const calm = (x) => { if (v === 1 || basis === "raw") return x; const [l, c, h] = lch(x); return hex(l, Math.min(c, dark ? .045 : .035), h) } // R10 보조 서피스의 채도를 대런 시맨틱 색의 칸(라이트 0.02-0.03 · 다크 0.03-0.05)에 맞춤
  let soft = calm(A[2]), ik = gray ? inkPt : (() => { const [l, c, h] = lch(A[10]); if (v === 2 && dark && c > .12) { notes.push("R8 다크 강조 글의 채도를 0.12로 낮춤(형광빛)"); return hex(l, .12, h) } return A[10] })(), ink = until(ik, [page, card, R.sel, soft], 4.6, dark)
  if (gray) soft = N[3]
  set("link", ink); set("accent", dark ? ink : mode1 === "짙은 글자" ? ink : fill); set("accent-foreground", dark ? page : WHITE); set("accent-hover", dark ? (gray && soft12 ? N[11] : A[11]) : hex(lch(R.accent)[0] - .05, lch(R.accent)[1], sH)); set("focus", until(R.accent, [page, card], 3.05, dark))
  set("accent-soft", soft); set("accent-soft-foreground", ink); set("accent-soft-hover", A[3]); set("nav-active", soft)
  // 시맨틱 색
  const S = JSON.parse(JSON.stringify(ST[mode])); let dfill = S.danger[0], dfg = S.danger[1]
  if (v === 2) { // R2 강조와 위험 채움이 가까우면 위험을 옮긴다
    if (dE(fill, S.danger[0]) < 10) { let best = S.danger[0]; const [dL, dC, dH] = lch(S.danger[0]); for (const [l, c] of dark ? [[-.22, 1.1], [-.26, 1], [-.3, 1]] : [[-.1, .9], [-.14, .9], [-.17, .9], [-.2, .9]]) { best = hex(dL + l, dC * c, dH); if (dE(fill, best) >= 10) break } dfill = best; dfg = cr("#ffffff", best) >= 4.5 ? "#ffffff" : "#18181b"; notes.push("R2 삭제 버튼의 칸을 강조와 10 이상 갈리게 짙게(오류 선 · 오류 글은 그대로)") }
    for (const k of ["success", "warning", "danger"]) S[k][3] = until(S[k][3], [page, card, S[k][2]], 4.6, dark)
  }
  for (const k in S) { set(k, S[k][0]); set(k + "-foreground", S[k][1]); set(k + "-soft", S[k][2]); set(k + "-soft-foreground", S[k][3]) }
  const [gl, gc, gh] = lch(dfill), dhv = hex(gl + (dfg === "#ffffff" || dfg === "#fcfcfc" ? -.05 : .04), gc, gh); set("danger-fill", dfill); set("danger-fill-fg", dfg); set("danger-fill-hover", dhv)
  // 진행 · 안내: 강조를 빌림(3A). v2 R6: 성공 · 주의 · 위험과 10(보통) · 5(제2색각) 안이면 파랑
  let isoft = soft, ifg = ink, clash = ["success", "warning", "danger"].map((k) => [k, Math.min(dE(ink, S[k][3])), dE(ink, S[k][3], "d")]).filter((x) => x[1] < 10 || x[2] < 5)
  if (v === 2 && (clash.length || gray)) { isoft = calm(RX.blue[mode][2]); const bl = RX.blue[mode][10], [bh, bc, bt] = hct(bl); ifg = until(basis === "raw" ? bl : ht(bh, Math.min(bc, dark ? 40 : 52), bt), [isoft, card, page], 4.6, dark); notes.push(gray ? "R6 잉크 색은 진행 · 안내를 파랑으로" : `R6 강조가 ${clash.map((x) => ({ success: "성공", warning: "주의", danger: "위험" }[x[0]])).join(" · ")}에 가까워 진행 · 안내를 파랑으로`) }
  set("info-soft", isoft); set("info-fg", ifg)
  // 측정
  const K = { success: "성공", warning: "주의", danger: "위험" }, P = []
  if (!pt && !gray && dE(fill, seed) > 11 && !dark) P.push(["색이 달라짐", `버튼이 시드와 ${dE(fill, seed).toFixed(0)} 다름(흰 글자를 맞추느라 어두워짐)`])
  if (!pt && dark && !gray && dE(hex(fL, fC, fH), seed) > 34) P.push(["색이 달라짐", `다크 버튼이 시드와 ${dE(fill, seed).toFixed(0)} 다름`])
  if (dE(fill, dfill) < 10) P.push(["뜻이 겹침", `primary 버튼과 삭제 버튼의 거리 ${dE(fill, dfill).toFixed(1)}`])
  for (const k in K) { const n = dE(ifg, S[k][3]), d = dE(ifg, S[k][3], "d"); if (n < 10 || d < 5) P.push(["뜻이 겹침", `진행 배지와 ${K[k]} 배지의 거리 ${n.toFixed(1)} · 제2색각 ${d.toFixed(1)}`]) }
  for (const [k, g, t, m] of [["hover", "page", "올린 색과 페이지 바탕", 2], ["hover", "surface", "올린 색과 패널", 2], ["hover", "surface-secondary", "올린 색과 보조 서피스", 2], ["sel", "page", "선택한 칸과 페이지 바탕", 2], ["press", "page", "누르는 카드와 페이지 바탕", 1.2], ["surface-secondary", "page", "표 헤더와 페이지 바탕", 1.5]]) if (dE(R[k], R[g]) < m) P.push(["바탕에 묻힘", `${t} ${dE(R[k], R[g]).toFixed(1)}`])
  if (!dark && hct(fill)[2] < 19) P.push(["너무 셈", `버튼이 거의 검정(톤 ${hct(fill)[2].toFixed(0)})`])
  if (dE(ink, N[11]) < 2) P.push(["너무 셈", `링크와 본문이 같은 색(거리 ${dE(ink, N[11]).toFixed(1)})`])
  if (dark && lch(N[11])[0] > .925) P.push(["너무 셈", `다크 본문이 너무 밝음(${lch(N[11])[0].toFixed(2)})`])
  if (dark && cr(R["control-line"], card) < 2.15) P.push(["바탕에 묻힘", `다크 outline 버튼의 선 ${cr(R["control-line"], card).toFixed(2)}`])
  const pc = gray ? 0 : lch(page)[1]; if (!dark && pc > .0125) P.push(["바탕이 진함", `페이지 바탕 채도 ${pc.toFixed(3)}`]); if (dark && pc > .02) P.push(["바탕이 진함", `페이지 바탕 채도 ${pc.toFixed(3)}`])
  if (dark && !gray && sH > 35 && sH < 115 && pc > .008) P.push(["탁함", `다크 바탕이 올리브 · 갈색으로 탁함(채도 ${pc.toFixed(3)})`])
  if (dark && lch(ink)[1] > .13) P.push(["형광빛", `다크 링크 채도 ${lch(ink)[1].toFixed(2)}`])
  for (const [k, n] of [["sel", "선택한 행"], ["press", "누르는 카드"], ["surface-secondary", "표 헤더"]]) { const a = lch(R[k]), b = lch(card === WHITE ? page : card); if (!gray && Math.abs(a[1] - b[1]) > .0075) P.push(["회색만 떠 보임", `${n}의 회색에 바탕의 기운이 없음(채도 차 ${Math.abs(a[1] - b[1]).toFixed(3)})`]) }
  if (dark && dE(fill, card) < 13) P.push(["버튼이 묻힘", `다크 버튼과 패널 ${dE(fill, card).toFixed(1)}`])
  if (dark && dE(card, page) < 3.5) P.push(["면이 안 갈림", `패널과 페이지 바탕 ${dE(card, page).toFixed(1)}`])
  for (const [f, b, t, m] of [["foreground", "page", "본문", 4.5], ["muted", "page", "보조 글", 4.5], ["muted", "sel", "보조 글(선택한 행)", 4.5], ["link", "page", "링크", 4.5], ["link", "sel", "링크(선택한 행)", 4.5], ["action-foreground", "action", "버튼 글", 4.5], ["action-foreground", "action-hover", "버튼 글(올림)", 4.5], ["accent-soft-foreground", "accent-soft", "옅은 강조 글", 4.5], ["info-fg", "info-soft", "진행 글", 4.5], ["danger-fill-fg", "danger-fill", "삭제 버튼 글", 4.5], ["danger-fill-fg", "danger-fill-hover", "삭제 버튼 글(올림)", 4.5], ["danger", "page", "오류 칸 선", 3], ["success-soft-foreground", "success-soft", "성공 글", 4.5], ["warning-soft-foreground", "warning-soft", "주의 글", 4.5], ["danger-soft-foreground", "danger-soft", "위험 글", 4.5], ["success-soft-foreground", "page", "성공 글(쪽 바탕)", 4.5], ["warning-soft-foreground", "page", "주의 글(쪽 바탕)", 4.5], ["danger-soft-foreground", "page", "위험 글(쪽 바탕)", 4.5], ["field-border", "surface", "입력 칸 선", 3], ["focus", "page", "포커스 링", 3]]) { const x = cr(R[f], R[b]); if (x < m) P.push(["대비", `${t} ${x.toFixed(2)}`]) }
  return { vars: R, notes, problems: P, fill, on: mode1, hct: hct(fill) }
}
export const SEEDS = [["빨강", RX.red.light[8]], ["주황", RX.orange.light[8]], ["호박", RX.amber.light[8]], ["노랑", RX.yellow.light[8]], ["라임", RX.lime.light[8]], ["연두(대런)", "#5d811e"], ["초록", RX.green.light[8]], ["청록(크리돔부)", "#0a7376"], ["하늘", RX.sky.light[8]], ["파랑", RX.blue.light[8]], ["남색", RX.indigo.light[8]], ["보라", RX.violet.light[8]], ["분홍", RX.pink.light[8]], ["갈색", RX.brown.light[8]], ["잉크 색", "#202020"]]
