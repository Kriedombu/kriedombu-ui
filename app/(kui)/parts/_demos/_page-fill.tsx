// 페이지 템플릿 데모의 본문 조각 — 템플릿이 정하는 것(영역 · 순서 · 너비 · 사이)이 보이게 패널 몇 개만
import { DetailList, List, ListRow, Panel } from "kriedombu-ui"

export const ROWS = [
  {
    id: "OR-1124-01",
    title: "OR-1124-01 이중골 박스 200개",
    meta: "1,240,000원",
  },
  { id: "OR-1124-02", title: "OR-1124-02 완충재 롤 30개", meta: "312,000원" },
  { id: "OR-1124-03", title: "OR-1124-03 결속 밴드 1,000개", meta: "88,000원" },
]

export function Rows({ label = "주문" }: { label?: string }) {
  return (
    <List label={label} variant="flush">
      {ROWS.map((r) => (
        <ListRow key={r.id} title={r.title} meta={r.meta} isMetaStrong />
      ))}
    </List>
  )
}

export function InfoPanel({
  title = "주문 정보",
  testid,
}: {
  title?: string
  testid?: string
}) {
  return (
    <Panel title={title} headingLevel={2} data-testid={testid}>
      <DetailList
        items={[
          { label: "거래처", value: "온누리상사" },
          { label: "담당", value: "김담당" },
          { label: "금액", value: "1,240,000원" },
        ]}
      />
    </Panel>
  )
}
