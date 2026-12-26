"use client"

// 73 미터 — 대런 웹 meter-bar.tsx. react-aria는 role="meter progressbar" 두 낱말을 주는데 axe가 역할 없음으로 보고
// role 하나만 남긴다. 역할 · 값은 바(Track)에 — 라벨이 역할 안이면 NVDA가 읽지 않는다(bar-role.ts)
import { Label, Meter as HeroMeter } from "@heroui/react"

import { domProps, type DomProps } from "../core/dom-props.ts"
import { withoutRole } from "./bar-role.ts"

export type MeterProps = DomProps & {
  /** 이름 — 바의 읽는 이름. hideLabel이면 보이지 않고 읽기만 */
  label: string
  value: number
  maxValue?: number
  /** 값 텍스트(「7 / 30명」) — 기본 퍼센트 */
  valueLabel?: string
  /** 한도에 가까움 · 넘음 — 색만으로 알리지 않게 valueLabel을 함께 */
  tone?: "default" | "warning" | "danger"
  hideLabel?: boolean
  /** 바 높이 — sm은 4(ProgressBar sm과 같음 · 표 셀처럼 좁은 자리) */
  size?: "md" | "sm"
  /** 놓는 꼴 — stack은 이름 · 값 줄 아래 바, inline은 한 줄(이름 왼쪽 · 바가 남은 너비 · 값 오른쪽 · 세로 가운데 — 표 셀 안. Carbon progress bar inline) */
  layout?: "stack" | "inline"
}

export function Meter({
  label,
  value,
  maxValue = 100,
  valueLabel,
  tone = "default",
  hideLabel = false,
  size = "md",
  layout = "stack",
  ...rest
}: MeterProps) {
  if (
    process.env.NODE_ENV !== "production" &&
    tone !== "default" &&
    !valueLabel
  )
    console.warn("Meter: tone을 주면 valueLabel로 뜻을 함께 적으십시오.")
  return (
    <HeroMeter
      {...domProps(rest, "meter")}
      data-tone={tone}
      data-size={size}
      data-layout={layout}
      className="kui-progress kui-meter"
      value={value}
      maxValue={maxValue}
      valueLabel={valueLabel}
      render={(p) => <div {...withoutRole(p)} />}
    >
      {({ valueText }) => (
        <>
          <Label className={hideLabel ? "kui-sr-only" : "kui-progress-label"}>
            {label}
          </Label>
          {/* 값 텍스트는 바가 읽는다 — 두 번 듣지 않게 */}
          <HeroMeter.Output aria-hidden="true" className="kui-progress-value" />
          <HeroMeter.Track
            role="meter"
            aria-label={label}
            aria-valuemin={0}
            aria-valuemax={maxValue}
            aria-valuenow={Math.min(Math.max(value, 0), maxValue)}
            aria-valuetext={valueText}
            className="kui-progress-track"
          >
            <HeroMeter.Fill className="kui-progress-fill" />
          </HeroMeter.Track>
        </>
      )}
    </HeroMeter>
  )
}
