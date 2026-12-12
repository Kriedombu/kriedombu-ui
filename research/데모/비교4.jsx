import { createRoot } from "react-dom/client"
import { useState } from "react"
import * as H from "@heroui/react"
import { I18nProvider } from "react-aria-components"
import { Check, ChevronLeft, ChevronRight, CreditCard, Wallet, Package, Inbox } from "lucide-react"
const { Button, TextField, Input, Label, ToggleButton, Chip } = H
const no = (e) => e.preventDefault()
const F = ({ label, value }) => <TextField defaultValue={value}><Label>{label}</Label><Input /></TextField>
const Pg = () => <nav className="pg" aria-label="페이지 번호"><a href="#x" onClick={no} aria-label="이전 페이지"><ChevronLeft size={16} /></a>{[1, 2, 3, 4].map((i) => <a key={i} href="#x" onClick={no} aria-current={i === 2 ? "page" : undefined}>{i}</a>)}<a href="#x" onClick={no} aria-label="다음 페이지"><ChevronRight size={16} /></a></nav>
const Sel = ({ c }) => <div className={"col " + c}><Pg /><div className="row"><ToggleButton defaultSelected>굵게</ToggleButton><ToggleButton>기울임</ToggleButton></div><div className="row"><button className="fchip">전체 312</button><button className="fchip" aria-pressed="true">승인 대기 5</button><button className="fchip">배송 중 12</button></div></div>
const P = [["이중골 택배 박스 A형", "100매", "12,400원"], ["은박 보냉 박스 대형", "50매", "31,000원"], ["폴리 봉투(대)", "500매", "9,200원"], ["크라프트 쇼핑백", "200매", "18,700원"]]
const PC = ({ p }) => <a className="pcard" href="#x" onClick={no}><div className="ph"><Package aria-hidden /></div><div className="nm">{p[0]}</div><div className="x">{p[1]}</div><div className="price">{p[2]}</div></a>
const Two = ({ c }) => <div className={"two2 " + c}>{P.slice(0, 2).map((p) => <PC key={p[0]} p={p} />)}</div>
const many = [...P, ...P, ...P]
const W = ({ w, cw, n }) => <div className="col"><p className="x">{n}</p><div className="cardsN bcard" style={{ "--cw": cw, maxWidth: w }}>{many.map((p, i) => <PC key={i} p={p} />)}</div></div>
const KV = [["상품 번호", "NR-2041"], ["재질", "이중골 골판지"], ["크기", "400 × 300 × 250"], ["최소 수량", "100매"]]
const Kv = ({ c }) => <dl className={c}>{KV.flatMap(([a, b]) => [<dt key={a}>{a}</dt>, <dd key={a + 1}>{b}</dd>])}</dl>
const Choice = ({ c }) => { const [v, set] = useState(0); return <div className={c}><div role="radiogroup" aria-label="결제 방법" className="col">{[["월말 청구", "매월 말일에 모아 청구합니다.", Wallet], ["카드 결제", "지금 바로 결제합니다.", CreditCard]].map(([t, d, I], i) => <button key={t} role="radio" aria-checked={v === i} data-selected={v === i} className="choice" onClick={() => set(i)}><I size={20} aria-hidden /><span><b>{t}</b><br /><span className="x">{d}</span></span><span className="dot" aria-hidden>{v === i && <Check size={12} />}</span></button>)}</div></div> }
const R = ["단맛이 적고 깔끔합니다.", "기름진 음식과 잘 맞습니다.", "예산 안에 있습니다."]
const Ph = ({ c }) => <div className={"ph360 box d1 " + c}><div className="in2"><h4 className="t">배송지</h4><F label="받는 분" value="김민지" /><F label="연락처" value="010-0000-0000" /><F label="주소" value="경기도 성남시 분당구" /><Button fullWidth>저장</Button></div></div>
const L = [
  ["선택한 것의 표시", "페이지 번호 · 토글 · 칩", [["지금(회색 + 옅은 테두리)", <Sel c="" />], ["테두리만 진하게", <Sel c="s1b" />, 1], ["짙은 채움", <Sel c="s1c" />]], "앞서 정하신 A는 테두리와 흰 바탕의 명암비가 1.6입니다. 접근성 기준은 3입니다. B는 같은 모양에서 테두리만 3.8로 올린 것입니다."],
  ["상품 카드", "50", [["테두리 없음(지금)", <Two c="" />], ["테두리 있음(사케에서 정하신 것)", <Two c="bcard" />]], "둘 다 두면 앱이 고릅니다."],
  ["카드의 너비", "94", [["지금: 밀도가 너비를 정하고, 네 칸까지만 채움 → 오른쪽이 빔", <W w="888px" cw="150px" n="촘촘 · 1200 너비 화면" />], ["화면이 작게 · 보통 · 크게를 고르고, 끝까지 채움(그림은 크게)", <W w="none" cw="270px" n="촘촘 · 1200 너비 화면. 글과 버튼은 촘촘 그대로" />, 1]], "사케(네 칸)와 대관(세 칸)에서 정하신 열 수가 B의 「크게」로 나옵니다(1280 계산). 너비가 820일 때는 아직 확인 못 했습니다.", "one"],
  ["정보 표", "44", [["테두리 없는 두 열(지금)", <Kv c="kv" />], ["테두리 + 회색 이름 칸(사케)", <Kv c="kvb" />]], "둘 다 두면 앱이 고릅니다."],
  ["선택 칸의 동그라미 자리", "30", [["오른쪽, 왼쪽은 아이콘(지금)", <Choice c="" />], ["왼쪽(사케 질문)", <Choice c="lft" />]], ""],
  ["빈 화면", "67", [["가운데, 아이콘(지금)", <div className="empty"><Inbox aria-hidden /><div className="s">주문이 없습니다</div><p className="x">첫 주문을 등록해 보십시오.</p><Button variant="outline">주문 등록</Button></div>], ["왼쪽, 점선 테두리, 아이콘 없음(사케 · 대런 웹)", <div className="emp-b"><div className="s">주문이 없습니다</div><p className="x">첫 주문을 등록해 보십시오.</p><Button variant="outline">주문 등록</Button></div>]], ""],
  ["목록의 앞 표시", "87", [["점(지금)", <ul className="ul">{R.map((t) => <li key={t}>{t}</li>)}</ul>], ["체크(사케 추천 이유)", <ul className="ckl">{R.map((t) => <li key={t}><Check size={16} aria-hidden />{t}</li>)}</ul>]], "뜻이 달라 둘 다 두는 편이 맞아 보입니다(번호 목록도 함께 넣습니다)."],
  ["휴대폰 입력 칸의 글자", "13", [["14(지금)", <Ph c="" />], ["16, 칸 높이는 32 그대로", <Ph c="i16" />, 1]], "아이폰은 글자가 16보다 작은 입력 칸을 누르면 화면을 확대하는 것으로 알려져 있습니다. 이 컴퓨터에서는 재지 못했습니다. 넓은 화면은 14 그대로입니다."],
]
const AB = "ABCD"
function App() { const [p, set] = useState({}); const tg = (i, k) => { const a = p[i] || []; set({ ...p, [i]: a.includes(k) ? a.filter((x) => x !== k) : [...a, k].sort() }) }
  const txt = L.map((x, i) => (p[i]?.length ? `${i + 1}${p[i].map((k) => AB[k]).join("")}` : null)).filter(Boolean).join(" ")
  return <><div className="main cmp"><h1 className="t">세 프로젝트와 부딪힌 것 {L.length}가지</h1><p className="x">실제 컴포넌트입니다. 둘 다 두려면 둘 다 누르십시오. 웹 색 · 촘촘입니다.</p>
    {L.map(([t, n, opts, why, cls], i) => <section key={t} className={"cs " + (cls || "")} data-i={i + 1}><h2 className="s">{i + 1}. {t} <span className="x">{n}</span></h2>{why && <p className="x" style={{ margin: "0 0 12px" }}>{why}</p>}<div className="cg" style={{ "--cols": opts.length }}>{opts.map(([l, el, d], k) => { const on = !!p[i]?.includes(k); return <div key={l} className="co" data-on={on}><button className="cb" aria-pressed={on} onClick={() => tg(i, k)}><b>{i + 1}{AB[k]}</b> {l}{d ? <em>권고</em> : null}</button><div className="cv">{el}</div></div> })}</div></section>)}</div>
    <div className="cbar"><span>선택한 것: <b>{txt || "없음"}</b></span><button onClick={() => navigator.clipboard?.writeText(txt)}>복사</button></div></> }
createRoot(document.getElementById("r")).render(<I18nProvider locale="ko-KR"><App /></I18nProvider>)
