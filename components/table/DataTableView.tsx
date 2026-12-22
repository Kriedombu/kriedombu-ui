"use client"

// 39 DataTable의 행 · 셀 요소 — 여기서만 만든다(명세 30의 0.6). 셀 내용은 DataTable.tsx가 서버에서 만든 것
// 두 가지(표 · 리스트)를 그리고 부모 너비 400으로 하나만 보인다(리스트는 폰 — 400 아래만 · 400-639는 표 그대로 가로 스크롤).
// 숨은 것은 display:none이라 셀 안에 id를 쓰지 않는다(0.3). 고정 열 · 왼쪽만 바램은 640 아래 그대로
import { Checkbox as HeroCheckbox, Table } from "@heroui/react"
import { ArrowDown, ArrowUp, ChevronsUpDown } from "lucide-react"
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentPropsWithRef,
  type FocusEvent,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react"
import { flushSync } from "react-dom"
import type { Selection, SortDescriptor } from "react-aria-components"

import { AppLink } from "../behavior/aria-router.tsx"
import { useReady } from "../behavior/use-ready.ts"
import { useWidth } from "../behavior/use-reduced-motion.ts"
import { SortMenu } from "../choice/SortMenu.tsx"
import { useControlled } from "../choice/use-controlled.ts"
import { useCopy } from "../copy/copy-context.tsx"
import { domProps, type DomProps } from "../core/dom-props.ts"
import { ScrollShadow } from "../layout/ScrollShadow.tsx"
import { EmptyState } from "../notice/EmptyState.tsx"
import { Skeleton } from "../status/Skeleton.tsx"
import { DetailList } from "./DetailList.tsx"
import type {
  SortDirection,
  TableSort,
  ViewColumn,
  ViewRow,
} from "./table-types.ts"
import {
  OVERSCAN,
  RowWindow,
  VirtualRows,
  useRowWindow,
  windowed,
} from "./virtual-rows.tsx"

/** 스켈레톤 첫 열 너비(%) — 돌려 쓴다(대런 :61 · 명세 0.4) */
const SKELETON_W = [72, 56, 64, 48, 80, 60]
/** 고정 열이 붙는 너비 — 부모 640 아래 */
const NARROW = 640

type SortHrefs = Record<
  string,
  { next: string; ascending: string; descending: string }
>

/** 지금 행(39+ · 3A) — react-aria 행은 aria-current를 걸러 내므로 행 요소를 직접 그려 서버 첫 렌더부터 둔다 */
const currentRow = (
  props: ComponentPropsWithRef<"tr"> | ComponentPropsWithRef<"div">
) => (
  // 가상 목록(div)은 쓰지 않는다 — 늘 tr
  <tr {...(props as ComponentPropsWithRef<"tr">)} aria-current="true" />
)
/** 헤더 셀 — react-aria가 정렬 여부와 상관없이 거는 onClick을 뺀다. React가 onclick을 달면 Chromium이 「누를 수 있음」을 내보내
 *  NVDA가 정렬 없는 헤더에 「클릭 가능」을 붙인다. 정렬하는 헤더는 쓰지 않는다 */
function plainHead(label?: string) {
  return function PlainHead(
    props: ComponentPropsWithRef<"th"> | ComponentPropsWithRef<"div">
  ) {
    const p = { ...(props as ComponentPropsWithRef<"th">) }
    delete p.onClick
    return <th {...p} aria-label={label ?? p["aria-label"]} />
  }
}
export type DataTableViewProps = DomProps & {
  label: string
  columns: ViewColumn[]
  rows: ViewRow[]
  hasMenu: boolean
  canSort: boolean
  sort?: TableSort
  defaultSort?: TableSort
  onSortChange?: (sort: TableSort) => void
  sortHrefs?: SortHrefs
  empty?: ReactNode
  isLoading?: boolean
  loadingLabel?: string
  skeletonRows?: number
  narrow?: "list" | "scroll"
  listBelow?: 400 | 640 | 800
  minWidth?: number
  currentId?: string
  selectionMode: "none" | "multiple"
  selectedKeys?: readonly string[]
  defaultSelectedKeys?: readonly string[]
  onSelectionChange?: (keys: string[]) => void
  variant?: "card" | "flush"
  virtualize?: boolean | { overscan?: number }
}

const NONE: readonly string[] = []

