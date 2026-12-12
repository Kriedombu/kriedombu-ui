// 99 축 막대 — 축마다 이름 + 가로 막대(accent) + 값 + 양 끝 이름. 포커스 · 툴팁 없음(99와 같음 · 05 40-36). 서버 컴포넌트에서도 쓴다
// 색 · 글 크기 · 그리드는 97의 값 · 값 텍스트가 막대 옆에 있어 색만으로 뜻을 전하지 않는다
import type { CSSProperties } from "react"

import { domProps, type DomProps } from "../core/dom-props.ts"
import { SrGap } from "../core/sr-gap.tsx"

export type AxisBarDatum = {
  label: string
  /** 0-1 */
  value: number
  /** 양 끝 이름 */
  start: string
  end: string
}

export type AxisBarsProps = DomProps & {
  data: readonly AxisBarDatum[]
  /** 그래프 이름 */
  label: string
  formatValue?: (v: number) => string
}

const clamp = (v: number) =>
  Number.isFinite(v) ? Math.max(0, Math.min(1, v)) : 0

export function AxisBars({
  data,
  label,
  formatValue = (v) => String(Math.round(v * 100)),
  ...rest
}: AxisBarsProps) {
  return (
    <ul
      {...domProps(rest, "axis-bars")}
      aria-label={label}
      className="kui-axis-bars"
    >
      {data.map((d, i) => {
        const v = clamp(d.value)
        return (
          <li key={`${d.label}-${i}`} className="kui-axis-row">
            <span className="kui-axis-name">{d.label}</span>
            <SrGap />
            <span className="kui-axis-value">{formatValue(v)}</span>
            <SrGap />
            <span
              className="kui-axis-track"
              aria-hidden="true"
              style={{ "--_v": v } as CSSProperties}
            >
              <span className="kui-axis-fill" />
            </span>
            <span className="kui-axis-ends">
              <span>{d.start}</span>
              <SrGap />
              <span>{d.end}</span>
            </span>
          </li>
        )
      })}
    </ul>
  )
}
