"use client"

import { useSearchParams } from "next/navigation"
import { Alert, EmptyState, ListDetailPage, TextLink } from "kriedombu-ui"

import { Section } from "./_section"
import { InfoPanel, Rows } from "./_page-fill"

export default function ListDetailPageDemo() {
  // ?detail=1 — 좁은 너비(부모 800 아래)에서 상세만 보이는 형태
  const show = useSearchParams().get("detail") === "1"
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