/** 28 Checkbox와 같은 네모(터치 영역 = Content) */
const Box = () => (
  <HeroCheckbox.Content className="kui-choice-row">
    <HeroCheckbox.Control className="kui-choice-box" data-kind="check">
      <HeroCheckbox.Indicator className="kui-choice-tick" />
    </HeroCheckbox.Control>
  </HeroCheckbox.Content>
)

/** 행에 포커스가 있을 때 Enter · Space → 그 행의 첫 링크(대런 :86-95). 선택 표의 Space는 선택(05 30-4) */
const rowKey = (selection: boolean) => (e: KeyboardEvent<HTMLDivElement>) => {
  if (e.key !== "Enter" && e.key !== " ") return
  if (e.key === " " && selection) return
  const el = e.target as HTMLElement
  const role = el.getAttribute?.("role")
  if (role !== "row" && role !== "gridcell" && role !== "rowheader") return
  // 셀이면 그 셀의 링크, 없으면 그 행의 첫 링크
  const a =
    (role === "row" ? null : el.querySelector<HTMLAnchorElement>("a[href]")) ??
    el.closest('[role="row"]')?.querySelector<HTMLAnchorElement>("a[href]")
  if (!a) return
  e.preventDefault()
  e.stopPropagation()
  a.click()
}

const CELLS = new Set(["row", "gridcell", "rowheader", "columnheader"])

/** 창 그리기에서 Home · End(· Page Up/Down)의 브라우저 기본 스크롤을 막는다 — react-aria는 Home · End로 포커스만 옮기고 기본 동작을 두어(useSelectableCollection home · end가 false)
 *  칸이 부드럽게 맨 위 · 맨 아래로 굴러가는 동안 react-aria가 포커스 행으로 스크롤해 둘이 엇갈린다(창이 굴러간 쪽을 그려 포커스 행이 화면 밖에 남음 · 크로미움 측정).
 *  스크롤은 react-aria가 포커스 행으로만 한다 */
const SCROLL_KEYS = new Set(["Home", "End", "PageUp", "PageDown"])
const NAV_KEYS = new Set([...SCROLL_KEYS, "ArrowUp", "ArrowDown"])
const holdScrollKeys = (e: KeyboardEvent<HTMLDivElement>, win: RowWindow) => {
  const role = (e.target as HTMLElement).getAttribute?.("role")
  if (!role || !CELLS.has(role)) return
  if (SCROLL_KEYS.has(e.key)) e.preventDefault()
  // 옮긴 포커스 행이 그려진 뒤 다 보이게(virtual-rows.tsx ensure)
  if (NAV_KEYS.has(e.key)) win.markNav()
}
const OVERLAY =
  '[role="menu"], [role="dialog"], [role="alertdialog"], [data-slot="popover"]'

/** 메뉴 · 다이얼로그가 닫혀 포커스가 돌아올 때 react-aria는 표를 멈춤 하나로 보고 셀 · 행으로 옮긴다 — 연 버튼으로 다시(명세 40 Esc · 56) */
const useReturnFocus = () => {
  const last = useRef<HTMLElement | null>(null)
  return (e: FocusEvent<HTMLDivElement>) => {
    const t = e.target as HTMLElement
    // 포털(메뉴 · 다이얼로그)의 포커스도 React 나무를 타고 오른다 — 표 DOM 안의 것만 본다
    if (!e.currentTarget.contains(t)) return
    if (!CELLS.has(t.getAttribute("role") ?? "")) {
      last.current = t
      return
    }
    const back = last.current
    const from = e.relatedTarget as Element | null
    const fromOverlay = !from || !from.isConnected || from.closest(OVERLAY)
    if (back?.isConnected && back !== t && t.contains(back) && fromOverlay)
      requestAnimationFrame(() => {
        if (document.activeElement === t) back.focus()
      })
  }
}

/** 선택 표에서 행을 마우스로 누르면 선택되는 react-aria 동작을 막는다 — 글 선택이 막히고 누르는 것은 링크 · 체크뿐(명세 0.2).
 *  머리 칸은 막지 않는다 — 정렬하는 선택 표에서 머리를 눌러도 정렬되지 않던 것 */
const pressGuard = (e: PointerEvent<HTMLDivElement>) => {
  const t = e.target as Element
  if (
    !t.closest(
      'a, button, input, label, [role="button"], [role="checkbox"], [slot="selection"], [role="columnheader"]'
    )
  )
    e.stopPropagation()
}

