"use client"

import { useState } from "react"
import { CardGrid, ProductCard, QuantityField, StatusBadge } from "kriedombu-ui"

import { EN60, KO60, Section } from "./_section"

const won = (n: number) => `${n.toLocaleString("ko-KR")}원`

/** 84 Price가 오기 전의 값 줄 — 풀이는 늘 다음 줄 */
function Price({ value, unit }: { value: number; unit?: string }) {
  return (
    <p style={{ margin: 0, display: "grid", gap: 2 }} data-testid="price">
      <span style={{ fontWeight: 600, overflowWrap: "anywhere" }}>
        {won(value)}
      </span>
      <span style={{ fontSize: "var(--kui-x)", color: "var(--muted)" }}>
        {unit ?? "묶음 · 부가세 별도"}
      </span>
    </p>
  )
}
const Notice = ({ children }: { children: React.ReactNode }) => (
  <p
    style={{ margin: 0, fontSize: "var(--kui-x)", color: "var(--muted)" }}
    data-testid="notice"
  >
    {children}
  </p>
)
const Stock = ({ out }: { out?: boolean }) =>
  out ? (
    <StatusBadge tone="neutral">재고 없음</StatusBadge>
  ) : (
    <StatusBadge tone="success">재고 있음</StatusBadge>
  )

function Qty({ name, out }: { name: string; out?: boolean }) {
  const [v, setV] = useState<number>(NaN)
  const [n, setN] = useState(0)
  return (
    <>
      <QuantityField
        itemName={name}
        value={v}
        onChange={(x) => {
          setV(x)
          setN((k) => k + 1)
        }}
        isDisabled={out}
        fullWidth
      />
      <output hidden data-testid="qty-changes">
        {n}
      </output>
    </>
  )
}

export default function ProductCardDemo() {
  return (
    <>
      <Section
        id="cards"
        title="상품 카드 — 사진 · 정보만 링크, 값 · 수량은 밖"
      >
        <CardGrid size="lg">
          <ProductCard
            data-testid="box"
            href="#p-box"
            name="골판지 박스 2호(소)"
            code="BX-0102"
            spec="220×190×90mm · 1묶음 20개"
            photo={{ src: "/icon.svg", loading: "eager" }}
            badges={<Stock />}
            price={<Price value={24000} />}
            action={<Qty name="골판지 박스 2호(소)" />}
          />
          <ProductCard
            data-testid="long"
            href="#p-long"
            name={KO60}
            code="CB-0240"
            spec="240×180×160mm"
            photo={{ src: "/icon.svg" }}
            badges={
              <>
                <Stock />
                <span style={{ fontSize: "var(--kui-x)", fontWeight: 500 }}>
                  신상품
                </span>
                <span
                  style={{
                    fontSize: "var(--kui-x)",
                    fontWeight: 500,
                    color: "var(--danger-soft-foreground)",
                  }}
                >
                  반품 불가
                </span>
              </>
            }
            price={
              <Price value={31000} unit="묶음 · 개당 3,100원 · 부가세 별도" />
            }
          />
          <ProductCard
            data-testid="en"
            href="#p-en"
            name={EN60}
            photo={{ src: null }}
            price={<Price value={42000} />}
          />
          <ProductCard
            data-testid="broken"
            href="#p-broken"
            name="OPP 투명 테이프 48mm"
            photo={{ src: "/no-such-photo.png" }}
            price={<Price value={42000} />}
          />
        </CardGrid>
      </Section>
      <Section id="states" title="재고 없음 · 손님 · 승인 전">
        <CardGrid size="lg">
          <ProductCard
            data-testid="out"
            href="#p-out"
            name="에어캡 롤 1m"
            photo={{ src: "/icon.svg" }}
            badges={<Stock out />}
            price={<Price value={18000} />}
            action={<Qty name="에어캡 롤 1m" out />}
          />
          <ProductCard
            data-testid="guest"
            href="#p-guest"
            name="완충재 종이"
            photo={{ src: "/icon.svg" }}
            price={<Notice>로그인하면 거래처 가격이 보입니다</Notice>}
          />
          <ProductCard
            data-testid="waiting"
            href="#p-waiting"
            name="스트레치 필름"
            photo={{ src: "/icon.svg" }}
            price={<Notice>가입 승인 뒤 거래처 가격이 보입니다</Notice>}
          />
        </CardGrid>
      </Section>
      <Section id="narrow" title="부모 328 · 12자리 값">
        <div style={{ width: "min(328px, 100%)" }}>
          <CardGrid size="lg" data-testid="g-328">
            <ProductCard
              data-testid="big"
              href="#p-big"
              name={KO60}
              photo={{ src: "/icon.svg" }}
              price={<Price value={123456789012} />}
              action={<Qty name="큰 값" />}
            />
            <ProductCard
              href="#p-big2"
              name="라벨"
              photo={{ src: "/icon.svg" }}
              price={<Price value={9000} />}
            />
          </CardGrid>
        </div>
      </Section>
    </>
  )
}
