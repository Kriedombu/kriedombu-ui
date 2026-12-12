"use client"

import { useState } from "react"
import {
  Button,
  EditableTable,
  FormDialog,
  type EditableColumn,
  type EditableRow,
  type RowStatus,
} from "kriedombu-ui"

import { EN60, KO60, Section } from "./_section"
import { TestOut } from "./_test-out"

const COLUMNS: EditableColumn[] = [
  { id: "item", label: "품목", kind: "text", minWidth: 160 },
  { id: "qty", label: "수량", kind: "number" },
  { id: "price", label: "단가", kind: "number" },
  {
    id: "kind",
    label: "분류",
    kind: "select",
    options: [
      { value: "box", label: "박스" },
      { value: "bag", label: "봉투" },
      { value: "label", label: "라벨" },
    ],
    minWidth: 120,
  },
  { id: "sum", label: "합계", kind: "read", isNumeric: true },
]
type Data = {
  id: string
  name: string
  item: string
  qty: string
  price: string
  kind: string
}
const START: Data[] = [
  {
    id: "r1",
    name: "Cotton bag",
    item: "Cotton bag",
    qty: "1,100",
    price: "2.40",
    kind: "bag",
  },
  {
    id: "r2",
    name: "Paper box",
    item: "Paper box",
    qty: "1,000",
    price: "0.85",
    kind: "box",
  },
  {
    id: "r3",
    name: "Label roll",
    item: "Label roll",
    qty: "12",
    price: "5.00",
    kind: "label",
  },
  {
    id: "r4",
    name: "Fail row",
    item: "Fail row",
    qty: "3",
    price: "1.00",
    kind: "box",
  },
  {
    id: "r5",
    name: "Tape",
    item: "Tape",
    qty: "40",
    price: "0.30",
    kind: "box",
  },
  {
    id: "r6",
    name: "Ice pack",
    item: "Ice pack",
    qty: "8",
    price: "1.10",
    kind: "bag",
  },
  {
    id: "r7",
    name: "Sticker",
    item: "Sticker",
    qty: "500",
    price: "0.02",
    kind: "label",
  },
]
const num = (v: string) => Number(v.replaceAll(",", ""))

function check(d: Data): EditableRow {
  const q = num(d.qty)
  const p = num(d.price)
  return {
    id: d.id,
    name: d.name,
    cells: {
      item: { value: d.item },
      qty: Number.isFinite(q)
        ? { value: d.qty }
        : { value: d.qty, status: "danger", message: "숫자로 입력해 주십시오" },
      price:
        p > 4
          ? {
              value: d.price,
              status: "warning",
              message: "원문에서 근거를 찾지 못했습니다",
            }
          : { value: d.price },
      kind: { value: d.kind },
      sum: {
        value: Number.isFinite(q * p)
          ? (q * p).toLocaleString("ko-KR", { maximumFractionDigits: 2 })
          : "—",
      },
    },
  }
}

function Live({ id, rowAction }: { id: string; rowAction?: boolean }) {
  const [data, setData] = useState(START)
  const [status, setStatus] = useState<Record<string, RowStatus | undefined>>(
    {}
  )
  const [log, setLog] = useState<string[]>([])
  const save = (rowId: string, attempt = 1) => {
    setStatus((s) => ({ ...s, [rowId]: { kind: "saving" } }))
    setTimeout(() => {
      setStatus((s) => ({
        ...s,
        [rowId]:
          rowId === "r4" && attempt === 1
            ? { kind: "failed", onRetry: () => save(rowId, 2) }
            : { kind: "saved" },
      }))
    }, 400)
  }
  return (
    <>
      <EditableTable
        data-testid={id}
        label="품목 표"
        // 행 끝 버튼이 있는 표는 마지막 셀이 글 셀(선택 셀의 Enter는 목록을 연다)
        columns={
          rowAction ? COLUMNS.filter((c) => c.kind !== "select") : COLUMNS
        }
        rows={data.map(check)}
        rowStatus={status}
        rowAction={rowAction ? { label: "저장" } : undefined}
        onChange={(r, c, v) => {
          setLog((l) => [...l, `change ${r} ${c} ${v}`])
          setData((all) => all.map((x) => (x.id === r ? { ...x, [c]: v } : x)))
        }}
        onCommit={(r, c, v) => {
          setLog((l) => [...l, `commit ${r} ${c} ${v}`])
          if (!rowAction) save(r)
        }}
        onSubmitRow={(r) => {
          setLog((l) => [...l, `submit ${r}`])
          save(r)
        }}
      />
      <TestOut data-testid={`${id}-log`}>{log.join("|")}</TestOut>
    </>
  )
}

