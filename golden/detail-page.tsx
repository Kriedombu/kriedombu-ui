// 예제 페이지 · 상세 템플릿 DetailPage(D10 ⑤) — 한 객체를 보고 그 객체에 액션하는 화면(주문 상세). 셸은 AdminFrame(admin-frame.tsx)
// 영역: 머리(제목 · 상태) → 액션 바(보조 → 주) → 알림 → 본문 + 사이드 영역. 액션은 자료로만 받고 버튼은 템플릿이 그린다
// 상위 이동은 AdminFrame 상단 바 현재 위치 하나 — 머리에 parentLink를 넘기지 않는다(규칙 4.7 · 결정 147 · 렌더 검사 「상위 이동 둘」)
// 본문의 판(Panel) 안에는 플랫 배치(DetailList · DataTable)만 — 서피스 안 서피스는 렌더 검사가 잡는다
import {
  ActivityPanel,
  Alert,
  DataTable,
  DetailList,
  DetailPage,
  Panel,
  Stack,
  SummaryPanel,
  TotalsList,
  type Column,
} from "kriedombu-ui"

type Line = { id: string; name: string; qty: string; amount: string }

const LINES: Line[] = [
  { id: "l1", name: "택배 박스 3호", qty: "40개", amount: "48,000원" },
  { id: "l2", name: "에어캡 롤 50m", qty: "2롤", amount: "36,000원" },
  { id: "l3", name: "OPP 테이프 6개", qty: "3묶음", amount: "23,400원" },
]
const COLUMNS: Column<Line>[] = [
  { id: "name", label: "품목", cell: (l) => l.name, isRowHeader: true },
  { id: "qty", label: "수량", cell: (l) => l.qty, isNumeric: true },
  { id: "amount", label: "금액", cell: (l) => l.amount, isNumeric: true },
]

export default function OrderDetailPage() {
  return (
    <DetailPage
      width="full"
      header={{
        title: "OR-3006",
        meta: "주문 2026-11-28 · 나란상사",
        badge: { tone: "warning", label: "승인 대기" },
      }}
      secondaryActions={[{ print: true }]}
      primaryAction={{ label: "출고 등록", href: "/golden/document-page" }}
      notice={
        <Alert
          tone="warning"
          title="재고가 부족한 품목이 있습니다"
          description="에어캡 롤은 2롤 가운데 1롤만 바로 보낼 수 있습니다."
        />
      }
      aside={
        <Stack gap="card">
          <SummaryPanel title="결제 금액">
            <TotalsList
              items={[
                { label: "상품", value: "107,400원" },
                { label: "배송비", value: "3,000원" },
              ]}
              total={{ label: "합계", value: "110,400원" }}
            />
          </SummaryPanel>
          <ActivityPanel
            title="활동"
            items={[
              { who: "김담당", what: "주문을 받았습니다", when: "11월 28일" },
              {
                who: "나란상사",
                what: "배송지를 바꿨습니다",
                when: "11월 29일",
              },
            ]}
          />
        </Stack>
      }
    >
      <Panel title="주문 정보" headingLevel={2}>
        <DetailList
          items={[
            { label: "거래처", value: "나란상사" },
            { label: "담당자", value: "이두리" },
            { label: "배송지", value: "서울시 성동구 성수이로 00" },
          ]}
        />
      </Panel>
      <Panel title="주문 품목" headingLevel={2}>
        <DataTable label="주문 품목" columns={COLUMNS} rows={LINES} />
      </Panel>
    </DetailPage>
  )
}
