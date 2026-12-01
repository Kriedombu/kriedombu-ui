"use client";
import { jsx as _jsx } from "react/jsx-runtime";
import { useRef } from "react";
export function DownloadAnchor({ download, onStart, isLocked = false, children, ...props }) {
    const last = useRef(0);
    return (_jsx("a", { ...props, download: typeof download === "string" ? download : "", onClick: (e) => {
            // 0.5초 안의 두 번째 누름은 버린다(05 30-38)
            const again = e.timeStamp - last.current < 500 && last.current;
            if (isLocked || again) {
                e.preventDefault();
                return;
            }
            last.current = e.timeStamp;
            if (typeof download === "function")
                e.currentTarget.download = download();
            onStart?.();
        }, children: children }));
}
