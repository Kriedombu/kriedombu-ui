import { Plus } from "lucide-react"
import {
  Button,
  ListPage,
  ListPageFilterToggle,
  Panel,
  Skeleton,
} from "kriedombu-ui"

import { KO60, Section } from "./_section"
import { Rows } from "./_page-fill"

export default function ListPageDemo() {
  return (
    <>
      <Section
        id="basic"
        title="헤더 · 주요 액션 · 본문(너비 page 1200)"
        note="여러 객체면 목록 템플릿(Fiori List Report) — 주요 액션은 링크 버튼 하나(데이터)"
      >
        <ListPage
          data-testid="lp-basic"
          header={{
            "data-testid": "lp-basic-head",
            title: "주문 관리",
            description: "거래처의 주문을 확인하고 처리합니다.",
            meta: "전체 3건",
          }}
          primaryAction={{
            label: "상품 등록",
            icon: Plus,
            href: "/parts/list-page?at=new",
          }}
        >
          <Rows />
        </ListPage>
      </Section>
      <Section
        id="filter"
        title="왼쪽 필터 영역(filter) — 목록 템플릿 760부터 두 열 · 아래는 드로어 버튼"
      >
        <ListPage
          data-testid="lp-filter"
          filter={{
            label: "필터",
            "data-testid": "lp-filter-aside",
            children: (
              <Panel title="필터" headingLevel={2}>
                <p>분류 · 가격 · 재고</p>
              </Panel>
            ),
          }}
          header={{ title: "상품", meta: "전체 3건" }}
        >
          <ListPageFilterToggle data-testid="lp-toggle">
            <Button variant="outline">필터 열기</Button>
          </ListPageFilterToggle>
          <Rows label="상품" />
        </ListPage>
      </Section>
      <Section
        id="band"
        title="밴드 헤더(header.band) · 필터 영역 — 밴드 아래에서 필터 영역 · 결과가 나뉨"
      >
        <ListPage
          data-testid="lp-band"
          filter={{
            label: "필터",
            children: (
              <Panel title="필터" headingLevel={2}>
                <p>분류 · 가격 · 재고</p>
              </Panel>
            ),
          }}
          header={{
            title: "겨울 상품",
            band: true,
            description: "담요 · 난방 용품 · 방한 의류",
            meta: "전체 3건",
          }}
        >
          <ListPageFilterToggle>
            <Button variant="outline">필터 열기</Button>
          </ListPageFilterToggle>
          <Rows label="겨울 상품" />
        </ListPage>
      </Section>
      <Section
        id="loading"
        title="불러오는 중(loading) — 템플릿이 스켈레톤 세트를 그림"
      >
        <ListPage
          data-testid="lp-loading"
          header={{ title: "주문 관리" }}
          loading={{ label: "주문을 불러오는 중", "data-testid": "lp-sk" }}
        >
          <Skeleton lines={4} />
        </ListPage>
        <ListPage
          data-testid="lp-loading-kept"
          header={{ title: "주문 관리(이전 결과를 남긴 채)" }}
          loading={{
            label: "주문을 다시 불러오는 중",
            "data-testid": "lp-sk-kept",
          }}
        >
          <Button data-testid="lp-kept-button" variant="outline">
            내보내기
          </Button>
          <Rows label="이전 주문" />
        </ListPage>
      </Section>
      <Section
        id="parent"
        title="상위 링크(parentLink) — 제목 위 자기 줄 · 제목은 본문 시작선 그대로"
        note="브레드크럼이 없는 셸(SiteFrame)에서 상위 화면으로 — 어드민(AdminFrame)은 상단 바 현재 위치가 맡아 전달하지 않음"
      >
        <ListPage
          data-testid="lp-parent"
          header={{
            title: "주문 내역",
            parentLink: {
              href: "/parts/list-page?at=account",
              label: "내 계정",
            },
            meta: "전체 3건",
          }}
        >
          <Rows />
        </ListPage>
      </Section>
      <Section id="long" title="긴 제목 — 한글 60자">
        <ListPage data-testid="lp-long" header={{ title: KO60 }}>
          <Rows />
        </ListPage>
      </Section>
    </>
  )
}
