// 템플릿 · 셸 없는 템플릿(로그인 · 전체 페이지 안내처럼 헤더 · 사이드바 없이) — 영역 main 하나
// main id="main" · tabIndex -1 하나(4.9 「화면에 main 하나 · h1 하나」) · 바탕은 페이지 바탕(--page, 없으면 --background)
// 안에는 FocusPage(가운데 패널)나 ErrorState variant="page"(전체 페이지 안내 — 68)를 둔다
// 바닥(footer — 고정 크기 화면의 아래 줄 · 데모 밴드): main 안 맨 끝 · 짧은 화면에서도 화면 아래 끝에 선다(SiteFrame 셸 높이와 같은 식).
//   바닥이 있으면 안의 FocusPage · ErrorState page는 화면 높이를 스스로 채우지 않고 남은 높이만 — 바닥만큼 넘치지 않게
// 근거: 70 화면6 · 4A 「셸 밖 전체 높이 템플릿」 · Atlassian navigation-system(Main 슬롯)
import type { ReactNode } from "react"

import { BottomStrip } from "../card/Banner.tsx"
import { domProps, type DomProps } from "../core/dom-props.ts"
import type { SiteFrameTop } from "./SiteFrame.tsx"

export type PlainFrameProps = DomProps & {
  /** 바닥 — main 안 맨 끝. 짧은 화면에서도 화면 아래 끝에, 긴 화면은 내용 뒤에. children은 바닥 줄(좌우 --kui-gut 안) ·
   *  strip은 데모 밴드(55 Banner strip 데이터 — SiteFrame top과 같은 형 · 칸 끝까지) */
  footer?: DomProps & { children?: ReactNode; strip?: SiteFrameTop }
  children: ReactNode
}

/** 셸 없는 템플릿 */
export function PlainFrame({ footer, children, ...rest }: PlainFrameProps) {
  return (
    <main
      {...domProps(rest, "plain-frame")}
      id="main"
      tabIndex={-1}
      className="kui-plain-frame"
      data-footer={footer ? "" : undefined}
    >
      {children}
      {footer && (
        <div
          {...domProps(footer, "plain-frame-footer")}
          className="kui-plain-foot"
        >
          {footer.children != null && (
            <div className="kui-plain-foot-line">{footer.children}</div>
          )}
          {footer.strip && (
            <BottomStrip
              aria-label={footer.strip.label}
              text={footer.strip.text}
              shortText={footer.strip.shortText}
              action={footer.strip.action}
              data-slot="plain-frame-strip"
            />
          )}
        </div>
      )}
    </main>
  )
}
