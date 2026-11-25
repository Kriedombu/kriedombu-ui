// 되살림 C — 입력 칸 · 검색 · 제자리 고치는 구역 · 설정 · 로그인 (대런 웹 · 어드민에서 옮김. 견본 판정이 앞선다)
import { useEffect, useId, useRef, useState } from "react"
import * as H from "@heroui/react"
import { Eye, EyeOff, FileUp, LogIn, Paperclip, Search, X } from "lucide-react"
const { Button, TextField, Input, TextArea, Label, Description, FieldError, InputGroup, SearchField, Select, ListBox, ComboBox, Checkbox, CheckboxGroup, Radio, RadioGroup, Modal, Spinner } = H

let K // 견본 조각(p) — PartC가 그릴 때마다 채운다
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
const PHONE_RE = /^0[0-9]{1,2}-?[0-9]{3,4}-?[0-9]{4}$/ // 웹 components/kit/phone.ts
const PHONE_HINT = "0으로 시작하는 전화번호를 입력해 주십시오. 하이픈(-)을 포함하지 않고 입력하셔도 정상적으로 접수됩니다." // 웹 lib/copy/ko.ts:1284 원문
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const NET = { title: "연결이 끊겼습니다", detail: "네트워크를 확인한 뒤 다시 시도해 주십시오. 입력한 내용은 그대로 있습니다." }
/** 첫 오류 칸에 초점 — 웹 components/kit/form-field.tsx focusFirst */
const focusFirst = (form, errs) => { const k = Object.keys(errs)[0]; if (k) form.querySelector(`[name="${k}"]`)?.focus(); return !!k }
const Er = ({ children }) => <FieldError className="rvc-er"><K.No size={14} /><span>{children}</span></FieldError>
const Lb = ({ label, opt }) => <Label>{label}{opt && <span className="rvc-opt"> (선택)</span>}</Label>
/** 입력 칸 하나 — 별표는 isRequired(css ::after · 대체 글 비움) · 오류가 있으면 도움말 대신 오류 */
const Fld = ({ label, opt, req = !opt, quiet, help, err, children, inputRef, inp, className = "", srHelp, ...p }) => <TextField {...p} className={"rvc-f " + className} isRequired={req && !quiet} isInvalid={!!err} validationBehavior="aria"><Lb label={label} opt={opt} />{children || <Input ref={inputRef} aria-required={(req && quiet) || undefined} {...inp} />}{help && !err && <Description className={srHelp ? "vh2" : ""}>{help}</Description>}{err && <Er>{err}</Er>}</TextField>
/** 글에 맞춰 높이가 늘어나는 칸 — 보기 값과 같은 줄 수가 된다 */
const Grow = ({ v, ...p }) => <div className="rvc-grow" data-v={v + " "}><TextArea rows={1} {...p} /></div>
const Busy = ({ on, t }) => <K.Keep i={on ? 1 : 0} of={[t, <><Spinner size="sm" color="current" /><span className="vh2">{t} 중</span></>]} />
const PwIn = ({ inputRef, inp }) => { const [on, set] = useState(false); return <InputGroup><InputGroup.Input ref={inputRef} type={on ? "text" : "password"} {...inp} /><InputGroup.Suffix className="rvc-sfx"><button type="button" className="pwb" aria-pressed={on} aria-label={on ? "비밀번호 숨기기" : "비밀번호 보기"} disabled={inp?.disabled} onClick={(e) => { e.stopPropagation(); set(!on) }}>{on ? <EyeOff size={16} aria-hidden /> : <Eye size={16} aria-hidden />}</button></InputGroup.Suffix></InputGroup> }

/* ── 주소(웹 postcode-button.tsx usePostcode) — 창은 견본 안의 흉내 창 ── */
const ADDR = [["13529", "경기도 성남시 분당구 판교로 1"], ["04524", "서울특별시 중구 세종대로 2 (가상빌딩)"], ["48058", "부산광역시 해운대구 센텀로 3"]]
function usePost({ onPick, detail, fail }) {
  const [state, set] = useState("idle"), [open, setOpen] = useState(false), [q, setQ] = useState("")
  const find = async () => { if (state !== "idle") return; set("loading"); await wait(350); if (fail) return set("failed"); set("idle"); setQ(""); setOpen(true) }
  const locked = state !== "failed"
  const pick = ([z, a]) => { onPick(z, a); setOpen(false); const go = () => document.querySelector(".rvc-post") ? requestAnimationFrame(go) : setTimeout(() => detail.current?.focus(), 30); requestAnimationFrame(go) }
  const hit = ADDR.filter((x) => (x[0] + x[1]).replace(/\s/g, "").includes(q.replace(/\s/g, "")))
  return { state, find, locked, reset: () => set("idle"),
    trigger: locked ? { onClick: find, onKeyDown: (e) => { if (e.key !== "Enter" && e.key !== " ") return; e.preventDefault(); find() } } : {},
    node: <Modal.Backdrop isOpen={open} onOpenChange={setOpen}><Modal.Container><Modal.Dialog className="rvc-post"><Modal.CloseTrigger aria-label="닫기" /><Modal.Header><Modal.Heading>우편번호 검색</Modal.Heading></Modal.Header><Modal.Body><div className="col"><Fld label="도로명 · 건물 이름" req={false} value={q} onChange={setQ} autoFocus /><ul className="rvc-plist">{hit.map((x) => <li key={x[0]}><button type="button" onClick={() => pick(x)}><b className="n">{x[0]}</b><span>{x[1]}</span></button></li>)}</ul>{!hit.length && <p className="x">맞는 주소가 없습니다.</p>}</div></Modal.Body></Modal.Dialog></Modal.Container></Modal.Backdrop> }
}
const PostBtn = ({ pc, off }) => pc?.state === "failed" ? <p role="status" className="rvc-pfail"><K.Bang size={14} /><span>우편번호 검색을 불러오지 못했습니다. 우편번호와 주소를 직접 입력해 주십시오.</span></p> : <Button variant="outline" className="rvc-pbtn" isPending={pc?.state === "loading"} onPress={pc?.find} {...(off ? { excludeFromTabOrder: true } : {})}>{pc?.state === "loading" ? <Spinner size="sm" color="current" /> : <Search aria-hidden />}우편번호 검색</Button>
const ZIP_HINT = "눌러서 우편번호 검색"

