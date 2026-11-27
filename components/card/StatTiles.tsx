"use client"

// 52 StatTiles — 숫자 타일(명세 40의 52 · 05 40-10 · 40-11 · 40-15)
// 링크가 있으면 한 판을 칸으로 나눈 링크 타일, 없으면 읽는 판 묶음. 원본: 대런 어드민 components/kit/stat-tiles.tsx:37-97
import type { ReactNode } from "react"

import { AppLink } from "../behavior/aria-router.tsx"
import { useCopy } from "../copy/copy-context.tsx"
import { domProps, type DomProps } from "../core/dom-props.ts"
import { StatusBadge, type StatusTone } from "../status/StatusBadge.tsx"
import { PanelFrame } from "./Panel.tsx"

export type StatTile = {
  id: string
  label: string
  /** null이면 「—」 */
  value: number | null
  /** 기본 「건」 */
  unit?: string
  hint?: ReactNode
  href?: string
  /** 이름 배지의 뜻(69) */
  tone?: StatusTone
}

export type StatTilesProps = DomProps & {
  /** 목록 이름(「상태별 건수」) */
  label: string
  tiles: readonly StatTile[]
  /** 있으면 칸마다 「전체의 n%」(반올림) — 0이면 적지 않음 · 넘으면 넘는 값 그대로(05 40-10) */
  total?: number
  formatValue?: (n: number) => string
}

const comma = (n: number) => n.toLocaleString("ko-KR")

export function StatTiles({
  label,
  tiles,
  total,
  formatValue = comma,
  ...rest
}: StatTilesProps) {
  const copy = useCopy()
  if (!tiles.length) return null
  const body = (t: StatTile, badge: boolean) => {
    const share =
      total && t.value !== null
        ? copy.stat.share(Math.round((t.value / total) * 100))
        : null
    return (
      <>
        {badge ? (
          <StatusBadge tone={t.tone} icon={null}>
            {t.label}
          </StatusBadge>
        ) : (
          <span className="kui-stat-label">{t.label}</span>
        )}
        {/* 칸의 읽는 이름이 이어 붙지 않게 사이 빈칸(보이지 않음) */}{" "}
        <span className="kui-stat-value">
          {t.value === null ? copy.emptyValue : formatValue(t.value)}
          {t.value !== null && (
            <span className="kui-stat-unit">{t.unit ?? copy.stat.unit}</span>
          )}
        </span>
        {t.hint && (
          <>
            {" "}
            <span className="kui-stat-note">{t.hint}</span>
          </>
        )}
        {share && (
          <>
            {" "}
            <span className="kui-stat-note">{share}</span>
          </>
        )}
      </>
    )
  }
  // 링크 칸이 하나도 없으면 읽는 판 묶음
  if (!tiles.some((t) => t.href))
    return (
      <div {...domProps(rest)} data-slot="stat-tiles" data-kind="read">
        <ul className="kui-stat-read" aria-label={label}>
          {tiles.map((t) => (
            <li key={t.id}>
              <PanelFrame
                as="div"
                slot="stat-tile"
                className="kui-panel kui-stat-panel"
              >
                {body(t, false)}
              </PanelFrame>
            </li>
          ))}
        </ul>
      </div>
    )
  // 섞이면 링크 없는 칸은 같은 판 안의 읽는 칸(05 40-11)
  return (
    <div
      {...domProps(rest)}
      data-slot="stat-tiles"
      data-kind="link"
      className="kui-grid-box"
    >
      <ul className="kui-stat-tiles" aria-label={label}>
        {tiles.map((t) => (
          <li key={t.id} className="kui-stat-cell">
            {t.href ? (
              <AppLink href={t.href} className="kui-stat-link">
                {body(t, true)}
              </AppLink>
            ) : (
              <div className="kui-stat-link" data-read="">
                {body(t, true)}
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}
