// 되살림 D — 목록 판 · 표 · 숫자 타일 · 매출 · 막대 차트 · 옆칸 · 상세와 등록 · 파일 값 · 확인 창 · 공지 접기 · FAQ · 카드 줄 · 통계 · 오류 · 링크 · 이름과 값
import { useEffect, useId, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react"
import * as H from "@heroui/react"
import { clearAnnouncer } from "react-aria/private/live-announcer/LiveAnnouncer"
import { parseDate } from "@internationalized/date"
import { CreditCard, ArrowLeft, ArrowRight, ArrowUpDown, ChevronDown, ChevronLeft, ChevronRight, ChevronsUpDown, CirclePlus, Download, Ellipsis, ExternalLink, FileText, RotateCw, Search, X } from "lucide-react"
const { AlertDialog, Button, Chip, DateField, Disclosure, Dropdown, Input, Label, ListBox, Popover, ScrollShadow, Spinner, Table, Tag, TagGroup, TextField, FieldError } = H
const no = (e) => e.preventDefault()
const num = (n) => n.toLocaleString("ko-KR")
const won = (n) => num(n) + "원"
const TODAY = "2026-11-25"

/* ── 자료 ── */
const CO = ["나란상사", "한빛식품", "가온물류 남동센터", "도담문구", "온누리 농산물 영농조합법인 경기남부지점"]
const PM = ["무통장 입금", "카드", "월말 청구"]
const SS = ["승인 대기", "출고 준비", "배송 중", "배송 완료", "취소"]
const GOODS = ["이중골 택배 박스 A-12", "냉장 배송용 은박 보냉 박스", "불투명 폴리 봉투(대)", "크라프트 쇼핑백 무지(중)", "감열 라벨지 100×150"]
const ORD = Array.from({ length: 23 }, (_, i) => ({ id: `OR-11${24 - Math.floor(i / 2)}-0${(i % 2) + 1}`, co: CO[(i * 2 + (i % 3)) % 5], pm: PM[(i * 5) % 3], st: SS[(i * 3 + (i % 4)) % 5], goods: GOODS[i % 5], amt: 87000 + ((i * 7919) % 97) * 13500, day: `2026-11-${String(24 - Math.floor(i / 2)).padStart(2, "0")}` }))
const SORTS = [["-day", "최근 주문순"], ["day", "오래된 주문순"], ["-amt", "금액 높은순"], ["amt", "금액 낮은순"]]
const PERIOD = [["1", "오늘"], ["7", "최근 7일"], ["30", "최근 30일"]]

/* ── 공용 ── */
/** 글 링크(75) — 본문 크기(촘촘 14) · 600 · 밑줄 띄움. 인쇄에서는 글로 */
const TL = ({ children, className = "", onClick, ...r }) => <a href="#n75r" {...r} className={"rvd-tl " + className} onClick={(e) => { e.preventDefault(); onClick?.(e) }}>{children}</a>
/** 이름 칸 링크 — 한 줄 말줄임 + title · 옅은 밑줄 */
const CellLink = ({ children, onOpen, className = "", ...r }) => <a href="#n39r" title={children} {...r} className={"rvd-cl " + className} onClick={(e) => { e.preventDefault(); onOpen?.(children) }}>{children}</a>
/** 이름 - 값(44): 이름 칸은 가장 긴 이름에 맞춤 */
const KVd = ({ d, className = "" }) => <dl className={"kv rvd-kv " + className}>{d.flatMap(([k, v]) => [<dt key={k}>{k}</dt>, <dd key={k + "v"}>{v ?? "—"}</dd>])}</dl>
const Cond = ({ label, items, value, onChange }) => <div role="radiogroup" aria-label={label} className="seg">{items.map(([id, t], i) => <button key={id} type="button" role="radio" aria-checked={value === id} tabIndex={value === id ? 0 : -1} onClick={() => onChange(id)} onKeyDown={(e) => { const k = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!k) return; e.preventDefault(); const j = (i + k + items.length) % items.length; onChange(items[j][0]); e.currentTarget.parentElement.children[j].focus() }}>{t}</button>)}</div>
/** 열린 메뉴가 다 닫힌 뒤에 */
function afterMenusClose(fn) { let n = 0; requestAnimationFrame(function t() { if (!document.querySelector('[role="menu"]') || n++ > 20) fn(); else requestAnimationFrame(t) }) }
/** 확인 창이 다 닫힌 뒤 연 자리로 초점 */
function refocusAfterDialog(el) { let n = 0; requestAnimationFrame(function t() { if (document.querySelector('[role="alertdialog"]:not(.toast-region *)') && n++ < 60) return void requestAnimationFrame(t); if (el?.isConnected) { el.focus(); requestAnimationFrame(() => { if (document.activeElement !== el) el.focus() }) } }) }
function ClearAnnouncer() { useEffect(() => () => clearAnnouncer("assertive"), []); return null }

/* ── 56 확인 창 ── */
function Confirm({ p, trigger, isOpen, onOpenChange, opener, title, body, notes, icon = "danger", action, pendingLabel = "처리 중", tone = "danger", onConfirm, busyNote, onAbort, error }) {
  const [busy, setBusy] = useState(false), ac = useRef(null), was = useRef(isOpen)
  useEffect(() => { if (was.current && isOpen === false && opener) refocusAfterDialog(opener); was.current = isOpen }, [isOpen, opener])
  const I = icon === "danger" || icon === "warning" ? p.Bang : icon === "success" ? p.Ok : p.Inf
  return <AlertDialog {...(isOpen !== undefined ? { isOpen, onOpenChange: (v) => { if (!busy) onOpenChange?.(v) } } : {})}>{trigger}
    <AlertDialog.Backdrop isDismissable={false} isKeyboardDismissDisabled={busy}><AlertDialog.Container placement="center"><AlertDialog.Dialog className="rvd-dlg">{({ close }) => <>
      <ClearAnnouncer />
      <AlertDialog.CloseTrigger aria-label="창 닫기" isDisabled={busy} className="rvd-x" />
      <AlertDialog.Header className="rvd-dh">{icon && <span className={"rvd-ic " + icon}><I size={20} /></span>}<AlertDialog.Heading>{title}</AlertDialog.Heading></AlertDialog.Header>
      <AlertDialog.Body className="rvd-db">{body}{notes && <ul className="rvd-notes">{notes.map((t) => <li key={t}>{t}</li>)}</ul>}
        {busyNote && <p role="status" className="rvd-busy">{busy ? busyNote : ""}</p>}
        {error && !busy && <div role="alert" style={{ marginTop: "var(--k)" }}><p.Al c="danger" t={error} /></div>}</AlertDialog.Body>
      <AlertDialog.Footer>
        {busy && onAbort ? <Button variant="outline" onPress={() => ac.current?.abort()}><p.Keep i={1} of={["닫기", "중단"]} /></Button> : <Button slot="close" variant="outline" isDisabled={busy}><p.Keep i={0} of={["닫기", "중단"]} /></Button>}
        <Button variant={tone} isPending={busy} onPress={async () => { if (busy) return; setBusy(true); ac.current = new AbortController(); const s = ac.current.signal; try { await onConfirm?.(s); setBusy(false); close(); onOpenChange?.(false); if (s.aborted) onAbort?.() } catch { setBusy(false) } }}><p.Keep i={busy ? 1 : 0} of={[action, <><Spinner aria-hidden size="sm" color="current" />{pendingLabel}</>]} /></Button>
      </AlertDialog.Footer></>}</AlertDialog.Dialog></AlertDialog.Container></AlertDialog.Backdrop></AlertDialog>
}
const wait = (ms, s) => new Promise((r) => { const t = setTimeout(r, ms); s?.addEventListener("abort", () => { clearTimeout(t); r() }) })

