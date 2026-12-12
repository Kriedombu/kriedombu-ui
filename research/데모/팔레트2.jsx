import { createRoot } from "react-dom/client"
import { useState } from "react"
import * as H from "@heroui/react"
import { I18nProvider } from "react-aria-components"
import { V, T, Web, Adm, N9, F } from "./팔레트-조각.jsx"
const { Button } = H
const F3 = [2, 5, 8].map((i) => [i, V.neut[i]])
// 화면 캡처 픽셀에서 측정한 값(OKLCH 채도 0.1 넘는 면적 · 평균 채도) — 웹/어드민
const MZ = { 2: "선명한 색의 면적: 라이트 1.6/1.9% · 다크 1.5/1.8% · 평균 채도 라이트 0.006 · 다크 0.011", 5: "선명한 색의 면적: 라이트 1.6/1.9% · 다크 1.5/1.7% · 평균 채도 라이트 0.007 · 다크 0.014", 8: "선명한 색의 면적: 라이트 1.5/1.6% · 다크 1.2/1.2% · 평균 채도 라이트 0.006 · 다크 0.009" }
const Bt = ({ c }) => <div className="col">{["admin-light", "admin-dark"].map((b) => <T key={b} b={b} v={V.fin[b]} className={c}><div className="pin"><div className="row"><Button variant="outline">필터</Button><Button variant="outline" className="hv">올린 모습</Button><Button variant="outline">다운로드</Button></div><div className="panel"><F label="이름" value="김민지" /><div className="row"><Button>저장</Button><Button variant="outline">취소</Button><Button variant="outline" className="hv">올린 모습</Button></div></div></div></T>)}</div>
const OPT = [["지금: 바탕 없음, 올리면 회색", "bx0"], ["대런 보조 버튼: 흰 바탕, 올리면 아주 옅게", "bx2"], ["흰 바탕, 올리면 판과 쪽 바탕 둘 다와 갈리게(대런 테두리 색)", "bx3", 1]]
function App() {
  const [n, sn] = useState(null), [k, sk] = useState(null); const txt = [n != null ? `1번 ${n + 1}` : null, k != null ? `2${"ABC"[k]}` : null].filter(Boolean).join(" · ")
  return <><div className="main cmp pal"><h1 className="t">팔레트 마지막</h1><p><b>정해 주실 것:</b> 1번에서 하나, 2번에서 하나. 3번은 정하신 값을 모두 칠한 모습이니 확인만 하십시오.</p>
    <section className="cs"><h2 className="s">1. 중립 테마: 3 → 1</h2><div className="cg" style={{ "--cols": 3 }}>{F3.map(([i, x]) => <div key={i} className="co" data-on={n === i}><button className="cb" aria-pressed={n === i} onClick={() => sn(n === i ? null : i)}><b>{i + 1}</b> {x.t}{i === 5 ? <em>권고</em> : null}</button><div className="cv"><p className="x">{MZ[i]}</p><div className="col" style={{ gap: 12 }}>{[["light", 0], ["light", 1], ["dark", 0], ["dark", 1]].map(([m, a]) => <div key={m + a} className="zm9" data-mz={`${i}-${m}-${a}`}><N9 n={x} m={m} adm={!!a} /></div>)}</div></div></div>)}</div></section>
    <section className="cs"><h2 className="s">2. 어드민의 outline 버튼</h2><p className="x why">올렸을 때 배경과 비슷하다고 하신 것을 보다가 찾았습니다. 데모는 바탕이 없어서, 올린 색이 회색 쪽 바탕과 거의 같았습니다. 대런 어드민의 보조 버튼은 흰 바탕입니다.</p><div className="cg" style={{ "--cols": 3 }}>{OPT.map(([l, c, d], i) => <div key={c} className="co" data-on={k === i}><button className="cb" aria-pressed={k === i} onClick={() => sk(k === i ? null : i)}><b>2{"ABC"[i]}</b> {l}{d ? <em>권고</em> : null}</button><div className="cv"><div><Bt c={c} /></div></div></div>)}</div></section>
    <section className="cs"><h2 className="s">3. 정하신 값을 모두 칠한 대런 웹 · 어드민</h2><p className="x why">2C · 3A · 4C · 5A · 6A · 7A · 8A와 대비를 맞춘 값입니다. 어드민은 회색이 녹회로 바뀌었습니다.</p><div className="two"><T b="web-light" v={V.fin["web-light"]}><Web /></T><T b="admin-light" v={V.fin["admin-light"]} className="bx3"><Adm /></T><T b="web-dark" v={V.fin["web-dark"]}><Web /></T><T b="admin-dark" v={V.fin["admin-dark"]} className="bx3"><Adm /></T></div></section></div>
    <div className="cbar"><span>선택한 것: <b>{txt || "없음"}</b></span><button onClick={() => navigator.clipboard?.writeText(txt)}>복사</button></div></> }
createRoot(document.getElementById("r")).render(<I18nProvider locale="ko-KR"><App /></I18nProvider>)
