// 매출r — 매출 칸(새 컴포넌트가 아니라 48 Panel + 큰 값 + 44 DetailList lined로 앱이 짠다 · 05 40-11 · 30-36)
// 구역 id는 글이 아니라 고정 이름(대런 page.tsx:23 — 빈칸이 든 id를 둘로 읽던 것)
import type { ReactNode } from "react"
import {
  Button,
  DetailList,
  EmptyValue,
  ErrorState,
  Panel,
  Skeleton,
  SkeletonGroup,
} from "kriedombu-ui"

import { Section } from "./_section"
import { SrGap } from "./_sr-gap"

type Sale = {
  net: ReactNode
  paid: ReactNode
  count: ReactNode
  back: ReactNode
}

function Block({
  id,
  title,
  sale,
  state = "ok",
}: {
  id: string
  title: string
  sale?: Sale
  state?: "ok" | "loading" | "error"
}) {
  let body: ReactNode
  if (state === "loading")
    body = (
      <SkeletonGroup label={`${title} 매출을 불러오는 중입니다`}>
        <Skeleton width="60%" />
        <Skeleton lines={2} />
      </SkeletonGroup>
    )
  else if (state === "error")
    body = (
      <ErrorState
        level={5}
        title={`${title} 매출을 불러오지 못했습니다`}
        actions={<Button variant="outline">다시 시도</Button>}
      />
    )
  else
    body = (
      <>
        <p
          className="m-0 text-[length:var(--kui-t)] leading-[var(--kui-t-lh)] font-semibold tabular-nums"
          data-testid={`${id}-net`}
          // 매출r 큰 값은 명세대로 600 — 앱이 구성한 글(05-사람 13)
          data-slot="demo-sales-figure"
        >
          {sale!.net}
          <SrGap />
          <span className="ms-1 text-[length:var(--kui-x)] leading-[var(--kui-x-lh)] font-normal text-[var(--muted)]">
            순매출
          </span>
        </p>
        <DetailList
          data-testid={`${id}-list`}
          items={[
            {
              label: "결제 합계",
              // 값이 컴포넌트(EmptyValue)일 수 있어 글 템플릿으로 잇지 않는다
              value: (
                <>
                  {sale!.paid} · {sale!.count}
                </>
              ),
            },
            { label: "환불", value: sale!.back },
          ]}
        />
      </>
    )
  return (
    <section
      aria-labelledby={id}
      className="grid min-w-0 content-start gap-2"
      data-testid={id}
    >
      {/* 「매출」 판(h3) 안의 칸이라 한 층 아래(결정 174 G6) */}
      <h4
        id={id}
        className="m-0 text-[length:var(--kui-x)] leading-[var(--kui-x-lh)] font-semibold"
      >
        {title}
      </h4>
      {body}
    </section>
  )
}

function Sales({
  id,
  today,
  month,
}: {
  id: string
  today: { sale?: Sale; state?: "ok" | "loading" | "error" }
  month: { sale?: Sale; state?: "ok" | "loading" | "error" }
}) {
  return (
    <Panel title="매출" data-testid={id}>
      <div className="@container">
        <div
          className="grid gap-[var(--kui-sec)] @min-[640px]:grid-cols-2"
          data-testid={`${id}-grid`}
        >
          <Block id={`${id}-today`} title="오늘" {...today} />
          <Block id={`${id}-month`} title="이번 달" {...month} />
        </div>
      </div>
    </Panel>
  )
}

const TODAY: Sale = {
  net: "1,284,500원",
  paid: "1,404,500원",
  count: "12건",
  back: "− 120,000원",
}
const MONTH: Sale = {
  net: "48,200,000,000원",
  paid: "120,000,000,000원",
  count: "1,204건",
  back: "0원",
}

export default function SalesDemo() {
  return (
    <>
      <Section id="sales" title="오늘 · 이번 달 — 큰 값 + 이름 - 값(왼쪽 정렬)">
        <Sales id="sales" today={{ sale: TODAY }} month={{ sale: MONTH }} />
      </Section>
      <Section id="unknown" title="0원 · 모르는 값">
        <Sales
          id="zero"
          today={{
            sale: { net: "0원", paid: "0원", count: "0건", back: "0원" },
          }}
          // 모르는 값은 EmptyValue — 「—」만 두면 스크린 리더가 홀로 선 줄표로 읽는다(결정 183 · NVDA 3차 sales 27 · 29)
          month={{
            sale: {
              net: <EmptyValue />,
              paid: <EmptyValue />,
              count: <EmptyValue />,
              back: <EmptyValue />,
            },
          }}
        />
      </Section>
      <Section
        id="states"
        title="불러오는 중 · 한 섹션만 실패(섹션마다 — 05 30-36)"
      >
        <div className="demo-col">
          <Sales
            id="loading"
            today={{ state: "loading" }}
            month={{ state: "loading" }}
          />
          <Sales
            id="partial"
            today={{ sale: TODAY }}
            month={{ state: "error" }}
          />
        </div>
      </Section>
      {/* 판 안쪽 너비 640 = 판 666(촘촘 여백 12 × 2 + 선 1 × 2) */}
      <Section id="narrow" title="패널 안쪽 640 · 639 · 360">
        <div
          className="demo-scroll"
          data-scroll-x=""
          role="region"
          aria-label="패널 안쪽 640 · 639 · 360"
          tabIndex={0}
        >
          {[666, 665, 360].map((w) => (
            <div key={w} className="demo-box" style={{ width: w }}>
              <Sales
                id={`w-${w}`}
                today={{ sale: TODAY }}
                month={{ sale: MONTH }}
              />
            </div>
          ))}
        </div>
      </Section>
    </>
  )
}
