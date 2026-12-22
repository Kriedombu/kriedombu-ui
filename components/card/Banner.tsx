"use client"

// 55 Banner — 홍보 패널(block) · 얇은 안내 밴드(strip)(명세 40의 55 · 05 40-18)
// 원본: 대런 웹 components/site/demo-bar.tsx:20-83(밴드) · components/home/home-sections.tsx:57-92(배너)
// block 데이터: 제목 위 eyebrow(텍스트 형태 · Carbon Card eyebrow · Dawn caption) ·
//   액션 둘까지(primary + secondary — Polaris CalloutCard · MediaCard · Primer · Dawn) · 패널 한 열의 그림(끝 열 글 3 : 그림 2 — Polaris MediaCard · Dawn split).
//   액션과 패널 전체 링크(href)는 형으로 함께 못 쓴다 — 패널 전체가 <a>면 안에 버튼을 둘 수 없다(HTML a 내용 모형 · MDN).
//   바탕은 컴포넌트가 고른다: 액션이 있으면 옅은 패널(--sel — primary 버튼이 --action이라 같은 바탕에 묻힘), 없으면 --action. 패널 밖으로 오버랩한 그림 · 최소 높이는 두지 않는다
import { ExternalLink } from "lucide-react"
import { useId, useRef, type ReactNode } from "react"

import { AppLink } from "../behavior/aria-router.tsx"
import { ButtonGroup } from "../button/ButtonGroup.tsx"
import { ButtonLink } from "../button/ButtonLink.tsx"
import { useCopy } from "../copy/copy-context.tsx"
import { domProps, type DomProps } from "../core/dom-props.ts"
import { SrGap } from "../core/sr-gap.tsx"
import { usePageVar } from "../layout/page-vars.ts"
import { Photo, type PhotoCover } from "../photo/Photo.tsx"
import { Truncate } from "../text/Truncate.tsx"
import type { HeadingLevel } from "./Panel.tsx"

export type BannerAction = {
  label: string
  href: string
  /** 새 탭 · 체험 계정 같은 안내 — 설명으로 읽힌다(strip은 title로도 보인다) */
  hint?: string
  isNewTab?: boolean
}

/** block 패널 한 열의 그림 — Photo 데이터. alt가 빈 글이면 장식(패널 640 아래에서 숨김), 뜻 있는 글이면 좁을 때 글 위로 쌓는다 */
export type BannerMedia = {
  /** 없거나 null이면 플레이스홀더(seed 색 · cover 글) */
  src?: string | null
  alt: string
  seed?: string
  cover?: PhotoCover
}

type BannerBlockBase = {
  variant?: "block"
  title: ReactNode
  /** 제목 아래 설명 — href가 있으면 링크 이름에 제목과 함께 들어간다 */
  description?: ReactNode
  headingLevel?: HeadingLevel
  /** 제목 위 짧은 분류 글(20자 안쪽 — Carbon eyebrow) */
  eyebrow?: string
  /** 패널 끝 열의 그림(16:9) */
  media?: BannerMedia
}

export type BannerProps = DomProps &
  (
    | (BannerBlockBase & {
        /** 있으면 배너 전체가 앱 링크 — actions와 함께 못 씀 */
        href?: string
        actions?: never
      })
    | (BannerBlockBase & {
        /** 액션 둘까지 — 앞 = primary 버튼 · 뒤 = 보조 버튼. 있으면 패널 바탕이 옅은 패널 · href와 함께 못 씀 */
        actions: readonly [BannerAction, BannerAction?]
        href?: never
      })
    | {
        variant: "strip"
        /** 넓은 글 — 늘 한 줄, 넘치면 말줄임 + 툴팁 */
        text: string
        /** 좁은 글(부모 640 이하). 없으면 text */
        shortText?: string
        /** 글 끝 링크 하나 — isNewTab이면 새 탭으로 열고, hint(없고 새 탭이면 「(새 탭)」)는 설명으로 읽힌다 */
        action?: BannerAction
        "aria-label": string
      }
  )

type StripProps = Extract<BannerProps, { variant: "strip" }>

