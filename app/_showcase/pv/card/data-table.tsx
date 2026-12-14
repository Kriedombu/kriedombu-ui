"use client"
import {
  CellLink,
  DataTable,
  RowMenu,
  StatusBadge,
  type Column,
} from "kriedombu-ui"

export const frame = "scene"

type State = "검토 중" | "승인" | "작성 중" | "반려"
type Doc = {
  id: string
  name: string
  owner: string
  state: State
  day: string
}

const TONE = {
  "검토 중": "info",
  승인: "success",
  "작성 중": "neutral",
  반려: "danger",
} as const
const STATES: State[] = ["검토 중", "승인", "작성 중", "반려"]

const DOCS: Doc[] = [
  {
    id: "d1",
    name: "3분기 운영 보고서",
    owner: "김하늘",
    state: "검토 중",
    day: "2026.12.12",
  },
  {
    id: "d2",
    name: "신규 기능 기획서",
    owner: "이준호",
    state: "승인",
    day: "2026.12.11",
  },
  {
    id: "d3",
    name: "디자인 검토 회의록",
    owner: "박서연",
    state: "작성 중",
    day: "2026.12.10",
  },
  {
    id: "d4",
    name: "서비스 개선 제안",
    owner: "최민재",
    state: "반려",
    day: "2026.12.09",
  },
  {
    id: "d5",
    name: "팀 업무 분장표",
    owner: "정유진",
    state: "승인",
    day: "2026.12.08",
  },
  {
    id: "d6",
    name: "연간 예산 계획",
    owner: "한도윤",
    state: "검토 중",
    day: "2026.12.05",
  },
  {
    id: "d7",
    name: "사용자 설문 결과",
    owner: "김하늘",
    state: "승인",
    day: "2026.12.04",
  },
  {
    id: "d8",
    name: "보안 점검 목록",
    owner: "오세영",
    state: "작성 중",
    day: "2026.12.03",
  },
]

const COLUMNS: Column<Doc>[] = [
  {
    id: "name",
    label: "문서 이름",
    isRowHeader: true,
    cell: (d) => <CellLink href={`#doc-${d.id}`}>{d.name}</CellLink>,
  },
  { id: "owner", label: "담당자", cell: (d) => d.owner },
  {
    id: "state",
    label: "상태",
    fit: STATES.map((s) => (
      <StatusBadge key={s} tone={TONE[s]}>
        {s}
      </StatusBadge>
    )),
    cell: (d) => <StatusBadge tone={TONE[d.state]}>{d.state}</StatusBadge>,
  },
  {
    id: "day",
    label: "수정일",
    isNowrap: true,
    isSortable: true,
    cell: (d) => d.day,
  },
]

export default function Preview() {
  return (
    <DataTable
      label="문서 목록"
      variant="card"
      columns={COLUMNS}
      rows={DOCS}
      defaultSort={{ column: "day", direction: "descending" }}
      rowName={(d) => d.name}
      rowMenu={(d) => (
        <RowMenu
          label={d.name}
          items={[
            { id: "open", label: "열기" },
            { id: "copy", label: "복제" },
            { id: "delete", label: "삭제", isDanger: true },
          ]}
        />
      )}
    />
  )
}
