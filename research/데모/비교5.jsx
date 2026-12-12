import { createRoot } from "react-dom/client"
import { useState } from "react"
import * as H from "@heroui/react"
import { I18nProvider } from "react-aria-components"
import { ChevronLeft, ChevronRight, CheckCircle2, AlertTriangle } from "lucide-react"
const { Button, TextField, Input, Label, ToggleButton, Chip, Description } = H
const no = (e) => e.preventDefault()
const Pg = () => { const [v, set] = useState(2); return <nav className="pg" aria-label="페이지 번호"><a href="#x" onClick={no} aria-label="이전 페이지"><ChevronLeft size={16} /></a>{[1, 2, 3, 4].map((i) => <a key={i} href="#x" onClick={(e) => { no(e); set(i) }} aria-current={i === v ? "page" : undefined}>{i}</a>)}<a href="#x" onClick={no} aria-label="다음 페이지"><ChevronRight size={16} /></a></nav> }
const Ch = () => { const [v, set] = useState(1); return <div className="row">{["전체 312", "승인 대기 5", "배송 중 12"].map((t, i) => <button key={t} className="fchip" aria-pressed={v === i} onClick={() => set(i)}><span className="bx" data-t={t}>{t}</span></button>)}</div> }
const Sel = ({ c }) => <div className={"col s1x " + c}><Pg /><div className="row"><ToggleButton defaultSelected>굵게</ToggleButton><ToggleButton>기울임</ToggleButton></div><Ch /></div>
const Fo = ({ f }) => <div className="fsm" style={{ fontFamily: `"${f}"` }}><h3 className="t">주문과 견적을 한 번에</h3><p>나란상사 거래처는 등급에 맞는 가격으로 주문합니다. 출고 준비 전까지 주문을 취소할 수 있으며, 취소하면 결제 금액을 돌려드립니다.</p><p className="x">2026-11-25 14:08 · 관리자 확인 필요 · OR-1124-03</p><TextField defaultValue="경기도 성남시 분당구 판교역로 235"><Label>주소</Label><Input /><Description>명세서에 적힙니다.</Description></TextField><div className="row"><Button>주문하기</Button><Button variant="outline">견적 요청</Button><Chip color="success" variant="soft"><CheckCircle2 aria-hidden /><Chip.Label>배송 완료</Chip.Label></Chip><Chip color="warning" variant="soft"><AlertTriangle aria-hidden /><Chip.Label>승인 대기</Chip.Label></Chip></div><div className="fdig">{["1,284,500원", "310,000원", "4,920,111원"].map((t) => <span key={t}>{t}</span>)}</div></div>
const L = [
  ["선택한 것의 표시 — 테두리는 그대로", "페이지 번호 · 토글 · 칩. 눌러 보십시오", [["글 아래 짧은 줄", <Sel c="sd" />, 1], ["오른쪽 위 점", <Sel c="se" />], ["안 고른 글은 회색, 고른 글은 더 굵게", <Sel c="sf" />], ["회색을 진하게", <Sel c="sg" />]], ""],
  ["글꼴", "글과 숫자를 보십시오", [["Pretendard(지금)", <Fo f="C-Pretendard" />, 1], ["SUIT", <Fo f="C-SUIT" />], ["Wanted Sans", <Fo f="C-Wanted" />], ["IBM Plex Sans KR(대관)", <Fo f="C-Plex" />], ["Noto Sans KR", <Fo f="C-Noto" />]], "", "fo"],
]
const AB = "ABCDE"
function App() { const [p, set] = useState({}); const tg = (i, k) => { const a = p[i] || []; set({ ...p, [i]: a.includes(k) ? a.filter((x) => x !== k) : [...a, k].sort() }) }
  const txt = L.map((x, i) => (p[i]?.length ? `${i + 1}${p[i].map((k) => AB[k]).join("")}` : null)).filter(Boolean).join(" ")
  return <><div className="main cmp"><h1 className="t">선택 표시와 글꼴</h1><p className="x">실제 컴포넌트와 실제 글꼴입니다. 여러 개를 골라도 됩니다.</p>
    {L.map(([t, n, opts, why, cls], i) => <section key={t} className={"cs " + (cls || "")} data-i={i + 1}><h2 className="s">{i + 1}. {t} <span className="x">{n}</span></h2><div className="cg" style={{ "--cols": opts.length }}>{opts.map(([l, el, d], k) => { const on = !!p[i]?.includes(k); return <div key={l} className="co" data-on={on}><button className="cb" aria-pressed={on} onClick={() => tg(i, k)}><b>{i + 1}{AB[k]}</b> {l}{d ? <em>권고</em> : null}</button><div className="cv">{el}</div></div> })}</div></section>)}</div>
    <div className="cbar"><span>선택한 것: <b>{txt || "없음"}</b></span><button onClick={() => navigator.clipboard?.writeText(txt)}>복사</button></div></> }
createRoot(document.getElementById("r")).render(<I18nProvider locale="ko-KR"><App /></I18nProvider>)