/** 뼈대 줄은 읽지 않는다 — 머리 열 칸이 글 없는 rowheader라(axe empty-table-header · Carbon DataTableSkeleton도 같은 패턴) 줄을 접근성 트리에서 뺀다.
 *  표 이름 · 상태 글이 「불러오는 중」을 알린다. react-aria Row는 aria-hidden 속성을 걸러 내서(filterDOMProps) 요소에 직접 단다 — inert는 통과(포커스도 받지 않음) */
const hideSkeletonRow = (el: HTMLTableRowElement | null) => {
  el?.setAttribute("aria-hidden", "true")
}

export function DataTableView({
  label,
  columns,
  rows,
  hasMenu,
  canSort,
  sort,
  defaultSort,
  onSortChange,
  sortHrefs,
  empty,
  isLoading = false,
  loadingLabel,
  skeletonRows = 10,
  narrow = "list",
  listBelow = 400,
  minWidth,
  currentId,
  selectionMode,
  selectedKeys,
  defaultSelectedKeys = NONE,
  onSelectionChange,
  variant = "card",
  virtualize = false,
  ...rest
}: DataTableViewProps) {
  const copy = useCopy()
  const ready = useReady()
  const root = useRef<HTMLDivElement>(null)
  const returnFocus = useReturnFocus()
  const width = useWidth(root)
  const [sortNow, setSort] = useControlled<TableSort | undefined>(
    sort,
    defaultSort,
    onSortChange && ((v) => v && onSortChange(v))
  )
  const [picked, setPicked] = useControlled<readonly string[]>(
    selectedKeys,
    defaultSelectedKeys,
    onSelectionChange && ((k) => onSelectionChange([...k]))
  )
  const selection = selectionMode === "multiple"
  // 창 그리기(virtualize) — 하이드레이션 뒤에는 보이는 한 벌(표 또는 목록)만, 그 안에서도 보이는 행만(virtual-rows.tsx)
  const virtual = Boolean(virtualize)
  const [tableWin] = useState(() => new RowWindow())
  const [listWin] = useState(() => new RowWindow())
  const [printing, setPrinting] = useState(false)
  const listOn = narrow === "list" && width > 0 && width < listBelow
  const settled = virtual && ready && width > 0 && !printing
  // 모든 행 — 서버 · 하이드레이션 · 인쇄(virtual-rows.tsx RowWindow.whole)
  const whole = !ready || printing
  const overscan =
    (typeof virtualize === "object" && virtualize.overscan) || OVERSCAN
  tableWin.setMode(whole, overscan)
  listWin.setMode(whole, overscan)
  const drawWide = !settled || !listOn
  const drawList = narrow === "list" && (!settled || listOn)
  useLayoutEffect(() => {
    if (!virtual) return
    // 하이드레이션 전(서버 · 하이드레이션)은 모든 행 — 자바스크립트 없이도 다 보이고 하이드레이션이 맞는다
    tableWin.setHost(root.current)
    tableWin.attach(
      ready ? root.current?.querySelector<HTMLElement>(".kui-table-body") : null
    )
    tableWin.refocus()
    listWin.attach(
      ready && !isLoading
        ? root.current?.querySelector<HTMLElement>(".kui-table-items")
        : null
    )
  })
  useEffect(() => {
    if (!virtual) return
    // 인쇄는 모든 행(인쇄 CSS는 목록 너비에서도 표를 찍는다 — table.css @media print)
    const swap = (v: boolean) => {
      tableWin.keep()
      listWin.keep()
      flushSync(() => setPrinting(v))
    }
    const before = () => swap(true)
    const after = () => swap(false)
    window.addEventListener("beforeprint", before)
    window.addEventListener("afterprint", after)
    return () => {
      window.removeEventListener("beforeprint", before)
      window.removeEventListener("afterprint", after)
      tableWin.detach()
      listWin.detach()
    }
  }, [virtual, tableWin, listWin])
  const hasPin = columns.some((c) => c.pin === "end")
  // 붙지 않은 너비에서는 양쪽, 붙으면 왼쪽만 바랜다(05 30-2)
  const fadeEdge = hasPin && width > 0 && width < NARROW ? "start" : "both"
  const head = columns.find((c) => c.isRowHeader) ?? columns[0]
  const headIndex = columns.indexOf(head)
  // 열 숨김(hideBelow) — 첫 렌더(서버 · 하이드레이션 전 — 너비 0)는 모든 열을 그리고 CSS(컨테이너 쿼리)가 숨긴다.
  // 너비를 잰 뒤에는 그 열을 react-aria 컬렉션에서도 뺀다 — display:none 셀에 화살표 포커스가 가지 않게. 정렬 상태(sortNow)는 그대로 둔다
  const shown = columns.filter(
    (c) => !(c.hideBelow && width > 0 && width < c.hideBelow)
  )
  const sortable = (c: ViewColumn) =>
    canSort && Boolean(c.isSortable) && !isLoading
  const emptyNode = empty ?? <EmptyState title={copy.table.empty} />
  // 불러오는 동안의 이름 = 읽는 상태 글 — 앱 글(loadingLabel)이 있으면 셋(표 · 리스트 이름 · 상태 글)에 같은 글
  const busyLabel = loadingLabel ?? copy.table.loadingLabel(label)
  const busyStatus = loadingLabel ?? copy.table.loadingStatus(label)

  // 다 불러오면 건수를 한 번 읽는다(05 30-43). 숨은 role=status는 늘 있다
  const [wasLoading, setWasLoading] = useState(isLoading)
  const [said, setSaid] = useState(isLoading ? busyStatus : "")
  if (wasLoading !== isLoading) {
    setWasLoading(isLoading)
    setSaid(isLoading ? busyStatus : copy.table.loaded(label, rows.length))
  }

  /** 링크 정렬 — 갈 곳의 링크를 누른다(앱의 링크 컴포넌트가 replace로 옮긴다) */
  const follow = (key: string) =>
    root.current
      ?.querySelector<HTMLAnchorElement>(`a[data-sort-to="${CSS.escape(key)}"]`)
      ?.click()

  const changeSort = (next: TableSort) => {
    if (sortHrefs?.[next.column]) {
      follow(`${next.column}:next`)
      onSortChange?.(next)
      return
    }
    setSort(next)
  }

  const icon = (dir?: SortDirection) => (
    <span className="kui-table-sort-icon" aria-hidden="true">
      {dir === "ascending" ? (
        <ArrowUp size={14} />
      ) : dir === "descending" ? (
        <ArrowDown size={14} />
      ) : (
        <ChevronsUpDown size={14} />
      )}
    </span>
  )

  const title = (c: ViewColumn) =>
    c.label || <span className="kui-sr-only">{c.srLabel ?? c.id}</span>

  const header = (c: ViewColumn) => {
    const can = sortable(c)
    const href = sortHrefs?.[c.id]?.next
    return (
      <Table.Column
        key={c.id}
        id={c.id}
        isRowHeader={c === head}
        allowsSorting={can}
        // 정렬 설명(「… 열을 기준으로 정렬됨」)의 열 이름 — 헤더 셀이 함수라 비었다
        textValue={c.label || c.srLabel || c.id}
        render={can ? undefined : plainHead()}
        className="kui-table-th"
        data-numeric={c.isNumeric ? "" : undefined}
        data-pinned={c.pin ? "" : undefined}
        data-hide-below={c.hideBelow}
        style={c.width ? { width: c.width } : undefined}
      >
        {({ sortDirection }) => (
          <>
            {can && href ? (
              <AppLink
                href={href}
                replace
                scroll={false}
                prefetch={false}
                data-sort-to={`${c.id}:next`}
                className="kui-table-sort"
                // 하이드레이션 후에는 헤더 셀이 키를 받는다 — 링크는 자바스크립트 없을 때의 길
                tabIndex={ready ? -1 : undefined}
                onPointerDown={(e) => e.stopPropagation()}
                onClick={(e) => e.stopPropagation()}
                onKeyDown={(e) => {
                  if (e.key === "Enter") e.stopPropagation()
                }}
              >
                {title(c)}
                {icon(sortDirection)}
              </AppLink>
            ) : can ? (
              <span className="kui-table-sort">
                {title(c)}
                {icon(sortDirection)}
              </span>
            ) : (
              <span className="kui-table-th-text">{title(c)}</span>
            )}
            {c.fit && c.fit.length > 0 && (
              <span className="kui-table-fit" aria-hidden="true">
                {c.fit.map((f, i) => (
                  <span key={i}>{f}</span>
                ))}
              </span>
            )}
          </>
        )}
      </Table.Column>
    )
  }

  const cellAttrs = (c: ViewColumn) => ({
    className: "kui-table-td",
    "data-numeric": c.isNumeric ? "" : undefined,
    "data-nowrap": c.isNowrap ? "" : undefined,
    "data-pinned": c.pin ? "" : undefined,
    "data-hide-below": c.hideBelow,
  })

  const skeletonRowsWide = Array.from({ length: skeletonRows }, (_, i) => (
    <Table.Row
      key={`sk-${i}`}
      id={`sk-${i}`}
      className="kui-table-tr"
      inert
      ref={hideSkeletonRow}
    >
      {[
        ...(selection
          ? [<Table.Cell key="__select" className="kui-table-td" />]
          : []),
        ...shown.map((c) => (
          <Table.Cell key={c.id} {...cellAttrs(c)}>
            <span className="kui-table-skeleton">
              <Skeleton
                width={`${c === head ? SKELETON_W[i % SKELETON_W.length] : c.isNumeric ? 40 : 56}%`}
              />
            </span>
          </Table.Cell>
        )),
        ...(hasMenu
          ? [
              <Table.Cell
                key="__menu"
                className="kui-table-td kui-table-menu"
                data-pinned={hasPin ? "" : undefined}
              />,
            ]
          : []),
      ]}
    </Table.Row>
  ))

  const wrapRows = (n: ReactNode) =>
    virtual ? (
      <VirtualRows win={tableWin} counted={!isLoading}>
        {n}
      </VirtualRows>
    ) : (
      n
    )

  const wide = drawWide && (
    <div className="kui-table-wide">
      <Table
        variant="secondary"
        className="kui-table-frame"
        aria-busy={isLoading || undefined}
      >
        <ScrollShadow orientation="horizontal" size={24} fadeEdge={fadeEdge}>
          <div
            className="kui-table-keys"
            onKeyDownCapture={(e) => {
              if (virtual) holdScrollKeys(e, tableWin)
              rowKey(selection)(e)
            }}
            onFocusCapture={returnFocus}
            onPointerDownCapture={selection ? pressGuard : undefined}
          >
            {wrapRows(
              <Table.Content
                aria-label={isLoading ? busyLabel : label}
                className="kui-table-grid"
                // 최소 너비 — 앱 값이 있으면 인라인(놓인 자리 기본보다 이김). 없으면 CSS 기본(760 · 목록 · 상세 템플릿 목록 칸 안은 0 — table.css)
                style={minWidth === undefined ? undefined : { minWidth }}
                sortDescriptor={sortNow as SortDescriptor | undefined}
                onSortChange={
                  isLoading
                    ? undefined
                    : (d) =>
                        changeSort({
                          column: String(d.column),
                          direction: d.direction,
                        })
                }
                selectionMode={selection ? "multiple" : "none"}
                selectionBehavior="toggle"
                selectedKeys={selection ? new Set(picked) : undefined}
                onSelectionChange={
                  selection
                    ? (s: Selection) =>
                        setPicked(
                          s === "all"
                            ? rows.map((r) => r.id)
                            : [...s].map(String)
                        )
                    : undefined
                }
              >
                <Table.Header className="kui-table-head">
                  {[
                    ...(selection
                      ? [
                          <Table.Column
                            key="__select"
                            id="__select"
                            className="kui-table-th kui-table-check"
                            textValue={copy.table.selectColumn}
                            render={plainHead(copy.table.selectColumn)}
                          >
                            <HeroCheckbox
                              slot="selection"
                              aria-label={copy.table.selectAll}
                              className="kui-choice kui-choice-alone"
                              isDisabled={!ready || isLoading || !rows.length}
                            >
                              <Box />
                            </HeroCheckbox>
                          </Table.Column>,
                        ]
                      : []),
                    ...shown.map(header),
                    ...(hasMenu
                      ? [
                          <Table.Column
                            key="__menu"
                            id="__menu"
                            className="kui-table-th kui-table-menu"
                            render={plainHead()}
                            data-pinned={hasPin ? "" : undefined}
                          >
                            <span className="kui-sr-only">
                              {copy.table.more}
                            </span>
                          </Table.Column>,
                        ]
                      : []),
                  ]}
                </Table.Header>
                <Table.Body
                  className="kui-table-body"
                  renderEmptyState={() => (
                    <div className="kui-table-empty">{emptyNode}</div>
                  )}
                >
                  {isLoading
                    ? skeletonRowsWide
                    : rows.map((r) => (
                        <Table.Row
                          key={r.id}
                          id={r.id}
                          className="kui-table-tr"
                          data-row-id={r.id}
                          data-current={r.id === currentId ? "" : undefined}
                          render={r.id === currentId ? currentRow : undefined}
                        >
                          {[
                            ...(selection
                              ? [
                                  <Table.Cell
                                    key="__select"
                                    className="kui-table-td kui-table-check"
                                  >
                                    <HeroCheckbox
                                      slot="selection"
                                      aria-label={copy.table.selectRow(
                                        r.name ?? r.id
                                      )}
                                      className="kui-choice kui-choice-alone"
                                      isDisabled={!ready}
                                    >
                                      <Box />
                                    </HeroCheckbox>
                                  </Table.Cell>,
                                ]
                              : []),
                            ...shown.map((c) => (
                              <Table.Cell key={c.id} {...cellAttrs(c)}>
                                {r.cells[columns.indexOf(c)]}
                              </Table.Cell>
                            )),
                            ...(hasMenu
                              ? [
                                  <Table.Cell
                                    key="__menu"
                                    className="kui-table-td kui-table-menu"
                                    data-pinned={hasPin ? "" : undefined}
                                  >
                                    {r.menu}
                                  </Table.Cell>,
                                ]
                              : []),
                          ]}
                        </Table.Row>
                      ))}
                </Table.Body>
              </Table.Content>
            )}
          </div>
        </ScrollShadow>
      </Table>
    </div>
  )

  // ── 좁은 너비의 리스트(narrow="list")
  const fields = columns.filter(
    (c) => c !== head && !c.hideInList && !c.bareInList
  )
  const bare = columns.filter((c) => c !== head && c.bareInList)
  const sortColumns = columns.filter(sortable)
  const sortValue = sortNow ? `${sortNow.column}:${sortNow.direction}` : ""
  const listSort = sortColumns.length > 0 && (
    <div className="kui-table-list-sort">
      <SortMenu
        options={sortColumns.flatMap((c) => [
          {
            value: `${c.id}:ascending`,
            label: copy.table.sortBy(c.label || c.srLabel || c.id, true),
          },
          {
            value: `${c.id}:descending`,
            label: copy.table.sortBy(c.label || c.srLabel || c.id, false),
          },
        ])}
        value={sortValue}
        onChange={(v) => {
          const [column, direction] = v.split(":") as [string, SortDirection]
          if (sortHrefs?.[column]) {
            follow(v)
            onSortChange?.({ column, direction })
          } else setSort({ column, direction })
        }}
      />
      {sortHrefs && (
        <span hidden>
          {sortColumns.flatMap((c) =>
            (["ascending", "descending"] as const).map((d) => (
              <AppLink
                key={`${c.id}:${d}`}
                href={sortHrefs[c.id][d]}
                replace
                scroll={false}
                prefetch={false}
                tabIndex={-1}
                data-sort-to={`${c.id}:${d}`}
              />
            ))
          )}
        </span>
      )}
    </div>
  )
  const allOn = rows.length > 0 && rows.every((r) => picked.includes(r.id))
  const someOn = !allOn && rows.some((r) => picked.includes(r.id))
  const toggle = (id: string, on: boolean) =>
    setPicked(on ? [...picked, id] : picked.filter((k) => k !== id))
  const check = (
    name: string,
    isSelected: boolean,
    onChange: (v: boolean) => void,
    isIndeterminate = false
  ) => (
    <HeroCheckbox
      aria-label={name}
      className="kui-choice kui-choice-alone"
      isSelected={isSelected}
      isIndeterminate={isIndeterminate}
      onChange={onChange}
      isDisabled={!ready}
    >
      <Box />
    </HeroCheckbox>
  )
  const item = (r: ViewRow) =>
    r.item ?? (
      <>
        <div className="kui-table-item-head">
          <div className="kui-table-item-title">{r.cells[headIndex]}</div>
          {r.menu}
        </div>
        {fields.length > 0 && (
          <DetailList
            variant="bare"
            items={fields.map((c) => ({
              key: c.id,
              label: c.label || c.srLabel || c.id,
              value: r.cells[columns.indexOf(c)],
            }))}
          />
        )}
        {bare.length > 0 && (
          <div className="kui-table-item-bare">
            {bare.map((c) => (
              <span key={c.id}>{r.cells[columns.indexOf(c)]}</span>
            ))}
          </div>
        )}
      </>
    )
  const itemLi = (r: ViewRow, i: number, windowedNow: boolean) => {
    const on = picked.includes(r.id)
    return (
      <li
        key={r.id}
        className="kui-table-item"
        data-row-id={r.id}
        data-current={r.id === currentId ? "" : undefined}
        aria-current={r.id === currentId ? "true" : undefined}
        data-selected={selection && on ? "" : undefined}
        // 창 그리기 중에는 전체 수 · 순서를 알린다(그린 항목만 세지 않게)
        aria-setsize={windowedNow ? rows.length : undefined}
        aria-posinset={windowedNow ? i + 1 : undefined}
      >
        {selection &&
          check(copy.table.selectRow(r.name ?? r.id), on, (v) =>
            toggle(r.id, v)
          )}
        <div className="kui-table-item-body">{item(r)}</div>
      </li>
    )
  }
  const list = drawList && (
    <div className="kui-table-list" aria-busy={isLoading || undefined}>
      {listSort}
      {isLoading ? (
        <ul className="kui-table-items" aria-label={busyLabel}>
          {Array.from({ length: skeletonRows }, (_, i) => (
            <li key={i} className="kui-table-item">
              <div className="kui-table-item-body kui-table-skeleton">
                <Skeleton width={`${SKELETON_W[i % SKELETON_W.length]}%`} />
                <Skeleton width="40%" />
              </div>
            </li>
          ))}
        </ul>
      ) : rows.length ? (
        <>
          {selection && (
            <div className="kui-table-item kui-table-all">
              {check(
                copy.table.selectAll,
                allOn,
                (v) => setPicked(v ? rows.map((r) => r.id) : []),
                someOn
              )}
              <span aria-hidden="true">{copy.table.selectAll}</span>
            </div>
          )}
          {virtual ? (
            <ListItems win={listWin} rows={rows} label={label} li={itemLi} />
          ) : (
            <ul className="kui-table-items" aria-label={label}>
              {rows.map((r, i) => itemLi(r, i, false))}
            </ul>
          )}
        </>
      ) : (
        <div className="kui-table-empty">{emptyNode}</div>
      )}
    </div>
  )

  return (
    <div
      {...domProps(rest, "data-table")}
      ref={root}
      data-variant={variant}
      data-narrow={narrow}
      data-list-below={
        narrow === "list" && listBelow !== 400 ? listBelow : undefined
      }
      data-has-pin={hasPin ? "" : undefined}
      data-has-menu={hasMenu ? "" : undefined}
      className="kui-table"
    >
      <div className="kui-table-box">
        {wide}
        {list}
      </div>
      <p role="status" className="kui-sr-only">
        {said}
      </p>
    </div>
  )
}