/* ── 도구 줄 ── */
function SearchIn({ label, value, onApply, ph }) {
  const [text, set] = useState(value), ref = useRef(null), t = useRef(0), last = useRef(value)
  useEffect(() => { last.current = value; if (document.activeElement !== ref.current) set(value) }, [value])
  useEffect(() => () => clearTimeout(t.current), [])
  const go = (v) => { clearTimeout(t.current); v = v.trim(); if (v !== last.current) { last.current = v; onApply(v) } }
  const later = (v) => { clearTimeout(t.current); t.current = setTimeout(() => go(v), 300) }
  return <div className="sin rvd-q"><button type="button" className="sin-b" aria-label={label + " 실행"} onClick={() => go(text)}><Search size={16} aria-hidden /></button><input ref={ref} aria-label={label} placeholder={ph} value={text} onChange={(e) => { set(e.target.value); later(e.target.value) }} onCompositionEnd={(e) => later(e.currentTarget.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.nativeEvent.isComposing) go(text); if (e.key === "Escape" && text) { set(""); go("") } }} /><button type="button" className="sin-b" aria-label="검색어 지우기" style={{ visibility: text ? "visible" : "hidden" }} onClick={() => { set(""); go(""); ref.current?.focus() }}><X size={16} aria-hidden /></button></div>
}
function Pick({ p, label, value, options, onChange, none = "전체", clearable = true, btnRef }) {
  const [open, set] = useState(false), k = options.findIndex((o) => o[0] === value)
  const pick = (v) => { set(false); onChange(v) }
  return <Popover isOpen={open} onOpenChange={set}>
    <Button ref={btnRef} variant="outline" className="rvd-fb"><CirclePlus aria-hidden />{label}{k >= 0 && <><span aria-hidden className="rvd-vr" /><span className="rvd-fv" data-on="">{options[k][1]}</span></>}</Button>
    <Popover.Content placement="bottom start" className="rvd-pop"><Popover.Dialog aria-label={label + " 필터"} className="rvd-popd">
      <ListBox aria-label={label} selectionMode="single" escapeKeyBehavior="none" selectedKeys={k >= 0 ? new Set([value]) : new Set()} onSelectionChange={(s) => { if (s !== "all") pick([...s].map(String)[0] ?? (clearable ? "" : value)) }}>{options.map(([id, t]) => <ListBox.Item key={id} id={id} textValue={t}>{t}<ListBox.ItemIndicator /></ListBox.Item>)}</ListBox>
      {clearable && k >= 0 && <button type="button" className="rvd-off" onClick={() => pick("")}>{label} 필터 해제</button>}
    </Popover.Dialog></Popover.Content></Popover>
}
function SortMenu({ p, value, options, onChange }) {
  const i = options.findIndex((o) => o[0] === value)
  return <Dropdown><Button variant="outline" className="rvd-sort"><ArrowUpDown aria-hidden />{options[i]?.[1]}<span className="vh2"> — 정렬 변경</span></Button><Dropdown.Popover placement="bottom end"><Dropdown.Menu aria-label="정렬" selectionMode="single" disallowEmptySelection selectedKeys={new Set([value])} onSelectionChange={(s) => { const n = String([...s][0]); if (s !== "all" && s.size && n !== value) onChange(n) }}>{options.map(([id, t]) => <Dropdown.Item key={id} id={id} textValue={t}>{t}<Dropdown.ItemIndicator /></Dropdown.Item>)}</Dropdown.Menu></Dropdown.Popover></Dropdown>
}
function FilterChips({ conds, total, all, onRemove, onClear }) {
  const box = useRef(null)
  return <div className="rvd-cond" ref={box}>{conds.length > 0 && <><TagGroup aria-label="적용된 필터" className="rvd-tags" onRemove={(k) => { onRemove([...k].map(String)); requestAnimationFrame(() => requestAnimationFrame(() => { if (document.activeElement === document.body) (box.current?.querySelector('[role="row"]') ?? box.current?.closest(".rvd-list")?.querySelector("input"))?.focus({ preventScroll: true }) })) }}><Label className="x">적용된 필터</Label><TagGroup.List items={conds}>{(c) => <Tag id={c.key} textValue={c.label}>{c.label}<Tag.RemoveButton aria-label={c.label + " 필터 해제"}><X aria-hidden /></Tag.RemoveButton></Tag>}</TagGroup.List></TagGroup><button type="button" className="fchip clear rvd-np" onClick={(e) => { const r = e.currentTarget.closest(".rvd-list"); onClear(); requestAnimationFrame(() => r?.querySelector("input")?.focus({ preventScroll: true })) }}>필터 초기화</button></>}
    <p role="status" aria-live="polite" className="x n rvd-total">{conds.length ? <>결과 <b>{num(total)}</b>건 / 전체 {num(all)}건</> : <>전체 <b>{num(all)}</b>건</>}</p></div>
}
function Pager({ page, size, total, onPage }) {
  const mark = useRef(null), n = Math.max(1, Math.ceil(total / size))
  const go = (k) => (e) => { e.preventDefault(); onPage(k); const t = mark.current?.closest(".rvd-list")?.querySelector(".rvd-tb,.rvd-ls"); if (t && t.getBoundingClientRect().top < 64) scrollTo({ top: scrollY + t.getBoundingClientRect().top - 72 }) }
  const side = (to, I, t) => <a href="#n화면2r" aria-label={t} className={to < 1 || to > n ? "rvd-hide" : ""} onClick={go(to)}><I size={16} aria-hidden /></a>
  return <div className="rvd-pg rvd-np" ref={mark}><span className="x n">{total ? `${(page - 1) * size + 1}-${Math.min(page * size, total)} / ${num(total)}건` : "0건"}</span><nav className="pg" aria-label="페이지 이동">{side(page - 1, ChevronLeft, "이전 페이지")}{Array.from({ length: n }, (_, i) => <a key={i} href="#n화면2r" aria-label={`${i + 1} 페이지`} aria-current={page === i + 1 ? "page" : undefined} onClick={go(i + 1)}>{i + 1}</a>)}{side(page + 1, ChevronRight, "다음 페이지")}</nav></div>
}

