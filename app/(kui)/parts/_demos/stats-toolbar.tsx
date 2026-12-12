"use client"

// 통계r — 단위 링크 · 기간 · 범위 글 · 내려받기 + 기간 직접 입력(새 컴포넌트가 아니라 38 · 31 · 17 · 2 · 48로 앱이 짠다)
// 기간은 36 필터 버튼(해제 없음 — clearable={false}). 높이는 세 밀도 모두 32(05 30-39 — data-height="chip")
// 원본: 대런 어드민 (admin)/stats/_components/stats-view.tsx:106-268 · 데모 복원-D.jsx:206-225 · 컴포넌트.css:420
import { useRef, useState } from "react"
import { useSearchParams } from "next/navigation"
import {
  Button,
  ButtonLink,
  DateField,
  FilterPick,
  Panel,
  StatusIcon,
  StatusTabs,
  notify,
} from "kriedombu-ui"
import { focusFirstError } from "kriedombu-ui/app"
import { useListQuery } from "kriedombu-ui/app/next"

import { Section } from "./_section"

const PATH = "/parts/stats-toolbar"
/** 오늘은 앱이 준 값(05 30-37) */
const TODAY = "2026-11-25"
const UNITS = [
  { key: "day", label: "일", periods: ["7", "30", "custom"], first: "7" },
  { key: "week", label: "주", periods: ["12", "26", "custom"], first: "12" },
  { key: "month", label: "월", periods: ["12", "24", "custom"], first: "12" },
]
const PERIOD_LABEL: Record<string, string> = {
  "7": "최근 7일",
  "30": "최근 30일",
  "12": "최근 12개",
  "24": "최근 24개",
  "26": "최근 26개",
  custom: "직접 입력",
}
const LIMIT = 92
const dot = (iso: string) => iso.replaceAll("-", ".")
const days = (a: string, b: string) =>
  (Date.parse(b) - Date.parse(a)) / 864e5 + 1

function Toolbar() {
  const sp = useSearchParams()
  const nav = useListQuery()
  const unit = UNITS.find((u) => u.key === sp.get("unit")) ?? UNITS[0]
  const period = sp.get("period") ?? unit.first
  const from = sp.get("from") ?? "2026-11-19"
  const to = sp.get("to") ?? TODAY
  const [open, setOpen] = useState(false)
  const [a, setA] = useState(from)
  const [b, setB] = useState(to)
  const [error, setError] = useState("")
  const periodRef = useRef<HTMLDivElement>(null)
  // 칸마다 감싼 자리 — 틀린 칸의 첫 구획에 포커스(105 focusFirstError — 컴포넌트 안쪽을 부르지 않는다)
  const startWrap = useRef<HTMLDivElement>(null)
  const endWrap = useRef<HTMLDivElement>(null)
  const back = () =>
    requestAnimationFrame(() =>
      periodRef.current?.querySelector<HTMLElement>("button")?.focus()
    )
  const close = () => {
    setOpen(false)
    setError("")
    back()
  }
  const apply = () => {
    // 차례: 시작 → 끝 → 앞뒤 → 오늘 → 한도(05 30-37). 포커스는 틀린 첫 칸
    const why = !a
      ? "시작일을 입력해 주십시오"
      : !b
        ? "종료일을 입력해 주십시오"
        : a > b
          ? "시작일이 종료일보다 늦습니다."
          : b > TODAY
            ? "종료일은 오늘까지 입력할 수 있습니다"
            : days(a, b) > LIMIT
              ? `기간은 ${LIMIT}일까지 입력할 수 있습니다`
              : ""
    if (why) {
      setError(why)
      const at = !a || a > b ? 0 : 1
      requestAnimationFrame(() =>
        focusFirstError((at ? endWrap : startWrap).current)
      )
      return
    }
    setError("")
    setOpen(false)
    nav.set({ period: "custom", from: a, to: b })
    back()
  }
  const range =
    period === "custom"
      ? `${dot(from)} - ${dot(to)}`
      : `${dot("2026-11-19")} - ${dot(TODAY)}`
  const csv = `/parts/stats-toolbar?csv=1&unit=${unit.key}&period=${period}`
  return (
    <div className="grid gap-[var(--kui-k)]">
      {/* 단위 링크(nav) · 기간 버튼 · 내려받기를 묶은 툴바 — 탐색 랜드마크 안에 탐색을 겹치지 않는다(결정 174 G6) */}
      <div
        role="group"
        aria-label="통계 도구"
        data-testid="toolbar"
        data-height="chip"
        className="flex flex-wrap items-center gap-2"
      >
        <StatusTabs
          data-testid="units"
          label="집계 단위"
          items={UNITS.map((u) => ({
            label: u.label,
            // 단위를 바꾸면 기간은 첫 값 — 첫 값은 주소에서 뺀다(stats-view.tsx:168-173)
            href: u.key === "day" ? PATH : `${PATH}?unit=${u.key}`,
            isCurrent: u.key === unit.key,
          }))}
        />
        <div ref={periodRef} data-testid="period">
          <FilterPick
            label="기간"
            clearable={false}
            options={unit.periods.map((p) => ({
              value: p,
              label: PERIOD_LABEL[p],
            }))}
            value={period}
            onChange={(v) => {
              if (v === "custom") {
                setOpen(true)
                return
              }
              nav.set({
                period: v === unit.first ? null : v,
                from: null,
                to: null,
              })
            }}
          />
        </div>
        <span
          data-testid="range"
          className="ms-auto text-[length:var(--kui-x)] leading-[var(--kui-x-lh)] text-[var(--muted)] tabular-nums"
        >
          {range}
        </span>
        <ButtonLink
          data-testid="csv"
          variant="outline"
          href={csv}
          download={() => `통계-${unit.key}-${period}.csv`}
          onStart={() => notify.info("CSV 내려받기를 시작했습니다")}
        >
          CSV 내려받기
        </ButtonLink>
      </div>
      {open && (
        <Panel title="기간 직접 입력" headingLevel={3} data-testid="custom">
          <form
            aria-label="기간 직접 입력"
            className="@container"
            noValidate
            onSubmit={(e) => {
              e.preventDefault()
              apply()
            }}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                e.preventDefault()
                close()
              }
            }}
          >
            <div className="flex flex-wrap items-end gap-[var(--kui-k)]">
              <div ref={startWrap} className="w-[176px] @max-[399px]:w-full">
                <DateField
                  label="시작일"
                  value={a}
                  onChange={setA}
                  aria-describedby={error ? "stats-error" : undefined}
                  isInvalid={Boolean(error)}
                />
              </div>
              <div ref={endWrap} className="w-[176px] @max-[399px]:w-full">
                <DateField
                  label="종료일"
                  value={b}
                  onChange={setB}
                  aria-describedby={error ? "stats-error" : undefined}
                  isInvalid={Boolean(error)}
                />
              </div>
              <Button type="submit" data-testid="apply">
                적용
              </Button>
              <Button variant="outline" data-testid="close" onPress={close}>
                닫기
              </Button>
            </div>
            <p
              id="stats-error"
              role="alert"
              className="m-0 mt-2 flex items-center gap-1 text-[length:var(--kui-x)] text-[var(--danger-soft-foreground)]"
            >
              {error && (
                <>
                  <StatusIcon kind="danger" size={14} />
                  {error}
                </>
              )}
            </p>
          </form>
        </Panel>
      )}
    </div>
  )
}

export default function StatsToolbarDemo() {
  return (
    <Section id="stats" title="단위 링크 · 기간 · 범위 · CSV · 직접 입력">
      <Toolbar />
    </Section>
  )
}
