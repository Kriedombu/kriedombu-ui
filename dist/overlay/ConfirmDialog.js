"use client";
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
// 56 확인 다이얼로그 — 버튼으로만 닫힌다(× 없음 · Esc와 바깥도 막음). 대런 웹 · 어드민 components/kit/confirm.tsx · 복원-D 56r
import { AlertDialog } from "@heroui/react";
import { useEffect, useEffectEvent, useId, useRef, useState, } from "react";
import { focusFirstError } from "../behavior/forms.js";
import { Button } from "../button/Button.js";
import { ButtonGroup } from "../button/ButtonGroup.js";
import { WithReason } from "../button/with-reason.js";
import { useCopy } from "../copy/copy-context.js";
import { domProps } from "../core/dom-props.js";
import { useScopeAttrs } from "../core/scope.js";
import { Field } from "../input/Field.js";
import { StatusIcon } from "../status/StatusIcon.js";
import { DialogAlert, DialogBody, DialogLife, OverlayTrigger, } from "./dialog-parts.js";
import { useOverlay, } from "./use-overlay.js";
const isDev = process.env.NODE_ENV !== "production";
const INVALID = '[data-invalid="true"][data-slot], [data-invalid=""][data-slot]';
/** 던진 뒤 — 필드의 오류면 첫 필드로, 아니면 이유를 보인다(앱이 error를 주지 않았으면 기본 글 — 05 50-2) */
export function useFailure(content, error, isWorking) {
    const copy = useCopy();
    const [phase, setPhase] = useState(null);
    const look = useEffectEvent(() => {
        if (error)
            return setPhase(null);
        const isField = Boolean(content.current?.querySelector(INVALID));
        setPhase(isField ? "field" : "unknown");
        if (isField)
            focusFirstError(content.current);
        else if (isDev)
            console.warn("kriedombu-ui: 다이얼로그의 일이 실패했는데 error가 없습니다. 거절 이유를 error로 주십시오.");
    });
    // 앱이 던지기 전에 적은 필드의 오류가 그려진 다음에 본다
    useEffect(() => {
        if (phase !== "look")
            return;
        const t = setTimeout(() => look(), 0);
        return () => clearTimeout(t);
    }, [phase]);
    return {
        start: () => setPhase(null),
        fail: () => setPhase("look"),
        shown: isWorking
            ? null
            : (error ??
                (phase === "unknown"
                    ? { title: copy.command.failed, detail: copy.command.failedBody }
                    : null)),
    };
}
/** 쓰는 쪽이 정하는 처리 중 — 끝날 때까지 기다린다 */
export function usePendingEnd(isPending) {
    const waiting = useRef(null);
    const latest = useRef(isPending);
    useEffect(() => {
        latest.current = isPending;
        if (isPending || !waiting.current)
            return;
        const done = waiting.current;
        waiting.current = null;
        done();
    }, [isPending]);
    return () => new Promise((done) => {
        // 호출한 일이 처리 중을 켠 그림이 나온 다음에 본다
        setTimeout(() => {
            if (latest.current)
                waiting.current = done;
            else
                done();
        }, 50);
    });
}
export const isThenable = (r) => typeof r?.then === "function";
const norm = (s) => s.trim().normalize("NFC");
function Content({ title, children, notes, icon = "danger", tone = "danger", action, pendingLabel, spinnerPlacement, cancel, onConfirm, isPending, busyNote, onAbort, abortLabel, error, isConfirmDisabled = false, disabledReason, confirmText, bodyId, hasText, isWorking, setBusy, onDone, onCancel, }) {
    const copy = useCopy();
    const content = useRef(null);
    const input = useRef(null);
    const controller = useRef(null);
    const running = useRef(false);
    const latestError = useRef(error);
    useEffect(() => {
        latestError.current = error;
    }, [error]);
    const [isAborting, setAborting] = useState(false);
    const [typed, setTyped] = useState("");
    const [mismatch, setMismatch] = useState(false);
    const failure = useFailure(content, error, isWorking);
    const pendingEnd = usePendingEnd(isPending);
    const run = async () => {
        if (running.current || isWorking || isConfirmDisabled)
            return;
        if (confirmText !== undefined && norm(typed) !== norm(confirmText)) {
            setMismatch(true);
            input.current?.focus();
            return;
        }
        running.current = true;
        failure.start();
        setAborting(false);
        setBusy(true);
        const ac = new AbortController();
        controller.current = ac;
        let isOk = false;
        try {
            const r = onConfirm(ac.signal);
            if (isThenable(r)) {
                await r;
                isOk = true;
            }
            else if (isPending !== undefined) {
                await pendingEnd();
                isOk = !latestError.current;
            }
            else
                isOk = true;
        }
        catch {
            // 열린 채 둔다 — 이유는 error로 보인다. 콘솔에 남기지 않는다
        }
        running.current = false;
        controller.current = null;
        setBusy(false);
        setAborting(false);
        // 중단했으면 어떻게 끝났든 닫는다(05 50-3)
        if (isOk || ac.signal.aborted)
            onDone();
        else
            failure.fail();
    };
    const abort = () => {
        if (isAborting)
            return;
        setAborting(true);
        controller.current?.abort();
        onAbort?.();
    };
    const close = cancel ?? copy.confirm.close;
    const stop = abortLabel ?? copy.confirm.abort;
    const typeLabel = confirmText !== undefined ? copy.confirm.typeLabel(confirmText) : undefined;
    // 잠근 이유가 있으면 57 FormDialog 저장 · 페이지 템플릿 주요 액션과 같은 패턴 — 흐린 채 포커스를 받고 이유와 함께 읽힘. 이유가 없으면 비활성
    const reason = isConfirmDisabled && disabledReason ? disabledReason : undefined;
    const buttons = (reasonId) => (_jsxs(ButtonGroup, { children: [_jsx(Button, { variant: "outline", "data-slot": "confirm-cancel", labels: onAbort ? [close, stop] : undefined, isDisabled: isWorking && !onAbort, isPending: isAborting && isWorking, pendingLabel: copy.confirm.aborting, showPendingLabel: Boolean(onAbort), spinnerPlacement: spinnerPlacement, onPress: isWorking ? abort : onCancel, children: isWorking && onAbort ? stop : close }), _jsx(Button, { variant: tone === "danger" ? "danger" : "primary", "data-slot": "confirm-action", isPending: isWorking, ...(reasonId
                    ? {
                        "aria-disabled": "true",
                        "aria-describedby": reasonId,
                        "data-blocked": "",
                    }
                    : { isDisabled: isConfirmDisabled && !isWorking }), pendingLabel: pendingLabel ?? copy.confirm.pending, showPendingLabel: true, spinnerPlacement: spinnerPlacement, onPress: () => void run(), children: action })] }));
    return (_jsxs(_Fragment, { children: [_jsxs(AlertDialog.Header, { className: "kui-dialog-header", children: [icon && (_jsx("span", { className: "kui-dialog-icon", "data-kind": icon, children: _jsx(StatusIcon, { kind: icon === "danger" ? "warning" : icon, size: 20 }) })), _jsx(AlertDialog.Heading, { className: "kui-dialog-title", children: title })] }), _jsxs(DialogBody, { className: "kui-dialog-body", bodyRef: content, children: [_jsxs("div", { id: bodyId, className: "kui-dialog-text", children: [!hasText && (_jsx("span", { className: "kui-sr-only", children: copy.confirm.describe(action) })), children, notes && notes.length > 0 && (_jsx("ul", { className: "kui-dialog-notes", children: notes.map((x, i) => (_jsx("li", { children: x }, i))) }))] }), confirmText !== undefined && (
                    // 필드에서 Enter는 확인(05 50-4) — 다이얼로그에는 폼이 없다
                    _jsx("div", { className: "kui-dialog-type", onKeyDown: (e) => {
                            if (e.key !== "Enter" || e.nativeEvent.isComposing)
                                return;
                            e.preventDefault();
                            void run();
                        }, children: _jsx(Field, { "data-slot": "confirm-type", label: typeLabel, value: typed, onChange: (v) => {
                                setTyped(v);
                                setMismatch(false);
                            }, errorMessage: mismatch ? copy.confirm.typeMismatch : undefined, isPending: isWorking, autoComplete: "off", inputRef: input }) })), _jsx("p", { role: "status", className: "kui-dialog-busy", "data-empty": busyNote === undefined ? "" : undefined, children: isWorking ? busyNote : null }), _jsx(DialogAlert, { error: failure.shown })] }), _jsx(AlertDialog.Footer, { className: "kui-dialog-footer", children: reason ? (_jsx(WithReason, { slot: "confirm-action-reason", reason: reason, render: buttons })) : (buttons()) })] }));
}
export function ConfirmInner({ trigger, isOpen, defaultOpen, onOpenChange, returnFocus, opener, isRefocusOff, ...props }) {
    const scope = useScopeAttrs();
    const bodyId = useId();
    const [busy, setBusy] = useState(false);
    const isWorking = props.isPending ?? busy;
    const overlay = useOverlay({
        trigger,
        isOpen,
        defaultOpen,
        onOpenChange,
        returnFocus,
        isLocked: isWorking,
        opener,
        isRefocusOff,
    });
    const hasText = Boolean(props.children || props.notes?.length);
    return (_jsx(OverlayTrigger, { trigger: trigger, anchor: overlay.anchor, isOpen: overlay.open, onOpenChange: overlay.request, children: _jsx(AlertDialog.Backdrop, { ...scope, ...(!trigger && {
                isOpen: overlay.open,
                onOpenChange: overlay.request,
            }), isDismissable: false, isKeyboardDismissDisabled: true, className: "kui-backdrop", children: _jsx(AlertDialog.Container, { placement: "center", className: "kui-dialog-container", children: _jsxs(AlertDialog.Dialog, { ...domProps(props, "confirm-dialog"), "aria-describedby": bodyId, className: "kui-dialog", children: [_jsx(DialogLife, { onElement: overlay.setDialog }), _jsx(Content, { ...props, bodyId: bodyId, hasText: hasText, isWorking: isWorking, setBusy: setBusy, onDone: overlay.close, onCancel: () => overlay.request(false) })] }) }) }) }));
}
/** 확인 다이얼로그 — 되돌릴 수 없거나 크게 바꾸는 일을 하기 전에 묻는다 */
export function ConfirmDialog(props) {
    return _jsx(ConfirmInner, { ...props });
}
