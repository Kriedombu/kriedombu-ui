// 복원 A — 대런 패키징(웹 · 어드민)에서 다듬은 컴포넌트를 데모 토큰으로 옮긴 것. 원본 위치는 섹션마다 적음
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react"
import * as H from "@heroui/react"
import { ArrowDown, ArrowUp, Box, Cable, ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Disc, Hand, ImageOff, ImagePlus, Layers, LoaderCircle, Mail, Minus, PackageOpen, Plus, ReceiptText, Replace, RotateCcw, ShoppingCart, Star, Tag, Trash2, Ban } from "lucide-react"
const { AlertDialog, Button, Chip, Label, Link, NumberField, Spinner, ToggleButton, Tooltip } = H
const cx = (...a) => a.filter(Boolean).join(" ")
const stay = (e) => e.preventDefault()
const num = (n) => n.toLocaleString("ko-KR")
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
const josa = (w, a, b) => { const c = (w.charCodeAt(w.length - 1) - 0xac00) % 28; const d = /\d$/.test(w) ? "013678".includes(w.at(-1)) : c > 0; return w + (d ? a : b) }
const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches

/* 데모에 쓸 그림 — 인터넷 없이 열리게 그려 넣는다 */
const draw = (body, bg = "#efece6") => "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"><rect width="400" height="400" fill="${bg}"/>${body}</svg>`)
const C1 = "#c99b63", C2 = "#b08150", C3 = "#dcb684", LN = "#8a6238"
const SHOTS = [
  draw(`<path d="M200 90l120 60v130l-120 60-120-60V150z" fill="${C1}"/><path d="M200 90l120 60-120 60-120-60z" fill="${C3}"/><path d="M200 210v130l120-60V150z" fill="${C2}"/><path d="M140 120l120 60v36" fill="none" stroke="${LN}" stroke-width="6"/>`),
  draw(`<rect x="90" y="110" width="220" height="180" fill="${C1}"/><path d="M90 170h220M90 230h220" stroke="${C2}" stroke-width="4"/><rect x="176" y="110" width="48" height="60" fill="${C3}"/>`, "#e9eef0"),
  draw(`<path d="M80 180l120-50 120 50-120 50z" fill="${C2}"/><path d="M80 180v90l120 50v-90zM320 180v90l-120 50v-90z" fill="${C1}"/><path d="M80 180l-30-50 120-50 30 50zM320 180l30-50-120-50-30 50z" fill="${C3}"/>`, "#f2efe9"),
  draw(`<path d="M60 240q20-50 40 0t40 0 40 0 40 0 40 0 40 0 40 0" fill="none" stroke="${C2}" stroke-width="10"/><path d="M60 205h280M60 275h280" stroke="${C1}" stroke-width="14"/>`, "#eceae4"),
  draw(`<g fill="${C1}" stroke="${LN}" stroke-width="4"><rect x="80" y="230" width="110" height="80"/><rect x="210" y="230" width="110" height="80"/><rect x="145" y="140" width="110" height="80"/></g>`, "#e8ebe6"),
]
const CAT = { box: Box, bag: Mail, tape: Disc, fill: PackageOpen, film: Layers, label: Tag, band: Cable, glove: Hand }
const Photo = ({ src, alt = "", cat = "box" }) => {
  const [bad, setBad] = useState(null), ref = useRef(null), I = CAT[cat] ?? Box
  useEffect(() => { const i = ref.current; if (src && i?.complete && i.naturalWidth === 0) setBad(src) }, [src])
  return !src || bad === src ? <I aria-hidden className="rva-noph" strokeWidth={1.2} /> : <img ref={ref} src={src} alt={alt} draggable={false} onError={() => setBad(src)} />
}
const Thumb = ({ src, cat, alt = "" }) => <div className="rva-thumb" aria-hidden={alt ? undefined : true}><Photo src={src} cat={cat} alt={alt} /></div>

/* 60r · 92r 확인 다이얼로그 — 웹 components/kit/confirm.tsx(× 없이 닫기 · 확인. Esc로 닫힘, 바깥 클릭으로는 안 닫힘) */
const Confirm = ({ open, onOpenChange, title, body, action, cancel = "닫기", onConfirm }) => <AlertDialog.Backdrop isOpen={open} onOpenChange={onOpenChange} isDismissable={false} isKeyboardDismissDisabled><AlertDialog.Container><AlertDialog.Dialog><AlertDialog.Header><AlertDialog.Heading>{title}</AlertDialog.Heading></AlertDialog.Header>{body && <AlertDialog.Body>{body}</AlertDialog.Body>}<AlertDialog.Footer><Button variant="outline" onPress={() => onOpenChange(false)}>{cancel}</Button><Button variant="danger" onPress={onConfirm}>{action}</Button></AlertDialog.Footer></AlertDialog.Dialog></AlertDialog.Container></AlertDialog.Backdrop>

/* ── 90r 사진 슬라이드 — 웹 components/product/product-gallery.tsx */
const SWIPE = 40, SLIDE_MS = 300
function Gallery({ name, images }) {
  const n = images.length, id = useId()
  const [view, setView] = useState({ at: 0, from: -1, dir: 1 })
  const touch = useRef(null), slides = useRef([]), moving = useRef([])
  const { at } = view
  useLayoutEffect(() => {
    // 미끄러지는 중에 또 넘기면 하던 것을 끝 상태로 놓고 새로 미끄러진다. 거리와 무관하게 늘 두 장만 한 칸
    for (const a of moving.current) a.cancel()
    moving.current = []
    const out = slides.current[view.from], into = slides.current[at]
    if (!out || !into || out === into || still()) return
    const t = { duration: SLIDE_MS, easing: "ease-out" }
    moving.current = [
      out.animate([{ transform: "translateX(0)", visibility: "visible" }, { transform: `translateX(${-view.dir * 100}%)`, visibility: "visible" }], t),
      into.animate([{ transform: `translateX(${view.dir * 100}%)` }, { transform: "translateX(0)" }], t),
    ]
  }, [view, at])
  if (n <= 1) return <div className="rva-gal"><Thumb src={images[0]} alt={n ? `${name} — 이미지 1/1` : ""} /></div>
  const go = (to, dir) => { const next = (to + n) % n; if (next !== at) setView({ at: next, from: at, dir }) }
  return <section className="rva-gal" aria-roledescription="carousel" aria-label={`${name} 이미지`} data-at={at + 1} onKeyDown={(e) => {
    if (e.altKey || e.metaKey || e.ctrlKey || e.shiftKey || (e.key !== "ArrowLeft" && e.key !== "ArrowRight")) return
    e.preventDefault(); const d = e.key === "ArrowRight" ? 1 : -1; go(at + d, d)
  }}>
    <div className="rva-gal-f" onPointerDown={(e) => { if (e.pointerType !== "mouse") touch.current = { x: e.clientX, y: e.clientY } }} onPointerUp={(e) => {
      const s = touch.current; touch.current = null; if (!s) return
      const dx = e.clientX - s.x
      if (Math.abs(dx) >= SWIPE && Math.abs(dx) > Math.abs(e.clientY - s.y)) go(at + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1)
    }} onPointerCancel={() => (touch.current = null)}>
      <div id={id + "s"} className="rva-gal-t">{images.map((src, i) => <div key={i} ref={(el) => { slides.current[i] = el }} role="group" aria-roledescription="이미지" aria-label={`${i + 1} / ${n}`} aria-hidden={i === at ? undefined : true} inert={i !== at} className="rva-gal-s" data-on={i === at || undefined}><Photo src={src} alt={`${name} — 이미지 ${i + 1}/${n}`} /></div>)}</div>
      <button type="button" aria-label="이전 이미지" aria-controls={id + "s"} className="button button--outline button--icon-only rva-gal-a" data-side="l" onClick={() => go(at - 1, -1)}><ChevronLeft aria-hidden /></button>
      <button type="button" aria-label="다음 이미지" aria-controls={id + "s"} className="button button--outline button--icon-only rva-gal-a" data-side="r" onClick={() => go(at + 1, 1)}><ChevronRight aria-hidden /></button>
      <p className="rva-gal-n" aria-live="polite" aria-atomic="true"><span className="vh2">이미지 </span>{at + 1} / {n}</p>
    </div>
    <ul className="rva-gal-th">{images.map((src, i) => <li key={i}><ToggleButton isSelected={i === at} onChange={() => go(i, i > at ? 1 : -1)} aria-label={`이미지 ${i + 1} 보기`} className="rva-th"><span className="rva-th-i"><Photo src={src} /></span></ToggleButton></li>)}</ul>
  </section>
}

/* ── 16r 수량 필드 — 웹 cart-picker.tsx:177-273 · cart-view.tsx:322-372 · basket-view.tsx:250-280 · qty-note.ts */
const adjustNote = (typed, v, moq, step) => {
  const t = typed.trim().replace(/,/g, ""), n = Number(t)
  if (!t) return null
  if (!Number.isFinite(v)) return "수량을 숫자로 입력해 주십시오"
  if (n === v) return null
  return Number.isFinite(n) && n >= moq ? `주문 단위 ${num(step)}묶음에 맞춰 ${num(v)}묶음으로 변경했습니다` : `최소 주문 수량 ${num(moq)}묶음에 맞춰 ${num(v)}묶음으로 변경했습니다`
}
function Qty({ name, value, onChange, onEmpty, moq = 1, step = 1, off, ro, full, hint, placeholder = "수량", label }) {
  const typed = useRef(""), [note, setNote] = useState(null), has = Number.isFinite(value), atMin = has && value <= moq
  // 주문 단위에 어긋난 값(단위가 나중에 바뀐 항목)은 react-aria가 말없이 맞춰 그려 금액과 어긋난다 — 그 동안은 단위를 풀어 저장된 값을 그대로 보이고, 바꾸는 순간 단위에 맞춘다
  const odd = has && (value < moq || value % step !== 0)
  const fit = (v) => (odd ? Math.max(moq, (v === value + 1 ? Math.ceil(v / step) : v === value - 1 ? Math.floor(v / step) : Math.round(v / step)) * step) : v)
  return <div className={cx("rva-q", full && "rva-q-full")} data-qty={name} onPointerDownCapture={(e) => {
    // 터치로 −/+를 누르는 순간 포커스가 가며 화면이 밀리지 않게 먼저 스크롤 없이 포커스를 둔다(4차 검토 1)
    if (e.pointerType === "mouse") return
    const b = e.target.closest("button"); if (b && !b.disabled) b.focus({ preventScroll: true })
  }}>
    <NumberField value={value} minValue={odd ? 1 : moq} step={odd ? 1 : step} isDisabled={off} isReadOnly={ro} onChange={(raw) => {
      const v = fit(raw)
      if (!(Number.isFinite(v) && v > 0)) { setNote(onEmpty?.(has) ?? null); typed.current = ""; return }
      setNote(adjustNote(typed.current, v, moq, step)); typed.current = ""; onChange(v)
    }}>
      <Label className={label ? undefined : "vh2"}>{label ?? `『${name}』 수량(묶음)`}</Label>
      <NumberField.Group>
        <NumberField.DecrementButton aria-label={atMin ? `『${name}』 수량 줄이기 — 최소 주문 수량 ${num(moq)}묶음이라 더 줄일 수 없습니다` : `『${name}』 수량 줄이기`} {...(off || !has ? { isDisabled: true } : {})} />
        {/* Enter = 수량 확정만. 폼을 내지 않는다(사용자 2026-10-29) */}
        <NumberField.Input placeholder={off ? "재고 없음" : placeholder} onInput={(e) => { typed.current = e.currentTarget.value }} onKeyDown={(e) => { if (e.key === "Enter") e.preventDefault() }} />
        <NumberField.IncrementButton aria-label={`『${name}』 수량 늘리기`} />
      </NumberField.Group>
    </NumberField>
    {hint && <p className="rva-hint">최소 {num(moq)}묶음 · {num(step)}묶음 단위</p>}
    <p aria-live="polite" className="rva-note" data-qty-note>{note}</p>
  </div>
}
function QtyDemo() {
  const [a, setA] = useState(2), [b, setB] = useState(10), [c, setC] = useState(250), [d, setD] = useState(1000), [e, setE] = useState(10000), [sent, setSent] = useState(0)
  return <form className="rva-qform" onSubmit={(ev) => { ev.preventDefault(); setSent(sent + 1) }}>
    <div className="rva-qrow">
      <div><p className="rva-hint">최소에서 − 꺼짐</p><Qty name="이중골 택배 박스 A-12" value={a} onChange={setA} moq={2} hint /></div>
      <div><p className="rva-hint">5묶음 단위</p><Qty name="불투명 폴리 봉투(대)" value={b} onChange={setB} moq={5} step={5} hint /></div>
      <div><p className="rva-hint">세 자리</p><Qty name="감열 라벨지" value={c} onChange={setC} /></div>
      <div><p className="rva-hint">네 자리</p><Qty name="결속 밴드" value={d} onChange={setD} /></div>
      <div><p className="rva-hint">다섯 자리</p><Qty name="안전 봉투" value={e} onChange={setE} /></div>
      <div><p className="rva-hint">비활성</p><Qty name="OPP 투명 테이프 48mm" value={NaN} onChange={() => {}} off /></div>
    </div>
    <div className="row"><Button type="submit" variant="outline">견적 요청</Button><span className="x" role="status" data-sent={sent}>요청 {sent}회</span></div>
  </form>
}

/* ── 50r 상품 카드 — 웹 components/product/product-card.tsx:129-217 */
const PRODUCTS = [
  { id: "bx", sku: "BX-0112", name: "이중골 택배 박스 A-12", spec: "300×200×150mm · 1묶음 25개", unit: "개", per: 25, price: 14500, moq: 2, step: 1, stock: "in", src: SHOTS[0], cat: "box" },
  { id: "fl", sku: "FL-0500", name: "친환경 완충재 벌집지 롤", spec: "너비 500mm · 1묶음 1롤", unit: "롤", per: 1, price: 23900, moq: 1, step: 1, stock: "in", isNew: true, cat: "fill" },
  { id: "pb", sku: "PB-0380", name: "불투명 폴리 봉투(대)", spec: "380×520mm · 1묶음 100장", unit: "장", per: 100, price: 9800, moq: 5, step: 5, stock: "low", cat: "bag" },
  { id: "cb", sku: "CB-0240", name: "냉장 배송용 은박 보냉 박스 중형 대용량 묶음 겨울철 특수 보강", spec: "240×180×160mm · 1묶음 10개", unit: "개", per: 10, price: 31000, moq: 1, step: 1, stock: "in", noReturn: true, src: SHOTS[2], cat: "box" },
  { id: "tp", sku: "TP-0299", name: "OPP 투명 테이프 48mm", spec: "48mm×50m · 1묶음 50개", unit: "개", per: 50, price: 42000, moq: 1, step: 1, stock: "out", cat: "tape" },
]
const byId = Object.fromEntries(PRODUCTS.map((x) => [x.id, x]))
const STOCK = { in: ["재고 있음", "success", "Ok"], low: ["재고 적음", "warning", "Bang"], out: ["재고 없음", "default", "Ban"] }
function Card({ p, x, viewer = "dealer", picks, setPick, won }) {
  const [st, color, ic] = STOCK[x.stock], I = ic === "Ban" ? Ban : p[ic]
  return <article className="rva-pc">
    <a href={"#상품-" + x.id} onClick={stay} aria-label={x.name} className="rva-pc-l">
      <Thumb src={x.src} cat={x.cat} />
      <span className="rva-pc-i">
        <span className="rva-sub n">{x.sku}</span>
        <span className="rva-pc-n">{x.name}</span>
        <span className="rva-sub">{x.spec}</span>
        <span className="row"><Chip color={color} variant="soft"><I size={12} aria-hidden /><Chip.Label>{st}</Chip.Label></Chip>{x.isNew && <span className="rva-mark">신상품</span>}{x.noReturn && <span className="rva-mark rva-bad">반품 불가</span>}</span>
      </span>
    </a>
    <div className="rva-pc-b">
      {viewer === "dealer" ? <>
        <p className="rva-price"><span className="rva-price-l">우리 회사 가격</span><span className="price">{won(x.price)}</span><span className="rva-sub">/ 묶음{x.per > 1 && ` · ${x.unit}당 ${won(x.price / x.per)}`} · 부가세 별도</span></p>
        {setPick && <Qty full hint name={x.name} value={picks.get(x.id) ?? NaN} moq={x.moq} step={x.step} off={x.stock === "out"} onChange={(v) => setPick(x.id, v)} onEmpty={(had) => had ? "목록에서 제외하려면 담기 막대의 「품목 제거」를 눌러 주십시오" : null} />}
      </> : <p className="rva-sub">{viewer === "guest" ? <><a className="rva-a" href="#로그인" onClick={stay}>로그인</a>하면 거래처 가격이 보입니다 · <a className="rva-a" href="#가입" onClick={stay}>거래처 가입</a></> : <><a className="rva-a" href="#가입-상태" onClick={stay}>가입 승인</a> 뒤 거래처 가격이 보입니다</>}</p>}
    </div>
  </article>
}
const usePicks = (init) => {
  const [m, set] = useState(() => new Map(init))
  return [m, (id, q) => set((o) => { const n = new Map(o); if (q == null) n.delete(id); else n.set(id, q); return n }), set]
}
function Cards({ p }) {
  const [picks, setPick] = usePicks([])
  return <><div className="cards">{PRODUCTS.slice(0, 4).map((x) => <Card key={x.id} {...{ p, x, picks, setPick, won: p.won }} />)}</div>
    <p className="rva-hint">재고 없음 · 손님 · 승인 전</p><div className="cards"><Card {...{ p, x: PRODUCTS[4], picks, setPick, won: p.won }} /><Card {...{ p, x: PRODUCTS[1], viewer: "guest" }} won={p.won} /><Card {...{ p, x: PRODUCTS[2], viewer: "waiting" }} won={p.won} /></div></>
}

/* ── 65r 항목마다 붙는 글 버튼 — 웹 cart-picker.tsx:521-600 · 757-775 */
const TextBtn = ({ className, ...q }) => <Button variant="ghost" className={cx("rva-tb", className)} {...q} />
// 누른 항목이 사라져도 포커스가 BODY로 떨어지지 않게 다음(없으면 앞) 항목의 같은 버튼으로, 항목이 없으면 그룹으로
const nextFocus = (e, box) => { const li = e.target.closest("li"), ul = li.parentElement, i = [...ul.children].indexOf(li), sel = e.target.closest(".rva-rm") ? ".rva-rm" : ".rva-tb", home = ul.closest(box); requestAnimationFrame(() => requestAnimationFrame(() => { const a = document.activeElement; if (a && a !== document.body && a.isConnected) return; const n = ul.isConnected ? ul.children[Math.min(i, ul.children.length - 1)]?.querySelector(sel) : null; (n ?? home?.querySelector(".rva-tb,.rva-bar-t") ?? (home?.isConnected ? home : null))?.focus() })) }
const Rejects = ({ rows, onDrop }) => <ul className="rva-rej">{rows.map(([id, why]) => <li key={id} data-rejected={id}><span>{byId[id].name} — {why}</span><TextBtn aria-label={`『${byId[id].name}』 품목 제거`} onPress={(e) => { nextFocus(e, "[data-rej-demo],[data-bar]"); onDrop(id) }}>제거</TextBtn></li>)}</ul>
const PRE = [["cb", "판매 중지된 상품입니다"], ["pb", "최소 주문 수량보다 적습니다"]]
function RejectDemo({ p }) {
  const { Al } = p, [a, setA] = useState(PRE), [b, setB] = useState([["tp", "재고가 모자랍니다"], ["bx", "주문 단위에 맞지 않습니다"], ["fl", "판매 중지된 상품입니다"]]), ref = useRef(null)
  return <div className="col rva-rejbox" ref={ref} tabIndex={-1} data-rej-demo>
    <div aria-live="polite" className="rva-live">
      {a.length > 0 && <Al c="warning" t={`담기 전에 확인할 품목이 ${a.length}개 있습니다`}><Rejects rows={a} onDrop={(id) => setA(a.filter((r) => r[0] !== id))} /></Al>}
      {b.length > 0 && <Al c="warning" t="담지 못한 품목이 있습니다"><Rejects rows={b} onDrop={(id) => setB(b.filter((r) => r[0] !== id))} /><p className="rva-al-p">견적함은 한 품목이라도 걸리면 아무것도 담지 않습니다. 걸린 품목을 제거하고 다시 담아 주십시오.</p></Al>}
    </div>
    {b.length > 0 ? <div><TextBtn onPress={() => { setB([]); requestAnimationFrame(() => ref.current?.focus()) }}>담지 못한 품목 {b.length}개 제거</TextBtn></div> : <div><Button variant="outline" onPress={() => { setA(PRE); setB([["tp", "재고가 모자랍니다"]]) }}>다시 보기</Button></div>}
  </div>
}

/* ── 60r 하단 담기 바 — 웹 cart-picker.tsx:277-858 */
const OUTCOME = [["part", "일부 거절"], ["all", "모두 담김"], ["down", "연결 끊김"]]
function PickFrame({ p }) {
  const { won, notify } = p
  const [picks, setPick, setAll] = usePicks([["bx", 2], ["pb", 5], ["cb", 1], ["fl", 3]])
  const [mode, setMode] = useState("part")
  const frame = useRef(null), last = useRef(null)
  return <>
    <div className="row" role="group" aria-label="담은 결과">{OUTCOME.map(([k, t]) => <button key={k} type="button" className="fchip" data-t={t} aria-pressed={mode === k} onClick={() => setMode(k)}><span className="bx" data-t={t}>{t}</span></button>)}</div>
    <div className="rva-frame" ref={frame} onFocusCapture={(e) => {
      const t = e.target, bar = frame.current.querySelector(".rva-bar")
      if (bar?.contains(t)) return
      last.current = t.closest("[data-qty]")?.querySelector("input") ?? t
      // 키보드 포커스가 바 밑에 깔리지 않게(손가락 · 마우스는 누르는 도중 화면을 옮기지 않는다)
      if (bar && t.matches(":focus-visible") && t.getBoundingClientRect().bottom > bar.getBoundingClientRect().top) t.scrollIntoView({ block: "nearest" })
    }}>
      <div className="rva-frame-in"><div className="cards">{PRODUCTS.map((x) => <Card key={x.id} {...{ p, x, picks, setPick, won }} />)}</div></div>
      <Bar {...{ p, picks, setPick, setAll, mode, setMode, frame, last, won, notify }} />
    </div>
  </>
}
function Bar({ p, picks, setPick, setAll, mode, setMode, frame, last, won, notify }) {
  const { Al, Keep } = p, uid = useId()
  const [open, setOpen] = useState(true), [busy, setBusy] = useState(null), [rej, setRej] = useState([]), [from, setFrom] = useState("cart"), [err, setErr] = useState(null), [clear, setClear] = useState(false)
  const bar = useRef(null), visible = picks.size > 0
  useEffect(() => {
    const el = bar.current, f = frame.current
    if (!visible || !el || !f) return
    const set = () => f.style.setProperty("--rva-float", Math.ceil(el.offsetHeight) + "px")
    set(); const ro = new ResizeObserver(set); ro.observe(el)
    return () => { ro.disconnect(); f.style.removeProperty("--rva-float") }
  }, [visible])
  // 바가 사라지면 포커스는 마지막으로 만진 수량 필드로(R35)
  const keepFocus = () => { const el = bar.current, back = last.current; let k = 0; const tick = () => { if (el?.isConnected) return void (++k < 60 && requestAnimationFrame(tick)); const a = document.activeElement; if (a && a !== document.body) return; (back?.isConnected ? back : frame.current?.querySelector("input"))?.focus() }; requestAnimationFrame(tick) }
  const rows = [...picks].sort(([a], [b]) => a.localeCompare(b)), bad = rej.filter(([id]) => picks.has(id))
  const total = rows.reduce((a, [, q]) => a + q, 0), amount = rows.reduce((a, [id, q]) => a + byId[id].price * q, 0)
  const drop = (ids) => { const n = new Map(picks); ids.forEach((i) => n.delete(i)); if (!n.size) keepFocus(); setAll(n); setRej(rej.filter(([i]) => !ids.includes(i))); setErr(null) }
  const send = async (to) => {
    if (busy) return
    setBusy(to); setErr(null); setRej([]); setFrom(to); await wait(700); setBusy(null)
    if (mode === "down") { setErr(to); setMode("all"); return }
    const no = mode === "part" && picks.has("cb") ? [["cb", "판매 중지된 상품입니다"]] : []
    if (no.length && to === "quote") return setRej(no)
    const done = rows.length - no.length
    setRej(no)
    const left = new Map(rows.filter(([id]) => no.some((r) => r[0] === id)))
    if (!left.size) keepFocus()
    setAll(left)
    if (done) notify("success", `${done}개 품목을 ${to === "cart" ? "장바구니에" : "견적함에"} 담았습니다`, { description: no.length ? `${no.length}개 품목은 담지 못했습니다 — 아래에서 사유를 확인해 주십시오.` : undefined, link: to === "cart" ? "장바구니 보기" : "견적함 보기" })
  }
  if (!visible) return null
  const label = (to, t, I) => [<><I aria-hidden size={16} />{t}</>, <><I aria-hidden size={16} />다시 시도</>, <><Spinner size="sm" color="current" />담는 중</>]
  const at = (to) => (busy === to ? 2 : err === to ? 1 : 0)
  return <>
    <div ref={bar} className="rva-bar" data-bar>
      <div aria-live="polite" className="rva-live">
        {bad.length > 0 && <Al c="warning" t="담지 못한 품목이 있습니다"><Rejects rows={bad} onDrop={(id) => drop([id])} />{from === "quote" && <p className="rva-al-p">견적함은 한 품목이라도 걸리면 아무것도 담지 않습니다. 걸린 품목을 제거하고 다시 담아 주십시오.</p>}</Al>}
        {err && <Al c="danger" t="연결이 끊겼습니다" d="담은 것이 없습니다. 「다시 시도」를 눌러 주십시오. 두 번 눌러도 한 번만 담깁니다." />}
      </div>
      <div className="rva-bar-h">
        <Button variant="ghost" className="rva-bar-t" aria-expanded={open} aria-controls={uid + "l"} onPress={() => setOpen(!open)}><span><strong className="n">{rows.length}</strong>개 품목 · <span className="n">{num(total)}</span>묶음</span><span className="vh2">{open ? " — 선택한 품목 접기" : " — 선택한 품목 보기"}</span>{open ? <ChevronDown aria-hidden /> : <ChevronUp aria-hidden />}</Button>
        <Button variant="ghost" className="rva-clear" onPress={() => setClear(true)}>전체 비우기</Button>
      </div>
      {/* 펼침 · 접음 200ms(행 높이 0fr ↔ 1fr). 접힌 동안 inert */}
      <div className="rva-fold" data-open={open} inert={!open}><div className="rva-fold-in"><ul id={uid + "l"} className="rva-list" aria-label="선택한 품목">{rows.map(([id, q]) => { const x = byId[id], min = q <= x.moq
        return <li key={id} data-pick={id}>
          <a href={"#상품-" + id} onClick={stay} className="rva-list-n" title={x.name}>{x.name}</a>
          {x.stock === "low" && <span className="rva-sub rva-low">재고 적음 — 담을 때 재고를 확인합니다</span>}
          <span className="rva-list-a n">{won(x.price * q)}</span>
          <span className="rva-nud"><Button isIconOnly variant="outline" isDisabled={min} aria-label={`『${x.name}』 선택한 수량 줄이기${min ? ` — 최소 주문 수량 ${x.moq}묶음이라 더 줄일 수 없습니다` : ""}`} onPress={() => setPick(id, Math.max(x.moq, q - x.step))}><Minus aria-hidden /></Button><span className="n">{num(q)}묶음</span><Button isIconOnly variant="outline" aria-label={`『${x.name}』 선택한 수량 늘리기`} onPress={() => setPick(id, q + x.step)}><Plus aria-hidden /></Button></span>
          <Button variant="ghost" className="rva-rm" aria-label={`『${x.name}』 품목 제거`} onPress={(e) => { nextFocus(e, "[data-bar]"); drop([id]) }}>품목 제거</Button>
        </li> })}</ul></div></div>
      <div className="rva-bar-f">
        <p className="rva-sum">합계 <strong className="n">{won(amount)}</strong>(부가세 별도) <span className="rva-sub">장바구니에서 현재 가격으로 다시 계산합니다.</span></p>
        {bad.length > 0 && <TextBtn onPress={() => { drop(bad.map(([i]) => i)); requestAnimationFrame(() => bar.current?.querySelector(".rva-bar-t")?.focus()) }}>담지 못한 품목 {bad.length}개 제거</TextBtn>}
        <div className="rva-bar-b">
          <Button variant="outline" isPending={busy === "quote"} isDisabled={busy === "cart"} onPress={() => send("quote")}><Keep i={at("quote")} of={label("quote", "견적함에 담기", ReceiptText)} /></Button>
          <Button isPending={busy === "cart"} isDisabled={busy === "quote"} onPress={() => send("cart")}><Keep i={at("cart")} of={label("cart", "장바구니에 담기", ShoppingCart)} /></Button>
        </div>
      </div>
    </div>
    <Confirm open={clear} onOpenChange={setClear} title={`담을 목록 ${rows.length}개 품목을 모두 비우시겠습니까?`} cancel="취소" action="비우기" onConfirm={() => { setClear(false); keepFocus(); setRej([]); setErr(null); setAll(new Map()) }} />
  </>
}

/* ── 42r 담은 항목 카드 — 웹 cart-view.tsx:255-398 · basket-view.tsx:194-296 */
const LINES = [
  { id: "bx", qty: 4, notice: "price" }, { id: "fl", qty: 3, down: true }, { id: "pb", qty: 12, notice: "rule" }, { id: "cb", qty: 10000, notice: "short" }, { id: "tp", qty: 1, notice: "gone" },
]
const CART_NOTE = { price: ["wn", (x, won) => `가격이 바뀌었습니다 — 담을 때 ${won(x.price - 500)} → 현재 ${won(x.price)}`], short: ["bd", () => "재고가 모자랍니다 — 수량을 줄이거나 삭제해 주십시오"], rule: ["bd", (x) => `수량이 주문 기준에 맞지 않습니다 — 최소 ${x.moq}묶음 · ${x.step}묶음 단위로 수량을 수정해 주십시오`], gone: ["bd", () => "주문할 수 없는 상품입니다(판매 중지 · 거래처 미공개)"] }
const QUOTE_NOTE = { gone: ["bd", () => "판매가 중지되었거나 공개되지 않은 품목입니다. 삭제한 뒤 견적을 요청해 주십시오."], rule: ["bd", (x) => `수량이 주문 기준(최소 ${x.moq}묶음 · ${x.step}묶음 단위)에 맞지 않습니다. 수량을 수정해 주십시오.`], short: ["wn", () => "재고가 수량보다 적습니다. 견적은 요청할 수 있으며, 주문할 때 재고를 다시 확인합니다."] }
function Lines({ p, quote, init }) {
  const { won, Bang, No } = p
  const [lines, setLines] = useState(init), [busy, setBusy] = useState(null), [errs, setErrs] = useState({}), [gone, setGone] = useState(null), [sent, setSent] = useState(0)
  const root = useRef(null), undoBtn = useRef(null), focusTo = useRef(null), tried = useRef({})
  useEffect(() => { const t = focusTo.current; if (!t) return; focusTo.current = null; (t === "undo" ? undoBtn.current : root.current?.querySelector(`[data-remove="${t}"]`))?.focus() }, [lines, gone])
  const change = async (l, q) => {
    if (busy || q === l.qty) return
    setBusy(l.id); setErrs((e) => ({ ...e, [l.id]: null })); await wait(350); setBusy(null)
    if (l.down && !tried.current[l.id]) { tried.current[l.id] = true; return setErrs((e) => ({ ...e, [l.id]: q })) }
    setLines((a) => a.map((y) => y.id === l.id ? { ...y, qty: q, notice: y.notice === "rule" && q % byId[l.id].step === 0 ? null : y.notice === "short" && q < 100 ? null : y.notice } : y))
  }
  const remove = (l, i) => { const next = lines[i + 1]?.id ?? lines[i - 1]?.id; setGone({ l, i }); setLines(lines.filter((y) => y.id !== l.id)); focusTo.current = next ?? "undo" }
  const undo = () => { const n = [...lines]; n.splice(gone.i, 0, gone.l); focusTo.current = gone.l.id; setLines(n); setGone(null) }
  const notes = quote ? QUOTE_NOTE : CART_NOTE
  const Root = quote ? "form" : "div"
  return <Root ref={root} className="rva-lines" {...(quote ? { noValidate: true, "aria-label": "견적 요청", onSubmit: (e) => { e.preventDefault(); setSent(sent + 1) } } : {})} data-sent={sent} data-lines={quote ? "quote" : "cart"}>
    <div className={gone ? "rva-undo" : "rva-undo0"}><p role="status">{gone ? `『${byId[gone.l.id].name}』 상품을 삭제했습니다.` : ""}</p>{gone && <Button ref={undoBtn} variant="outline" onPress={undo}><RotateCcw aria-hidden />실행 취소</Button>}</div>
    {lines.length ? <ul className="rva-ln-l">{lines.map((l, i) => { const x = byId[l.id], nt = l.notice && notes[l.notice], bad = nt?.[0] === "bd", er = errs[l.id] != null
      return <li key={l.id} className="rva-ln" data-bad={bad || er || undefined} data-line={l.id}>
        <Thumb src={x.src} cat={x.cat} />
        <div className="rva-ln-i">
          <p className="rva-sub n">{x.sku}</p>
          <a href={"#상품-" + x.id} onClick={stay} className="rva-ln-n">{x.name}</a>
          <p className="rva-sub">{x.spec}{quote ? ` · 최소 ${x.moq}묶음 · ${x.step}묶음 단위` : ` · ${won(x.price)} / 묶음`}</p>
          {!quote && x.noReturn && <p className="rva-mark rva-bad">반품 불가 품목</p>}
          {nt && <p className={cx("rva-ln-m", bad ? "rva-bad" : "rva-warn")}>{bad ? <No size={14} /> : <Bang size={14} />}<span>{nt[1](x, won)}</span></p>}
          {er && <div className="rva-ln-e" role="alert"><p className="rva-ln-m rva-bad"><No size={14} /><span><b>수량을 저장하지 못했습니다</b><br /><span className="rva-sub">연결이 끊겼습니다. 다시 시도해 주십시오.</span></span></p><Button variant="outline" onPress={() => change(l, errs[l.id])}>다시 시도</Button></div>}
        </div>
        <div className="rva-ln-r">
          <Qty name={x.name} value={l.qty} moq={x.moq} step={x.step} off={!quote && l.notice === "gone"} ro={busy !== null} onChange={(v) => change(l, v)} />
          {!quote && <p className="rva-ln-t"><span className="vh2">금액 </span><span className="price">{won(x.price * l.qty)}</span></p>}
          <Button variant="ghost" className="rva-ln-d" isDisabled={busy !== null} data-remove={l.id} aria-label={`『${x.name}』 삭제`} onPress={() => remove(l, i)}><Trash2 aria-hidden />삭제</Button>
        </div>
      </li> })}</ul> : <div className="empty"><div className="s">{quote ? "견적함이 비었습니다" : "장바구니가 비었습니다"}</div><p className="x">상품 목록이나 상세에서 수량을 넣고 담아 주십시오.</p></div>}
    {quote && lines.length > 0 && <div className="row"><Button type="submit" isDisabled={busy !== null}>견적 요청하기</Button><span className="x" role="status">요청 {sent}회</span></div>}
  </Root>
}

/* ── 49r 분류 타일 — 웹 components/home/home-sections.tsx:224-264 */
const TILES = [["box", "골판지 박스", 128], ["bag", "봉투", 64], ["tape", "테이프", 31], ["fill", "완충재", 42], ["film", "스트레치 필름과 랩", 12], ["label", "라벨", 27], ["band", "결속 밴드", 9], ["glove", "작업용 장갑과 안전 보호구", 18]]
function Tile({ icon, name, n }) {
  const ref = useRef(null), [cut, setCut] = useState(false), I = CAT[icon]
  useEffect(() => { const el = ref.current, f = () => setCut(el.scrollWidth > el.clientWidth), ro = new ResizeObserver(f); ro.observe(el); document.fonts?.ready.then(f); return () => ro.disconnect() }, [])
  return <Tooltip delay={200} isDisabled={!cut}><Link href={"#분류-" + icon} onClick={stay} className="lcard rva-tile"><I aria-hidden size={24} strokeWidth={1.6} /><span ref={ref} className="rva-tile-n">{name}</span><span className="rva-sub n">{n}개</span></Link><Tooltip.Content>{name}</Tooltip.Content></Tooltip>
}

/* ── 92r 사진 관리 — 어드민 app/(admin)/products/_components/product-photos.tsx */
const LIMIT = 5, OKTYPE = ["image/jpeg", "image/png", "image/webp"]
const MOVES = { up: ["위로", ArrowUp], down: ["아래로", ArrowDown], first: ["대표 지정", Star] }
const BROKEN = "data:image/png;base64,iVBORw0KGgo="
function Photos({ p, name }) {
  const { No, Keep } = p
  const [list, setList] = useState([{ key: "a", src: SHOTS[0] }, { key: "b", src: SHOTS[1] }, { key: "c", src: BROKEN }, { key: "d", src: SHOTS[3] }])
  const [cover, setCover] = useState("b")
  const [pend, setPend] = useState([{ id: "p1", file: "옆면-보강-사진.jpg", src: SHOTS[4], state: "failed", retry: true, why: "연결이 끊겼습니다 — 잠시 뒤 다시 시도해 주십시오." }, { id: "p2", file: "IMG_2041.HEIC", state: "failed", why: "업로드할 수 없는 형식입니다 — JPG · PNG로 업로드해 주십시오(WebP도 됩니다)." }])
  const [status, setStatus] = useState(""), [del, setDel] = useState(null)
  const busyRef = useRef(false), [busy, setBusy] = useState(false), listRef = useRef(list), btns = useRef(new Map()), title = useRef(null), up = useRef(null), addIn = useRef(null), repIn = useRef(null), repKey = useRef(null), seq = useRef(0)
  useEffect(() => { listRef.current = list }, [list])
  const full = list.length >= LIMIT, uploading = pend.some((x) => x.state === "uploading")
  useEffect(() => { if (!uploading) return; const h = (e) => e.preventDefault(); window.addEventListener("beforeunload", h); return () => window.removeEventListener("beforeunload", h) }, [uploading])
  const img = (n) => `이미지 ${n}`
  const ref = (k, a) => (el) => { btns.current.set(k + ":" + a, el) }
  // 옮긴 뒤 포커스는 같은 사진의 같은 버튼으로, 그 버튼이 없어지면 옆 버튼으로
  const focusLater = (k, a) => requestAnimationFrame(() => requestAnimationFrame(() => { for (const b of a === "down" ? [a, "up", "replace"] : [a, "down", "up", "replace"]) { const el = btns.current.get(k + ":" + b); if (el?.isConnected) return el.focus() } title.current?.focus() }))
  const begin = () => { if (busyRef.current) { setStatus("이미지를 저장하는 중입니다. 끝난 뒤 다시 눌러 주십시오."); return false } busyRef.current = true; setBusy(true); return true }
  const end = () => { busyRef.current = false; setBusy(false) }
  const move = async (i, to, a) => { if (!begin()) return; await wait(150); const n = [...list], [x] = n.splice(i, 1); n.splice(to, 0, x); setList(n); end(); setStatus(`${josa(img(i + 1), "을", "를")} ${to + 1}번째로 이동했습니다`); focusLater(x.key, a) }
  const first = async (i) => { if (!begin()) return; await wait(150); setCover(list[i].key); end(); setStatus(`${josa(img(i + 1), "을", "를")} 대표로 지정했습니다`); focusLater(list[i].key, "first") }
  const after = (k) => { const ks = list.map((x) => x.key).filter((y) => y !== k); return k === cover ? (ks[0] ?? null) : cover }
  const remove = async (k) => {
    if (!begin()) return
    const i = list.findIndex((x) => x.key === k), n = list.filter((x) => x.key !== k), nc = after(k)
    setList(n); setCover(nc); end()
    setStatus(`${josa(img(i + 1), "을", "를")} 삭제했습니다(총 ${n.length}장)` + (k === cover && nc ? ` · 대표는 이미지 ${n.findIndex((x) => x.key === nc) + 1}` : ""))
    const nx = n[Math.min(i, n.length - 1)]; setDel(null); if (nx) setTimeout(() => focusLater(nx.key, "remove"), 350); else setTimeout(() => up.current?.focus(), 350)
  }
  const upload = async (x) => {
    setPend((a) => a.map((y) => y.id === x.id ? { ...y, state: "uploading" } : y)); await wait(1200)
    const ok = await new Promise((r) => { const im = new Image(); im.onload = () => r(true); im.onerror = () => r(false); im.src = x.src })
    if (!ok) { setPend((a) => a.map((y) => y.id === x.id ? { ...y, state: "failed", retry: false, why: "이미지를 읽지 못했습니다 — 파일이 깨졌거나 이미지가 아닙니다." } : y)); return false }
    const cur = listRef.current
    if (!x.replace && cur.length >= LIMIT) { setPend((a) => a.map((y) => y.id === x.id ? { ...y, state: "failed", retry: false, why: `최대 장수를 넘어 업로드하지 않았습니다 — 이미지는 ${LIMIT}장까지입니다. 하나를 삭제한 뒤 다시 업로드해 주십시오.` } : y)); return false }
    const key = "n" + ++seq.current, item = { key, src: x.src }
    const n = x.replace ? cur.map((y) => y.key === x.replace ? item : y) : [...cur, item]
    listRef.current = n; setList(n); setPend((a) => a.filter((y) => y.id !== x.id))
    setCover((c) => x.replace === c || !c ? key : c)
    if (x.replace) { setStatus(`${josa(img(n.findIndex((y) => y.key === key) + 1), "을", "를")} 변경했습니다`); focusLater(key, "replace") } else setStatus(`${josa(img(n.length), "을", "를")} 업로드했습니다(총 ${n.length}장)`)
    return true
  }
  const choose = async (files, replace) => {
    if (!files.length || !begin()) return
    let room = replace ? 1 : LIMIT - listRef.current.length
    const items = files.map((f) => { const id = "u" + ++seq.current
      if (!OKTYPE.includes(f.type)) return { id, file: f.name, state: "failed", why: "업로드할 수 없는 형식입니다 — JPG · PNG로 업로드해 주십시오(WebP도 됩니다)." }
      if (room-- <= 0) return { id, file: f.name, state: "failed", why: `최대 장수를 넘어 업로드하지 않았습니다 — 이미지는 ${LIMIT}장까지입니다. 하나를 삭제한 뒤 다시 업로드해 주십시오.` }
      return { id, file: f.name, src: URL.createObjectURL(f), state: "uploading", retry: true, replace } })
    setPend((a) => [...a, ...items])
    let done = 0; for (const x of items) if (x.state === "uploading" && (await upload(x))) done++
    const miss = items.length - done; if (miss) setStatus(`이미지 ${done ? `${done}장 업로드 · ` : ""}${miss}장 업로드 실패(총 ${listRef.current.length}장)`)
    end()
  }
  const pick = (e, rep) => { const f = [...e.currentTarget.files]; e.currentTarget.value = ""; choose(rep ? f.slice(0, 1) : f, rep) }
  const Mv = ({ a, n, show, k, on }) => { const [t, I] = MOVES[a]; return show ? <Button ref={ref(k, a)} variant="outline" className="rva-ph-b" aria-label={`이미지 ${n} ${t}`} onPress={on}><I aria-hidden />{t}</Button> : <Button aria-hidden isDisabled variant="outline" className="rva-ph-b rva-gone"><I aria-hidden />{t}</Button> }
  return <div className="panel rva-ph" role="region" aria-labelledby="rva-ph-t">
    <div><h4 className="s" id="rva-ph-t" ref={title} tabIndex={-1}>이미지</h4><p className="x">대표 이미지가 거래처의 상품 카드 · 장바구니 · 견적함에 보입니다. 「대표 지정」은 순서를 변경하지 않습니다. 누를 때마다 바로 저장합니다.</p></div>
    <input ref={addIn} type="file" accept={OKTYPE.join(",")} multiple hidden aria-label="업로드할 이미지 선택" data-in="add" onChange={(e) => pick(e)} />
    <input ref={repIn} type="file" accept={OKTYPE.join(",")} hidden aria-label="변경할 이미지 선택" data-in="rep" onChange={(e) => { const k = repKey.current; repKey.current = null; if (k) pick(e, k) }} />
    <div className="rva-ph-u"><Button ref={up} variant="outline" isDisabled={full} isPending={uploading} onPress={() => { if (busyRef.current) begin(); else addIn.current.click() }}><Keep i={uploading ? 1 : 0} of={[<><ImagePlus aria-hidden />이미지 업로드</>, <><Spinner size="sm" color="current" />업로드 중</>]} /></Button><span className="x n" data-count>{list.length} / {LIMIT}장</span>{full && <span className="rva-ph-full">이미지는 {LIMIT}장까지입니다. 하나를 삭제하면 더 업로드할 수 있습니다.</span>}</div>
    <p role="status" className="rva-ph-st">{status}</p>
    {list.length + pend.length === 0 ? <div className="empty"><p className="x">이미지가 없습니다. 거래처 화면에는 분류 아이콘이 보입니다.</p></div> : <ol className="rva-ph-l" aria-label={`${name} 이미지`} aria-busy={busy}>
      {list.map((x, i) => <li key={x.key} data-photo={x.key}><PhotoBox src={x.src} alt={`${name} 이미지 ${i + 1}`} />
        <div className="rva-ph-n"><span className="n">이미지 {i + 1}</span>{x.key === cover && <Chip variant="soft" data-cover><Star aria-hidden fill="currentColor" /><Chip.Label>대표</Chip.Label></Chip>}</div>
        <div className="rva-ph-a">
          {Mv({ a: "up", n: i + 1, show: i > 0, k: x.key, on: () => move(i, i - 1, "up") })}
          {Mv({ a: "down", n: i + 1, show: i < list.length - 1, k: x.key, on: () => move(i, i + 1, "down") })}
          {Mv({ a: "first", n: i + 1, show: x.key !== cover, k: x.key, on: () => first(i) })}
          <Button ref={ref(x.key, "replace")} variant="outline" className="rva-ph-b" aria-label={`이미지 ${i + 1} 변경`} onPress={() => { if (busyRef.current) return void begin(); repKey.current = x.key; repIn.current.click() }}><Replace aria-hidden />변경</Button>
          <Button ref={ref(x.key, "remove")} variant="ghost" className="rva-ph-b rva-ph-x" aria-label={`이미지 ${i + 1} 삭제`} onPress={() => { if (busyRef.current) return void begin(); setDel(x.key) }}><Trash2 aria-hidden />삭제</Button>
        </div></li>)}
      {pend.map((x) => <PendRow key={x.id} {...{ x, No }} onRetry={async () => { if (!begin()) return; await upload(x); end() }} onDismiss={() => setPend((a) => a.filter((y) => y.id !== x.id))} />)}
    </ol>}
    <Confirm open={del !== null} onOpenChange={(o) => { if (o) return; const k = del; setDel(null); setTimeout(() => btns.current.get(k + ":remove")?.focus(), 350) }} title={`${josa(img(list.findIndex((x) => x.key === del) + 1), "을", "를")} 삭제하시겠습니까?`} body={"삭제한 이미지는 복구할 수 없습니다. 거래처 화면에서도 바로 사라집니다." + (del && del === cover && after(del) ? ` 대표 이미지가 이미지 ${list.findIndex((x) => x.key === after(del)) + 1}`+ (list.findIndex((x) => x.key === after(del)) === 2 ? "으로" : "로") + " 변경됩니다." : "")} action="삭제" onConfirm={() => remove(del)} />
  </div>
}
function PhotoBox({ src, alt }) {
  const [bad, setBad] = useState(false)
  return <div className="rva-ph-i">{bad ? <ImageOff role="img" aria-label={`${alt} — 불러오지 못했습니다`} /> : <img src={src} alt={alt} onError={() => setBad(true)} />}</div>
}
const PendRow = ({ x, No, onRetry, onDismiss }) => { const f = x.state === "failed"; return <li data-pend={x.state}><div className="rva-ph-i rva-ph-d">{f ? <span className="rva-bad"><No size={20} /></span> : <LoaderCircle aria-hidden className="rva-spin" />}</div><div className="rva-ph-p"><span><b>{f ? "업로드하지 못했습니다" : "업로드 중"}</b> — {x.file}</span>{f && <span className="rva-bad">{x.why}</span>}</div>{f && <div className="rva-ph-a">{x.retry && <Button variant="outline" className="rva-ph-b" aria-label={`${x.file} 다시 업로드`} onPress={onRetry}><RotateCcw aria-hidden />다시 업로드</Button>}<Button variant="ghost" className="rva-ph-b" aria-label={`${x.file} 알림 닫기`} onPress={onDismiss}>닫기</Button></div>}</li> }

export function PartA(p) {
  const { S, G, No } = p
  return <><G t="복원: 사진 · 수량 · 담기" />
    <S n="90r" t="사진 넘김"><div className="rva-w"><Gallery name="이중골 택배 박스 A-12" images={SHOTS} /></div></S>
    <S n="50r" t="상품 카드 + 카드 수량 칸"><Cards p={p} /></S>
    <S n="42r" t="담은 줄 카드"><h4 className="s">장바구니</h4><Lines p={p} init={LINES} /><h4 className="s">견적함</h4><Lines p={p} quote init={[{ id: "bx", qty: 2 }, { id: "pb", qty: 7, notice: "rule" }, { id: "cb", qty: 1000, notice: "short" }]} /></S>
    <S n="60r" t="아래 담기 막대"><PickFrame p={p} /></S>
    <S n="65r" t="알림 안의 줄마다 붙는 글 버튼"><RejectDemo p={p} /></S>
    <S n="16r" t="수량 칸"><QtyDemo /></S>
    <S n="49r" t="분류 타일"><ul className="rva-tiles">{TILES.map(([icon, name, n]) => <li key={icon}><Tile {...{ icon, name, n }} /></li>)}</ul></S>
    <S n="92r" t="사진 관리"><Photos p={p} name="이중골 택배 박스 A-12" /><p className="rva-hint">업로드 중인 줄</p><ol className="rva-ph-l rva-ph"><PendRow No={No} x={{ state: "uploading", file: "윗면-사진.png" }} /></ol></S>
  </>
}
