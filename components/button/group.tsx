"use client"

// 버튼 그룹(4)이 안의 버튼에게 알리는 것 — 그룹이 처리 중이면 primary 버튼은 처리 중, 나머지는 잠금
import { createContext, useContext, type ReactNode } from "react"

type GroupItem = { isPending: boolean; isMain: boolean }
const GroupItemContext = createContext<GroupItem | null>(null)

export function GroupItemProvider({
  isPending,
  isMain,
  children,
}: GroupItem & { children: ReactNode }) {
  return (
    <GroupItemContext.Provider value={{ isPending, isMain }}>
      {children}
    </GroupItemContext.Provider>
  )
}

/** 버튼 — 자기 처리 중이 앞선다 */
export function useGroupItem(own: {
  isPending?: boolean
  isDisabled?: boolean
}): { isPending?: boolean; isDisabled?: boolean } {
  const g = useContext(GroupItemContext)
  if (!g?.isPending || own.isPending) return own
  return g.isMain
    ? { ...own, isPending: true }
    : { isPending: false, isDisabled: true }
}

/** 링크 — 그룹이 처리 중이면 늘 잠긴다(05 10-4) */
export const useGroupLocked = () =>
  useContext(GroupItemContext)?.isPending ?? false
