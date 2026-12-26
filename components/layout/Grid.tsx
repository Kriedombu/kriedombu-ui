// 94 CardGrid · Columns · Split — 카드 그리드 · 같은 너비 두세 열 · 본문과 사이드 영역 · 왼쪽 필터 영역(명세 40의 94 · 묶음 공통 다 · 05 40-1 · 40-26 · 40-27)
// 열 수를 적지 않는다 — 화면이 작게 · 보통 · 크게를 고르고 끝까지 채운다. 보는 너비는 화면이 아니라 루트(부모) 너비
// 그리드가 안 카드의 variant(cardVariant) · 세로 이미지 영역 비율(photoRatio)을 정하고 카드는 따른다(ul의 data-card · data-photo-ratio)
// 서버 컴포넌트에서도 그린다
import { Children, type ReactNode } from "react"

import {
  ProductCardScope,
  type ProductCardVariant,
} from "../card/card-variant.tsx"
import { domProps, type DomProps } from "../core/dom-props.ts"
import type { PhotoRatio } from "../photo/AspectRatio.tsx"
import type { CollapseBelow, LayoutGap } from "./Container.tsx"

export type CardGridProps = DomProps & {
  /** 안의 50 ProductCard variant — 그리드 틈이 함께 정해진다(flush 열 16 · 행 max(--card-p, 16) · inset 그 0.75). 카드에는 variant를 적지 않는다 */
  cardVariant?: ProductCardVariant
  /** 카드마다 항목 하나(li로 감싼다) */
  children: ReactNode
} & (
    | {
        /** vertical 그림 위 · 글 아래 카드(기본) · horizontal 가로 카드(그림 96 왼쪽 · 글 오른쪽 — 50 ProductCard · 49 LinkCard). 그리드 하나에 방향 하나 — 카드에는 적지 않는다 */
        orientation?: "vertical"
        /** sm 작게 · md 보통 · lg 크게 */
        size?: "sm" | "md" | "lg"
        /** 안의 50 ProductCard 세로 이미지 영역 비율(사진 · media 모두) — 그리드 하나에 비율 하나(Shopify Dawn 섹션 image_ratio). 카드에는 비율을 적지 않는다(적으면 그리드가 이김 · 개발 경고) */
        photoRatio?: PhotoRatio
      }
    | {
        /** 가로 카드 그리드 — 최소 열 너비 256으로 끝까지 채운다(1280 페이지 열에서 네 열 · 좁으면 한 열). 틈은 세로 카드와 같은 그리드 값 */
        orientation: "horizontal"
        /** 가로 카드 최소 열 너비는 하나(256) — 크기를 고르지 않는다 */
        size?: never
        /** 가로 형태는 그리드 비율을 따르지 않는다(안 그림 비율 그대로) */
        photoRatio?: never
      }
  )

/** 카드 줄 세우기 — 목록(ul)이라 「몇 개 가운데 몇 번째」가 읽힌다 */
export function CardGrid({
  size = "md",
  cardVariant = "flush",
  photoRatio = "1:1",
  orientation = "vertical",
  children,
  "aria-label": label,
  "aria-labelledby": labelledBy,
  ...rest
}: CardGridProps) {
  // 이름(aria-label · aria-labelledby)은 목록(ul)에 — 바깥 div는 역할이 없어 이름을 받을 수 없다(ARIA 1.2 「이름 금지」 · axe aria-prohibited-attr)
  return (
    <div
      {...domProps(rest, "card-grid")}
      data-size={size}
      className="kui-grid-box"
    >
      <ul
        aria-label={label as string | undefined}
        aria-labelledby={labelledBy as string | undefined}
        className="kui-card-grid"
        data-size={size}
        data-card={cardVariant}
        data-photo-ratio={photoRatio}
        data-orientation={orientation}
      >
        <ProductCardScope
          variant={cardVariant}
          ratio={photoRatio}
          orientation={orientation}
        >
          {Children.toArray(children).map((c, i) => (
            <li key={i} data-size={size} className="kui-card-grid-item">
              {c}
            </li>
          ))}
        </ProductCardScope>
      </ul>
    </div>
  )
}