function Strip({
  text,
  shortText,
  action,
  isTop = true,
  ...rest
}: StripProps & { isTop?: boolean }) {
  const copy = useCopy()
  const ref = useRef<HTMLDivElement>(null)
  const hintId = useId()
  // 문서 흐름 안이고 고정하지 않는다 — 셸 밖 최소 높이에서만 뺀다(--kui-top-h). 위 밴드가 아닌 자리(바닥 밴드)는 적지 않는다
  usePageVar("--kui-top-h", ref, isTop)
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
      {/* 이름 있는 영역(region) — 헤더 위 밴드는 랜드마크 밖에 놓여 글이 어느 영역에도 들지 않았다(axe region · note는 랜드마크가 아님).
          사이트 공지 밴드를 이름 붙은 region으로 두는 것은 GOV.UK 쿠키 배너와 같은 패턴 */}
      <div {...domProps(dom)} role="region" className="kui-strip">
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

/** block 액션 바 — primary 버튼이 앞(판정 그림 · Polaris CalloutCard · Dawn 버튼 1 · 2) · 안내는 숨긴 설명 */
function BlockActions({
  actions,
}: {
  actions: readonly [BannerAction, BannerAction?]
}) {
  const id = useId()
  const list = actions.filter((a): a is BannerAction => !!a)
  return (
    <div className="kui-banner-actions">
      <ButtonGroup align="start">
        {list.map((a, i) => (
          <ButtonLink
            key={`${i}-${a.href}`}
            href={a.href}
            variant={i === 0 ? "primary" : "secondary"}
            describedBy={a.hint ? `${id}-${i}` : undefined}
            {...(a.isNewTab && { target: "_blank" as const })}
          >
            {a.label}
          </ButtonLink>
        ))}
      </ButtonGroup>
      {list.map(
        (a, i) =>
          a.hint && (
            <span key={i} id={`${id}-${i}`} hidden>
              {a.hint}
            </span>
          )
      )}
    </div>
  )
}

export function Banner(props: BannerProps) {
  if (props.variant === "strip") return <Strip {...props} />
  const {
    title,
    description,
    href,
    actions,
    eyebrow,
    media,
    headingLevel = 2,
    variant: _v,
    ...rest
  } = props
  void _v
  const Heading = `h${headingLevel}` as const
  const decorative = media ? media.alt.trim() === "" : false
  const body = (
    <>
      <div className="kui-banner-body">
        {eyebrow && (
          <>
            <span className="kui-banner-eyebrow">{eyebrow}</span>
            <SrGap />
          </>
        )}
        <Heading className="kui-banner-title">{title}</Heading>
        {/* 제목 ↔ 설명 띄움은 패널 전체 링크일 때만(링크 이름 「제목 설명」) · 설명 글 첫머리에 둔다.
            두 블록 사이에 두면 NVDA 브라우즈 모드가 공백만 든 그 줄을 「빈줄」로 읽었다(원인 가르기 banner 12 · tests/sr-blanks.mjs) */}
        {description && (
          <div className="kui-banner-text">
            {href && <SrGap />}
            {description}
          </div>
        )}
        {actions && <BlockActions actions={actions} />}
      </div>
      {media && (
        <div
          className="kui-banner-media"
          data-decorative={decorative ? "" : undefined}
        >
          <Photo
            src={media.src ?? null}
            alt={media.alt}
            seed={media.seed}
            cover={media.cover}
            placeholder="tone"
            ratio="16:9"
          />
        </div>
      )}
    </>
  )
  const attrs = {
    "data-variant": "block",
    "data-tone": actions ? "soft" : "action",
    "data-media": media ? "end" : undefined,
    className: "kui-banner",
  } as const
  // 패널 너비(640)를 측정하는 영역. 패널 자신은 제 너비를 질의할 수 없어 감싼다(strip의 .kui-strip-box와 같은 패턴)
  return (
    <div className="kui-banner-box">
      {href ? (
        <AppLink {...domProps(rest, "banner")} href={href} {...attrs}>
          {body}
        </AppLink>
      ) : (
        <div {...domProps(rest, "banner")} {...attrs}>
          {body}
        </div>
      )}
    </div>
  )
}

/** 템플릿 안쪽(패키지 밖으로 내보내지 않음) — 위 밴드가 아닌 자리의 strip(셸 없는 템플릿 바닥 밴드). 모양 · 읽기는 Banner strip 그대로이고
 *  셸 밖 최소 높이(--kui-top-h)에 제 높이를 적지 않는다 — 바닥 밴드는 그 최소 높이 안에 든다 */
export function BottomStrip(
  props: Omit<StripProps, "variant"> & { "aria-label": string }
) {
  return <Strip {...props} variant="strip" isTop={false} />
}
