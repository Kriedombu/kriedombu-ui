"use client"

import { useMemo, useRef, useState } from "react"
import { useSearchParams } from "next/navigation"
import { CreditCard } from "lucide-react"
import { useReady } from "kriedombu-ui/app"
import {
  Button,
  ButtonLink,
  CellEnd,
  CellLink,
  CellStack,
  CellText,
  ConfirmDialog,
  DataTable,
  EmptyState,
  Panel,
  RowMenu,
  StatusBadge,
  type Column,
  type TableSort,
} from "kriedombu-ui"

import { KO60, Section } from "./_section"
import { ORDERS, STATES, TONE, won, type Order } from "./_orders"
import { TestOut } from "./_test-out"

const PATH = "/parts/data-table"
const badge = (s: Order["st"]) => <StatusBadge tone={TONE[s]}>{s}</StatusBadge>
const FIT = STATES.map((s) => badge(s))

const sortRows = (rows: Order[], s?: TableSort) => {
  if (!s) return rows
  const k = s.column as keyof Order
  const dir = s.direction === "descending" ? -1 : 1
  return [...rows].sort((a, b) => (a[k] < b[k] ? -dir : a[k] > b[k] ? dir : 0))
}

function baseColumns(
  href: (o: Order) => string,
  only?: (co: string) => string
): Column<Order>[] {
  return [
    {
      id: "id",
      label: "주문번호",
      isRowHeader: true,
      isNowrap: true,
      isSortable: true,
      cell: (o) => <CellLink href={href(o)}>{o.id}</CellLink>,
    },
    {
      id: "amt",
      label: "금액",
      isNumeric: true,
      isSortable: true,
      cell: (o) => won(o.amt),
    },
    {
      id: "co",
      label: "거래처",
      cell: (o) =>
        only ? (
          <CellEnd
            action={
              <a href={only(o.co)} aria-label={`이 거래처만 보기: ${o.co}`}>
                이 거래처만 보기
              </a>
            }
          >
            <CellText>{o.co}</CellText>
          </CellEnd>
        ) : (
          <CellText>{o.co}</CellText>
        ),
    },
    {
      id: "goods",
      label: "상품",
      cell: (o) => <CellStack sub={o.day}>{o.goods}</CellStack>,
    },
    {
      id: "st",
      label: "상태",
      fit: FIT,
      cell: (o) => badge(o.st),
    },
  ]
}