/* ── 53 제자리 고치는 구역 ── */
/** 구역 틀 — 「수정」과 [취소 · 저장]은 머리의 같은 자리에 겹쳐 두어 누를 때 크기가 변하지 않는다. 읽는 차례는 칸 다음 단추 */
function EdSec({ title, desc, editing, locked, pending, problem, onEdit, onCancel, onSubmit, view, form, slot, H4 = "h4" }) {
  const hid = useId(), btn = useRef(null), body = useRef(null), was = useRef(editing)
  useEffect(() => { if (!was.current && editing) body.current?.querySelector("input:not([type=hidden]):not([readonly]), textarea:not([readonly])")?.focus(); if (was.current && !editing) btn.current?.focus(); was.current = editing }, [editing])
  return <section className="panel rvc-panel" aria-labelledby={hid} data-section={slot} data-editing={editing || undefined}><form noValidate className="rvc-sec" aria-label={editing ? title + " 수정" : undefined} onSubmit={(e) => { e.preventDefault(); if (editing && !pending) onSubmit(e.currentTarget) }}>
    <H4 id={hid} className="s rvc-hd">{title}</H4>
    <div className="rvc-rest" ref={body}>{desc && <p className="x">{desc}</p>}<div aria-live="polite" className="rvc-live">{problem && <K.Al c="danger" t={problem.title} d={problem.detail} />}</div>{editing ? form : view}</div>
    <div className="rvc-act"><span data-off={editing ? "" : undefined}><Button ref={btn} variant="outline" isDisabled={locked} onPress={onEdit} aria-label={title + " 수정"}>수정</Button></span><span data-off={editing ? undefined : ""}><Button variant="outline" isDisabled={pending} onPress={onCancel}>취소</Button><Button type="submit" isPending={pending}><Busy on={pending} t="저장" /></Button></span></div>
  </form></section>
}
const V = ({ t, v, h, children }) => <dl className="rvc-row"><dt className="label">{t}</dt><dd className="rvc-v" data-v={t}>{children || v}</dd>{h && <dd className="description rvc-h">{h}</dd>}</dl>
/** 계정 구역들 — 한 번에 한 구역(웹 account-sections.tsx) */
function Account({ which, cards, H4 }) {
  const [ed, setEd] = useState(null), [val, setVal] = useState({ name: "김민지", phone: "010-0000-0000", email: "manager@example.com", cphone: "02-000-0000", zip: "13529", addr: "경기도 성남시 분당구 판교로 1", detail: "2층 201호", next: "", again: "" })
  const [d, setD] = useState(val), [er, setEr] = useState({}), [pend, setPend] = useState(false), [prob, setProb] = useState(null), [fail, setFail] = useState(false), det = useRef(null)
  const f = (k) => ({ name: k, value: d[k], onChange: (v) => setD((x) => ({ ...x, [k]: v })), err: er[k] })
  const pc = usePost({ detail: det, onPick: (zip, addr) => setD((x) => ({ ...x, zip, addr, detail: "" })) })
  const open = (k) => () => { setD(val); setEr({}); setProb(null); setEd(k) }, close = () => { setEd(null); setEr({}); setProb(null); pc.reset() }
  const RULE = {
    m: () => ({ ...(!d.name.trim() && { name: "이름을 입력해 주십시오" }), ...(!PHONE_RE.test(d.phone.trim()) && { phone: PHONE_HINT }), ...(!EMAIL.test(d.email.trim()) && { email: "이메일을 확인해 주십시오" }) }),
    c: () => ({ ...(!PHONE_RE.test(d.cphone.trim()) && { cphone: PHONE_HINT }), ...(!/^[0-9]{5}$/.test(d.zip) && { zip: "숫자 5자리를 입력해 주십시오" }), ...(!d.addr.trim() && { addr: "사업장 주소를 입력해 주십시오" }) }),
    p: () => d.next.length < 8 ? { next: "8자 이상 입력해 주십시오" } : d.next !== d.again ? { again: "비밀번호가 일치하지 않습니다" } : {},
  }
  const save = (k, done) => async (form) => {
    const e = RULE[k](); setEr(e); if (focusFirst(form, e)) return
    setPend(true); setProb(null); await wait(900); setPend(false)
    if (fail) return setProb(NET)
    setVal({ ...d, next: "", again: "" }); close(); K.notify("success", done)
  }
  const sec = (k, o) => ({ key: k, slot: k, H4, editing: ed === k, locked: ed !== null && ed !== k, pending: pend && ed === k, problem: ed === k ? prob : null, onEdit: open(k), onCancel: close, ...o })
  const noHold = { tabIndex: -1, onMouseDown: (e) => e.preventDefault() }
  const S1 = <EdSec {...sec("m", { title: "담당자 정보", onSubmit: save("m", "담당자 정보를 저장했습니다.") })}
    view={<div className="rvc-dl"><V t="이름" v={val.name} /><V t="연락처" v={val.phone} /><V t="알림 받을 이메일" v={val.email} h="주문 · 견적 알림을 받습니다" /></div>}
    form={<div className="rvc-dl"><Fld label="이름" autoComplete="name" maxLength={30} {...f("name")} /><Fld label="연락처" type="tel" inputMode="tel" maxLength={20} {...f("phone")} /><Fld label="알림 받을 이메일" type="email" inputMode="email" help="주문 · 견적 알림을 받습니다" {...f("email")} /></div>} />
  const S2 = <EdSec {...sec("c", { title: "회사 연락처", onSubmit: save("c", "회사 연락처를 저장했습니다.") })}
    view={<div className="rvc-dl"><V t="회사 전화" v={val.cphone} /><div className="rvc-zipw"><div className="rvc-zip"><V t="우편번호" v={val.zip} /><div className="rvc-ghost" aria-hidden><PostBtn off /></div></div></div><V t="사업장 주소" v={val.addr} /><V t="상세 주소" v={val.detail || "없음"} /></div>}
    form={<div className="rvc-dl"><Fld label="회사 전화" type="tel" inputMode="tel" maxLength={20} {...f("cphone")} /><div className="rvc-zipw"><div className={pc.locked ? "rvc-zip" : "rvc-zip rvc-off"}><Fld label="우편번호" inputMode="numeric" maxLength={5} isReadOnly={pc.locked} srHelp help={pc.locked ? ZIP_HINT : "숫자 5자리"} inp={{ ...pc.trigger, className: pc.locked ? "ro rvc-open" : "" }} {...f("zip")} /><PostBtn pc={pc} /></div></div><Fld label="사업장 주소" isReadOnly={pc.locked} {...f("addr")}><Grow v={d.addr} className={pc.locked ? "ro rvc-hold" : ""} {...(pc.locked ? noHold : {})} /></Fld><Fld label="상세 주소" opt maxLength={60} inputRef={det} inp={{ placeholder: "동 · 층 · 호" }} {...f("detail")} />{pc.node}</div>} />
  const S3 = <EdSec {...sec("p", { title: "비밀번호", desc: "비밀번호를 변경하면 지금 이 기기만 로그인이 남고, 다른 기기에서는 로그아웃됩니다.", onSubmit: save("p", "비밀번호를 변경했습니다.") })}
    view={<div className="rvc-dl"><V t="비밀번호"><span className="rvc-mut">보안을 위해 표시하지 않습니다</span></V></div>}
    form={<div className="rvc-dl"><Fld label="새 비밀번호" help="8자 이상" {...f("next")}><PwIn inp={{ autoComplete: "new-password" }} /></Fld><Fld label="새 비밀번호 확인" {...f("again")}><PwIn inp={{ autoComplete: "new-password" }} /></Fld></div>} />
  const all = { m: S1, c: S2, p: S3 }
  return <><div className={cards ? "rvc-cards" : "rvc-one"}>{which.map((k) => all[k] ?? k)}</div><div><K.Ck isSelected={fail} onChange={setFail}>저장이 실패하는 것으로 보기</K.Ck></div></>
}

