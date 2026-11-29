import { Check, X } from "lucide-react"

import { domProps, type DomProps } from "../core/dom-props.ts"

export type StatusKind = "success" | "warning" | "danger" | "info"

// 좁은 상자 — 느낌표 · i의 14 상자를 그림(폭 2.4) 둘레 양옆 약 2.5만 남기고 자른다. 크기 12에서 상자 폭 7(W2 판정 3 · 50 69).
//   그림 크기(12/14 배율)는 그대로 — viewBox 폭 = 14 × 7/12, 시작 = 7 − 폭/2
const NARROW_W = (14 * 7) / 12
const NARROW_BOX = `${7 - NARROW_W / 2} 0 ${NARROW_W} 14`

/** 상태 아이콘 한 벌 — 원 · 세모 없이 체크 · 느낌표 · × · i(판정 2H). 그림은 승인된 견본(견본.jsx:17-20). 늘 장식이다 */
export function StatusIcon({
  kind,
  size = 16,
  narrow = false,
  ...rest
}: DomProps & {
  kind: StatusKind
  size?: 12 | 14 | 16 | 20
  /** 느낌표 · i의 상자를 좁힘(배지 안 — W2 판정 3). 체크 · ×는 그대로 */
  narrow?: boolean
}) {
  const common = {
    ...domProps(rest),
    "data-slot": "status-icon",
    "data-kind": kind,
    className: "kui-status-icon",
    "aria-hidden": true,
  }
  const isNarrow = narrow && (kind === "warning" || kind === "info")
  if (kind === "success")
    return <Check {...common} size={size} strokeWidth={2.5} />
  if (kind === "danger") return <X {...common} size={size} strokeWidth={2.5} />
  return (
    <svg
      {...common}
      data-narrow={isNarrow ? "" : undefined}
      viewBox={isNarrow ? NARROW_BOX : "0 0 14 14"}
      width={isNarrow ? (size * NARROW_W) / 14 : size}
      height={size}
    >
      {kind === "warning" ? (
        <>
          <path
            d="M7 2.5v5.2"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <circle cx="7" cy="11" r="1.2" fill="currentColor" />
        </>
      ) : (
        <>
          <circle cx="7" cy="3" r="1.2" fill="currentColor" />
          <path
            d="M7 6.3v5.2"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </>
      )}
    </svg>
  )
}
