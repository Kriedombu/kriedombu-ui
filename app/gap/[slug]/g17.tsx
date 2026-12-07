"use client"

// 빈틈 G17 판정 쪽 — DetailPage 본문 칸(사진 칸) 따라옴 자리(docs/빈틈-G15-G27-조사.md G17 「판정 물음」 · 「모양 설명」).
// 진짜 DetailPage(asideWidth="half" · asideSticky — 견본 product-view.tsx와 같은 짝)에, 틀에 없는 본문 칸 따라옴은 이 파일의 감싸개(Follow)와
// 이음 CSS(../g17.css)로 흉내 낸다 — 구현이 아니다. 감싸개는 본문 칸 내용 전체(조사 4절 「.kui-page-main[data-follow="on"]」 자리)를 싸고,
// 길이 재기는 틀 page-aside.tsx와 같은 잣대(--kui-screen-h − 머리글 − 위 틈)를 숨은 막대로 잰다(G7-4 · G7-9).
// 질의(모르는 값은 첫 값):
//   cand=na|ga|da|now — G17-1. na mainSticky 따로 더함 · ga sticky 열거형("main" | "both") — 그림은 na와 같고 API만 다름 · da 두지 않음(사진이 위로 지나감)
//        · now 견본 지금(사진 칸 손 sticky — 머리글에 바로 붙음 · 길이 재기 · 낮은 화면 풀기 없음 · 부모 760부터)
//   top=sec|0 — G17-2 따라올 때 위 틈(na · ga). sec 머리글 + --kui-sec(옆칸과 같음) · 0 머리글에 바로
//   tall=off|on — G17-3 본문 칸이 쓸 수 있는 높이보다 길 때(na · ga). off 따라오지 않음(G7-4 · G7-9 잣대) · on 그래도 따라옴(긴 쪽 끝이 화면 밖)
//   both=ga|na|off — G17-4 옆칸 따라옴(asideSticky)도 켰을 때. ga 칸마다 따로 잼 · na 짧은 쪽 하나만 틀이 골라 따라오게 · off 옆칸 따라옴 끔
//   long=1 — 본문 칸에 설명 판을 더해 본문 칸을 화면보다 길게 · open=1 — 구매 칸 펼침 셋을 모두 열고 상품 정보 줄을 늘림(구매 칸을 사진 칸보다 길게)
import { useEffect, useRef, useState, type ReactNode } from "react"
import { Package } from "lucide-react"
import {
  Button,
  ButtonGroup,
  DetailList,
  DetailPage,
  DisclosureGroup,
  DisclosureItem,
  Gallery,
  Panel,
  Price,
  Prose,
  QuantityField,
  SiteFrame,
} from "kriedombu-ui"
import { NextNavLocation } from "kriedombu-ui/next"

import "../g17.css"
import type { GapQuery } from "./slugs"

/** 견본 상품 상세 글(lib/screens/screen-copy.ts detail과 같은 글) — 판정 쪽은 견본 화면 파일을 부르지 않는다(파생 시험) */
const c = {
  priceLabel: "거래처 단가",
  note: "부가세 포함",
  qtyLabel: "수량",
  cart: "장바구니 담기",
  quote: "견적 요청",
  info: "상품 정보",
  shipping: "배송과 반품",
  ask: "문의",
  shippingText:
    "평일 오후 2시 전 주문은 당일 출고합니다. 받은 날부터 7일 안에 반품할 수 있습니다.",
  askText: "상품 문의는 영업일 하루 안에 답합니다.",
  code: "상품 코드",
  spec: "규격",
  stock: "재고",
  photos: "상품 사진",
}
const HERE = (q = "") => `/gap/g17${q}`

const OPTS = {
  cand: ["na", "ga", "da", "now"],
  top: ["sec", "0"],
  tall: ["off", "on"],
  both: ["ga", "na", "off"],
  long: ["0", "1"],
  open: ["0", "1"],
} as const
type Opt = { [K in keyof typeof OPTS]: (typeof OPTS)[K][number] }

