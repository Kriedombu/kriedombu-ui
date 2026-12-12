"use client"

// 49 LinkCard · LinkTiles — 누르는 카드 · 분류 타일(명세 40의 49 · 05 여쭘-5 · 40-3 · 40-4)
// 상자 전체가 링크 하나 — 안에 다른 포커스 위치가 없다. 원본: 대런 웹 components/home/home-sections.tsx:224-264(타일) · :94-221(내 거래 영역)
// card의 이미지 영역 · 위 글 · 가로 형태(D9 결정 115 — 웹 보일러플레이트 ItemCard): 세로는 그림이 위 · 양옆 끝까지(Radix Card + Inset side="top"),
//   가로는 그림 열 96(기초 5 크기 단계)이 안쪽 여백 안 왼쪽 · 위 맞춤 · 글은 오른쪽
import { Check, ChevronRight } from "lucide-react"
import {
  Children,
  useEffect,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from "react"

import { AppLink } from "../behavior/aria-router.tsx"
import { domProps, type DomProps } from "../core/dom-props.ts"
import { SrGap } from "../core/sr-gap.tsx"
import { Tooltip } from "../overlay/Tooltip.tsx"
import { observeSize } from "../core/observe-size.ts"
import { useCardOrientation } from "./card-variant.tsx"

export type LinkCardProps = DomProps & {
  href: string
  layout?: "card" | "tile"
  /** 제목 · 타일 이름 */
  title: string
  /** card의 보조 글 · tile의 수 글 */
  description?: ReactNode
  /** card의 이미지 영역(Photo 자리 표시자 · 플레이스홀더 · 아무 그림) — 장식이면 그 안에서 alt="" */
  media?: ReactNode
  /** card의 제목 위 짧은 글(분류 · 상태) */
  eyebrow?: ReactNode
  /** card의 형태 — vertical 그림 위 · 글 아래(기본) · horizontal 그림 왼쪽 · 글 오른쪽(리스트). 94 CardGrid 안에서는 그리드 orientation이 정한다(다르게 적으면 그리드가 이김 · 개발 경고 — 결정 162 G21) */
  orientation?: "vertical" | "horizontal"
  /** tile의 그림(24 · 선 1.6) */
  icon?: ReactNode
  /** 할 일 · 끝남(05 여쭘-5) — 할 일은 흰 바탕 + 선, 끝남은 회색 + 체크와 글 */
  status?: "todo" | "done"
  /** 상태 글(「완료」) — 앱. 링크 이름에 들어간다 */
  statusText?: string
  /** 이동 중 — 흐리지 않고, 다시 눌러도 나가지 않는다 */
  isPending?: boolean
}

/** 잘렸는지 — 너비가 바뀌거나 글꼴이 늦게 와도 다시 측정한다 */
function useCut(ref: React.RefObject<HTMLElement | null>, text: string) {
  const [cut, setCut] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const measure = () => setCut(el.scrollWidth > el.clientWidth + 1)
    measure()
    const stop = observeSize(el, measure)
    void document.fonts?.ready.then(measure)
    return stop
  }, [ref, text])
  return cut
}

export function LinkCard({
  href,
  layout = "card",
  title,
  description,
  media,
  eyebrow,
  orientation: ownOrientation,
  icon,
  status,
  statusText,
  isPending = false,
  ...rest
}: LinkCardProps) {
  const name = useRef<HTMLSpanElement>(null)
  const cut = useCut(name, title)
  // 방향(결정 162 G21) — 그리드 → 카드 → vertical
  const { orientation, warning: orientationWarning } = useCardOrientation(
    "LinkCard",
    layout === "card" ? ownOrientation : undefined
  )
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" && orientationWarning)
      console.warn(orientationWarning)
  }, [orientationWarning])
  useEffect(() => {
    if (
      process.env.NODE_ENV !== "production" &&
      status === "todo" &&
      !statusText
    )
      console.warn(
        "kriedombu-ui LinkCard: status=todo에 statusText가 없으면 선과 바탕만으로 상태를 전합니다(05 40-3)"
      )
  }, [status, statusText])
  const onClick = (e: MouseEvent) => {
    if (isPending) e.preventDefault()
  }
  const mark = status && statusText && (
    <span className="kui-link-card-status">
      {status === "done" && <Check aria-hidden="true" />}
      {statusText}
    </span>
  )
  const link = (
    <AppLink
      {...domProps(rest, "link-card")}
      href={href}
      data-layout={layout}
      data-orientation={layout === "card" && media ? orientation : undefined}
      data-status={status}
      data-pending={isPending ? "" : undefined}
      aria-busy={isPending || undefined}
      className="kui-link-card"
      onClick={onClick}
    >
      {layout === "tile" ? (
        <>
          {icon && (
            <span className="kui-link-card-icon" aria-hidden="true">
              {icon}
            </span>
          )}
          <span ref={name} className="kui-link-card-name">
            {title}
          </span>
          {description && (
            <>
              <SrGap />
              <span className="kui-link-card-count">{description}</span>
            </>
          )}
          {mark && <SrGap />}
          {mark}
        </>
      ) : (
        <CardBody media={media}>
          {eyebrow && (
            <>
              <span className="kui-link-card-eyebrow">{eyebrow}</span>
              <SrGap />
            </>
          )}
          <span className="kui-link-card-head">
            <span className="kui-link-card-title">{title}</span>
            <ChevronRight
              className="kui-link-card-chevron"
              aria-hidden="true"
            />
          </span>
          {description && (
            <>
              <SrGap />
              <span className="kui-link-card-text">{description}</span>
            </>
          )}
          {mark && <SrGap />}
          {mark}
        </CardBody>
      )}
    </AppLink>
  )
  if (layout !== "tile") return link
  // 잘린 이름에만 툴팁 — 링크 이름에 이미 전체가 있어 설명으로 잇지 않는다
  return (
    <Tooltip content={title} describes={false} isDisabled={!cut}>
      {link}
    </Tooltip>
  )
}

/** card의 글 — 이미지 영역이 있으면 그림 열 + 글 열(가로 형태가 글을 한 열로 묶음), 없으면 글 그대로 */
function CardBody({
  media,
  children,
}: {
  media: ReactNode
  children: ReactNode
}) {
  if (!media) return <>{children}</>
  return (
    <>
      <div className="kui-link-card-media">{media}</div>
      <div className="kui-link-card-body">{children}</div>
    </>
  )
}

export type LinkTilesProps = DomProps & {
  /** 목록 이름 */
  "aria-label"?: string
  /** LinkCard layout="tile"들 */
  children: ReactNode
}

/** 분류 타일 그리드 — 4열, 부모 760 이상 8열, 사이 8 */
export function LinkTiles({ children, ...rest }: LinkTilesProps) {
  return (
    <div className="kui-grid-box" data-slot="link-tiles">
      <ul {...domProps(rest)} className="kui-link-tiles">
        {Children.toArray(children).map((c, i) => (
          <li key={i}>{c}</li>
        ))}
      </ul>
    </div>
  )
}