/* ── 39 표 ── */
function rowKey(e) { if (e.key !== "Enter" && e.key !== " ") return; const r = e.target; if (r.getAttribute?.("role") !== "row") return; const a = r.querySelector("a[href]"); if (!a) return; e.preventDefault(); e.stopPropagation(); a.click() }
const Empty = ({ t, d, b, onB }) => <div className="empty rvd-empty"><div className="s">{t}</div>{d && <p className="x">{d}</p>}{b && <Button variant="outline" onPress={onB}>{b}</Button>}</div>
function RowMenu({ label, items, onAction }) { const r = useRef(null); return <Dropdown><Button ref={r} isIconOnly variant="ghost" aria-label={label} className="rvd-mb"><Ellipsis aria-hidden /></Button><Dropdown.Popover placement="bottom end"><Dropdown.Menu aria-label={label} onAction={(k) => onAction(String(k), r.current)}>{items.map(([id, t, dg]) => <Dropdown.Item key={id} id={id} textValue={t} variant={dg ? "danger" : undefined}>{t}</Dropdown.Item>)}</Dropdown.Menu></Dropdown.Popover></Dropdown> }
const SK = [72, 56, 64, 48, 80, 60]
function DataTable({ label, cols, rows, sort, onSort, menu, empty, loading, min = 760, skeletons = 5, list, scrollOnly }) {
  const head = (c) => "rvd-th" + (c.num ? " num" : "") + (c.pin ? " rvd-pin" + (menu ? " rvd-pin2" : "") : "")
  const cell = (c) => (c.num ? "num n nw" : c.nw ? "nw n" : "") + (c.pin ? " rvd-pin" + (menu ? " rvd-pin2" : "") : "")
  const pinned = cols.some((c) => c.pin)
  const table = <Table className={"rvd-tb" + (pinned ? " rvd-haspin" : "") + (list && !scrollOnly ? " rvd-wide" : "")} aria-busy={loading || undefined}><ScrollShadow orientation="horizontal" size={24} className="rvd-ss"><div className="rvd-contents" onKeyDownCapture={rowKey}>
    <Table.Content aria-label={loading ? label + " — 불러오는 중" : label} style={{ minWidth: min }} sortDescriptor={sort} onSortChange={loading ? undefined : onSort}>
      <Table.Header>{cols.map((c) => sort && c.sort && !loading ? <Table.Column key={c.id} id={c.id} allowsSorting isRowHeader={c.head} className={head(c)}>{({ sortDirection }) => <Table.SortableColumnHeader sortDirection={sortDirection}>{c.label}{!sortDirection && <ChevronsUpDown aria-hidden size={14} />}</Table.SortableColumnHeader>}</Table.Column> : <Table.Column key={c.id} id={c.id} isRowHeader={c.head} className={head(c)}>{c.label}</Table.Column>)}{menu && <Table.Column id="__m" className={"rvd-th rvd-mcol" + (pinned ? " rvd-pin" : "")}><span className="vh2">더보기</span></Table.Column>}</Table.Header>
      <Table.Body renderEmptyState={() => empty}>{loading ? Array.from({ length: skeletons }, (_, i) => <Table.Row key={"sk" + i} id={"sk" + i}>{[...cols.map((c, k) => <Table.Cell key={c.id} className={cell(c)}><div className={"sk rvd-sk" + (c.num ? " end" : "")} style={{ width: (k === 0 ? SK[i % 6] : c.num ? 40 : 56) + "%" }} /></Table.Cell>), ...(menu ? [<Table.Cell key="__m" className={pinned ? "rvd-pin" : ""}><div className="sk rvd-sk" style={{ width: "60%" }} /></Table.Cell>] : [])]}</Table.Row>) : rows.map((r) => <Table.Row key={r.id} id={r.id}>{[...cols.map((c) => <Table.Cell key={c.id} className={cell(c)}>{c.cell(r)}</Table.Cell>), ...(menu ? [<Table.Cell key="__m" className={"rvd-mcol" + (pinned ? " rvd-pin" : "")}>{menu(r)}</Table.Cell>] : [])]}</Table.Row>)}</Table.Body>
    </Table.Content></div></ScrollShadow>{loading && <p role="status" className="vh2">{label}을 불러오는 중입니다.</p>}</Table>
  return <>{table}{list && !scrollOnly && <div className="rvd-ls" aria-busy={loading || undefined}>{loading ? Array.from({ length: skeletons }, (_, i) => <div key={i} className="rvd-lr"><div className="sk" style={{ width: SK[i % 6] + "%" }} /><div className="sk" style={{ width: "40%" }} /></div>) : rows.length ? <ul aria-label={label}>{rows.map((r) => <li key={r.id} className="rvd-lr">{list(r)}</li>)}</ul> : empty}</div>}</>
}

/* ── 화면2 목록 판 ── */
const norm = (v) => v.replace(/[\s-]/g, "").toLowerCase()
function ListPanel({ p }) {
  const [q, setQ] = useState({ q: "", st: "", pm: "", pd: "", co: "", sort: "-day", page: 1 }), [go, setGo] = useState("")
  const put = (x) => setQ((o) => ({ ...o, page: 1, ...x }))
  const days = (d) => (parseDate(TODAY).toDate("UTC") - parseDate(d).toDate("UTC")) / 864e5
  const hit = ORD.filter((r) => (!q.q || norm(r.id + r.co + r.goods).includes(norm(q.q))) && (!q.st || r.st === q.st) && (!q.pm || r.pm === q.pm) && (!q.co || r.co === q.co) && (!q.pd || days(r.day) < Number(q.pd)))
  const k = q.sort.replace("-", ""), s = q.sort[0] === "-" ? -1 : 1
  const rows = [...hit].sort((a, b) => (k === "amt" ? a.amt - b.amt : a.day + a.id < b.day + b.id ? -1 : 1) * s), size = 6, shown = rows.slice((q.page - 1) * size, q.page * size)
  const conds = [q.q && { key: "q", label: `검색: ${q.q}` }, q.st && { key: "st", label: `상태: ${q.st}` }, q.pm && { key: "pm", label: `수단: ${q.pm}` }, q.pd && { key: "pd", label: `주문일: ${PERIOD.find((x) => x[0] === q.pd)[1]}` }, q.co && { key: "co", label: `거래처: ${q.co}` }].filter(Boolean)
  const clear = () => put({ q: "", st: "", pm: "", pd: "", co: "" })
  const cols = [
    { id: "id", label: "주문번호", head: true, nw: true, cell: (r) => <CellLink onOpen={setGo}>{r.id}</CellLink> },
    { id: "amt", label: "금액", num: true, sort: true, cell: (r) => won(r.amt) },
    { id: "co", label: "거래처", cell: (r) => <span className="rvd-end"><span className="rvd-tr" title={r.co}>{r.co}</span>{q.co !== r.co && <a href="#n화면2r" className="rvd-only" aria-label={`${r.co}만 보기`} onClick={(e) => { no(e); put({ co: r.co }) }}>이 거래처만 보기</a>}</span> },
    { id: "pm", label: "수단", nw: true, cell: (r) => r.pm },
    { id: "st", label: "상태", cell: (r) => <p.Badge s={r.st} /> },
    { id: "day", label: "주문일", sort: true, nw: true, cell: (r) => r.day },
  ]
  return <div className="scr rvd-w"><div className="in col rvd-list" style={{ gap: "var(--k)" }}>
    <PageHead title="주문 관리" desc="들어온 주문을 확인하고 처리합니다." actions={<Button>주문 등록</Button>} h="h4" />
    <div className="panel">
      <div role="search" aria-label="주문 필터" className="rvd-tool rvd-np"><SearchIn label="주문 검색" ph="주문번호 · 거래처 · 상품" value={q.q} onApply={(v) => put({ q: v })} />
        <Pick p={p} label="상태" value={q.st} options={SS.map((x) => [x, x])} onChange={(v) => put({ st: v })} /><Pick p={p} label="수단" value={q.pm} options={PM.map((x) => [x, x])} onChange={(v) => put({ pm: v })} /><Pick p={p} label="주문일" value={q.pd} options={PERIOD} onChange={(v) => put({ pd: v })} /><SortMenu p={p} value={q.sort} options={SORTS} onChange={(v) => put({ sort: v })} /></div>
      <FilterChips conds={conds} total={hit.length} all={ORD.length} onRemove={(ks) => put(Object.fromEntries(ks.map((x) => [x, ""])))} onClear={clear} />
      <DataTable label="주문 목록" cols={cols} rows={shown} sort={{ column: k, direction: s < 0 ? "descending" : "ascending" }} onSort={(d) => put({ sort: (d.direction === "descending" ? "-" : "") + d.column })} min={860}
        empty={<Empty t="조건에 맞는 주문이 없습니다" d="조건을 줄이거나 다른 검색어를 입력해 주십시오." b="필터 초기화" onB={clear} />}
        list={(r) => <><div className="btw"><CellLink onOpen={setGo}>{r.id}</CellLink><p.Badge s={r.st} /></div><div>{r.co}</div><div className="btw"><span className="x n">{r.day} · {r.pm}</span><b className="n">{won(r.amt)}</b></div></>} />
      <Pager page={q.page} size={size} total={hit.length} onPage={(n) => setQ((o) => ({ ...o, page: n }))} />
      <p role="status" className="vh2">{go && go + " 상세로 이동합니다."}</p>
    </div></div></div>
}
function PayConfirm({ p, r, onDone }) {
  const [o, so] = useState(false), [b, sb] = useState(false), won = (n) => n.toLocaleString("ko-KR") + "원"
  return <AlertDialog isOpen={o} onOpenChange={(v) => { if (!b) so(v) }}><Button variant="outline" className="rvd-sm" aria-label={r.id + " 입금 확인"}>입금 확인</Button><AlertDialog.Backdrop isDismissable={false} isKeyboardDismissDisabled={b}><AlertDialog.Container><AlertDialog.Dialog><AlertDialog.CloseTrigger aria-label="창 닫기" isDisabled={b} /><AlertDialog.Header><AlertDialog.Heading>{r.id} 입금을 확인하시겠습니까?</AlertDialog.Heading></AlertDialog.Header><AlertDialog.Body><div className="rvd-tc"><dl><dt>주문번호</dt><dd>{r.id}</dd><dt>금액</dt><dd>{won(r.amt)}</dd></dl><p>거래처는 입금자명에 주문번호를 적습니다 — 통장 내역의 입금자명 · 금액과 대조하십시오.</p></div><dl className="rvd-ptl"><dt>거래처</dt><dd>{r.co}</dd><dt>주문자</dt><dd>김민지</dd></dl><p>계좌 내역에서 입금자 · 금액을 확인한 뒤 누르십시오. 확인하면 주문이 「결제 완료」가 되고 거래처에 입금 확인 메일이 갑니다.</p></AlertDialog.Body><AlertDialog.Footer><Button variant="outline" isDisabled={b} onPress={() => so(false)}>닫기</Button><Button isPending={b} onPress={() => { sb(true); setTimeout(() => { sb(false); so(false); onDone(); p.notify("success", `${r.id} 입금을 확인했습니다 — ${won(r.amt)}`) }, 900) }}><p.Keep i={b ? 1 : 0} of={["입금 확인", "확인하는 중"]} /></Button></AlertDialog.Footer></AlertDialog.Dialog></AlertDialog.Container></AlertDialog.Backdrop></AlertDialog>
}
function TableDemo({ p, scrollOnly }) {
  const [mode, setMode] = useState("rows"), [sort, setSort] = useState({ column: "amt", direction: "descending" }), [gone, setGone] = useState([]), [del, setDel] = useState(null), [paid, setPaid] = useState([]), [log, setLog] = useState("")
  const base = ORD.slice(2, 8).filter((r) => !gone.includes(r.id)), rows = mode === "none" ? [] : [...base].sort((a, b) => (sort.column === "amt" ? a.amt - b.amt : a.id < b.id ? -1 : 1) * (sort.direction === "descending" ? -1 : 1))
  const wait1 = (r) => r.pm === "무통장 입금" && !paid.includes(r.id)
  const act = (r) => wait1(r) ? <PayConfirm p={p} r={r} onDone={() => setPaid([...paid, r.id])} /> : r.pm === "카드" ? <span className="rvd-card"><CreditCard size={14} aria-hidden />결제 대행사(PG사) 확인</span> : null
  const menu = (r) => <RowMenu label={`${r.id} 줄 메뉴`} items={[["view", "상세 보기"], ["copy", "복제"], ["del", "삭제", 1]]} onAction={(a, el) => a === "del" ? afterMenusClose(() => setDel({ r, el })) : setLog(`${r.id} ${a === "view" ? "상세로 이동합니다." : "복제했습니다."}`)} />
  const cols = [
    { id: "id", label: "주문번호", head: true, nw: true, sort: true, cell: (r) => <CellLink onOpen={(t) => setLog(t + " 상세로 이동합니다.")}>{r.id}</CellLink> },
    { id: "amt", label: "금액", num: true, sort: true, cell: (r) => won(r.amt) },
    { id: "co", label: "거래처", cell: (r) => <span className="rvd-tr" title={r.co}>{r.co}</span> },
    { id: "goods", label: "상품", cell: (r) => <span className="rvd-tr" title={r.goods}>{r.goods}</span> },
    { id: "st", label: "상태", cell: (r) => <p.Badge s={r.st} /> },
    { id: "act", label: "관리", pin: true, cell: act },
  ]
  return <div className="rvd-w col" style={{ maxWidth: scrollOnly ? 375 : undefined }}>
    {!scrollOnly && <div className="row"><Cond label="표 상태" items={[["rows", "목록"], ["load", "불러오는 중"], ["none", "빈 목록"]]} value={mode} onChange={setMode} /><span role="status" className="x">{log}</span></div>}
    <DataTable label={scrollOnly ? "입금 목록(가로 넘김)" : "입금 목록"} cols={cols} rows={rows} sort={sort} onSort={setSort} menu={menu} loading={mode === "load"} scrollOnly={scrollOnly}
      empty={<Empty t="주문이 없습니다" d="거래처가 주문하면 여기에 보입니다." b="목록 보기" onB={() => setMode("rows")} />}
      list={(r) => <><div className="btw"><CellLink onOpen={(t) => setLog(t + " 상세로 이동합니다.")}>{r.id}</CellLink><span className="row" style={{ flexWrap: "nowrap", gap: "calc(var(--k) / 2)" }}><p.Badge s={r.st} />{menu(r)}</span></div><div>{r.co}</div><div className="btw"><b className="n">{won(r.amt)}</b>{act(r)}</div></>} />
    {del && <Confirm p={p} isOpen={del.open !== false} opener={del.el} onOpenChange={(v) => { if (!v) setDel((d) => ({ ...d, open: false })) }} title={`${del.r.id} 주문을 삭제하시겠습니까?`} body="삭제한 주문은 목록에서 사라집니다." action="삭제" onConfirm={async () => { await wait(800); setGone((g) => [...g, del.r.id]); p.notify("success", "주문을 삭제했습니다.") }} />}
  </div>
}

