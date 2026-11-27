// 110 비율 틀 — 1:1 · 4:5 둘뿐(기초 5). 안의 것 하나를 꽉 채우고 넘친 것은 자른다. 서버 컴포넌트에서도 쓴다
import type { ReactNode } from "react"

import { domProps, type DomProps } from "../core/dom-props.ts"

export type PhotoRatio = "1:1" | "4:5"

export type AspectRatioProps = DomProps & {
  ratio?: PhotoRatio
  /** card = --card-r · photo = --card-r × 0.75 · none = 0 */
  radius?: "card" | "photo" | "none"
  /** 틀 자체는 역할이 없다 — 사진(89)이 실패를 그림 하나로 읽힐 때만 img */
  role?: "img"
  children: ReactNode
}

export function AspectRatio({
  ratio = "1:1",
  radius = "photo",
  role,
  children,
  ...rest
}: AspectRatioProps) {
  return (
    <div
      {...domProps(rest)}
      data-slot={(rest["data-slot"] as string | undefined) ?? "aspect-ratio"}
      data-ratio={ratio}
      data-round={radius}
      role={role}
      className="kui-aspect"
    >
      {children}
    </div>
  )
}
