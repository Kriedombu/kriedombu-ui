"use client"

import { useState } from "react"
import {
  Button,
  CardGrid,
  Photo,
  Price,
  ProductCard,
  QuantityField,
  StatusBadge,
  useCopy,
  type PhotoRatio,
} from "kriedombu-ui"

import { EN60, KO60, Section } from "./_section"
import { TestOut } from "./_test-out"

/** 비율 여섯(110 PhotoRatio — 16:10은 아래 따로 섹션) */
const RATIOS = ["1:1", "4:5", "2:3", "3:4", "4:3", "16:9"] as const

/** 값 슬롯은 84 Price — 설명(묶음 · 부가세)은 카드가 늘 다음 줄에 둔다(50 · 84 isStacked) */
function Won({ value, unit }: { value: number; unit?: string }) {
  const copy = useCopy()
  return (
    <Price
      data-testid="price"
      value={copy.price.won(value)}
      note={unit ?? "묶음 · 부가세 별도"}
    />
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
      <TestOut hidden data-testid="qty-changes">
        {n}
      </TestOut>
    </>
  )
}

/** 그리드 하나 — 사진 카드 · 이미지 영역 카드(비율 r) */
function RatioGrid({ r, i }: { r: PhotoRatio; i: number }) {
  return (
    <CardGrid
      size="sm"
      photoRatio={r}
      data-testid={`r-${r}`}
      aria-label={`비율 ${r}`}
    >
      <ProductCard
        data-testid={`r-${r}-photo`}
        href={`#p-r-${i}-photo`}
        name={`사진 ${r}`}
        photo={{ src: "/icon.svg" }}
        price={<Won value={12000} />}
      />
      <ProductCard
        data-testid={`r-${r}-media`}
        href={`#p-r-${i}-media`}
        name={`표지 ${r}`}
        eyebrow="도서"
        media={
          <Photo
            src={null}
            alt=""
            ratio={r}
            placeholder="tone"
            seed={`ratio-${i}`}
            cover={{ title: `표지 ${r}` }}
          />
        }
        price={<Won value={9000} unit="권" />}
      />
    </CardGrid>
  )
}

