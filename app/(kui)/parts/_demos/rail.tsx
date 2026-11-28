"use client"

import { useState } from "react"
import { Button, Photo, Price, Rail, StatusBadge } from "kriedombu-ui"

import { KO60, Section } from "./_section"
import { SHOTS } from "./_photos"

const NAMES = [
  "이중골 택배 박스 A-12",
  "에어캡 봉투",
  "OPP 테이프",
  "완충재",
  "스트레치 필름",
  "라벨지",
]

function Card({ i, hidden }: { i: number; hidden?: string }) {
  return (
    <a
      href={`#card-${i}`}
      style={{
        display: "grid",
        gap: 8,
        color: "inherit",
        textDecoration: "none",
      }}
    >
      <Photo src={SHOTS[i % 5]} alt="" />
      <span>{NAMES[i % NAMES.length]}</span>
      {hidden && <span className="sr-only">{hidden}</span>}
    </a>
  )
}
const cards = (n: number) =>
  Array.from({ length: n }, (_, i) => <Card key={i} i={i} />)
/** 그림 비교 짝(견본 91 — 상품 카드 넷 × 2)과 같은 칸: 자리표시 사진 · 재고 꼬리 · 이름 · 규격 · 금액 */
const SAMPLE_PRODUCTS = [
  ["이중골 택배 박스 A-12", "25개 묶음", 14500, "재고 있음", "success"],
  ["친환경 완충재 벌집지 롤", "폭 500mm · 100m", 23900, "", ""],
  ["불투명 폴리 봉투(대)", "100장", 9800, "품절 임박", "warning"],
  ["냉장 배송용 은박 보냉 박스 중형 대용량 묶음", "10개 묶음", 31000, "", ""],
] as const
function SampleCard({ i }: { i: number }) {
  const [name, spec, price, stock, tone] =
    SAMPLE_PRODUCTS[i % SAMPLE_PRODUCTS.length]
  return (
    <a
      href={`#sample-${i}`}
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 8,
        minWidth: 0,
        color: "inherit",
        textDecoration: "none",
      }}
    >
      <Photo alt="" />
      <div
        style={{
          minHeight: "calc(var(--kui-ch-lh) + 2 * var(--kui-ch-py))",
        }}
      >
        {tone && (
          <StatusBadge tone={tone} icon={null}>
            {stock}
          </StatusBadge>
        )}
      </div>
      <div>{name}</div>
      <div
        style={{
          fontSize: "var(--kui-x)",
          lineHeight: "var(--kui-x-lh)",
          color: "var(--muted)",
        }}
      >
        {spec}
      </div>
      <Price value={`${price.toLocaleString("ko-KR")}원`} />
    </a>
  )
}
/** 가벼운 칸 — 많음 시험 */
const boxes = (n: number) =>
  Array.from({ length: n }, (_, i) => (
    <a
      key={i}
      href={`#box-${i}`}
      style={{ display: "block", padding: 8, color: "inherit" }}
    >
      칸 {i + 1}
    </a>
  ))

export default function RailDemo() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Section id="twelve" title="열두 장 — 머리 단추 · 점">
        <Rail
          data-testid="r12"
          title="추천 상품"
          description="최근 30일 많이 담은 상품"
          action={
            <a
              href="#all"
              style={{
                display: "inline-flex",
                alignItems: "center",
                minHeight: 24,
              }}
            >
              모두 보기
            </a>
          }
        >
          {cards(12)}
        </Rail>
      </Section>
      <Section id="sample" title="견본 91과 같은 칸(상품 카드 넷 × 2)">
        <Rail data-testid="rs" title="추천 상품(견본과 같은 칸)">
          {Array.from({ length: 8 }, (_, i) => (
            <SampleCard key={i} i={i} />
          ))}
        </Rail>
      </Section>
      <Section id="footer" title="단추 아래(footer)">
        <Rail data-testid="rfoot" title="새 상품" controls="footer">
          {cards(12)}
        </Rail>
      </Section>
      <Section id="nodots" title="점 없음 · 단추 없음">
        <Rail data-testid="rnodots" title="점 없음" hasDots={false}>
          {cards(12)}
        </Rail>
        <Rail data-testid="rnoctl" title="단추 없음" hasControls={false}>
          {cards(12)}
        </Rail>
      </Section>
      <Section id="few" title="한 장 · 0장 · 제목이 글이 아님">
        <Rail data-testid="r1" title="한 장">
          {cards(1)}
        </Rail>
        <div data-testid="r0-box">
          <Rail data-testid="r0" title="0장">
            {[]}
          </Rail>
        </div>
        <Rail data-testid="rnode" title={<span>그림 제목</span>}>
          {cards(12)}
        </Rail>
      </Section>
      <Section id="fold" title="접힌 안(폭 0)에서 시작">
        <Button
          variant="outline"
          data-testid="fold-open"
          onPress={() => setOpen((v) => !v)}
        >
          {open ? "접기" : "펼치기"}
        </Button>
        <div data-testid="fold" style={{ display: open ? "block" : "none" }}>
          <Rail data-testid="rfold" title="접힌 줄">
            {cards(12)}
          </Rail>
        </div>
      </Section>
      <Section id="many" title="많음 — 점이 20을 넘음">
        <Rail data-testid="rmany" title="많은 칸">
          {boxes(160)}
        </Rail>
      </Section>
      <Section id="sr" title="카드 안의 화면 읽기 글 · 긴 제목">
        <Rail data-testid="rsr" title={KO60}>
          {Array.from({ length: 8 }, (_, i) => (
            <Card key={i} i={i} hidden={KO60} />
          ))}
        </Rail>
      </Section>
    </>
  )
}
