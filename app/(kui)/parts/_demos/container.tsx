import { Button, Container, Row, Stack } from "kriedombu-ui"

import { EN60, KO60, Section } from "./_section"

const SIZES = ["page", "wide", "text", "form", "full"] as const
const GAPS = ["none", "tight", "item", "card", "section"] as const

/** 영역 하나 — 너비가 보이게 옅은 바탕 */
const Box = ({ children }: { children: React.ReactNode }) => (
  <div style={FILL}>{children}</div>
)
const FILL = {
  background: "var(--surface-secondary)",
  padding: 8,
  minWidth: 0,
  overflowWrap: "anywhere",
} as const

export default function ContainerDemo() {
  return (
    <>
      <Section id="sizes" title="너비 다섯 — 부모 1920에서(좌우 여백 포함)">
        <div
          className="demo-scroll"
          data-scroll-x=""
          role="region"
          aria-label="부모 1920"
          tabIndex={0}
        >
          <div style={{ width: 1920 }} className="demo-col">
            {SIZES.map((s) => (
              <Container key={s} size={s} data-testid={`c-${s}`}>
                <Box>{s}</Box>
              </Container>
            ))}
          </div>
        </div>
      </Section>
      <Section id="here" title="이 화면 너비에서(좌우 여백 16)">
        <Container data-testid="here">
          <Box>본문</Box>
        </Container>
      </Section>
      <Section id="table" title="안에 너비 860 표 — 표만 자기 영역에서 스크롤">
        <Container data-testid="with-table">
          <div
            className="demo-scroll"
            data-scroll-x=""
            data-testid="table-scroll"
            role="region"
            aria-label="주문 표"
            tabIndex={0}
          >
            <table style={{ width: 860 }}>
              <tbody>
                <tr>
                  <td>주문번호</td>
                  <td>거래처</td>
                  <td>상태</td>
                  <td>금액</td>
                </tr>
              </tbody>
            </table>
          </div>
        </Container>
      </Section>
      <Section id="stack" title="Stack 세 간격">
        {(["section", "card", "item"] as const).map((g) => (
          <Stack key={g} gap={g} data-testid={`s-${g}`}>
            <Box>{g} 하나</Box>
            <Box>{g} 둘</Box>
          </Stack>
        ))}
      </Section>
      <Section id="row" title="Row — 버튼 여섯 · 줄바꿈">
        <div style={{ width: "min(320px, 100%)" }}>
          <Row data-testid="r-tight">
            {["저장", "임시 저장", "미리 보기", "복사", "인쇄", "삭제"].map(
              (b) => (
                <Button key={b} variant="outline">
                  {b}
                </Button>
              )
            )}
          </Row>
        </div>
        <Row gap="item" data-testid="r-item">
          <Box>하나</Box>
          <Box>둘</Box>
        </Row>
        <Row justify="between" data-testid="r-between">
          <Box>왼쪽</Box>
          <Box>오른쪽</Box>
        </Row>
        <Row isWrap={false} data-testid="r-nowrap">
          <Box>{KO60}</Box>
          <Box>{EN60}</Box>
        </Row>
      </Section>
      <Section
        id="gaps"
        title="간격 열거형 다섯 — 형제 사이는 배치 컴포넌트 gap으로만(컴포넌트는 바깥 여백 없음)"
      >
        {GAPS.map((g) => (
          <Stack key={g} gap={g} data-testid={`g-${g}`}>
            <Box>{g} 하나</Box>
            <Box>{g} 둘</Box>
          </Stack>
        ))}
      </Section>
      <Section
        id="collapse"
        title="Row collapseBelow 560 — 부모 400에서 세로 · 720에서 가로(화면이 아니라 부모 너비)"
      >
        <div
          className="demo-scroll"
          data-scroll-x=""
          role="region"
          aria-label="부모 400 · 720"
          tabIndex={0}
        >
          <div className="demo-col">
            {[400, 720].map((w) => (
              <div key={w} style={{ width: w }}>
                <Container size="full">
                  <Row collapseBelow={560} data-testid={`rc-${w}`}>
                    <Button variant="outline">임시 저장</Button>
                    <Button variant="outline">저장</Button>
                  </Row>
                </Container>
              </div>
            ))}
          </div>
        </div>
      </Section>
    </>
  )
}