/** 주소로 정렬하는 표 — 링크 정렬 · 고정 열의 입금 확인 · 행 메뉴 · 현재 행 */
export function LiveTable() {
  const sp = useSearchParams()
  const sort: TableSort = {
    column: sp.get("sort") ?? "amt",
    direction: sp.get("dir") === "ascending" ? "ascending" : "descending",
  }
  const current = sp.get("current") ?? undefined
  const [gone, setGone] = useState<string[]>([])
  const [paid, setPaid] = useState<string[]>([])
  const [log, setLog] = useState("")
  const [acts, setActs] = useState(0)
  const [del, setDel] = useState<Order | null>(null)
  const [pay, setPay] = useState<Order | null>(null)
  const [refused, setRefused] = useState(false)
  const next = useRef<HTMLElement | null>(null)
  const rows = sortRows(
    ORDERS.filter((o) => !gone.includes(o.id)),
    sort
  )
  const hrefOf = (s: TableSort) =>
    `${PATH}?sort=${s.column}&dir=${s.direction}${current ? `&current=${current}` : ""}`
  const waiting = (o: Order) => o.pm === "무통장 입금" && !paid.includes(o.id)
  const columns: Column<Order>[] = [
    ...baseColumns(
      (o) => `${PATH}?sort=${sort.column}&dir=${sort.direction}&current=${o.id}`
    ),
    {
      id: "act",
      label: "관리",
      pin: "end",
      isNowrap: true,
      cell: (o) =>
        waiting(o) ? (
          <Button
            size="xs"
            variant="outline"
            data-pay={o.id}
            aria-label={`${o.id} 입금 확인`}
            onPress={() => {
              setRefused(false)
              setPay(o)
            }}
          >
            입금 확인
          </Button>
        ) : o.pm === "카드" ? (
          <span className="demo-row" style={{ gap: 4, flexWrap: "nowrap" }}>
            <CreditCard size={14} aria-hidden />
            결제 대행사(PG사) 확인
          </span>
        ) : null,
    },
  ]
  return (
    <>
      <DataTable
        data-testid="live"
        label="입금 목록"
        columns={columns}
        rows={rows}
        sort={sort}
        sortHref={hrefOf}
        currentId={current}
        rowName={(o) => o.id}
        rowMenu={(o) => (
          <RowMenu
            data-testid={`menu-${o.id}`}
            label={o.id}
            items={[
              {
                id: "view",
                label: "상세 보기",
                href: `${PATH}?current=${o.id}`,
              },
              { id: "copy", label: "복제" },
              {
                id: "stop",
                label: "보관(보관함이 가득 차 쓸 수 없음)",
                isDisabled: true,
              },
              { id: "del", label: "삭제", isDanger: true },
            ]}
            onAction={(id) => {
              if (id === "del") setDel(o)
              else setLog(`${o.id} ${id}`)
              setActs((n) => n + 1)
            }}
          />
        )}
      />
      <TestOut data-testid="log">{log}</TestOut>
      <TestOut data-testid="acts">{acts}</TestOut>
      <ConfirmDialog
        isOpen={del !== null}
        onOpenChange={(v) => !v && setDel(null)}
        title={`${del?.id ?? ""} 주문을 삭제하시겠습니까?`}
        action="삭제"
        onConfirm={async () => {
          await new Promise((r) => setTimeout(r, 300))
          if (del) setGone((g) => [...g, del.id])
        }}
      >
        삭제한 주문은 목록에서 사라집니다.
      </ConfirmDialog>
      <ConfirmDialog
        isOpen={pay !== null}
        onOpenChange={(v) => {
          if (v) return
          // 거절되었으면 닫을 때 목록을 새로 받는다 — 다른 사람이 먼저 확인한 행은 버튼이 사라진다
          if (refused && pay) setPaid((p) => [...p, pay.id])
          setPay(null)
        }}
        tone="primary"
        icon={null}
        title={`${pay?.id ?? ""} 입금을 확인하시겠습니까?`}
        action="입금 확인"
        pendingLabel="확인 중"
        error={
          refused
            ? {
                title: "이미 다른 담당자가 입금을 확인했습니다",
                detail: "닫으면 목록을 새로 받습니다.",
              }
            : null
        }
        returnFocus={next}
        onConfirm={async () => {
          if (!pay) return
          await new Promise((r) => setTimeout(r, 300))
          if (pay.id === "OR-1120-02") {
            setRefused(true)
            throw new Error("refused")
          }
          // 다음 행의 같은 버튼 → 없으면 그 행의 이름 링크(대런 payments-list.tsx:92-114)
          const all = [
            ...document.querySelectorAll<HTMLElement>(
              '[data-testid="live"] [data-pay]'
            ),
          ].filter((b) => b.offsetParent)
          const at = all.findIndex((b) => b.dataset.pay === pay.id)
          next.current =
            all[at + 1] ??
            [
              ...document.querySelectorAll<HTMLElement>(
                `[data-testid="live"] [data-row-id="${pay.id}"] a[href]`
              ),
            ].find((a) => a.offsetParent) ??
            null
          setPaid((p) => [...p, pay.id])
        }}
      >
        통장 내역의 입금자명 · 금액과 대조한 뒤 누르십시오.
      </ConfirmDialog>
    </>
  )
}

