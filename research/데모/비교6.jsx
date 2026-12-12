import { createRoot } from "react-dom/client"
import { useState } from "react"
import * as H from "@heroui/react"
import { I18nProvider } from "react-aria-components"
import { ChevronLeft, ChevronRight } from "lucide-react"
const { ToggleButton } = H
const no = (e) => e.preventDefault()
const Pg = () => { const [v, set] = useState(2); return <nav className="pg" aria-label="페이지 번호"><a href="#x" onClick={no} aria-label="이전 페이지"><ChevronLeft size={16} /></a>{[1, 2, 3, 4].map((i) => <a key={i} href="#x" onClick={(e) => { no(e); set(i) }} aria-current={i === v ? "page" : undefined}>{i}</a>)}<a href="#x" onClick={no} aria-label="다음 페이지"><ChevronRight size={16} /></a></nav> }
const Ch = () => { const [v, set] = useState(1); return <div className="row">{["전체 312", "승인 대기 5", "배송 중 12"].map((t, i) => <button key={t} className="fchip" aria-pressed={v === i} onClick={() => set(i)}><span className="bx" data-t={t}>{t}</span></button>)}</div> }
const One = () => <div className="col"><Pg /><div className="row"><ToggleButton defaultSelected><span className="bx" data-t="굵게">굵게</span></ToggleButton><ToggleButton><span className="bx" data-t="기울임">기울임</span></ToggleButton></div><Ch /></div>
const V = ({ l, d, w = 1, lb, db }) => <><div className="bx6 lt" style={{ "--b6": l, "--w6": w + "px", ...(lb ? { "--bg6": lb } : {}) }}><One /></div><div className="tm-web-dark dark box bx6 dkb" data-theme="dark" style={{ "--b6": d, "--w6": w + "px", ...(db ? { "--bg6": db } : {}) }}><One /></div></>
const L = [["선택한 것의 테두리", [
  ["중간 회색", { l: "#838383", d: "#7b7b7b" }],
  ["진한 회색", { l: "#646464", d: "#b4b4b4" }, 1],
  ["검정", { l: "#202020", d: "#eeeeee" }],
  ["중간 회색, 2px", { l: "#838383", d: "#7b7b7b", w: 2 }],
  ["검정, 2px", { l: "#202020", d: "#eeeeee", w: 2 }],
  ["흰 바탕 + 진한 회색", { l: "#646464", d: "#b4b4b4", lb: "transparent", db: "transparent" }],
  ["흰 바탕 + 검정", { l: "#202020", d: "#eeeeee", lb: "transparent", db: "transparent" }],
  ["흰 바탕 + 검정, 2px", { l: "#202020", d: "#eeeeee", w: 2, lb: "transparent", db: "transparent" }],
  ["초록 테두리", { l: "var(--accent)", d: "var(--accent)" }],
]]]
const AB = "ABCDEFGHI"
function App() { const [p, set] = useState(null)
  return <><div className="main cmp b6"><h1 className="t">선택한 것의 테두리</h1><p className="x">실제 컴포넌트입니다. 위는 라이트, 아래는 다크입니다. 눌러 보십시오.</p>
    {L.map(([t, opts]) => <section key={t} className="cs" data-i="1"><div className="cg">{opts.map(([l, v, d], k) => <div key={l} className="co" data-k={AB[k]} data-on={p === k}><button className="cb" aria-pressed={p === k} onClick={() => set(p === k ? null : k)}><b>{AB[k]}</b> {l}{d ? <em>권고</em> : null}</button><div className="cv"><V {...v} /><p className="cr" data-cr={AB[k]}></p></div></div>)}</div></section>)}</div>
    <div className="cbar"><span>선택한 것: <b>{p === null ? "없음" : AB[p]}</b></span><button onClick={() => navigator.clipboard?.writeText(p === null ? "" : AB[p])}>복사</button></div></> }
createRoot(document.getElementById("r")).render(<I18nProvider locale="ko-KR"><App /></I18nProvider>)