/* ── 52 숫자 타일 · 매출 ── */
const TILES = [["승인 대기", "warning", 5], ["출고 준비", "accent", 12], ["배송 중", "accent", 24], ["배송 완료", "success", 263], ["반품 요청", "danger", 2], ["답변 대기", "warning", 3], ["임시 저장", "default", 0]]
function Tiles({ p }) { const [on, set] = useState(""), all = TILES.reduce((n, t) => n + t[2], 0); return <div className="rvd-w"><ul className="rvd-tiles" aria-label="상태별 건수">{TILES.map(([t, c, n]) => <li key={t}><a href="#n52r" onClick={(e) => { no(e); set(t) }}><Chip color={c} variant="soft"><Chip.Label>{t}</Chip.Label></Chip><span className="stat">{num(n)}<span className="rvd-u">건</span></span><span className="x n">전체의 {Math.round((n / all) * 100)}%</span></a></li>)}</ul><p role="status" className="x" style={{ marginTop: "calc(var(--k) / 2)", minHeight: "var(--x-lh)" }}>{on && `${on} 목록으로 이동합니다.`}</p></div> }
const Sales = ({ id, t, net, paid, n, back }) => <section aria-labelledby={id} className="rvd-sale"><h5 id={id} className="x rvd-sh">{t}</h5><p className="stat rvd-m0">{won(net)}<span className="rvd-u">순매출</span></p><KVd d={[["결제 합계", <span className="n">{won(paid)} <span className="x">{n}건</span></span>], ["환불", <span className="n">{back ? "− " + won(back) : "0원"}</span>]]} /></section>

