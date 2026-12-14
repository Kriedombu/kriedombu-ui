"use client"

// 115 EditableTable — 표의 셀을 늘 입력 칸으로 두고 그 자리에서 고친다(명세 30의 115 · 05 30-14 · 30-18 · 30-24 - 30-30)
// HTML 표 — 그리드(react-aria grid)를 쓰지 않는다: 화살표가 글자 사이를 옮겨야 한다. 저장 시점은 앱(onChange 글자마다 · onCommit 셀 · onSubmitRow 행)
// 원본: 대런에 없음. 데모 데모.jsx:50-51 · 137 · 비교7.jsx:14-15 · 컴포넌트.css:144 · 154
import { Check, X } from "lucide-react"
import {
  useId,
  useRef,
  type FocusEvent,
  type KeyboardEvent,
  type ReactNode,
} from "react"

import { useReady } from "../behavior/use-ready.ts"
import { BusyDot } from "../button/BusyMark.tsx"
import { Button } from "../button/Button.tsx"
import { Select } from "../choice/Select.tsx"
import { useCopy } from "../copy/copy-context.tsx"
import { domProps, type DomProps } from "../core/dom-props.ts"
import { ScrollShadow } from "../layout/ScrollShadow.tsx"
import { EmptyState } from "../notice/EmptyState.tsx"
import { StatusIcon } from "../status/StatusIcon.tsx"

export type EditableColumn = {
  id: string
  label: string
  kind: "text" | "number" | "select" | "read"
  options?: readonly { value: string; label: string }[]
  /** 기본 number면 true */
  isNumeric?: boolean
  /** 셀 최소 너비(px) — 기본 72 */
  minWidth?: number
}
export type EditableCellValue = {
  value: string
  status?: "warning" | "danger"
  message?: ReactNode
  isReadOnly?: boolean
  isDisabled?: boolean
}
export type EditableRow = {
  id: string
  /** 셀 이름 「{행 이름} {열 이름}」의 앞 */
  name: string
  cells: Record<string, EditableCellValue>
  isReadOnly?: boolean
  isDisabled?: boolean
}
export type RowStatus = {
  kind: "saved" | "saving" | "failed"
  text?: ReactNode
  onRetry?: () => void
}

export type EditableTableProps = DomProps & {
  /** 표 이름(숨은 caption) */
  label: string
  columns: readonly EditableColumn[]
  rows: readonly EditableRow[]
  /** 글자마다 */
  onChange: (rowId: string, colId: string, value: string) => void
  /** 셀을 떠날 때 · Enter — 값이 들어올 때와 같으면 호출하지 않는다(05 30-25) */
  onCommit?: (rowId: string, colId: string, value: string) => void
  /** 행 저장 결과(첫 셀 아래) — 「저장함」은 앱이 지울 때까지(05 30-28) */
  rowStatus?: Record<string, RowStatus | undefined>
  /** 행 끝 버튼 — 있으면 그 버튼과 마지막 셀의 Enter가 onSubmitRow(05 30-29) */
  rowAction?: { label: string }
  onSubmitRow?: (rowId: string) => void
  isReadOnly?: boolean
  isDisabled?: boolean
  /** 행이 0개일 때 표 대신 — 기본 「표시할 항목이 없습니다」 빈 상태(line) */
  empty?: ReactNode
}

