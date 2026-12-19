"use client"

import { useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Button, ButtonLink, EmptyState, Panel, useCopy } from "kriedombu-ui"

import { EN60, KO60, Section } from "./_section"
import { TestOut } from "./_test-out"

export default function EmptyStateDemo() {
  const copy = useCopy()
  const router = useRouter()
  const query = useSearchParams()
  const filtered = query.get("q") !== null
  const [count, setCount] = useState(3)
  return (
    <>
      <Section id="none" title="처음이라 없음">
        <EmptyState
          data-testid="none"
          id="none-box"
          title="아직 주문이 없습니다"
          description="상품을 담아 첫 주문을 해 보십시오."
          actions={
            <ButtonLink href="/parts/button" variant="outline">
              상품 보기
            </ButtonLink>
          }
        />
      </Section>
      <Section id="search" title="검색 결과 없음 — 버튼 하나(시안 67)">
        <EmptyState
          data-testid="search-one"
          title="검색 결과가 없습니다"
          description="조건을 줄이거나 다른 검색어를 입력해 주십시오."
          actions={
            <ButtonLink
              href="/parts/empty-state"
              variant="outline"
              scroll={false}
            >
              {copy.empty.reset}
            </ButtonLink>
          }
        />
      </Section>
      <Section id="filter" title="조건에 맞는 것이 없음">
        <EmptyState
          data-testid="filter"
          level={3}
          title="조건에 맞는 주문이 없습니다"
          description="조건을 줄이거나 다른 검색어를 입력해 주십시오."
          actions={
            <>
              <Button
                variant="outline"
                data-testid="reset"
                onPress={() =>
                  router.replace("/parts/empty-state", { scroll: false })
                }
              >
                {copy.empty.reset}
              </Button>
              <ButtonLink
                href="/parts/empty-state?q=a"
                variant="outline"
                scroll={false}
              >
                모두 보기
              </ButtonLink>
            </>
          }
        />
        <TestOut data-testid="filtered">
          {filtered ? "조건 있음" : "없음"}
        </TestOut>
      </Section>
      <Section id="page" title="없는 페이지">
        <EmptyState
          data-testid="page"
          title="없는 페이지입니다"
          description="이 페이지에는 주문이 없습니다. 전체 23건입니다."
          actions={
            <ButtonLink href="/parts/empty-state?page=1" variant="outline">
              {copy.empty.firstPage}
            </ButtonLink>
          }
        />
      </Section>
      <Section id="guest" title="손님">
        <EmptyState
          data-testid="guest"
          title="로그인하면 장바구니를 볼 수 있습니다"
          description="담아 둔 상품은 로그인한 뒤에도 그대로 있습니다."
          actions={<ButtonLink href="/parts/button">로그인</ButtonLink>}
        >
          <p>처음이시면 사업자등록증을 준비해 주십시오.</p>
        </EmptyState>
      </Section>
      <Section id="line" title="한 문장">
        <EmptyState
          variant="line"
          data-testid="line"
          title="최근 활동이 없습니다."
        />
      </Section>
      <Section
        id="card"
        title="카드 꼴(card) — 페이지 본문에 바로 · 패널 사이의 빈 칸"
        note="바탕 · 테두리 · radius가 Panel과 같은 서피스(바탕 surface · 1px 실선 separator · card-r · 여백 card-p — 패널과 글 시작선이 같음). 글은 box와 같음"
      >
        <div
          data-testid="card-grid"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
            gap: 12,
          }}
        >
          <Panel title="일별 매출" headingLevel={3} data-testid="card-beside">
            <p style={{ margin: 0 }}>그래프 자리</p>
          </Panel>
          <EmptyState
            variant="card"
            data-testid="card"
            level={3}
            title="아직 받은 데이터가 없습니다"
            description="판매 채널을 연결하면 여기에 매출이 보입니다."
            actions={
              <ButtonLink href="/parts/button" variant="outline">
                채널 연결
              </ButtonLink>
            }
          />
        </div>
      </Section>
      <Section
        id="card-in-panel"
        title="패널 안의 카드 꼴 — box처럼 스스로 평평(테두리 · 바탕 뗌). 겹친 컴포지션은 렌더 검사가 경고"
      >
        <Panel title="바깥 패널" data-testid="card-outer">
          <EmptyState
            variant="card"
            data-testid="card-in-panel"
            title="데이터가 없습니다"
          />
        </Panel>
      </Section>
      <Section id="table" title="표 안">
        <div className="demo-scroll" data-scroll-x="">
          <table
            data-testid="table"
            style={{
              width: "100%",
              borderCollapse: "collapse",
              border: "1px solid var(--border)",
            }}
          >
            <thead>
              <tr>
                <th>주문번호</th>
                <th>상태</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td colSpan={2} style={{ padding: 0 }}>
                  <EmptyState
                    data-testid="in-table"
                    title="주문이 없습니다"
                    description="거래처가 주문하면 여기에 보입니다."
                  />
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </Section>
      <Section id="search" title="결과가 0으로 바뀜 — 읽는 것은 개수 글 하나">
        <div className="demo-row">
          <Button
            variant="outline"
            data-testid="search"
            onPress={() => setCount(0)}
          >
            검색
          </Button>
          <span role="status" data-testid="count">
            결과 {count}건
          </span>
        </div>
        {count === 0 && (
          <EmptyState data-testid="zero" title="검색 결과가 없습니다" />
        )}
      </Section>
      <Section id="long" title="긴 글">
        <EmptyState
          data-testid="long"
          title={KO60}
          description={EN60}
          actions={
            <>
              <Button>{KO60}</Button>
              <Button variant="outline">{EN60}</Button>
            </>
          }
        />
        <EmptyState title={EN60} description={KO60} />
        <EmptyState variant="line" title={KO60} />
        <EmptyState
          variant="card"
          data-testid="card-long"
          title={KO60}
          description={EN60}
        />
      </Section>
    </>
  )
}
