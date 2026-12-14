"use client";
// 링크 밖의 이동(목록 쿼리)이 도는 동안을 내비게이션 진행 바(72)에 알린다(명세 101 · 어드민 nav-pending.tsx)
import { useEffect, useSyncExternalStore } from "react";
let count = 0;
const listeners = new Set();
const emit = () => listeners.forEach((l) => l());
const subscribe = (l) => {
    listeners.add(l);
    return () => {
        listeners.delete(l);
    };
};
/** 이 값이 참인 동안 내비게이션 진행 바가 돈다 */
export function useNavBusy(isPending) {
    useEffect(() => {
        if (!isPending)
            return;
        count++;
        emit();
        return () => {
            count--;
            emit();
        };
    }, [isPending]);
}
export const useNavBusyCount = () => useSyncExternalStore(subscribe, () => count, () => 0);