/* ── 97 막대 차트 ── */
const RM = "(prefers-reduced-motion: reduce)"
const useReduced = () => useSyncExternalStore((cb) => { const m = matchMedia(RM); m.addEventListener("change", cb); return () => m.removeEventListener("change", cb) }, () => matchMedia(RM).matches, () => true)
function useBox(ref, dep) { const [b, set] = useState({ w: 0, fs: 12 }); useEffect(() => { const el = ref.current; if (!el) return; const rd = () => { const w = Math.round(el.getBoundingClientRect().width), fs = parseFloat(getComputedStyle(el).fontSize); set((o) => (o.w === w && o.fs === fs ? o : { w, fs })) }, ro = new ResizeObserver(rd); ro.observe(el); rd(); return () => ro.disconnect() }, [ref, dep]); return b }
/** 눈금 — 1 · 2 · 2.5 · 5 × 10ⁿ */
function niceTicks(max, count = 4, integer) { if (max <= 0) return [0, 1, 2, 3, 4]; const raw = max / count, pw = 10 ** Math.floor(Math.log10(raw)), f = [1, 2, 2.5, 5, 10].map((m) => m * pw).find((s) => s >= raw), step = integer ? Math.max(1, Math.ceil(f)) : f, k = Math.max(2, Math.ceil(max / step)); return Array.from({ length: k + 1 }, (_, i) => i * step) }
function barPath(x, y, w, h, r) { const q = Math.min(r, w / 2, h); return `M${x},${y + h}V${y + q}Q${x},${y} ${x + q},${y}H${x + w - q}Q${x + w},${y} ${x + w},${y + q}V${y + h}Z` }
const textW = (t, fs) => [...t].reduce((w, c) => w + (/[ㄱ-힣]/.test(c) ? fs : fs * 0.64), 0)
function Tip({ x, y, width, title, rows }) { const b = useRef(null); useLayoutEffect(() => { const el = b.current; if (!el) return; const w = el.offsetWidth, h = el.offsetHeight; el.style.left = Math.max(0, Math.min(width - w, x - w / 2)) + "px"; el.style.top = Math.max(0, y - h - 8) + "px" }); return <div ref={b} aria-hidden className="rvd-tip"><div className="x">{title}</div>{rows.map((r) => <div key={r.label} className="rvd-tipr"><i style={{ background: r.color }} /><span>{r.label}</span><b className="n">{r.value}</b></div>)}</div> }
const CH = 224
function Bars({ data, title, descId, name, format, axis = format, integer, dep, act, setAct }) {
  const wrap = useRef(null), bars = useRef(null), done = useRef(false), tid = useId(), reduced = useReduced(), { w: width, fs } = useBox(wrap, dep), n = data.length
  const [own, setOwn] = useState(null), a = act !== undefined ? act : own, set = setAct ?? setOwn
  useEffect(() => { const el = wrap.current; if (!el || reduced || !width || done.current) return; const io = new IntersectionObserver(([e]) => { if (!e.isIntersecting || done.current || !bars.current) return; done.current = true; io.disconnect(); bars.current.animate([{ transform: "scaleY(0)" }, { transform: "scaleY(1)" }], { duration: 420, easing: "cubic-bezier(.2,.8,.2,1)" }) }, { threshold: 0.3 }); io.observe(el); return () => io.disconnect() }, [width, reduced])
  const ticks = niceTicks(Math.max(...data.map((d) => d.value)), 4, integer), top = ticks[ticks.length - 1], T = fs, B = fs * 2, L = Math.max(28, Math.ceil(Math.max(...ticks.map((t) => textW(axis(t), fs))) + 10)), R = 4
  const iw = Math.max(0, width - L - R), ih = CH - T - B, slot = iw / n, bw = Math.min(28, slot * 0.6), y = (v) => T + ih - (v / top) * ih
  const lw = Math.max(...data.map((d) => textW(d.label, fs))) + 8, every = Math.max(1, Math.ceil(lw / Math.max(1, slot)))
  const cur = a !== null && data[a] ? data[a] : null
  const key = (e) => { const c = a ?? n - 1, x = { ArrowRight: Math.min(n - 1, c + 1), ArrowDown: Math.min(n - 1, c + 1), ArrowLeft: Math.max(0, c - 1), ArrowUp: Math.max(0, c - 1), Home: 0, End: n - 1, Escape: null }[e.key]; if (x === undefined) return; e.preventDefault(); set(x) }
  return <div ref={wrap} className="rvd-cw" style={{ height: CH }}>{width > 0 && <svg role="img" aria-labelledby={tid} aria-describedby={descId} width={width} height={CH} tabIndex={0} onKeyDown={key} onFocus={() => set(a ?? n - 1)} onBlur={() => set(null)} onPointerMove={(e) => { const r = e.currentTarget.getBoundingClientRect(), i = Math.floor((e.clientX - r.left - L) / slot); set(i >= 0 && i < n ? i : null) }} onPointerLeave={() => set(null)}>
    <title id={tid}>{title}</title>
    {ticks.map((t) => <g key={t}><line x1={L} x2={width - R} y1={y(t)} y2={y(t)} stroke="var(--border)" strokeDasharray={t === 0 ? undefined : "3 3"} /><text x={L - 8} y={y(t)} dy="0.32em" textAnchor="end">{axis(t)}</text></g>)}
    {cur && <rect className="rvd-band" x={L + slot * a + 2} y={T} width={Math.max(0, slot - 4)} height={ih} rx={4} />}
    <g ref={bars} style={{ transformBox: "fill-box", transformOrigin: "50% 100%" }}>{data.map((d, i) => d.value > 0 ? <path key={d.label} className="rvd-bar" d={barPath(L + slot * i + (slot - bw) / 2, y(d.value), bw, (d.value / top) * ih, 5)} fill={d.color ?? "var(--rvd-bar)"} opacity={cur && a !== i ? 0.4 : 1} /> : null)}</g>
    {data.map((d, i) => i % every === (n - 1) % every ? <text key={d.label} x={Math.min(L + slot * i + slot / 2, width - textW(d.label, fs) / 2)} y={CH - fs / 2} textAnchor="middle">{d.label}</text> : null)}
  </svg>}{cur && width > 0 && <Tip x={L + slot * a + slot / 2} y={y(cur.value)} width={width} title={cur.range ?? cur.label} rows={[{ color: cur.color ?? "var(--rvd-bar)", label: name, value: format(cur.value) }]} />}<div aria-live="polite" className="vh2">{cur ? `${cur.range ?? cur.label} ${format(cur.value)}` : ""}</div></div>
}
const ChartFrame = ({ title, text, descId, children }) => <figure className="rvd-chart"><figcaption><h5 className="rvd-ct">{title}</h5><p id={descId} className="x">{text}</p></figcaption>{children}</figure>
const Legend = ({ rows, label, active, onHover }) => <ul aria-label={label} className="rvd-lg">{rows.map((r, i) => <li key={r.label} data-on={active === i ? "" : undefined} onMouseEnter={() => onHover(i)} onMouseLeave={() => onHover(null)}><i aria-hidden style={{ background: r.color }} /><span>{r.label}</span><b className="n">{num(r.value)}</b><span className="x n">{r.share}%</span></li>)}</ul>
const wonAxis = (v) => (v >= 10000 ? num(Math.round(v / 10000)) + "만" : num(v))
const KIND = [["승인 대기", 5, "var(--warning-soft-foreground)"], ["출고 준비", 12, "var(--rvd-bar)"], ["배송 중", 24, "var(--rvd-bar)"], ["배송 완료", 41, "var(--success-soft-foreground)"], ["취소", 7, "var(--danger)"]]
function StatusChart({ p }) { const [a, set] = useState(null), all = KIND.reduce((n, x) => n + x[1], 0), id = useId(); return <ChartFrame title="상태별 주문 수" text={`배송 완료가 41건으로 가장 많습니다. 모두 ${all}건입니다.`} descId={id}><Bars data={KIND.map(([label, value, color]) => ({ label, value, color }))} title="상태별 주문 수" descId={id} name="주문" format={(v) => v + "건"} axis={num} integer dep={p.st} act={a} setAct={set} /><Legend label="상태별 주문 수" active={a} onHover={set} rows={KIND.map(([label, value, color]) => ({ label, value, color, share: Math.round((value / all) * 100) }))} /></ChartFrame> }

