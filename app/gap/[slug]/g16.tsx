"use client"

// 빈틈 G16 판정 쪽 — DetailPage 옆칸(구매 칸) 제목 자리(docs/빈틈-G15-G27-조사.md G16 「판정 물음」 · 「모양 설명」).
// 지금 부품(SiteFrame · DetailPage · PageHead · Gallery · Price …)으로 그리고, 틀에 없는 자리는 이음 CSS(../g16.css)로 흉내 낸다 — 구현이 아니다.
// 흉내: 가 · 다의 「옆칸 머리」는 틀에 자리가 없어 DetailPage 본문 안에 반반 격자(.demo-gap-g16-grid — Split half와 같은 문턱 760 · 사이 24 → 1024부터 40 ·
//       옆칸 최대 448)를 그리고 그 안에 PageHead(h1 --kui-t · 설명)를 둔다. 나 · now는 진짜 DetailPage(header · aside · asideWidth="half")
// 질의(모르는 값은 첫 값):
//   cand=ga|na|da|now — G16-1 받는 꼴. ga 자리 열거형(headerAt="aside" — 옆칸 맨 위 PageHead) · na 머리는 늘 위(header.title — 두 칸 위 전체 폭 · 옆칸 맨 위는 값)
//        · da 옆칸 머리 자리 따로(asideHeader — 그림은 ga와 같고 자료가 둘) · now 견본 지금(옆칸 맨 위 날 h1 — product-view.tsx)
//   narrow=aside|head|both — G16-2 한 열일 때 제목 순서(ga · da). aside 옆칸 안 그대로(사진 → 제목 → 구매 칸) · head DOM에서 머리를 본문 앞에 두고 두 열일 때만 격자 자리로 옆칸 맨 위
//        (제목 → 사진 → 구매 칸) · both 두 벌 그리고 CSS로 하나만(좁으면 사진 위 벌 · 넓으면 옆칸 벌 — 숨은 쪽 display: none · 어느 벌을 보일지는 조사에 없어 head와 같은 그림으로)
//   act=none|top|aside — G16-3 머리 행동(예 「공유하기」)이 있을 때(ga만). none 받지 않음 · top 위 자리 그대로(머리 줄만 옮김) · aside 행동도 옆칸 머리로
//   w=half|320 — 옆칸 폭(320은 부모 800부터 두 칸 — 800 화면에서 한 열)
//   follow=1 — 옆칸 따라옴(asideSticky). head면 제목 칸은 옆칸 자리 밖이라 함께 따라오지 않는다(조사 「얽힘(G7-2)」)
//   open=1 — 펼침 셋을 모두 엶(옆칸을 길게) · long=1 — 본문 칸에 설명 판을 더함(본문 칸을 옆칸보다 길게 — 따라옴이 보이게)
import type { ReactNode } from "react"
import { Package } from "lucide-react"
import {
  Button,
  ButtonGroup,
  DetailList,
  DetailPage,
  DisclosureGroup,
  DisclosureItem,
  Gallery,
  PageHead,
  Panel,
  Price,
  Prose,
  QuantityField,
  SiteFrame,
} from "kriedombu-ui"
import { NextNavLocation } from "kriedombu-ui/next"

import "../g16.css"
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
  photos: "상품 사진",
}
const HERE = (q = "") => `/gap/g16${q}`

const OPTS = {
  cand: ["ga", "na", "da", "now"],
  narrow: ["aside", "head", "both"],
  act: ["none", "top", "aside"],
  w: ["half", "320"],
  follow: ["0", "1"],
  open: ["0", "1"],
  long: ["0", "1"],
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

/** 견본 상품(예 글) */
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

function Site({ children }: { children: ReactNode }) {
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
        {children}
      </SiteFrame>
    </NextNavLocation>
  )
}

