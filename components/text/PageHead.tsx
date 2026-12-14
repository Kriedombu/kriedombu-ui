// 83 제목 · 섹션 헤더(명세 60의 83 · 05 60·70-1) — 화면의 h1 줄과 패널 · 섹션의 h2 · h3 줄. 글은 모두 앱이 넣는다
// 부모 480 이하에서 액션 슬롯이 한 줄 같은 너비 칸이 되어 꽉 찬다. 인쇄에서 상위 링크 · 액션 슬롯은 빠진다
// 상위 링크(parentLink)는 제목의 앞 액션이 아니라 따로 선 이동 — 제목 위 자기 줄 · 글 링크 스타일(화살표 잉크가 제목 시작선).
//   제목은 상위 링크가 있든 없든 내용 시작선에서 시작한다(Primer PageHeader ParentLink · GOV.UK back link · Polaris s-page breadcrumb-actions)
// 원본: 어드민 kit/page-head.tsx:15-63 · products/_components/product-form.tsx:229-254 · orders/_components/order-detail.tsx:160-218,
//       웹 components/home/home-sections.tsx:27-52 · 데모 복원-D.jsx:227 · 데모.jsx:182 · 컴포넌트.css:424-425
import type { ReactNode } from "react"

import { BackButton } from "../button/BackButton.tsx"
import { domProps, type DomProps } from "../core/dom-props.ts"

export type TitleLevel = 1 | 2 | 3 | 4 | 5 | 6

/** 제목 크기 — page(밀도의 --kui-t) · display(디스플레이 스케일: kui 컨테이너 1024 아래 28/36 · 위 35/40 · 밀도와 상관없음) */
export type PageHeadSize = "page" | "display"

export type PageHeadProps = DomProps & {
  title: string
  /** 제목 요소(크기는 size가 정함) */
  level?: TitleLevel
  /** 제목 크기 — 기본 page(--kui-t). display는 큰 섹션 제목 · 목록 가운데 제목(Radix 7 → 8 · 굵기 700) — 디스플레이 스케일은 이 값 · 히어로 영역 · 배너 eyebrow로만 쓴다 */
  size?: PageHeadSize
  /** 제목 위 작은 글 */
  overline?: ReactNode
  /** 제목 옆 — 둘 이상이면 앱이 라벨을 붙인다 */
  badge?: ReactNode
  /** 다른 언어 이름 */
  originalName?: { text: string; lang: string }
  /** 설명 한 줄 */
  description?: ReactNode
  /** 번호와 날짜(숫자 너비 고정) */
  meta?: ReactNode
  /** 상위 화면 링크 — 제목 위 자기 줄(9 BackButton 글 링크 스타일). label은 상위 화면 이름 */
  parentLink?: { href: string; label: string }
  /** @deprecated parentLink로 — 같은 위치에 그린다. v0.5에서 제거한다 */
  back?: { href: string; label?: string }
  /** 오른쪽 버튼 */
  actions?: ReactNode
}

export function PageHead({
  title,
  level = 1,
  size = "page",
  overline,
  badge,
  originalName,
  description,
  meta,
  parentLink,
  back,
  actions,
  ...rest
}: PageHeadProps) {
  const H = `h${level}` as const
  const parent = parentLink ?? back
  const display = size === "display"
  return (
    <div
      {...domProps(rest, "page-head")}
      className="kui-page-head"
      data-size={display ? "display" : undefined}
    >
      {parent && (
        <div
          className="kui-page-parent"
          data-slot="page-parent"
          data-print-hide=""
        >
          <BackButton variant="link" href={parent.href} label={parent.label} />
        </div>
      )}
      <div className="kui-page-text">
        {overline != null && <p className="kui-page-overline">{overline}</p>}
        <div className="kui-page-line">
          <H
            className={
              display ? "kui-page-title kui-display-head" : "kui-page-title"
            }
          >
            {title}
          </H>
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
        <div
          className="kui-page-actions"
          data-slot="page-actions"
          data-print-hide=""
        >
          {actions}
        </div>
      )}
    </div>
  )
}

export type SectionHeadProps = DomProps & {
  /** 섹션 제목 — 제목 요소(level, 기본 h2) */
  title: string
  /** 기본 h2 */
  level?: TitleLevel
  /** 제목 아래 보조 글(문단) */
  description?: ReactNode
  /** 링크나 작은 버튼 */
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
    <div {...domProps(rest, "section-head")} className="kui-section-head">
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
