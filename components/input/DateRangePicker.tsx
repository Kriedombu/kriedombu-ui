"use client"

// 18-2 범위 한 칸(DateRangePicker) — 필터 바 · 툴바에서 기간 하나를 버튼 한 칸으로. 버튼 → 창[미리 정한 범위 · 시작 · 종료 입력 · 범위 달력] + 취소 · 적용
// 근거: Polaris 날짜 범위 패턴(버튼 하나 → 목록 · 입력 · 달력 두 달 + 취소 · 적용 — 좁으면 목록은 선택 필드 · 달력 한 달) · Ant RangePicker presets ·
// Carbon · HeroUI · SEED(달력 하나에서 범위) · APG 날짜 고르기 창(버튼 이름에 고른 날짜 · Esc면 버튼으로 포커스)
// 겉은 필터 버튼(36 FilterPick)과 같은 점선 버튼 — 값이 있으면 버튼 안 작은 칸에 미리 정한 범위 이름이나 「2026.11.25 - 2026.11.30」
import { today, type CalendarDate } from "@internationalized/date"
import { ListBox, Popover as HeroPopover, RangeCalendar } from "@heroui/react"
import { CalendarRange } from "lucide-react"
import { useContext, useState, useSyncExternalStore, type Context } from "react"
import { RangeCalendarStateContext } from "react-aria-components"

import { useTimeZone } from "../behavior/aria-router.tsx"
import { useReady } from "../behavior/use-ready.ts"
import { Button } from "../button/Button.tsx"
import { OptionLine } from "../choice/select-base.tsx"
import { Select } from "../choice/Select.tsx"
import { useControlled } from "../choice/use-controlled.ts"
import { useCopy } from "../copy/copy-context.tsx"
import { domProps, type DomProps } from "../core/dom-props.ts"
import { SrGap } from "../core/sr-gap.tsx"
import { useScopeAttrs } from "../core/scope.tsx"
import { PopoverDialogScope } from "../overlay/popover-dialog-scope.tsx"
import { dateRangeText, readDate } from "./date-text.ts"
import { dayCell, WeekKeys } from "./DateField.tsx"
import { DateRange, type DateRangeValue } from "./DateRange.tsx"

/** 미리 정한 범위 — 「최근 7일」처럼 이름 + 기간(앱이 오늘에서 계산해 준다) */
export type DateRangePreset = { label: string; value: DateRangeValue }

export type DateRangePickerProps = DomProps & {
  /** 버튼 글 · 창 이름 · 입력 그룹 이름(「기간」) */
  label: string
  /** 적용한 기간 — 빈 쪽은 "". 둘 다 비면 고르지 않음 */
  value?: DateRangeValue
  defaultValue?: DateRangeValue
  /** 적용 · 해제할 때만(창 안에서 고르는 동안은 부르지 않음) · 같은 값이면 부르지 않음 */
  onChange?: (v: DateRangeValue) => void
  /** 미리 정한 범위(위에서 아래로 짧은 것부터 — Polaris). 없으면 입력과 달력만 */
  presets?: readonly DateRangePreset[]
  /** 고를 수 있는 기간 — 달력에서 그 밖은 못 누르고, 친 날짜는 떠날 때 오류 */
  minValue?: string
  maxValue?: string
  /** 폼 이름 — 적용한 기간을 {name}From · {name}To 숨은 필드로(GET 폼) */
  name?: string
  form?: string
  isDisabled?: boolean
}

const EMPTY: DateRangeValue = { from: "", to: "" }
/** 창 안 배치 — 넓으면 목록 옆 · 달력 두 달, 좁으면 위에 선택 필드 · 달력 한 달(Polaris mdDown) */
const WIDE = "(min-width: 800px)"
const same = (a: DateRangeValue, b: DateRangeValue) =>
  a.from === b.from && a.to === b.to

type FocusState = {
  focusedDate: CalendarDate
  setFocusedDate: (d: CalendarDate) => void
} | null
const RANGE_STATE = RangeCalendarStateContext as unknown as Context<FocusState>

