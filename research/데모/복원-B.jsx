// 복원 B — 헤더 · 바 · 드로어 · 사이드바 · 현재 위치 · 화면 모드 · 페이지 번호 · 이탈 확인 · 맨 위로
// 화면 전체에 걸리는 것은 높이 정한 템플릿(Frame) 안의 스크롤 상자(.rvb-sc)에서 움직인다. 드로어는 템플릿 안에 그린다(UNSTABLE_portalContainer)
import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react"
import { AlertDialog, Breadcrumbs, Button, Disclosure, Drawer, Dropdown, Input, Label, Pagination, TextField, TextArea, useOverlayState } from "@heroui/react"
import { Tooltip as RacTooltip, TooltipTriggerStateContext } from "react-aria-components"
import { ArrowUp, Award, Building, ChartColumn, ChevronLeft, ChevronRight, ChevronUp, ClipboardList, ExternalLink, FileText, LayoutDashboard, Menu, Monitor, Moon, Package, PanelLeftClose, PanelLeftOpen, ReceiptText, Settings, ShoppingCart, Sun, UserCheck, UserRound, Wallet, Heart } from "lucide-react"

const no = (e) => e.preventDefault()
const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches

/* ── 화면 모드: 데모 상단 바의 테마 버튼을 눌러 실제로 바꾼다 ── */
const subTm = (cb) => { const m = new MutationObserver(cb); m.observe(document.documentElement, { attributes: true, attributeFilter: ["data-tm"] }); return () => m.disconnect() }
const readTm = () => document.documentElement.dataset.tm || "web-light"
let pref = "system"; const prefL = new Set()
const subPref = (cb) => { prefL.add(cb); return () => prefL.delete(cb) }
const sysDark = () => matchMedia("(prefers-color-scheme: dark)").matches
function setMode(next) {
  pref = next
  const dark = next === "system" ? sysDark() : next === "dark", name = (readTm().startsWith("admin") ? "어드민" : "웹") + (dark ? " 다크" : "")
  ;[...document.querySelectorAll(".bar button")].find((b) => b.textContent === name)?.click()
  prefL.forEach((l) => l())
}
function useMode() {
  const dark = useSyncExternalStore(subTm, readTm).endsWith("dark"), p = useSyncExternalStore(subPref, () => pref)
  return { dark, mode: p === "system" ? (sysDark() === dark ? "system" : dark ? "dark" : "light") : dark ? "dark" : "light" }
}

/* ── 템플릿: 바깥 상자(높이 · 넘침 가림) 안의 스크롤 상자. over = 스크롤되지 않는 레이어(떠 있는 것 · 드로어가 그려지는 영역) ── */
function Frame({ h, w, label, scRef, over, children, className = "", top }) {
  return <div className={"rvb-fr " + className} style={{ "--rvb-h": h + "px", maxWidth: w }}>{top}<div className="rvb-sc" ref={scRef} tabIndex={0} role="region" aria-label={label}>{children}</div>{over}</div>
}
const Goods = ({ won, n = 8 }) => { const L = [["이중골 택배 박스 A-12", 14500], ["친환경 완충재 벌집지 롤", 23900], ["불투명 폴리 봉투(대)", 9800], ["냉장 배송용 은박 보냉 박스", 31000]]; return <div className="cards cs-s">{Array.from({ length: n }, (_, i) => L[i % 4]).map(([t, v], i) => <a key={i} className="pcard" href="#n80r" onClick={no}><span className="ph"><Package aria-hidden /></span><span className="nm">{t}</span><span className="price">{won(v)}</span></a>)}</div> }

/* ── 80 고정 헤더: 64px 넘게 내리면 얇게, 8px 아래로 올라와야 되돌아온다 ── */
const SHRINK_AT = 64, GROW_AT = 8
function useShrink(sc) {
  const [scrolled, set] = useState(false), head = useRef(null)
  useEffect(() => {
    const el = sc.current; if (!el) return
    let on = false
    const up = () => { const next = on ? el.scrollTop > GROW_AT : el.scrollTop > SHRINK_AT; if (next !== on) { on = next; set(next) } }
    up(); el.addEventListener("scroll", up, { passive: true }); return () => el.removeEventListener("scroll", up)
  }, [sc])
  // 헤더 높이를 스크롤 상자에 적는다 — scroll-padding-top이 써서 Tab 포커스가 헤더 밑에 숨지 않는다
  useEffect(() => { const h = head.current, el = sc.current; if (!h || !el) return; const w = () => el.style.setProperty("--rvb-hh", h.offsetHeight + "px"); w(); const o = new ResizeObserver(w); o.observe(h); return () => o.disconnect() }, [sc])
  return [head, scrolled]
}
const NAV = ["상품", "견적", "주문", "공지"]
const Cnt = ({ n }) => n ? <span className="rvb-cnt" aria-hidden>{n > 99 ? "99+" : n}</span> : null
const Act = ({ I, t, n, wide }) => <a className={"rvb-ic" + (wide ? " rvb-wide" : "")} href="#n70r" onClick={no}><I aria-hidden /><span className="vh2">{t}{n ? ` ${n}개` : ""}</span><Cnt n={n} /></a>
const Logo = () => <a className="rvb-logo" href="#n80r" onClick={no}><Package aria-hidden />크리돔부</a>

