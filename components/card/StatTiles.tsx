"use client"

// 52 StatTiles — 숫자 타일(명세 40의 52 · 05 40-10 · 40-11 · 40-15) · 글 값 타일
// 링크가 있으면 한 패널을 셀로 나눈 링크 타일, 없으면 읽는 패널 그룹. 원본: 대런 어드민 components/kit/stat-tiles.tsx:37-97
import type { ReactNode } from "react"

import { AppLink } from "../behavior/aria-router.tsx"
import { useCopy } from "../copy/copy-context.tsx"
import { domProps, type DomProps } from "../core/dom-props.ts"
import { SrGap } from "../core/sr-gap.tsx"
import { EmptyValue } from "../text/Num.tsx"
import { Skeleton } from "../status/Skeleton.tsx"
import { StatusBadge, type StatusTone } from "../status/StatusBadge.tsx"
import { PanelFrame } from "./Panel.tsx"

type StatTileBase = {
  id: string
  label: string
  /** 값 아래 보조 글 — 글 값의 꼬리 글(「기한 없음」)도 여기 */
  hint?: ReactNode
  href?: string
  /** 이름 배지의 뜻(69) */
  tone?: StatusTone
}

/** 타일 하나 — 값은 숫자 또는 짧은 글(Ant Design Statistic `value: string | number`) */
export type StatTile = StatTileBase &
  (
    | {
        /** 숫자 값 — null이면 「—」 · formatValue · 단위 · 「전체의 n%」가 붙음 */
        value: number | null
        /** 기본 「건」 */
        unit?: string
      }
    | {
        /** 글 값(등급 · 상태 — 낱말 하나 둘) — 숫자와 같은 크기 · 길면 줄바꿈(자르지 않음) · 빈 글이면 「—」 */
        value: string
        /** 글 값에는 단위가 없음 — 꼬리 글은 hint */
        unit?: never
      }
  )

export type StatTilesProps = DomProps & {
  /** 목록 이름(「상태별 건수」) */
  label: string
  tiles: readonly StatTile[]
  /** 있으면 숫자 타일마다 「전체의 n%」(반올림) — 0이면 적지 않음 · 넘으면 넘는 값 그대로(05 40-10) · 글 값 타일에는 없음 */
  total?: number
  /** 숫자 값의 글 — 글 값에는 걸지 않음 */
  formatValue?: (n: number) => string
  /**
   * 불러오는 중 — 같은 셀 모양에서 값만 스켈레톤(이름은 보임 · 자리가 밀리지 않음). 바깥은 aria-busy + 읽는 글 하나.
   * tiles가 아직 비었으면 skeletonTiles 칸을 이름까지 스켈레톤으로
   */
  isLoading?: boolean
  /** 불러오는 중이고 tiles가 비었을 때 그릴 칸 수 — 기본 4 */
  skeletonTiles?: number
}

const comma = (n: number) => n.toLocaleString("ko-KR")

export function StatTiles({
  label,
  tiles,
  total,
  formatValue = comma,
  isLoading = false,
  skeletonTiles = 4,
  ...rest
}: StatTilesProps) {
  const copy = useCopy()
  if (!tiles.length && !isLoading) return null
  // 불러오는 중에 타일이 아직 없으면 이름 없는 빈 칸(읽는 꼴)
  const blank = isLoading && !tiles.length
  const list: readonly StatTile[] = blank
    ? Array.from({ length: skeletonTiles }, (_, i) => ({
        id: `skeleton-${i}`,
        label: "",
        value: null,
      }))
    : tiles
  // 불러오는 중 — 바깥에 aria-busy와 읽는 글 하나(71 SkeletonGroup과 같은 읽힘) · 조각은 장식
  const busy = isLoading
    ? {
        "aria-busy": true as const,
        status: (
          <span role="status" className="kui-sr-only">
            {copy.skeleton.label}
          </span>
        ),
      }
    : null
  const loadingBody = (t: StatTile) => (
    <>
      <span className="kui-stat-label">
        {blank ? <Skeleton width="50%" /> : t.label}
      </span>
      <span className="kui-stat-value" data-loading="">
        <Skeleton width="40%" />
      </span>
    </>
  )
  const body = (t: StatTile, badge: boolean) => {
    if (isLoading) return loadingBody(t)
    // 글 값은 숫자 서식 · 단위 · 비율을 건너뜀(Chakra FormatNumber · Polaris Text numeric — 숫자 서식은 숫자에만)
    const num = typeof t.value === "number" ? t.value : null
    const text = typeof t.value === "string" ? t.value : null
    const share =
      total && num !== null
        ? copy.stat.share(Math.round((num / total) * 100))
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
        {/* 타일의 읽는 이름이 이어 붙지 않게 낭독 경계(보이지 않음) */}
        <SrGap />{" "}
        {text !== null ? (
          <span className="kui-stat-value" data-text="">
            {/* 빈 값은 EmptyValue — 「—」만 읽히지 않고 「값 없음」으로 */}
            {text.trim() ? text : <EmptyValue />}
          </span>
        ) : (
          <span className="kui-stat-value">
            {num === null ? <EmptyValue /> : formatValue(num)}
            {num !== null && (
              <span className="kui-stat-unit">{t.unit ?? copy.stat.unit}</span>
            )}
          </span>
        )}
        {t.hint && (
          <>
            <SrGap /> <span className="kui-stat-note">{t.hint}</span>
          </>
        )}
        {share && (
          <>
            <SrGap /> <span className="kui-stat-note">{share}</span>
          </>
        )}
      </>
    )
  }
  // 링크 타일이 하나도 없으면 읽는 패널 그룹
  // 열은 링크 꼴과 같은 1 → 부모 560 2 → 900 4(자기 너비 컨테이너 — 칸 수가 4면 외톨이 줄 없음)
  if (!list.some((t) => t.href))
    return (
      <div
        {...domProps(rest, "stat-tiles")}
        data-kind="read"
        className="kui-grid-box"
        aria-busy={busy?.["aria-busy"]}
      >
        {busy?.status}
        <ul className="kui-stat-read" aria-label={label}>
          {list.map((t) => (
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
  // 섞이면 링크 없는 타일은 같은 패널 안의 읽는 타일(05 40-11)
  return (
    <div
      {...domProps(rest, "stat-tiles")}
      data-kind="link"
      className="kui-grid-box"
      aria-busy={busy?.["aria-busy"]}
    >
      {busy?.status}
      <ul className="kui-stat-tiles" aria-label={label}>
        {list.map((t) => (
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
