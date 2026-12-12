import { createRoot } from "react-dom/client"
import { useState } from "react"
import * as H from "@heroui/react"
import { I18nProvider } from "react-aria-components"
import { ChevronLeft, ChevronRight, ChevronDown, ArrowRight, Download, Plus } from "lucide-react"
const { Button } = H
const CL = () => <ChevronLeft className="chev" aria-hidden />, CR = () => <ChevronRight className="chev" aria-hidden />, CD = () => <ChevronDown className="chev dn" aria-hidden />
const Set = () => <><div className="r"><Button variant="outline" className="lead" data-k="prev"><CL />이전</Button><Button variant="outline" className="trail" data-k="next">다음<CR /></Button></div><div className="r"><Button className="trail">주문하기<CR /></Button><Button variant="outline" className="trail">정렬<CD /></Button></div><div className="r"><Button variant="outline"><Download aria-hidden />내려받기</Button><Button variant="outline">취소</Button></div></>
const V = ({ c }) => <div className={"v10 " + c}><div className="d1 box v10"><Set /></div><div className="d2 box v10"><Set /></div></div>
const O = [["지금", "va"], ["그림 속 빈자리만큼 당김 — 눈에 보이는 여백이 글 쪽과 같음", "vb", 1], ["거기에 글과 화살표 사이도 4로", "vc"], ["거기에 화살표 쪽 여백도 4 줄임", "vd"]]
const AB = "ABCD"
function App() { const [p, set] = useState(null)
  return <><div className="main cmp b10"><h1 className="t">화살표가 든 버튼의 여백</h1><p className="x">위는 촘촘(32), 아래는 보통(40)입니다. 내려받기와 취소는 견주려고 그대로 두었습니다.</p>
    <section className="cs"><div className="cg">{O.map(([l, c, d], k) => <div key={c} className="co" data-c={c} data-on={p === k}><button className="cb" aria-pressed={p === k} onClick={() => set(p === k ? null : k)}><b>{AB[k]}</b> {l}{d ? <em>권고</em> : null}</button><div className="cv"><V c={c} /></div></div>)}</div></section></div>
    <div className="cbar"><span>선택한 것: <b>{p === null ? "없음" : AB[p]}</b></span><button onClick={() => navigator.clipboard?.writeText(p === null ? "" : AB[p])}>복사</button></div></> }
createRoot(document.getElementById("r")).render(<I18nProvider locale="ko-KR"><App /></I18nProvider>)
