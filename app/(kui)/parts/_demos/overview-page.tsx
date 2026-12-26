import { Alert, OverviewPage, Panel, Skeleton, StatTiles } from "kriedombu-ui"

import { Section } from "./_section"
import { InfoPanel } from "./_page-fill"

export default function OverviewPageDemo() {
  return (
    <>
      <Section
        id="basic"
        title="헤더 · 얼럿 · 패널 여럿(너비 page)"
        note="패널 여럿을 위에서 아래로(대시보드 · 설정 · 보고서 — Fiori Overview Page). 얼럿 영역은 헤더 아래 전체 너비"
      >
        <OverviewPage
          data-testid="op-basic"
          header={{
            title: "대시보드",
            description: "오늘 할 일과 매출",
            "data-testid": "op-basic-head",
          }}
          notice={
            <Alert
              tone="danger"
              title="매출 집계를 불러오지 못했습니다"
              description="잠시 뒤 다시 시도합니다."
            />
          }
        >
          <StatTiles
            label="오늘 할 일"
            tiles={[
              { id: "wait", label: "승인 대기", value: 3 },
              { id: "ready", label: "출고 준비", value: 5 },
            ]}
          />
          <InfoPanel title="최근 주문" testid="op-panel" />
          <Panel title="공지" headingLevel={2}>
            <p>설 연휴 배송 안내</p>
          </Panel>
        </OverviewPage>
      </Section>
      <Section
        id="loading"
        title="불러오는 중 · 헤더 없음 — 템플릿이 제목 위치 스켈레톤(40%)을 본문 위에"
      >
        <OverviewPage
          data-testid="op-loading"
          loading={{ label: "대시보드를 불러오는 중", "data-testid": "op-sk" }}
        >
          <Skeleton shape="box" />
        </OverviewPage>
      </Section>
      <Section
        id="parent"
        title="상위 링크(parentLink) — 제목 위 자기 줄 · 제목은 본문 시작선 그대로"
        note="브레드크럼이 없는 셸(SiteFrame)에서 상위 화면으로 — 어드민(AdminFrame)은 상단 바 현재 위치가 맡아 전달하지 않음"
      >
        <OverviewPage
          data-testid="op-parent"
          header={{
            title: "내 계정",
            parentLink: { href: "/parts/overview-page?at=home", label: "홈" },
            description: "주문 · 배송지 · 알림 설정",
          }}
        >
          <InfoPanel title="최근 주문" />
        </OverviewPage>
      </Section>
      <Section
        id="hero"
        title="첫 화면 밴드(hero) — 글 60 : 그림 40 · 그림은 밴드 오른쪽 끝까지 · 밴드 760 아래는 그림이 글 아래 16:9"
        note="헤더(header) 대신 템플릿 맨 위 화면 너비 밴드 — 바탕 accent-soft · 위아래 64 · 제목 디스플레이 스케일(밴드 1024 아래 35/40 · 위 60/60) · 제목 위 eyebrow · 설명은 --kui-s 보조 텍스트로 제목 아래 24. 앱은 글 · 주소 · 그림 주소만"
      >
        <OverviewPage
          data-testid="op-hero"
          hero={{
            "data-testid": "op-hero-band",
            eyebrow: "거래처 전용 자재몰",
            title: ["필요한 상품을 찾아", "바로 견적을 요청하세요"],
            text: "상세 화면에서 수량과 배송지를 선택하면 지금 받을 수 있는지 먼저 알려 드립니다.",
            primaryAction: {
              label: "상품 보기",
              href: "/parts/overview-page?at=items",
            },
            secondaryAction: {
              label: "견적 요청",
              href: "/parts/overview-page?at=quote",
            },
            media: { src: null, alt: "" },
          }}
        >
          <InfoPanel title="새로 들어온 상품" testid="op-hero-panel" />
        </OverviewPage>
      </Section>
      <Section
        id="hero-text"
        title="첫 화면 밴드 · 그림 없음 — 글 영역은 그대로 60(긴 줄을 만들지 않음)"
      >
        <OverviewPage
          data-testid="op-hero-text"
          hero={{
            "data-testid": "op-hero-text-band",
            title: "설 연휴 배송 안내",
            text: "2월 7일부터 2월 11일까지 들어온 주문은 2월 12일에 보냅니다.",
            primaryAction: {
              label: "공지 보기",
              href: "/parts/overview-page?at=notice",
            },
          }}
        >
          <InfoPanel title="최근 주문" />
        </OverviewPage>
      </Section>
      <Section
        id="band"
        title="밴드 헤더(header.band) — 헤더 행을 화면 너비 밴드에 · 위아래 --sec · 헤더는 본문과 같은 왼쪽 선"
        note="상위 링크는 밴드 안에서 둘레 글 색(--link가 accent-soft 위 4.39) · 밑줄 그대로"
      >
        <OverviewPage
          data-testid="op-band"
          header={{
            title: "내 계정",
            band: true,
            parentLink: { href: "/parts/overview-page?at=home", label: "홈" },
            description: "주문 · 배송지 · 알림 설정",
          }}
          primaryAction={{
            label: "배송지 추가",
            href: "/parts/overview-page?at=address",
          }}
        >
          <InfoPanel title="최근 주문" testid="op-band-panel" />
        </OverviewPage>
      </Section>
      <Section id="full" title="너비 full(어드민 본문)">
        <OverviewPage
          data-testid="op-full"
          width="full"
          header={{ title: "설정" }}
        >
          <InfoPanel title="담당자" />
        </OverviewPage>
      </Section>
    </>
  )
}