/** 달 제목 「2026년 12월」 — 보이는 첫 달에서 offset만큼(읽는 제목은 react-aria의 숨은 제목) */
function MonthTitle({ offset }: { offset: number }) {
  const state = useContext(RangeCalendarStateContext)
  const copy = useCopy().date
  if (!state) return null
  const d = state.visibleRange.start.add({ months: offset })
  return (
    <span
      className="kui-calendar-title kui-range-month-title"
      aria-hidden="true"
    >
      {copy.month(d.year, d.month)}
    </span>
  )
}

function useWide() {
  return useSyncExternalStore(
    (cb) => {
      const m = matchMedia(WIDE)
      m.addEventListener("change", cb)
      return () => m.removeEventListener("change", cb)
    },
    () => matchMedia(WIDE).matches,
    () => true
  )
}

export function DateRangePicker({
  label,
  value,
  defaultValue = EMPTY,
  onChange,
  presets = [],
  minValue,
  maxValue,
  name,
  form,
  isDisabled = false,
  ...rest
}: DateRangePickerProps) {
  const copy = useCopy()
  const scope = useScopeAttrs()
  const ready = useReady()
  const zone = useTimeZone()
  const wide = useWide()
  const [isOpen, setOpen] = useState(false)
  const [applied, setApplied] = useControlled(value, defaultValue, onChange)
  const [draft, setDraft] = useState(applied)
  const [error, setError] = useState("")
  const [now, setNow] = useState<CalendarDate | null>(null)
  const [focused, setFocused] = useState<CalendarDate | null>(null)

  const hasValue = Boolean(applied.from || applied.to)
  const appliedPreset = presets.find((p) => same(p.value, applied))
  const shown = appliedPreset?.label ?? dateRangeText(applied.from, applied.to)
  const draftPreset = presets.findIndex((p) => same(p.value, draft))
  const start = readDate(draft.from)
  const end = readDate(draft.to)
  const cal = start && end && start.compare(end) <= 0 ? { start, end } : null

  const open = (next: boolean) => {
    if (next) {
      const t = today(zone)
      setDraft(applied)
      setError("")
      setNow(t)
      setFocused(readDate(applied.from) ?? t)
    }
    setOpen(next)
  }
  /** 창 안에서 고름 — 달력은 시작 날의 달로 */
  const take = (v: DateRangeValue) => {
    setDraft(v)
    setError("")
    const d = readDate(v.from)
    if (d) setFocused(d)
  }
  const apply = () => {
    if (Boolean(draft.from) !== Boolean(draft.to))
      return setError(copy.dateRange.incomplete)
    if (draft.from && draft.to && draft.from > draft.to)
      return setError(copy.dateRange.reversed)
    setOpen(false)
    setApplied(draft.from ? draft : EMPTY)
  }
  const clear = () => {
    setOpen(false)
    setApplied(EMPTY)
  }

  const presetList =
    presets.length > 0 &&
    (wide ? (
      <ListBox
        aria-label={copy.dateRange.presets}
        data-slot="date-range-presets"
        className="kui-list kui-range-presets"
        selectionMode="single"
        // react-aria 기본은 Esc가 고른 것을 지운다 — 창만 닫히게(FilterPick과 같음)
        escapeKeyBehavior="none"
        // 열면 고른 범위(없으면 첫 항목)에 포커스
        autoFocus
        selectedKeys={draftPreset >= 0 ? [String(draftPreset)] : []}
        onSelectionChange={(keys) => {
          if (keys === "all") return
          const k = [...keys][0]
          // 고른 것을 다시 누르면 react-aria가 선택을 푼다 — 그대로 둔다
          if (k != null) take(presets[Number(k)].value)
        }}
      >
        {presets.map((p, i) => (
          <OptionLine key={i} value={String(i)} text={p.label}>
            {p.label}
          </OptionLine>
        ))}
      </ListBox>
    ) : (
      <Select
        data-range="presets"
        label={copy.dateRange.presets}
        options={presets.map((p, i) => ({ value: String(i), label: p.label }))}
        value={draftPreset >= 0 ? String(draftPreset) : null}
        onChange={(v) => v !== null && take(presets[Number(v)].value)}
      />
    ))

  return (
    <>
      <HeroPopover isOpen={isOpen} onOpenChange={open}>
        <Button
          {...domProps(rest, "date-range-picker")}
          data-picked={hasValue ? "" : undefined}
          variant="outline"
          startIcon={<CalendarRange />}
          isDisabled={isDisabled || !ready}
        >
          <span className="kui-filter-pick-in">
            <span className="kui-filter-pick-name">{label}</span>
            {hasValue && (
              <>
                <span className="kui-filter-pick-bar" aria-hidden="true" />
                <SrGap />
                <span className="kui-filter-pick-value">{shown}</span>
              </>
            )}
          </span>
        </Button>
        <PopoverDialogScope>
          <HeroPopover.Content
            {...scope}
            data-slot="date-range-picker-panel"
            placement="bottom start"
            className="kui-popover kui-range-panel"
          >
            <HeroPopover.Dialog
              aria-label={label}
              className="kui-range-dialog"
              data-wide={wide ? "" : undefined}
              data-list={wide && presets.length > 0 ? "" : undefined}
            >
              {presetList}
              <div className="kui-range-main">
                <DateRange
                  label={label}
                  value={draft}
                  onChange={take}
                  minValue={minValue}
                  maxValue={maxValue}
                  errorMessage={error || undefined}
                />
                {now && (
                  <RangeCalendar
                    aria-label={label}
                    className="kui-calendar kui-range-calendar"
                    value={cal}
                    onChange={(r) =>
                      r &&
                      take({ from: r.start.toString(), to: r.end.toString() })
                    }
                    focusedValue={focused ?? now}
                    onFocusChange={setFocused}
                    minValue={readDate(minValue) ?? undefined}
                    maxValue={readDate(maxValue) ?? undefined}
                    visibleDuration={{ months: wide ? 2 : 1 }}
                  >
                    {/* 바뀐 달을 읽는 제목(react-aria 라이브 영역)은 숨기고, 보이는 제목은 달마다 */}
                    <RangeCalendar.Heading className="kui-sr-only" />
                    <WeekKeys state={RANGE_STATE}>
                      <div className="kui-range-months">
                        {(wide ? [0, 1] : [0]).map((m, i, all) => (
                          <div key={m} className="kui-range-month">
                            <div className="kui-range-month-head">
                              {i === 0 && (
                                <RangeCalendar.NavButton
                                  slot="previous"
                                  className="kui-calendar-nav"
                                />
                              )}
                              <MonthTitle offset={m} />
                              {i === all.length - 1 && (
                                <RangeCalendar.NavButton
                                  slot="next"
                                  className="kui-calendar-nav"
                                />
                              )}
                            </div>
                            <RangeCalendar.Grid
                              offset={m ? { months: m } : undefined}
                            >
                              <RangeCalendar.GridHeader>
                                {(d) => (
                                  <RangeCalendar.HeaderCell className="kui-calendar-day">
                                    {d}
                                  </RangeCalendar.HeaderCell>
                                )}
                              </RangeCalendar.GridHeader>
                              <RangeCalendar.GridBody>
                                {(d) => (
                                  <RangeCalendar.Cell
                                    date={d}
                                    className="kui-calendar-cell kui-range-cell"
                                    render={dayCell(d, now, copy.date.today)}
                                  />
                                )}
                              </RangeCalendar.GridBody>
                            </RangeCalendar.Grid>
                          </div>
                        ))}
                      </div>
                    </WeekKeys>
                  </RangeCalendar>
                )}
              </div>
              <div className="kui-range-actions">
                {hasValue && (
                  <span className="kui-range-clear">
                    <Button variant="text" data-range="clear" onPress={clear}>
                      {copy.filter.clearOne(label)}
                    </Button>
                  </span>
                )}
                <Button
                  variant="outline"
                  data-range="cancel"
                  onPress={() => setOpen(false)}
                >
                  {copy.action.cancel}
                </Button>
                <Button data-range="apply" onPress={apply}>
                  {copy.dateRange.apply}
                </Button>
              </div>
            </HeroPopover.Dialog>
          </HeroPopover.Content>
        </PopoverDialogScope>
      </HeroPopover>
      {name && (
        <>
          <input
            type="hidden"
            name={`${name}From`}
            form={form}
            value={applied.from}
          />
          <input
            type="hidden"
            name={`${name}To`}
            form={form}
            value={applied.to}
          />
        </>
      )}
    </>
  )
}
