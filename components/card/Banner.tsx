"use client"

// 55 Banner — 배너 띠(block) · 얇은 안내 띠(strip)(명세 40의 55 · 05 40-18)
// 원본: 대런 웹 components/site/demo-bar.tsx:20-83(띠) · components/home/home-sections.tsx:57-92(배너)
import { ExternalLink } from "lucide-react"
import { useId, useRef, type ReactNode } from "react"

import { AppLink } from "../behavior/aria-router.tsx"
import { useCopy } from "../copy/copy-context.tsx"
import { domProps, type DomProps } from "../core/dom-props.ts"
import { usePageVar } from "../layout/page-vars.ts"
import { Truncate } from "../text/Truncate.tsx"
import type { HeadingLevel } from "./Panel.tsx"

export type BannerAction = {
  label: string
  href: string
  /** 새 탭 · 체험 계정 같은 안내 — 설명으로 읽히고 title로도 보인다 */
  hint?: string
  isNewTab?: boolean
}

export type BannerProps = DomProps &
  (
    | {
        variant?: "block"
        title: ReactNode
        description?: ReactNode
        /** 있으면 배너 전체가 앱 링크 */
        href?: string
        headingLevel?: HeadingLevel
      }
    | {
        variant: "strip"
        /** 넓은 글 — 늘 한 줄, 넘치면 말줄임 + 풍선 */
        text: string
        /** 좁은 글(부모 640 이하). 없으면 text */
        shortText?: string
        action?: BannerAction
        "aria-label": string
      }
  )

function Strip({
  text,
  shortText,
  action,
  ...rest
}: Extract<BannerProps, { variant: "strip" }>) {
  const copy = useCopy()
  const ref = useRef<HTMLDivElement>(null)
  const hintId = useId()
  // 문서 흐름 안이고 고정하지 않는다 — 셸 밖 최소 높이에서만 뺀다(--kui-top-h)
  usePageVar("--kui-top-h", ref)
  const { variant: _v, ...dom } = rest as typeof rest & { variant?: string }
  void _v
  const hint = action?.hint ?? (action?.isNewTab ? copy.link.newTab : "")
  return (
    <div
      ref={ref}
      data-slot="banner"
      data-variant="strip"
      className="kui-strip-box"
      data-print-hide=""
    >
      <div {...domProps(dom)} role="note" className="kui-strip">
        <span className="kui-strip-text" data-when="wide">
          <Truncate>{text}</Truncate>
        </span>
        <span className="kui-strip-text" data-when="narrow">
          <Truncate>{shortText ?? text}</Truncate>
        </span>
        {action && (
          <AppLink
            href={action.href}
            className="kui-strip-link"
            data-slot="banner-link"
            aria-describedby={hint ? hintId : undefined}
            title={action.hint}
            {...(action.isNewTab && {
              target: "_blank",
              rel: "noopener noreferrer",
            })}
          >
            {action.label}
            {action.isNewTab && <ExternalLink aria-hidden="true" />}
            {hint && (
              <span id={hintId} hidden>
                {hint}
              </span>
            )}
          </AppLink>
        )}
      </div>
    </div>
  )
}

export function Banner(props: BannerProps) {
  if (props.variant === "strip") return <Strip {...props} />
  const {
    title,
    description,
    href,
    headingLevel = 2,
    variant: _v,
    ...rest
  } = props
  void _v
  const Heading = `h${headingLevel}` as const
  const body = (
    <>
      <Heading className="kui-banner-title">{title}</Heading>
      {description && <div className="kui-banner-text">{description}</div>}
    </>
  )
  if (href)
    return (
      <AppLink
        {...domProps(rest)}
        href={href}
        data-slot="banner"
        data-variant="block"
        className="kui-banner"
      >
        {body}
      </AppLink>
    )
  return (
    <div
      {...domProps(rest)}
      data-slot="banner"
      data-variant="block"
      className="kui-banner"
    >
      {body}
    </div>
  )
}