/* ── 13 별표 · 저장 폼 · 첫 오류 초점(웹 settings-forms.tsx useSave) ── */
function SaveForm() {
  const [d, setD] = useState({ who: "", phone: "", memo: "" }), [er, setEr] = useState({}), [pend, setPend] = useState(false), [prob, setProb] = useState(null), [fail, setFail] = useState(false)
  const f = (k) => ({ name: k, value: d[k], onChange: (v) => setD((x) => ({ ...x, [k]: v })), err: er[k] })
  const go = async (e) => { e.preventDefault(); if (pend) return; const form = e.currentTarget, x = { ...(!d.who.trim() && { who: "받는 분을 입력해 주십시오" }), ...(!PHONE_RE.test(d.phone.trim()) && { phone: PHONE_HINT }) }; setEr(x); if (focusFirst(form, x)) return; setPend(true); setProb(null); await wait(900); setPend(false); if (fail) return setProb(NET); K.notify("success", "배송 정보를 저장했습니다.") }
  return <><form noValidate aria-label="배송 정보" className="form rvc-form" onSubmit={go}><div aria-live="polite" className="rvc-live">{prob && <K.Al c="danger" t={prob.title} d={prob.detail} />}</div><Fld label="받는 분" {...f("who")} /><Fld label="연락처" type="tel" inputMode="tel" {...f("phone")} /><Fld label="배송 요청" opt help="배송 기사님께 전달됩니다." {...f("memo")} /><div className="row rvc-save"><Button type="submit" isPending={pend}><Busy on={pend} t="저장" /></Button></div></form><K.Ck isSelected={fail} onChange={setFail}>저장이 실패하는 것으로 보기</K.Ck></>
}
/* ── 칸 오류 안의 링크(웹 signup-form.tsx TakenError) ── */
const Taken = () => { const no = (e) => e.preventDefault(), [v, set] = useState("manager@example.com"); return <div className="form"><Fld label="이메일" type="email" value={v} onChange={set} err={v === "manager@example.com" && <><b className="rvc-b">이미 가입된 이메일입니다.</b> 로그인하거나 다른 이메일로 가입해 주십시오. <span className="rvc-links"><a href="#n13r-2" onClick={no}>로그인</a> · <a href="#n13r-2" onClick={no}>비밀번호 재설정</a></span></>} /></div> }
/* ── 전화 칸(웹 kit/phone.ts) ── */
const Phone = () => { const [v, set] = useState("01000000000"), [r, setR] = useState(null); return <form noValidate className="form rvc-form" aria-label="전화 칸" onSubmit={(e) => { e.preventDefault(); const ok = PHONE_RE.test(v.trim()); setR(ok); if (!ok) e.currentTarget.querySelector("input").focus() }}><Fld label="연락처" name="phone" type="tel" inputMode="tel" autoComplete="off" maxLength={20} value={v} onChange={(x) => { set(x); setR(null) }} help={PHONE_HINT} err={r === false && PHONE_HINT} /><div className="row rvc-save"><Button variant="outline" type="submit">확인</Button><span role="status" className="x">{r && "접수할 수 있는 번호입니다."}</span></div></form> }

