import { createRoot } from "react-dom/client"
import { useState } from "react"
import { I18nProvider } from "react-aria-components"
import { Check, Package, Pencil, Truck, X } from "lucide-react"
import img from "./.ref.json"
const Bang = () => <svg viewBox="0 0 14 14" aria-hidden><path d="M7 2.5v5.2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /><circle cx="7" cy="11" r="1.2" fill="currentColor" /></svg>
const R = [["OR-1124-02", "도담문구", "취소", "danger", X, "924,000"], ["OR-1124-01", "나란상사", "승인 대기", "warning", Bang, "87,000"], ["OR-1123-02", "한빛식품", "배송 중", "accent", Truck, "1,288,500"], ["OR-1123-01", "한빛식품", "배송 완료", "success", Check, "451,500"], ["OR-1122-02", "가온물류", "출고 준비", "accent", Package, "343,500"], ["OR-1122-01", "온누리", "임시 저장", "default", Pencil, "816,000"]]
const all = R.map((r) => r[2])
const Bt = ({ c, keep, icon = true }) => <div style={{ overflowX: "auto" }}><table className={"bt13 " + c}><thead><tr><th>주문번호</th><th>거래처</th><th className="cs9">상태</th><th className="n">금액</th></tr></thead><tbody>{R.map(([n, co, t, k, I, m]) => <tr key={n}><td>{n}</td><td>{co}</td><td><span className={"bg c-" + k}>{icon && <I aria-hidden strokeWidth={2.2} />}{keep ? <span className="kp">{all.map((x) => <span key={x} data-off={x === t ? undefined : ""} aria-hidden={x === t ? undefined : true}>{x}</span>)}</span> : t}</span></td><td className="n">{m}</td></tr>)}</tbody></table></div>
const Rf = ({ l }) => <div className="rf13">{l.map(([k, t]) => <figure key={k}><img src={img[k]} alt={t + " 화면"} /><figcaption>{t}</figcaption></figure>)}</div>
const L = [
  ["옅은 바탕 + 아이콘 + 글 · 글 길이 · 왼쪽(지금)", <Bt c="v1" />, <Rf l={[["tailadmin2", "TailAdmin — 너비 49 · 57 · 59, 칸 왼쪽에 붙음. 대런 어드민의 바탕"], ["tabler", "Tabler — 너비 53 · 63 · 80"]]} />, 1, "여섯 곳과 대런의 너비 · 정렬에, 정하신 상태 아이콘을 붙인 것. 열 너비는 고정"],
  ["옅은 바탕 + 글만 · 글 길이 · 왼쪽", <Bt c="v2" icon={false} />, <Rf l={[["tailadmin1", "TailAdmin — 너비 50 · 53 · 59. 아이콘 없음"], ["antd", "Ant Design — 너비 42 · 47 · 56. 아이콘 없음"], ["heroui", "HeroUI — 너비 48 · 57 · 66. 아이콘 없음"]]} />, 0, "가장 가벼움. 「글과 아이콘을 함께」 판정과 다름(글이 있어 색만으로 나누지는 않음)"],
  ["흰 바탕 + 옅은 테두리 + 색 아이콘 + 검은 글", <Bt c="v3" />, <Rf l={[["shadcn-dashboard", "shadcn dashboard — 너비 59 · 89. 색은 아이콘에만"]]} />, 0, "표가 차분해지고 색은 아이콘에만. 라이트와 다크에서 글 대비가 가장 높음"],
  ["바탕 없이 아이콘 + 글", <Bt c="v4" />, <Rf l={[["shadcn-tasks", "shadcn tasks — 상태 열은 아이콘과 글뿐"]]} />, 0, "줄이 많은 표에서 가장 조용함. 배지라는 느낌은 사라짐"],
  ["같은 너비 · 왼쪽", <Bt c="v5" keep />, <div className="rf13"><div className="none">잰 여섯 곳 가운데 없음</div></div>, 0, "근거 없음"],
  ["같은 너비 · 아이콘 왼쪽, 글 가운데", <Bt c="v6" keep />, <div className="rf13"><div className="none">잰 여섯 곳 가운데 없음</div></div>, 0, "근거 없음. 물어보신 앞 비교판의 C"],
]
const AB = "ABCDEF"
function App() { const [p, set] = useState(null)
  return <><div className="main cmp b13"><h1 className="t">표 안의 상태 배지 — 레퍼런스와 함께</h1><p className="x">왼쪽은 우리 컴포넌트, 오른쪽은 공개 예제 화면(2026-11-25, 너비 1440에서 찍음)입니다.</p>
    <section className="cs"><div className="cg">{L.map(([l, el, rf, d, why], k) => <div key={l} className="co" data-k={AB[k]} data-on={p === k}><button className="cb" aria-pressed={p === k} onClick={() => set(p === k ? null : k)}><b>{AB[k]}</b> {l}{d ? <em>권고</em> : null}</button><div className="cv"><div><p className="x" style={{ margin: "0 0 12px" }}>{why}</p><div className="g13"><div>{el}</div><div>{rf}</div></div></div></div></div>)}</div></section></div>
    <div className="cbar"><span>선택한 것: <b>{p === null ? "없음" : AB[p]}</b></span><button onClick={() => navigator.clipboard?.writeText(p === null ? "" : AB[p])}>복사</button></div></> }
createRoot(document.getElementById("r")).render(<I18nProvider locale="ko-KR"><App /></I18nProvider>)
