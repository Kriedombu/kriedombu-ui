"use client"
import {
  EditableTable,
  type EditableColumn,
  type EditableRow,
} from "kriedombu-ui"

// ScrollShadow의 쓰임(매니페스트 summary — 「표의 가로 스크롤」): 칸보다 넓은 표의 남은 쪽 끝이 바랜다.
// EditableTable이 표를 ScrollShadow로 감싼다(components/table/EditableTable.tsx) — 열 최소 너비 합이 칸보다 넓다
export const frame = "card"

const COLUMNS: EditableColumn[] = [
  { id: "task", label: "작업", kind: "text", minWidth: 180 },
  { id: "hours", label: "예상 시간", kind: "number" },
  { id: "left", label: "남은 시간", kind: "read", isNumeric: true },
]

const row = (
  id: string,
  task: string,
  hours: string,
  left: string
): EditableRow => ({
  id,
  name: task,
  cells: {
    task: { value: task },
    hours: { value: hours },
    left: { value: left },
  },
})

const ROWS: EditableRow[] = [
  row("r1", "요구사항 정리", "8", "2"),
  row("r2", "화면 설계", "16", "10"),
  row("r3", "접근성 점검", "6", "6"),
]

export default function Preview() {
  return (
    <EditableTable
      label="작업 계획"
      columns={COLUMNS}
      rows={ROWS}
      onChange={() => {}}
    />
  )
}
