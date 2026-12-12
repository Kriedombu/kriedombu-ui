// 예제 페이지 · 개요 템플릿 OverviewPage — 패널 여럿을 한 페이지에 두는 화면(대시보드). 셸은 AdminFrame(admin-frame.tsx)
// 영역: 헤더 → 얼럿 → 본문(위에서 아래로 --sec). 숫자 영역은 직접 만들지 않고 StatTiles, 두 패널을 나란히 둘 때는 Columns
import {
  Columns,
  DataTable,
  OverviewPage,
  Panel,
  Stack,
  StatTiles,
  StatusBadge,
  TextLink,
  type Column,
} from "kriedombu-ui"

import PanelBoundary from "./panel-boundary"

type Order = {
  id: string
  no: string
  company: string
  state: "wait" | "ship"
}

const ORDERS: Order[] = [
  { id: "o1", no: "OR-3006", company: "나란상사", state: "wait" },
  { id: "o2", no: "OR-3005", company: "한빛물류", state: "ship" },
  { id: "o3", no: "OR-3004", company: "다온상회", state: "ship" },
]
const COLUMNS: Column<Order>[] = [
  { id: "no", label: "주문 번호", cell: (o) => o.no, isRowHeader: true },
  { id: "company", label: "거래처", cell: (o) => o.company },
  {
    id: "state",
    label: "상태",
    cell: (o) =>
      o.state === "wait" ? (
        <StatusBadge tone="warning">승인 대기</StatusBadge>
      ) : (
        <StatusBadge tone="success">출고 완료</StatusBadge>
      ),
  },
]

export default function DashboardPage() {
  return (
    <OverviewPage
      width="full"
      header={{ title: "대시보드", description: "오늘 처리할 일을 봅니다." }}
    >
      <StatTiles
        label="오늘 할 일"
        tiles={[
          {
            id: "wait",
            label: "승인 대기",
            value: 5,
            tone: "warning",
            href: "/examples/detail-page",
          },
          { id: "ship", label: "출고 준비", value: 12, tone: "info" },
          { id: "done", label: "출고 완료", value: 31, tone: "success" },
        ]}
      />
      <Columns>
        <Panel title="최근 주문" headingLevel={2}>
          <PanelBoundary>
            <DataTable label="최근 주문" columns={COLUMNS} rows={ORDERS} />
          </PanelBoundary>
        </Panel>
        <Panel title="건너뛰기 링크" headingLevel={2}>
          <Stack gap="tight">
            <TextLink href="/examples/list-detail-page">신청서 검토</TextLink>
            <TextLink href="/examples/document-page">계약서 검토</TextLink>
          </Stack>
        </Panel>
      </Columns>
    </OverviewPage>
  )
}
