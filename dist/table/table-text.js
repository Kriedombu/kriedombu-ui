"use client";
import { Fragment as _Fragment, jsx as _jsx } from "react/jsx-runtime";
// 서버 컴포넌트(44 · 45 · 46 · 42)가 기본 글 하나를 그릴 때 — 글 한 줄만 클라이언트로
import { useCopy } from "../copy/copy-context.js";
export function TableText({ pick }) {
    const c = useCopy();
    switch (pick) {
        case "list.emptyNone":
            return _jsx(_Fragment, { children: c.list.emptyNone });
        case "list.unread":
            return _jsx(_Fragment, { children: c.list.unread });
        case "timeline.empty":
            return _jsx(_Fragment, { children: c.timeline.empty });
        default:
            return _jsx(_Fragment, { children: c.emptyValue });
    }
}