export function EditableTable({
  label,
  columns,
  rows,
  onChange,
  onCommit,
  rowStatus,
  rowAction,
  onSubmitRow,
  isReadOnly = false,
  isDisabled = false,
  empty,
  ...rest
}: EditableTableProps) {
  const copy = useCopy()
  const t = copy.editTable
  const ready = useReady()
  const base = useId()
  // 셀에 들어올 때의 값(Esc) · 마지막으로 알린 값(onCommit을 두 번 호출하지 않게)
  const entry = useRef(new Map<string, string>())
  const sent = useRef(new Map<string, string>())
  const key = (r: string, c: string) => `${r}\u0000${c}`

  if (!rows.length)
    return (
      <div {...domProps(rest, "editable-table")} data-empty="">
        {empty ?? <EmptyState variant="line" title={copy.list.emptyNone} />}
      </div>
    )

  const commit = (r: string, c: string, v: string) => {
    const k = key(r, c)
    if (sent.current.get(k) === v) return
    sent.current.set(k, v)
    onCommit?.(r, c, v)
  }
  const editable = columns.filter((c) => c.kind !== "read")
  const last = editable.at(-1)?.id
  // 열 너비는 셀 최소 너비의 비율로 고정한다 — 메시지 · 값이 바뀌어도 열 너비 변화 0(웹킷은 자동 배치에서 메시지가 너비를 흔든다)
  const widths = [
    ...columns.map((c) => (c.minWidth ?? 72) + 16),
    ...(rowAction ? [96] : []),
  ]
  const total = widths.reduce((a, b) => a + b, 0)

  return (
    <div
      {...domProps(rest, "editable-table")}
      className="kui-etable"
      data-disabled={isDisabled ? "" : undefined}
    >
      <ScrollShadow orientation="horizontal" size={24}>
        <table className="kui-etable-table" style={{ minWidth: total }}>
          <caption className="kui-sr-only">{label}</caption>
          <colgroup>
            {widths.map((w, i) => (
              <col key={i} style={{ width: `${(w / total) * 100}%` }} />
            ))}
          </colgroup>
          <thead>
            <tr>
              {columns.map((c) => (
                <th
                  key={c.id}
                  scope="col"
                  data-numeric={
                    (c.isNumeric ?? c.kind === "number") ? "" : undefined
                  }
                >
                  {c.label}
                </th>
              ))}
              {rowAction && (
                <th scope="col">
                  <span className="kui-sr-only">{rowAction.label}</span>
                </th>
              )}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, ri) => {
              const st = rowStatus?.[row.id]
              return (
                <tr key={row.id} data-row-id={row.id}>
                  {columns.map((col, ci) => {
                    const cell = row.cells[col.id] ?? { value: "" }
                    const k = key(row.id, col.id)
                    const name = t.cellLabel(row.name, col.label)
                    const msgId = `${base}-${ri}-${ci}`
                    const numeric = col.isNumeric ?? col.kind === "number"
                    const locked =
                      isReadOnly || row.isReadOnly || cell.isReadOnly || false
                    const off =
                      isDisabled || row.isDisabled || cell.isDisabled || false
                    const msg = cell.message ? (
                      <p
                        id={msgId}
                        className="kui-etable-msg"
                        data-tone={cell.status}
                      >
                        {cell.status && (
                          <StatusIcon kind={cell.status} size={14} />
                        )}
                        <span>{cell.message}</span>
                      </p>
                    ) : null
                    const status =
                      ci === 0 ? (
                        <>
                          <div role="status" className="kui-etable-status">
                            {st?.kind === "saved" && (
                              <span
                                className="kui-etable-msg"
                                data-tone="saved"
                              >
                                <Check size={14} aria-hidden="true" />
                                <span>{st.text ?? t.saved}</span>
                              </span>
                            )}
                            {st?.kind === "saving" && (
                              <span
                                className="kui-etable-msg"
                                data-tone="saving"
                              >
                                <BusyDot />
                                <span>{st.text ?? t.saving}</span>
                              </span>
                            )}
                          </div>
                          {st?.kind === "failed" && (
                            <div
                              role="alert"
                              className="kui-etable-msg"
                              data-tone="danger"
                            >
                              <X size={14} aria-hidden="true" />
                              <span>{st.text ?? t.failed}</span>
                              {st.onRetry && (
                                <Button
                                  variant="text"
                                  size="sm"
                                  data-print-hide=""
                                  onPress={st.onRetry}
                                >
                                  {t.retry}
                                </Button>
                              )}
                            </div>
                          )}
                        </>
                      ) : null
                    if (col.kind === "read")
                      return (
                        <td
                          key={col.id}
                          data-kind="read"
                          data-numeric={numeric ? "" : undefined}
                        >
                          <span className="kui-etable-read">{cell.value}</span>
                          {msg}
                          {status}
                        </td>
                      )
                    if (col.kind === "select")
                      return (
                        <td
                          key={col.id}
                          data-kind="select"
                          style={{ minWidth: col.minWidth ?? 72 }}
                        >
                          <div
                            data-slot="editable-cell"
                            data-invalid={
                              cell.status === "danger" ? "" : undefined
                            }
                            data-tone={cell.status}
                          >
                            <Select
                              aria-label={name}
                              aria-describedby={
                                cell.message ? msgId : undefined
                              }
                              options={col.options ?? []}
                              value={cell.value || null}
                              isReadOnly={locked}
                              isDisabled={off || !ready}
                              isInvalid={cell.status === "danger"}
                              onChange={(v) => {
                                const val = v ?? ""
                                onChange(row.id, col.id, val)
                                commit(row.id, col.id, val)
                              }}
                            />
                          </div>
                          {msg}
                          {status}
                        </td>
                      )
                    return (
                      <td
                        key={col.id}
                        data-kind={col.kind}
                        data-numeric={numeric ? "" : undefined}
                        style={{ minWidth: col.minWidth ?? 72 }}
                      >
                        <div
                          data-slot="editable-cell"
                          data-invalid={
                            cell.status === "danger" ? "" : undefined
                          }
                          data-tone={cell.status}
                          data-readonly={locked ? "" : undefined}
                          data-disabled={off ? "" : undefined}
                        >
                          <input
                            className="kui-etable-input"
                            data-focus-target=""
                            aria-label={name}
                            aria-invalid={cell.status === "danger" || undefined}
                            aria-describedby={cell.message ? msgId : undefined}
                            inputMode={numeric ? "decimal" : undefined}
                            value={cell.value}
                            readOnly={locked}
                            // 하이드레이션 전에는 받지 않는다(05 30-7) — 모양은 그대로
                            disabled={off || !ready}
                            onFocus={(e: FocusEvent<HTMLInputElement>) => {
                              entry.current.set(k, e.currentTarget.value)
                              if (!sent.current.has(k))
                                sent.current.set(k, e.currentTarget.value)
                            }}
                            onChange={(e) =>
                              onChange(row.id, col.id, e.currentTarget.value)
                            }
                            onBlur={(e) =>
                              !locked &&
                              commit(row.id, col.id, e.currentTarget.value)
                            }
                            onKeyDown={(e: KeyboardEvent<HTMLInputElement>) => {
                              if (
                                e.nativeEvent.isComposing ||
                                e.keyCode === 229
                              )
                                return
                              if (e.key === "Enter") {
                                // 확정만 — 폼을 제출하지 않는다
                                e.preventDefault()
                                if (locked) return
                                commit(row.id, col.id, e.currentTarget.value)
                                if (rowAction && col.id === last)
                                  onSubmitRow?.(row.id)
                              } else if (e.key === "Escape") {
                                const was = entry.current.get(k)
                                // 바뀐 셀만 되돌리고 거기서 멈춘다(05 30-26) — 안 바뀌었으면 창의 것
                                if (
                                  was !== undefined &&
                                  was !== e.currentTarget.value
                                ) {
                                  e.preventDefault()
                                  e.stopPropagation()
                                  onChange(row.id, col.id, was)
                                }
                              }
                            }}
                          />
                        </div>
                        {msg}
                        {status}
                      </td>
                    )
                  })}
                  {rowAction && (
                    <td data-kind="action">
                      <Button
                        variant="outline"
                        size="xs"
                        data-print-hide=""
                        isDisabled={isDisabled || row.isDisabled || !ready}
                        onPress={() => onSubmitRow?.(row.id)}
                        aria-label={`${row.name} ${rowAction.label}`}
                      >
                        {rowAction.label}
                      </Button>
                    </td>
                  )}
                </tr>
              )
            })}
          </tbody>
        </table>
      </ScrollShadow>
    </div>
  )
}
