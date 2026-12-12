import * as H from "@heroui/react"
import { Check, Package, Truck, X, Pencil, Home, ClipboardList, Building2, Wallet } from "lucide-react"
import V from "./팔레트-값.json"
const { Button, TextField, Input, Label, FieldError, Chip, Alert, Checkbox } = H
const Bang = (p) => <svg viewBox="0 0 14 14" width="14" height="14" aria-hidden {...p}><path d="M7 2.5v5.2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /><circle cx="7" cy="11" r="1.2" fill="currentColor" /></svg>
const Inf = (p) => <svg viewBox="0 0 14 14" width="14" height="14" aria-hidden {...p}><circle cx="7" cy="3" r="1.2" fill="currentColor" /><path d="M7 6.3v5.2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
const ST = { "승인 대기": ["warning", Bang], "출고 준비": ["accent", Package], "배송 중": ["accent", Truck], "배송 완료": ["success", Check], 취소: ["danger", X], "임시 저장": ["default", Pencil] }
const Bd = ({ s }) => { const [c, I] = ST[s]; return <Chip color={c} variant="soft"><I size={12} aria-hidden /><Chip.Label>{s}</Chip.Label></Chip> }
const AI = { accent: Inf, success: () => <Check size={16} />, warning: Bang, danger: () => <X size={16} /> }
const Al = ({ c, t, d }) => { const I = AI[c]; return <Alert status={c}><Alert.Indicator><I /></Alert.Indicator><Alert.Content><Alert.Title>{t}</Alert.Title>{d && <Alert.Description>{d}</Alert.Description>}</Alert.Content></Alert> }
const F = ({ label, value, error }) => <TextField isInvalid={!!error} defaultValue={value}><Label>{label}</Label><Input />{error && <FieldError><X size={14} aria-hidden />{error}</FieldError>}</TextField>
const L0 = (e) => e.preventDefault()
// 테마 하나를 감싸는 템플릿 — base(대런 테마)나 중립 값 위에 바꿀 값만 얹는다
const T = ({ b, v = {}, children, className = "" }) => { const dk = b.endsWith("dark"), all = { ...(V.fix[b] ?? {}), ...v }; return <div className={`tm-${b} ${dk ? "dark" : "light"} box pl ${className}`} data-theme={dk ? "dark" : "light"} style={Object.fromEntries(Object.entries(all).map(([k, x]) => ["--" + k, x]))}>{children}</div> }
const O = [["OR-1124-03", "나란상사", "1,284,500", "승인 대기"], ["OR-1124-02", "한빛식품", "310,000", "출고 준비"], ["OR-1123-11", "가온물류", "4,920,000", "배송 완료"], ["OR-1123-09", "도담문구", "87,000", "취소"], ["OR-1123-04", "온누리", "52,000", "임시 저장"]]
const Tb = ({ sel, few }) => <div className="ptw"><table className="pt"><thead><tr><th>주문번호</th>{!few && <><th>거래처</th><th className="n">금액</th></>}<th>상태</th></tr></thead><tbody>{O.map((o, i) => <tr key={o[0]} data-sel={sel && i === 1 ? "" : undefined}><td><a href="#x" onClick={L0}>{o[0]}</a></td>{!few && <><td>{o[1]}</td><td className="n">{o[2]}원</td></>}<td><Bd s={o[3]} /></td></tr>)}</tbody></table></div>
const PR = [["이중골 택배 박스 A-12", "14,500"], ["벌집지 롤 100m", "23,900"], ["불투명 폴리 봉투(대)", "9,800"]]
const Nav = () => <div className="topn ptop"><b>나란상사</b>{["상품", "견적", "주문"].map((t, i) => <a key={t} href="#x" onClick={L0} aria-current={i === 0 ? "page" : undefined}>{t}</a>)}</div>
const Tools = () => <div className="row"><button className="fchip" aria-pressed="true">승인 대기 5</button><button className="fchip">배송 중 12</button><Button variant="outline">필터</Button></div>
const Web = ({ only }) => <div className="pw"><Nav /><div className="pin">
  {!only && <div className="btw"><h4 className="t">주문 내역</h4><Button>주문하기</Button></div>}
  {only !== "badge" && <div className="pc3">{PR.map((x) => <div key={x[0]}><div className="ph"><Package aria-hidden /></div><div className="nm">{x[0]}</div><b>{x[1]}원</b></div>)}</div>}
  <Tools /><Tb sel /><div className="col" style={{ gap: 8 }}><Al c="accent" t="단가가 바뀌었습니다" d="2개 상품에 새 단가를 적용했습니다." /><Al c="warning" t="한도가 얼마 남지 않았습니다" /><Al c="danger" t="주문하지 못했습니다" /><Al c="success" t="주문을 받았습니다" /></div>
  <div className="panel"><h4 className="s">배송지</h4><F label="받는 분" value="김민지" /><F label="주소" value="경기도 성남시" error="상세 주소를 입력해 주십시오." /><div className="row"><Button>저장</Button><Button variant="outline">취소</Button><Button variant="danger">삭제</Button></div></div>
  <a className="lcard" href="#x" onClick={L0}><b>누르는 카드</b><span className="x">배송 조회로 이동합니다.</span></a></div></div>
const Adm = () => <div className="pa"><nav className="psb" aria-label="사이드 내비게이션">{[["대시보드", Home], ["주문", ClipboardList], ["입금", Wallet], ["거래처", Building2]].map(([t, I], i) => <a key={t} href="#x" onClick={L0} aria-current={i === 1 ? "page" : undefined}><I size={18} aria-hidden />{t}</a>)}</nav>
  <div className="pin"><div className="btw"><h4 className="t">주문 관리</h4><Button>주문 등록</Button></div><div className="pgl"><a href="#x" onClick={L0}>전체 주문</a><span className="x">업데이트 10:20</span><span className="wn">승인 대기 5건</span></div>
    <div className="panel"><Tools /><Tb sel /></div><div className="panel"><h4 className="s">담당자</h4><F label="이름" value="김민지" /><F label="전화" value="abc" error="전화번호를 확인해 주십시오." /><div className="row"><Button>저장</Button><Button variant="outline">취소</Button></div></div>
    <a className="lcard" href="#x" onClick={L0}><b>누르는 카드</b><span className="x">거래처 12곳</span></a></div></div>
const Page = ({ b, v, adm }) => <T b={b} v={v}>{adm ? <Adm /> : <Web />}</T>
const Pair = ({ a, b, v1, v2, adm }) => <div className="two zm9"><Page b={a} v={v1} adm={adm} /><Page b={b} v={v2} adm={adm} /></div>
const N9 = ({ n, m, adm }) => <T b={"web-" + m} v={{ ...n[m], ...(adm || n[m].bandbg ? {} : { page: n[m].background }) }} className={"inf" + (n[m].bandbg ? " band" : "")}>{adm ? <Adm /> : <Web />}</T>
export { V, T, F, Al, Bd, Tb, Web, Adm, Page, Pair, N9, Tools, L0 }
