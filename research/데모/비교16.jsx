import { createRoot } from "react-dom/client"
import { useState } from "react"
import * as H from "@heroui/react"
import { I18nProvider } from "react-aria-components"
import { X, ChevronRight, Check, CalendarDays } from "lucide-react"
const { Button, TextField, Input, Label } = H
const F = ({ label, value }) => <TextField defaultValue={value}><Label>{label}</Label><Input /></TextField>
const Login = ({ full }) => <div className="panel" style={{ maxWidth: 400 }}><h4 className="t">로그인</h4><F label="이메일" value="manager@example.com" /><F label="비밀번호" value="password" />{full ? <Button fullWidth>로그인</Button> : <div><Button>로그인</Button></div>}</div>
const Dt = ({ v }) => <div className="col" style={{ maxWidth: 320 }}><TextField><Label>납품일</Label><div className="dt16"><span>{v}</span><CalendarDays size={16} aria-hidden /></div></TextField><TextField><Label>기간</Label><div className="dt16"><span>{v} - {v.replace("25", "30")}</span><CalendarDays size={16} aria-hidden /></div></TextField></div>
const Phone = ({ sheet }) => <div className="ph16"><div className="bg16"><b>담당자</b><span className="x">화면 본문</span></div><div className={sheet ? "sh16" : "dg16"}>{sheet && <i className="hd16" />}<div className="btw"><h4 className="s">담당자 수정</h4><X size={16} aria-hidden /></div><F label="이름" value="김민지" /><F label="전화" value="010-0000-0000" /><div className="row" style={{ justifyContent: "flex-end" }}><Button variant="outline">취소</Button><Button>저장</Button></div></div></div>
const Sec = ({ c }) => <div className="col"><div className="row"><Button>주문하기</Button><span className={c}><Button variant="secondary">견적 담기</Button></span><Button variant="outline">더 보기</Button></div><div className="row tm-web-dark dark box dk16" data-theme="dark"><Button>주문하기</Button><span className={c}><Button variant="secondary">견적 담기</Button></span><Button variant="outline">더 보기</Button></div></div>
const Cd = ({ o }) => <div className="col">{[["신청서 A-012", "심사할 것", "todo"], ["신청서 A-011", "심사를 마침", "done"], ["신청서 A-010", "심사할 것", "todo"]].map(([a, b, s]) => <a key={a} className={"lcard" + (o ? " l16-" + s : "")} href="#x" onClick={(e) => e.preventDefault()}><div className="btw"><b>{a}</b>{o && s === "done" ? <span className="x row" style={{ gap: 4 }}><Check size={14} aria-hidden />마침</span> : <ChevronRight size={16} aria-hidden />}</div><span className="x">{b}</span></a>)}</div>
const L = [
  ["로그인 · 가입 판의 버튼", "판이 400까지라 「판은 320 이하에서만 꽉」과 부딪칩니다", [["꽉 채움(이 판만 예외)", <Login full />, 1], ["글 길이", <Login />]]],
  ["날짜의 표기", "", [["2026. 11. 25. (HeroUI 기본, 지금 데모)", <Dt v="2026. 11. 25." />], ["2026-11-25 (승인하신 규칙 27)", <Dt v="2026-11-25" />, 1]]],
  ["휴대폰에서 입력 창", "", [["가운데 창(지금 데모)", <Phone />], ["아래에서 올라오는 시트(승인하신 규칙 35)", <Phone sheet />, 1]]],
  ["보조 solid 버튼의 글", "강조색은 primary 버튼에만(11A)으로 정하셨는데 데모는 초록 글이었습니다", [["초록 글(지금 데모)", <Sec c="" />], ["중립 글(11A)", <Sec c="s16" />, 1]]],
  ["누르는 카드의 할 일 · 끝남", "대관 프로젝트의 요구입니다. 쓰는 화면만 켭니다", [["옵션 없음(지금)", <Cd />], ["옵션으로 넣음: 할 일은 흰 바탕 + 진한 테두리, 끝남은 회색 + 체크", <Cd o />, 1]]],
]
const AB = "AB"
function App() { const [p, set] = useState({}); const txt = L.map((x, i) => p[i] != null ? `${i + 1}${AB[p[i]]}` : null).filter(Boolean).join(" ")
  return <><div className="main cmp b16"><h1 className="t">명세에서 정하실 다섯 가지</h1><p className="x">나머지 갈림은 앞서 고르신 것과 데모로 정했습니다.</p>
    {L.map(([t, n, opts], i) => <section key={t} className="cs"><h2 className="s">{i + 1}. {t}</h2>{n && <p className="x" style={{ margin: "-4px 0 12px" }}>{n}</p>}<div className="cg" style={{ "--cols": 2 }}>{opts.map(([l, el, d], k) => <div key={l} className="co" data-on={p[i] === k}><button className="cb" aria-pressed={p[i] === k} onClick={() => set({ ...p, [i]: p[i] === k ? null : k })}><b>{i + 1}{AB[k]}</b> {l}{d ? <em>권고</em> : null}</button><div className="cv"><div>{el}</div></div></div>)}</div></section>)}</div>
    <div className="cbar"><span>선택한 것: <b>{txt || "없음"}</b></span><button onClick={() => navigator.clipboard?.writeText(txt)}>복사</button></div></> }
createRoot(document.getElementById("r")).render(<I18nProvider locale="ko-KR"><App /></I18nProvider>)