export default function ProductCardDemo() {
  return (
    <>
      <Section
        id="cards"
        title="상품 카드 — 사진 · 정보만 링크, 값 · 수량은 밖 · variant flush(기본 — 사진 위 끝까지)"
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
            price={<Won value={24000} />}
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
                <span>신상품</span>
                <span style={{ color: "var(--danger-soft-foreground)" }}>
                  반품 불가
                </span>
              </>
            }
            price={
              <Won value={31000} unit="묶음 · 개당 3,100원 · 부가세 별도" />
            }
          />
          <ProductCard
            data-testid="en"
            href="#p-en"
            name={EN60}
            photo={{ src: null }}
            price={<Won value={42000} />}
          />
          <ProductCard
            data-testid="broken"
            href="#p-broken"
            name="OPP 투명 테이프 48mm"
            photo={{ src: "/no-such-photo.png" }}
            price={<Won value={42000} />}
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
            price={<Won value={18000} />}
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
      <Section
        id="inset"
        title="variant inset — 안쪽 여백 둘레 · 사진도 안쪽 · 그리드 gap 0.75"
      >
        <CardGrid size="lg" cardVariant="inset" data-testid="g-inset">
          <ProductCard
            data-testid="in-box"
            href="#p-in-box"
            name="골판지 박스 2호(소)"
            code="BX-0102"
            spec="220×190×90mm · 1묶음 20개"
            photo={{ src: "/icon.svg" }}
            badges={
              <>
                <Stock />
                <span>신상품</span>
              </>
            }
            price={<Won value={24000} />}
            action={<Qty name="골판지 박스 2호(소) 둘레" />}
          />
          <ProductCard
            data-testid="in-long"
            href="#p-in-long"
            name={KO60}
            photo={{ src: null }}
            price={<Won value={31000} />}
          />
          <ProductCard
            href="#p-in-3"
            name="OPP 투명 테이프 48mm"
            photo={{ src: "/icon.svg" }}
            price={<Won value={42000} />}
          />
          <ProductCard
            href="#p-in-4"
            name="에어캡 롤 1m"
            photo={{ src: "/icon.svg" }}
            price={<Won value={18000} />}
          />
          <ProductCard
            href="#p-in-5"
            name="완충재 종이"
            photo={{ src: "/icon.svg" }}
            price={<Won value={9000} />}
          />
        </CardGrid>
      </Section>
      <Section id="solo" title="그리드 밖 — variant 속성(flush 기본 · inset)">
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(2, minmax(0, 240px))",
            gap: 16,
          }}
        >
          <ProductCard
            data-testid="solo-flush"
            href="#p-solo-flush"
            name="스트레치 필름"
            photo={{ src: "/icon.svg" }}
            badges={<Stock />}
            price={<Won value={15000} />}
          />
          <ProductCard
            data-testid="solo-inset"
            variant="inset"
            href="#p-solo-inset"
            name="스트레치 필름"
            photo={{ src: "/icon.svg" }}
            badges={<Stock />}
            price={<Won value={15000} />}
          />
        </div>
      </Section>
      <Section id="narrow" title="부모 328 · 12자리 값">
        <div style={{ width: "min(328px, 100%)" }}>
          <CardGrid size="lg" data-testid="g-328">
            <ProductCard
              data-testid="big"
              href="#p-big"
              name={KO60}
              photo={{ src: "/icon.svg" }}
              price={<Won value={123456789012} />}
              action={<Qty name="큰 값" />}
            />
            <ProductCard
              href="#p-big2"
              name="라벨"
              photo={{ src: "/icon.svg" }}
              price={<Won value={9000} />}
            />
          </CardGrid>
        </div>
      </Section>
      <Section
        id="media"
        title="이미지 영역 · 위 글 · 설명 — 사진 대신 아무 그림 · 1:1 비율"
        note="media에 89 Photo의 시드 색 플레이스홀더(장식 — alt 빈 글) · 위 글은 이름 위 · 설명은 규격 아래 두 줄까지. 값 · 동작은 그대로 링크 밖"
      >
        <CardGrid size="md">
          <ProductCard
            data-testid="m-book"
            href="#p-m-book"
            name="달빛 아래 도서관"
            eyebrow="소설 · 대출 가능"
            description="오래된 도서관에서 밤마다 열리는 작은 모임의 이야기입니다. 사서가 남긴 메모를 따라 서가를 지나면 다른 계절이 열립니다."
            media={
              <Photo
                src={null}
                alt=""
                placeholder="tone"
                seed="item-05"
                cover={{ title: "달빛 아래 도서관", sub: "한서윤 지음" }}
              />
            }
            badges={<StatusBadge tone="success">대출 가능</StatusBadge>}
            action={<Button variant="outline">예약</Button>}
          />
          <ProductCard
            data-testid="m-long"
            href="#p-m-long"
            name={KO60}
            eyebrow={EN60}
            description={`${KO60} ${KO60}`}
            media={
              <Photo
                src={null}
                alt=""
                placeholder="tone"
                seed="item-08"
                cover={{ title: "숲의 시간" }}
              />
            }
            price={<Won value={18000} unit="권" />}
          />
          <ProductCard
            data-testid="m-stripes"
            href="#p-m-stripes"
            name="겨울 강좌 안내"
            eyebrow="행사"
            description="12월 둘째 주부터 매주 토요일 오전에 열립니다."
            media={<Photo src={null} alt="" placeholder="stripes" />}
          />
        </CardGrid>
      </Section>
      <Section
        id="horizontal"
        title="가로 형태 — 그림 열 96 · 글 열(위 링크 글 · 아래 값 · 버튼) · 두 형태 모두 안쪽 여백 둘레"
      >
        <div
          style={{ display: "grid", gap: 12, maxWidth: 560 }}
          data-testid="h-list"
        >
          <ProductCard
            data-testid="h-flush"
            orientation="horizontal"
            href="#p-h-flush"
            name="골판지 박스 2호(소)"
            eyebrow="포장재"
            code="BX-0102"
            spec="220×190×90mm · 1묶음 20개"
            description="택배 소형 규격 · 이중골"
            photo={{ src: "/icon.svg" }}
            badges={<Stock />}
            price={<Won value={24000} />}
            action={<Qty name="골판지 박스 2호(소) 가로" />}
          />
          <ProductCard
            data-testid="h-inset"
            orientation="horizontal"
            variant="inset"
            href="#p-h-inset"
            name="숲의 시간"
            eyebrow="에세이 · 대출 중"
            description="숲에서 보낸 한 해를 계절마다 적은 글입니다."
            media={
              <Photo
                src={null}
                alt=""
                ratio="2:3"
                placeholder="tone"
                seed="item-08"
                cover={{ title: "숲의 시간", sub: "이도현 지음" }}
              />
            }
            badges={<StatusBadge tone="neutral">대출 중</StatusBadge>}
            action={<Button variant="outline">알림 받기</Button>}
          />
          <ProductCard
            data-testid="h-long"
            orientation="horizontal"
            href="#p-h-long"
            name={KO60}
            eyebrow={EN60}
            description={`${KO60} ${KO60}`}
            photo={{ src: null }}
            price={<Won value={123456789012} />}
          />
        </div>
      </Section>
      <Section
        id="ratio"
        title="그림 비율 — 그리드 하나가 정함(CardGrid photoRatio · 기본 1:1)"
        note="그리드마다 비율 하나 — 사진(photo) · 이미지 영역(media) 모두 그 템플릿이고 카드 너비를 다 씀(세로로 긴 2:3 · 3:4도). 그리드 밖 카드는 ratio. 가로 형태는 위 섹션 그대로(안 그림 비율)"
      >
        <div style={{ display: "grid", gap: 24 }}>
          {RATIOS.map((r, i) => (
            <RatioGrid key={r} r={r} i={i} />
          ))}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(2, minmax(0, 240px))",
              gap: 16,
            }}
          >
            <ProductCard
              data-testid="r-solo"
              ratio="3:4"
              href="#p-r-solo"
              name="그리드 밖 카드 3:4"
              photo={{ src: "/icon.svg" }}
              price={<Won value={15000} />}
            />
          </div>
          <div style={{ width: "min(328px, 100%)" }}>
            <CardGrid size="lg" photoRatio="2:3" data-testid="r-328">
              <ProductCard
                data-testid="r-328-a"
                href="#p-r-328-a"
                name={KO60}
                media={
                  <Photo
                    src={null}
                    alt=""
                    ratio="2:3"
                    placeholder="tone"
                    seed="ratio-328-a"
                    cover={{ title: "달빛 아래 도서관", sub: "한서윤 지음" }}
                  />
                }
                price={<Won value={123456789012} />}
              />
              <ProductCard
                href="#p-r-328-b"
                name="숲의 시간"
                media={
                  <Photo
                    src={null}
                    alt=""
                    ratio="2:3"
                    placeholder="tone"
                    seed="ratio-328-b"
                    cover={{ title: "숲의 시간" }}
                  />
                }
                price={<Won value={18000} unit="권" />}
              />
            </CardGrid>
          </div>
        </div>
      </Section>
      <Section
        id="ratio-screen"
        title="그림 비율 16:10 — 화면 · 녹화"
        note="CardGrid photoRatio=16:10 — 화면 캡처 · 움직이는 예시를 담는 카드"
      >
        <RatioGrid r="16:10" i={RATIOS.length} />
      </Section>
    </>
  )
}
