import { Button, Divider, Row } from "kriedombu-ui"

import { Section } from "./_section"

const PANEL = {
  background: "var(--surface)",
  border: "1px solid var(--separator)",
  borderRadius: "var(--kui-card-r)",
  padding: "var(--kui-card-p)",
  display: "grid",
  gap: 8,
  maxWidth: 360,
} as const

export default function DividerDemo() {
  return (
    <>
      <Section id="horizontal" title="가로 — 합계 위(패널 위)">
        <div style={PANEL} data-testid="panel">
          <div>상품 금액 120,000원</div>
          <div>배송비 3,000원</div>
          <Divider data-testid="h" />
          <div>합계 123,000원</div>
        </div>
      </Section>
      <Section id="vertical" title="세로 — 도구 줄의 그룹 사이">
        <Row data-testid="toolbar">
          <Button variant="outline" size="sm">
            일
          </Button>
          <Button variant="outline" size="sm">
            주
          </Button>
          <Divider orientation="vertical" data-testid="v" />
          <Button variant="outline" size="sm">
            최근 7일
          </Button>
          <Button variant="outline" size="sm">
            최근 30일
          </Button>
        </Row>
      </Section>
      <Section id="semantic" title="뜻이 있는 선(읽힘)">
        <div style={PANEL}>
          <div>입금 내역</div>
          <Divider isDecorative={false} data-testid="sep-h" />
          <div>출금 내역</div>
        </div>
        <Row>
          <span>왼쪽 묶음</span>
          <Divider
            orientation="vertical"
            isDecorative={false}
            data-testid="sep-v"
          />
          <span>오른쪽 묶음</span>
        </Row>
      </Section>
    </>
  )
}
