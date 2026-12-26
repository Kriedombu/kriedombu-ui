"use client"

import { useSearchParams } from "next/navigation"
import {
  Alert,
  CellLink,
  DataTable,
  EmptyState,
  ListDetailPage,
  TextLink,
  type Column,
} from "kriedombu-ui"

import { Section } from "./_section"
import { InfoPanel, Rows } from "./_page-fill"

/** 목록 칸 안 표(열 넷 — 이름 · 역할 · 구역 요약 · 연결 수) */
type Space = {
  id: string
  name: string
  role: string
  zones: string
  links: number
}
const SPACES: Space[] = [
  {
    id: "sp-1",
    name: "대회의실",
    role: "회의",
    zones: "동관 3층 · 창가",
    links: 12,
  },
  {
    id: "sp-2",
    name: "고객 상담실",
    role: "상담",
    zones: "본관 1층",
    links: 4,
  },
  {
    id: "sp-3",
    name: "제품 시연과 교육을 함께 하는 다목적 강당",
    role: "교육",
    zones: "본관 2층 · 무대 · 객석",
    links: 28,
  },
  { id: "sp-4", name: "자료실", role: "보관", zones: "서관 지하", links: 0 },
]
const SPACE_COLUMNS: Column<Space>[] = [
  {
    id: "name",
    label: "이름",
    isRowHeader: true,
    cell: (s) => (
      <CellLink href={`/parts/list-detail-page?space=${s.id}`}>
        {s.name}
      </CellLink>
    ),
  },
  { id: "role", label: "역할", cell: (s) => s.role },
  { id: "zones", label: "구역 요약", cell: (s) => s.zones },
  {
    id: "links",
    label: "연결 수",
    isNumeric: true,
    cell: (s) => s.links.toLocaleString("ko-KR"),
  },
]

export default function ListDetailPageDemo() {
  const params = useSearchParams()
  // ?detail=1 — 좁은 너비(부모 800 아래)에서 상세만 보이는 형태
  const show = params.get("detail") === "1"
  // ?tablemin=760 — 목록 칸 안 표에 앱이 minWidth를 준 형태(테스트 — 앱 값이 이김)
  const tableMin = Number(params.get("tablemin")) || undefined
  const back = show && (
    <TextLink href="/parts/list-detail-page" variant="sub" isStandalone>
      목록으로
    </TextLink>
  )
  return (
    <>
      <Section
        id="basic"
        title="목록 영역 1fr + 상세 영역 400 — 부모 800부터 화면 높이 템플릿 · 영역마다 따로 스크롤"
        note="목록 옆 상세(Material 3 list-detail · Fiori Flexible Column Layout). 부모 800 아래는 한 번에 하나 · 상세 칸 안쪽 여백은 기본 inset(--kui-card-p)"
      >
        <ListDetailPage
          data-testid="ld-basic"
          header={{
            title: "신청서",
            meta: "전체 3건",
            "data-testid": "ld-basic-head",
          }}
          showDetail={show}
          list={{ label: "신청서 목록", children: <Rows label="신청서" /> }}
          detail={{
            label: "신청서 상세",
            "data-testid": "ld-panel",
            children: (
              <div style={{ display: "grid", gap: 12 }}>
                {back}
                <InfoPanel title="AP-001" />
              </div>
            ),
          }}
        />
      </Section>
      <Section
        id="actions"
        title="머리 액션 · 얼럿 — 주요 액션 · 보조 액션 셋(넘친 것은 「더보기」) · 결과 알림"
        note="다른 페이지 템플릿과 같은 이름(primaryAction · secondaryActions · notice). 얼럿은 머리 칸 밖 전체 너비 — 좁은 너비에서 상세를 보이면 머리 칸은 숨고 얼럿은 남음"
      >
        <ListDetailPage
          data-testid="ld-actions"
          header={{ title: "신청서 검토", meta: "전체 3건" }}
          primaryAction={{
            label: "신청서 등록",
            href: "/parts/list-detail-page?at=new",
          }}
          secondaryActions={[
            { label: "내보내기", onPress: () => {} },
            { label: "일괄 승인", onPress: () => {} },
            { label: "보관함", href: "/parts/list-detail-page?at=archive" },
          ]}
          notice={
            <Alert
              tone="success"
              live="status"
              title="AP-002를 승인했습니다"
              data-testid="ld-notice"
            />
          }
          showDetail={show}
          list={{ label: "검토할 신청서", children: <Rows label="신청서" /> }}
          detail={{
            label: "검토할 신청서 상세",
            "data-testid": "ld-actions-panel",
            children: (
              <div style={{ display: "grid", gap: 12 }}>
                {back}
                <InfoPanel title="AP-002" />
              </div>
            ),
          }}
        />
      </Section>
      <Section
        id="table"
        title="목록 칸 안 표 — 최소 너비 기본 0(칸을 따름)"
        note="목록 칸에 놓인 DataTable은 minWidth를 주지 않으면 칸 너비를 따름(다른 자리 기본 760) — 열 너비는 보이는 열의 내용으로 정해짐 · 앱이 minWidth를 주면 그 값"
      >
        <ListDetailPage
          data-testid="ld-table"
          header={{ title: "공간", meta: `전체 ${SPACES.length}곳` }}
          showDetail={show}
          list={{
            label: "공간 목록",
            children: (
              <DataTable
                data-testid="ld-table-table"
                label="공간 목록"
                columns={SPACE_COLUMNS}
                rows={SPACES}
                minWidth={tableMin}
              />
            ),
          }}
          detail={{
            label: "공간 상세",
            children: (
              <div style={{ display: "grid", gap: 12 }}>
                {back}
                <InfoPanel title="대회의실" />
              </div>
            ),
          }}
        />
      </Section>
      <Section
        id="flush"
        title="상세 칸 flush — 안쪽 여백 0"
        note="상세 칸 안에서 스크롤 칸과 칸 끝까지 닿는 선(저장 버튼 그룹)을 앱이 그릴 때"
      >
        <ListDetailPage
          data-testid="ld-flush"
          header={{ title: "신청서", meta: "전체 3건" }}
          list={{
            label: "flush 신청서 목록",
            children: <Rows label="신청서" />,
          }}
          detail={{
            label: "flush 신청서 상세",
            variant: "flush",
            "data-testid": "ld-flush-panel",
            children: <InfoPanel title="AP-003" />,
          }}
        />
      </Section>
      <Section
        id="empty"
        title="빈 목록 — 상세 영역 없음 · 목록 영역은 Tab에 서지 않음"
      >
        <ListDetailPage
          data-testid="ld-empty"
          header={{ title: "신청서", meta: "전체 0건" }}
          list={{
            label: "빈 신청서 목록",
            isEmpty: true,
            children: <EmptyState title="신청서가 없습니다" />,
          }}
        />
      </Section>
    </>
  )
}