/* ── 15 금액 칸(어드민 form-fields.tsx AmountInput) ── */
const parseAmount = (t) => { const s = t.replace(/[,\s]/g, ""); return s === "" ? null : /^\d{1,15}$/.test(s) ? Number(s) : NaN }
function Amount({ label, opt, help, err, value, onChange, unit = "원", name }) {
  const show = (v) => (v === null || Number.isNaN(v) ? "" : v.toLocaleString("ko-KR"))
  const [text, setText] = useState(() => show(value)), [seen, setSeen] = useState(value)
  if (!Object.is(seen, value)) { setSeen(value); if (!Object.is(parseAmount(text), value)) setText(show(value)) } // 밖에서 바뀌면 맞춘다 — 친 글과 같은 수면 그대로
  const bad = text.trim() !== "" && Number.isNaN(parseAmount(text))
  return <Fld label={label} opt={opt} name={name} help={help} value={text} onChange={(t) => { setText(t); onChange(parseAmount(t)) }} onBlur={() => { const n = parseAmount(text); if (n !== null && !Number.isNaN(n)) setText(show(n)) }} err={bad ? "숫자만 입력해 주십시오. 소수점과 글자는 쓸 수 없습니다." : err}><InputGroup><InputGroup.Input className="num" inputMode="numeric" autoComplete="off" /><InputGroup.Suffix className="rvc-unit">{unit}</InputGroup.Suffix></InputGroup></Fld>
}
const AmountDemo = () => { const [v, set] = useState(1284500); return <div className="form rvc-form"><Amount label="입금액" name="amount" value={v} onChange={set} help="0 이상 정수" /><p className="x" data-amount>저장할 값: {v === null ? "없음" : Number.isNaN(v) ? "없음(숫자가 아님)" : K.won(v)}</p><div className="row rvc-save"><Button variant="outline" onPress={() => set(980000)}>980,000원 입력</Button></div></div> }

/* ── 19 검색 칸(웹 search-form.tsx · lib/use-search-text.ts · product-search.tsx) ── */
function useSearchText({ value, field = "", onInstant, debounceMs = 300 }) {
  const [text, setText] = useState(value ?? ""), sent = useRef({ q: (value ?? "").trim(), field }), timer = useRef(null), inputRef = useRef(null)
  const clearTimer = () => { if (timer.current) clearTimeout(timer.current); timer.current = null }
  const tell = (q, f) => { clearTimer(); const n = { q: q.trim(), field: f }; if (n.q === sent.current.q && n.field === sent.current.field) return; sent.current = n; onInstant(n.q, n.field) }
  const schedule = (v) => { clearTimer(); timer.current = setTimeout(() => tell(v, field), debounceMs) }
  useEffect(() => clearTimer, [])
  return { text, inputRef, onChange: (v) => { setText(v); schedule(v) }, onCompositionEnd: (e) => schedule(e.currentTarget.value), flush: () => tell(text, field), changeField: (n) => tell(text, n), clear: () => { setText(""); tell("", field) } }
}
// 한글 자모 풀기 — 대런은 es-hangul disassemble. 새 패키지를 넣지 않으려고 같은 결과를 여기서 짰다
const CHO = [..."ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ"], JUNG = "ㅏ ㅐ ㅑ ㅒ ㅓ ㅔ ㅕ ㅖ ㅗ ㅗㅏ ㅗㅐ ㅗㅣ ㅛ ㅜ ㅜㅓ ㅜㅔ ㅜㅣ ㅠ ㅡ ㅡㅣ ㅣ".split(" "), JONG = ["", ..."ㄱ ㄲ ㄱㅅ ㄴ ㄴㅈ ㄴㅎ ㄷ ㄹ ㄹㄱ ㄹㅁ ㄹㅂ ㄹㅅ ㄹㅌ ㄹㅍ ㄹㅎ ㅁ ㅂ ㅂㅅ ㅅ ㅆ ㅇ ㅈ ㅊ ㅋ ㅌ ㅍ ㅎ".split(" ")], MIX = { ㄳ: "ㄱㅅ", ㄵ: "ㄴㅈ", ㄶ: "ㄴㅎ", ㄺ: "ㄹㄱ", ㄻ: "ㄹㅁ", ㄼ: "ㄹㅂ", ㄽ: "ㄹㅅ", ㄾ: "ㄹㅌ", ㄿ: "ㄹㅍ", ㅀ: "ㄹㅎ", ㅄ: "ㅂㅅ", ㅘ: "ㅗㅏ", ㅙ: "ㅗㅐ", ㅚ: "ㅗㅣ", ㅝ: "ㅜㅓ", ㅞ: "ㅜㅔ", ㅟ: "ㅜㅣ", ㅢ: "ㅡㅣ" }
const jamo = (s) => [...s.normalize("NFC")].map((c) => { const n = c.charCodeAt(0) - 0xac00; return n < 0 || n > 11171 ? MIX[c] ?? c : CHO[Math.floor(n / 588)] + JUNG[Math.floor((n % 588) / 28)] + JONG[n % 28] }).join("")
const squash = (s) => s.toLowerCase().replace(/[\s\-·_]/g, "")
const GOODS = [["이중골 택배 박스", "BX-0101", "320×220×150"], ["박스 테이프 투명", "TP-0204", "48mm × 80m"], ["친환경 완충재 벌집지 롤", "WR-0310", "폭 500mm · 100m"], ["불투명 폴리 봉투(대)", "PB-0402", "400×500 · 100장"], ["냉장 배송용 은박 보냉 박스", "BX-0505", "400×300×250"], ["감열 라벨지", "LB-0601", "100×150"]]
const FIELDS = [["all", "전체"], ["name", "품명"], ["sku", "품번"], ["spec", "규격"]]
const hit = (q, f) => { const s = q.trim().toLowerCase(), nj = jamo(squash(s)); return GOODS.filter((g) => { if (!s) return true; const t = f === "name" ? [g[0]] : f === "sku" ? [g[1]] : f === "spec" ? [g[2]] : g; return t.some((x) => x.toLowerCase().includes(s)) || (nj !== "" && jamo(squash(t.join(" "))).includes(nj)) }) }
function SearchDemo({ fields, label }) {
  const [field, setField] = useState("all"), [a, setA] = useState({ q: "", f: "all" })
  const s = useSearchText({ value: "", field, onInstant: (q, f) => setA({ q, f }) }), rows = hit(a.q, a.f)
  const fld = <SearchField aria-label={label} value={s.text} onChange={s.onChange} onClear={s.clear} className="rvc-sf" fullWidth><SearchField.Group><SearchField.Input ref={s.inputRef} placeholder={fields ? "품명 · 품번 · 규격" : "품명 · 품번 · 규격으로 검색"} onCompositionEnd={s.onCompositionEnd} /><SearchField.ClearButton aria-label="검색어 지우기" className="rvc-clr" /></SearchField.Group></SearchField>
  const go = <button type="submit" className="rvc-go" aria-label="검색"><Search size={16} aria-hidden /></button>
  return <div className="col"><form role="search" aria-label={label} className={fields ? "sin rvc-sin" : "rvc-left"} onSubmit={(e) => { e.preventDefault(); s.flush() }}>
    {fields && <Select aria-label="검색 종류" value={field} onChange={(k) => { const n = String(k ?? "all"); setField(n); s.changeField(n) }} className="sin-sel"><Select.Trigger><Select.Value /><Select.Indicator /></Select.Trigger><Select.Popover><ListBox>{FIELDS.map(([k, t]) => <ListBox.Item key={k} id={k} textValue={t}>{t}<ListBox.ItemIndicator /></ListBox.Item>)}</ListBox></Select.Popover></Select>}
    {fld}{go}</form>
    <p className="x" aria-live="polite" data-count>{a.q ? (rows.length ? `${rows.length}개를 찾았습니다` : "맞는 상품이 없습니다") : `전체 ${GOODS.length}개`}</p>
    <div className="rows">{rows.map((g) => <div key={g[1]}><span className="rvc-min">{g[0]}<br /><span className="x">{g[2]}</span></span><span className="x n nw">{g[1]}</span></div>)}</div></div>
}

