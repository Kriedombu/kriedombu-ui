"use client"

import { BulletList, NumberList } from "kriedombu-ui"

import { EN60, KO60, Section } from "./_section"

const TWELVE = Array.from({ length: 12 }, (_, i) => `${i + 1}번째 할 일`)

export default function ListsDemo() {
  return (
    <>
      <Section id="bullet" title="점 목록(체크)">
        <BulletList
          data-testid="bullet"
          items={[
            "평일 오후 2시 전 주문은 당일 출고",
            "30만 원 넘으면 배송비 무료",
            "포장은 이중골 상자",
          ]}
        />
      </Section>
      <Section id="two-line" title="두 줄짜리 항목">
        <div style={{ width: 200 }}>
          <BulletList data-testid="two">
            <span data-testid="two-text">
              평일 오후 2시 전에 주문하시면 그날 출고합니다
            </span>
            <span>짧은 줄</span>
          </BulletList>
        </div>
      </Section>
      <Section id="none" title="앞 표시 없음">
        <BulletList
          data-testid="none"
          mark="none"
          items={["가격 12,000원 → 14,500원", "재고 30 → 28"]}
        />
      </Section>
      <Section
        id="disc"
        title="점 목록(점) — 6 원 · 글 색 · 첫 줄 가운데(본 것 체크 · 안 본 것 점)"
      >
        <BulletList
          data-testid="disc"
          mark="disc"
          items={["반품 안내를 아직 읽지 않았습니다", "교환 기준", "배송 일정"]}
        />
        <div style={{ width: 200 }}>
          <BulletList data-testid="disc-two" mark="disc">
            <span data-testid="disc-two-text">
              평일 오후 2시 전에 주문하시면 그날 출고합니다
            </span>
            <span>짧은 줄</span>
          </BulletList>
        </div>
      </Section>
      <Section id="number" title="번호 목록 열둘">
        <NumberList data-testid="number" items={TWELVE} />
        <NumberList data-testid="number3" items={["주문", "확인", "출고"]} />
      </Section>
      <Section id="long" title="긴 글">
        <BulletList data-testid="long" items={[KO60, EN60]} />
        <NumberList items={[KO60, EN60]} />
      </Section>
    </>
  )
}
