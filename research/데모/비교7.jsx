import { createRoot } from "react-dom/client"
import { useState } from "react"
import * as H from "@heroui/react"
import { I18nProvider } from "react-aria-components"
import { Check, AlertTriangle, AlertCircle, ChevronLeft, ChevronRight, Pencil, CheckCircle2 } from "lucide-react"
const { Button, Alert, Chip } = H
const no = (e) => e.preventDefault()
const ST = [["동의", "dn"], ["신청자 정보", "dn"], ["대관 유형과 일정", "nw"], ["프로젝트", ""], ["제출", ""]], SE = [["서류", "dn"], ["검토", "er"], ["대조", ""], ["정정", ""]]
const lab = { dn: "끝남", nw: "지금", er: "확인 필요", "": "아직" }
const W = ({ s, children }) => (s === "dn" || s === "er") ? <a href="#x" onClick={no}>{children}</a> : children
const StA = ({ d }) => <ol className="stA" aria-label="진행 단계">{d.map(([t, s], i) => <li key={t} className={s} aria-current={s === "nw" ? "step" : undefined}><W s={s}><i aria-hidden /><span className="t2">{s === "dn" && <Check size={14} aria-hidden />}{s === "er" && <AlertCircle size={14} aria-hidden />}<span>{t}</span><span className="vh2"> {lab[s]}</span></span></W></li>)}</ol>
const StB = ({ d }) => <ol className="stB" aria-label="진행 단계">{d.map(([t, s], i) => <li key={t} className={s} aria-current={s === "nw" ? "step" : undefined}><span className="c" aria-hidden>{s === "dn" ? <Check size={14} /> : s === "er" ? "!" : i + 1}</span><W s={s}>{t}<span className="vh2"> {lab[s]}</span></W></li>)}</ol>
const Steps = ({ C }) => <div className="col" style={{ gap: 24 }}><C d={ST} /><C d={SE} /><div style={{ maxWidth: 328 }}><C d={ST} /></div></div>
const IT = [["Cotton bag", "1,100", "2.40", "", "", "저장함"], ["Paper box", "1,000", "0.85", "wn", "원문에서 근거를 찾지 못했습니다", ""], ["Label roll", "12a", "5.00", "bd", "숫자로 입력해 주십시오", ""]]
const EtA = () => <div className="scr2"><table className="et"><thead><tr><th>품목</th><th className="n">수량</th><th className="n">단가</th></tr></thead><tbody>{IT.map(([a, q, u, s, m, ok]) => <tr key={a}><td><input defaultValue={a} aria-label={a + " 품목"} />{ok && <div className="m"><CheckCircle2 size={14} aria-hidden />{ok}</div>}</td><td className={"n " + s}><input defaultValue={q} aria-label={a + " 수량"} aria-invalid={s === "bd" || undefined} />{m && <div className="m">{<AlertTriangle size={12} aria-hidden />}{m}</div>}</td><td className="n"><input defaultValue={u} aria-label={a + " 단가"} /></td></tr>)}</tbody></table></div>
const Cell = ({ v, l, n, inv }) => { const [e, set] = useState(inv); return e ? <input autoFocus={!inv} defaultValue={v} aria-label={l} aria-invalid={inv || undefined} onBlur={() => !inv && set(false)} onKeyDown={(k) => (k.key === "Escape" || k.key === "Enter") && !inv && set(false)} /> : <button className="pl" aria-label={l + " " + v + " 수정"} onClick={() => set(true)}>{v}<Pencil size={12} aria-hidden /></button> }
const EtB = () => <div className="scr2"><table className="et"><thead><tr><th>품목</th><th className="n">수량</th><th className="n">단가</th></tr></thead><tbody>{IT.map(([a, q, u, s, m, ok]) => <tr key={a}><td><Cell v={a} l={a + " 품목"} />{ok && <div className="m"><CheckCircle2 size={14} aria-hidden />{ok}</div>}</td><td className={"n " + s}><Cell v={q} l={a + " 수량"} inv={s === "bd"} />{m && <div className="m"><AlertTriangle size={12} aria-hidden />{m}</div>}</td><td className="n"><Cell v={u} l={a + " 단가"} /></td></tr>)}</tbody></table></div>
const Es = () => <Alert status="danger"><Alert.Indicator /><Alert.Content><Alert.Title>입력을 확인해 주십시오 (3)</Alert.Title><Alert.Description>누르면 해당 입력란으로 이동합니다.</Alert.Description><ul className="es">{["상품명 — 입력해 주십시오", "가격 — 0보다 큰 숫자를 입력해 주십시오", "사진 — 한 장 이상 등록해 주십시오"].map((t) => <li key={t}><a href="#x" onClick={no}>{t}</a></li>)}</ul></Alert.Content></Alert>
const CM = [["가격", "12,000원", "14,500원", 1], ["재고", "30", "28", 1], ["설명", "없음", "이중골 골판지", 1], ["이름", "택배 박스 A-12", "택배 박스 A-12", 0]]
const Dif = ({ d }) => d ? <Chip color="warning" variant="soft"><AlertTriangle aria-hidden /><Chip.Label>다름</Chip.Label></Chip> : <Chip variant="soft"><Chip.Label>같음</Chip.Label></Chip>
const CfA = () => <dl className="cf">{CM.map(([k, a, b, d]) => <div key={k}><dt>{k}<Dif d={d} /></dt><dd><p><small>내 입력</small>{a}</p><p><small>저장된 값</small>{b}</p></dd></div>)}</dl>
const CfB = () => <div className="scr2"><table className="ct"><thead><tr><th>항목</th><th>내 입력</th><th>저장된 값</th><th>비교</th></tr></thead><tbody>{CM.map(([k, a, b, d]) => <tr key={k} className={d ? "df" : ""}><th scope="row">{k}</th><td>{a}</td><td>{b}</td><td><Dif d={d} /></td></tr>)}</tbody></table></div>
const Pr = ({ c }) => <div className={"prose " + c}><h3>개인정보 처리방침</h3><p>신청을 접수하고 결과를 알려드리기 위해 아래 정보를 받습니다. 자세한 내용은 <a href="#x" onClick={no}>수집 항목</a>에서 볼 수 있습니다.</p><h4>1. 보관 기간</h4><ol><li>접수일부터 1년 동안 보관합니다.</li><li>기간이 지나면 자동으로 삭제합니다.</li></ol><h4>메일 초안(줄바꿈 그대로)</h4><p className="pre">{"Dear Buyer,\n\nThe quantity on the invoice is 1,100.\nPlease confirm.\n\nBest regards"}</p></div>
const Q = ({ c }) => <div className="col" style={{ gap: 16 }}><blockquote className={c}>전시 기간은 설치와 철수를 포함해 열흘입니다.<footer><a href="#x" onClick={no}>3페이지 원문 보기</a></footer></blockquote><blockquote className={c + " gone"}>원문이 삭제되었습니다.</blockquote></div>
const PnA = () => { const [v, set] = useState(12); return <nav className="pnA" aria-label="항목 이동"><Button variant="outline" isDisabled={v === 1} onPress={() => set(v - 1)}><ChevronLeft />이전</Button><span className="x">{v} / 60</span><Button variant="outline" isDisabled={v === 60} onPress={() => set(v + 1)}>다음<ChevronRight /></Button></nav> }
const PnB = () => <nav className="pnB" aria-label="항목 이동"><a href="#x" onClick={no}><span>이전 신청서</span><b>골목의 소리들</b></a><a href="#x" onClick={no}><span>다음 신청서</span><b>종이로 만든 바다</b></a></nav>
const L = [
  ["단계 표시", "79 복원 · 사케 질문, 대관 신청서, 크로스컴바인 수출 건", [["위에 막대, 아래 이름", <Steps C={StA} />, 1, "사케 추천 질문에 있던 것. 초록을 검정으로(강조색은 primary 버튼에만)"], ["번호 동그라미와 잇는 줄", <Steps C={StB} />, 0, "Ant Design Steps와 같은 꼴"]]],
  ["표 안에서 고치는 칸", "사케 상품 목록, 대관 총합, 크로스컴바인 서류 검토", [["늘 입력 칸으로 보임", <EtA />, 1, "사케 어드민과 크로스컴바인이 지금 이 방식"], ["평소에는 글, 누르면 입력 칸(올리면 연필)", <EtB />, 0, "Ant Design Table 문서의 편집 칸과 같은 방식"]]],
  ["오류 요약", "대런 어드민 3곳, 사케 어드민, 대관 신청서", [["대런 어드민에 있던 것 그대로", <Es />, 1, "대런 어드민 error-summary.tsx. 점은 앞 표시 물음(체크 A)에 따라 바뀜"]]],
  ["값 비교", "사케 어드민 2곳, 크로스컴바인 검증", [["항목마다 두 값", <CfA />, 0, "사케 어드민 conflict.tsx에 다름 · 같음 표시를 더함"], ["표", <CfB />, 1, "크로스컴바인이 지금 표 두 열. 좁으면 가로로 넘김"]]],
  ["긴 글 본문", "대런 약관, 대관 처리방침, 사케 설명, 크로스컴바인 메일 초안", [["밀도의 본문 크기(촘촘 14)", <Pr c="" />, 0, "크기는 토큰, 짜임은 HeroUI Typography 산문"], ["한 단계 크게(16)", <Pr c="p16" />, 1, "긴 글만 16 · 줄 높이 24"]]],
  ["인용 글", "대관 댓글, 크로스컴바인 근거", [["왼쪽 줄", <Q c="qA" />, 1, "Radix Themes Blockquote"], ["회색 판", <Q c="qB" />, 0, "근거 없음(비교용)"]]],
  ["앞뒤 항목 이동", "대관 리뷰, 대런 견적", [["이전 · 몇 번째 · 다음", <PnA />, 1, "대관에서 승인하신 와이어프레임"], ["이전 · 다음의 이름을 보임", <PnB />, 0, "대런 웹 견적에 있는 일. 모양은 새로 그림"]]],
]
const AB = "ABCD"
function App() { const [p, set] = useState({}); const tg = (i, k) => { const a = p[i] || []; set({ ...p, [i]: a.includes(k) ? a.filter((x) => x !== k) : [...a, k].sort() }) }
  const txt = L.map((x, i) => (p[i]?.length ? `${i + 1}${p[i].map((k) => AB[k]).join("")}` : null)).filter(Boolean).join(" ")
  return <><div className="main cmp"><h1 className="t">더할 컴포넌트 {L.length}가지</h1><p className="x">웹 색 · 촘촘입니다. 둘 다 두려면 둘 다 누르십시오. 각 그림 아래에 모양의 근거를 적었습니다.</p>
    {L.map(([t, n, opts], i) => <section key={t} className="cs" data-i={i + 1}><h2 className="s">{i + 1}. {t} <span className="x">{n}</span></h2><div className="cg" style={{ "--cols": opts.length }}>{opts.map(([l, el, d, src], k) => { const on = !!p[i]?.includes(k); return <div key={l} className="co" data-on={on}><button className="cb" aria-pressed={on} onClick={() => tg(i, k)}><b>{i + 1}{AB[k]}</b> {l}{d ? <em>권고</em> : null}</button><div className="cv"><div>{el}<p className="src">근거: {src}</p></div></div></div> })}</div></section>)}</div>
    <div className="cbar"><span>선택한 것: <b>{txt || "없음"}</b></span><button onClick={() => navigator.clipboard?.writeText(txt)}>복사</button></div></> }
createRoot(document.getElementById("r")).render(<I18nProvider locale="ko-KR"><App /></I18nProvider>)
