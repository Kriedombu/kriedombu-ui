// 틀 · 가운데 한 장(로그인 · 가입처럼 셸 밖에서 한 가지 일만) — 영역 aside → main(D10 ④)
// center: 화면 높이 틀 가운데에 한 열(최대 400 --kui-focus-max · 위아래 --sec · 좌우 --gut) — 70 화면6 · 판정 8A
// split: 부모 760부터 반반 — 한쪽은 소개(aside), 다른 쪽 가운데에 한 열. 아래는 위아래(05 여쭘-1)
// 근거: Polaris s-page inlineSize="small"(좁은 한 열 페이지) · 70 화면6 · 6r
import type { ReactNode } from "react"

import { domProps, type DomProps } from "../core/dom-props.ts"

export type FocusPageProps = DomProps & {
  /** 한 열(로고 줄 · 판) — 사이 16(W2 판정 4) */
  children: ReactNode
} & (
    | {
        /** center 가운데 한 열(기본) · split 소개와 반반 */
        layout?: "center"
        aside?: never
      }
    | {
        layout: "split"
        /** 소개 칸 — 이름(section의 aria-label)과 내용 */
        aside: DomProps & { label: string; children: ReactNode }
      }
  )

/** 가운데 한 장 틀 — 셸 없는 틀(PlainFrame) 안에 둔다 */
export function FocusPage({
  layout = "center",
  aside,
  children,
  ...rest
}: FocusPageProps) {
  return (
    <div {...domProps(rest, "focus-page")} className="kui-focus-page">
      <div className="kui-focus-grid" data-layout={layout}>
        {layout === "split" && aside && (
          <section
            {...domProps(aside, "focus-aside")}
            aria-label={aside.label}
            className="kui-focus-aside"
          >
            {aside.children}
          </section>
        )}
        <div className="kui-focus-cell">
          <div className="kui-focus-main" data-slot="focus-main">
            {children}
          </div>
        </div>
      </div>
    </div>
  )
}