/* ── 통계 ── */
const UNIT = { day: ["일", "최근 14일", [["14", "최근 14일"], ["30", "최근 30일"]], 92, "92일"], week: ["주", "최근 12주", [["12", "최근 12주"], ["26", "최근 26주"]], 371, "53주"], month: ["월", "최근 12개월", [["12", "최근 12개월"], ["24", "최근 24개월"]], 1096, "36개월"] }
const D = (s) => parseDate(s), gap = (a, b) => Math.round((D(b).toDate("UTC") - D(a).toDate("UTC")) / 864e5)
function rangeOf(u, n) { const e = D(TODAY); return { from: (u === "day" ? e.subtract({ days: n - 1 }) : u === "week" ? e.subtract({ weeks: n }).add({ days: 1 }) : e.subtract({ months: n }).add({ days: 1 })).toString(), to: TODAY } }
function series(u, from, to) { const out = []; let s = D(from); const end = D(to); while (s.compare(end) <= 0 && out.length < 100) { const nx = u === "day" ? s.add({ days: 1 }) : u === "week" ? s.add({ weeks: 1 }) : s.add({ months: 1 }); let e = nx.subtract({ days: 1 }); if (e.compare(end) > 0) e = end; const i = s.day * 7 + s.month * 31; out.push({ label: u === "month" ? `${e.year % 100}.${e.month}` : `${s.month}/${s.day}`, range: u === "day" ? s.toString() : `${s} - ${e}`, value: (220 + ((i * 7919) % 640)) * (u === "day" ? 3000 : u === "week" ? 15000 : 60000) }); s = nx } return out }
function Stats({ p }) {
  const [u, setU] = useState("day"), [pd, setPd] = useState("14"), [r, setR] = useState(rangeOf("day", 14)), [cus, setCus] = useState(false), [ed, setEd] = useState(r), [err, setErr] = useState(""), btn = useRef(null), eid = useId(), did = useId(), box = useRef(null)
  const [lab, win, opts, max, maxT] = UNIT[u], data = series(u, r.from, r.to), sum = data.reduce((n, d) => n + d.value, 0), best = data.reduce((m, d) => (d.value > m.value ? d : m), data[0])
  const unit = (x) => { const n = UNIT[x][2][0][0]; setU(x); setPd(n); setR(rangeOf(x, Number(n))); setCus(false) }
  const close = () => { setCus(false); setErr(""); btn.current?.focus() }
  const apply = (e) => { e.preventDefault(); const why = !ed.from || !ed.to ? "시작일과 종료일을 모두 입력해 주십시오." : ed.from > ed.to ? "종료일은 시작일과 같거나 뒤여야 합니다." : ed.to > TODAY ? `종료일은 오늘(${TODAY})까지 입력할 수 있습니다.` : gap(ed.from, ed.to) >= max ? `${lab} 단위는 ${maxT}까지 볼 수 있습니다.` : ""; setErr(why); if (why) return box.current?.querySelector('[role="spinbutton"]')?.focus(); setR(ed); setPd("custom"); close() }
  const DF = ({ k, t }) => <DateField value={ed[k] ? D(ed[k]) : null} onChange={(v) => setEd((o) => ({ ...o, [k]: v ? v.toString() : "" }))} isInvalid={!!err} aria-describedby={err ? eid : undefined}><Label>{t}</Label><DateField.Group><DateField.Input>{(s) => <DateField.Segment segment={s} />}</DateField.Input></DateField.Group></DateField>
  return <div className="rvd-w col">
    <nav aria-label="집계 단위" className="rvd-unit">{Object.entries(UNIT).map(([k, [t, w]]) => <a key={k} href="#n통계r" className="fchip" aria-current={k === u ? "page" : undefined} onClick={(e) => { no(e); unit(k) }}><span className="bx" data-t={t + " " + w}>{t} {w}</span></a>)}
      <Pick p={p} btnRef={btn} label="기간" value={cus ? "custom" : pd} clearable={false} options={[...opts, ["custom", "직접 입력"]]} onChange={(v) => { if (v === "custom") { setEd(r); setErr(""); setCus(true); afterMenusClose(() => setTimeout(() => box.current?.querySelector('[role="spinbutton"]')?.focus(), 80)); return } setCus(false); setPd(v); setR(rangeOf(u, Number(v))) }} />
      <span className="x n rvd-rng">{r.from} - {r.to}</span><a className="btnl o rvd-dl rvd-np" href={"data:text/csv;charset=utf-8," + encodeURIComponent("기간,결제 합계\n" + data.map((d) => d.range + "," + d.value).join("\n"))} download="통계.csv" onClick={() => p.notify("success", "통계 CSV를 다운로드합니다.")}><Download size={16} aria-hidden />CSV 다운로드</a></nav>
    {cus && <form ref={box} noValidate aria-label="기간 직접 입력" className="panel rvd-np" onSubmit={apply} onKeyDownCapture={(e) => { if (e.key === "Escape") { e.preventDefault(); close() } if (e.key === "Enter" && e.target.getAttribute("role") === "spinbutton") apply(e) }}><div className="rvd-cus"><div>{DF({ k: "from", t: "시작일" })}</div><div>{DF({ k: "to", t: "종료일" })}</div><div className="row"><Button type="submit">적용</Button><Button variant="outline" onPress={close}>닫기</Button></div></div><p className="x">일 단위는 92일 · 주 단위는 53주 · 월 단위는 36개월까지 볼 수 있습니다.</p>{err && <p role="alert" id={eid} className="lmsg bd rvd-m0"><p.No size={14} />{err}</p>}</form>}
    <div className="panel"><ChartFrame title={`${lab}별 결제 합계 — ${pd === "custom" ? `${r.from} - ${r.to}` : opts.find((o) => o[0] === pd)?.[1] ?? win}`} text={`가장 많은 칸은 ${best.range} ${won(best.value)}입니다. 합계 ${won(sum)}.`} descId={did}><Bars data={data} title={`${lab}별 결제 합계`} descId={did} name="결제 합계" format={won} axis={wonAxis} dep={p.st} /></ChartFrame></div>
  </div>
}

