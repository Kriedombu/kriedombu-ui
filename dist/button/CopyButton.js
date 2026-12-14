"use client";
import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { Check, Copy, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useCopy } from "../copy/copy-context.js";
import { domProps } from "../core/dom-props.js";
import { Button } from "./Button.js";
import { IconLabel } from "./IconLabel.js";
/** 클립보드가 막힌 브라우저 · 안전하지 않은 주소 — 화면 밖 텍스트 필드로 한 번 더 */
function copyByArea(text) {
    const had = document.activeElement;
    // 다이얼로그 안이면 다이얼로그 안에 — 밖에 두면 다이얼로그가 포커스를 되찾아 복사할 글이 풀린다
    const host = had?.closest('[role="dialog"], [role="alertdialog"]') ?? document.body;
    const area = document.createElement("textarea");
    area.value = text;
    area.readOnly = true;
    area.tabIndex = -1;
    area.setAttribute("aria-hidden", "true");
    area.style.cssText =
        "position:fixed;inset:0 auto auto 0;width:1px;height:1px;padding:0;border:0;opacity:0;font-size:16px";
    host.append(area);
    area.focus({ preventScroll: true });
    area.select();
    area.setSelectionRange(0, text.length);
    try {
        return document.execCommand("copy");
    }
    catch {
        return false;
    }
    finally {
        area.remove();
        had?.focus({ preventScroll: true });
    }
}
async function copyText(text) {
    if (!text)
        return false;
    try {
        await navigator.clipboard.writeText(text);
        return true;
    }
    catch {
        return copyByArea(text);
    }
}
const ICON = {
    idle: _jsx(Copy, { size: 16 }),
    done: _jsx(Check, { size: 16 }),
    failed: _jsx(X, { size: 16 }),
};
export function CopyButton({ value, label, copiedLabel, failedLabel, accessibleLabel, onCopied, onFailed, resetMs = 1500, size = "md", ...rest }) {
    const copy = useCopy();
    const [result, setResult] = useState("idle");
    /** 누를 때마다 새 읽을 글 */
    const [turn, setTurn] = useState(0);
    const press = useRef(0);
    const timer = useRef(undefined);
    useEffect(() => () => clearTimeout(timer.current), []);
    const text = {
        idle: label ?? copy.copy.label,
        done: copiedLabel ?? copy.copy.done,
        failed: failedLabel ?? copy.copy.failed,
    };
    const shown = (r) => _jsx(IconLabel, { icon: ICON[r], children: text[r] });
    const go = async () => {
        const me = ++press.current;
        let ok = false;
        try {
            ok = await copyText(typeof value === "function" ? value() : value);
        }
        catch {
            ok = false;
        }
        if (ok)
            onCopied?.();
        else
            onFailed?.();
        // 뒤에 다시 눌렀으면 결과는 마지막 클릭이 보인다
        if (press.current !== me)
            return;
        clearTimeout(timer.current);
        setTurn(me);
        setResult(ok ? "done" : "failed");
        if (ok)
            timer.current = setTimeout(() => setResult("idle"), resetMs);
    };
    return (_jsxs(_Fragment, { children: [_jsx(Button, { ...domProps(rest, "copy-button"), "data-result": result, variant: "outline", size: size, "aria-label": accessibleLabel &&
                    (result === "idle"
                        ? accessibleLabel
                        : copy.copyButton.resultName(accessibleLabel, text[result])), labels: [shown("idle"), shown("done"), shown("failed")], onPress: go, children: shown(result) }), _jsx("span", { role: "status", className: "kui-sr-only", children: result !== "idle" && _jsx("span", { children: text[result] }, turn) })] }));
}
