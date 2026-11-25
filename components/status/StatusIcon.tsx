import { Check, X } from "lucide-react"

import { domProps, type DomProps } from "../core/dom-props.ts"

export type StatusKind = "success" | "warning" | "danger" | "info"

/** 상태 아이콘 한 벌 — 원 · 세모 없이 체크 · 느낌표 · × · i(판정 2H). 그림은 승인된 견본(견본.jsx:17-20). 늘 장식이다 */
export function StatusIcon({
  kind,
  size = 16,
  ...rest
}: DomProps & { kind: StatusKind; size?: 12 | 14 | 16 | 20 }) {
  const common = {
    ...domProps(rest),
    "data-slot": "status-icon",
    "data-kind": kind,
    className: "kui-status-icon",
    "aria-hidden": true,
  }
  if (kind === "success")
    return <Check {...common} size={size} strokeWidth={2.5} />
  if (kind === "danger") return <X {...common} size={size} strokeWidth={2.5} />
  return (
    <svg {...common} viewBox="0 0 14 14" width={size} height={size}>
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
