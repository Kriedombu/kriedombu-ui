// 예제 페이지 · 목록 옆 상세 템플릿 ListDetailPage(D10 ⑤) — 목록에서 고른 줄의 상세를 옆 칸에서 보는 화면(신청서 검토). 셸은 AdminFrame(admin-frame.tsx)
// 고른 줄은 주소(?id=)에 둔다 — 줄 이름은 링크(CellLink)라 자바스크립트 없이도 · 새 탭에서도 된다. 부모 800 아래는 한 번에 하나(showDetail)
// 상세 칸은 템플릿이 그리는 영역이라 안에 서피스(Panel)를 다시 두지 않는다 — 플랫 배치(Stack · DetailList)만
import {
  ButtonLink,
  CellLink,
  DataTable,
  DetailList,
  EmptyState,
  ListDetailPage,
  SectionHead,
  Stack,
  StatusBadge,
  type Column,
  type StatusTone,
} from "kriedombu-ui"

const PATH = "/golden/list-detail-page"

type Application = {
  id: string
  no: string
  company: string
  kind: string
  state: "new" | "review" | "done"
}
const APPS: Application[] = [
  {
    id: "ap-001",
    no: "AP-001",
    company: "나란상사",
    kind: "거래 개설",
    state: "new",
  },
  {
    id: "ap-002",
    no: "AP-002",
    company: "한빛물류",
    kind: "한도 변경",
    state: "review",
  },
  {
    id: "ap-003",
    no: "AP-003",
    company: "다온상회",
    kind: "거래 개설",
    state: "done",
  },
]
const STATE: Record<Application["state"], { tone: StatusTone; label: string }> =
  {
    new: { tone: "info", label: "새 신청" },
    review: { tone: "warning", label: "검토 중" },
    done: { tone: "success", label: "처리 완료" },
  }
const COLUMNS: Column<Application>[] = [
  {
    id: "no",
    label: "신청 번호",
    isRowHeader: true,
    cell: (a) => (
      <CellLink href={`${PATH}?id=${a.id}`} replace>
        {a.no}
      </CellLink>
    ),
  },
  { id: "company", label: "거래처", cell: (a) => a.company },
  {
    id: "state",
    label: "상태",
    cell: (a) => (
      <StatusBadge tone={STATE[a.state].tone}>
        {STATE[a.state].label}
      </StatusBadge>
    ),
  },
]

export default async function ApplicationsPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string | string[] }>
}) {
  const { id } = await searchParams
  const current = APPS.find((a) => a.id === id)
  return (
    <ListDetailPage
      header={{ title: "신청서", meta: `전체 ${APPS.length}건` }}
      list={{
        label: "신청서 목록",
        children: (
          <DataTable label="신청서 목록" columns={COLUMNS} rows={APPS} />
        ),
      }}
      detail={{
        label: "신청서 상세",
        children: current ? (
          <Stack gap="card">
            <SectionHead title={current.no} description={current.kind} />
            <DetailList
              items={[
                { label: "거래처", value: current.company },
                { label: "신청 종류", value: current.kind },
                {
                  label: "상태",
                  value: (
                    <StatusBadge tone={STATE[current.state].tone}>
                      {STATE[current.state].label}
                    </StatusBadge>
                  ),
                },
              ]}
            />
            <ButtonLink href={PATH} variant="outline">
              목록으로
            </ButtonLink>
          </Stack>
        ) : (
          <EmptyState
            variant="line"
            title="목록에서 신청서를 선택해 주십시오"
          />
        ),
      }}
      showDetail={Boolean(current)}
      announce={current ? `${current.no} 상세` : undefined}
    />
  )
}
