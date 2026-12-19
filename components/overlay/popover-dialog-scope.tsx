"use client"

// 안에 Dialog를 두는 팝오버의 바깥 칸 — 연 버튼 이름을 떼는 래퍼(Popover · DateRangePicker · FilterPick)
// react-aria DialogTrigger는 팝오버 칸에 aria-labelledby(연 버튼 id)를 넘긴다. 칸 자신이 대화상자일 때의 이름인데,
// 안에 Dialog(role=dialog · 제목이 이름)가 있으면 react-aria Popover는 칸의 role을 비우고 이름만 남긴다.
// 역할 없는 칸의 이름은 axe aria-prohibited-attr(검토 필요)이고, 그 이름이 「내용」으로 세어져 포털로 붙은 칸이 랜드마크 밖 글이 된다(axe region).
// 이름은 안의 Dialog가 갖는다 — 칸에서 뗀다
import type { ReactNode } from "react"
import { PopoverContext, useSlottedContext } from "react-aria-components"

export function PopoverDialogScope({ children }: { children: ReactNode }) {
  const ctx = useSlottedContext(PopoverContext)
  if (!ctx) return children
  const { "aria-labelledby": _drop, ...rest } = ctx
  void _drop
  return (
    <PopoverContext.Provider value={rest}>{children}</PopoverContext.Provider>
  )
}
