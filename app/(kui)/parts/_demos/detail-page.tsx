"use client"

import { useState } from "react"
import { Alert, DetailPage, Panel } from "kriedombu-ui"

import { Section } from "./_section"
import { InfoPanel, Rows } from "./_page-fill"

function Summary() {
  return (
    <Panel title="요약" headingLevel={2} data-testid="dp-summary">
      <p>상태 · 금액 · 활동</p>
    </Panel>
  )
}

export default function DetailPageDemo() {
  const [busy, setBusy] = useState(false)
  return (
    <>
      <Section
        id="aside-320"
        title="본문 + 옆칸 320(기본) — 부모 800부터 두 칸"
        note="한 객체면 상세 틀(Fiori Object Page) — 머리(상위 링크 · 제목 · 상태 · 보조 줄) · 보조 [인쇄] + 주 [승인]. 상위 링크는 제목 위 자기 줄 — 브레드크럼이 있는 셸(AdminFrame)에서는 넘기지 않음"
      >
        <DetailPage
          data-testid="dp-320"
          header={{
            title: "OR-1124-01",
            parentLink: {
              href: "/parts/detail-page?from=list",
              label: "주문 목록",
            },
            badge: { tone: "warning", label: "승인 대기" },
            meta: "2026-11-24 · 온누리상사",
          }}
          secondaryActions={[{ print: true, label: "인쇄" }]}
          primaryAction={{
            label: "승인",
            onPress: () => {
              setBusy(true)
              setTimeout(() => setBusy(false), 600)
            },
            isPending: busy,
            "data-testid": "dp-approve",
          }}
          notice={
            <Alert tone="warning" title="재고가 모자란 줄이 하나 있습니다" />
          }
          aside={<Summary />}
        >
          <InfoPanel testid="dp-info" />
          <Panel title="주문 줄" headingLevel={2}>
            <Rows />
          </Panel>
        </DetailPage>
      </Section>
      <Section id="aside-256" title="옆칸 256">
        <DetailPage
          data-testid="dp-256"
          header={{ title: "거래처 상세" }}
          asideWidth={256}
          aside={<Summary />}
        >
          <InfoPanel title="거래처 정보" />
        </DetailPage>
      </Section>
      <Section
        id="half"
        title="반반(half) — 부모 760부터 · 옆칸 최대 448(상품 상세)"
      >
        <DetailPage
          data-testid="dp-half"
          header={{ title: "이중골 박스", isHidden: true }}
          asideWidth="half"
          aside={<InfoPanel title="구매" testid="dp-buy" />}
        >
          <Panel title="사진" headingLevel={2}>
            <p>사진 넘김 자리</p>
          </Panel>
        </DetailPage>
      </Section>
      <Section id="one" title="옆칸 없음 — 한 열">
        <DetailPage data-testid="dp-one" header={{ title: "공지 상세" }}>
          <InfoPanel title="공지" />
        </DetailPage>
      </Section>
    </>
  )
}
