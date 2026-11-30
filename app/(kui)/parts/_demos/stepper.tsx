"use client"

import { useState } from "react"
import { Button, Stepper, type Step } from "kriedombu-ui"

import { EN60, KO60, Section } from "./_section"

const FIVE: Step[] = [
  { id: "agree", label: "동의", state: "done", href: "/parts/stepper?s=1" },
  {
    id: "who",
    label: "신청자 정보",
    state: "done",
    href: "/parts/stepper?s=2",
  },
  { id: "when", label: "대관 유형과 일정", state: "now" },
  { id: "project", label: "프로젝트", state: "todo" },
  { id: "send", label: "제출", state: "todo" },
]
const ERR: Step[] = [
  { id: "docs", label: "서류", state: "done", href: "/parts/stepper?e=1" },
  { id: "check", label: "검토", state: "error", href: "/parts/stepper?e=2" },
  { id: "match", label: "대조", state: "todo" },
  { id: "fix", label: "정정", state: "todo" },
]

export default function StepperDemo() {
  const [at, setAt] = useState(2)
  const moving: Step[] = FIVE.map((s, i) => ({
    id: s.id,
    label: s.label,
    state: i < at ? "done" : i === at ? "now" : "todo",
  }))
  return (
    <>
      <Section id="basic" title="완료 · 지금 · 아직">
        <Stepper data-testid="basic" steps={FIVE} />
      </Section>
      <Section id="error" title="확인 필요">
        <Stepper data-testid="error" label="서류 진행" steps={ERR} />
        <Stepper
          data-testid="current-error"
          label="지금 단계에 오류"
          steps={[
            { id: "a", label: "서류", state: "done" },
            { id: "b", label: "검토", state: "error", isCurrent: true },
            { id: "c", label: "대조", state: "todo" },
          ]}
        />
        <Stepper
          data-testid="no-now"
          label="지금 단계 없음"
          steps={[
            { id: "a", label: "서류", state: "done" },
            { id: "b", label: "검토", state: "todo" },
          ]}
        />
        <Stepper
          data-testid="two-now"
          label="지금 단계 둘"
          steps={[
            { id: "a", label: "서류", state: "now" },
            { id: "b", label: "검토", state: "now" },
          ]}
        />
      </Section>
      <Section id="narrow" title="부모 328 · 다섯 단계">
        <div data-testid="w328" style={{ width: "min(328px, 100%)" }}>
          <Stepper data-testid="narrow" label="좁은 진행 단계" steps={FIVE} />
          <Stepper
            data-testid="narrow-long"
            label="긴 이름 진행 단계"
            steps={[
              ...FIVE.slice(0, 3),
              {
                id: "project",
                label: "프로젝트 소개와 첨부 서류",
                state: "todo",
              },
              { id: "send", label: "제출과 결과 확인", state: "todo" },
            ]}
          />
        </div>
      </Section>
      <Section
        id="move"
        title="지금 단계가 옮겨 감 — 막대가 늘고 줆 0.3초(W2 D2 79)"
      >
        <Stepper data-testid="move" label="옮기는 진행 단계" steps={moving} />
        <div className="demo-row">
          <Button
            variant="outline"
            data-testid="prev"
            onPress={() => setAt((v) => Math.max(v - 1, 0))}
          >
            이전 단계
          </Button>
          <Button
            variant="outline"
            data-testid="next"
            onPress={() => setAt((v) => Math.min(v + 1, 4))}
          >
            다음 단계
          </Button>
        </div>
      </Section>
      <Section id="long" title="긴 이름">
        <Stepper
          label="긴 이름 단계"
          steps={[
            { id: "a", label: KO60, state: "done" },
            { id: "b", label: EN60, state: "now" },
            { id: "c", label: KO60, state: "todo" },
          ]}
        />
      </Section>
    </>
  )
}