/** 본문 칸 — 사진 넘김(long이면 설명 판을 더해 본문 칸을 옆칸보다 길게 — 옆칸 따라옴이 보이게) */
function Photos({ o }: { o: Opt }) {
  return (
    <>
      <Gallery
        label={`${P.name} ${c.photos}`}
        images={Array.from({ length: 4 }, (_, i) => ({
          id: `g16-${i}`,
          large: null,
          small: null,
        }))}
        fallbackIcon={<Package />}
      />
      {o.long === "1" && (
        <Panel title="상품 설명" headingLevel={2}>
          <Prose>
            {Array.from({ length: 6 }, (_, i) => (
              <p key={i}>
                본문 칸을 옆칸보다 길게 하는 설명 글입니다. 작업대 상판은 1.2mm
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

/** 구매 칸 — 값 · 수량 · 단추 · 펼침(견본 product-view.tsx와 같은 차례 · 제목 줄은 뺌) */
function Buy({ o }: { o: Opt }) {
  return (
    <>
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
            ]}
          />
        </DisclosureItem>
        <DisclosureItem id="shipping" title={c.shipping}>
          <p className="demo-gap-g16-p">{c.shippingText}</p>
        </DisclosureItem>
        <DisclosureItem id="ask" title={c.ask}>
          <p className="demo-gap-g16-p">{c.askText}</p>
        </DisclosureItem>
      </DisclosureGroup>
    </>
  )
}

const SHARE = <Button variant="outline">공유하기</Button>

/** 틀이 그리는 옆칸 머리(흉내) — PageHead h1 · 설명. act=aside면 행동도 이 머리에 */
function AsideHead({ o }: { o: Opt }) {
  return (
    <PageHead
      title={P.name}
      description={P.spec}
      actions={o.act === "aside" ? SHARE : undefined}
    />
  )
}

/** 가 · 다 — 반반 격자 흉내(머리 칸 · 본문 칸 · 옆칸) */
function Grid({ o }: { o: Opt }) {
  const narrow = o.cand === "da" ? "both" : o.narrow
  const headCell = narrow !== "aside" && (
    <div className="demo-gap-g16-head">
      <AsideHead o={o} />
    </div>
  )
  return (
    <>
      {o.act === "top" && <div className="demo-gap-g16-actions">{SHARE}</div>}
      <div
        className="demo-gap-g16-grid"
        data-narrow={narrow}
        data-w={o.w}
        data-follow={o.follow === "1" ? "" : undefined}
      >
        {headCell}
        <div className="demo-gap-g16-main">
          <Photos o={o} />
        </div>
        <div className="demo-gap-g16-aside">
          {narrow === "aside" && <AsideHead o={o} />}
          {narrow === "both" && (
            <div className="demo-gap-g16-dup">
              <AsideHead o={o} />
            </div>
          )}
          <Buy o={o} />
        </div>
      </div>
    </>
  )
}

export function G16({ q }: { q: GapQuery }) {
  const o = read(q)
  const asideWidth = o.w === "320" ? 320 : "half"
  const sticky = o.follow === "1"
  if (o.cand === "na")
    // 머리는 늘 위 — 제목이 사진 위 전체 폭 · 옆칸 맨 위는 값
    return (
      <Site>
        <DetailPage
          header={{ title: P.name, description: P.spec }}
          asideWidth={asideWidth}
          asideSticky={sticky}
          aside={<Buy o={o} />}
        >
          <Photos o={o} />
        </DetailPage>
      </Site>
    )
  if (o.cand === "now")
    // 견본 지금 — 옆칸 맨 위 날 h1(--kui-t 700) + 규격(--kui-x 흐린 색) · DOM은 사진 뒤
    return (
      <Site>
        <DetailPage
          asideWidth={asideWidth}
          asideSticky={sticky}
          aside={
            <>
              <h1 className="demo-gap-g16-title">{P.name}</h1>
              <p className="demo-gap-g16-sub">{P.spec}</p>
              <Buy o={o} />
            </>
          }
        >
          <Photos o={o} />
        </DetailPage>
      </Site>
    )
  return (
    <Site>
      <DetailPage>
        <Grid o={o} />
      </DetailPage>
    </Site>
  )
}