/* 드로어 메뉴 — 항목 형태 하나(구분선 · 간격 0 · 올림 바탕). 안의 링크를 누르면 닫히고, 모드 항목은 연 채로 바뀐다 */
function DrawerNav({ host, cur, onGo }) {
  const s = useOverlayState(), { dark } = useMode()
  return <Drawer state={s}><Button variant="ghost" isIconOnly aria-label="메뉴 열기" className="rvb-mb"><Menu aria-hidden /></Button>
    <Drawer.Backdrop className="rvb-dw" UNSTABLE_portalContainer={host ?? undefined}><Drawer.Content placement="left"><Drawer.Dialog aria-label="메뉴"><Drawer.CloseTrigger aria-label="메뉴 닫기" /><Drawer.Header><Drawer.Heading>크리돔부</Drawer.Heading></Drawer.Header>
      <Drawer.Body onClick={(e) => { if (e.target.closest("a[href]")) s.close() }}>
        <nav aria-label="주 메뉴"><ul className="rvb-dl">{NAV.map((t) => <li key={t}><a className="rvb-row" href="#n80r-2" aria-current={t === cur ? "page" : undefined} onClick={(e) => { no(e); onGo(t) }}>{t}</a></li>)}</ul></nav>
        <div className="rvb-dl">{["견적함", "장바구니", "마이페이지", "고객센터"].map((t) => <a key={t} className="rvb-row" href="#n80r-2" onClick={(e) => { no(e); onGo(t) }}>{t}</a>)}<button type="button" className="rvb-row" onClick={() => setMode(dark ? "light" : "dark")}>{dark ? <Sun aria-hidden /> : <Moon aria-hidden />}{dark ? "라이트 모드로 변경" : "다크 모드로 변경"}</button></div>
      </Drawer.Body></Drawer.Dialog></Drawer.Content></Drawer.Backdrop></Drawer>
}
function Header({ sc, host, cur, onGo, cart = 3, quote = 1, account }) {
  const [head, scrolled] = useShrink(sc)
  return <header ref={head} className="rvb-hd" data-scrolled={scrolled ? "" : undefined}><div className="rvb-hdin"><span className="rvb-nar"><DrawerNav host={host} cur={cur} onGo={onGo} /></span><Logo />
    <nav className="rvb-nav rvb-wide" aria-label="주 메뉴">{NAV.map((t) => <a key={t} href="#n80r" aria-current={t === cur ? "page" : undefined} onClick={(e) => { no(e); onGo(t) }}><span className="rvb-bx" data-t={t}>{t}</span></a>)}</nav>
    <div className="rvb-acts"><Act I={Heart} t="찜한 상품" wide /><Act I={ReceiptText} t="견적함" n={quote} /><Act I={ShoppingCart} t="장바구니" n={cart} />{account}</div></div></header>
}
function WebFrame({ p, h, w, label, n, children, cart, quote, kind = "in" }) {
  const sc = useRef(null), [host, setHost] = useState(null), [cur, go] = useState("상품")
  return <Frame h={h} w={w} label={label} scRef={sc} over={<div ref={setHost} className="rvb-host" />}><Header sc={sc} host={host} cur={cur} onGo={go} cart={cart} quote={quote} account={<AccountMenu p={p} kind={kind} />} /><div className="rvb-pg0"><h4 className="s">{cur}</h4>{children ?? <Goods won={p.won} n={n} />}</div></Frame>
}

/* ── 62 계정 메뉴의 그룹 ── */
function AccountMenu({ p, kind = "in", label }) {
  const { dark } = useMode(), { Badge, notify } = p, who = kind === "guest" ? null : "나란상사 김민지 님", wait = kind === "wait"
  const links = !who ? ["로그인"] : wait ? ["마이페이지", "내 문의"] : ["마이페이지", "주문 내역", "견적 내역"], say = (t) => () => notify("success", t + " 화면으로 이동합니다.")
  return <Dropdown><Button variant={label ? "outline" : "ghost"} isIconOnly={!label} aria-label={who ? who + " 계정 메뉴" : "계정 메뉴"}><UserRound aria-hidden />{label}</Button>
    <Dropdown.Popover placement="bottom end" className="rvb-pop"><Dropdown.Menu aria-label="계정 메뉴" className="rvb-mn">
      <Dropdown.Section aria-label={who ?? "계정"} className="rvb-ms">{who && <Dropdown.Item id="who" isDisabled className="rvb-who" textValue={wait ? who + " 승인 대기" : who}><span className="rvb-whoin"><span>{who}</span>{wait && <Badge s="승인 대기" />}</span></Dropdown.Item>}{links.map((t) => <Dropdown.Item key={t} id={t} textValue={t} onAction={say(t)}>{t}</Dropdown.Item>)}</Dropdown.Section>
      <Dropdown.Section aria-label="고객센터" className="rvb-ms"><Dropdown.Item id="help" textValue="고객센터" onAction={say("고객센터")}>고객센터</Dropdown.Item></Dropdown.Section>
      <Dropdown.Section aria-label="화면 모드" className="rvb-ms"><Dropdown.Item id="mode" textValue={dark ? "라이트 모드" : "다크 모드"} onAction={() => setMode(dark ? "light" : "dark")}>{dark ? <Sun aria-hidden /> : <Moon aria-hidden />}{dark ? "라이트 모드" : "다크 모드"}</Dropdown.Item></Dropdown.Section>
      {who && <Dropdown.Section aria-label="로그아웃" className="rvb-ms"><Dropdown.Item id="out" textValue="로그아웃" onAction={() => notify("success", "로그아웃했습니다.")}>로그아웃</Dropdown.Item></Dropdown.Section>}
    </Dropdown.Menu></Dropdown.Popover></Dropdown>
}

