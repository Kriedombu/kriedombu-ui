"use client";
import { jsx as _jsx } from "react/jsx-runtime";
// 단추 줄(4)이 안의 단추에게 알리는 것 — 줄이 처리 중이면 주 단추는 처리 중, 나머지는 잠금
import { createContext, useContext } from "react";
const GroupItemContext = createContext(null);
export function GroupItemProvider({ isPending, isMain, children, }) {
    return (_jsx(GroupItemContext.Provider, { value: { isPending, isMain }, children: children }));
}
/** 단추 — 자기 처리 중이 앞선다 */
export function useGroupItem(own) {
    const g = useContext(GroupItemContext);
    if (!g?.isPending || own.isPending)
        return own;
    return g.isMain
        ? { ...own, isPending: true }
        : { isPending: false, isDisabled: true };
}
/** 링크 — 줄이 처리 중이면 늘 잠긴다(05 10-4) */
export const useGroupLocked = () => useContext(GroupItemContext)?.isPending ?? false;
