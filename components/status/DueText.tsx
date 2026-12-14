// 74 남은 날 — 글은 앱이 서버 시각 하나로 만든다(화면마다 다르지 않게). 컴포넌트는 시계를 보지 않는다
import { domProps, type DomProps } from "../core/dom-props.ts"
import { SrGap } from "../core/sr-gap.tsx"
import type { IconType } from "./StatusBadge.tsx"

export type DueTextProps = DomProps & {
  text: string
  /** 기한 앞 · 오늘 · 지남 */
  tone?: "later" | "today" | "over"
  /** 글 앞 그림(14 · 장식 — 읽지 않음) — 없으면(null) 글만 */
  icon?: IconType | null
}

export function DueText({
  text,
  tone = "later",
  icon: Icon = null,
  ...rest
}: DueTextProps) {
  return (
    <span {...domProps(rest, "due-text")} data-tone={tone} className="kui-due">
      {Icon && <Icon size={14} aria-hidden />}
      <SrGap />
      <span>{text}</span>
      <SrGap />
    </span>
  )
}