/* ── 70 겹친 수 배지 ── */
function Badges({ p }) {
  const [n, set] = useState(3)
  return <><div className="row"><Button variant="outline" onPress={() => set(n + 1)}>장바구니에 담기</Button><Button variant="outline" onPress={() => set(n + 96)}>96개 담기</Button><Button variant="outline" onPress={() => set(0)}>장바구니 비우기</Button></div>
    <span className="x">넓은 너비: 찜한 상품 · 견적함 · 장바구니 · 계정</span><WebFrame p={p} h={120} label="넓은 너비 헤더" cart={n}><span className="x">화면 본문</span></WebFrame>
    <span className="x">좁은 너비(320): 견적함과 장바구니는 남고 찜한 상품은 접힙니다.</span><WebFrame p={p} h={120} w={320} label="좁은 너비 헤더" cart={n}><span className="x">화면 본문</span></WebFrame></>
}

/* ── 72 내비게이션 진행 바: 150ms 뒤 보임 · 15초 안에 옮겨지지 않으면 거둠 · 옮겨지면 바로 거둠 ── */
const DELAY = 150, GIVE_UP = 15000
function Progress() {
  const [go, setGo] = useState(null), [late, setLate] = useState(false), [pg, setPg] = useState("상품 목록")
  useEffect(() => {
    if (!go) return
    const T = [setTimeout(() => setLate(true), DELAY), setTimeout(() => setGo(null), GIVE_UP)]
    if (go.ms) T.push(setTimeout(() => { setPg(go.to); setGo(null) }, go.ms))
    return () => { T.forEach(clearTimeout); setLate(false) }
  }, [go])
  const moving = !!go && late
  return <Frame h={200} label="내비게이션 진행 바 템플릿" top={<><div role="status" className="vh2">{moving ? "페이지를 불러오는 중입니다" : ""}</div>{moving && <div className="rvb-np" aria-hidden><i /></div>}</>}><div className="rvb-pg0"><h4 className="s">{pg}</h4><div className="row"><Button variant="outline" onPress={() => setGo({ to: "주문 내역", ms: 100 })}>빠른 이동(0.1초)</Button><Button variant="outline" onPress={() => setGo({ to: "견적 내역", ms: 3000 })}>느린 이동(3초)</Button><Button variant="outline" onPress={() => setGo({})}>응답 없는 이동</Button></div><p className="x">0.15초 안에 옮겨지면 막대가 보이지 않습니다. 응답이 없으면 15초 뒤 거둡니다.</p></div></Frame>
}

/* ── 얇은 안내 밴드 ── */
function Band() {
  const [left, set] = useState(null), id = useId(), mm = left === null ? "--" : String(left).padStart(2, "0"), hint = "새 탭에서 열립니다. 체험 관리자 계정은 관리자 로그인 화면에 나옵니다."
  useEffect(() => { let t; const tick = () => { const n = new Date(); set(60 - n.getMinutes()); t = setTimeout(tick, 60000 - (n.getSeconds() * 1000 + n.getMilliseconds()) + 50) }; tick(); return () => clearTimeout(t) }, [])
  return <div className="rvb-bdw"><div className="rvb-bd" role="note" aria-label="데모 사이트 안내"><p><span className="rvb-nar">데모 · <span className="n">{mm}</span>분 뒤 처음 모습으로</span><span className="rvb-wide">데모 사이트입니다 · 매시 정각에 처음 모습으로 돌아갑니다 · <span className="n">{mm}</span>분 남음 · 메일은 보내지 않습니다</span></p><a href="#n55r" onClick={no} aria-describedby={id} title={hint}>관리자 화면 보기<ExternalLink aria-hidden /><span id={id} hidden>{hint}</span></a></div></div>
}

/* ── 11 화면 모드 메뉴 ── */
const MODES = [["system", "시스템 설정", Monitor], ["light", "라이트", Sun], ["dark", "다크", Moon]]
function ThemeMenu({ variant = "ghost" }) {
  const { mode } = useMode(), cur = MODES.find((m) => m[0] === mode), I = cur[2]
  return <Dropdown><Button variant={variant} isIconOnly aria-label={"화면 모드: " + cur[1]}><I aria-hidden /></Button><Dropdown.Popover placement="bottom end" className="rvb-pop"><Dropdown.Menu aria-label="화면 모드" className="rvb-mn" selectionMode="single" disallowEmptySelection selectedKeys={new Set([mode])} onSelectionChange={(k) => { const v = [...k][0]; if (v) setMode(v) }}>{MODES.map(([id, t, Ic]) => <Dropdown.Item key={id} id={id} textValue={t} className="rvb-mode"><Ic aria-hidden />{t}<Dropdown.ItemIndicator /></Dropdown.Item>)}</Dropdown.Menu></Dropdown.Popover></Dropdown>
}

