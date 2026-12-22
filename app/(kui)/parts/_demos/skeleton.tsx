"use client"

import { useState } from "react"
import {
  Button,
  EmptyState,
  ErrorState,
  Skeleton,
  SkeletonGroup,
  useCopy,
} from "kriedombu-ui"

import { Section } from "./_section"
import { TestOut } from "./_test-out"

type Phase = "wait" | "done" | "fail" | "fail-end" | "none"
const slow = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))

/** 조회 하나 — 끝나면 스켈레톤이 글 · 실패 · 없음으로 바뀐다 */
function Load() {
  const copy = useCopy()
  const [phase, setPhase] = useState<Phase>("wait")
  const [tries, setTries] = useState(0)
  return (
    <>
      <div className="demo-row">
        {(["wait", "done", "fail", "fail-end", "none"] as const).map((p) => (
          <Button
            key={p}
            variant="outline"
            data-testid={`to-${p}`}
            onPress={() => setPhase(p)}
          >
            {
              {
                wait: "기다림",
                done: "글이 옴",
                fail: "실패",
                "fail-end": "실패 — 화살표 뒤",
                none: "0건",
              }[p]
            }
          </Button>
        ))}
      </div>
      <div data-testid="load">
        {phase === "wait" && (
          <SkeletonGroup label={copy.skeleton.of("주문을")} data-testid="group">
            <Skeleton width="40%" />
            <Skeleton lines={2} />
          </SkeletonGroup>
        )}
        {phase === "done" && (
          <div
            style={{
              display: "grid",
              gap: "var(--kui-k)",
              minWidth: 0,
              fontSize: "var(--kui-b)",
              lineHeight: "var(--kui-b-lh)",
            }}
          >
            <p>OR-1124-03</p>
            <p>나란상사</p>
            <p>이중골 택배 박스 외 3건</p>
          </div>
        )}
        {(phase === "fail" || phase === "fail-end") && (
          // 다시 조회 — 데모는 0.8초 뒤 또 실패한다(연달아 누르면 쉬는 시간). 누른 동안 글과 화살표가 그대로 있고 화살표만 돈다(W2 D2 71)
          <ErrorState
            key={phase}
            live
            data-testid={phase}
            title="불러오지 못했습니다"
            retryIconPlacement={phase === "fail-end" ? "end" : "start"}
            onRetry={() => {
              setTries((n) => n + 1)
              return slow(800)
            }}
          />
        )}
        {phase === "none" && <EmptyState title="주문이 없습니다" />}
      </div>
      <p data-testid="after">스켈레톤 아래의 줄</p>
      <TestOut data-testid="tries">{tries}</TestOut>
    </>
  )
}

export default function SkeletonDemo() {
  return (
    <>
      <Section id="shapes" title="줄 · 네모 · 원">
        <div style={{ maxWidth: 360 }} className="demo-col">
          <Skeleton data-testid="line" />
          <Skeleton data-testid="half" width="40%" />
          <div style={{ width: 120, height: 80 }}>
            <Skeleton shape="box" data-testid="box" />
          </div>
          <Skeleton shape="circle" width="40px" data-testid="circle" />
        </div>
      </Section>
      <Section
        id="height"
        title="높이를 정하지 않은 칸의 네모 — height"
        note="네모는 감싼 칸의 높이를 채운다 — 칸에 높이가 없으면(카드 이미지 영역 · 목록 셀) height로 정한다"
      >
        <div style={{ maxWidth: 360 }} data-testid="box-free">
          <Skeleton shape="box" height="6.25rem" data-testid="box-h" />
        </div>
      </Section>
      <Section id="lines" title="줄 여럿">
        <div style={{ maxWidth: 360 }} className="demo-col">
          <Skeleton lines={1} data-testid="l-1" />
          <Skeleton lines={3} data-testid="l-3" />
          <Skeleton lines={100} data-testid="l-100" />
        </div>
      </Section>
      <Section id="sample" title="시안 71과 같은 줄 — 40% · 100% · 80%">
        <div style={{ maxWidth: 360 }}>
          <SkeletonGroup data-testid="sample-3">
            <Skeleton width="40%" />
            <Skeleton />
            <Skeleton width="80%" />
          </SkeletonGroup>
        </div>
      </Section>
      <Section id="load" title="조회 — 글이 와도 레이아웃 이동 0">
        <Load />
      </Section>
      <Section id="table" title="표의 스켈레톤 행">
        <div
          className="demo-scroll"
          data-scroll-x=""
          tabIndex={0}
          role="region"
          aria-label="주문 표 자리"
        >
          <table
            data-testid="table"
            aria-label="주문 불러오는 중"
            aria-busy="true"
            style={{ width: "100%" }}
          >
            <thead>
              <tr>
                <th>주문번호</th>
                <th>금액</th>
              </tr>
            </thead>
            <tbody>
              {[72, 56, 64].map((w) => (
                <tr key={w}>
                  <td>
                    <Skeleton width={`${w}%`} />
                  </td>
                  <td>
                    <Skeleton width="40%" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>
      <Section id="card" title="카드 그리드">
        <SkeletonGroup data-testid="cards">
          <div
            style={{
              display: "grid",
              gap: 16,
              gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))",
            }}
          >
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="demo-col">
                <div style={{ aspectRatio: 1 }}>
                  <Skeleton shape="box" />
                </div>
                <Skeleton width="75%" />
                <Skeleton width="50%" />
              </div>
            ))}
          </div>
        </SkeletonGroup>
      </Section>
    </>
  )
}
