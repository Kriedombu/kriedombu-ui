"use client"
import {
  CellLink,
  DataTable,
  FilterPick,
  ListPanel,
  Pagination,
  SearchField,
  SortMenu,
  StatusBadge,
  type Column,
} from "kriedombu-ui"

export const frame = "scene"

type Doc = { id: string; name: string; owner: string; day: string }

const DOCS: Doc[] = [
  { id: "d1", name: "3분기 운영 보고서", owner: "김하늘", day: "2026.12.12" },
  { id: "d2", name: "연간 예산 계획", owner: "한도윤", day: "2026.12.11" },
  { id: "d3", name: "접근성 개선 계획", owner: "오세영", day: "2026.12.10" },
  { id: "d4", name: "신규 기능 기획서", owner: "이준호", day: "2026.12.09" },
  { id: "d5", name: "온보딩 안내서", owner: "박서연", day: "2026.12.08" },
  { id: "d6", name: "배포 점검 목록", owner: "정유진", day: "2026.12.05" },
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
    cell: () => <StatusBadge tone="info">검토 중</StatusBadge>,
  },
  { id: "day", label: "수정일", isNowrap: true, cell: (d) => d.day },
]

export default function Preview() {
  return (
    <ListPanel
      searchLabel="문서 필터"
      toolbar={
        <>
          <SearchField label="문서 검색" placeholder="문서 이름 · 담당자" />
          <FilterPick
            label="상태"
            options={[
              { value: "draft", label: "작성 중" },
              { value: "review", label: "검토 중" },
              { value: "done", label: "승인" },
            ]}
            defaultValue="review"
          />
        </>
      }
      sort={
        <SortMenu
          options={[
            { value: "-day", label: "최근 수정순" },
            { value: "name", label: "이름순" },
          ]}
          defaultValue="-day"
        />
      }
      conditions={{
        items: [{ key: "state", label: "상태: 검토 중" }],
        getRemoveHref: () => "?",
        clearHref: "?",
      }}
      total={12}
      allTotal={48}
      pagination={
        <Pagination
          page={1}
          size={6}
          total={12}
          hrefFor={(n) => `?page=${n}`}
        />
      }
    >
      <DataTable
        label="문서 목록"
        variant="flush"
        columns={COLUMNS}
        rows={DOCS}
      />
    </ListPanel>
  )
}