/* ── 76 상단 바 세트와 현재 위치(마지막 항목 28자) ── */
const CRUMB_MAX = 28, clip = (t) => t.length > CRUMB_MAX ? t.slice(0, CRUMB_MAX) + "…" : t
const LONG = "온누리 농산물 영농조합법인 경기남부지점 제2물류센터 냉동 보관동"
function Crumbs({ list, onGo }) {
  return <nav className="rvb-cr" aria-label="현재 위치" onClickCapture={no}><Breadcrumbs aria-label="현재 위치">{list.map((t, i) => i === list.length - 1 ? <Breadcrumbs.Item key={i + t}><span className="rvb-tr">{clip(t)}</span></Breadcrumbs.Item> : <Breadcrumbs.Item key={i + t} href="#n76r" onPress={() => onGo?.(t, i)}>{t}</Breadcrumbs.Item>)}</Breadcrumbs></nav>
}
function TopbarDemo({ w, label }) {
  const [long, set] = useState(true), name = long ? LONG : "나란상사"
  return <Frame h={240} w={w} label={label}><div className="rvb-tb"><span className="rvb-nar"><Button variant="ghost" isIconOnly aria-label="메뉴 열기" className="rvb-mb"><Menu aria-hidden /></Button></span><span className="rvb-wide"><Button variant="ghost" isIconOnly aria-label="메뉴 접기" className="rvb-mb"><PanelLeftClose aria-hidden /></Button></span><Crumbs list={["홈", "거래처", name]} /><ThemeMenu /></div><div className="rvb-pg0"><h4 className="s">{name}</h4><div className="row"><Button variant="outline" onPress={() => set(!long)}>{long ? "짧은 이름 보기" : "긴 이름 보기"}</Button></div><p className="x">마지막 칸은 28자에서 줄고, 전체 이름은 화면 제목에 있습니다. 내려도 상단 바 높이는 그대로입니다.</p><div className="rvb-gap" /></div></Frame>
}

