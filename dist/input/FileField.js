"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// 파일 필드(명세 20) — 고르고 검사해 앱에 전달한다. 저장하거나 올리지 않는다(C-029). 대런 웹 file-field.tsx
//  - 진짜 <input type="file" name>을 필드(label) 안에 숨긴다 — 폼과 함께 파일이 간다. 필드 어디를 눌러도 파일 선택 다이얼로그
//  - ×는 label 밖 — label 안의 버튼은 누르면 파일 선택 다이얼로그가 열린다
//  - HeroUI에 파일 컴포넌트가 없고 react-aria FileTrigger는 name을 전달하지 않아 폼에 포함하지 못한다
import { Paperclip, X } from "lucide-react";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { buttonAttrs } from "../button/attrs.js";
import { StableLabel } from "../button/StableLabel.js";
import { useCopy } from "../copy/copy-context.js";
import { FieldNote, assertField, fieldState, useRequiredMark, } from "./field-parts.js";
import { FieldLive, rootDomProps } from "./field-shell.js";
import { fileProblem, formatBytes, putFiles, readDrop, } from "./file-check.js";
import { useFieldLive } from "./use-field-live.js";
export function FileField({ label, description, errorMessage, warningMessage, isRequired = false, isOptional, hideRequiredMark, isInvalid: invalidProp, isDisabled = false, isPending = false, name, form, accept, acceptLabel, maxSize, multiple = false, current, onFilesChange, acceptsDrop = true, id, ...rest }) {
    const all = useCopy();
    const copy = all.file;
    const mark = useRequiredMark();
    const ariaLabel = rest["aria-label"];
    assertField({ label, "aria-label": ariaLabel, isRequired, isOptional }, "FileField");
    const uid = useId();
    const ids = {
        label: `${uid}-label`,
        status: `${uid}-status`,
        note: `${uid}-note`,
    };
    const rootRef = useRef(null);
    const input = useRef(null);
    const [files, setFiles] = useState([]);
    /** 받은 파일은 있지만 거절한 것도 있다 — 알리되 막지 않는다 */
    const [notice, setNotice] = useState([]);
    const [problem, setProblem] = useState([]);
    const [isOver, setOver] = useState(false);
    const [isFocused, setFocused] = useState(false);
    const depth = useRef(0);
    const took = useRef(false);
    const isLocked = isDisabled || isPending;
    // 파일을 고른 뒤의 글은 포커스와 상관없이 한 번 읽는다(0-6). 앱의 오류는 다른 필드와 같다
    const { live, say } = useFieldLive(rootRef, ids.note, Boolean(errorMessage) && !problem.length);
    const take = (picked, folders = []) => {
        const el = input.current;
        if (!el)
            return;
        const extra = multiple ? [] : picked.slice(1);
        const good = [];
        const bad = folders.map((f) => copy.folder(f));
        for (const f of multiple ? picked : picked.slice(0, 1)) {
            const why = fileProblem(f, { accept, acceptLabel, maxSize }, copy);
            if (why)
                bad.push(why);
            else
                good.push(f);
        }
        if (extra.length)
            bad.push(copy.onlyOne);
        if (good.length) {
            putFiles(el, good);
            el.setCustomValidity("");
            setFiles(good);
            setProblem([]);
            setNotice(bad);
            if (bad.length)
                say(bad.join(" "));
            onFilesChange?.(good);
            return;
        }
        // 아무것도 받지 못하면 앞의 파일을 지킨다
        putFiles(el, files);
        if (!bad.length)
            return;
        el.setCustomValidity(bad.join(" "));
        setNotice([]);
        setProblem(bad);
        say(bad.join(" "));
    };
    // 하이드레이션 전에 고른 파일(05 20-5)
    useLayoutEffect(() => {
        if (took.current)
            return;
        took.current = true;
        const early = [...(input.current?.files ?? [])];
        if (early.length)
            take(early);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    // 폼 초기화 — 입력이 비면 보이는 것도 비운다
    useEffect(() => {
        const f = input.current?.form;
        const reset = () => {
            input.current?.setCustomValidity("");
            setFiles([]);
            setProblem([]);
            setNotice([]);
        };
        f?.addEventListener("reset", reset);
        return () => f?.removeEventListener("reset", reset);
    }, []);
    const clear = () => {
        const el = input.current;
        if (!el || isLocked)
            return;
        putFiles(el, []);
        el.setCustomValidity("");
        setFiles([]);
        setProblem([]);
        setNotice([]);
        onFilesChange?.([]);
        el.focus();
    };
    const lines = (list) => list.length > 1 ? (_jsx("span", { className: "kui-file-lines", children: list.map((x) => (_jsx("span", { children: x }, x))) })) : (list[0]);
    const own = problem.length ? lines(problem) : undefined;
    const error = own ?? errorMessage;
    const isInvalid = Boolean(invalidProp || error);
    const warning = notice.length ? lines(notice) : warningMessage;
    const hasNote = Boolean(error || (warning && !isInvalid) || description);
    const star = isRequired && !hideRequiredMark && mark === "asterisk";
    const optional = isOptional && mark === "optional";
    const chosen = files.length > 0;
    // 고른 파일도 업로드한 파일도 없을 때 상태 글은 브라우저가 파일 필드 이름에 붙이는 「선택된 파일 없음」과 같은 뜻 —
    // 그때만 낭독에서 숨긴다(같은 것을 다른 말로 두 번). 업로드한 파일 · 고른 파일 · 끌어 놓기 글은 그대로 읽는다
    const blank = !chosen && !current;
    const status = chosen
        ? files.map((f) => `${f.name} (${formatBytes(f.size)})`).join(", ")
        : current
            ? copy.current(current.size === undefined
                ? current.name
                : `${current.name} (${formatBytes(current.size)})`)
            : copy.empty;
    const canDrop = acceptsDrop && !isLocked;
    return (_jsxs("div", { ...rootDomProps(rest, "file-field"), id: id, ref: rootRef, className: "kui-field kui-file", ...fieldState({
            isInvalid,
            warningMessage: warning,
            isDisabled,
            isRequired,
            isPending,
        }), children: [label && (
            // 라벨이 글 조각이라 별표는 aria-hidden(0-4)
            _jsxs("span", { id: ids.label, className: "kui-field-label", children: [label, star && (_jsx("span", { "aria-hidden": "true", className: "kui-file-star", children: "*" })), optional && (_jsx("span", { className: "kui-field-optional", children: all.field.optional }))] })), _jsxs("div", { className: "kui-file-drop", children: [_jsxs("label", { className: "kui-file-zone", "data-over": isOver ? "" : undefined, "data-focused": isFocused ? "" : undefined, "data-chosen": chosen ? "" : undefined, onDragEnter: (e) => {
                            if (!canDrop)
                                return;
                            e.preventDefault();
                            depth.current++;
                            setOver(true);
                        }, onDragOver: (e) => {
                            if (canDrop)
                                e.preventDefault();
                        }, onDragLeave: () => {
                            if (!canDrop)
                                return;
                            depth.current = Math.max(0, depth.current - 1);
                            if (!depth.current)
                                setOver(false);
                        }, onDrop: (e) => {
                            depth.current = 0;
                            setOver(false);
                            if (!canDrop)
                                return;
                            e.preventDefault();
                            const { files: dropped, folders } = readDrop(e.dataTransfer);
                            take(dropped, folders);
                        }, children: [_jsx(Paperclip, { size: 16, "aria-hidden": "true", className: "kui-file-icon" }), _jsx("span", { id: ids.status, "aria-hidden": (blank && !isOver) || undefined, className: "kui-file-status", "data-empty": chosen || current ? undefined : "", children: isOver ? copy.drop : status }), _jsx("span", { "aria-hidden": "true", className: "kui-button kui-file-button", ...buttonAttrs({ variant: "outline" }), children: _jsx(StableLabel, { labels: [copy.choose, copy.change], children: chosen || current ? copy.change : copy.choose }) }), _jsx("input", { ref: input, type: "file", name: name, form: form, accept: accept, multiple: multiple, required: isRequired && !current, disabled: isDisabled, "aria-label": label ? undefined : ariaLabel, "aria-labelledby": label ? ids.label : undefined, "aria-describedby": [
                                    !blank && ids.status,
                                    hasNote && ids.note,
                                    rest["aria-describedby"],
                                ]
                                    .filter(Boolean)
                                    .join(" "), "aria-invalid": isInvalid === true, "data-focus-target": "", className: "kui-sr-only", 
                                // 저장 중에는 파일 선택 다이얼로그가 열리지 않는다(모양은 그대로)
                                onClick: (e) => {
                                    if (isPending)
                                        e.preventDefault();
                                }, onChange: (e) => take([...(e.currentTarget.files ?? [])]), onInvalid: (e) => {
                                    // 브라우저 기본 검증 메시지 대신 필드 아래 글 + 포커스
                                    e.preventDefault();
                                    const v = e.currentTarget.validity;
                                    if (!v.customError)
                                        setProblem([v.valueMissing ? copy.required : copy.again]);
                                    const first = e.currentTarget.form?.querySelector(":invalid");
                                    if (first === e.currentTarget)
                                        e.currentTarget.focus();
                                }, onFocus: (e) => setFocused(e.currentTarget.matches(":focus-visible")), onBlur: () => setFocused(false) })] }), chosen && (_jsx("button", { type: "button", className: "kui-file-remove", "aria-label": copy.remove(String(label ?? ariaLabel ?? "")), disabled: isDisabled, onClick: clear, children: _jsx(X, { size: 16, "aria-hidden": "true" }) }))] }), _jsx(FieldNote, { id: ids.note, description: description, errorMessage: error, warningMessage: warning, isInvalid: isInvalid, isDisabled: isDisabled }), _jsx(FieldLive, { children: live })] }));
}
