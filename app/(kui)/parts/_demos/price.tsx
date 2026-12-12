"use client"

import { Price, useCopy } from "kriedombu-ui"

import { EN60, KO60, Section } from "./_section"

export default function PriceDemo() {
  const won = useCopy().price.won
  return (
    <>
      <Section id="md" title="카드(md)">
        <Price data-testid="md" value={won(14500)} note="1박스 · 부가세 별도" />
        <Price data-testid="zero" value={won(0)} />
        <Price data-testid="big" value={won(1234567)} />
      </Section>
      <Section id="lg" title="상세(lg) · 라벨">
        <Price
          data-testid="lg"
          size="lg"
          label="우리 회사 가격"
          value={won(14500)}
          note="25개 묶음 · 개당 580원"
        />
      </Section>
      <Section id="stacked" title="카드 넷 — 보조를 늘 다음 줄에">
        <div
          data-testid="cards"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
            gap: 12,
            alignItems: "start",
          }}
        >
          {[
            [12000, "1박스"],
            [8900, undefined],
            [310000000, "부가세 별도 · 25개 묶음 · 개당 12,400,000원"],
            [450, undefined],
          ].map(([v, note], i) => (
            <div
              key={i}
              data-testid={`card-${i}`}
              style={{ border: "1px solid var(--border)", padding: 8 }}
            >
              <Price
                isStacked
                value={won(v as number)}
                note={note as string | undefined}
              />
            </div>
          ))}
        </div>
      </Section>
      <Section id="narrow" title="영역 너비 150">
        <div data-testid="w150" style={{ width: 150 }}>
          <Price
            data-testid="p150"
            value={won(310000000)}
            note="1박스 · 부가세 별도"
          />
        </div>
      </Section>
      <Section id="states" title="품절 · 손님 · 긴 글">
        <Price data-testid="soldout" value="품절" />
        <Price data-testid="guest" value="로그인 뒤 가격을 볼 수 있습니다" />
        <Price value={KO60} note={EN60} />
      </Section>
    </>
  )
}
