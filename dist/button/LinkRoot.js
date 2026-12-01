"use client";
import { jsx as _jsx } from "react/jsx-runtime";
import { AppLink } from "../behavior/aria-router.js";
import { DownloadAnchor } from "./DownloadAnchor.js";
import { useGroupLocked } from "./group.js";
export function LinkRoot({ download, onStart, scroll, ...props }) {
    const isLocked = useGroupLocked();
    const lock = isLocked && {
        "aria-disabled": true,
        "data-disabled": "true",
        onClick: (e) => e.preventDefault(),
    };
    if (typeof download === "function" || onStart)
        return (_jsx(DownloadAnchor, { ...props, ...lock, isLocked: isLocked, download: download, onStart: onStart }));
    return (_jsx(AppLink, { ...props, ...lock, scroll: scroll, download: download === true ? "" : download }));
}
