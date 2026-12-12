"use client"

import { useRef, useState, type ReactNode } from "react"
import { PackageOpen } from "lucide-react"
import {
  EmptyState,
  LineCard,
  LineCardList,
  Photo,
  QuantityField,
  useLineCard,
  type LineCardLine,
} from "kriedombu-ui"

import { EN60, KO60, Section } from "./_section"
import { TestOut } from "./_test-out"

type Item = LineCardLine & {
  code: string
  qty: number
  price: number
  spec: string
  notice?: { tone: "warning" | "danger"; text: string }
  returnable?: boolean
  /** 보조 줄을 통째로(스크린샷 비교 짝 — 데모 글 형식) */
  desc?: string
  /** 분류 그림(사진이 없을 때) */
  icon?: ReactNode
}
const START: Item[] = [
  {
    id: "p1",
    name: "이중골 택배 박스 A-12",
    code: "BX-A12",
    qty: 2,
    price: 14500,
    spec: "25개 묶음",
  },
  {
    id: "p2",
    name: "친환경 완충재 벌집지 롤",
    code: "PK-H50",
    qty: 1,
    price: 23900,
    spec: "너비 500mm · 100m",
    notice: { tone: "warning", text: "주문 단위 2묶음에 맞춰 주십시오" },
  },
  {
    id: "p3",
    name: "냉동 보관용 아이스팩 대형",
    code: "IC-L10",
    qty: 3,
    price: 31000,
    spec: "10개 묶음",
    returnable: false,
  },
  {
    id: "p4",
    name: "감열 라벨지 100×150",
    code: "LB-100",
    qty: 1,
    price: 9800,
    spec: "500장",
    notice: { tone: "danger", text: "판매가 중지되어 주문할 수 없습니다" },
  },
]
const won = (n: number) => `${n.toLocaleString("ko-KR")}원`
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

function Line({
  item,
  onQty,
  failQty,
  retry,
}: {
  item: Item
  onQty: (v: number) => void
  failQty?: number | null
  retry: () => void
}) {
  const { isBusy } = useLineCard()
  return (
    <LineCard
      data-testid={`line-${item.id}`}
      media={<Photo alt={item.name} ratio="1:1" fallbackIcon={item.icon} />}
      code={item.code}
      title={item.name}
      href={`/parts/line-card?p=${item.id}`}
      description={item.desc ?? `${item.spec} · 묶음 ${won(item.price)}`}
      mark={item.returnable === false ? "반품 불가 품목" : undefined}
      notice={item.notice}
      error={
        failQty != null
          ? {
              title: "수량을 저장하지 못했습니다",
              text: "연결을 확인한 뒤 다시 시도해 주십시오.",
              onRetry: retry,
            }
          : undefined
      }
      quantity={
        <QuantityField
          itemName={item.name}
          value={item.qty}
          minValue={1}
          isPending={isBusy}
          isDisabled={item.notice?.tone === "danger"}
          onChange={onQty}
        />
      }
      amount={won(item.qty * item.price)}
    />
  )
}

function Cart({
  id,
  items: start = START,
  failRemove,
}: {
  id: string
  items?: Item[]
  failRemove?: string
}) {
  const [items, setItems] = useState(start)
  const [busy, setBusy] = useState<string | null>(null)
  const [sent, setSent] = useState<number[]>([])
  const [fail, setFail] = useState<Record<string, number | null>>({})
  const [calls, setCalls] = useState({ remove: 0, undo: 0 })
  const gone = useRef<{ item: Item; at: number } | null>(null)
  const save = async (item: Item, v: number) => {
    setBusy(item.id)
    setSent((s) => [...s, v])
    await wait(400)
    setBusy(null)
    // 999는 끊김으로 실패한다
    if (v === 999) return setFail((f) => ({ ...f, [item.id]: v }))
    setFail((f) => ({ ...f, [item.id]: null }))
    setItems((all) => all.map((x) => (x.id === item.id ? { ...x, qty: v } : x)))
  }
  return (
    <>
      <LineCardList
        data-testid={id}
        label="담은 상품"
        lines={items}
        busyId={busy}
        renderLine={(l) => {
          const item = items.find((x) => x.id === l.id)!
          return (
            <Line
              item={item}
              onQty={(v) => void save(item, v)}
              failQty={fail[item.id]}
              retry={() => void save(item, 998)}
            />
          )
        }}
        onRemove={async (lineId) => {
          setCalls((c) => ({ ...c, remove: c.remove + 1 }))
          await wait(200)
          if (lineId === failRemove) return false
          const at = items.findIndex((x) => x.id === lineId)
          gone.current = { item: items[at], at }
          setItems((all) => all.filter((x) => x.id !== lineId))
          return true
        }}
        onUndo={async () => {
          setCalls((c) => ({ ...c, undo: c.undo + 1 }))
          await wait(200)
          const g = gone.current
          if (!g) return false
          setItems((all) => {
            const next = [...all]
            next.splice(g.at, 0, g.item)
            return next
          })
          return true
        }}
        empty={<EmptyState variant="line" title="장바구니가 비었습니다" />}
      />
      <TestOut data-testid={`${id}-sent`}>{sent.join(",")}</TestOut>
      <TestOut
        data-testid={`${id}-calls`}
      >{`${calls.remove}/${calls.undo}`}</TestOut>
    </>
  )
}

/** 폼 안의 장바구니 — 수량의 Enter가 폼을 제출하지 않는지 */
function Submits() {
  const [n, setN] = useState(0)
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        setN((x) => x + 1)
      }}
    >
      <Cart id="cart" />
      <TestOut data-testid="submits">{n}</TestOut>
    </form>
  )
}

export default function LineCardDemo() {
  return (
    <>
      <Section
        id="cart"
        title="장바구니 — 수량 · 삭제 · 실행 취소 · 저장 중 · 실패"
      >
        <Submits />
      </Section>
      <Section id="sample" title="시안 42r의 알림 없는 줄과 같은 줄">
        <Cart
          id="cart-s"
          items={[
            {
              id: "fl",
              name: "친환경 완충재 벌집지 롤",
              code: "FL-0500",
              qty: 3,
              price: 23900,
              spec: "너비 500mm · 1묶음 1롤",
              desc: "너비 500mm · 1묶음 1롤 · 23,900원 / 묶음",
              icon: <PackageOpen />,
            },
          ]}
        />
      </Section>
      <Section id="fail" title="삭제가 실패하면 줄을 남기고 실패 줄">
        <Cart id="fail" items={START.slice(0, 2)} failRemove="p1" />
      </Section>
      <Section
        id="narrow"
        title="부모 640 · 639 · 375 · 360 — 큰 금액 · 긴 이름 · 다섯 자리 수량"
      >
        <div className="demo-scroll" data-scroll-x="">
          {[640, 639, 375, 360].map((w) => (
            <div key={w} className="demo-box" style={{ width: w }}>
              <Cart
                id={`w-${w}`}
                items={[
                  {
                    id: "b1",
                    name: KO60,
                    code: "BIG-1",
                    qty: 99999,
                    price: 1200000,
                    spec: EN60,
                  },
                  {
                    id: "b2",
                    name: "대형 묶음",
                    code: "BIG-2",
                    qty: 10,
                    price: 31000000,
                    spec: "1묶음",
                  },
                ]}
              />
            </div>
          ))}
        </div>
      </Section>
      <Section id="empty" title="줄 0개">
        <Cart id="empty" items={[]} />
      </Section>
    </>
  )
}
