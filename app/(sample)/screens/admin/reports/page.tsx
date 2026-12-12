// 5A 이어지는 표 — 섹션마다 패널(명세 70 5A · 판정 1B 2A 3A 4A 5A) — 83 → 섹션마다 48 패널(제목 --s) 안에 39 variant="flush"
// 패널 사이 --sec, 패널 안 사이 12. 표는 부모 너비에 맞추고 넘치면 39의 규칙(가로 스크롤 + 바램). 패널 제목이 표의 이름, 숫자 열은 오른쪽
// 상태: 패널 하나의 빈(67) · 실패(68 + 다시 시도 — 거절 상태) — 다른 패널은 그대로 보인다
import type { Metadata } from "next"
import {
  Alert,
  DataTable,
  EmptyState,
  EmptyValue,
  OverviewPage,
  Panel,
  Skeleton,
  type Column,
} from "kriedombu-ui"

import { screenCopy } from "@/lib/screens/screen-copy"
import type { Report, ReportTable } from "@/lib/screens/types"

import { ErrorFill, ForbiddenFill, GuestFill } from "../../../_sample/fills"
import { readState, type SearchParams } from "../../../_sample/states"
import { getJson } from "../../../_sample/server-api"

const c = screenCopy.report
export const metadata: Metadata = { title: c.title }

type Row = Record<string, string> & { id: string }

function TablePanel({ t }: { t: ReportTable }) {
  const columns: Column<Row>[] = t.columns.map((col, i) => ({
    id: col.id,
    label: col.label,
    isNumeric: col.isNumeric,
    isRowHeader: i === 0,
    cell: (r) => (r[col.id] ? r[col.id] : <EmptyValue />),
  }))
  return (
    <Panel title={t.title} headingLevel={2} data-testid={`table-${t.id}`}>
      {t.failed ? (
        <ErrorFill level={3} title={c.failed} />
      ) : (
        <DataTable
          variant="flush"
          label={t.title}
          columns={columns}
          rows={t.rows.map((r, i) => ({ ...r, id: `${t.id}-${i}` }))}
          narrow="scroll"
          minWidth={t.columns.length > 6 ? 1200 : undefined}
          empty={<EmptyState variant="line" title={c.empty} />}
        />
      )}
    </Panel>
  )
}

export default async function ReportPage({
  searchParams,
}: {
  searchParams: SearchParams
}) {
  const state = readState(await searchParams)
  const head = {
    width: "full",
    header: { title: c.title, description: c.description },
  } as const
  if (state === "loading")
    return (
      <OverviewPage
        {...head}
        loading={{ label: c.loading, "data-testid": "loading" }}
      >
        <Skeleton shape="box" />
        <Skeleton shape="box" />
      </OverviewPage>
    )
  const r = await getJson<Report>("/admin/reports", state)
  if (!r.ok) {
    if (r.status === 401) return <GuestFill next="/screens/admin/reports" />
    if (r.status === 403) return <ForbiddenFill home="/screens/admin" />
    return (
      <OverviewPage {...head}>
        <ErrorFill title={c.errorTitle} />
      </OverviewPage>
    )
  }
  const o = r.data.outcome
  return (
    <OverviewPage
      {...head}
      notice={
        <>
          {o?.kind === "reject" && (
            <Alert
              tone="danger"
              live="alert"
              title={o.problem.title}
              description={o.problem.detail}
            />
          )}
          {o?.kind === "warn" && (
            <Alert
              tone="warning"
              title={o.warning.title}
              description={o.warning.detail}
            />
          )}
        </>
      }
    >
      {r.data.tables.map((t) => (
        <TablePanel key={t.id} t={t} />
      ))}
    </OverviewPage>
  )
}