function InDialog() {
  const [rows, setRows] = useState([{ id: "d1", name: "Box", item: "Box" }])
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button
        variant="outline"
        data-testid="open-dialog"
        onPress={() => setOpen(true)}
      >
        품목 고치기
      </Button>
      <FormDialog
        isOpen={open}
        onOpenChange={setOpen}
        title="품목 고치기"
        data-testid="dialog"
        onSubmit={(e) => e.preventDefault()}
      >
        <EditableTable
          data-testid="in-dialog"
          label="다이얼로그 안 품목"
          columns={[{ id: "item", label: "품목", kind: "text", minWidth: 160 }]}
          rows={rows.map((r) => ({
            id: r.id,
            name: r.name,
            cells: { item: { value: r.item } },
          }))}
          onChange={(r, _c, v) =>
            setRows((all) =>
              all.map((x) => (x.id === r ? { ...x, item: v } : x))
            )
          }
        />
      </FormDialog>
    </>
  )
}

export default function EditableTableDemo() {
  const [submits, setSubmits] = useState(0)
  return (
    <>
      <Section
        id="live"
        title="바로 저장 — 셀을 떠날 때 · Enter · 저장 중 · 저장함 · 실패 · 다시 시도"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault()
            setSubmits((n) => n + 1)
          }}
        >
          <Live id="live" />
          <TestOut data-testid="submits">{submits}</TestOut>
        </form>
      </Section>
      <Section
        id="row"
        title="행 끝 버튼 — 버튼과 마지막 셀의 Enter가 onSubmitRow"
      >
        <Live id="row" rowAction />
      </Section>
      <Section
        id="states"
        title="읽기 전용 · 비활성 · 표 전체 · 긴 글 · 한 행 · 0행"
      >
        <div className="demo-col">
          <EditableTable
            data-testid="states"
            label="상태 표"
            columns={COLUMNS.slice(0, 3)}
            rows={[
              {
                id: "a",
                name: "읽기",
                isReadOnly: true,
                cells: {
                  item: { value: "읽기 전용 행" },
                  qty: { value: "1" },
                  price: { value: "2" },
                },
              },
              {
                id: "b",
                name: "비활성",
                cells: {
                  item: { value: "비활성 셀", isDisabled: true },
                  qty: { value: "1" },
                  price: { value: "2", isReadOnly: true },
                },
              },
              {
                id: "c",
                name: "긴 글",
                cells: {
                  item: { value: KO60, status: "danger", message: KO60 },
                  qty: { value: "120,000,000,000" },
                  price: { value: EN60 },
                },
              },
            ]}
            onChange={() => {}}
          />
          <EditableTable
            data-testid="all-off"
            label="꺼진 표"
            isDisabled
            columns={COLUMNS.slice(0, 2)}
            rows={[
              {
                id: "a",
                name: "하나",
                cells: { item: { value: "한 줄" }, qty: { value: "1" } },
              },
            ]}
            onChange={() => {}}
          />
          <EditableTable
            data-testid="none"
            label="빈 표"
            columns={COLUMNS}
            rows={[]}
            onChange={() => {}}
          />
        </div>
      </Section>
      <Section
        id="dialog"
        title="입력 다이얼로그 안 — 바뀐 셀의 Esc는 되돌리고 다이얼로그를 닫지 않음"
      >
        <InDialog />
      </Section>
      <Section id="narrow" title="부모 360 — 표 안에서 스크롤">
        <div className="demo-box" style={{ maxWidth: 360 }}>
          <Live id="narrow" />
        </div>
      </Section>
    </>
  )
}
