"use client"

import { useState } from "react"
import {
  BackButton,
  Button,
  ButtonLink,
  ErrorState,
  RetryButton,
  useCopy,
} from "kriedombu-ui"

import { EN60, KO60, Section } from "./_section"

const slow = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))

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
        <output data-testid="tries">{tries}</output>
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
      <Section id="text" title="글 — 덮음 · 기본 글이 없는 코드 · 코드 없음">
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
