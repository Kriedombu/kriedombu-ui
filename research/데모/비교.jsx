import { createRoot } from "react-dom/client"
import { useState } from "react"
import * as H from "@heroui/react"
import { I18nProvider } from "react-aria-components"
import { ArrowUp, Check, CreditCard, Search, X, AlertTriangle, CheckCircle2, ChevronDown, Package } from "lucide-react"
const { Button, TextField, Input, Label, Description, FieldError, SearchField, Slider, Switch, Tabs, Table, Chip } = H
const F = ({ label, help, error, value }) => <TextField isInvalid={!!error} defaultValue={value}><Label>{label}</Label><Input />{help && !error && <Description>{help}</Description>}{error && <FieldError><AlertTriangle size={14} aria-hidden />{error}</FieldError>}</TextField>
const Sw = ({ children, ...p }) => <Switch {...p}><Switch.Content><Switch.Control><Switch.Thumb /></Switch.Control>{children}</Switch.Content></Switch>
const Srch = () => <SearchField aria-label="찾기"><SearchField.Group><SearchField.SearchIcon /><SearchField.Input placeholder="주문 번호 · 거래처 · 상품" /><SearchField.ClearButton aria-label="지우기" /></SearchField.Group></SearchField>
const SrchIn = () => { const [v, set] = useState("나란"); return <div className="sin"><button className="sin-f">전체<ChevronDown size={14} aria-hidden /></button><input aria-label="찾기" value={v} onChange={(e) => set(e.target.value)} placeholder="찾을 말" />{v && <button className="sin-b" aria-label="지우기" onClick={() => set("")}><X size={16} /></button>}<button className="sin-b go" aria-label="찾기"><Search size={16} /></button></div> }
const TabsX = () => <Tabs defaultSelectedKey="a"><Tabs.ListContainer><Tabs.List aria-label="상품 정보">{[["a", "상품 정보"], ["b", "배송"], ["c", "문의 12"]].map(([k, t]) => <Tabs.Tab key={k} id={k}>{t}<Tabs.Indicator /></Tabs.Tab>)}</Tabs.List></Tabs.ListContainer>{["a", "b", "c"].map((k) => <Tabs.Panel key={k} id={k}>본문입니다.</Tabs.Panel>)}</Tabs>
const Choice = () => { const [v, set] = useState(0); return <div role="radiogroup" aria-label="결제" className="col">{["월말 청구", "카드 결제"].map((t, i) => <button key={t} role="radio" aria-checked={v === i} data-selected={v === i} className="choice" onClick={() => set(i)}><CreditCard size={20} aria-hidden /><b>{t}</b><span className="dot" aria-hidden>{v === i && <Check size={12} />}</span></button>)}</div> }
const O = [["OR-1124-03", "나란상사", "이중골 택배 박스 외 3건", "1,284,500", "승인 대기", "warning", AlertTriangle], ["OR-1124-02", "한빛식품", "은박 보냉 박스", "310,000", "배송 완료", "success", CheckCircle2], ["OR-1123-11", "가온물류", "폴리 봉투(대) 외 12건", "4,920,000", "출고 준비", "accent", Package]]
const Bd = ({ o }) => { const I = o[6]; return <Chip color={o[5]} variant="soft"><I aria-hidden /><Chip.Label>{o[4]}</Chip.Label></Chip> }
const T = ({ label }) => <Table><Table.ScrollContainer><Table.Content aria-label={label}><Table.Header><Table.Column isRowHeader className="nw">주문 번호</Table.Column><Table.Column className="nw">거래처</Table.Column><Table.Column className="nw">상품</Table.Column><Table.Column className="num nw">금액</Table.Column><Table.Column className="nw">상태</Table.Column></Table.Header><Table.Body>{O.map((o) => <Table.Row key={o[0]}><Table.Cell className="nw n">{o[0]}</Table.Cell><Table.Cell className="nw">{o[1]}</Table.Cell><Table.Cell className="nw">{o[2]}</Table.Cell><Table.Cell className="num nw">{o[3]}</Table.Cell><Table.Cell><Bd o={o} /></Table.Cell></Table.Row>)}</Table.Body></Table.Content></Table.ScrollContainer></Table>
const Rows = () => <div className="rows">{O.map((o) => <div key={o[0]} style={{ display: "block" }}><div className="btw"><b>{o[1]}</b><Bd o={o} /></div><div>{o[2]}</div><div className="btw"><span className="x n">{o[0]}</span><span className="n">{o[3]}원</span></div></div>)}</div>
const Panel = ({ m }) => <div className="sec" data-pn={m} style={{ gap: 12 }}><section className="panel"><h4 className="s">받는 곳</h4><F label="받는 분" value="김민지" /><F label="주소" value="경기도 성남시" error="상세 주소를 입력해 주십시오." /></section><section className="panel"><h4 className="s">결제 금액</h4><div className="btw"><span className="x">합계</span><b className="n">1,284,500원</b></div><Button fullWidth>주문하기</Button></section></div>
const Chips = ({ c }) => <div className={"row " + c}><button className="fchip">재고 있음<X size={14} aria-hidden /></button><button className="fchip" aria-pressed="true">승인 대기 5</button><Button variant="outline">거르기 2</Button></div>
const Dens = () => <div className="col"><F label="받는 분" value="김민지" help="명세서에 적힙니다." /><div className="row"><Button>저장</Button><Button variant="outline">취소</Button></div><div style={{ overflow: "hidden" }}><T label="밀도 표" /></div></div>
const Corner = () => <div className="col"><div className="panel"><h4 className="s">배송지</h4><F label="받는 분" value="김민지" /><div className="row"><Button>저장</Button><Button variant="outline">취소</Button><Chip color="success" variant="soft"><Chip.Label>확인됨</Chip.Label></Chip></div></div></div>
const Acc = () => <div className="col"><TabsX /><div className="row"><button className="fchip" aria-pressed="true">승인 대기 5</button><button className="fchip">배송 중</button></div><nav className="sidn" aria-label="옆"><a href="#x" onClick={(e) => e.preventDefault()} aria-current="page">주문</a><a href="#x" onClick={(e) => e.preventDefault()}>거래처</a></nav><Button>주문 등록</Button></div>
const Up = ({ c }) => <div className={c}><Button isIconOnly variant="outline" aria-label="맨 위로"><ArrowUp /></Button></div>
const Sl = ({ c }) => <div className={c}><Slider defaultValue={40} aria-label="예산"><Slider.Output /><Slider.Track><Slider.Fill /><Slider.Thumb /></Slider.Track></Slider></div>
const Dk = ({ c }) => <div className={"tm-web-dark dark box " + c} data-theme="dark" style={{ padding: 16, borderRadius: 8 }}><div className="col"><F label="받는 분" value="김민지" /><div className="row"><Button>주문하기</Button><Button variant="outline">취소</Button></div></div></div>
const L = [
  ["읽는 판", "48 · 화면4", [["테두리", <Panel m="line" />], ["배경색", <Panel m="fill" />, 1], ["그림자", <Panel m="shadow" />]]],
  ["찾기 칸", "19 · 36", [["지금 데모: 왼쪽 돋보기", <Srch />], ["11-14에 정하신 칸 안 배치: 필터 · 입력 · 지우기 · 돋보기 버튼", <SrchIn />, 1]]],
  ["탭", "77", [["회색 상자 안 흰 칸(지금 어드민과 같음)", <div className="tb"><TabsX /></div>, 1], ["밑줄", <div className="tu"><TabsX /></div>]]],
  ["걸린 조건 칩 높이", "37 · 38", [["32(옆 버튼 40과 다름)", <Chips c="" />], ["버튼과 같은 40", <Chips c="c40" />, 1]]],
  ["맨 위로 버튼", "10", [["원(지금 두 앱과 같음)", <Up c="up-o" />], ["버튼과 같은 radius", <Up c="up-s" />, 1]]],
  ["고른 표시", "30", [["원", <Choice />, 1], ["네모", <div className="dsq"><Choice /></div>]]],
  ["스위치", "34", [["둥글게", <Sw defaultSelected>알림 받기</Sw>, 1], ["각지게", <div className="ssq"><Sw defaultSelected>알림 받기</Sw></div>]]],
  ["슬라이더", "27", [["둥글게", <Sl c="" />, 1], ["각지게", <Sl c="lsq" />]]],
  ["아바타", "88", [["원", <span className="ava">김</span>, 1], ["radius 8", <span className="ava" style={{ borderRadius: 8 }}>김</span>]]],
  ["전체 radius", "2번 방향", [["웹과 어드민 같게(버튼 6 · 카드 8)", <Corner />, 1], ["웹만 더 둥글게(버튼 8 · 카드 12)", <div className="r2"><Corner /></div>]]],
  ["강조색 쓰임", "3번 방향", [["primary 버튼에만", <div className="nacc"><Acc /></div>], ["고른 상태에도", <Acc />, 1]]],
  ["좁은 너비의 표", "39 · 360", [["리스트", <div className="w328"><Rows /></div>, 1], ["가로로 넘기는 표", <div className="w328"><T label="가로 표" /></div>]]],
  ["다크의 primary 버튼", "1 · 다크", [["짙은 칸(지금 웹)", <Dk c="" />], ["밝은 칸(지금 어드민 방식)", <Dk c="dlt" />]]],
  ["밀도", "6번 방향", [["촘촘(어드민 기본값 제안)", <div className="d1 box"><Dens /></div>, 1], ["보통(웹 기본값 제안)", <div className="d2 box"><Dens /></div>, 1], ["넉넉", <div className="d3 box"><Dens /></div>]]],
]
const AB = "ABC"
function App() { const [p, set] = useState({}); const txt = L.map((x, i) => (p[i] ? `${i + 1}${AB[p[i] - 1]}` : null)).filter(Boolean).join(" ")
  return <><div className="main cmp"><h1 className="t">좌우 비교 — 더 볼 것 {L.length}가지</h1><p className="x">실제 컴포넌트입니다. 눌러 보고 고르십시오. 「기본값」 표시가 없는 13번은 제가 정하지 않았습니다. 고르지 않으면 기본값으로 봅니다. 11 · 14처럼 화면마다 다를 수 있는 것은 글로 적어 주셔도 됩니다.</p>
    {L.map(([t, n, opts], i) => <section key={t} className="cs" data-i={i + 1}><h2 className="s">{i + 1}. {t} <span className="x">컴포넌트 {n}</span></h2><div className="cg" style={{ "--cols": opts.length }}>{opts.map(([l, el, d], k) => <div key={l} className="co" data-on={p[i] === k + 1}><button className="cb" aria-pressed={p[i] === k + 1} onClick={() => set({ ...p, [i]: p[i] === k + 1 ? 0 : k + 1 })}><b>{i + 1}{AB[k]}</b> {l}{d ? <em>기본값</em> : null}</button><div className="cv">{el}</div></div>)}</div></section>)}</div>
    <div className="cbar"><span>고른 것: <b>{txt || "없음"}</b></span><button onClick={() => navigator.clipboard?.writeText(txt)}>복사</button></div></> }
createRoot(document.getElementById("r")).render(<I18nProvider locale="ko-KR"><App /></I18nProvider>)