/* ── 81 사이드바 — 대런 어드민 그대로 ── */
const MENU = [{ items: [["대시보드", LayoutDashboard]] }, { t: "거래", items: [["견적", FileText], ["주문", ClipboardList], ["입금", Wallet]] }, { t: "거래처", items: [["가입 승인", UserCheck], ["거래처", Building], ["등급", Award]] }, { t: "상품", items: [["상품", Package, ["상품 목록", "상품 등록", "분류"]]] }, { t: "운영", items: [["통계", ChartColumn], ["운영 설정", Settings]] }]
let activeTip = null
function useRailTip() {
  const [isOpen, setOpen] = useState(false), [skip, setSkip] = useState(false), self = useRef(() => {})
  const show = () => { if (activeTip && activeTip !== self.current) activeTip(); activeTip = self.current; setSkip(false); setOpen(true) }, close = () => setOpen(false)
  useEffect(() => { const me = () => { setSkip(true); setOpen(false) }; self.current = me; return () => { if (activeTip === me) activeTip = null } }, [])
  return { state: { isOpen, open: show, close, shouldSkipAnimation: skip }, on: { onPointerEnter: (e) => { if (e.pointerType !== "touch") show() }, onPointerLeave: close, onFocus: (e) => { const el = e.currentTarget; if (el.matches(":focus-visible")) requestAnimationFrame(() => requestAnimationFrame(() => { if (document.activeElement === el) show() })) }, onBlur: close, onKeyDown: (e) => { if (e.key === "Escape") close() } } }
}
function NavLink({ t, I, rail, cur, onGo, to = t }) {
  const ref = useRef(null), tip = useRailTip()
  return <><a ref={ref} className="rvb-it" href="#n81r" aria-current={cur === to ? "page" : undefined} onClick={(e) => { no(e); onGo(to) }} {...(rail ? tip.on : {})}>{I && <I aria-hidden />}<span className={rail ? "vh2" : "rvb-tr"}>{t}</span></a>{rail && <TooltipTriggerStateContext.Provider value={tip.state}><RacTooltip triggerRef={ref} placement="end" offset={8} className="tooltip rvb-tip">{t}</RacTooltip></TooltipTriggerStateContext.Provider>}</>
}
function NavBranch({ t, I, kids, rail, cur, onGo }) {
  const inside = kids.includes(cur), [open, setOpen] = useState(inside)
  if (rail) return <NavLink t={t} I={I} rail cur={inside ? kids[0] : cur} to={kids[0]} onGo={onGo} />
  return <Disclosure isExpanded={open || inside} onExpandedChange={setOpen} className="rvb-br"><Disclosure.Heading level={5}><Disclosure.Trigger className="rvb-it" aria-current={inside ? "true" : undefined}><I aria-hidden /><span className="rvb-tr">{t}</span><ChevronRight aria-hidden className="rvb-chv" /></Disclosure.Trigger></Disclosure.Heading><Disclosure.Content><ul className="rvb-sub">{kids.map((k) => <li key={k}><NavLink t={k} cur={cur} onGo={onGo} /></li>)}</ul></Disclosure.Content></Disclosure>
}
function UserMenu({ rail, notify }) {
  return <Dropdown><Dropdown.Trigger className="rvb-um"><span className="vh2">사용자 메뉴: </span><span className="ava rvb-av" aria-hidden>김</span><span className={rail ? "vh2" : "rvb-un"}><b className="rvb-tr">김민지</b><span className="x rvb-tr">최고 관리자 · manager@example.com</span></span>{!rail && <ChevronUp aria-hidden />}</Dropdown.Trigger><Dropdown.Popover placement="top start" className="rvb-pop"><Dropdown.Menu aria-label="사용자 메뉴" className="rvb-mn"><Dropdown.Item id="me" textValue="내 계정" onAction={() => notify("success", "내 계정 화면으로 이동합니다.")}>내 계정</Dropdown.Item><Dropdown.Item id="out" textValue="로그아웃" className="rvb-dg" onAction={() => notify("success", "로그아웃했습니다.")}>로그아웃</Dropdown.Item></Dropdown.Menu></Dropdown.Popover></Dropdown>
}
function SidePanel({ rail = false, fill, cur, onGo, notify }) {
  return <div className="rvb-sp" data-rail={rail ? "" : undefined} data-fill={fill ? "" : undefined}><div className="rvb-lg"><i aria-hidden /><a href="#n81r" onClick={(e) => { no(e); onGo("대시보드") }} className={rail ? "vh2" : ""}>크리돔부 어드민</a></div>
    <nav aria-label="주 메뉴" className="rvb-sn">{MENU.map((g, i) => <div key={i} className="rvb-gr">{g.t && <h4 className={rail ? "vh2" : "rvb-gt"}>{g.t}</h4>}<ul>{g.items.map(([t, I, kids]) => <li key={t}>{kids ? <NavBranch t={t} I={I} kids={kids} rail={rail} cur={cur} onGo={onGo} /> : <NavLink t={t} I={I} rail={rail} cur={cur} onGo={onGo} />}</li>)}</ul></div>)}</nav>
    <div className="rvb-ft"><UserMenu rail={rail} notify={notify} /></div></div>
}
function AdminShell({ p, h = 560, w, label }) {
  const [rail, setRail] = useState(false), [cur, setCur] = useState("주문"), [det, setDet] = useState(null), [host, setHost] = useState(null), s = useOverlayState(), id = useId()
  const go = (t) => { setCur(t); setDet(null) }, g = MENU.find((x) => x.items.some(([t, , k]) => t === cur || k?.includes(cur))), list = ["홈", ...(g?.t && g.t !== cur ? [g.t] : []), ...(cur === "대시보드" ? [] : [cur]), ...(det ? [det] : [])], Ic = rail ? PanelLeftOpen : PanelLeftClose
  return <div className="rvb-fr rvb-sh" style={{ "--rvb-h": h + "px", maxWidth: w }}><aside id={id} className="rvb-as" data-rail={rail ? "" : undefined} aria-label={label + " 사이드바"}><SidePanel rail={rail} cur={cur} onGo={go} notify={p.notify} /></aside>
    <div className="rvb-sc" tabIndex={0} role="region" aria-label={label}><div className="rvb-tb"><span className="rvb-nar"><Drawer state={s}><Button variant="ghost" isIconOnly aria-label="메뉴 열기" className="rvb-mb"><Menu aria-hidden /></Button><Drawer.Backdrop className="rvb-dw rvb-dwa" UNSTABLE_portalContainer={host ?? undefined}><Drawer.Content placement="left"><Drawer.Dialog aria-label="메뉴"><Drawer.CloseTrigger aria-label="메뉴 닫기" /><SidePanel fill cur={cur} onGo={(t) => { go(t); s.close() }} notify={p.notify} /></Drawer.Dialog></Drawer.Content></Drawer.Backdrop></Drawer></span>
      <span className="rvb-wide"><Button variant="ghost" isIconOnly className="rvb-mb" aria-label={rail ? "메뉴 펼치기" : "메뉴 접기"} aria-expanded={!rail} aria-controls={id} onPress={() => setRail(!rail)}><Ic aria-hidden /></Button></span><Crumbs list={list} onGo={(t, i) => (i === 0 ? go("대시보드") : det && t === cur && setDet(null))} /><ThemeMenu /></div>
      <div className="rvb-pg0"><h4 className="s">{det ?? cur}</h4><p className="x">거래처 이름을 누르면 상세로 가고, 현재 위치의 마지막 칸이 28자에서 줄어듭니다.</p><div className="rows">{["나란상사", LONG].map((t) => <div key={t}><a className="lnk" href="#n81r" onClick={(e) => { no(e); setCur("거래처"); setDet(t) }}>{t}</a></div>)}</div></div></div>
    <div ref={setHost} className="rvb-host" /></div>
}

