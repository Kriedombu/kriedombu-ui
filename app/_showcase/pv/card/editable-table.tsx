"use client"
import {
  EditableTable,
  type EditableColumn,
  type EditableRow,
} from "kriedombu-ui"

export const frame = "scene"

const COLUMNS: EditableColumn[] = [
  { id: "task", label: "작업", kind: "text", minWidth: 280 },
  {
    id: "owner",
    label: "담당자",
    kind: "select",
    minWidth: 140,
    options: [
      { value: "kim", label: "김하늘" },
      { value: "lee", label: "이준호" },
      { value: "park", label: "박서연" },
      { value: "choi", label: "최민재" },
    ],
  },
  { id: "hours", label: "예상 시간", kind: "number" },
  { id: "left", label: "남은 시간", kind: "read", isNumeric: true },
]

const row = (
  id: string,
  task: string,
  owner: string,
  hours: string,
  left: string
): EditableRow => ({
  id,
  name: task,
  cells: {
    task: { value: task },
    owner: { value: owner },
    hours: { value: hours },
    left: { value: left },
  },
})

const ROWS: EditableRow[] = [
  row("r1", "요구사항 정리", "kim", "8", "2"),
  row("r2", "화면 설계", "park", "16", "10"),
  row("r3", "접근성 점검", "lee", "6", "6"),
  row("r4", "문서 작성", "choi", "12", "12"),
  row("r5", "사용자 인터뷰", "kim", "10", "4"),
  row("r6", "결과 보고", "lee", "4", "4"),
]

export default function Preview() {
  return (
    <EditableTable
      label="작업 계획"
      columns={COLUMNS}
      rows={ROWS}
      rowStatus={{ r2: { kind: "saved" } }}
      onChange={() => {}}
    />
  )
}
