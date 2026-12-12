import { createRoot } from "react-dom/client"
import { useState } from "react"
import { I18nProvider } from "react-aria-components"
import { Check, Package, Pencil, Truck, X } from "lucide-react"
const Bang = () => <svg viewBox="0 0 14 14" aria-hidden><path d="M7 2.5v5.2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /><circle cx="7" cy="11" r="1.2" fill="currentColor" /></svg>
const R = [["OR-1124-02", "취소", "danger", X], ["OR-1124-01", "승인 대기", "warning", Bang], ["OR-1123-02", "배송 중", "accent", Truck], ["OR-1123-01", "배송 완료", "success", Check], ["OR-1122-02", "출고 준비", "accent", Package], ["OR-1122-01", "임시 저장", "default", Pencil]]
const all = R.map((r) => r[1])
const Bt = ({ c, keep = true }) => <table className={"bt12 " + c}><thead><tr><th>주문번호</th><th>상태</th><th>주문일</th></tr></thead><tbody>{R.map(([n, t, k, I]) => <tr key={n}><td>{n}</td><td><span className={"bg c-" + k}><I aria-hidden strokeWidth={2.2} />{keep ? <span className="kp">{all.map((x) => <span key={x} data-off={x === t ? undefined : ""} aria-hidden={x === t ? undefined : true}>{x}</span>)}</span> : t}</span></td><td>11-24</td></tr>)}</tbody></table>
const L = [["상태 배지", [
  ["글 길이(지금)", <Bt c="vA" keep={false} />], ["같은 너비 · 왼쪽 정렬", <Bt c="vB" />, 1], ["같은 너비 · 가운데(아이콘은 왼쪽, 글만 가운데)", <Bt c="vC" />],
  ["같은 너비 · 양끝(아이콘 왼쪽 끝, 글 오른쪽 끝)", <Bt c="vD" />], ["같은 너비 · 아이콘 왼쪽 고정, 글은 칸의 가운데", <Bt c="vE" />], ["같은 너비 · 양끝(글 왼쪽 끝, 아이콘 오른쪽 끝)", <Bt c="vF" />],
  ["같은 너비 · 왼쪽 정렬 · 좌우 여백 넓게(10)", <Bt c="vG" />], ["같은 너비 · 가운데 · 좌우 여백 넓게(10)", <Bt c="vH" />],
  ["바탕 없이 아이콘과 글", <Bt c="vI" keep={false} />], ["흰 바탕 + 색 테두리 · 같은 너비 · 왼쪽", <Bt c="vJ" />], ["점과 글", <Bt c="vK" keep={false} />],
]]]
const AB = "ABCDEFGHIJK"
function App() { const [p, set] = useState(null)
  return <><div className="main cmp b12"><h1 className="t">표 안의 상태 배지</h1><p className="x">같은 너비는 이 표에서 나올 수 있는 가장 긴 글에 맞춥니다. 배지 높이는 20 그대로입니다.</p>
    {L.map(([t, opts]) => <section key={t} className="cs" data-i="1"><div className="cg">{opts.map(([l, el, d], k) => <div key={l} className="co" data-k={AB[k]} data-on={p === k}><button className="cb" aria-pressed={p === k} onClick={() => set(p === k ? null : k)}><b>{AB[k]}</b> {l}{d ? <em>권고</em> : null}</button><div className="cv"><div>{el}</div></div></div>)}</div></section>)}</div>
    <div className="cbar"><span>선택한 것: <b>{p === null ? "없음" : AB[p]}</b></span><button onClick={() => navigator.clipboard?.writeText(p === null ? "" : AB[p])}>복사</button></div></> }
createRoot(document.getElementById("r")).render(<I18nProvider locale="ko-KR"><App /></I18nProvider>)
