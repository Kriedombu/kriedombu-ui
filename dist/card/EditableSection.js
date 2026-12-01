"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// 53 EditableSection · EditableSections — 제자리 고치는 구역 · 비밀번호 구역(명세 40의 53 · 05 40-12 · 40-13 · 40-14 · 60·70-21)
// 「수정」과 [취소 · 저장]은 같은 자리에 겹친다 — 머리 높이 · 자리가 바뀌지 않는다. DOM 차례는 제목 → 칸 → 단추
// 저장은 입력 묶음의 useSave(한 시도 한 키 · 첫 오류 칸 · 성공 토스트), 실패는 구역 안 알림(65)
// 원본: 대런 웹 components/kit/detail-section.tsx:15-92 · 어드민 components/kit/detail-section.tsx:15-120 · 되살림-C:41-84
import { createContext, useContext, useEffect, useId, useRef, useState, } from "react";
import { useLeaveGuard } from "../behavior/leave-guard-store.js";
import { useSave, } from "../behavior/use-save.js";
import { Button } from "../button/Button.js";
import { useCopy } from "../copy/copy-context.js";
import { domProps } from "../core/dom-props.js";
import { FormFrame } from "../input/FormFrame.js";
import { Alert } from "../notice/Alert.js";
const GroupContext = createContext(null);
/** 묶음 — 지금 고치는 구역 하나를 기억한다(나머지 「수정」은 잠김) */
export function EditableSections({ defaultEditing = null, children, }) {
    const [editing, setEditing] = useState(defaultEditing);
    return (_jsx(GroupContext.Provider, { value: { editing, setEditing }, children: children }));
}
const FIELD = 'input:not([type="hidden"]):not([readonly]):not(:disabled), textarea:not([readonly]):not(:disabled), select:not(:disabled), [data-focus-target]';
export function EditableSection({ id, title, headingLevel = 3, description, view, form, onSubmit, isEditing: own, onEditingChange, saveLabel, doneMessage, onSaved, defaultErrors, ...rest }) {
    const copy = useCopy();
    const group = useContext(GroupContext);
    const titleId = useId();
    const formId = useId();
    const formRef = useRef(null);
    const editRef = useRef(null);
    const startErrors = Boolean(defaultErrors && Object.keys(defaultErrors).length);
    const [local, setLocal] = useState(startErrors);
    const [dirty, setDirty] = useState(false);
    const editing = own ?? (group ? group.editing === id : local);
    const locked = Boolean(group?.editing && group.editing !== id);
    const save = useSave({
        send: (values, key) => onSubmit(values, { form: formRef.current, key }),
        failed: { title: copy.edit.failed, detail: copy.edit.failedText },
        doneMessage,
        refresh: onSaved,
    });
    const { setErrors, setResult } = save;
    const setEditing = (on) => {
        if (own === undefined) {
            if (group)
                group.setEditing(on ? id : null);
            else
                setLocal(on);
        }
        onEditingChange?.(on);
    };
    // 서버가 준 칸 오류 — 열린 채 시작(묶음이면 이 구역을 고치는 중으로)
    const started = useRef(false);
    useEffect(() => {
        if (started.current || !startErrors)
            return;
        started.current = true;
        setErrors(defaultErrors ?? {});
        if (group && group.editing === null)
            group.setEditing(id);
    }, [startErrors, defaultErrors, group, id, setErrors]);
    // 열면 첫 칸(오류가 있으면 첫 오류 칸), 닫히면(취소 · 성공) 이 구역의 「수정」
    const was = useRef(editing);
    useEffect(() => {
        if (!was.current && editing) {
            const f = formRef.current;
            const bad = f?.querySelector('[data-invalid="true"][data-slot], [data-invalid=""][data-slot]');
            const target = bad
                ? (bad.querySelector(FIELD) ?? bad)
                : f?.querySelector(FIELD);
            target?.focus();
        }
        if (was.current && !editing)
            editRef.current?.focus();
        was.current = editing;
    }, [editing]);
    // 고치는 중 바뀐 것이 있으면 떠날 때 안내(05 40-13) — 「취소」는 안내 없이 되돌림
    useLeaveGuard({ isDirty: editing && dirty });
    const open = () => {
        setResult(null);
        setErrors({});
        setDirty(false);
        setEditing(true);
    };
    const close = () => {
        setDirty(false);
        setErrors({});
        setEditing(false);
    };
    const Heading = `h${headingLevel}`;
    const editLabel = copy.edit.editLabel(title);
    const notice = save.result && (_jsx(Alert, { tone: save.result.tone, title: save.result.title, description: save.result.text, live: save.result.tone === "danger" ? "alert" : "status" }));
    return (_jsxs("section", { ...domProps(rest), "data-slot": "editable-section", "data-editing": editing ? "" : undefined, className: "kui-panel kui-edit", "aria-labelledby": titleId, children: [_jsx("div", { className: "kui-edit-head", children: _jsx(Heading, { id: titleId, className: "kui-panel-title", children: title }) }), _jsxs("div", { className: "kui-edit-rest", children: [description && (_jsx("div", { className: "kui-panel-description", children: description })), notice && _jsx("div", { className: "kui-edit-notice", children: notice }), editing ? (_jsx(FormFrame, { id: formId, ref: formRef, "aria-label": editLabel, onSubmit: (e) => {
                            e.preventDefault();
                            const f = e.currentTarget;
                            void save.run(f, () => {
                                const out = {};
                                for (const [k, v] of new FormData(f))
                                    if (typeof v === "string")
                                        out[k] = v;
                                return out;
                            }, close);
                        }, children: _jsx("div", { className: "kui-edit-fields", onInput: () => setDirty(true), children: typeof form === "function"
                                ? form({ errors: save.errors, isPending: save.isPending })
                                : form }) })) : (view)] }), _jsxs("div", { className: "kui-edit-actions", children: [_jsx("span", { "data-off": editing ? "" : undefined, children: _jsx(Button, { ref: editRef, size: "sm", variant: "outline", isDisabled: locked || editing, "aria-label": editLabel, onPress: open, "data-slot": "section-edit", children: copy.edit.label }) }), _jsxs("span", { "data-off": editing ? undefined : "", children: [_jsx(Button, { variant: "outline", isDisabled: !editing || save.isPending, onPress: close, "data-slot": "section-cancel", children: copy.edit.cancel }), _jsx(Button, { type: "submit", form: formId, isDisabled: !editing, isPending: save.isPending, pendingLabel: copy.edit.saving, "data-slot": "section-save", children: saveLabel ?? copy.edit.save })] })] })] }));
}
/** 비밀번호 구역의 보기 — 가린 글 한 줄 */
export function HiddenValue() {
    const copy = useCopy();
    return _jsx("span", { className: "kui-hidden-value", children: copy.edit.hiddenValue });
}
