"use client";
// 같은 시도는 같은 키(명세 104 · 대런 웹 command/attempt.ts) — 두 번 눌러도, 끊겨 다시 시도해도 서버에서는 한 번
import { useRef } from "react";
const newKey = () => typeof crypto !== "undefined" && crypto.randomUUID
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
export function useAttemptKey({ createKey = newKey } = {}) {
    const attempt = useRef(null);
    return {
        /** 이 내용으로 보낼 키 — 같은 시도면 같은 키 */
        keyFor(sig) {
            if (!attempt.current || attempt.current.sig !== sig)
                attempt.current = { key: createKey(), sig };
            return attempt.current.key;
        },
        /** 결과가 확정됐으면(성공 · 거절) 다음은 새 시도 */
        settle(definitive) {
            if (definitive)
                attempt.current = null;
        },
    };
}