export type ColumnsProps = DomProps & {
  count?: 2 | 3
  /** panel 패널 그룹(부모 640 · 16) · field 폼 필드(560 · --k) · section 설정 섹션 카드(760 · --card-p) — 접힘 임계값과 사이의 기본 */
  kind?: "panel" | "field" | "section"
  /** 사이 — 없으면 kind의 값 */
  gap?: LayoutGap
  /** 부모 너비가 이보다 좁으면 한 열 — 없으면 kind의 값(640 · 560 · 760) */
  collapseBelow?: CollapseBelow
  /** 한 줄 칸의 세로 맞춤 — start 위에서 내용 높이(기본) · stretch 칸이 줄 높이로 늘고 칸의 패널(Panel 등 서피스 — 칸 바로 아래 하나)이 그 높이를 채움(카드 줄 높이 맞춤 · CSS Grid align-items) */
  align?: "start" | "stretch"
  children: ReactNode
}

const KIND_COLLAPSE: Record<
  NonNullable<ColumnsProps["kind"]>,
  CollapseBelow
> = {
  panel: 640,
  field: 560,
  section: 760,
}

/** 같은 너비 두세 열 — 부모 너비가 임계값보다 좁으면 한 열 */
export function Columns({
  count = 2,
  kind = "panel",
  gap,
  collapseBelow = KIND_COLLAPSE[kind],
  align = "start",
  children,
  ...rest
}: ColumnsProps) {
  return (
    <div
      {...domProps(rest, "columns")}
      data-kind={kind}
      data-count={count}
      className="kui-grid-box"
    >
      <div
        className="kui-columns"
        data-kind={kind}
        data-count={count}
        data-gap={gap}
        data-collapse={collapseBelow}
        data-align={align === "stretch" ? align : undefined}
      >
        {children}
      </div>
    </div>
  )
}

export type SplitProps = DomProps & {
  /** 사이드 영역 너비 */
  asideWidth?: 256 | 320
  /** 두 열 — 둘째가 비면 한 열(filter는 첫째가 왼쪽 패널 · aside asideAt="start"는 첫째가 시작 쪽 사이드 영역) */
  children: ReactNode
} & (
    | {
        /** aside 본문 + 사이드 영역(부모 800) · half 반반(부모 760) · filter 왼쪽 필터 영역 208 + 본문(부모 760 — 영역 오른쪽 1px separator 세로선 · 영역마다 위아래 --sec, 페이지 본문 위치를 대신함 · 760 아래는 왼쪽 패널을 숨김 — 필터는 FilterToggle 안 드로어) */
        layout?: "aside"
        /** 사이드 영역 쪽 — end 끝(기본 · 둘째 자식) · start 시작(첫째 자식 — 좁은 그림 + 글. DOM 순서 = 보이는 순서 · 너비 · 임계값은 그대로 · 쌓이면 시작 열이 위에서 제 너비 그대로 시작선 맞춤 — Primer PageLayout.Pane position) */
        asideAt?: "start" | "end"
      }
    | {
        layout: "half" | "filter"
        /** 사이드 영역 쪽은 aside만 */
        asideAt?: never
      }
  )

/** 본문과 사이드 영역 · 반반 · 왼쪽 필터 영역 — 영역마다 따로 세로로 쌓이고, 사이드 영역 안의 요약 패널이 sticky로 붙을 공간을 가진다 */
export function Split({
  layout = "aside",
  asideWidth = 320,
  asideAt = "end",
  children,
  ...rest
}: SplitProps) {
  const cells = Children.toArray(children)
  return (
    <div
      {...domProps(rest, "split")}
      data-layout={layout}
      className="kui-grid-box"
    >
      <div
        className="kui-split"
        data-layout={layout}
        data-aside={asideWidth}
        data-aside-at={layout === "aside" ? asideAt : undefined}
        data-single={cells.length < 2 ? "" : undefined}
      >
        {cells.map((c, i) => (
          <div key={i} className="kui-split-cell">
            {c}
          </div>
        ))}
      </div>
    </div>
  )
}

export type FilterToggleProps = DomProps & {
  /** 필터 드로어 버튼(36 FilterDrawer — 놓임은 placement="auto"로 화면 너비에 맞춤) */
  children: ReactNode
}

/** 왼쪽 필터 영역(Split filter · ListPage filter)이 숨는 너비(그 영역 상자 760 아래)에서만 보이는 영역 — 필터 드로어 버튼을 담는다.
 *  영역과 버튼이 같은 기준(Split filter 상자의 컨테이너 쿼리 kui-filter) 하나로 바뀌어 둘이 함께 보이거나 함께 사라지지 않는다(Primer PageLayout.Pane hidden) */
export function FilterToggle({ children, ...rest }: FilterToggleProps) {
  return (
    <div {...domProps(rest, "filter-toggle")} className="kui-filter-toggle">
      {children}
    </div>
  )
}
