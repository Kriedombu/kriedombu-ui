"use client"

// 73 정도 막대 — 대런 웹 meter-bar.tsx. react-aria는 role="meter progressbar" 두 낱말을 주는데 axe가 역할 없음으로 보고
// aria-valuenow를 걸어 role 하나만 남긴다
import { Label, Meter as HeroMeter } from "@heroui/react"

import { domProps, type DomProps } from "../core/dom-props.ts"

export type MeterProps = DomProps & {
  label: string
  value: number
  maxValue?: number
  /** 값 글(「7 / 30명」) — 기본 퍼센트 */
  valueLabel?: string
  /** 한도에 가까움 · 넘음 — 색만으로 알리지 않게 valueLabel을 함께 */
  tone?: "default" | "warning" | "danger"
  hideLabel?: boolean
}

export function Meter({
  label,
  value,
  maxValue = 100,
  valueLabel,
  tone = "default",
  hideLabel = false,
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
      {...domProps(rest)}
      data-slot="meter"
      data-tone={tone}
      className="kui-progress kui-meter"
      value={value}
      maxValue={maxValue}
      valueLabel={valueLabel}
      render={(p) => (
        <div {...p} role="meter" aria-valuenow={p["aria-valuenow"]} />
      )}
    >
      <Label className={hideLabel ? "kui-sr-only" : "kui-progress-label"}>
        {label}
      </Label>
      <HeroMeter.Output className="kui-progress-value" />
      <HeroMeter.Track className="kui-progress-track">
        <HeroMeter.Fill className="kui-progress-fill" />
      </HeroMeter.Track>
    </HeroMeter>
  )
}
