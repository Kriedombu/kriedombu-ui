"use client"

// 72 진행 막대 · 오래 걸리는 일의 진행 글
import { Label, ProgressBar as HeroProgressBar } from "@heroui/react"
import { useState } from "react"

import { BusyDot } from "../button/BusyMark.tsx"
import { Button, type SpinnerPlacement } from "../button/Button.tsx"
import { useCopy } from "../copy/copy-context.tsx"
import { domProps, type DomProps } from "../core/dom-props.ts"

export type ProgressBarProps = DomProps & {
  /** 없으면 얼마나 걸릴지 모름 — 흐른다 */
  value?: number
  maxValue?: number
  /** 무엇의 진행인지 */
  label: string
  /** 기본 퍼센트 */
  valueText?: string
  hideLabel?: boolean
  /** sm은 줄 안(20)의 4 */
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
      {...domProps(rest)}
      data-slot="progress-bar"
      data-size={size}
      data-label={hideLabel ? "hidden" : undefined}
      className="kui-progress"
      value={value}
      maxValue={maxValue}
      valueLabel={valueText}
      isIndeterminate={value === undefined}
    >
      <Label className={hideLabel ? "kui-sr-only" : "kui-progress-label"}>
        {label}
      </Label>
      {!hideLabel && value !== undefined && (
        <HeroProgressBar.Output className="kui-progress-value" />
      )}
      <HeroProgressBar.Track className="kui-progress-track">
        <HeroProgressBar.Fill className="kui-progress-fill" />
      </HeroProgressBar.Track>
    </HeroProgressBar>
  )
}

export type BusyNoteProps = DomProps & {
  title: string
  /** 단계 글 — 바뀔 때만 읽힌다 */
  note?: string
  /** 지난 시간(초) — 초마다 읽지 않게 보이기만 한다 */
  elapsed?: number
  onAbort?: () => void
  /** 중단 단추의 「중단 중」 옆 도는 표시 자리(1 Button spinnerPlacement · W2 D2 1) */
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
    <div {...domProps(rest)} data-slot="busy-note" className="kui-busy-note">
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
