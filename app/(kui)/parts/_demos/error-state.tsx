"use client"

import { useState } from "react"
import {
  Alert,
  BackButton,
  Button,
  ButtonLink,
  ErrorState,
  Panel,
  RetryButton,
  useCopy,
} from "kriedombu-ui"

import { EN60, KO60, Section } from "./_section"
import { TestOut } from "./_test-out"

const slow = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))
/** 아무것도 그리지 않는 덧붙임(화면의 「들어오면 제목에 포커스」 같은 것) — 빈 칸 · 사이가 생기지 않는지 */
function Nothing() {
  return null
}

export default function ErrorStateDemo() {
  const copy = useCopy()
  const [tries, setTries] = useState(0)
  const [late, setLate] = useState(false)
  return (
    <>
      <Section id="page-404" title="화면 전체 404">
        <ErrorState
          variant="page"
          code={404}
          data-testid="p404"
          actions={
            <>
              <BackButton
                data-testid="back"
                variant="outline"
                fallbackHref="/"
              />
              <ButtonLink href="/">{copy.errorState.home}</ButtonLink>
            </>
          }
        />
      </Section>
      <Section id="page-403" title="화면 전체 403">
        <ErrorState
          variant="page"
          code={403}
          data-testid="p403"
          actions={<ButtonLink href="/">{copy.errorState.home}</ButtonLink>}
        />
      </Section>
      <Section id="page-500" title="화면 전체 500">
        <ErrorState
          variant="page"
          code="500"
          data-testid="p500"
          actions={
            <>
              <Button variant="outline">{copy.errorState.previous}</Button>
              <RetryButton
                variant="primary"
                data-testid="retry-page"
                onRetry={() => slow(200)}
              />
            </>
          }
        />
      </Section>
      <Section id="in-shell" title="셸 안 · 위 작은 글 · 덧붙임(4A 완료 형식)">
        <ErrorState
          variant="page"
          inShell
          level={2}
          data-testid="done"
          overline="접수번호 A-012"
          title="접수를 마쳤습니다"
          description="담당자가 확인한 뒤 연락드립니다."
          actions={
            <>
              <ButtonLink variant="outline" href="/">
                {copy.back.label}
              </ButtonLink>
              <ButtonLink href="/">{copy.errorState.home}</ButtonLink>
            </>
          }
        >
          <Alert
            tone="warning"
            data-testid="done-warn"
            title="배송이 하루 늦어질 수 있습니다"
          />
        </ErrorState>
        <ErrorState
          variant="page"
          inShell
          level={2}
          code={403}
          data-testid="shell-403"
        >
          <Nothing />
        </ErrorState>
        <ErrorState data-testid="block-over" overline="A-012" level={3} />
      </Section>
      <Section id="block" title="카드 안">
        <ErrorState
          data-testid="block"
          title="불러오지 못했습니다"
          description="잠시 뒤 다시 시도해 주십시오."
          actions={
            <RetryButton
              data-testid="retry"
              onRetry={() => {
                setTries((n) => n + 1)
                return slow(1500)
              }}
            />
          }
        />
        <TestOut data-testid="tries">{tries}</TestOut>
        <ErrorState
          data-testid="block-403"
          code={403}
          level={3}
          actions={
            <>
              <ButtonLink href="/">{copy.errorState.home}</ButtonLink>
              <Button variant="outline">{copy.errorState.previous}</Button>
            </>
          }
        />
      </Section>
      <Section
        id="card"
        title="카드 꼴(card) — 페이지 본문에 바로 · 패널 사이의 실패 칸"
        note="block 글에 Panel과 같은 서피스(바탕 surface · 1px 실선 separator · card-r · 안쪽 여백 card-p). block은 바탕을 칠하지 않아 놓인 서피스의 바탕이 보인다"
      >
        <div
          data-testid="card-grid"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
            gap: 12,
          }}
        >
          <Panel title="회의실 현황" headingLevel={3} data-testid="card-beside">
            <p style={{ margin: 0 }}>목록 자리</p>
          </Panel>
          <ErrorState
            variant="card"
            data-testid="card"
            level={3}
            title="불러오지 못했습니다"
            description="잠시 뒤 다시 시도해 주십시오."
            onRetry={() => slow(200)}
          />
        </div>
      </Section>
      <Section
        id="card-in-panel"
        title="패널 안의 카드 꼴 — block처럼 스스로 평평(테두리 · 바탕 뗌). 겹친 컴포지션은 렌더 검사가 경고"
      >
        <Panel title="바깥 패널" data-testid="card-outer">
          <ErrorState
            variant="card"
            data-testid="card-in-panel"
            level={3}
            title="불러오지 못했습니다"
          />
        </Panel>
      </Section>
      <Section
        id="on-retry"
        title="onRetry — 다시 시도를 컴포넌트가 렌더"
        note="onRetry를 주면 버튼 그룹 끝에 다시 시도(9)를 렌더한다 — 화면 전체는 primary 버튼 · 카드 안은 테두리. 연달아 세 번째부터 2 · 4 · 8 · 16 · 30초 쉰다"
      >
        <ErrorState
          variant="page"
          inShell
          level={2}
          code={500}
          data-testid="on-retry-page"
          actions={
            <Button variant="outline">{copy.errorState.previous}</Button>
          }
          onRetry={() => slow(200)}
        />
        <ErrorState
          data-testid="on-retry-block"
          level={3}
          title="불러오지 못했습니다"
          onRetry={() => slow(200)}
        />
      </Section>
      <Section
        id="text"
        title="글 — 오버라이드 · 기본 글이 없는 코드 · 코드 없음"
      >
        <ErrorState
          data-testid="over"
          code={404}
          title="없는 상품입니다"
          description="판매가 끝났습니다."
        />
        <ErrorState data-testid="c401" code={401} />
        <ErrorState data-testid="bare" />
      </Section>
      <Section id="late" title="나중에 생긴 실패">
        <Button
          variant="outline"
          data-testid="late-on"
          onPress={() => setLate(true)}
        >
          조회 실패
        </Button>
        {late && (
          <ErrorState live data-testid="late" title="불러오지 못했습니다" />
        )}
      </Section>
      <Section id="long" title="긴 글">
        <ErrorState
          variant="page"
          code={500}
          data-testid="long-page"
          title={KO60}
          description={EN60}
          actions={
            <>
              <Button variant="outline">{copy.back.label}</Button>
              <Button>{KO60}</Button>
            </>
          }
        />
        <ErrorState
          data-testid="long-block"
          code={500}
          title={EN60}
          description={KO60}
          actions={<Button variant="outline">{EN60}</Button>}
        />
      </Section>
    </>
  )
}
