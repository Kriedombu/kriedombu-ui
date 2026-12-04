// 틀 · 문서 + 패널(검토 · 작성처럼 화면 높이를 다 쓰는 작업 자리) — 영역 bar → main(D10 ④)
// bar: 뒤로 · 제목 한 줄(말줄임 · 120) · 앞뒤 이동(PrevNext). main: 남은 높이를 채움(94 SplitPane — 칸마다 따로 스크롤)
//   뒤로는 앱 바 꼴(규칙 4.7 「뒤로 자리」 — Apple HIG Toolbars 「맨 앞 끝, 그 뒤에 제목」 · Material top app bar · Primer PageHeader):
//   같은 줄 맨 앞 9 BackButton — 틀 폭 480 이상은 화살표 + 글, 그보다 좁으면 화살표만(이름 · 풍선은 글 그대로). 사용자 판정 2026-12-05 C3-23 · 24
//   두 꼴을 함께 두고 틀 폭 질의로 하나만 보임(display: none은 접근성 트리 · Tab에서도 빠짐 — Primer PageHeader의 폭별 hidden과 같은 꼴)
// width full: 부모 768부터 화면 높이 틀 · phone: 폰 폭 한 열(최대 480 --kui-phone-max · 가운데 — 큰 화면에서 2A를 봄)
// 근거: 70 1B · 2A · 판정 1B 2A · Atlassian navigation-system(영역 순서가 랜드마크 · Tab 순서)
import type { ReactNode } from "react"

import { BackButton } from "../button/BackButton.tsx"
import { domProps, type DomProps } from "../core/dom-props.ts"
import { PrevNext } from "../nav/PrevNext.tsx"
import { Truncate } from "../text/Truncate.tsx"
import type { PageBack } from "./types.ts"

export type DocumentPageProps = DomProps & {
  /** full 화면 높이 틀(기본) · phone 폰 폭 한 열 */
  width?: "full" | "phone"
  /** 위 줄 — 뒤로 · 제목(h1) · 앞뒤 이동 */
  bar: {
    back: Required<PageBack>
    title: string
    /** 몇 번째 · 전체 · 앞뒤 주소(null이면 그 끝) */
    pager?: {
      total: number
      value: number
      prevHref: string | null
      nextHref: string | null
    }
  }
  /** 남은 높이를 채우는 본문(SplitPane) */
  children: ReactNode
}

/** 문서 + 패널 틀 */
export function DocumentPage({
  width = "full",
  bar,
  children,
  ...rest
}: DocumentPageProps) {
  return (
    <div className="kui-doc-page">
      <div
        {...domProps(rest, "document-page")}
        className="kui-doc-frame"
        data-width={width}
      >
        <div className="kui-doc-bar" data-slot="document-bar">
          <span className="kui-doc-back" data-slot="document-back">
            <span className="kui-doc-back-wide">
              <BackButton href={bar.back.href} label={bar.back.label} />
            </span>
            <span className="kui-doc-back-narrow">
              <BackButton
                href={bar.back.href}
                label={bar.back.label}
                iconOnly
              />
            </span>
          </span>
          <h1 className="kui-doc-title">
            <Truncate>{bar.title}</Truncate>
          </h1>
          {bar.pager && <PrevNext {...bar.pager} />}
        </div>
        <div className="kui-doc-body" data-slot="document-body">
          {children}
        </div>
      </div>
    </div>
  )
}