/** 처음 그림부터 불러오는 중 · 다 불러오면 건수를 한 번 읽음 */
export function LoadingTable() {
  const [loading, setLoading] = useState(true)
  return (
    <>
      <Button
        variant="outline"
        data-testid="toggle-loading"
        onPress={() => setLoading((v) => !v)}
      >
        불러오기 전환
      </Button>
      <DataTable
        data-testid="loading"
        label="불러오는 주문"
        columns={baseColumns((o) => `${PATH}?current=${o.id}`)}
        rows={ORDERS.slice(0, 3)}
        sort={{ column: "amt", direction: "descending" }}
        onSortChange={() => {}}
        isLoading={loading}
        skeletonRows={5}
      />
    </>
  )
}

/** 불러오는 동안의 이름을 앱 글로(loadingLabel) — 표 · 리스트 이름과 읽는 상태 글 셋에. 다 불러오면 건수 글은 그대로 */
export function LoadingLabelTable() {
  const [loading, setLoading] = useState(true)
  return (
    <>
      <Button
        variant="outline"
        data-testid="toggle-loading-label"
        onPress={() => setLoading((v) => !v)}
      >
        불러오기 전환
      </Button>
      <DataTable
        data-testid="loading-label"
        label="거래처 주문"
        loadingLabel="거래처 주문을 가져오는 중입니다"
        columns={baseColumns((o) => `${PATH}?current=${o.id}`)}
        rows={ORDERS.slice(0, 3)}
        isLoading={loading}
        skeletonRows={3}
      />
    </>
  )
}

export function EmptyTables() {
  const [cleared, setCleared] = useState(0)
  const cols = baseColumns((o) => `${PATH}?current=${o.id}`)
  return (
    <div className="demo-col">
      <DataTable
        data-testid="empty-none"
        label="처음부터 없는 목록"
        columns={cols}
        rows={[]}
        empty={
          <EmptyState
            title="주문이 없습니다"
            description="거래처가 주문하면 여기에 보입니다."
          />
        }
      />
      <DataTable
        data-testid="empty-filter"
        label="조건에 맞는 것 없는 목록"
        columns={cols}
        rows={[]}
        empty={
          <EmptyState
            title="조건에 맞는 주문이 없습니다"
            description="조건을 줄이거나 다른 검색어를 입력해 주십시오."
            actions={
              <Button
                variant="outline"
                data-testid="reset"
                onPress={() => setCleared((n) => n + 1)}
              >
                필터 초기화
              </Button>
            }
          />
        }
      />
      <TestOut data-testid="cleared">{cleared}</TestOut>
      <DataTable
        data-testid="empty-missing"
        label="없는 페이지"
        columns={cols}
        rows={[]}
        empty={
          <EmptyState
            title="없는 페이지입니다"
            actions={
              <ButtonLink variant="outline" href={PATH}>
                첫 페이지로
              </ButtonLink>
            }
          />
        }
      />
      <DataTable
        data-testid="empty-default"
        label="기본 빈 화면"
        columns={cols}
        rows={[]}
      />
      <DataTable
        data-testid="one"
        label="한 줄"
        columns={cols}
        rows={ORDERS.slice(0, 1)}
      />
    </div>
  )
}

export function SelectTable() {
  const [keys, setKeys] = useState<string[]>([])
  return (
    <div className="demo-col">
      <div className="demo-scroll" data-scroll-x="">
        <div
          className="demo-box"
          data-testid="select-box"
          style={{ width: 700 }}
        >
          <DataTable
            data-testid="select"
            label="선택하는 주문"
            columns={baseColumns((o) => `${PATH}?current=${o.id}`)}
            rows={ORDERS.slice(0, 4)}
            selectionMode="multiple"
            selectedKeys={keys}
            onSelectionChange={setKeys}
            rowName={(o) => o.id}
          />
        </div>
      </div>
      <TestOut data-testid="selected">{keys.join(",")}</TestOut>
    </div>
  )
}

