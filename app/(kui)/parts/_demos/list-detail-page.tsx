"use client"

import { useSearchParams } from "next/navigation"
import { EmptyState, ListDetailPage, TextLink } from "kriedombu-ui"

import { Section } from "./_section"
import { InfoPanel, Rows } from "./_page-fill"

export default function ListDetailPageDemo() {
  // ?detail=1 — 좁은 너비(부모 800 아래)에서 상세만 보이는 형태
  const show = useSearchParams().get("detail") === "1"
  return (
    <>
      <Section
        id="basic"
        title="목록 영역 1fr + 상세 영역 400 — 부모 800부터 화면 높이 템플릿 · 영역마다 따로 스크롤"
        note="목록 옆 상세(Material 3 list-detail · Fiori Flexible Column Layout). 부모 800 아래는 한 번에 하나"
      >
        <ListDetailPage
          data-testid="ld-basic"
          header={{ title: "신청서", meta: "전체 3건" }}
          showDetail={show}
          list={{ label: "신청서 목록", children: <Rows label="신청서" /> }}
          detail={{
            label: "신청서 상세",
            "data-testid": "ld-panel",
            children: (
              <div style={{ padding: 16, display: "grid", gap: 12 }}>
                {show && (
                  <TextLink
                    href="/parts/list-detail-page"
                    variant="sub"
                    isStandalone
                  >
                    목록으로
                  </TextLink>
                )}
                <InfoPanel title="AP-001" />
              </div>
            ),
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
