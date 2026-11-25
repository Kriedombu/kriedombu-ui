import { createRoot } from "react-dom/client"
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react"
import * as H from "@heroui/react"
import { I18nProvider } from "react-aria-components"
import { Web, Adm, Tb, Al, F, Bd, L0 } from "./팔레트-조각.jsx"
import { App as Parts } from "./견본.jsx"
import { make, SEEDS } from "./생성.mjs"
const { Button, Checkbox, Switch, Tabs } = H
const Ground = ({ t, c }) => <div className={"gnd " + c}><span className="x">{t}</span><div className="row"><Button>주문하기</Button><Button className="fhv">올림</Button><Button variant="outline">보조</Button><Button variant="outline" className="fhv">올림</Button><Button variant="danger">삭제</Button><Button isDisabled>비활성</Button></div><div className="row"><button className="fchip" aria-pressed="true">선택한 칩</button><button className="fchip">칩</button><a className="lk3" href="#x" onClick={L0}>링크 글</a><span className="x">보조 글</span><Bd s="승인 대기" /><Bd s="출고 준비" /><Bd s="배송 완료" /><Bd s="취소" /><Bd s="임시 저장" /></div><div className="rw3"><div>표의 줄</div><div data-h>올린 줄</div><div data-s>선택한 줄</div></div></div>
const Board = () => <div className="brd"><Ground t="쪽 바탕 위" c="" /><Ground t="판 위" c="on-s" /><Ground t="옅은 칸(표 머리) 위" c="on-2" /></div>
function Pal() {
  const [i, si] = useState(5), [m, sm] = useState("light"), [v, sv] = useState(2), [rw, srw] = useState(false), [tn, stn] = useState(true), bar = useRef(null)
  const all = useMemo(() => SEEDS.map(([n, s]) => [1, 2].map((w) => ["light", "dark"].map((k) => make(s, k, w, tn)))), [tn])
  const g = all[i][v - 1][m === "dark" ? 1 : 0], cnt = (j, w) => all[j][w - 1].reduce((a, x) => a + x.problems.length, 0)
  useLayoutEffect(() => { const r = document.documentElement; r.dataset.tm = "web-" + m; r.dataset.theme = m; r.dataset.gv = v; r.dataset.d = "1"; r.dataset.r = "up"; r.classList.remove("light", "dark"); r.classList.add(m); for (const [k, x] of Object.entries(g.vars)) r.style.setProperty("--" + k, x) })
  useEffect(() => { const f = (e) => { if (e.target.closest?.("input,textarea,[role=slider],[role=tab],[role=radio],[role=spinbutton],[role=gridcell]")) return; if (e.key === "ArrowRight") si((x) => (x + 1) % 15); if (e.key === "ArrowLeft") si((x) => (x + 14) % 15) }; addEventListener("keydown", f); return () => removeEventListener("keydown", f) }, [])
  useEffect(() => { const o = new ResizeObserver(() => document.documentElement.style.setProperty("--ph", bar.current.offsetHeight + "px")); o.observe(bar.current); return () => o.disconnect() }, [])
  return <><header className="p3" ref={bar}><div className="p3r"><div className="p3s" role="group" aria-label="팔레트 15종">{SEEDS.map(([n, s], k) => <button key={n} aria-pressed={k === i} onClick={() => si(k)}><i style={{ background: s }} />{n}</button>)}</div></div>
    <div className="p3r"><div className="p3b" role="group" aria-label="모드"><button aria-pressed={m === "light"} onClick={() => sm("light")}>라이트</button><button aria-pressed={m === "dark"} onClick={() => sm("dark")}>다크</button></div><div className="p3b" role="group" aria-label="규칙"><button aria-pressed={v === 1} onClick={() => sv(1)}>처음 규칙</button><button aria-pressed={v === 2} onClick={() => sv(2)}>고친 규칙</button></div><div className="p3b" role="group" aria-label="상태 회색"><button disabled={v === 1} aria-pressed={v === 2 && !tn} onClick={() => stn(false)}>상태 회색: 무채</button><button disabled={v === 1} aria-pressed={v === 2 && tn} onClick={() => stn(true)}>상태 회색: 물듦</button></div><div className="p3b"><button aria-pressed={rw} aria-expanded={rw} onClick={() => srw(!rw)}>왜 이렇게 됐는지</button><a href="#scr">화면</a><a href="#board">상태</a><a href="#parts">부품 전체</a></div><span className="p3n">단추 {g.fill} · {g.on} · 어색한 곳 처음 {cnt(i, 1)} → 고친 뒤 {cnt(i, 2)}</span></div>
    {rw && <div className="p3w"><b>{v === 1 ? "처음 규칙에서 어색한 곳" : "남은 어색한 곳"}</b>{g.problems.length ? <ul>{g.problems.map((x) => <li key={x[1]}>{x[0]}: {x[1]}</li>)}</ul> : <p>없음(잰 것 기준)</p>}{v === 2 && <><b>걸린 규칙</b>{g.notes.length ? <ul>{g.notes.map((x) => <li key={x}>{x}</li>)}</ul> : <p>없음</p>}</>}</div>}</header>
    <div className="p3m"><section id="scr"><h2 className="s">화면</h2><div className="p3two"><div className="pl3"><Web /></div><div className="pl3"><Adm /></div></div></section>
      <section id="board"><h2 className="s">상태: 어느 바탕 위에서나 보이는지</h2><Board /></section></div><div id="parts"><Parts /></div></> }
createRoot(document.getElementById("r")).render(<I18nProvider locale="ko-KR"><Pal /></I18nProvider>)
