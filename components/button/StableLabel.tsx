import type { ReactNode } from "react"

/** 나올 수 있는 글을 한 칸에 겹쳐 너비를 가장 긴 글로 잡는다 — 글이 바뀌어도 너비가 그대로(명세 10 가-4) */
export function StableLabel({
  children,
  labels = [],
}: {
  /** 지금 보이는 글 */
  children: ReactNode
  /** 나올 수 있는 글 전부 */
  labels?: readonly ReactNode[]
}) {
  if (!labels.length) return <span className="kui-label">{children}</span>
  return (
    <span className="kui-stable">
      <span>{children}</span>
      {labels.map((l, i) => (
        <span key={i} className="kui-stable-ghost" aria-hidden="true">
          {l}
        </span>
      ))}
    </span>
  )
}
