// 110 비율 템플릿 — 1:1 · 4:5(기초 5) + 2:3 · 3:4 · 4:3 · 16:9(D9 결정 115 — 표지 · 세로 사진 · 가로 사진 · 동영상 형태). 안의 것 하나를 꽉 채우고 넘친 것은 자른다. 서버 컴포넌트에서도 쓴다
import type { ReactNode, Ref } from "react"

import { domProps, type DomProps } from "../core/dom-props.ts"

/** 비율 여섯 — 1:1 · 4:5(기초 5 상품 사진) · 2:3 · 3:4 · 4:3 · 16:9(D9 표지 · 안내 · 배너 이미지 영역). 상품 카드 그림 템플릿은 그리드 하나가 이 가운데 하나를 고른다(94 CardGrid photoRatio · 기본 1:1 — 결정 161 G10) */
export type PhotoRatio = "1:1" | "4:5" | "2:3" | "3:4" | "4:3" | "16:9"

export type AspectRatioProps = DomProps & {
  ratio?: PhotoRatio
  /** card = --card-r · photo = --card-r × 0.75 · none = 0 */
  radius?: "card" | "photo" | "none"
  /** 템플릿 자체는 역할이 없다 — 사진(89)이 실패를 그림 하나로 읽힐 때만 img */
  role?: "img"
  children: ReactNode
}

export function AspectRatio(props: AspectRatioProps) {
  return <RatioFrame {...props} />
}

/** 비율 템플릿의 몸 — 89 Photo는 ratio="fill"(부모 높이를 채움 · D10 ①)도 전달한다. 공개 진입점에는 없다(110은 비율 여섯만) */
export function RatioFrame({
  ratio = "1:1",
  radius = "photo",
  role,
  frameRef,
  children,
  ...rest
}: Omit<AspectRatioProps, "ratio"> & {
  ratio?: PhotoRatio | "fill"
  frameRef?: Ref<HTMLDivElement>
}) {
  return (
    <div
      {...domProps(rest, "aspect-ratio")}
      ref={frameRef}
      data-ratio={ratio}
      data-round={radius}
      role={role}
      className="kui-aspect"
    >
      {children}
    </div>
  )
}
