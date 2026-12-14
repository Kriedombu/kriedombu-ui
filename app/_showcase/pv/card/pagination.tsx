"use client"
import { DataTable, Pagination, Stack, type Column } from "kriedombu-ui"

export const frame = "scene"

type Doc = { id: string; name: string; owner: string; day: string }

const DOCS: Doc[] = [
  {
    id: "d17",
    name: "주간 업무 보고 48주차",
    owner: "김하늘",
    day: "2026.11.28",
  },
  {
    id: "d18",
    name: "고객 문의 분류 기준",
    owner: "이준호",
    day: "2026.11.27",
  },
  { id: "d19", name: "온보딩 안내서", owner: "박서연", day: "2026.11.26" },
  { id: "d20", name: "회의실 사용 규칙", owner: "최민재", day: "2026.11.25" },
  { id: "d21", name: "배포 점검 목록", owner: "정유진", day: "2026.11.24" },
  { id: "d22", name: "11월 방문자 분석", owner: "한도윤", day: "2026.11.21" },
  { id: "d23", name: "접근성 개선 계획", owner: "오세영", day: "2026.11.20" },
  { id: "d24", name: "팀 목표 정리", owner: "김하늘", day: "2026.11.19" },
]

const COLUMNS: Column<Doc>[] = [
  { id: "name", label: "문서 이름", isRowHeader: true, cell: (d) => d.name },
  { id: "owner", label: "담당자", cell: (d) => d.owner },
  { id: "day", label: "수정일", isNowrap: true, cell: (d) => d.day },
]

export default function Preview() {
  return (
    <Stack gap="item">
      <DataTable
        label="문서 목록"
        variant="card"
        columns={COLUMNS}
        rows={DOCS}
      />
      <Pagination
        label="문서 목록 페이지 이동"
        page={3}
        size={8}
        total={120}
        hrefFor={(n) => `?page=${n}`}
      />
    </Stack>
  )
}