export function NarrowTables() {
  const cols = baseColumns((o) => `${PATH}?current=${o.id}`)
  const menu = (o: Order) => (
    <RowMenu
      label={o.id}
      items={[
        { id: "copy", label: "복제" },
        { id: "long", label: KO60 },
        { id: "del", label: "삭제", isDanger: true },
      ]}
    />
  )
  const pinCols: Column<Order>[] = [
    ...cols,
    {
      id: "act",
      label: "관리",
      pin: "end",
      cell: (o) => (
        <Button size="xs" variant="outline" aria-label={`${o.id} 입금 확인`}>
          입금 확인
        </Button>
      ),
    },
  ]
  return (
    <div className="demo-scroll" data-scroll-x="">
      {[399, 400, 639, 640, 360].map((w) => (
        <div key={w} className="demo-box" style={{ width: w }}>
          <DataTable
            data-testid={`list-${w}`}
            label={`좁은 너비 ${w}`}
            columns={[
              ...cols.map((c) =>
                c.id === "goods" ? { ...c, bareInList: true } : c
              ),
              {
                id: "day",
                label: "주문일",
                hideInList: true,
                cell: (o) => o.day,
              },
            ]}
            rows={ORDERS.slice(0, 6)}
            rowMenu={menu}
            rowName={(o) => o.id}
            currentId="OR-1124-02"
            sort={{ column: "amt", direction: "descending" }}
            sortHref={(s) => `${PATH}?sort=${s.column}&dir=${s.direction}`}
          />
        </div>
      ))}
      {(
        [
          [640, 639],
          [640, 640],
          [800, 799],
          [800, 800],
        ] as const
      ).map(([below, w]) => (
        <div key={`${below}-${w}`} className="demo-box" style={{ width: w }}>
          <DataTable
            data-testid={`below${below}-${w}`}
            label={`목록 전환 ${below} · 너비 ${w}`}
            listBelow={below}
            columns={cols}
            rows={ORDERS.slice(0, 3)}
            rowName={(o) => o.id}
          />
        </div>
      ))}
      <div className="demo-box" style={{ width: 639 }}>
        <DataTable
          data-testid="pin-639"
          label="고정 열 639"
          narrow="scroll"
          columns={pinCols}
          rows={ORDERS.slice(0, 4)}
          rowMenu={menu}
          rowName={(o) => o.id}
        />
      </div>
      <div className="demo-box" style={{ width: 700 }}>
        <DataTable
          data-testid="pin-700"
          label="고정 열 700"
          narrow="scroll"
          columns={pinCols}
          rows={ORDERS.slice(0, 4)}
          rowMenu={menu}
          rowName={(o) => o.id}
        />
      </div>
      <div className="demo-box" style={{ width: 700 }}>
        <DataTable
          data-testid="scroll-700"
          label="넘김 700"
          narrow="scroll"
          columns={cols}
          rows={ORDERS.slice(0, 4)}
        />
      </div>
      <div className="demo-box" style={{ width: 900 }}>
        <DataTable
          data-testid="scroll-900"
          label="넘침 없음 900"
          narrow="scroll"
          minWidth={640}
          columns={cols.slice(0, 3)}
          rows={ORDERS.slice(0, 3)}
        />
      </div>
    </div>
  )
}

export function FlushTable() {
  return (
    <Panel title="최근 주문" data-testid="flush-panel">
      <DataTable
        data-testid="flush"
        variant="flush"
        label="최근 주문"
        columns={baseColumns((o) => `${PATH}?current=${o.id}`).slice(0, 3)}
        rows={ORDERS.slice(0, 3)}
        minWidth={320}
      />
    </Panel>
  )
}

/** 클라이언트 정렬 — 링크 없이 헤더 셀이 버튼처럼(앱이 상태로 정렬) */
export function ClientSort() {
  const [sort, setSort] = useState<TableSort>({
    column: "id",
    direction: "ascending",
  })
  return (
    <>
      <DataTable
        data-testid="client"
        label="화면에서 정렬하는 표"
        columns={baseColumns((o) => `${PATH}?current=${o.id}`)}
        rows={sortRows(ORDERS.slice(0, 5), sort)}
        sort={sort}
        onSortChange={setSort}
      />
      <TestOut data-testid="client-sort">{`${sort.column}:${sort.direction}`}</TestOut>
    </>
  )
}

