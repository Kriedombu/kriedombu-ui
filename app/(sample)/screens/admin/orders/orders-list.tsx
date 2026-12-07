"use client"

// 화면2의 판(화면2r ListPanel) — 도구 줄(검색 260 · 36 필터 단추 · 정렬 오른쪽 끝) → 조건 줄 → 표 → 페이지(줄 수 10 · 25 · 50)
// 조건을 바꿔도 도구 줄과 표의 자리가 같고, 페이지를 옮길 때만 표 맨 위로(41 · 101)
import {
  Alert,
  ButtonLink,
  CellLink,
  DataTable,
  EmptyState,
  FilterPick,
  ListPanel,
  Pagination,
  SearchField,
  SortMenu,
  StatusBadge,
  type Column,
  type StatusTone,
  dateText,
} from "kriedombu-ui"
import { withFrom } from "kriedombu-ui/app"
import { useListQuery } from "kriedombu-ui/app/next"

import { won } from "@/lib/screens/copy"
import { screenCopy } from "@/lib/screens/screen-copy"
import type { Order, OrderPage, OrderStatus } from "@/lib/screens/types"

const c = screenCopy.orders
const PATH = "/screens/admin/orders"
const TONE: Record<OrderStatus, StatusTone> = {
  paid: "info",
  waiting: "warning",
  ready: "info",
  shipped: "success",
  canceled: "neutral",
}
const STATUSES = Object.keys(TONE) as OrderStatus[]

export function OrdersList({ data }: { data: OrderPage }) {
  const nav = useListQuery({ sortDefault: "-date" })
  const sp = nav.params
  const q = sp.get("q") ?? ""
  const st = (sp.get("st") ?? "") as OrderStatus | ""
  const sort = sp.get("sort") ?? "-date"
  const query = sp.toString()
  const conds = [
    q && { key: "q", label: c.searchChip(q) },
    st &&
      STATUSES.includes(st) && {
        key: "st",
        label: `${c.statusFilter}: ${c.status[st]}`,
      },
  ].filter(Boolean) as { key: string; label: string }[]
  const clearHref = nav.hrefWith({ q: null, st: null })
  const key = sort.replace("-", "")
  const missing = data.total > 0 && data.items.length === 0
  const columns: Column<Order>[] = [
    {
      id: "id",
      label: c.columns.id,
      isRowHeader: true,
      isNowrap: true,
      cell: (o) => (
        <CellLink href={withFrom(`${PATH}/${o.id}`, PATH, query)}>
          {o.id}
        </CellLink>
      ),
    },
    {
      id: "amount",
      label: c.columns.amount,
      isNumeric: true,
      isSortable: true,
      cell: (o) => won(o.amount),
    },
    { id: "account", label: c.columns.account, cell: (o) => o.account },
    {
      id: "status",
      label: c.columns.status,
      fit: STATUSES.map((s) => (
        <StatusBadge key={s} tone={TONE[s]}>
          {c.status[s]}
        </StatusBadge>
      )),
      cell: (o) => (
        <StatusBadge tone={TONE[o.status]}>{c.status[o.status]}</StatusBadge>
      ),
    },
    {
      id: "date",
      label: c.columns.date,
      isNowrap: true,
      isSortable: true,
      cell: (o) => dateText(o.date),
    },
  ]
  return (
    <>
      {data.outcome?.kind === "reject" && (
        <Alert
          tone="danger"
          live="alert"
          title={data.outcome.problem.title}
          description={data.outcome.problem.detail}
        />
      )}
      {data.outcome?.kind === "warn" && (
        <Alert
          tone="warning"
          title={data.outcome.warning.title}
          description={data.outcome.warning.detail}
        />
      )}
      <ListPanel
        data-testid="panel"
        searchLabel={c.searchLabel}
        isLoading={nav.isPending}
        total={data.total}
        allTotal={data.allTotal}
        toolbar={
          <>
            <SearchField
              label={c.searchLabel}
              placeholder={c.searchPlaceholder}
              value={q}
              onSearch={(v) => nav.set({ q: v || null })}
              name="q"
              action={PATH}
              keep={{
                st: st || undefined,
                sort: sp.get("sort") ?? undefined,
                size: sp.get("size") ?? undefined,
              }}
            />
            <FilterPick
              label={c.statusFilter}
              options={STATUSES.map((x) => ({ value: x, label: c.status[x] }))}
              value={st || null}
              onChange={(v) => nav.set({ st: v })}
            />
          </>
        }
        sort={
          <SortMenu
            options={c.sort}
            value={sort}
            onChange={(v) => nav.set({ sort: v })}
          />
        }
        conditions={{
          items: conds,
          getRemoveHref: (k) => nav.hrefWith({ [k]: null }),
          clearHref,
        }}
        pagination={
          <Pagination
            page={data.page}
            size={data.size}
            total={data.total}
            path={PATH}
            query={Object.fromEntries(sp)}
            pageSizes={[10, 25, 50]}
            sizeParam="size"
            onSizeChange={(n) => nav.set({ size: String(n), page: null })}
          />
        }
      >
        <DataTable
          data-testid="table"
          variant="flush"
          label={c.tableLabel}
          columns={columns}
          rows={data.items}
          isLoading={nav.isPending}
          skeletonRows={data.size}
          minWidth={720}
          sort={{
            column: key,
            direction: sort.startsWith("-") ? "descending" : "ascending",
          }}
          sortHref={(s) =>
            nav.hrefWith({
              sort: `${s.direction === "descending" ? "-" : ""}${s.column}`,
            })
          }
          empty={
            missing ? (
              <EmptyState
                title={c.missingPage}
                actions={
                  <ButtonLink
                    variant="outline"
                    href={nav.hrefWith({ page: null })}
                  >
                    {c.firstPage}
                  </ButtonLink>
                }
              />
            ) : conds.length ? (
              <EmptyState
                title={c.emptyTitle}
                description={c.emptyText}
                actions={
                  <ButtonLink variant="outline" href={clearHref}>
                    {c.reset}
                  </ButtonLink>
                }
              />
            ) : (
              <EmptyState title={c.noOrders} />
            )
          }
        />
      </ListPanel>
    </>
  )
}