function read(q: GapQuery): Opt {
  return Object.fromEntries(
    Object.entries(OPTS).map(([k, all]) => [
      k,
      (all as readonly string[]).includes(q[k] ?? "") ? q[k] : all[0],
    ])
  ) as Opt
}

const P = {
  name: "스테인리스 작업대 1200",
  spec: "1200 × 600 × 800 mm · 스테인리스 304",
  code: "KD-1200-S",
  price: "1,280,000원",
}

const NAV = [
  { href: HERE(), label: "상품" },
  { href: HERE("?at=cart"), label: "장바구니" },
  { href: HERE("?at=help"), label: "도움말" },
]

/** 숨은 막대로 길이 식을 px로(틀 page-aside.tsx와 같은 길 — 변수가 rem · dvh라 셈 대신 그려서 잰다) */
function usableHeight(gap: string) {
  const probe = document.createElement("div")
  probe.style.cssText = `position:absolute;top:0;left:0;width:0;visibility:hidden;height:max(0px, calc(var(--kui-screen-h) - var(--kui-header-h) - ${gap}))`
  document.body.append(probe)
  const h = probe.offsetHeight
  probe.remove()
  return h
}

/** 크기 감시 — 일은 다음 그림에서(패키지 observeSize와 같은 꼴 · ResizeObserver loop를 남기지 않음) */
function watch(els: Element[], run: () => void) {
  let frame = 0
  const ro = new ResizeObserver(() => {
    if (frame) return
    frame = requestAnimationFrame(() => {
      frame = 0
      run()
    })
  })
  for (const el of els) ro.observe(el)
  window.addEventListener("resize", run)
  return () => {
    ro.disconnect()
    cancelAnimationFrame(frame)
    window.removeEventListener("resize", run)
  }
}

/** 본문 칸 따라옴 흉내 — on이면 붙음, 잣대보다 길면(tall=off) 풀림 */
function Follow({
  o,
  enabled,
  children,
}: {
  o: Opt
  enabled: boolean
  children: ReactNode
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [tall, setTall] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || o.cand === "now" || o.cand === "da" || o.tall === "on") return
    const measure = () => {
      const gap =
        o.top === "0"
          ? "0px"
          : getComputedStyle(el).getPropertyValue("--kui-sec").trim() || "0px"
      setTall(el.offsetHeight > usableHeight(gap) + 0.5)
    }
    measure()
    return watch([el], measure)
  }, [o.cand, o.tall, o.top])
  const kind = o.cand === "now" ? "now" : o.cand === "da" ? "none" : "frame"
  return (
    <div
      ref={ref}
      className="demo-gap-g17-follow"
      data-kind={kind}
      data-top={o.top}
      data-on={enabled && kind === "frame" && !tall ? "" : undefined}
      data-tall={kind === "frame" && tall ? "" : undefined}
    >
      {children}
    </div>
  )
}

function Buy({ o }: { o: Opt }) {
  return (
    <>
      <h1 className="demo-gap-g17-title">{P.name}</h1>
      <p className="demo-gap-g17-sub">{P.spec}</p>
      <Price size="lg" label={c.priceLabel} value={P.price} note={c.note} />
      <QuantityField
        label={c.qtyLabel}
        itemName={P.name}
        defaultValue={1}
        minValue={1}
        maxValue={999}
      />
      <ButtonGroup>
        <Button>{c.cart}</Button>
        <Button variant="outline">{c.quote}</Button>
      </ButtonGroup>
      <DisclosureGroup
        variant="divided"
        defaultExpandedKeys={
          o.open === "1" ? ["info", "shipping", "ask"] : ["info"]
        }
        aria-label={c.info}
      >
        <DisclosureItem id="info" title={c.info}>
          <DetailList
            items={[
              { label: c.code, value: P.code },
              { label: c.spec, value: P.spec },
              ...(o.open === "1" ? MORE : []),
            ]}
          />
        </DisclosureItem>
        <DisclosureItem id="shipping" title={c.shipping}>
          <p className="demo-gap-g17-p">{c.shippingText}</p>
        </DisclosureItem>
        <DisclosureItem id="ask" title={c.ask}>
          <p className="demo-gap-g17-p">{c.askText}</p>
        </DisclosureItem>
      </DisclosureGroup>
    </>
  )
}

