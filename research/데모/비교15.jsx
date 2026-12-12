import { createRoot } from "react-dom/client"
import { useState } from "react"
import * as H from "@heroui/react"
import { I18nProvider } from "react-aria-components"
const { Button, TextField, Input, Label } = H
const D1 = [["받는 분", "김민지"], ["연락처", "010-0000-0000"], ["주소", "경기도 성남시 분당구 판교로 1, 2층 201호"], ["배송 요청 사항", "문 앞에 놓아 주십시오"]]
const D2 = [["주문번호", "OR-1124-03"], ["결제 방법", "월말 청구"], ["합계", "1,284,500원"]]
const KV = ({ d, c }) => <dl className={"kv " + c}>{d.flatMap(([k, v]) => [<dt key={k}>{k}</dt>, <dd key={k + "v"}>{v}</dd>])}</dl>
const P = ({ t, d, c }) => <div className={"panel pn15-" + c}><h4 className="s">{t}</h4><KV d={d} c={"k15-" + c} /></div>
const Two = ({ c }) => <div className="col15"><P t="배송지" d={D1} c={c} /><P t="주문" d={D2} c={c} /><div className="tm-web-dark dark box dk15" data-theme="dark"><P t="배송지" d={D1} c={c} /></div><div className="tm-admin-light box dk15"><P t="배송지" d={D1} c={c} /></div></div>
const EF = [["이름", "김민지"], ["연락처", "010-0000-0000"], ["알림 받을 이메일", "manager@example.com"]]
const Ed = ({ tbl }) => { const [e, s] = useState(false); return <div className="panel"><div className="btw"><h4 className="s">담당자 정보</h4>{e ? <span className="opt-r"><Button variant="outline" onPress={() => s(false)}>취소</Button><Button onPress={() => s(false)}>저장</Button></span> : <Button variant="outline" onPress={() => s(true)}>수정</Button>}</div>
  {e || !tbl ? <div className="rvc-dl">{EF.map(([k, v]) => e ? <TextField key={k} defaultValue={v} className="rvc-f"><Label>{k}</Label><Input /></TextField> : <div key={k} className="v15"><span>{k}</span><div>{v}</div></div>)}</div> : <KV d={EF} c="k15-c" />}</div> }
const L = [
  ["판 안의 정보", "48", [["지금: 회색 이름 칸만(바깥 테두리 없음)", <Two c="a" />], ["바깥 정보 표와 같게: 테두리 + 회색 이름 칸", <Two c="b" />], ["대런 원본: 이름과 값만(선 · 회색 없음, 간격 12)", <Two c="c" />, 1], ["이름과 값, 줄 사이 선만", <Two c="d" />]], 2],
  ["고칠 수 있는 구역의 보기 상태(「수정」을 눌러 보십시오)", "53", [["대런 원본(53r): 값이 입력 칸과 같은 자리 · 같은 높이", <Ed />, 1], ["1번 C와 같은 꼴: 짧지만 「수정」을 누르면 아래가 밀려남", <Ed tbl />]], 2],
]
const AB = "ABCD"
function App() { const [p, set] = useState({}); const txt = L.map((x, i) => p[i] != null ? `${i + 1}${AB[p[i]]}` : null).filter(Boolean).join(" ")
  return <><div className="main cmp b15"><h1 className="t">판 안의 정보 · 고치는 구역</h1><p className="x">칸마다 위에서부터 웹 두 장, 웹 다크, 어드민입니다.</p>
    {L.map(([t, n, opts, cols], i) => <section key={t} className="cs"><h2 className="s">{i + 1}. {t} <span className="x">{n}</span></h2><div className="cg" style={{ "--cols": cols }}>{opts.map(([l, el, d], k) => <div key={l} className="co" data-on={p[i] === k}><button className="cb" aria-pressed={p[i] === k} onClick={() => set({ ...p, [i]: p[i] === k ? null : k })}><b>{i + 1}{AB[k]}</b> {l}{d ? <em>권고</em> : null}</button><div className="cv"><div>{el}</div></div></div>)}</div></section>)}</div>
    <div className="cbar"><span>선택한 것: <b>{txt || "없음"}</b></span><button onClick={() => navigator.clipboard?.writeText(txt)}>복사</button></div></> }
createRoot(document.getElementById("r")).render(<I18nProvider locale="ko-KR"><App /></I18nProvider>)
