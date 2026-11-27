// 83 제목 · 구역 머리(명세 60의 83 · 05 60·70-1) — 화면의 h1 줄과 판 · 구역의 h2 · h3 줄. 글은 모두 앱이 넣는다
// 부모 480 이하에서 행동 자리가 한 줄 같은 폭 칸이 되어 꽉 찬다. 인쇄에서 뒤로 · 행동 자리는 빠진다
// 원본: 어드민 kit/page-head.tsx:15-63 · products/_components/product-form.tsx:229-254 · orders/_components/order-detail.tsx:160-218,
//       웹 components/home/home-sections.tsx:27-52 · 견본 되살림-D.jsx:227 · 견본.jsx:182 · 부품.css:424-425
import type { ReactNode } from "react"

import { BackButton } from "../button/BackButton.tsx"
import { domProps, type DomProps } from "../core/dom-props.ts"

export type TitleLevel = 1 | 2 | 3 | 4 | 5 | 6

export type PageHeadProps = DomProps & {
  title: string
  /** 제목 요소(크기는 그대로) */
  level?: TitleLevel
  /** 제목 위 작은 글 */
  overline?: ReactNode
  /** 제목 옆 — 둘 이상이면 앱이 이름표를 붙인다 */
  badge?: ReactNode
  /** 다른 언어 이름 */
  originalName?: { text: string; lang: string }
  /** 설명 한 줄 */
  description?: ReactNode
  /** 번호와 날짜(숫자 폭 고정) */
  meta?: ReactNode
  /** 앞의 「뒤로」(9 BackButton) */
  back?: { href: string; label?: string }
  /** 오른쪽 단추 */
  actions?: ReactNode
}

export function PageHead({
  title,
  level = 1,
  overline,
  badge,
  originalName,
  description,
  meta,
  back,
  actions,
  ...rest
}: PageHeadProps) {
  const H = `h${level}` as const
  return (
    <div {...domProps(rest)} data-slot="page-head" className="kui-page-head">
      {back && (
        <span className="kui-page-back">
          <BackButton href={back.href} label={back.label} />
        </span>
      )}
      <div className="kui-page-text">
        {overline != null && <p className="kui-page-overline">{overline}</p>}
        <div className="kui-page-line">
          <H className="kui-page-title">{title}</H>
          {badge != null && <span className="kui-page-badge">{badge}</span>}
        </div>
        {originalName && (
          <p className="kui-page-sub" lang={originalName.lang}>
            {originalName.text}
          </p>
        )}
        {description != null && <p className="kui-page-sub">{description}</p>}
        {meta != null && (
          <p className="kui-page-sub" data-num="">
            {meta}
          </p>
        )}
      </div>
      {actions != null && (
        <div className="kui-page-actions" data-print-hide="">
          {actions}
        </div>
      )}
    </div>
  )
}

export type SectionHeadProps = DomProps & {
  title: string
  /** 기본 h2 */
  level?: TitleLevel
  description?: ReactNode
  /** 링크나 작은 단추 */
  action?: ReactNode
}

export function SectionHead({
  title,
  level = 2,
  description,
  action,
  ...rest
}: SectionHeadProps) {
  const H = `h${level}` as const
  return (
    <div
      {...domProps(rest)}
      data-slot="section-head"
      className="kui-section-head"
    >
      <div className="kui-section-text">
        <H className="kui-section-title">{title}</H>
        {description != null && (
          <p className="kui-section-desc">{description}</p>
        )}
      </div>
      {action != null && <div className="kui-section-action">{action}</div>}
    </div>
  )
}
