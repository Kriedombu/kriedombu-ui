"use client"

// 72 진행 바 · 오래 걸리는 일의 진행 글
import { Label, ProgressBar as HeroProgressBar } from "@heroui/react"
import { useState } from "react"

import { BusyDot } from "../button/BusyMark.tsx"
import { Button, type SpinnerPlacement } from "../button/Button.tsx"
import { useCopy } from "../copy/copy-context.tsx"
import { domProps, type DomProps } from "../core/dom-props.ts"
import { withoutRole } from "./bar-role.ts"

export type ProgressBarProps = DomProps & {
  /** 없으면 얼마나 걸릴지 모름 — 흐른다 */
  value?: number
  maxValue?: number
  /** 무엇의 진행인지 */
  label: string
  /** 기본 퍼센트 */
  valueText?: string
  hideLabel?: boolean
  /** sm은 행 안(20)의 4 */
  size?: "md" | "sm"
}

export function ProgressBar({
  value,
  maxValue = 100,
  label,
  valueText,
  hideLabel = false,
  size = "md",
  ...rest
}: ProgressBarProps) {
  return (
    <HeroProgressBar
      {...domProps(rest, "progress-bar")}
      data-size={size}
      data-label={hideLabel ? "hidden" : undefined}
      className="kui-progress"
      value={value}
      maxValue={maxValue}
      valueLabel={valueText}
      isIndeterminate={value === undefined}
      // 역할 · 값은 바(Track)에 — 라벨이 역할 안이면 NVDA가 읽지 않는다(bar-role.ts)
      render={(p) => <div {...withoutRole(p)} />}
      data-indeterminate={value === undefined || undefined}
    >
      {({ valueText: said }) => (
        <>
          <Label className={hideLabel ? "kui-sr-only" : "kui-progress-label"}>
            {label}
          </Label>
          {!hideLabel && value !== undefined && (
            // 값 텍스트는 바가 읽는다 — 두 번 듣지 않게
            <HeroProgressBar.Output
              aria-hidden="true"
              className="kui-progress-value"
            />
          )}
          <HeroProgressBar.Track
            role="progressbar"
            aria-label={label}
            {...(value === undefined
              ? {}
              : {
                  "aria-valuemin": 0,
                  "aria-valuemax": maxValue,
                  "aria-valuenow": Math.min(Math.max(value, 0), maxValue),
                  "aria-valuetext": said,
                })}
            className="kui-progress-track"
          >
            <HeroProgressBar.Fill className="kui-progress-fill" />
          </HeroProgressBar.Track>
        </>
      )}
    </HeroProgressBar>
  )
}

export type BusyNoteProps = DomProps & {
  /** 진행 중인 일의 글 — 점 아이콘과 함께, 상태 영역(role="status") 안 */
  title: string
  /** 단계 글 — 바뀔 때만 읽힌다 */
  note?: string
  /** 지난 시간(초) — 초마다 읽지 않게 보이기만 한다 */
  elapsed?: number
  onAbort?: () => void
  /** 중단 버튼의 「중단 중」 옆 스피너 위치(1 Button spinnerPlacement) */
  spinnerPlacement?: SpinnerPlacement
}

export function BusyNote({
  title,
  note,
  elapsed,
  onAbort,
  spinnerPlacement,
  ...rest
}: BusyNoteProps) {
  const copy = useCopy().busyNote
  const [isAborting, setAborting] = useState(false)
  return (
    <div {...domProps(rest, "busy-note")} className="kui-busy-note">
      <div role="status" aria-atomic="false" className="kui-busy-note-text">
        <p className="kui-busy-note-title">
          <BusyDot />
          <span>{title}</span>
        </p>
        {(note || elapsed !== undefined) && (
          <p className="kui-busy-note-note">
            {note && <span>{note}</span>}
            {elapsed !== undefined && (
              <span aria-hidden="true" className="kui-busy-note-time">
                {note && " · "}
                {copy.elapsed(elapsed)}
              </span>
            )}
          </p>
        )}
      </div>
      {onAbort && (
        <Button
          variant="outline"
          isPending={isAborting}
          pendingLabel={copy.aborting}
          showPendingLabel
          spinnerPlacement={spinnerPlacement}
          onPress={() => {
            setAborting(true)
            onAbort()
          }}
        >
          {copy.abort}
        </Button>
      )}
    </div>
  )
}