/* ── 20 파일 칸(웹 file-field.tsx) ── */
const bytes = (n) => { let v = n, i = 0; while (v >= 1024 && i < 3) { v /= 1024; i++ } return `${i === 0 || v >= 10 ? Math.round(v) : v.toFixed(1)}${["B", "KB", "MB", "GB"][i]}` }
const accepted = (file, accept) => accept.split(",").map((t) => t.trim().toLowerCase()).some((t) => t.startsWith(".") ? file.name.toLowerCase().endsWith(t) : file.type.toLowerCase() === t)
function FileField({ name, label, help, accept, acceptLabel, maxSize, req }) {
  const id = useId(), input = useRef(null), [picked, setPicked] = useState([]), [error, setError] = useState(null), [fv, setFv] = useState(false)
  const change = (e) => { const fs = [...e.currentTarget.files], bad = fs.find((x) => accept && !accepted(x, accept)), big = fs.find((x) => maxSize && x.size > maxSize); const m = bad ? `${acceptLabel} 파일만 첨부할 수 있습니다 — 「${bad.name}」` : big ? `${bytes(maxSize)}보다 큰 파일은 첨부할 수 없습니다 — 「${big.name}」 ${bytes(big.size)}` : null; e.currentTarget.setCustomValidity(m ?? ""); setError(m); setPicked(fs) }
  const invalid = (e) => { e.preventDefault(); const v = e.currentTarget.validity; setError(v.customError ? e.currentTarget.validationMessage : "파일을 선택해 주십시오"); input.current.focus() }
  const clear = () => { input.current.value = ""; input.current.setCustomValidity(""); setPicked([]); setError(null); input.current.focus() }
  return <div className="rvc-file" data-invalid={error ? "true" : undefined}><span id={id + "l"} className="label">{label}{req && <span aria-hidden className="rvc-star">*</span>}</span>
    <div className="rvc-drop"><label className="rvc-zone" data-fv={fv || undefined} data-picked={picked.length ? "" : undefined}><Paperclip size={16} aria-hidden /><span id={id + "s"} className="rvc-st" data-empty={picked.length ? undefined : ""}>{picked.length ? picked.map((x) => `${x.name} (${bytes(x.size)})`).join(", ") : "선택한 파일 없음"}</span><span aria-hidden className="rvc-fb"><K.Keep i={picked.length ? 1 : 0} of={["파일 선택", "변경"]} /></span><input ref={input} type="file" name={name} accept={accept} required={req} className="vh2" aria-labelledby={id + "l"} aria-describedby={[id + "s", help && !error && id + "h", error && id + "e"].filter(Boolean).join(" ")} aria-invalid={error ? true : undefined} onChange={change} onInvalid={invalid} onFocus={(e) => setFv(e.target.matches(":focus-visible"))} onBlur={() => setFv(false)} /></label>{picked.length > 0 && <button type="button" className="rvc-x" aria-label={`선택한 파일 삭제 — ${label}`} onClick={clear}><X size={16} aria-hidden /></button>}</div>
    {help && !error && <p id={id + "h"} className="rvc-u">{help}</p>}<div aria-live="polite" className="rvc-live">{error && <p id={id + "e"} className="rvc-u bd"><K.No size={14} /><span>{error}</span></p>}</div></div>
}
const FileDemo = () => <form aria-label="가입 서류" className="form rvc-form" onSubmit={(e) => { e.preventDefault(); K.notify("success", "서류를 저장했습니다.") }}><Fld label="상호" defaultValue="나란상사" /><FileField name="cert" label="사업자등록증" req accept=".jpg,.jpeg,.png,image/jpeg,image/png" acceptLabel="JPG · PNG" maxSize={4 * 1024 * 1024} help="JPG · PNG · 4MB까지. 담당자가 확인합니다." /><div className="row rvc-save"><Button type="submit">저장</Button></div></form>
/** 단추형 — 어드민 csv-import.tsx · biz-cert-dialog.tsx:83 */
function FileBtn({ label, title, accept, ok, notOk, max, tooBig, help, variant, hint, after, req }) {
  const id = useId(), input = useRef(null), [f, setF] = useState(null), [err, setErr] = useState(null), [busy, setBusy] = useState(false), [done, setDone] = useState("")
  const choose = async (x) => { setErr(null); setDone(""); if (!x) return; setF(x); if (!ok.test(x.name)) return setErr(notOk); if (x.size > max) return setErr(tooBig); if (after) { setBusy(true); const n = (await x.text()).split(/\r?\n/).filter(Boolean).length; await wait(500); setBusy(false); setDone(after(n)) } }
  return <div className="rvc-fbw"><span id={id + "l"} className="label">{title}{req && <span aria-hidden className="rvc-star">*</span>}</span><div className="rvc-fbr"><input ref={input} type="file" accept={accept} hidden tabIndex={-1} onChange={(e) => { choose(e.target.files?.[0]); e.target.value = "" }} /><Button id={id + "b"} variant={variant} isDisabled={busy} onPress={() => input.current.click()} aria-labelledby={`${id}l ${id}b`} aria-describedby={id + "h " + id + "e"}><FileUp aria-hidden />{label}</Button><span id={id + "h"} className="x rvc-min">{f ? hint(f) : "선택한 파일 없음"} · {help}</span></div><p role="status" className="x rvc-live">{busy ? `${f.name} 읽는 중…` : done}</p><div id={id + "e"} role="alert" className="rvc-live">{err && <p className="rvc-u rvc-u0 bd"><K.No size={14} /><span>{f.name}: {err}</span></p>}</div></div>
}

