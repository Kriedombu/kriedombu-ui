"use client"

// 48 Panel — 읽는 패널(명세 40의 48 · 05 40-1 · 40-2). HeroUI Card를 section · aside · div로 그린다. 그림자 없음
// 원본: 대런 어드민 components/kit/panel.tsx:10-40 · 웹 인라인 카드(home-sections.tsx:25)
import { Card } from "@heroui/react"
import {
  createContext,
  useContext,
  useId,
  type ReactNode,
  type Ref,
} from "react"

import { domProps, type DomProps } from "../core/dom-props.ts"

export type HeadingLevel = 2 | 3 | 4 | 5 | 6
export type PanelTag = "section" | "div" | "aside"

/** AsidePanel 안 — 겹친 aside를 만들지 않는다(05 40-17) */
const InAsideContext = createContext(false)
export const InAsideProvider = InAsideContext.Provider
export const useInAside = () => useContext(InAsideContext)

export type PanelProps = DomProps & {
  /** 그룹 제목 — 제목(heading)으로 찾는다. as="section"이면 섹션 이름 */
  title?: ReactNode
  headingLevel?: HeadingLevel
  /** 제목 아래 보조 글 */
  description?: ReactNode
  /** 헤더 오른쪽(부모 480 이하에서는 아랫줄로 — 05 40-2) */
  actions?: ReactNode
  /** 제목이 없을 때의 이름 */
  "aria-label"?: string
  /** 루트 — 기본 div(역할 없음 · 제목으로 찾음). 페이지의 큰 섹션 하나만 영역(region)이 필요하면 section + 이름(05 40-1).
   *  제목 있는 패널마다 영역이면 한 페이지에 영역이 열 개 넘게 생겨 랜드마크 목록이 쓸모없어진다(결정 174 D1 · APG Landmark Regions 「region은 아껴」) */
  as?: PanelTag
  /** 앱이 제목에 포커스를 보낼 때 — 주면 제목이 tabIndex=-1 */
  titleRef?: Ref<HTMLHeadingElement>
  children?: ReactNode
}

/** 패널의 안쪽 — 54 · 53이 같은 헤더를 쓴다 */
export function PanelFrame({
  title,
  headingLevel = 3,
  description,
  actions,
  as = "div",
  titleRef,
  children,
  slot = "panel",
  className,
  head,
  ...rest
}: PanelProps & {
  slot?: string
  className?: string
  /** 헤더를 통째로 바꾼다(53) */
  head?: (titleId: string) => ReactNode
}) {
  const titleId = useId()
  const inAside = useInAside()
  const label = rest["aria-label"]
  const named = Boolean(title || label)
  // 이름 없는 영역은 만들지 않는다 · aside 안의 aside는 section(05 40-17)
  const tag: PanelTag =
    as === "div" || (as === "section" && !named)
      ? "div"
      : as === "aside" && inAside
        ? named
          ? "section"
          : "div"
        : as
  const Heading = `h${headingLevel}` as const
  const hasHead = Boolean(title || description || actions)
  return (
    <Card
      {...domProps(rest, slot)}
      className={className ?? "kui-panel"}
      aria-labelledby={title && tag !== "div" ? titleId : undefined}
      aria-label={!title && tag !== "div" ? label : undefined}
      render={(p) => {
        const Tag = tag
        return <Tag {...p} />
      }}
    >
      {head
        ? head(titleId)
        : hasHead && (
            <div className="kui-panel-head">
              <div className="kui-panel-titles">
                {title && (
                  <Heading
                    id={titleId}
                    ref={titleRef}
                    tabIndex={titleRef ? -1 : undefined}
                    className="kui-panel-title"
                  >
                    {title}
                  </Heading>
                )}
                {description && (
                  <div className="kui-panel-description">{description}</div>
                )}
              </div>
              {actions && <div className="kui-panel-actions">{actions}</div>}
            </div>
          )}
      {children}
    </Card>
  )
}

export function Panel(props: PanelProps) {
  return <PanelFrame {...props} />
}