/* ── 41 페이지 번호 ── */
function pageWindow(page, count, siblings = 1) {
  const keep = new Set([1, count]); for (let q = page - siblings; q <= page + siblings; q++) if (q >= 1 && q <= count) keep.add(q)
  const out = []; [...keep].sort((a, b) => a - b).forEach((q, i, A) => { const v = A[i - 1]; if (i && q - v === 2) out.push(q - 1); else if (i && q - v > 2) out.push("gap" + q); out.push(q) }); return out
}
function PageLinks({ page, size = 6, total, label, onGo, unit = "개" }) {
  const count = Math.max(1, Math.ceil(total / size)), at = Math.min(page, count), over = page > count, nav = useRef(null)
  // 「이전」 · 「다음」을 눌러 그 링크가 사라지면(끝 페이지) 포커스를 지금 페이지로
  useEffect(() => { const n = nav.current; if (n?.dataset.keep) { delete n.dataset.keep; if (!n.contains(document.activeElement)) [...n.querySelectorAll("[data-cur]")].find((x) => x.offsetParent)?.focus() } }, [page])
  if (count <= 1) return null
  const a = (q, c, x = {}) => <a className="rvb-pl" href={"?page=" + q} onClick={(e) => { if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; no(e); nav.current.dataset.keep = "1"; onGo(q) }} {...x}>{c}</a>
  const pv = <><ChevronLeft aria-hidden />이전</>, nx = <>다음<ChevronRight aria-hidden /></>, sr = <span className="vh2"> 페이지</span>
  const prev = page > 1 ? a(Math.min(page - 1, count), <>{pv}{sr}</>) : <span aria-hidden className="rvb-pl rvb-off">{pv}</span>, next = page < count ? a(page + 1, <>{nx}{sr}</>) : <span aria-hidden className="rvb-pl rvb-off">{nx}</span>
  return <div className="rvb-pw" ref={nav}><Pagination aria-label={label} className="rvb-pgn"><Pagination.Summary className="n">{over ? `없는 페이지 · 전체 ${total.toLocaleString()}${unit}` : `${(page - 1) * size + 1}-${Math.min(page * size, total)} / ${total.toLocaleString()}${unit}`}</Pagination.Summary>
    <Pagination.Content className="rvb-nar"><Pagination.Item>{prev}</Pagination.Item><Pagination.Item><span className="rvb-pl rvb-now n" data-cur="" tabIndex={-1}><span className="vh2">전체 {count}페이지 중 </span>{over ? at : page}<span aria-hidden> / {count}</span><span className="vh2">페이지</span></span></Pagination.Item><Pagination.Item>{next}</Pagination.Item></Pagination.Content>
    <Pagination.Content className="rvb-wide"><Pagination.Item>{prev}</Pagination.Item>{pageWindow(at, count).map((q) => <Pagination.Item key={q}>{typeof q === "string" ? <span className="rvb-pl rvb-el" aria-hidden>…</span> : a(q, <span className="n">{q}</span>, { "aria-label": q + " 페이지", "aria-current": q === page ? "page" : undefined, "data-cur": q === page ? "" : undefined })}</Pagination.Item>)}<Pagination.Item>{next}</Pagination.Item></Pagination.Content></Pagination></div>
}
const rowsOf = (page, size, total) => Array.from({ length: Math.max(0, Math.min(size, total - (page - 1) * size)) }, (_, i) => total - (page - 1) * size - i)
const OrderTable = ({ p, page, size, r }) => <div className="scr2" ref={r}><table className="ct"><thead><tr><th>주문 번호</th><th>금액</th></tr></thead><tbody>{rowsOf(page, size, 60).map((n) => <tr key={n}><td className="n nw">OR-1124-{String(n).padStart(2, "0")}</td><td className="n">{p.won(n * 12500)}</td></tr>)}</tbody></table></div>
function PagesFrame({ p }) {
  const [page, set] = useState(1), sc = useRef(null), tb = useRef(null)
  // 표 맨 위가 이미 보이면 그대로, 위로 올라가 있을 때만 표 맨 위로
  const go = (q) => { set(q); const s = sc.current, d = tb.current.getBoundingClientRect().top - s.getBoundingClientRect().top; if (d < 0) s.scrollTop += d }
  return <Frame h={320} w={720} label="주문 내역 템플릿" scRef={sc}><div className="rvb-pg0"><h4 className="s">주문 내역</h4><OrderTable p={p} page={page} size={12} r={tb} /><PageLinks page={page} size={12} total={60} label="주문 내역 페이지 이동" onGo={go} /></div></Frame>
}
function Pages({ p }) {
  const [page, set] = useState(3)
  return <><span className="x">넓은 너비</span><PageLinks page={page} total={60} label="넓은 너비 페이지 이동" onGo={set} /><span className="x">좁은 너비(360)</span><div style={{ maxWidth: 360, width: "100%" }}><PageLinks page={page} total={60} label="좁은 너비 페이지 이동" onGo={set} /></div><span className="x">없는 페이지(주소에 99를 친 때)</span><PageLinks page={99} total={60} label="없는 페이지의 페이지 이동" onGo={set} /><span className="x">목록 아래에서 넘기면 표 맨 위로 올라갑니다. 템플릿 안을 끝까지 내려 보십시오.</span><PagesFrame p={p} /><span className="x">5개라 한 페이지면 아래에 아무것도 그리지 않습니다.</span><PageLinks page={1} total={5} label="한 페이지" onGo={set} /></>
}

