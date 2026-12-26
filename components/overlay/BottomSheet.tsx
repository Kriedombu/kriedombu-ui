"use client"

// 59 bottom sheet — 좁은 너비에서 아래에서 올라오는 패널. 손잡이와 × 둘 다(05 50-9). 넓은 화면은 최대 640(--kui-sheet-wide) · 가운데(Material 3)
import { Sheet, type SheetProps } from "./sheet.tsx"

export type BottomSheetProps = SheetProps & {
  /** 손잡이 그림 */
  hasHandle?: boolean
}

export function BottomSheet({ hasHandle = true, ...props }: BottomSheetProps) {
  return (
    <Sheet
      {...props}
      slot="bottom-sheet"
      placement="bottom"
      hasHandle={hasHandle}
    />
  )
}
