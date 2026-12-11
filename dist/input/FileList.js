"use client";
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
// 파일 목록(명세 20) — 파일마다 상태. 상태는 앱이 준 대로만 바뀐다. 사진 순서 관리는 92
import { X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "../button/Button.js";
import { IconButton } from "../button/IconButton.js";
import { RetryButton } from "../button/RetryButton.js";
import { useCopy } from "../copy/copy-context.js";
import { domProps } from "../core/dom-props.js";
import { SrGap } from "../core/sr-gap.js";
import { StatusIcon } from "../status/StatusIcon.js";
import { Truncate } from "../text/Truncate.js";
/** 끝난 순간 · 실패한 순간만 한 번 읽는다(05 20-26) */
function useSpoken(items, copy) {
    const [text, setText] = useState("");
    const [seen, setSeen] = useState(items);
    if (seen !== items) {
        setSeen(items);
        const said = [];
        for (const x of items) {
            const was = seen.find((y) => y.id === x.id);
            if (!was || was.status === x.status)
                continue;
            if (x.status === "done")
                said.push(copy.done(x.name));
            if (x.status === "error")
                said.push(copy.failed(x.name, x.error ?? ""));
        }
        if (said.length)
            setText(said.join(" "));
    }
    return text;
}
export function FileList({ items, fallbackRef, ...rest }) {
    const copy = useCopy().file;
    const root = useRef(null);
    const spoken = useSpoken(items, copy);
    const gone = useRef(null);
    // 줄이 사라진 뒤 — 다음 줄의 같은 단추, 없으면 올리기 단추
    useEffect(() => {
        const g = gone.current;
        if (!g || items.some((x) => x.id === g.id))
            return;
        gone.current = null;
        const same = [
            ...(root.current?.querySelectorAll(`[data-action="${g.action}"]`) ?? []),
        ].find((b) => Number(b.closest("[data-index]")?.dataset.index) >= g.index);
        const el = same ?? fallbackRef?.current;
        el?.focus();
    }, [items, fallbackRef]);
    const leave = (x, index, action, run) => {
        gone.current = { id: x.id, index, action };
        run();
    };
    return (_jsxs(_Fragment, { children: [_jsx("ul", { ...domProps(rest, "file-list"), ref: root, className: "kui-file-list", "aria-label": domProps(rest)["aria-label"] ?? copy.list, children: items.map((x, i) => {
                    const a = x.actions ?? {};
                    const any = x.status === "uploading" && x.progress === undefined;
                    const pct = Math.min(100, Math.max(0, Math.round(x.progress ?? 0)));
                    return (_jsxs("li", { className: "kui-file-item", "data-index": i, "data-status": x.status, children: [_jsx(Truncate, { children: x.name }), _jsxs("span", { className: "kui-file-actions", children: [a.onCancel && (_jsx(Button, { variant: "ghost", "data-action": "cancel", "aria-label": copy.cancelOne(x.name), onPress: () => leave(x, i, "cancel", a.onCancel), children: copy.cancel })), a.onPreview && (_jsx(Button, { variant: "ghost", "aria-label": copy.previewOne(x.name), onPress: a.onPreview, children: copy.preview })), a.onReplace && (_jsx(Button, { variant: "ghost", "aria-label": copy.replaceOne(x.name), onPress: a.onReplace, children: copy.replace })), a.onRetry && (_jsx(RetryButton, { "aria-label": copy.retryOne(x.name), onRetry: a.onRetry })), a.onRemove && (_jsx(IconButton, { variant: "ghost", label: copy.removeOne(x.name), icon: _jsx(X, { size: 16 }), "data-action": "remove", onPress: () => leave(x, i, "remove", a.onRemove) }))] }), x.status === "uploading" && (_jsx("div", { role: "progressbar", className: "kui-file-bar", "data-any": any ? "" : undefined, "aria-label": copy.progress(x.name), "aria-valuemin": any ? undefined : 0, "aria-valuemax": any ? undefined : 100, "aria-valuenow": any ? undefined : pct, children: _jsx("i", { style: any ? undefined : { width: `${pct}%` } }) })), x.status === "error" && x.error ? (_jsxs("div", { className: "kui-file-meta", "data-kind": "error", children: [_jsx(StatusIcon, { kind: "danger", size: 14 }), _jsx(SrGap, {}), _jsx("span", { children: x.error })] })) : x.status === "uploading" ? (_jsxs("div", { className: "kui-file-meta", children: [_jsx(SrGap, {}), any ? copy.uploadingAny : copy.uploading(pct)] })) : (x.meta && (
                            // 낭독 경계는 글 첫머리에 — 이름 뒤에 두면 잘린 이름(초점 자리)과 단추 사이에서 「빈줄」로 읽힌다(결정 194)
                            _jsxs("div", { className: "kui-file-meta", children: [_jsx(SrGap, {}), x.meta] })))] }, x.id));
                }) }), _jsx("span", { role: "status", className: "kui-sr-only", "data-file-spoken": "", children: spoken })] }));
}
