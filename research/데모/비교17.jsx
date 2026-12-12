import { createRoot } from "react-dom/client"
import { useState } from "react"
import * as H from "@heroui/react"
import { I18nProvider } from "react-aria-components"
import { X, ChevronRight, Check, CalendarDays } from "lucide-react"
const { Button, TextField, Input, Label } = H
const F = ({ label, value }) => <TextField defaultValue={value}><Label>{label}</Label><Input /></TextField>
const Login = ({ f, b }) => <div className="panel" style={{ maxWidth: 400, gap: 0 }}><h4 className="t" style={{ marginBottom: f + 4 }}>로그인</h4><div style={{ display: "grid", gap: f }}><F label="이메일" value="manager@example.com" /><F label="비밀번호" value="password" /></div><div style={{ marginTop: b }}><Button fullWidth>로그인</Button></div></div>
const Form = ({ f, b }) => <div className="panel" style={{ maxWidth: 400, gap: 0 }}><h4 className="s" style={{ marginBottom: 8 }}>담당자</h4><div style={{ display: "grid", gap: f }}><F label="이름" value="김민지" /><F label="전화" value="010-0000-0000" /></div><div className="row" style={{ marginTop: b }}><Button>저장</Button><Button variant="outline">취소</Button></div></div>
const Gp = (p) => <div className="col" style={{ gap: 12 }}><Login {...p} /><Form {...p} /></div>
const Dt = ({ d, r }) => <div className="col" style={{ gap: 12 }}><div className="row"><TextField><Label>시작일</Label><div className="dt16"><span>{d("11", "25")}</span><CalendarDays size={16} aria-hidden /></div></TextField><TextField><Label>종료일</Label><div className="dt16"><span>{d("11", "30")}</span><CalendarDays size={16} aria-hidden /></div></TextField></div><table className="tb17"><thead><tr><th>주문번호</th><th>주문일</th><th>대관 기간</th></tr></thead><tbody>{[["OR-1124-03", "24", "25", "30"], ["OR-1123-11", "23", "27", "29"]].map(([o, a, b, c]) => <tr key={o}><td>{o}</td><td>{d("11", a)}</td><td>{r(d("11", b), d("11", c))}</td></tr>)}</tbody></table><span className="fchip" style={{ alignSelf: "flex-start" }}>기간: {r(d("11", "25"), d("12", "02"))}</span></div>
const ED = ({ c }) => <div className="panel" style={{ maxWidth: 400 }}><div className="btw"><h4 className="s">담당자 정보</h4><Button variant="outline" className={c}>수정</Button></div><dl className="kv"><dt>이름</dt><dd>김민지</dd><dt>연락처</dt><dd>010-0000-0000</dd></dl></div>
const Sec = ({ c }) => <div className="col"><div className="row"><Button>주문하기</Button><span className={c}><Button variant="secondary">견적 담기</Button></span><Button variant="outline">더 보기</Button></div><div className="row tm-web-dark dark box dk16" data-theme="dark"><Button>주문하기</Button><span className={c}><Button variant="secondary">견적 담기</Button></span><Button variant="outline">더 보기</Button></div></div>
const Cd = ({ o }) => <div className="col">{[["신청서 A-012", "심사할 것", "todo"], ["신청서 A-011", "심사를 마침", "done"], ["신청서 A-010", "심사할 것", "todo"]].map(([a, b, s]) => <a key={a} className={"lcard" + (o ? " l16-" + s : "")} href="#x" onClick={(e) => e.preventDefault()}><div className="btw"><b>{a}</b>{o && s === "done" ? <span className="x row" style={{ gap: 4 }}><Check size={14} aria-hidden />마침</span> : <ChevronRight size={16} aria-hidden />}</div><span className="x">{b}</span></a>)}</div>
const dot = (m, d) => `2026.${m}.${d}`, iso = (m, d) => `2026-${m}-${d}`
const L = [
  ["로그인 판과 폼의 간격", "위는 로그인, 아래는 보통 폼입니다. 로그인 버튼은 꽉 채운 그림입니다", [["지금: 칸 사이 8, 버튼 앞 8", <Gp f={8} b={8} />], ["칸 사이 12, 버튼 앞 16", <Gp f={12} b={16} />], ["칸 사이 12, 버튼 앞 24", <Gp f={12} b={24} />, 1]], 3],
  ["로그인 판의 버튼", "", [["꽉 채움(이 판만 예외)", <Login f={12} b={24} />, 1], ["글 길이", <div className="lg17"><Login f={12} b={24} /></div>]], 2],
  ["날짜의 표기", "입력 칸, 표, 필터에 모두 같은 표기를 씁니다", [["2026.11.25 - 2026.11.30", <Dt d={dot} r={(a, b) => `${a} - ${b}`} />, 1], ["2026-11-25부터 2026-11-30까지", <Dt d={iso} r={(a, b) => `${a}부터 ${b}까지`} />], ["2026-11-25 → 2026-11-30", <Dt d={iso} r={(a, b) => `${a} → ${b}`} />]], 3],
  ["보조 solid 버튼의 글", "강조색은 primary 버튼에만(11A)으로 정하셨는데 데모는 초록 글이었습니다", [["초록 글(지금 데모)", <Sec c="" />], ["중립 글(11A)", <Sec c="s16" />, 1]], 2],
  ["누르는 카드의 할 일 · 끝남", "대관 프로젝트의 요구입니다. 쓰는 화면만 켭니다", [["옵션 없음(지금)", <Cd />], ["옵션으로 넣음: 할 일은 흰 바탕 + 진한 테두리, 끝남은 회색 + 체크", <Cd o />, 1]], 2],
  ["구역의 「수정」 버튼(기본 밀도인 촘촘에서 다시)", "앞의 비교는 보통 밀도(40)로 보여 드린 제 실수라 다시 여쭙니다", [["보통 버튼과 같은 32", <ED c="" />], ["한 단계 낮은 28(지금)", <ED c="b28" />, 1], ["더 낮은 24", <ED c="b24" />]], 3],
]
const AB = "ABC"
function App() { const [p, set] = useState({}); const txt = L.map((x, i) => p[i] != null ? `${i + 1}${AB[p[i]]}` : null).filter(Boolean).join(" ")
  return <><div className="main cmp b17"><h1 className="t">다시 볼 여섯 가지</h1><p className="x">기본 밀도인 촘촘(버튼 높이 32)입니다.</p>
    {L.map(([t, n, opts, cols], i) => <section key={t} className="cs"><h2 className="s">{i + 1}. {t}</h2>{n && <p className="x" style={{ margin: "-4px 0 12px" }}>{n}</p>}<div className="cg" style={{ "--cols": cols }}>{opts.map(([l, el, d], k) => <div key={l} className="co" data-on={p[i] === k}><button className="cb" aria-pressed={p[i] === k} onClick={() => set({ ...p, [i]: p[i] === k ? null : k })}><b>{i + 1}{AB[k]}</b> {l}{d ? <em>권고</em> : null}</button><div className="cv"><div>{el}</div></div></div>)}</div></section>)}</div>
    <div className="cbar"><span>선택한 것: <b>{txt || "없음"}</b></span><button onClick={() => navigator.clipboard?.writeText(txt)}>복사</button></div></> }
createRoot(document.getElementById("r")).render(<I18nProvider locale="ko-KR"><App /></I18nProvider>)