/** 좁은 칸에서 덜 중요한 열을 숨김(hideBelow) — 표의 부모가 799면 800 아래에서 숨는 열(거래처)이 빠지고 화살표도 건너뜀 · 1024면 보임.
 *  정렬 중인 열(금액)을 숨겨도 정렬 상태는 그대로 — 다시 넓어지면 같은 방향 표시 */
export function HideBelowTables() {
  const cols = baseColumns((o) => `${PATH}?current=${o.id}`)
  const [sort, setSort] = useState<TableSort>({
    column: "amt",
    direction: "descending",
  })
  const hide = (id: string): Column<Order>[] =>
    cols.map((c) => (c.id === id ? { ...c, hideBelow: 800 } : c))
  const hideCo = hide("co")
  const hideAmt = hide("amt")
  return (
    <>
      <div className="demo-scroll" data-scroll-x="">
        {[799, 1024].map((w) => (
          <div key={w} className="demo-box" style={{ width: w }}>
            <DataTable
              data-testid={`hide-${w}`}
              label={`덜 중요한 열 숨김 · 너비 ${w}`}
              columns={hideCo}
              rows={ORDERS.slice(0, 3)}
            />
          </div>
        ))}
      </div>
      {/* 칸 너비 = 섹션 너비(최대 1024) — 화면을 좁히면 800 아래로 */}
      <div className="demo-box" style={{ maxWidth: 1024 }}>
        <DataTable
          data-testid="hide-sorted"
          label="정렬 중인 열 숨김"
          columns={hideAmt}
          rows={sortRows(ORDERS.slice(0, 4), sort)}
          sort={sort}
          onSortChange={setSort}
        />
      </div>
    </>
  )
}

/** 좁은 칸용 480 단계(hideBelow 480) — 표의 부모가 479면 480 아래에서 숨는 열(거래처)이 빠지고 480이면 보임.
 *  목록 · 상세 템플릿 목록 칸(1280에서 약 590)처럼 데스크톱의 좁은 칸에서 덜 중요한 열을 뺄 때(쓰는 앱 요청) */
export function HideBelow480Tables() {
  const cols = baseColumns((o) => `${PATH}?current=${o.id}`).map((c) =>
    c.id === "co" ? { ...c, hideBelow: 480 as const } : c
  )
  return (
    <div className="demo-scroll" data-scroll-x="">
      {[479, 480].map((w) => (
        <div key={w} className="demo-box" style={{ width: w }}>
          <DataTable
            data-testid={`hide480-${w}`}
            label={`좁은 칸 열 숨김 · 너비 ${w}`}
            columns={cols}
            rows={ORDERS.slice(0, 3)}
          />
        </div>
      ))}
    </div>
  )
}

/** 큰 표(1,000행) — 줄바꿈이 있는 행(긴 거래처 · 상품)이 섞여 행 높이가 다르다 */
const BIG: Order[] = Array.from({ length: 1000 }, (_, i) => {
  const o = ORDERS[i % ORDERS.length]
  return { ...o, id: `OR-${String(10000 + i)}` }
})

/**
 * 창 그리기(virtualize) — 칸 안 스크롤(높이 480)과 좁은 목록(360). 테스트는 ?vpage=1로 칸 높이를 풀어 문서 스크롤도 본다.
 * 큰 표는 하이드레이션 뒤에만 그린다 — 서버 HTML에 3,000줄이 실리면 같은 페이지의 다른 예가 모두 늦게 열린다(WebKit 첫 열림 14초).
 * 서버 첫 렌더(모든 행)는 ?vssr=1에서만 본다(위 표 하나)
 */
