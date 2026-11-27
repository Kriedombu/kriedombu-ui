"use client"

// 58 서랍 — 화면 옆에서 나오는 판. 좁은 폭의 필터 · 메뉴
import { Sheet, type SheetProps } from "./sheet.tsx"

export type DrawerProps = SheetProps & {
  /** 메뉴는 왼쪽, 필터는 오른쪽 */
  placement?: "left" | "right"
  /** menu 288(좁으면 85%) · panel 320(384까지, 화면 85%) */
  size?: "menu" | "panel"
}

export function Drawer({
  placement = "left",
  size = "panel",
  ...props
}: DrawerProps) {
  return <Sheet {...props} slot="drawer" placement={placement} size={size} />
}
