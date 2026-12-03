import { LinkCard } from "kriedombu-ui"

// kui 감싸기 — 이름이 카드 꼴이어도 바깥 요소가 kui면 직접 만든 부품이 아니다
export function OrderCard() {
  return <LinkCard href="/o" title="주문" />
}

export function Thing() {
  return <OrderCard />
}