/* ── 21 주소 칸 ── */
function Address() {
  const [fail, setFail] = useState(false), [d, setD] = useState({ zip: "", addr: "", detail: "" }), [er, setEr] = useState({}), det = useRef(null)
  const pc = usePost({ detail: det, fail, onPick: (zip, addr) => { setD((x) => ({ ...x, zip, addr })); setEr({}) } })
  const f = (k) => ({ name: k, value: d[k], onChange: (v) => setD((x) => ({ ...x, [k]: v })), err: er[k] })
  const go = (e) => { e.preventDefault(); const x = { ...(!/^[0-9]{5}$/.test(d.zip) && { zip: "「우편번호 검색」으로 우편번호를 넣어 주십시오(숫자 5자리)." }), ...(!d.addr && { addr: "주소를 입력해 주십시오" }) }; setEr(x); if (focusFirst(e.currentTarget, x)) return; K.notify("success", "배송지를 저장했습니다.") }
  const lock = pc.locked ? { ...pc.trigger, className: "ro rvc-open" } : {}
  return <><form noValidate aria-label="배송지" className="form rvc-form" onSubmit={go}><div className="rvc-zipw"><div className={pc.locked ? "rvc-zip" : "rvc-zip rvc-off"}><Fld label="우편번호" inputMode="numeric" autoComplete="postal-code" maxLength={5} isReadOnly={pc.locked} help={pc.locked ? ZIP_HINT : "숫자 5자리"} inp={lock} {...f("zip")} /><PostBtn pc={pc} /></div></div><Fld label="주소" autoComplete="address-line1" isReadOnly={pc.locked} inp={lock} {...f("addr")} help={pc.locked ? ZIP_HINT : undefined} /><Fld label="상세 주소" opt autoComplete="address-line2" maxLength={60} inputRef={det} help="동 · 층 · 호" {...f("detail")} /><div className="row rvc-save"><Button type="submit">저장</Button></div></form>{pc.node}<K.Ck isSelected={fail} onChange={(v) => { setFail(v); pc.reset() }}>불러오기가 실패하는 것으로 보기</K.Ck></>
}

/* ── 22 은행 칸 ── */
const OTHER = "__other", BANKS = ["국민은행", "신한은행", "우리은행", "하나은행"]
function Bank() {
  const [b, set] = useState({ bank: null, other: "" }), [er, setEr] = useState({}), trig = useRef(null), oth = useRef(null)
  const go = (e) => { e.preventDefault(); const x = !b.bank ? { bank: "은행을 선택해 주십시오" } : b.bank === OTHER && !b.other.trim() ? { other: "은행 이름을 입력해 주십시오" } : {}; setEr(x); if (x.bank) return trig.current?.focus(); if (x.other) return oth.current?.focus(); K.notify("success", `「${b.bank === OTHER ? "기타: " + b.other.trim() : b.bank}」로 저장했습니다.`) }
  return <form noValidate aria-label="환불 계좌" className="form rvc-form" onSubmit={go}><Select className="rvc-f" value={b.bank} onChange={(k) => { set({ ...b, bank: k === null ? null : String(k) }); setEr({}) }} placeholder="은행 선택" isRequired isInvalid={!!er.bank} validationBehavior="aria"><Label>은행</Label><Select.Trigger ref={trig}><Select.Value /><Select.Indicator /></Select.Trigger>{er.bank && <Er>{er.bank}</Er>}<Select.Popover><ListBox>{[...BANKS, OTHER].map((x) => { const t = x === OTHER ? "기타(직접 입력)" : x; return <ListBox.Item key={x} id={x} textValue={t}>{t}<ListBox.ItemIndicator /></ListBox.Item> })}</ListBox></Select.Popover></Select>{b.bank === OTHER && <Fld label="은행 이름" maxLength={26} inputRef={oth} value={b.other} onChange={(other) => set({ ...b, other })} help="목록에 없는 은행 — 「기타: 은행 이름」으로 저장합니다." err={er.other} />}<div className="row rvc-save"><Button type="submit">저장</Button></div></form>
}