/* ── 상세 · 등록 ── */
function PageHead({ title, desc, badge, meta, back, actions, h: T = "h4" }) { return <div className="rvd-ph">{back && <a href="#n상세r" onClick={no} className="rvd-back rvd-np"><ArrowLeft size={16} aria-hidden />{back}</a>}<div className="rvd-pht"><div className="rvd-phl"><T className="t">{title}</T>{badge}</div>{desc && <p className="x">{desc}</p>}{meta && <p className="x n">{meta}</p>}</div>{actions && <div className="row rvd-np">{actions}</div>}</div> }
const ACT = [["김민지", "상태를 「출고 준비」로 변경했습니다.", "2026-11-25 09:30"], ["이도현", "입금을 확인했습니다.", "2026-11-24 17:45"], ["김민지", "담당자 메모를 수정했습니다.", "2026-11-24 14:02"]]
const Summary = ({ t, meta, d }) => <section className="panel" aria-label={t}><div><h5 className="s rvd-wrap">{t}</h5>{meta && <p className="x n">{meta}</p>}</div><KVd d={d} /></section>
const Activity = ({ items }) => <section className="panel" aria-label="활동"><h5 className="s">활동</h5>{items.length ? <ol className="rvd-act">{items.map(([who, what, when]) => <li key={when}><span className="ava" aria-hidden>{who[0]}</span><div><p><b>{who}</b> {what}</p><p className="x n">{when}</p></div></li>)}</ol> : <p className="x">아직 기록이 없습니다.</p>}</section>
const Aside = ({ p, empty }) => <aside aria-label={empty ? "기록 없는 요약과 활동" : "주문 요약과 활동"} className="col rvd-aside"><Summary t="요약" meta="OR-1124-03" d={[["거래처", "나란상사"], ["담당자", "김민지"], ["결제", <p.Badge s="승인 대기" />], ["합계", <b className="n">{won(1284500)}</b>]]} /><Activity items={empty ? [] : ACT} /></aside>
function Detail({ p }) { return <div className="scr rvd-w"><div className="in col rvd-scr"><PageHead back="주문 목록" title="이중골 택배 박스 A-12 외 3건" badge={<p.Badge s="출고 준비" />} meta="OR-1124-03 · 2026-11-24 14:02 주문" actions={<><Button variant="outline">취소 처리</Button><Button>송장 등록</Button></>} /><div className="rvd-two"><div className="col rvd-main"><section className="panel" aria-label="받는 곳"><h5 className="s">받는 곳</h5><KVd d={[["받는 분", "김민지"], ["연락처", <span className="n">010-0000-0000</span>], ["주소", "경기도 성남시 분당구 판교로 1, 3층"], ["메모", null]]} /></section><section className="panel" aria-label="상품"><h5 className="s">상품</h5><ul className="rvd-cards in">{[["이중골 택배 박스 A-12", "25개 묶음 · 40묶음", 580000], ["냉장 배송용 은박 보냉 박스", "10개 묶음 · 22묶음", 704500]].map(([a, b, c]) => <li key={a}><div className="rvd-cr"><span><b>{a}</b><span className="x">{b}</span></span><b className="n">{won(c)}</b></div></li>)}</ul></section></div><Aside p={p} /></div></div></div> }
function FormScreen({ p }) {
  const E0 = { name: "", price: "", sku: "", spec: "" }, [v, set] = useState(E0), [er, setEr] = useState({}), [busy, setBusy] = useState(false), root = useRef(null), sum = useRef(null)
  const LAB = { name: "상품 이름", price: "기본가" }, items = Object.keys(er)
  const save = (e) => { e.preventDefault(); if (busy) return; const x = {}; if (!v.name.trim()) x.name = "상품 이름을 입력해 주십시오."; if (!/^\d+$/.test(v.price.replace(/,/g, ""))) x.price = "기본가는 숫자만 입력해 주십시오."; setEr(x); if (Object.keys(x).length) return void requestAnimationFrame(() => sum.current?.focus()); setBusy(true); setTimeout(() => { setBusy(false); p.notify("success", "상품을 등록했습니다.", { link: "상품 보기" }) }, 1200) }
  const Fd = (k, label, opt, help) => <TextField value={v[k]} onChange={(x) => { set((o) => ({ ...o, [k]: x })); setEr(({ [k]: _, ...o }) => o) }} isInvalid={!!er[k]} isRequired={!opt} validationBehavior="aria"><Label>{label}{!!opt && <span className="x"> (선택)</span>}</Label><Input data-k={k} />{help && !er[k] && <H.Description>{help}</H.Description>}{er[k] && <FieldError><p.No size={14} />{er[k]}</FieldError>}</TextField>
  return <div className="scr rvd-w"><form ref={root} noValidate aria-label="상품 등록" onSubmit={save} className="in col rvd-scr">
    <PageHead back="상품 목록" title="상품 등록" desc="등록한 상품은 바로 판매 목록에 보입니다." actions={<><Button variant="outline" isDisabled={busy} onPress={() => { set(E0); setEr({}) }}>취소</Button><Button type="submit" isPending={busy}><p.Keep i={busy ? 1 : 0} of={["저장", <><Spinner aria-hidden size="sm" color="current" />저장 중</>]} /></Button></>} />
    {items.length > 0 && <div ref={sum} tabIndex={-1} className="rvd-es"><p.Al c="danger" t={`입력을 확인해 주십시오 (${items.length})`} d="항목을 누르면 그 칸으로 갑니다."><ul className="es">{items.map((k) => <li key={k}><a href="#n등록r" onClick={(e) => { no(e); root.current.querySelector(`[data-k=${k}]`)?.focus() }}>{LAB[k]} — {er[k]}</a></li>)}</ul></p.Al></div>}
    <div className="rvd-two"><div className="col rvd-main"><section className="panel" aria-label="기본 정보"><div><h5 className="s">기본 정보</h5><p className="x">거래처에 보이는 내용입니다.</p></div><div className="rvd-f2">{Fd("name", "상품 이름")}{Fd("sku", "품번", 1)}{Fd("spec", "규격", 1)}{Fd("price", "기본가", 0, "부가세를 뺀 금액입니다.")}</div></section></div><aside className="panel" aria-label="판매 설정"><h5 className="s">판매 설정</h5><p.Sw defaultSelected>판매 중</p.Sw><p.Sw>묶음 할인</p.Sw></aside></div></form></div>
}

/* ── 파일 값 ── */
const FILE = "data:text/plain;charset=utf-8," + encodeURIComponent("견본 파일입니다.")
function FileVal({ p, name, size, locked }) { if (!name) return <span className="rvd-file"><span className="x">파일 없음</span><span className="row rvd-np"><Button variant="outline" aria-label="위임장 등록">파일 등록</Button></span></span>; return <span className="rvd-file"><span className="rvd-fn"><FileText size={16} aria-hidden /><span className="rvd-wrap">{name}{size && <span className="x n"> {size}</span>}</span></span>{locked ? <span className="x">파일은 최고 관리자만 열 수 있습니다.</span> : <span className="row rvd-np"><a className="btnl o" href="#n파일r" onClick={no}>새 탭에서 열기<ExternalLink size={16} aria-hidden /><span className="vh2"> (사업자등록증 · 새 탭)</span></a><a className="btnl o" href={FILE} download={name} onClick={() => p.notify("success", "파일을 다운로드합니다.")}><Download size={16} aria-hidden />다운로드</a><Button variant="outline" aria-label="사업자등록증 교체">등록증 교체</Button></span>}</span> }

/* ── 공지 접기 · FAQ ── */
const NOTI = [["겨울철 배송 안내", "2026-11-20", 1], ["12월 단가표가 바뀝니다", "2026-11-25"], ["연말 휴무 안내", "2026-11-18"], ["폭설 지역의 출고가 하루에서 이틀 늦어질 수 있습니다", "2026-11-11"]]
function Notice({ p }) { const [o, set] = useState(false), last = NOTI.reduce((a, n) => (n[1] > a[1] ? n : a)); return <section aria-labelledby="rvd-nt" className="rvd-w panel rvd-nf"><Disclosure isExpanded={o} onExpandedChange={set}><div className="rvd-nh"><h4 id="rvd-nt">공지</h4><a href="#n공지r" onClick={no} className="rvd-nl">{last[0]}</a><Disclosure.Heading className="rvd-nb rvd-np"><Disclosure.Trigger aria-label={o ? "공지 접기" : "공지 펼치기"}><p.Keep i={o ? 1 : 0} of={["펼치기", "접기"]} /><Disclosure.Indicator /></Disclosure.Trigger></Disclosure.Heading></div><Disclosure.Content><Disclosure.Body className="rvd-nc"><ul>{NOTI.map(([t, d, pin]) => <li key={t}><a href="#n공지r" onClick={no} className="rvd-nr"><span className="row" style={{ flexWrap: "nowrap" }}>{pin && <span className="tagn">중요</span>}<span className="rvd-nt">{t}</span></span><span className="x n">{d}</span></a></li>)}</ul><TL className="rvd-more">공지 모두 보기<ArrowRight size={16} aria-hidden /></TL></Disclosure.Body></Disclosure.Content></Disclosure></section> }
const FAQ = [["배송", "배송은 얼마나 걸립니까?", "평일 오후 2시 전 주문은 당일 출고합니다."], ["배송", "받는 곳을 여러 군데로 나눌 수 있습니까?", "주문서에서 받는 곳을 하나씩 입력합니다. 받는 곳마다 주문을 나누어 주십시오."], ["결제", "세금계산서는 언제 발행됩니까?", "월말 청구는 매달 마지막 날에, 무통장 입금은 입금을 확인한 날에 발행합니다."], ["견적", "견적은 어디서 봅니까?", "내 거래의 견적에서 볼 수 있습니다."]]
function Faq() { const [c, set] = useState("전체"), cs = ["전체", ...new Set(FAQ.map((f) => f[0]))]; return <div className="col"><nav aria-label="질문 분류" className="row">{cs.map((x) => <a key={x} href="#n51r" className="fchip rvd-chip" aria-current={c === x ? "page" : undefined} onClick={(e) => { no(e); set(x) }}><span className="bx" data-t={x}>{x}</span></a>)}</nav><ul className="rvd-faq">{FAQ.filter((f) => c === "전체" || f[0] === c).map(([k, q, a]) => <li key={q}><details><summary><span><span className="x">{k}</span><span className="rvd-fq">{q}</span></span><ChevronDown size={16} aria-hidden /></summary><p>{a}</p></details></li>)}</ul></div> }

