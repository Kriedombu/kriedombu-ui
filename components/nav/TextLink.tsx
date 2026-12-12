"use client"

// 75 글 링크(명세 60의 75 · 05 60-1 · 30-6 · 30-1) — 글 안이나 패널 · 표 · 얼럿 안에서 다른 곳으로 가는 글. HeroUI Link를 감싸지 않는다
// 안쪽 주소는 앱의 링크 컴포넌트(101 AppLink), 바깥 · 새 탭 · tel · mailto는 <a>. 새 탭은 바깥 아이콘 16 + 숨은 글(link.newTab)
// cell은 한 줄 말줄임 — 잘렸을 때만 툴팁(title 속성은 쓰지 않는다). 인쇄에서는 둘레 글과 같게(8의 인쇄 규칙)
// 원본: 웹 components/kit/text-link.tsx:13-30 · my/orders/[id]/page.tsx:285-298, 어드민 kit/data-table.tsx:313-329 ·
//       audit/_components/audit-list.tsx:98-117, 데모 데모.jsx:174 · 복원-D.jsx:24 · 26 · 279 · 컴포넌트.css:51 · 383-388
import { ExternalLink } from "lucide-react"
import {
  useEffect,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from "react"

import { AppLink } from "../behavior/aria-router.tsx"
import { useCopy } from "../copy/copy-context.tsx"
import { domProps, type DomProps } from "../core/dom-props.ts"
import { Tooltip } from "../overlay/Tooltip.tsx"
import { observeSize } from "../core/observe-size.ts"

export type TextLinkProps = DomProps & {
  href: string
  children: ReactNode
  /** text 글 링크 · cell 표의 이름 셀 · sub 셀 오른쪽 끝의 작은 링크 */
  variant?: "text" | "cell" | "sub"
  /** inherit는 오류 요약 항목 · 인용 출처 · 긴 글 밖의 둘레 글색 */
  tone?: "link" | "inherit"
  /** 새 탭 — 아이콘과 숨은 글을 붙인다 */
  isExternal?: boolean
  /** 글 안이 아니라 혼자 선 링크 — 눌리는 높이 24 */
  isStandalone?: boolean
  /** 이동 뒤 스크롤 위치(Next의 scroll) */
  scroll?: boolean
  replace?: boolean
  onClick?: (e: MouseEvent<HTMLAnchorElement>) => void
}

export function TextLink({
  href,
  children,
  variant = "text",
  tone = "link",
  isExternal = false,
  isStandalone = false,
  scroll,
  replace,
  onClick,
  ...rest
}: TextLinkProps) {
  const copy = useCopy()
  const ref = useRef<HTMLAnchorElement>(null)
  const [cut, setCut] = useState(false)
  const isCell = variant === "cell"
  useEffect(() => {
    const el = ref.current
    if (!el || !isCell) return
    const measure = () => setCut(el.scrollWidth > el.clientWidth + 1)
    measure()
    const stop = observeSize(el, measure)
    void document.fonts?.ready.then(measure)
    return stop
  }, [isCell, children])
  const link = (
    <AppLink
      {...domProps(rest, "text-link")}
      ref={ref}
      data-variant={variant}
      data-tone={tone}
      data-standalone={isStandalone ? "" : undefined}
      // 글 속 링크는 WCAG 2.5.8의 「문장 안」 예외 — 혼자 선 링크만 24를 지킨다
      data-inline-target={!isStandalone && variant === "text" ? "" : undefined}
      className="kui-text-link"
      href={href}
      scroll={scroll}
      replace={replace}
      onClick={onClick}
      {...(isExternal && { target: "_blank", rel: "noopener noreferrer" })}
    >
      {children}
      {isExternal && (
        <>
          <ExternalLink
            size={16}
            aria-hidden="true"
            className="kui-text-link-icon"
          />
          <span className="kui-sr-only">{copy.link.newTab}</span>
        </>
      )}
    </AppLink>
  )
  if (!isCell) return link
  return (
    <Tooltip
      content={children}
      describes={false}
      isDisabled={!cut}
      opensOnTouch={false}
    >
      {link}
    </Tooltip>
  )
}
