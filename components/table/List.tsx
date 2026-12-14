// 42 List — 리스트(명세 30의 42 · 05 30-13 · 30-14). 서버 컴포넌트에서도 그린다. HeroUI 컴포넌트 없음
// 루트는 테두리 없는 컨테이너(부모 560을 테두리 없이 측정한다) — 모양은 안쪽 ul
// 원본: 대런 웹 app/(site)/my/page.tsx:126-157 · checkout-form.tsx:340-372 · home/notice-fold.tsx:70-96 · 데모 컴포넌트.css:29 · 170 · 438
import { Children, type ReactNode } from "react"

import { AppLink } from "../behavior/aria-router.tsx"
import { domProps, type DomProps } from "../core/dom-props.ts"
import { SrGap } from "../core/sr-gap.tsx"
import { EmptyState } from "../notice/EmptyState.tsx"
import { StatusIcon } from "../status/StatusIcon.tsx"
import { TableText } from "./table-text.tsx"

export type ListProps = DomProps & {
  /** 목록 이름 — 보이는 제목이 있으면 aria-labelledby를 대신 준다 */
  label?: string
  /** plain = 위 선 + 항목 아래 선 · card = 테두리 + radius + 항목 사이 선 · flush = 패널 안 */
  variant?: "plain" | "card" | "flush"
  /** 차례가 뜻이 있으면 ol */
  isOrdered?: boolean
  /** 항목이 없을 때(05 30-14) — 기본 67 line */
  empty?: ReactNode
  children?: ReactNode
}

export function List({
  label,
  variant = "plain",
  isOrdered = false,
  empty,
  children,
  ...rest
}: ListProps) {
  const Tag = isOrdered ? "ol" : "ul"
  const { "aria-labelledby": labelledBy, ...dom } = domProps(
    rest,
    "list"
  ) as Record<string, unknown> & { "aria-labelledby"?: string }
  const none = Children.toArray(children).length === 0
  return (
    <div {...dom} data-variant={variant} className="kui-rows-box">
      {none ? (
        (empty ?? (
          <EmptyState
            variant="line"
            title={<TableText pick="list.emptyNone" />}
          />
        ))
      ) : (
        <Tag
          className="kui-rows"
          aria-label={labelledBy ? undefined : label}
          aria-labelledby={labelledBy}
        >
          {children}
        </Tag>
      )}
    </div>
  )
}

export type ListRowProps = DomProps & {
  /** 있으면 항목 전체가 링크 */
  href?: string
  /** 이름만 링크(공지) — 올리면 밑줄 */
  titleHref?: string
  title: ReactNode
  /** 이름 아래 보조 글 */
  description?: ReactNode
  /** 오른쪽 값 — 부모 560 아래에서 다음 줄 */
  meta?: ReactNode
  /** 오른쪽 값이 열쇠 금액이면 600 */
  isMetaStrong?: boolean
  /** 아래 안내 한 줄 — noteTone(warning · danger)을 주면 상태 아이콘이 앞에 붙는다 */
  note?: ReactNode
  noteTone?: "warning" | "danger"
  isUnread?: boolean
  /** 이름 앞(「중요」) */
  badge?: ReactNode
}

export function ListRow({
  href,
  titleHref,
  title,
  description,
  meta,
  isMetaStrong = false,
  note,
  noteTone,
  isUnread = false,
  badge,
  ...rest
}: ListRowProps) {
  const name = (
    <span className="kui-rows-title" data-unread={isUnread ? "" : undefined}>
      {isUnread && (
        <span className="kui-sr-only">
          <TableText pick="list.unread" />{" "}
        </span>
      )}
      {titleHref && !href ? (
        <AppLink href={titleHref} className="kui-rows-title-link">
          {title}
        </AppLink>
      ) : (
        title
      )}
    </span>
  )
  const body = (
    <>
      <span className="kui-rows-main">
        <span className="kui-rows-head">
          {badge && (
            <>
              <span className="kui-rows-badge">{badge}</span>
              <SrGap />
            </>
          )}
          {name}
        </span>
        {description && (
          <>
            <SrGap />
            <span className="kui-rows-desc">{description}</span>
          </>
        )}
        {note && <SrGap />}
        {note && (
          <span className="kui-rows-note" data-tone={noteTone}>
            {noteTone && <StatusIcon kind={noteTone} size={14} />}
            <span>{note}</span>
          </span>
        )}
      </span>
      {meta !== undefined && meta !== null && meta !== "" && <SrGap />}
      {meta !== undefined && meta !== null && meta !== "" && (
        <span
          className="kui-rows-meta"
          data-strong={isMetaStrong ? "" : undefined}
        >
          {meta}
        </span>
      )}
    </>
  )
  return (
    <li {...domProps(rest)} className="kui-rows-item">
      {href ? (
        <AppLink href={href} className="kui-rows-row" data-link="">
          {body}
        </AppLink>
      ) : (
        <div className="kui-rows-row">{body}</div>
      )}
    </li>
  )
}