/* ── 61 이탈 확인 ── */
const INIT = { name: "김민지", memo: "" }
function Leave({ p }) {
  const { Bang } = p, [v, setV] = useState(INIT), [base, setBase] = useState(INIT), [pg, setPg] = useState("배송지 수정"), [ask, setAsk] = useState(null), dirty = pg === "배송지 수정" && (v.name !== base.name || v.memo !== base.memo), opener = useRef(null)
  useEffect(() => { if (!dirty) return; const h = (e) => e.preventDefault(); addEventListener("beforeunload", h); return () => removeEventListener("beforeunload", h) }, [dirty])
  const go = (t) => { setAsk(null); setV(base); setPg(t) }
  // 링크를 잡기 단계에서 먼저 본다 — 새 탭(보조 키 · 가운데 버튼 · target) · 내려받기는 묻지 않는다
  const onClickCapture = (e) => {
    const a = e.target.closest("a[href]"); if (!a) return
    if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || (a.target && a.target !== "_self") || a.hasAttribute("download")) return
    no(e); const to = a.dataset.to; if (to === pg) return
    if (dirty) { opener.current = a; setAsk(to) } else setPg(to)
  }
  const close = (open) => { if (open) return; setAsk(null); let n = 0; requestAnimationFrame(function t() { if (document.querySelector(".rvb-lv") && n++ < 60) return requestAnimationFrame(t); if (opener.current?.isConnected) opener.current.focus() }) }
  return <><div onClickCapture={onClickCapture}><Frame h={400} w={560} label="이탈 확인 템플릿"><nav className="rvb-nav rvb-tabs" aria-label="화면 이동">{["배송지 수정", "상품 목록", "주문 내역"].map((t) => <a key={t} href={"#" + encodeURIComponent(t)} data-to={t} aria-current={t === pg ? "page" : undefined}><span className="rvb-bx" data-t={t}>{t}</span></a>)}</nav>
    <div className="rvb-pg0"><h4 className="s">{pg}</h4>{pg === "배송지 수정" ? <form className="col" onSubmit={(e) => { no(e); setBase(v); p.notify("success", "저장했습니다.") }}><TextField value={v.name} onChange={(x) => setV({ ...v, name: x })}><Label>받는 분</Label><Input /></TextField><TextField value={v.memo} onChange={(x) => setV({ ...v, memo: x })}><Label>요청 사항</Label><TextArea /></TextField><div className="btw"><span className="x">{dirty ? "저장하지 않은 내용이 있습니다." : "바뀐 내용이 없습니다."}</span><Button type="submit">저장</Button></div></form> : <><p className="x">다른 화면입니다.</p><a className="lnk" href="#form" data-to="배송지 수정">배송지 수정으로 가기</a></>}</div></Frame></div>
    <AlertDialog isOpen={ask !== null} onOpenChange={close}><AlertDialog.Backdrop className="rvb-lv" isDismissable={false} isKeyboardDismissDisabled><AlertDialog.Container><AlertDialog.Dialog><AlertDialog.Header><span className="rvb-wi"><Bang size={20} /></span><AlertDialog.Heading>이 화면을 떠나시겠습니까?</AlertDialog.Heading></AlertDialog.Header><AlertDialog.Body>입력한 내용이 사라집니다.</AlertDialog.Body><AlertDialog.Footer><Button slot="close" variant="outline">계속 입력</Button><Button onPress={() => go(ask)}>떠나기</Button></AlertDialog.Footer></AlertDialog.Dialog></AlertDialog.Container></AlertDialog.Backdrop></AlertDialog></>
}