export function VirtualTables() {
  const params = useSearchParams()
  const page = params.get("vpage") === "1"
  const ready = useReady()
  const draw = ready || params.get("vssr") === "1"
  const [sort, setSort] = useState<TableSort>({
    column: "id",
    direction: "ascending",
  })
  const [keys, setKeys] = useState<string[]>([])
  const [log, setLog] = useState("")
  const rows = useMemo(() => sortRows(BIG, sort), [sort])
  const cols = baseColumns((o) => `${PATH}?current=${o.id}`)
  const menu = (o: Order) => (
    <RowMenu
      data-testid={`vmenu-${o.id}`}
      label={o.id}
      items={[
        { id: "copy", label: "복제" },
        { id: "del", label: "삭제", isDanger: true },
      ]}
      onAction={(id) => setLog(`${o.id} ${id}`)}
    />
  )
  return (
    <div className="demo-col">
      <div
        className="demo-box"
        data-testid="virtual-box"
        style={page ? undefined : { height: 480, overflowY: "auto" }}
      >
        {draw && (
          <DataTable
            data-testid="virtual"
            label="큰 주문 목록"
            virtualize
            columns={cols}
            rows={rows}
            sort={sort}
            onSortChange={setSort}
            selectionMode="multiple"
            selectedKeys={keys}
            onSelectionChange={setKeys}
            rowName={(o) => o.id}
            rowMenu={menu}
            currentId="OR-10003"
          />
        )}
      </div>
      <TestOut data-testid="virtual-selected">{keys.length}</TestOut>
      <TestOut data-testid="virtual-log">{log}</TestOut>
      <div
        className="demo-box"
        data-testid="virtual-list-box"
        style={{ width: "100%", maxWidth: 360, height: 480, overflowY: "auto" }}
      >
        {ready && (
          <DataTable
            data-testid="virtual-list"
            label="큰 주문 목록(좁은 칸)"
            virtualize
            columns={cols}
            rows={BIG}
            rowName={(o) => o.id}
            rowMenu={menu}
          />
        )}
      </div>
    </div>
  )
}

export function Sections() {
  return (
    <>
      <Section
        id="live"
        title="주소로 정렬 · 고정 열의 입금 확인 · 행 메뉴 · 현재 행"
      >
        <LiveTable />
      </Section>
      <Section id="client" title="화면에서 정렬(링크 없음)">
        <ClientSort />
      </Section>
      <Section id="loading" title="불러오는 중 — 스켈레톤 행">
        <LoadingTable />
      </Section>
      <Section
        id="loading-label"
        title="불러오는 중 이름을 앱 글로(loadingLabel)"
        note="표 · 리스트의 이름과 읽는 상태 글에 함께 씀 · 다 불러온 뒤 읽는 건수 글은 그대로"
      >
        <LoadingLabelTable />
      </Section>
      <Section id="empty" title="빈 행 세 가지 · 기본 · 한 줄">
        <EmptyTables />
      </Section>
      <Section id="select" title="여러 행 선택">
        <SelectTable />
      </Section>
      <Section id="narrow" title="좁은 너비 — 리스트 · 가로 스크롤 · 고정 열">
        <NarrowTables />
      </Section>
      <Section
        id="hide-below"
        title="덜 중요한 열 숨김(hideBelow) — 표의 부모 너비가 그 값 아래면 열이 빠짐"
        note="숨긴 값은 상세 화면에도 있어야 합니다 · 행 머리 열 · 고정 열은 숨기지 않음"
      >
        <HideBelowTables />
      </Section>
      <Section
        id="hide-below-480"
        title="좁은 칸용 열 숨김 단계 480 — 부모 479는 열이 빠지고 480은 보임"
        note="목록 · 상세 템플릿 목록 칸처럼 데스크톱의 좁은 칸에서 덜 중요한 열을 뺄 때"
      >
        <HideBelow480Tables />
      </Section>
      <Section
        id="virtual"
        title="큰 표 창 그리기(virtualize) — 1,000행 중 보이는 행만"
        note="행은 그대로 표의 행 · 화살표 · Page Up/Down · Home/End가 창 밖 행으로 넘어가며 스크롤 · 스크린 리더 읽기 모드와 브라우저 찾기는 그린 행만 봄"
      >
        <VirtualTables />
      </Section>
      <Section id="flush" title="패널 안(flush)">
        <FlushTable />
      </Section>
    </>
  )
}
