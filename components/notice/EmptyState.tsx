// 67 빈 화면 — HeroUI EmptyState는 자식이 없을 때 영어 글을 그려 쓰지 않는다. 아이콘을 받지 않는다(6B)
import type { ReactNode } from "react"

import { domProps, type DomProps } from "../core/dom-props.ts"

export type EmptyStateProps = DomProps & {
  title: ReactNode
  description?: ReactNode
  /** 덧붙임 — 안내 줄 */
  children?: ReactNode
  /** 단추 하나나 둘 — 앞이 주된 것 */
  actions?: ReactNode
  /** line은 점선 없이 한 문장 */
  variant?: "box" | "line"
  /** 제목을 heading으로 */
  level?: 2 | 3 | 4 | 5 | 6
}

export function EmptyState({
  title,
  description,
  children,
  actions,
  variant = "box",
  level,
  ...rest
}: EmptyStateProps) {
  const Title = level ? (`h${level}` as const) : "p"
  return (
    <div
      {...domProps(rest)}
      data-slot="empty-state"
      data-variant={variant}
      className="kui-empty"
    >
      <Title className="kui-empty-title">{title}</Title>
      {description && <p className="kui-empty-text">{description}</p>}
      {children && <div className="kui-empty-more">{children}</div>}
      {actions && <div className="kui-empty-actions">{actions}</div>}
    </div>
  )
}
