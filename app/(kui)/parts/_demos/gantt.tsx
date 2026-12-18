import {
  ChartFrame,
  EmptyState,
  Gantt,
  dateText,
  type GanttRow,
} from "kriedombu-ui"

import { KO60, Section } from "./_section"

/** 기준 날 — 글이 날마다 바뀌지 않게 고정(컴포넌트는 시계를 보지 않는다) */
const TODAY = "2026-12-07"
/** 보이는 글은 패키지 짧은 형식 「12.01」(다른 해만 「2027.01.04」) */
const at = (iso: string) => ({
  dateTime: iso,
  text: dateText(iso, { style: "short", today: TODAY }),
})
const row = (
  id: string,
  label: string,
  start: string,
  end: string,
  more: Partial<GanttRow> = {}
): GanttRow => ({ id, label, start: at(start), end: at(end), ...more })

/** 2주 — 일 단위(진행 · 뜻 있는 색 · 하루짜리) */
const SPRINT: GanttRow[] = [
  row("plan", "기획", "2026-12-01", "2026-12-03", { progress: 100 }),
  row("design", "디자인", "2026-12-03", "2026-12-08", { progress: 60 }),
  row("build", "개발", "2026-12-07", "2026-12-12", {
    progress: 20,
    tone: "warning",
  }),
  row("review", "검수", "2026-12-13", "2026-12-13"),
  row("open", "공개", "2026-12-14", "2026-12-14", { tone: "success" }),
]
/** 석 달 — 주 단위(진행 없음 → 진행 열 없음) */
const QUARTER: GanttRow[] = [
  row("lease", "임대 계약", "2026-10-05", "2026-10-23"),
  row("permit", "인허가", "2026-10-19", "2026-11-27"),
  row("fitout", "인테리어 공사", "2026-11-16", "2026-12-25"),
  row("move", "입주", "2026-12-28", "2027-01-08"),
]
/** 한 해 — 달 단위 · 기간(from · to) 밖으로 나가는 작업 · 기간 밖 작업 */
const YEAR: GanttRow[] = [
  row("prev", "지난해부터 이어진 일", "2025-11-10", "2026-02-20", {
    progress: 90,
  }),
  row("h1", "상반기 출시", "2026-02-01", "2026-06-30", { progress: 45 }),
  row("h2", "하반기 출시", "2026-07-01", "2027-01-31", { progress: 0 }),
  row("out", "다음 해 일(기간 밖)", "2027-03-01", "2027-03-31"),
]

export default function GanttDemo() {
  return (
    <>
      <Section id="day" title="일 단위(기간 31일까지) — 진행 · 색 · 하루짜리">
        <div data-testid="gantt-day">
          <ChartFrame
            title="12월 출시 일정"
            summary="다섯 작업, 12.01부터 12.14까지입니다. 개발이 20%로 늦습니다."
          >
            <Gantt rows={SPRINT} />
          </ChartFrame>
        </div>
      </Section>
      <Section
        id="week"
        title="주 단위(182일까지) — 진행 없음 · 눈금은 월요일 · 해가 바뀜"
      >
        <div data-testid="gantt-week">
          <ChartFrame
            title="이전 일정"
            summary="네 단계, 10.05부터 2027.01.08까지입니다."
          >
            <Gantt rows={QUARTER} />
          </ChartFrame>
        </div>
      </Section>
      <Section id="month" title="달 단위 — from · to로 기간을 정함(밖은 잘림)">
        <div data-testid="gantt-month">
          <ChartFrame
            title="2026년 출시 계획"
            summary="2026년 한 해의 네 작업입니다. 다음 해 일은 기간 밖입니다."
          >
            <Gantt rows={YEAR} from="2026-01-01" to="2026-12-31" />
          </ChartFrame>
        </div>
      </Section>
      <Section id="narrow" title="좁은 부모(320) — 가로 스크롤 · 긴 작업 이름">
        <div data-testid="gantt-narrow" style={{ maxWidth: 320 }}>
          <ChartFrame title="좁은 일정" summary="좁으면 가로로 스크롤합니다.">
            <Gantt
              rows={[
                ...SPRINT.slice(0, 2),
                row("long", KO60, "2026-12-05", "2026-12-10"),
              ]}
            />
          </ChartFrame>
        </div>
      </Section>
      <Section id="empty" title="작업 없음 — ChartFrame empty">
        <div data-testid="gantt-empty">
          <ChartFrame
            title="빈 일정"
            summary="작업이 없습니다."
            empty={<EmptyState variant="line" title="등록된 작업이 없습니다" />}
          >
            <Gantt rows={[]} />
          </ChartFrame>
        </div>
      </Section>
    </>
  )
}