/* ── 28 · 29 묶음(어드민 form-fields.tsx ChoiceInput · ChecksInput) ── */
const OptT = ({ t, h }) => <span className="rvc-ot"><span>{t}</span>{h && <span className="x">{h}</span>}</span>
const EV = [["o", "주문 상태", "승인 · 출고 · 배송이 바뀔 때마다 보냅니다."], ["p", "단가 변경", "단가표가 바뀌면 보냅니다."], ["q", "견적 답변", "담당자가 답하면 보냅니다."], ["s", "문자 알림", "휴대폰 번호를 먼저 등록해 주십시오.", 1]]
function Checks() { const [v, set] = useState(["o"]), [e, setE] = useState(false), bx = useRef(null); return <form noValidate aria-label="알림 설정" className="rvc-form" onSubmit={(x) => { x.preventDefault(); setE(!v.length); if (!v.length) return bx.current?.querySelector("input")?.focus(); K.notify("success", "받을 알림을 저장했습니다.") }}><CheckboxGroup className="rvc-grp" value={v} onChange={(n) => { set(n); setE(false) }} isRequired isInvalid={e} validationBehavior="aria"><Label>받을 알림</Label><div className="rvc-2col" ref={bx}>{EV.map(([k, t, h, x]) => <Checkbox key={k} value={k} isDisabled={!!x}><Checkbox.Content className="rvc-oc"><Checkbox.Control><Checkbox.Indicator /></Checkbox.Control><OptT t={t} h={h} /></Checkbox.Content></Checkbox>)}</div>{!e && <Description>하나 이상 선택해 주십시오.</Description>}{e && <Er>받을 알림을 하나 이상 선택해 주십시오</Er>}</CheckboxGroup><div className="row rvc-save"><Button type="submit">저장</Button></div></form> }
function Choice1() { const [v, set] = useState(null), [e, setE] = useState(false), bx = useRef(null); return <form noValidate aria-label="증빙 설정" className="rvc-form" onSubmit={(x) => { x.preventDefault(); setE(!v); if (!v) return bx.current?.querySelector("input")?.focus(); K.notify("success", "증빙을 저장했습니다.") }}><RadioGroup className="rvc-grp" value={v} onChange={(n) => { set(n); setE(false) }} isRequired isInvalid={e} validationBehavior="aria"><Label>증빙</Label><div className="rvc-2col" ref={bx}>{[["t", "세금계산서", "사업자등록번호로 발행합니다."], ["c", "현금영수증", "휴대폰 번호로 발행합니다."]].map(([k, t, h]) => <Radio key={k} value={k}><Radio.Content className="rvc-oc"><Radio.Control><Radio.Indicator /></Radio.Control><OptT t={t} h={h} /></Radio.Content></Radio>)}</div>{e && <Er>증빙을 선택해 주십시오</Er>}</RadioGroup><div className="row rvc-save"><Button type="submit">저장</Button></div></form> }

/* ── 32 검색 선택(어드민 form-fields.tsx SearchSelectInput) ── */
const ACC = [["ALL", "전체(공급가를 정한 행)"], ["a", "나란상사", "000-12-34567"], ["b", "한빛식품", "000-22-10293"], ["c", "가온물류 남동센터", "000-81-55120"], ["d", "도담문구", "000-45-90018"]].map(([id, label, help]) => ({ id, label, help }))
function SearchSelect({ label, opt, value, onChange, options, placeholder, emptyText, emptyValue = "" }) {
  const picked = options.find((o) => o.id === value), labelOf = (v) => options.find((o) => o.id === v)?.label ?? ""
  const [input, setInput] = useState(picked?.label ?? ""), [open, setOpen] = useState(false), [cleared, setCleared] = useState(false), [seen, setSeen] = useState(value), ref = useRef(null)
  if (seen !== value) { setSeen(value); if (!open) setInput(picked?.label ?? "") }
  const term = input.trim().toLowerCase(), digits = term.replace(/[^0-9]/g, "")
  const shown = !term || term === picked?.label.toLowerCase() ? options : options.filter((o) => o.label.toLowerCase().includes(term) || (digits.length >= 3 && (o.help ?? "").replace(/[^0-9]/g, "").includes(digits)))
  return <ComboBox className="rvc-f rvc-cb" items={shown} selectedKey={value || null} inputValue={input} onInputChange={setInput} allowsEmptyCollection menuTrigger="focus" isRequired={!opt} validationBehavior="aria"
    onSelectionChange={(k) => { if (k == null) return; if (cleared && String(k) === value && value !== emptyValue) return; setCleared(false); setInput(labelOf(String(k))); onChange(String(k)) }}
    onOpenChange={(o) => { setOpen(o); if (o) return; if (cleared && !input.trim()) { setInput(labelOf(emptyValue)); if (value !== emptyValue) onChange(emptyValue) } else setInput(picked?.label ?? ""); setCleared(false) }}>
    <Lb label={label} opt={opt} /><ComboBox.InputGroup><Input ref={ref} placeholder={picked?.label || placeholder} onPointerDown={() => { if (!open) setInput("") }} onInput={(e) => setCleared(!e.currentTarget.value.trim())} />{value !== emptyValue && <button type="button" className="rvc-cx" aria-label={label + " 선택 해제"} onClick={() => { setCleared(true); setInput(""); onChange(emptyValue); ref.current?.focus() }}><X size={16} aria-hidden /></button>}<ComboBox.Trigger aria-label={label + " 보기 열기"} /></ComboBox.InputGroup>
    <ComboBox.Popover><ListBox renderEmptyState={() => <p className="rvc-none">{emptyText}</p>}>{(o) => <ListBox.Item id={o.id} textValue={o.label}><span className="rvc-ot"><span>{o.label}</span>{o.help && <span className="x n">{o.help}</span>}</span><ListBox.ItemIndicator /></ListBox.Item>}</ListBox></ComboBox.Popover></ComboBox>
}
const SearchSelectDemo = () => { const [v, set] = useState("a"); return <div className="form rvc-form"><SearchSelect label="양식 거래처" opt value={v} onChange={set} options={ACC} placeholder="상호 · 사업자등록번호" emptyText="맞는 거래처가 없습니다" emptyValue="ALL" /><p className="x" data-picked>선택한 값: {ACC.find((o) => o.id === v)?.label}</p></div> }

