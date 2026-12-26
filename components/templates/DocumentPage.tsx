// 템플릿 · 문서 + 패널(검토 · 작성처럼 화면 높이를 다 쓰는 작업 영역) — 영역 bar → main
// bar: 뒤로 · 제목 한 줄(말줄임 · 120) · 앞뒤 이동(PrevNext). main: 남은 높이를 채움(94 SplitPane — 영역마다 따로 스크롤)
//   뒤로는 앱 바 패턴(규칙 4.7 「뒤로 자리」 — Apple HIG Toolbars 「맨 앞 끝, 그 뒤에 제목」 · Material top app bar · Primer PageHeader):
//   같은 줄 맨 앞 9 BackButton iconOnly(왼쪽 화살표만 · 이름 · 툴팁은 상위 화면 이름) — 너비와 상관없이. 글 붙은 뒤로가 제목과 한 줄 자리를 다퉈
//   따로 놓인 이동 항목처럼 보였다(2026-12-07 사용자 판정 — 앞의 「480 이상 화살표 + 글」을 바꿈). 제목은 남은 자리 · 한 줄 말줄임(Truncate — 잘리면 툴팁)
// width full: 부모 768부터 화면 높이 템플릿 · phone: 폰 너비 한 열(최대 480 --kui-phone-max · 가운데 — 큰 화면에서 2A를 봄)
// 근거: 70 1B · 2A · Atlassian navigation-system(영역 순서가 랜드마크 · Tab 순서)
import type { ReactNode } from "react"

import { BackButton } from "../button/BackButton.tsx"
import { domProps, type DomProps } from "../core/dom-props.ts"
import { PrevNext } from "../nav/PrevNext.tsx"
import { Truncate } from "../text/Truncate.tsx"
import type { PageBack } from "./types.ts"

export type DocumentPageProps = DomProps & {
  /** full 화면 높이 템플릿(기본) · phone 폰 너비 한 열 */
  width?: "full" | "phone"
  /** 위 바 — 뒤로 · 제목(h1) · 앞뒤 이동. id · data-* · aria-*는 바 루트(document-bar)에 그대로 */
  bar: DomProps & {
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

/** 문서 + 패널 템플릿 */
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
        <div {...domProps(bar, "document-bar")} className="kui-doc-bar">
          <span className="kui-doc-back" data-slot="document-back">
            <BackButton href={bar.back.href} label={bar.back.label} iconOnly />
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
