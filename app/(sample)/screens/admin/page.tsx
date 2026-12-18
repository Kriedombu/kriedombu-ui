// 화면7 대시보드(명세 70 화면7 · 판정 9A) — 83 → 할 일 헤더(83 SectionHead + 남은 수) → 52 StatTiles(한 패널을 선으로 나눔) →
// 매출 패널(48 + 매출r) → 두 열(97 차트 패널 + 할 일 42 패널, 부모 800부터 1fr + 320). 할 일이 0이면 타일 위에 성공 줄(role=status)
// 상태: 로딩은 타일 패널 높이의 스켈레톤 · 오류는 패널 안(차트만 실패 — 거절 상태) · 화면 전체 오류는 68 + 다시 시도
import type { Metadata } from "next"
import {
  Alert,
  Bars,
  ChartFrame,
  Columns,
  DetailList,
  List,
  ListRow,
  OverviewPage,
  Panel,
  SectionHead,
  Skeleton,
  Split,
  StatTiles,
} from "kriedombu-ui"

import { count } from "@/lib/screens/copy"
import { screenCopy } from "@/lib/screens/screen-copy"
import type { Dashboard } from "@/lib/screens/types"

import { ErrorFill, ForbiddenFill, GuestFill } from "../../_sample/fills"
import { readState, type SearchParams } from "../../_sample/states"
import { getJson } from "../../_sample/server-api"

const c = screenCopy.dashboard
export const metadata: Metadata = { title: c.title }

type Sale = Dashboard["sales"]["today"]

/** 매출r — 패널(48) 안에 큰 값 + 44 lined(05 40-11). 섹션 id는 고정 이름 */
function SaleBlock({
  id,
  title,
  sale,
}: {
  id: string
  title: string
  sale: Sale
}) {
  return (
    <section
      aria-labelledby={id}
      className="grid min-w-0 content-start gap-(--kui-k)"
    >
      <h3
        id={id}
        className="m-0 text-(length:--kui-x) leading-(--kui-x-lh) font-semibold"
      >
        {title}
      </h3>
      <p
        className="m-0 text-(length:--kui-t) leading-(--kui-t-lh) font-semibold [overflow-wrap:anywhere] tabular-nums"
        data-testid={`${id}-net`}
      >
        {sale.net}
        <span className="ms-(--kui-k) text-(length:--kui-x) leading-(--kui-x-lh) font-normal text-(--muted)">
          {c.net}
        </span>
      </p>
      <DetailList
        items={[
          { label: c.paid, value: `${sale.paid} · ${sale.count}` },
          { label: c.back, value: sale.back },
        ]}
      />
    </section>
  )
}

function Loading() {
  return (
    <OverviewPage
      width="full"
      header={{ title: c.title }}
      loading={{ label: c.loading, "data-testid": "loading" }}
    >
      <div className="grid gap-(--kui-sec)">
        <Skeleton width="30%" />
        {/* 타일 패널 높이의 스켈레톤(화면7) · 차트 그림 높이 224 */}
        <StatTiles label={c.tilesLabel} tiles={[]} isLoading />
        <div className="h-56">
          <Skeleton shape="box" />
        </div>
      </div>
    </OverviewPage>
  )
}

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: SearchParams
}) {
  const state = readState(await searchParams)
  if (state === "loading") return <Loading />
  const r = await getJson<Dashboard>("/admin/dashboard", state)
  if (!r.ok) {
    if (r.status === 401) return <GuestFill next="/screens/admin" />
    if (r.status === 403) return <ForbiddenFill home="/screens/admin" />
    return (
      <OverviewPage width="full" header={{ title: c.title }}>
        <ErrorFill title={c.errorTitle} />
      </OverviewPage>
    )
  }
  const d = r.data
  const left = d.todo.reduce((a, x) => a + x.count, 0)
  return (
    <OverviewPage
      width="full"
      header={{ title: c.title }}
      notice={
        <>
          {d.outcome?.kind === "reject" && (
            <Alert
              tone="danger"
              live="alert"
              title={d.outcome.problem.title}
              description={d.outcome.problem.detail}
            />
          )}
          {d.outcome?.kind === "warn" && (
            <Alert
              tone="warning"
              title={d.outcome.warning.title}
              description={d.outcome.warning.detail}
            />
          )}
        </>
      }
    >
      <section
        aria-labelledby="todo-head"
        className="flex min-w-0 flex-col gap-(--kui-k)"
      >
        <SectionHead
          id="todo-head"
          title={c.todoTitle}
          description={c.todoCount(left)}
        />
        {left === 0 && <Alert tone="success" live="status" title={c.allDone} />}
        <StatTiles
          label={c.tilesLabel}
          tiles={d.tiles.map((t) => ({ ...t }))}
        />
      </section>
      <Panel title={c.sales} data-testid="sales">
        {/* 오늘 · 이달 두 칸 — 판 안 너비 640부터 나란히(배치 컴포넌트 Columns · 사이 --sec) */}
        <Columns gap="section">
          <SaleBlock id="sale-today" title={c.today} sale={d.sales.today} />
          <SaleBlock id="sale-month" title={c.month} sale={d.sales.month} />
        </Columns>
      </Panel>
      <Split layout="aside" asideWidth={320} data-testid="two">
        <Panel as="div" data-testid="chart">
          {d.chartFailed ? (
            <ErrorFill level={2} title={c.chartFailed} />
          ) : (
            <ChartFrame
              title={c.chart}
              headingLevel={2}
              summary={c.chartSummary(
                [...d.chart].sort((a, b) => b.value - a.value)[0]?.label ?? "",
                c.chartUnit
              )}
            >
              <Bars data={d.chart} name={c.chart} isInteger />
            </ChartFrame>
          )}
        </Panel>
        <Panel title={c.todoList} headingLevel={2} data-testid="todo">
          <List label={c.todoList} variant="flush" empty={c.allDone}>
            {d.todo.map((x) => (
              <ListRow
                key={x.id}
                href={x.href}
                title={x.label}
                meta={count(x.count)}
                isMetaStrong
              />
            ))}
          </List>
        </Panel>
      </Split>
    </OverviewPage>
  )
}
