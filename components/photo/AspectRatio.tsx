// 110 비율 틀 — 1:1 · 4:5(기초 5) + 2:3 · 3:4 · 4:3 · 16:9(D9 결정 115 — 표지 · 세로 사진 · 가로 사진 · 동영상 꼴). 안의 것 하나를 꽉 채우고 넘친 것은 자른다. 서버 컴포넌트에서도 쓴다
import type { ReactNode, Ref } from "react"

import { domProps, type DomProps } from "../core/dom-props.ts"

/** 상품 사진은 1:1 · 4:5 가운데 하나(기초 5 — 한 화면에서 하나만). 나머지 넷은 표지 · 안내 · 배너 그림 자리(D9) */
export type PhotoRatio = "1:1" | "4:5" | "2:3" | "3:4" | "4:3" | "16:9"

export type AspectRatioProps = DomProps & {
  ratio?: PhotoRatio
  /** card = --card-r · photo = --card-r × 0.75 · none = 0 */
  radius?: "card" | "photo" | "none"
  /** 틀 자체는 역할이 없다 — 사진(89)이 실패를 그림 하나로 읽힐 때만 img */
  role?: "img"
  children: ReactNode
}

export function AspectRatio(props: AspectRatioProps) {
  return <RatioFrame {...props} />
}

/** 비율 틀의 몸 — 89 Photo는 ratio="fill"(부모 높이를 채움 · D10 ①)도 넘긴다. 공개 진입점에는 없다(110은 비율 여섯만) */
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