/** 창 그리기 목록 — 이 칸만 스크롤에 따라 다시 그린다. Tab이 그린 끝 항목을 넘어가면 다음 항목을 먼저 그린다 */
function ListItems({
  win,
  rows,
  label,
  li,
}: {
  win: RowWindow
  rows: ViewRow[]
  label: string
  li: (r: ViewRow, i: number, windowedNow: boolean) => ReactNode
}) {
  useRowWindow(win)
  win.setKeys(rows.map((r) => r.id))
  // 창을 옮긴 그림 뒤 — 스크롤 위치를 되돌리고 그린 항목 높이를 재 다음 창(표 본문과 같음 · virtual-rows.tsx)
  useLayoutEffect(() => {
    win.restore()
    win.refresh()
  })
  const on = !win.whole
  return (
    <ul
      className="kui-table-items"
      aria-label={label}
      onKeyDown={(e) => {
        if (e.key !== "Tab" || !on) return
        const item = (e.target as Element).closest<HTMLElement>("[data-row-id]")
        const i = win.indexOf(item?.dataset.rowId ?? "")
        if (i === undefined) return
        const next = win.keyAt(i + (e.shiftKey ? -1 : 1))
        if (
          next !== undefined &&
          !e.currentTarget.querySelector(
            `:scope > [data-row-id="${CSS.escape(next)}"]`
          )
        )
          flushSync(() => win.pin(next))
      }}
    >
      {on
        ? windowed(
            win,
            (i) => li(rows[i], i, true),
            (key, height) => (
              <li
                key={key}
                className="kui-table-spacer"
                aria-hidden="true"
                style={{ height }}
              />
            )
          )
        : rows.map((r, i) => li(r, i, false))}
    </ul>
  )
}
