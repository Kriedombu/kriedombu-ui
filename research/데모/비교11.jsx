import { createRoot } from "react-dom/client"
import { useState } from "react"
import * as H from "@heroui/react"
import { I18nProvider } from "react-aria-components"
import { ArrowUpDown, Check, CirclePlus, CreditCard, Heart, Package, ReceiptText, ShoppingCart, Truck, User, X } from "lucide-react"
const { Button, Chip, SearchField, Select, ListBox } = H
const no = (e) => e.preventDefault()
const Bang = () => <svg viewBox="0 0 14 14" width={14} height={14} aria-hidden><path d="M7 2.5v5.2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /><circle cx="7" cy="11" r="1.2" fill="currentColor" /></svg>
const Sf = () => <SearchField aria-label="검색" className="sf"><SearchField.Group><SearchField.SearchIcon /><SearchField.Input placeholder="주문번호 · 거래처 · 상품" /></SearchField.Group></SearchField>
const Btns = ({ c }) => <div className={"col " + c}><div className="row"><Button variant="outline">취소</Button><Button>저장</Button><Button variant="outline">내려받기</Button><Button isIconOnly variant="outline" aria-label="닫기"><X /></Button></div><Sf /></div>
const FT = (c, v) => ["상태", "수단", "주문일"].map((t, i) => <button key={t} className={"f11 " + c}><CirclePlus aria-hidden />{t}{v === "all" ? <><i aria-hidden /><span className="v">{i === 0 ? "승인 대기" : "전체"}</span></> : i === 0 ? <><i aria-hidden /><span className="pick">승인 대기</span></> : null}</button>)
const TbA = () => <div className="tb11"><Sf />{FT("", "all")}<button className="f11 so dk end" style={{ width: 130 }}><ArrowUpDown aria-hidden />최근 주문순</button></div>
const TbB = () => <div className="tb11"><Sf />{FT("eq", "all")}<button className="f11 so eq end"><ArrowUpDown aria-hidden />최근 주문순</button></div>
const Dd = ({ l, items, d }) => <Select aria-label={l} defaultValue={d} className="d11"><Select.Trigger><Select.Value /><Select.Indicator /></Select.Trigger><Select.Popover><ListBox>{items.map((x) => <ListBox.Item key={x} id={x} textValue={x}>{x}<ListBox.ItemIndicator /></ListBox.Item>)}</ListBox></Select.Popover></Select>
const TbC = () => <div className="tb11"><Sf /><Dd l="상태" d="승인 대기" items={["상태 전체", "승인 대기", "배송 중"]} /><Dd l="수단" d="수단 전체" items={["수단 전체", "카드", "무통장 입금"]} /><Dd l="주문일" d="주문일 전체" items={["주문일 전체", "최근 7일"]} /><span className="end"><Dd l="정렬" d="최근 주문순" items={["최근 주문순", "금액 높은순"]} /></span></div>
const TbD = () => <div className="tb11"><Sf />{FT("", "")}<button className="f11 so end"><ArrowUpDown aria-hidden />최근 주문순</button></div>
const R = [["OR-1124-02", "도담문구", "취소", "danger", X], ["OR-1124-01", "나란상사", "승인 대기", "warning", Bang], ["OR-1123-02", "한빛식품", "배송 중", "accent", Truck], ["OR-1123-01", "한빛식품", "배송 완료", "success", Check], ["OR-1122-02", "가온물류", "출고 준비", "accent", Package]]
const Bt = ({ c, act }) => <table className={"bt11 " + (c || "")}><thead><tr><th>주문번호</th><th>거래처</th><th className="cst">상태</th>{act && <th>관리</th>}</tr></thead><tbody>{R.map((r, i) => { const I = r[4]; return <tr key={r[0]}><td>{r[0]}</td><td>{r[1]}</td><td className="cst"><Chip color={r[3]} variant="soft"><I aria-hidden width={14} height={14} /><Chip.Label>{r[2]}</Chip.Label></Chip></td>{act && <td>{act(i)}</td>}</tr> })}</tbody></table>
const pay = (i) => i === 1 || i === 4 ? <Button variant="outline">입금 확인</Button> : <span className="x">{i === 2 ? "카드 승인" : "확인함"}</span>
const payD = (i) => i === 1 || i === 4 ? <Button variant="outline">입금 확인</Button> : i === 2 ? <span className="cp11"><CreditCard aria-hidden size={14} />결제 대행사(PG사) 확인</span> : null
const Hd = ({ c }) => <div className={"hd11 " + c}><span className="lg"><Package size={20} aria-hidden />크리돔부</span><nav aria-label="메뉴">{["상품", "견적", "주문", "공지"].map((t, i) => <a key={t} href="#x" onClick={no} aria-current={i === 0 ? "page" : undefined}>{t}</a>)}</nav><span className="ic"><span><Heart aria-hidden /></span><span><ReceiptText aria-hidden /><b className="c">1</b></span><span><ShoppingCart aria-hidden /><b className="c">12</b></span><span><User aria-hidden /></span></span></div>
const L = [
  ["outline 버튼의 선", "모든 화면에 걸립니다. 입력 칸의 선은 그대로입니다", [["지금(입력 칸과 같은 #949493)", <Btns c="" />], ["대런과 같음(#dcdcdc)", <Btns c="ol-b" />, 1], ["사이(#bbbbbb)", <Btns c="ol-c" />]], ""],
  ["필터와 정렬", "화면2r", [["지금", <TbA />], ["같은 너비 + 가운데 정렬 · 선을 옅게", <TbB />], ["모두 드롭다운 칸(왼쪽 정렬 · 같은 너비)", <TbC />], ["대런 원본: 글 길이 · 고른 것만 값이 붙음 · 선을 옅게", <TbD />, 1]], "w1"],
  ["표 안의 상태 배지", "화면2r · 39r", [["글 길이(지금)", <Bt />], ["같은 너비 + 가운데", <Bt c="eqb" />, 1]], ""],
  ["입금 확인 칸", "39r", [["지금", <Bt act={pay} />], ["대런 원본: 작은 버튼 · 옅은 선 · 카드는 아이콘과 글 · 나머지는 비움", <div className="ol-b sm11"><Bt act={payD} /></div>, 1]], ""],
  ["헤더 메뉴의 지금 위치", "80r", [["지금(회색 + 테두리)", <Hd c="na bb" />], ["굵은 글 + 아래 줄", <Hd c="nb bb" />, 1], ["굵은 글만(나머지는 회색)", <Hd c="nc bb" />], ["회색 바탕만", <Hd c="nd bb" />]], "hh"],
  ["헤더 숫자", "80r · 70r", [["지금(네모, 바깥으로 나감)", <Hd c="nb ba" />], ["대런 원본(동그라미, 아이콘에 걸침)", <Hd c="nb bb" />, 1], ["네모, 아이콘에 걸침", <Hd c="nb bc" />], ["동그라미, 검정", <Hd c="nb bd" />]], "hh"],
]
const AB = "ABCD"
function App() { const [p, set] = useState({}); const txt = L.map((x, i) => p[i] != null ? `${i + 1}${AB[p[i]]}` : null).filter(Boolean).join(" ")
  return <><div className="main cmp b11"><h1 className="t">목록 · 입금 확인 · 헤더</h1><p className="x">실제 컴포넌트입니다. 웹 색 · 촘촘입니다.</p>
    {L.map(([t, n, opts, cls], i) => <section key={t} className={"cs " + cls} data-i={i + 1}><h2 className="s">{i + 1}. {t} <span className="x">{n}</span></h2><div className="cg">{opts.map(([l, el, d], k) => <div key={l} className="co" data-on={p[i] === k}><button className="cb" aria-pressed={p[i] === k} onClick={() => set({ ...p, [i]: p[i] === k ? null : k })}><b>{i + 1}{AB[k]}</b> {l}{d ? <em>권고</em> : null}</button><div className="cv"><div>{el}</div></div></div>)}</div></section>)}</div>
    <div className="cbar"><span>선택한 것: <b>{txt || "없음"}</b></span><button onClick={() => navigator.clipboard?.writeText(txt)}>복사</button></div></> }
createRoot(document.getElementById("r")).render(<I18nProvider locale="ko-KR"><App /></I18nProvider>)
