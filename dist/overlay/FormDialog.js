"use client";
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
// 57 폼 다이얼로그 · 안내 다이얼로그 — Esc · 바깥 · ×로 닫힌다. 바뀐 것이 있으면 넷(Esc · 바깥 · × · 취소) 모두 안내를 거친다(명세 50 공통 가 2).
// 필드 검사와 거절 처리는 대런 웹 order-actions.tsx · 어드민 suspend-dialogs.tsx에서, 닫는 법은 판정에서
import { Modal } from "@heroui/react";
import { useEffect, useRef, useState, } from "react";
import { holdAsk, useLeaveGuard } from "../behavior/leave-guard-store.js";
import { Button } from "../button/Button.js";
import { ButtonGroup } from "../button/ButtonGroup.js";
import { useCopy } from "../copy/copy-context.js";
import { domProps } from "../core/dom-props.js";
import { useScopeAttrs } from "../core/scope.js";
import { ConfirmInner, isThenable, useFailure, usePendingEnd, } from "./ConfirmDialog.js";
import { DialogAlert, DialogBody, DialogLife, DialogX, OverlayTrigger, useFieldLock, } from "./dialog-parts.js";
import { useOverlay } from "./use-overlay.js";
import { useRenderState } from "../core/render-state.js";
const FIELD = [
    "[data-focus-target]",
    'input:not([type="hidden"], :disabled, [tabindex="-1"])',
    "textarea:not(:disabled)",
    'select:not(:disabled, [tabindex="-1"])',
    '[contenteditable="true"]',
    "button:not(:disabled)",
].join();
function FormContent({ children, footer, onSubmit, isPending, pendingLabel, spinnerPlacement, submitLabel, cancel, tone = "primary", error, isWorking, setBusy, onDone, onCancel, onField, }) {
    const copy = useCopy();
    const content = useRef(null);
    const running = useRef(false);
    const latestError = useRef(error);
    useEffect(() => {
        latestError.current = error;
    }, [error]);
    const failure = useFailure(content, error, isWorking);
    const pendingEnd = usePendingEnd(isPending);
    useFieldLock(content, isWorking);
    // 처음 포커스는 첫 필드 — 앱이 autoFocus를 준 필드가 있으면 그대로
    useEffect(() => {
        const el = content.current;
        if (!el || el.contains(document.activeElement))
            return;
        el.querySelector(FIELD)?.focus();
    }, []);
    const submit = async (e) => {
        // 안에서 연 다른 다이얼로그의 폼이 낸 것은 이 폼의 일이 아니다(포털도 React 트리로 올라온다)
        if (e.target !== e.currentTarget)
            return;
        e.preventDefault();
        if (running.current || isWorking)
            return;
        running.current = true;
        failure.start();
        setBusy(true);
        let isOk = false;
        try {
            const r = onSubmit(e);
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
            // 열린 채 둔다 — 값은 그대로, 이유는 error나 필드의 오류로
        }
        running.current = false;
        setBusy(false);
        if (isOk)
            onDone();
        else
            failure.fail();
    };
    return (_jsxs("form", { noValidate: true, className: "kui-dialog-form", onSubmit: (e) => void submit(e), children: [_jsxs(DialogBody, { className: "kui-dialog-body", bodyRef: content, children: [_jsx("div", { className: "kui-dialog-fields", onFocus: (e) => onField(e.target), children: children }), _jsx(DialogAlert, { error: failure.shown })] }), _jsxs(Modal.Footer, { className: "kui-dialog-footer", children: [footer && _jsx("div", { className: "kui-dialog-extra", children: footer }), _jsxs(ButtonGroup, { children: [_jsx(Button, { variant: "outline", "data-slot": "form-cancel", isDisabled: isWorking, onPress: onCancel, children: cancel ?? copy.form.cancel }), _jsx(Button, { type: "submit", variant: tone === "danger" ? "danger" : "primary", "data-slot": "form-submit", isPending: isWorking, pendingLabel: pendingLabel ?? copy.form.pending, showPendingLabel: true, spinnerPlacement: spinnerPlacement, children: submitLabel ?? copy.form.save })] })] })] }));
}
/** 폼 다이얼로그 · 안내 다이얼로그(kind="info") */
export function FormDialog(props) {
    const { trigger, isOpen, defaultOpen, onOpenChange, title, children, footer, returnFocus, ...rest } = props;
    const form = props.kind === "info" ? null : props;
    const copy = useCopy();
    const scope = useScopeAttrs();
    const [busy, setBusy] = useState(false);
    const [isAsking, setAsking] = useRenderState(false);
    const lastField = useRef(null);
    const isLeaving = useRef(false);
    const isWorking = form ? (form.isPending ?? busy) : false;
    const isDirty = Boolean(form?.isDirty);
    const overlay = useOverlay({
        trigger,
        isOpen,
        defaultOpen,
        onOpenChange,
        returnFocus,
        isLocked: isWorking,
        onCloseRequest: () => {
            if (!isDirty)
                return false;
            setAsking(true);
            return true;
        },
    });
    if (!overlay.open && isAsking)
        setAsking(false);
    useEffect(() => {
        if (overlay.open)
            return;
        isLeaving.current = false;
        lastField.current = null;
    }, [overlay.open]);
    // 브라우저를 떠나는 것 · 뒤로 가기는 61이 묻는다(안내는 하나만)
    useLeaveGuard({ isDirty: overlay.open && isDirty });
    useEffect(() => {
        if (isAsking)
            return holdAsk();
    }, [isAsking]);
    return (_jsx(OverlayTrigger, { trigger: trigger, anchor: overlay.anchor, isOpen: overlay.open, onOpenChange: overlay.request, children: _jsx(Modal.Backdrop, { ...scope, ...(!trigger && {
                isOpen: overlay.open,
                onOpenChange: overlay.request,
            }), isDismissable: true, className: "kui-backdrop", children: _jsx(Modal.Container, { placement: "center", className: "kui-dialog-container", children: _jsxs(Modal.Dialog, { ...domProps(rest, "form-dialog"), "data-kind": form ? "form" : "info", className: "kui-dialog", children: [_jsx(DialogLife, { onElement: overlay.setDialog }), _jsx(DialogX, { label: copy.form.close, isDisabled: isWorking }), _jsx(Modal.Header, { className: "kui-dialog-header", "data-close": "", children: _jsx(Modal.Heading, { className: "kui-dialog-title", children: title }) }), form ? (_jsx(FormContent, { ...form, isWorking: isWorking, setBusy: setBusy, onDone: overlay.close, onCancel: () => overlay.request(false), onField: (el) => {
                                lastField.current = el;
                            } })) : (_jsxs(_Fragment, { children: [_jsx(DialogBody, { className: "kui-dialog-body", children: _jsx("div", { className: "kui-dialog-text", children: children }) }), footer && (_jsx(Modal.Footer, { className: "kui-dialog-footer", children: _jsx(ButtonGroup, { children: footer }) }))] })), _jsx(ConfirmInner, { "data-leave": "dialog", isOpen: isAsking, onOpenChange: setAsking, icon: "warning", tone: "primary", title: copy.form.leaveTitle, cancel: copy.form.leaveStay, action: copy.form.leaveGo, opener: () => lastField.current, isRefocusOff: () => isLeaving.current, onConfirm: () => {
                                isLeaving.current = true;
                                overlay.close();
                            }, children: copy.form.leaveBody })] }) }) }) }));
}
