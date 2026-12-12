// 39 DataTable · 40 RowMenu — 서버 컴포넌트 데모(셀 내용은 여기서, 행 · 셀 요소는 컴포넌트의 클라이언트 파일이 만든다 · 명세 0.6)
import { Suspense } from "react"
import { CellLink, DataTable, StatusBadge, type Column } from "kriedombu-ui"

import { Sections } from "./_data-table-live"
import { MANY, TONE, won, type Order } from "./_orders"
import { Section } from "./_section"

const columns: Column<Order>[] = [
  {
    id: "id",
    label: "주문번호",
    isRowHeader: true,
    isNowrap: true,
    isSortable: true,
    cell: (o) => (
      <CellLink href={`/parts/data-table?current=${o.id}`}>{o.id}</CellLink>
    ),
  },
  {
    id: "amt",
    label: "금액",
    isNumeric: true,
    isSortable: true,
    cell: (o) => won(o.amt),
  },
  { id: "co", label: "거래처", cell: (o) => o.co },
  {
    id: "st",
    label: "상태",
    cell: (o) => <StatusBadge tone={TONE[o.st]}>{o.st}</StatusBadge>,
  },
  { id: "day", label: "주문일", isNowrap: true, cell: (o) => o.day },
]

/** 스트림을 열어 두는 늦은 조각 — 이 동안 표가 행을 잃지 않는지(UC-0-13) */
async function Slow() {
  await new Promise((r) => setTimeout(r, 1200))
  return <p data-testid="slow">늦게 온 조각을 받았습니다.</p>
}

export default function DataTableDemo() {
  return (
    <>
      <Sections />
      <Section
        id="server"
        title="서버에서 그린 50행 — 스트리밍 중에도 행이 빠지지 않음"
      >
        <DataTable
          data-testid="server"
          label="서버 주문 목록"
          columns={columns}
          rows={MANY}
          sort={{ column: "id", direction: "ascending" }}
          sortHref={(s) =>
            `/parts/data-table?sort=${s.column}&dir=${s.direction}`
          }
        />
        <Suspense fallback={<p data-testid="slow-wait">불러오는 중입니다.</p>}>
          <Slow />
        </Suspense>
      </Section>
      <Section
        id="cell-link"
        title="이름 셀 링크 — replace(같은 화면 안 조건) · 기본(기록을 더함)"
      >
        <p className="demo-row">
          <CellLink
            href="/parts/data-table?current=OR-1124-01"
            replace
            data-testid="cell-replace"
          >
            OR-1124-01
          </CellLink>
          <CellLink
            href="/parts/data-table?current=OR-1124-02"
            data-testid="cell-push"
          >
            OR-1124-02
          </CellLink>
        </p>
      </Section>
    </>
  )
}
