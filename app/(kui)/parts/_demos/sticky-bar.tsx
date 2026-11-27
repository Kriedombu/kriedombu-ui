"use client"

import { useRef, useState } from "react"
import { useSearchParams } from "next/navigation"
import {
  Alert,
  Button,
  ConfirmDialog,
  StickyBar,
  StickyBarItem,
  notify,
} from "kriedombu-ui"

import { EN60, KO60, Section } from "./_section"

type Pick = {
  id: string
  name: string
  qty: number
  min: number
  price: number
}
const FIRST: Pick[] = [
  { id: "box", name: "택배박스 2호", qty: 2, min: 2, price: 12000 },
  { id: "tape", name: "포장 테이프", qty: 5, min: 1, price: 3500 },
  { id: "bag", name: "완충 봉투", qty: 1, min: 1, price: 8000 },
]
const won = (n: number) => `${n.toLocaleString("ko-KR")}원`

/** 담기 막대 — 펼친 목록 · 합계 · 단추 둘 · 거절 알림 · 전체 비우기 */
function Cart({
  many = 0,
  hasReturn = false,
}: {
  many?: number
  hasReturn?: boolean
}) {
  const [picks, setPicks] = useState<Pick[]>(() =>
    many
      ? Array.from({ length: many }, (_, i) => ({
          id: `p${i}`,
          name: i % 2 ? EN60 : KO60,
          qty: 1,
          min: 1,
          price: 1234567890,
        }))
      : FIRST
  )
  const [busy, setBusy] = useState<"cart" | "quote" | null>(null)
  const [sent, setSent] = useState(0)
  const [isRejected, setRejected] = useState(false)
  const [isClearing, setClearing] = useState(false)
  const [hidden, setHidden] = useState(0)
  const back = useRef<HTMLButtonElement>(null)
  const total = picks.reduce((a, p) => a + p.price * p.qty, 0)
  const set = (id: string, qty: number) =>
    setPicks((x) => x.map((p) => (p.id === id ? { ...p, qty } : p)))
  const send = (to: "cart" | "quote") => {
    setBusy(to)
    setSent((n) => n + 1)
    setRejected(false)
    setTimeout(() => {
      setBusy(null)
      if (to === "quote") setRejected(true)
      else {
        notify.success("장바구니에 담았습니다.")
        setPicks([])
      }
    }, 600)
  }
  return (
    <>
      <div className="demo-col" style={{ maxWidth: 360 }}>
        {Array.from({ length: 12 }, (_, i) => (
          <div key={i} data-slot="quantity-field" className="demo-row">
            <label htmlFor={`q${i}`}>{i + 1}번 상품 수량</label>
            <input
              id={`q${i}`}
              data-testid={`q${i}`}
              className="border px-2"
              style={{ minHeight: 32, width: 80 }}
            />
            <Button variant="outline" size="sm" data-testid={`more${i}`}>
              담기
            </Button>
          </div>
        ))}
        <div style={{ height: 400 }} />
        <Button variant="outline" data-testid="tail" ref={back}>
          맨 아래 단추
        </Button>
        <output data-testid="sent">{sent}</output>
        <output data-testid="hidden">{hidden}</output>
      </div>
      {picks.length > 0 && (
        <StickyBar
          data-testid="bar"
          detailLabel={
            <>
              <strong>{picks.length}</strong>개 품목
            </>
          }
          detail={picks.map((p) => (
            <StickyBarItem
              key={p.id}
              data-testid={`item-${p.id}`}
              name={p.name}
              href={`/parts/sticky-bar?item=${p.id}`}
              note={p.id === "bag" ? "재고 적음" : undefined}
              amount={won(p.price * p.qty)}
              quantity={`${p.qty}묶음`}
              lessLock={
                p.qty <= p.min
                  ? `최소 주문 수량 ${p.min}묶음이라 더 줄일 수 없습니다`
                  : undefined
              }
              onLess={() => set(p.id, p.qty - 1)}
              onMore={() => set(p.id, p.qty + 1)}
              onRemove={() => setPicks((x) => x.filter((y) => y !== p))}
            />
          ))}
          onClear={() => setClearing(true)}
          summaryLabel="합계"
          summaryValue={won(total)}
          summaryNote="(부가세 별도)"
          notice={
            isRejected && (
              <Alert
                tone="warning"
                title="담지 못한 품목이 있습니다"
                description="견적함은 한 품목이라도 걸리면 아무것도 담지 않습니다."
              />
            )
          }
          onHidden={() => setHidden((n) => n + 1)}
          returnFocus={hasReturn ? back : undefined}
        >
          <Button
            variant="outline"
            data-testid="quote"
            isPending={busy === "quote"}
            pendingLabel="담는 중"
            onPress={() => send("quote")}
          >
            견적함에 담기
          </Button>
          <Button
            data-testid="cart"
            isPending={busy === "cart"}
            pendingLabel="담는 중"
            onPress={() => send("cart")}
          >
            장바구니에 담기
          </Button>
        </StickyBar>
      )}
      <ConfirmDialog
        isOpen={isClearing}
        onOpenChange={setClearing}
        icon={null}
        title={`담을 목록 ${picks.length}개 품목을 모두 비우시겠습니까?`}
        cancel="취소"
        action="비우기"
        onConfirm={() => setPicks([])}
      />
    </>
  )
}

