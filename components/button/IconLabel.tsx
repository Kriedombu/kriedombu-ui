import type { ReactNode } from "react"

/** 그림 + 글 한 덩이 — 글이 바뀌는 단추에서 그림과 글이 함께 가운데 선다(견본 Keep) */
export function IconLabel({
  icon,
  children,
}: {
  icon: ReactNode
  children: ReactNode
}) {
  return (
    <span className="kui-icon-label">
      <span className="kui-button-icon" aria-hidden="true">
        {icon}
      </span>
      <span className="kui-label">{children}</span>
    </span>
  )
}