/** open=1 — 상품 정보 줄을 늘려 구매 칸을 사진 칸보다 넉넉히 길게(견본 product-view.tsx 상품 정보의 설명 줄과 같은 자리 · 예 글) */
const MORE = [
  { label: "재질", value: "상판 스테인리스 304 · 다리 스테인리스 201" },
  { label: "무게", value: "28kg" },
  { label: "원산지", value: "대한민국" },
  { label: c.stock, value: "넉넉함" },
  {
    label: "설명",
    value:
      "업소 주방용 작업대입니다. 상판 두께는 1.2mm이고 가장자리를 둥글게 접어 손이 베이지 않습니다. 아래 선반은 높이를 세 단으로 바꿀 수 있고, 다리 끝 높이 조절 발로 바닥 기울기를 맞춥니다. 조립 설명서와 육각 렌치가 함께 갑니다. 물청소를 해도 되지만 염소 세제는 피해 주십시오.",
  },
]

function Body({ long }: { long: boolean }) {
  return (
    <>
      <Gallery
        label={`${P.name} ${c.photos}`}
        images={Array.from({ length: 4 }, (_, i) => ({
          id: `g17-${i}`,
          large: null,
          small: null,
        }))}
        fallbackIcon={<Package />}
      />
      {long && (
        <Panel title="상품 설명" headingLevel={2}>
          <Prose>
            {Array.from({ length: 2 }, (_, i) => (
              <p key={i}>
                본문 칸을 화면보다 길게 하는 설명 글입니다. 작업대 상판은 1.2mm
                스테인리스이고 아래 선반은 높이를 세 단으로 바꿀 수 있습니다.
                다리 끝 높이 조절 발로 바닥 기울기를 맞춥니다.
              </p>
            ))}
          </Prose>
        </Panel>
      )}
    </>
  )
}

/** G17-4 나 — 짧은 쪽 하나만 따라오게 틀이 고른다(흉내: 두 칸 높이를 재서 고름) */
function usePick(o: Opt) {
  const [pick, setPick] = useState<"main" | "aside">("main")
  useEffect(() => {
    if (o.both !== "na") return
    const main = document.querySelector<HTMLElement>(".demo-gap-g17-follow")
    // 옆칸 = 구매 칸 제목(Buy의 첫 노드)의 부모 — 틀 안쪽 이름을 부르지 않는다
    const aside =
      document.querySelector<HTMLElement>(".demo-gap-g17-title")
        ?.parentElement ?? null
    if (!main || !aside) return
    const run = () =>
      setPick(main.offsetHeight <= aside.offsetHeight ? "main" : "aside")
    run()
    return watch([main, aside], run)
  }, [o.both])
  return pick
}

export function G17({ q }: { q: GapQuery }) {
  const o = read(q)
  const pick = usePick(o)
  const mainOn = o.both !== "na" || pick === "main"
  const asideOn = o.both === "ga" || (o.both === "na" && pick === "aside")
  return (
    <NextNavLocation>
      <SiteFrame
        data-testid="frame"
        brand={{ name: "견본 상점", href: HERE() }}
        nav={NAV}
        navTitle="견본 상점"
        footer={{
          lines: [
            "(주)견본상점 · 대표 김견본",
            "사업자 등록 번호 000-00-00000",
          ],
          links: [{ href: HERE("?at=terms"), label: "이용약관" }],
        }}
      >
        <DetailPage
          asideWidth="half"
          asideSticky={asideOn}
          aside={<Buy o={o} />}
        >
          <Follow o={o} enabled={mainOn}>
            <Body long={o.long === "1"} />
          </Follow>
        </DetailPage>
      </SiteFrame>
    </NextNavLocation>
  )
}
