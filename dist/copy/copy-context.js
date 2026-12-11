"use client";
import { jsx as _jsx, Fragment as _Fragment } from "react/jsx-runtime";
import { createContext, useContext, useMemo } from "react";
import { ko } from "./ko.js";
const CopyContext = createContext(ko);
export function mergeCopy(over, base = ko) {
    const out = { ...base };
    for (const [k, v] of Object.entries(over)) {
        const b = out[k];
        out[k] =
            v && typeof v === "object" && b && typeof b === "object"
                ? { ...b, ...v }
                : v;
    }
    return out;
}
/** 글을 통째로 바꾼다 — 함수 값이 있어 앱의 클라이언트 파일에서 쓴다 */
export function CopyProvider({ copy, children, }) {
    const base = useContext(CopyContext);
    const value = useMemo(() => mergeCopy(copy, base), [copy, base]);
    return _jsx(CopyContext.Provider, { value: value, children: children });
}
export const useCopy = () => useContext(CopyContext);
/** 서버 컴포넌트가 기본 글을 그릴 때 — 글 하나만 클라이언트로 */
export function CopyText({ pick, }) {
    const c = useCopy();
    const text = {
        "link.newTab": c.link.newTab,
        emptyValue: c.emptyValue,
        "filter.on": c.filter.on,
        "filter.off": c.filter.off,
    }[pick];
    return _jsx(_Fragment, { children: text });
}
