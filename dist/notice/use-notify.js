"use client";
import { useMemo } from "react";
import { useScope } from "../core/scope.js";
import { notify } from "./toast-store.js";
/** 컴포넌트 안에서 — 연 스코프의 밀도 · radius · 테마를 물려받는 notify(05 50-11 · 50-1) */
export function useNotify() {
    const scope = useScope();
    return useMemo(() => {
        const o = (x) => ({ scope, ...x });
        return {
            success: (t, x) => notify.success(t, o(x)),
            danger: (t, x) => notify.danger(t, o(x)),
            warning: (t, x) => notify.warning(t, o(x)),
            info: (t, x) => notify.info(t, o(x)),
            close: notify.close,
            clear: notify.clear,
        };
    }, [scope]);
}