/* ── 10 맨 위로 ── */
const GAP = 16, SETTLE = 200, KEYS = new Set(["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End"])
function ToTop({ p }) {
  const { Sw } = p, sc = useRef(null), main = useRef(null), box = useRef(null), bar = useRef(null), going = useRef(null), [shown, setShown] = useState(false), [bottom, setBottom] = useState(GAP), [fix, setFix] = useState(false)
  useEffect(() => {
    const el = sc.current; let settle
    const up = () => setShown(el.scrollTop > el.clientHeight || going.current !== null)
    const onS = () => { const g = going.current; if (g && el.scrollTop <= 0) going.current = null; else if (g) { clearTimeout(settle); settle = setTimeout(() => { if (going.current !== g) return; if (el.scrollTop > 0 && g.n < 2) { g.n++; el.scrollTo({ top: 0 }) } else going.current = null; up() }, SETTLE) } up() }
    const take = (e) => { if (!going.current || (e.key && !KEYS.has(e.key))) return; going.current = null; up() }
    up(); el.addEventListener("scroll", onS, { passive: true }); const L = ["wheel", "touchstart", "keydown"]; L.forEach((k) => el.addEventListener(k, take, { passive: true })); const ro = new ResizeObserver(up); ro.observe(el)
    return () => { clearTimeout(settle); el.removeEventListener("scroll", onS); L.forEach((k) => el.removeEventListener(k, take)); ro.disconnect() }
  }, [])
  // 같은 세로 열에 떠 있는 것(data-float-avoid)의 위로 비킨다
  useEffect(() => {
    if (!shown) return
    const m = () => { const b = box.current, f = b?.parentElement; if (!b) return; const R = f.getBoundingClientRect(), r0 = b.getBoundingClientRect(); let next = GAP; f.querySelectorAll("[data-float-avoid]").forEach((a) => { const r = a.getBoundingClientRect(); if (r.height && r.right > r0.left && r.left < r0.right) next = Math.max(next, R.bottom - r.top + GAP / 2) }); setBottom(Math.round(next)) }
    m(); const ro = new ResizeObserver(m); if (bar.current) ro.observe(bar.current); return () => ro.disconnect()
  }, [shown, fix])
  useEffect(() => { const el = sc.current, b = box.current; el.style.setProperty("--rvb-reach", (shown && b ? bottom + b.offsetHeight + GAP / 2 : fix && bar.current ? bar.current.offsetHeight + GAP / 2 : 0) + "px") }, [shown, bottom, fix])
  const go = () => { going.current = { n: 0 }; sc.current.scrollTo({ top: 0, behavior: reduced() ? "auto" : "smooth" }); main.current?.focus({ preventScroll: true }) }
  return <><Sw isSelected={fix} onChange={setFix}>아래 고정 막대 보이기</Sw><Frame h={360} w={560} label="맨 위로 템플릿" scRef={sc} className="rvb-tt" over={<>{fix && <div className="sbar rvb-fx" data-float-avoid ref={bar}><span className="sum"><span className="x">합계</span><b className="n">1,284,500원</b></span><Button>장바구니 담기</Button></div>}{shown && <div ref={box} className="rvb-up" style={{ bottom }}><Button isIconOnly variant="outline" aria-label="맨 위로" className="up" onPress={go}><ArrowUp /></Button></div>}</>}><div className="rvb-pg0 rvb-mainx" ref={main} tabIndex={-1} role="group" aria-label="본문"><h4 className="s">상품 목록</h4><p className="x">한 화면 넘게 내리면 오른쪽 아래에 버튼이 보입니다.</p><Goods won={p.won} n={20} /></div></Frame></>
}

export function PartB(p) {
  const { S, G } = p
  return <><G t="복원: 이동과 템플릿" />
    <S n="80r" t="헤더 얇아짐"><span className="x">템플릿 안을 내려 보십시오. 64px을 넘으면 얇아지고 8px 안으로 올라오면 되돌아옵니다. 아래 선은 내린 때만 보입니다.</span><WebFrame p={p} h={360} label="헤더 얇아짐 템플릿" n={12} /></S>
    <S n="80r-2" t="드로어 메뉴"><span className="x">왼쪽 위 메뉴 버튼을 누르면 템플릿 안에서 드로어가 열립니다.</span><WebFrame p={p} h={560} w={360} label="드로어 메뉴 템플릿" n={6} /></S>
    <S n="62r" t="계정 메뉴의 묶음"><div className="row"><AccountMenu p={p} label="로그인" /><AccountMenu p={p} kind="wait" label="승인 대기" /><AccountMenu p={p} kind="guest" label="손님" /></div></S>
    <S n="70r" t="헤더 아이콘과 겹친 수 배지"><Badges p={p} /></S>
    <S n="72r" t="내비게이션 진행 바"><Progress /></S>
    <S n="55r" t="얇은 안내 밴드"><span className="x">넓은 너비</span><Band /><span className="x">좁은 너비(320)</span><div style={{ maxWidth: 320, width: "100%" }}><Band /></div></S>
    <S n="81r" t="사이드바"><span className="x">상단 바의 버튼으로 72까지 접습니다. 좁은 너비에서는 메뉴 버튼이 드로어를 엽니다.</span><AdminShell p={p} label="어드민 넓은 템플릿" h={640} /><span className="x">좁은 너비(360)</span><AdminShell p={p} label="어드민 좁은 템플릿" w={360} h={640} /></S>
    <S n="76r" t="상단 바와 현재 위치"><TopbarDemo label="상단 바 넓은 템플릿" /><span className="x">좁은 너비(360)</span><TopbarDemo w={360} label="상단 바 좁은 템플릿" /></S>
    <S n="11r" t="화면 모드 메뉴"><div className="row"><ThemeMenu variant="outline" /><span className="x">고르면 데모 전체의 모드가 바뀝니다.</span></div></S>
    <S n="41r" t="페이지 번호"><Pages p={p} /></S>
    <S n="61r" t="이탈 확인"><span className="x">칸을 바꾼 뒤 위의 다른 화면 링크를 누르면 창이 뜹니다. 바꾸지 않았거나 저장했으면 바로 이동합니다.</span><Leave p={p} /></S>
    <S n="10r" t="맨 위로"><ToTop p={p} /></S>
  </>
}
