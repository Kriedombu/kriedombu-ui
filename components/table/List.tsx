// 42 List — 리스트(명세 30의 42 · 05 30-13 · 30-14). 서버 컴포넌트에서도 그린다. HeroUI 컴포넌트 없음
// 루트는 테두리 없는 컨테이너(부모 560을 테두리 없이 측정한다) — 모양은 안쪽 ul
// 원본: 대런 웹 app/(site)/my/page.tsx:126-157 · checkout-form.tsx:340-372 · home/notice-fold.tsx:70-96 · 데모 컴포넌트.css:29 · 170 · 438
import { ChevronRight } from "lucide-react"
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
  /** 이름 앞 표시 — 87 BulletList와 같은 그림 · 크기(check 체크 · disc 점). 장식이라 읽지 않는다(뜻이 있으면 이름 · 설명 글로). badge와 함께 쓰면 표시가 앞 */
  marker?: "check" | "disc"
  /** href 줄 끝 화살표(Apple HIG disclosure indicator) — 줄 끝 · 세로 가운데 · 부모 560 아래에서 meta가 다음 줄로 가도 줄 끝에 남음. 장식이라 읽지 않음 · href 없으면 그리지 않음 */
  chevron?: boolean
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
  marker,
  chevron = false,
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
  const lead = (
    <>
      {badge && (
        <>
          <span className="kui-rows-badge">{badge}</span>
          <SrGap />
        </>
      )}
      {name}
    </>
  )
  const body = (
    <>
      <span className="kui-rows-main">
        <span className="kui-rows-head" data-marker={marker ? "" : undefined}>
          {marker ? (
            <>
              <span
                className="kui-rows-marker kui-list-mark"
                data-mark={marker}
                aria-hidden="true"
              />
              {/* 배지 · 이름은 표시 오른쪽 한 칸 안에서 줄바꿈 — 둘째 줄도 이름 시작(점 목록과 같음) */}
              <span className="kui-rows-lead">{lead}</span>
            </>
          ) : (
            lead
          )}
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
        <AppLink
          href={href}
          className="kui-rows-row"
          data-link=""
          data-chevron={chevron ? "" : undefined}
        >
          {chevron ? (
            <>
              {/* 이름 · 값은 안쪽 한 칸 — 부모 560 아래에서 값이 다음 줄로 가도 화살표는 줄 끝 세로 가운데 */}
              <span className="kui-rows-body">{body}</span>
              <ChevronRight className="kui-rows-chevron" aria-hidden="true" />
            </>
          ) : (
            body
          )}
        </AppLink>
      ) : (
        <div className="kui-rows-row">{body}</div>
      )}
    </li>
  )
}
