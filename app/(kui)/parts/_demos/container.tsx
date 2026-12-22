import { Button, Container, Row, RowItem, Stack } from "kriedombu-ui"

import { EN60, KO60, Section } from "./_section"

const SIZES = ["page", "wide", "text", "form", "full"] as const
/** 가운데 칸 긴 글 — 대화 목록 한 줄(보낸 이 · 마지막 말 · 시각) */
const LAST =
  "내일 오전 배송분은 기사님이 한 시간 일찍 출발하십니다. 받는 곳 앞 경비실에 맡겨 두겠습니다."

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
        id="row-item"
        title="RowItem — 칸이 늘고 줄어드는 방식(content · fill)"
        note="끝 칸 시각은 content(줄지 않고 쪼개지지 않음) · 가운데 긴 글은 fill(남는 자리를 채우고 그 안에서 줄바꿈). 아래는 RowItem 없이 같은 마크업 — 칸이 모두 줄어 시각이 쪼개짐"
      >
        <Row isWrap={false} align="start" data-testid="ri-new">
          <RowItem width="content">
            <Box>김하늘</Box>
          </RowItem>
          <RowItem width="fill">
            <Box>{LAST}</Box>
          </RowItem>
          <RowItem width="content" data-testid="ri-new-end">
            <Box>01:55</Box>
          </RowItem>
        </Row>
        <Row isWrap={false} align="start" data-testid="ri-old">
          <Box>김하늘</Box>
          <Box>{LAST}</Box>
          <div data-testid="ri-old-end">
            <Box>01:55</Box>
          </div>
        </Row>
        <Row isWrap={false} data-testid="ri-fill">
          <RowItem width="fill" data-testid="ri-fill-main">
            <Box>짧은 글</Box>
          </RowItem>
          <RowItem>
            <Box>끝</Box>
          </RowItem>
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
