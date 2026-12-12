import { createRoot } from "react-dom/client"
import { useState } from "react"
import { I18nProvider } from "react-aria-components"
import { CircleCheck, TriangleAlert, CircleAlert, Check, X } from "lucide-react"
import J from "./아이콘후보.json"
const S = ([vb, inner]) => ({ size = 14 }) => <svg viewBox={vb} width={size} height={size} fill="currentColor" aria-hidden dangerouslySetInnerHTML={{ __html: inner }} />
const Bang = ({ size = 14 }) => <svg viewBox="0 0 14 14" width={size} height={size} aria-hidden><path d="M7 2.5v5.2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /><circle cx="7" cy="11" r="1.2" fill="currentColor" /></svg>
const IC = { luc: [CircleCheck, TriangleAlert, CircleAlert], bold: [CircleCheck, TriangleAlert, CircleAlert].map((I) => ({ size }) => <I size={size} strokeWidth={2.5} aria-hidden />), ...Object.fromEntries(Object.entries(J).map(([k, v]) => [k, v.map(S)])), bare: [({ size = 14 }) => <Check size={size} strokeWidth={2.5} aria-hidden />, Bang, ({ size = 14 }) => <X size={size} strokeWidth={2.5} aria-hidden />] }
const Ph = J.phos.map(S)
const Set8 = ({ v, dk }) => { const [, W, D] = IC.luc; return <div className={"w8 " + (dk ? "dk8 tm-web-dark dark box" : "")} data-theme={dk ? "dark" : undefined} style={{ "--wf": v[0], "--wb": v[1], "--wm": v[2], "--wt": v[3] }}><div className="fl"><input defaultValue="1,100" aria-label="수량" /></div><div className="fl wn"><input defaultValue="1,000" aria-label="수량" /><div className="m">원문에서 근거를 찾지 못했습니다</div></div><div className="fl bd"><input defaultValue="12a" aria-label="수량" /><div className="m">숫자로 입력해 주십시오</div></div><div style={{ display: "flex", gap: 8 }}><span className="b wr">승인 대기</span><span className="b dg">취소됨</span><span className="b gd">배송 완료</span></div><div className="al"><span>재고가 얼마 남지 않았습니다.</span></div></div> }
const V = ({ l, d }) => <><Set8 v={l} /><Set8 v={d} dk /></>
const I8 = ({ k }) => { const [O, W, D] = IC[k]; return <div className="i8"><div className="r"><span className="m ok"><O size={14} />저장함</span><span className="m wr"><W size={14} />근거를 찾지 못했습니다</span><span className="m dg"><D size={14} />숫자로 입력해 주십시오</span></div><div className="r"><span className="b ok"><O size={12} />배송 완료</span><span className="b wr"><W size={12} />승인 대기</span><span className="b dg"><D size={12} />취소됨</span></div><div className="al"><span className="wr"><W size={16} /></span><span>재고가 얼마 남지 않았습니다.</span></div><div className="al"><span className="dg"><D size={16} /></span><span>입력을 확인해 주십시오.</span></div></div> }
const L = [
  ["주의 색", "입력 칸 · 배지 · 알림에 같은 색을 쓴 모습입니다. 위는 라이트, 아래는 다크. 색만 보시도록 아이콘을 뺐습니다", [
    ["지금(Radix amber 3, 손으로 적은 값)", <V l={["#fff7c2", "#ab6400", "#8a5000", "#4f3422"]} d={["#302008", "#ffca16", "#ffca16", "#ffe7b3"]} />],
    ["배지에 이미 쓰는 주의색(대런 웹)", <V l={["var(--warning-soft)", "var(--warning-soft-foreground)", "var(--warning-soft-foreground)", "var(--warning-soft-foreground)"]} d={["var(--warning-soft)", "var(--warning-soft-foreground)", "var(--warning-soft-foreground)", "var(--warning-soft-foreground)"]} />, 1],
    ["대런 어드민의 주의색", <V l={["#fffaeb", "#b75602", "#b75602", "#b75602"]} d={["color-mix(in oklab, #f0b35b 12%, var(--surface))", "#f0b35b", "#f0b35b", "#f0b35b"]} />],
    ["amber 2(더 옅은 노랑)", <V l={["#fefbe9", "#ab6400", "#ab6400", "#4f3422"]} d={["#1d180f", "#ffca16", "#ffca16", "#ffe7b3"]} />],
    ["orange 2(아주 옅은 주황)", <V l={["#fff7ed", "#cc4e00", "#cc4e00", "#582d1d"]} d={["#1e160f", "#ffa057", "#ffa057", "#ffe0c2"]} />],
    ["orange 3(옅은 주황)", <V l={["#ffefd6", "#cc4e00", "#cc4e00", "#582d1d"]} d={["#331e0b", "#ffa057", "#ffa057", "#ffe0c2"]} />],
    ["바탕 없이 테두리만", <V l={["var(--surface)", "#ab6400", "#8a5000", "#8a5000"]} d={["var(--surface)", "#ffca16", "#ffca16", "#ffca16"]} />],
  ]],
  ["아이콘", "글 옆 14, 배지 12, 알림 16", [
    ["지금(Lucide, 선)", <I8 k="luc" />], ["Lucide, 선을 굵게", <I8 k="bold" />], ["Phosphor, 채움", <I8 k="phos" />], ["Heroicons 16, 채움", <I8 k="hero" />, 1], ["Tabler, 채움", <I8 k="tab" />], ["Material Symbols, 채움", <I8 k="mat" />], ["Radix Icons, 선", <I8 k="radix" />], ["원 · 세모 없이 체크 · 느낌표 · ×", <I8 k="bare" />],
  ]],
]
const AB = "ABCDEFGH"
function App() { const [p, set] = useState({}); const txt = L.map((x, i) => p[i] != null ? `${i + 1}${AB[p[i]]}` : null).filter(Boolean).join(" ")
  return <><div className="main cmp b8"><h1 className="t">주의 색과 아이콘</h1>
    {L.map(([t, n, opts], i) => <section key={t} className="cs" data-i={i + 1}><h2 className="s">{i + 1}. {t} <span className="x">{n}</span></h2><div className="cg">{opts.map(([l, el, d], k) => <div key={l} className="co" data-on={p[i] === k}><button className="cb" aria-pressed={p[i] === k} onClick={() => set({ ...p, [i]: p[i] === k ? null : k })}><b>{i + 1}{AB[k]}</b> {l}{d ? <em>권고</em> : null}</button><div className="cv"><div>{el}</div></div></div>)}</div></section>)}</div>
    <div className="cbar"><span>선택한 것: <b>{txt || "없음"}</b></span><button onClick={() => navigator.clipboard?.writeText(txt)}>복사</button></div></> }
createRoot(document.getElementById("r")).render(<I18nProvider locale="ko-KR"><App /></I18nProvider>)