/* ── 오류 화면 ── */
const ERR = { 404: ["페이지를 찾을 수 없습니다", "주소가 바뀌었거나 삭제된 페이지입니다."], 403: ["이 페이지를 볼 권한이 없습니다", "관리자에게 권한을 요청해 주십시오."], 500: ["잠시 문제가 생겼습니다", "다시 시도해도 같으면 관리자에게 알려 주십시오."] }
function ErrFrame({ p }) { const [c, set] = useState("404"), [spin, setSpin] = useState(0); return <div className="col"><div className="row"><Cond label="오류 종류" items={[["404", "없는 페이지"], ["403", "권한 없음"], ["500", "문제 생김"]]} value={c} onChange={set} /></div><div className="scr rvd-w"><div className="rvd-err"><p aria-hidden className="rvd-code">{c}</p><h4 className="s"><span className="vh2">오류 {c} — </span>{ERR[c][0]}</h4><p className="x rvd-eb">{ERR[c][1]}</p><div className="rvd-ea rvd-np"><Button variant="outline">뒤로</Button>{c === "500" ? <Button onPress={() => setSpin(spin + 1)}><RotateCw key={spin} className={spin ? "rvd-spin" : undefined} aria-hidden />다시 시도</Button> : <a className="btnl" href="#n68r" onClick={no}>홈으로</a>}</div></div></div></div> }

export function PartD(p) {
  const { S, G } = p, [rej, setRej] = useState("")
  return <><G t="되살림: 목록 · 표 · 차트 · 화면 틀" />
    <S n="화면2r" t="목록 판(검색 · 필터 · 정렬 · 적용된 필터 · 표 · 페이지)"><ListPanel p={p} /></S>
    <S n="39r" t="표(줄 올림 띠 · 이름 링크 · 뼈대 · 빈 줄 · 처리 단추 · 줄 메뉴)"><TableDemo p={p} /><span className="x">좁은 폭에서 가로로 넘기는 것(오른쪽 끝 열 고정)</span><TableDemo p={p} scrollOnly /></S>
    <S n="52r" t="숫자 타일(한 판 · 칸 전체 링크)"><Tiles p={p} /></S>
    <S n="매출r" t="매출 칸(왼쪽 정렬 이름 - 값)"><div className="rvd-w"><div className="panel rvd-sales"><Sales id="rvd-s1" t="오늘" net={1284500} paid={1371500} n={24} back={87000} /><Sales id="rvd-s2" t="이번 달" net={48200000} paid={48200000} n={312} back={0} /></div></div></S>
    <S n="97r" t="막대 차트(눈금 · 선택 · 키보드 · 툴팁 · 범례)"><div className="panel"><StatusChart p={p} /></div></S>
    <S n="통계r" t="통계: 단위 링크 · 기간 직접 지정"><Stats p={p} /></S>
    <S n="옆칸r" t="옆칸 · 요약 카드 · 활동 카드"><div className="rvd-asides"><Aside p={p} /><Aside p={p} empty /></div></S>
    <S n="상세r" t="어드민 상세(두 열)"><Detail p={p} /></S>
    <S n="등록r" t="어드민 등록(머리 오른쪽 취소 · 저장)"><FormScreen p={p} /></S>
    <S n="파일r" t="파일 값(첫 줄 이름 · 다음 줄 단추)"><div className="panel rvd-640"><KVd d={[["상호", "나란상사"], ["사업자등록증", <FileVal p={p} name="사업자등록증_나란상사_2026.pdf" size="1.2MB" />], ["통장 사본", <FileVal p={p} name="통장사본.pdf" locked />], ["위임장", <FileVal p={p} />]]} /></div></S>
    <S n="56r" t="확인 창(머리 그림 · 닫기 · 진행 글 · 중단 · 초점 복귀)"><div className="row">
      <Confirm p={p} trigger={<Button variant="danger">주문 취소</Button>} title="주문을 취소하시겠습니까?" body="출고 준비를 시작한 주문입니다." notes={["취소하면 되돌릴 수 없습니다.", "결제한 금액은 영업일 3일 안에 환불됩니다."]} action="주문 취소" pendingLabel="취소하는 중" onConfirm={async () => { await wait(1500); p.notify("success", "주문을 취소했습니다.") }} />
      <Confirm p={p} trigger={<Button variant="outline">주문 CSV 다운로드</Button>} icon="accent" tone="primary" title="주문을 CSV로 다운로드하시겠습니까?" body="지금 조건에 맞는 312건을 담습니다." action="다운로드" pendingLabel="만드는 중" busyNote="주문 CSV를 만드는 중입니다. 1분쯤 걸릴 수 있습니다." onConfirm={async (s) => { await wait(6000, s); if (!s.aborted) p.notify("success", "주문 CSV를 다운로드합니다.") }} onAbort={() => p.notify("success", "다운로드를 중단했습니다.")} />
      <Confirm p={p} trigger={<Button variant="outline" onPress={() => setRej("")}>단가 저장</Button>} icon="warning" tone="primary" title="바뀐 단가를 저장하시겠습니까?" body="저장하면 다음 주문부터 새 단가를 적용합니다." action="저장" pendingLabel="저장 중" error={rej} onConfirm={async () => { setRej(""); await wait(1000); setRej("다른 사람이 먼저 수정했습니다. 창을 닫고 다시 확인해 주십시오."); throw new Error("409") }} /></div></S>
    <S n="공지r" t="공지 접기(접힌 한 줄에 최신 하나)"><Notice p={p} /></S>
    <S n="51r" t="자주 묻는 질문(질문마다 카드)"><Faq /></S>
    <S n="42r-2" t="카드 안 줄 목록"><div className="rvd-w col"><ul className="rvd-cards" aria-label="최근 주문">{ORD.slice(0, 3).map((r) => <li key={r.id}><a href="#n42r" className="rvd-cr" onClick={no}><span><b>{r.goods}</b><span className="x n">{r.id} · {r.day}</span></span><span className="row"><p.Badge s={r.st} /><b className="n">{won(r.amt)}</b></span></a></li>)}</ul><ul className="rvd-cards" aria-label="주문 상품">{[["이중골 택배 박스 A-12", "25개 묶음 · 2묶음", 29000], ["친환경 완충재 벌집지 롤", "폭 500mm · 100m · 1롤", 23900, "반품할 수 없는 상품입니다."]].map(([a, b, c, w]) => <li key={a}><div className="rvd-cr"><span><b>{a}</b><span className="x">{b}</span>{w && <span className="lmsg bd">{w}</span>}</span><b className="n">{won(c)}</b></div></li>)}</ul></div></S>
    <S n="68r" t="오류 화면(큰 숫자) · 빈 상태의 갈래"><ErrFrame p={p} /><div className="rvd-e3"><Empty t="주문이 없습니다" d="거래처가 주문하면 여기에 보입니다." /><Empty t="조건에 맞는 주문이 없습니다" d="조건을 줄이거나 다른 검색어를 입력해 주십시오." b="필터 초기화" onB={() => {}} /><Empty t="없는 페이지입니다" d="이 페이지에는 주문이 없습니다. 전체 23건입니다." b="첫 페이지로" onB={() => {}} /></div></S>
    <S n="75r" t="글 링크(판 · 표 · 알림 안에서 한 꼴)"><div className="panel"><p className="rvd-m0">찾는 답이 없으면 <TL>문의하기</TL>를 이용해 주십시오.</p></div><div className="rvd-w"><table className="ct"><thead><tr><th>주문번호</th><th>거래처</th></tr></thead><tbody>{ORD.slice(0, 2).map((r) => <tr key={r.id}><td><TL className="n nw">{r.id}</TL></td><td>{r.co}</td></tr>)}</tbody></table></div><p.Al c="warning" t="한도가 얼마 남지 않았습니다" d={<>남은 한도 320,000원입니다. <TL>한도 보기</TL></>} /><p.Al c="danger" t="주문하지 못했습니다" d={<>재고가 모자랍니다. <TL>장바구니 보기</TL></>} /></S>
    <S n="44r" t="이름 - 값(이름 칸은 내용에 맞춤)"><KVd d={[["주문 번호", "OR-1124-03"], ["거래처", "나란상사"], ["납품일", "2026-11-28"], ["메모", null]]} /><div className="panel rvd-640"><h4 className="s">기본 정보</h4><KVd d={[["품번", "BOX-A12"], ["분류", "박스"], ["규격", "320×220×150"], ["묶음", "25개"]]} /></div><div className="panel rvd-640"><h4 className="s">세금계산서</h4><KVd d={[["상호", "나란상사"], ["전자세금계산서를 받을 담당자 메일", "manager@example.com"]]} /></div></S>
  </>
}