/* ── 로그인 카드(어드민 login-card.tsx) ── */
function Login() {
  const [em, setEm] = useState(""), [pw, setPw] = useState(""), [keep, setKeep] = useState(false), [tried, setTried] = useState(false), [left, setLeft] = useState(5), [fail, setFail] = useState(null), [pend, setPend] = useState(false), eR = useRef(null), pR = useRef(null)
  const e1 = !em.trim() ? "아이디(이메일)를 입력해 주십시오." : !EMAIL.test(em) ? "이메일 형식이 아닙니다. 예: name@example.com" : "", e2 = !pw ? "비밀번호를 입력해 주십시오." : "", bad = !!fail
  const go = async (e) => { e.preventDefault(); if (pend) return; setTried(true); if (e1) return eR.current?.focus(); if (e2) return pR.current?.focus(); setPend(true); setFail(null); await wait(1000); setPend(false); if (pw === "secret12") { setTried(false); return K.notify("success", "로그인했습니다.") } const n = left > 1 ? left - 1 : 4; setLeft(n); setFail(`아이디 또는 비밀번호가 맞지 않습니다(남은 시도 ${n}번)`); setTimeout(() => eR.current?.focus(), 30) }
  return <div className="scr"><div className="in rvc-ctr"><section className="panel rvc-login" aria-labelledby="rvc-lg"><div><h4 id="rvc-lg" className="t">로그인</h4><p className="x">아이디와 비밀번호를 입력해 관리 화면에 들어갑니다.</p></div><form noValidate aria-busy={pend || undefined} aria-label="로그인" className="rvc-form" onSubmit={go}><div role="alert" className="rvc-live">{fail && <K.Al c="danger" t={fail} />}</div>
    <Fld label="아이디(이메일)" quiet type="email" autoComplete="username" isDisabled={pend} value={em} onChange={setEm} inputRef={eR} inp={{ placeholder: "name@example.com", "aria-invalid": bad || undefined, "data-invalid": bad || undefined }} err={tried && e1} /><Fld label="비밀번호" quiet isDisabled={pend} value={pw} onChange={setPw} err={tried && e2} className={bad ? "rvc-bad" : ""}><PwIn inputRef={pR} inp={{ autoComplete: "current-password", "aria-required": true, "aria-invalid": bad || undefined, disabled: pend }} /></Fld>
    <K.Ck isSelected={keep} onChange={setKeep} isDisabled={pend}>로그인 유지</K.Ck><Button type="submit" fullWidth isPending={pend}>{pend ? <Spinner size="sm" color="current" /> : <LogIn aria-hidden />}로그인</Button><p className="x rvc-cen">비밀번호를 잊었으면 최고 관리자에게 문의해 주십시오.</p></form></section></div></div>
}

export function PartC(p) {
  K = p
  const { S, G, Sw } = p
  return <><G t="되살림: 입력 · 검색 · 설정 · 로그인" /><div className="rvc">
    <S n="13r" t="필수 별표 · 저장 폼 · 첫 오류 칸으로"><SaveForm /></S>
    <S n="13r-2" t="칸 오류 안의 링크"><Taken /></S>
    <S n="13r-3" t="전화 칸"><Phone /></S>
    <S n="15r" t="금액 칸"><AmountDemo /></S>
    <S n="19r" t="검색 칸"><div className="rvc-two"><div className="col"><span className="x">기본</span><SearchDemo label="상품 검색" /></div><div className="col"><span className="x">종류 선택을 안에 넣은 것</span><SearchDemo label="상품 검색(종류 선택)" fields /></div></div></S>
    <S n="20r" t="파일 칸"><FileDemo /></S>
    <S n="20r-2" t="파일 단추(어드민)"><FileBtn title="공급가 일괄 변경" label="CSV 파일 업로드" accept=".csv,text/csv" ok={/\.csv$/i} notOk="CSV 파일(.csv)만 업로드할 수 있습니다. 엑셀에서 「CSV」로 저장해 주십시오." max={1048576} tooBig="파일이 1MB를 넘습니다. 나눠서 올려 주십시오." help=".csv · 1MB까지" hint={(f) => `선택한 파일: ${f.name}`} after={(n) => `${n}줄을 읽었습니다.`} /><FileBtn title="새 사업자등록증" req label="파일 선택" variant="outline" accept="image/jpeg,image/png,.jpg,.jpeg,.png" ok={/\.(jpe?g|png)$/i} notOk="JPG · PNG 사진만 올릴 수 있습니다. 사진 파일을 선택해 다시 올려 주십시오." max={4194304} tooBig="파일이 4MB를 넘습니다. 크기를 줄여 다시 올려 주십시오." help="JPG · PNG · 4MB까지" hint={(f) => `${f.name}(${bytes(f.size)})`} /></S>
    <S n="21r" t="주소 칸"><Address /></S>
    <S n="22r" t="은행 칸"><Bank /></S>
    <S n="28r" t="체크박스 묶음"><Checks /></S>
    <S n="29r" t="라디오 묶음"><Choice1 /></S>
    <S n="32r" t="검색 선택"><SearchSelectDemo /></S>
    <S n="53r" t="제자리 고치는 구역"><Account which={["m", "c"]} cards /></S>
    <S n="53r-2" t="비밀번호 구역(처음엔 접힘)"><div className="rvc-half"><Account which={["p"]} /></div></S>
    <S n="화면5r" t="설정(구역 카드 두 열)"><div className="scr"><div className="in sec"><h4 className="t">설정</h4><Account cards H4="h5" which={["m", "c", <section key="n" className="panel rvc-panel" aria-label="알림"><h5 className="s rvc-hd2">알림</h5><Sw defaultSelected>주문 상태가 바뀌면 메일로 받기</Sw><Sw>광고 메일 받기</Sw></section>, "p"]} /></div></div></S>
    <S n="화면6r" t="로그인 카드(어드민)"><Login /><span className="x">비밀번호에 secret12를 넣으면 들어가고, 그 밖은 실패로 보입니다.</span></S>
  </div></>
}