/** 저장 막대(60+) */
function Save({ position }: { position: "fixed" | "sticky" }) {
  const [n, setN] = useState(0)
  return (
    <>
      <div className="demo-row">
        {[0, 1, 3, 100].map((v) => (
          <Button
            key={v}
            variant="outline"
            data-testid={`changed-${v}`}
            onPress={() => setN(v)}
          >
            바뀐 곳 {v}
          </Button>
        ))}
      </div>
      <div style={{ height: 300 }} />
      <StickyBar
        position={position}
        changed={n}
        summaryNote="가격 · 재고 · 설명"
        data-testid="save"
      >
        <Button variant="outline">취소</Button>
        <Button>저장</Button>
      </StickyBar>
    </>
  )
}

/** 글쇠판 · 안전 영역 없이도 접힌 채 시작하는 꼴(조절됨) */
function Folded() {
  const [isOpen, setOpen] = useState(false)
  return (
    <div
      className="demo-box"
      tabIndex={0}
      role="region"
      aria-label="접힌 막대 틀"
      style={{ maxHeight: 200, overflowY: "auto" }}
    >
      <p style={{ height: 160 }}>본문</p>
      <StickyBar
        position="sticky"
        detailLabel="3개 품목"
        detail={
          <>
            <StickyBarItem name="택배박스 2호" />
            <StickyBarItem name={KO60} />
            <StickyBarItem name="완충 봉투" />
          </>
        }
        isExpanded={isOpen}
        onExpandedChange={setOpen}
        summaryLabel="합계"
        summaryValue="54,500원"
        data-testid="folded"
      >
        <Button>담기</Button>
      </StickyBar>
    </div>
  )
}

export default function StickyBarDemo() {
  const q = useSearchParams()
  const bar = q.get("bar") ?? "cart"
  return (
    <>
      <Section id="frame" title="틀 안 — sticky">
        <div
          data-testid="frame"
          tabIndex={0}
          role="region"
          aria-label="틀"
          style={{
            height: 260,
            overflowY: "auto",
            border: "1px solid var(--border)",
          }}
        >
          <div className="demo-col" style={{ padding: 16 }}>
            {Array.from({ length: 12 }, (_, i) => (
              <Button key={i} variant="outline" data-testid={`in${i}`}>
                틀 안 단추 {i + 1}
              </Button>
            ))}
          </div>
          <StickyBar
            position="sticky"
            summaryLabel="합계"
            summaryValue="1,284,500원"
            data-testid="framed"
          >
            <Button>장바구니 담기</Button>
          </StickyBar>
        </div>
      </Section>
      <Section id="folded" title="접힌 채 · 조절됨">
        <Folded />
      </Section>
      <Section id="save-frame" title="저장 막대 — 바뀐 곳">
        <div
          style={{ height: 240, overflowY: "auto" }}
          tabIndex={0}
          role="region"
          aria-label="저장 틀"
        >
          {bar !== "save" && <Save position="sticky" />}
        </div>
      </Section>
      <Section id="cart" title="담기 막대 — 화면 아래에 고정">
        {bar === "cart" && (
          <Cart
            many={Number(q.get("many") ?? 0)}
            hasReturn={q.get("back") === "1"}
          />
        )}
        {bar === "save" && <Save position="fixed" />}
      </Section>
    </>
  )
}
