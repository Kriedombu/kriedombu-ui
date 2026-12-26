"use client";
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
// 57 폼 다이얼로그 · 안내 다이얼로그 — Esc · 바깥 · ×로 닫힌다. 바뀐 것이 있으면 넷(Esc · 바깥 · × · 취소) 모두 안내를 거친다(명세 50 공통 가 2).
// 필드 검사와 거절 처리는 대런 웹 order-actions.tsx · 어드민 suspend-dialogs.tsx에서, 닫는 법은 판정에서
import { Modal } from "@heroui/react";
import { useEffect, useId, useRef, useState, } from "react";
import { holdAsk, useLeaveGuard } from "../behavior/leave-guard-store.js";
import { Button } from "../button/Button.js";
import { ButtonGroup } from "../button/ButtonGroup.js";
import { WithReason } from "../button/with-reason.js";
import { useCopy } from "../copy/copy-context.js";
import { domProps } from "../core/dom-props.js";
import { useScopeAttrs } from "../core/scope.js";
import { ConfirmInner, isThenable, useFailure, usePendingEnd, } from "./ConfirmDialog.js";
import { DialogAlert, DialogBody, DialogLife, DialogX, OverlayTrigger, useFieldLock, } from "./dialog-parts.js";
import { useOverlay } from "./use-overlay.js";
import { useRenderState } from "../core/render-state.js";
const isDev = process.env.NODE_ENV !== "production";
const FIELD = [
    "[data-focus-target]",
    'input:not([type="hidden"], :disabled, [tabindex="-1"])',
    "textarea:not(:disabled)",
    'select:not(:disabled, [tabindex="-1"])',
    '[contenteditable="true"]',
    "button:not(:disabled)",
].join();
function FormContent({ children, footer, onSubmit, isPending, pendingLabel, spinnerPlacement, submitLabel, cancel, tone = "primary", error, isSubmitDisabled = false, disabledReason, isWorking, setBusy, onDone, onCancel, onField, }) {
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
        // 잠금 — aria-disabled 버튼의 누름 · 필드의 Enter(암묵 제출)도 여기로 온다
        if (isSubmitDisabled || running.current || isWorking)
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
    // 잠근 이유가 있으면 페이지 템플릿 주요 액션과 같은 패턴 — 흐린 채 포커스를 받고 이유와 함께 읽힘. 이유가 없으면 비활성
    const reason = isSubmitDisabled && disabledReason ? disabledReason : undefined;
    const buttons = (reasonId) => (_jsxs(ButtonGroup, { children: [_jsx(Button, { variant: "outline", "data-slot": "form-cancel", isDisabled: isWorking, onPress: onCancel, children: cancel ?? copy.form.cancel }), _jsx(Button, { type: "submit", variant: tone === "danger" ? "danger" : "primary", "data-slot": "form-submit", ...(reasonId
                    ? {
                        "aria-disabled": "true",
                        "aria-describedby": reasonId,
                        "data-blocked": "",
                    }
                    : { isDisabled: (isSubmitDisabled && !isWorking) || undefined }), isPending: isWorking, pendingLabel: pendingLabel ?? copy.form.pending, showPendingLabel: true, spinnerPlacement: spinnerPlacement, children: submitLabel ?? copy.form.save })] }));
    return (_jsxs("form", { noValidate: true, className: "kui-dialog-form", onSubmit: (e) => void submit(e), children: [_jsxs(DialogBody, { className: "kui-dialog-body", bodyRef: content, children: [_jsx("div", { className: "kui-dialog-fields", onFocus: (e) => onField(e.target), children: children }), _jsx(DialogAlert, { error: failure.shown })] }), _jsxs(Modal.Footer, { className: "kui-dialog-footer", children: [footer && _jsx("div", { className: "kui-dialog-extra", children: footer }), reason ? (_jsx(WithReason, { slot: "form-submit-reason", reason: reason, render: buttons })) : (buttons())] })] }));
}
/** 폼 다이얼로그 · 안내 다이얼로그(kind="info") */
export function FormDialog(props) {
    const { trigger, isOpen, defaultOpen, onOpenChange, title, children, footer, returnFocus, description, closeLabel, size = "default", ...rest } = props;
    const form = props.kind === "info" ? null : props;
    const copy = useCopy();
    const scope = useScopeAttrs();
    const [busy, setBusy] = useState(false);
    const [isAsking, setAsking] = useRenderState(false);
    const lastField = useRef(null);
    const descId = useId();
    // × 이름 — 스크린 리더 목록에서 바닥의 취소와 갈리게 제목을 붙인다(58 드로어와 같은 패턴)
    const xLabel = closeLabel ??
        (typeof title === "string" ? copy.form.closeOf(title) : copy.form.close);
    const cancelText = form?.cancel;
    useEffect(() => {
        if (!isDev || cancelText === undefined)
            return;
        // 보내지 않고 닫는 버튼은 「취소」(Carbon Modal) — ×의 이름 · 이탈 확인의 닫기와 같은 글이면 둘이 한 이름으로 걸린다
        if (cancelText === xLabel || cancelText === copy.form.leaveGo)
            console.warn(`kriedombu-ui FormDialog: cancel 「${cancelText}」이 × 이름(「${xLabel}」) · 이탈 확인의 「${copy.form.leaveGo}」와 겹칩니다 — 보내지 않고 닫는 버튼은 기본 「${copy.form.cancel}」을 쓰십시오(Carbon Modal).`);
    }, [cancelText, xLabel, copy]);
    // 앱이 준 설명 이름 뒤에 제목 아래 설명
    const describedBy = [rest["aria-describedby"], description ? descId : undefined]
        .filter((x) => x !== undefined && x !== false && x !== "")
        .join(" ") || undefined;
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
            }), isDismissable: true, className: "kui-backdrop", children: _jsx(Modal.Container, { placement: "center", className: "kui-dialog-container", children: _jsxs(Modal.Dialog, { ...domProps(rest, "form-dialog"), "aria-describedby": describedBy, "data-kind": form ? "form" : "info", "data-size": size, className: "kui-dialog", children: [_jsx(DialogLife, { onElement: overlay.setDialog }), _jsx(DialogX, { label: xLabel, isDisabled: isWorking }), _jsx(Modal.Header, { className: "kui-dialog-header", "data-close": "", children: _jsx(Modal.Heading, { className: "kui-dialog-title", children: title }) }), description && (_jsx("p", { id: descId, className: "kui-dialog-desc", "data-slot": "dialog-description", children: description })), form ? (_jsx(FormContent, { ...form, isWorking: isWorking, setBusy: setBusy, onDone: overlay.close, onCancel: () => overlay.request(false), onField: (el) => {
                                lastField.current = el;
                            } })) : (_jsxs(_Fragment, { children: [_jsx(DialogBody, { className: "kui-dialog-body", children: _jsx("div", { className: "kui-dialog-text", children: children }) }), footer && (_jsx(Modal.Footer, { className: "kui-dialog-footer", children: _jsx(ButtonGroup, { children: footer }) }))] })), _jsx(ConfirmInner, { "data-leave": "dialog", isOpen: isAsking, onOpenChange: setAsking, icon: "warning", tone: "primary", title: copy.form.leaveTitle, cancel: copy.form.leaveStay, action: copy.form.leaveGo, opener: () => lastField.current, isRefocusOff: () => isLeaving.current, onConfirm: () => {
                                isLeaving.current = true;
                                overlay.close();
                            }, children: copy.form.leaveBody })] }) }) }) }));
}
