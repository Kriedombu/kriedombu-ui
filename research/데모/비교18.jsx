import { createRoot } from "react-dom/client"
import { useState } from "react"
import * as H from "@heroui/react"
import { I18nProvider } from "react-aria-components"
import D from "./다크선.json"
const { Button, TextField, Input, Label } = H
const Box = ({ n, i }) => { const d = D[n]; return <div className="tm-web-dark dark box bx18" data-theme="dark" style={Object.fromEntries(Object.entries({ ...d.v, "control-line": d.lv[i] }).map(([k, x]) => ["--" + k, x]))}><span className="x">{n} · 선 {d.lv[i]} · 판과 {d.r[i][2]}</span><div className="row"><Button>주문하기</Button><Button variant="outline">더 보기</Button><Button variant="outline">필터</Button></div><div className="panel"><TextField defaultValue="김민지"><Label>받는 분</Label><Input /></TextField><div className="row"><Button>저장</Button><Button variant="outline">취소</Button></div></div></div> }
const Opt = ({ i }) => <div className="col" style={{ gap: 12 }}>{Object.keys(D).map((n) => <Box key={n} n={n} i={i} />)}</div>
const O = [["지금", 0], ["판과 1.8", 1], ["판과 2.2", 2, 1], ["판과 2.6", 3]]
function App() { const [p, set] = useState(null)
  return <><div className="main cmp b18"><h1 className="t">다크의 outline 버튼</h1><p className="x">기본 밀도인 촘촘입니다. 입력 칸의 선은 그대로입니다. 라이트의 선은 흰 바탕과 1.37입니다.</p><section className="cs"><div className="cg" style={{ "--cols": 4 }}>{O.map(([l, i, d], k) => <div key={l} className="co" data-on={p === k}><button className="cb" aria-pressed={p === k} onClick={() => set(p === k ? null : k)}><b>{"ABCD"[k]}</b> {l}{d ? <em>권고</em> : null}</button><div className="cv"><div><Opt i={i} /></div></div></div>)}</div></section></div>
    <div className="cbar"><span>선택한 것: <b>{p != null ? "ABCD"[p] : "없음"}</b></span></div></> }
createRoot(document.getElementById("r")).render(<I18nProvider locale="ko-KR"><App /></I18nProvider>)
