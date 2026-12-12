// 가짜 결과 ② kui만 쓴 것(컴포지션 비교 실험 측정하는 장치의 테스트 — scripts/assembly-trial/measure.test.mjs)
// 개요 템플릿 · 통계 칸 · 얼럿 · 패널 · 표 · 상태 배지 · 빈 화면 — 직접 만든 서피스 · 하드코딩 색 · 직접 쓴 HeroUI 없음(예제 페이지 overview-page 형태)
// 셸 템플릿은 ../layout.tsx(AdminFrame — 예제 페이지 admin-frame 형태) · 빈 화면은 패널 밖(렌더 검사 「서피스 안 서피스」 0)
import {
  Alert,
  DataTable,
  EmptyState,
  OverviewPage,
  Panel,
  StatTiles,
  StatusBadge,
  type Column,
} from "kriedombu-ui"

type Order = { id: string; no: string; company: string; state: "wait" | "ship" }

const ORDERS: Order[] = [
  { id: "o1", no: "OR-1001", company: "나란상사", state: "wait" },
  { id: "o2", no: "OR-1002", company: "한빛물류", state: "ship" },
]
const COLUMNS: Column<Order>[] = [
  { id: "no", label: "주문 번호", cell: (o) => o.no, isRowHeader: true },
  { id: "company", label: "거래처", cell: (o) => o.company },
  {
    id: "state",
    label: "상태",
    cell: (o) =>
      o.state === "wait" ? (
        <StatusBadge tone="warning">결제 대기</StatusBadge>
      ) : (
        <StatusBadge tone="info">배송 중</StatusBadge>
      ),
  },
]

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ empty?: string }>
}) {
  const empty = (await searchParams).empty === "1"
  const rows = empty ? [] : ORDERS
  return (
    <OverviewPage
      width="full"
      header={{ title: "주문 현황", description: "오늘 주문 흐름을 봅니다." }}
    >
      <StatTiles
        label="오늘"
        tiles={[
          { id: "new", label: "오늘 들어온 주문", value: 42 },
          { id: "wait", label: "결제 대기", value: 7, tone: "warning" },
          { id: "ship", label: "배송 중", value: 18, tone: "info" },
          { id: "cancel", label: "취소 요청", value: 2 },
        ]}
      />
      <Alert
        tone="warning"
        title="결제 대기 주문 3건이 24시간을 넘었습니다"
        description="결제 대기 목록에서 확인합니다."
      />
      {rows.length ? (
        <Panel title="최근 주문" headingLevel={2}>
          <DataTable label="최근 주문" columns={COLUMNS} rows={rows} />
        </Panel>
      ) : (
        <EmptyState title="최근 주문이 없습니다" />
      )}
    </OverviewPage>
  )
}
