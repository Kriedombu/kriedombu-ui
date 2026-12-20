"use client";
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
// 파일 버튼(명세 20) — 버튼 + 옆 글(어드민 CSV · 다이얼로그 안). 대런 어드민 csv-import.tsx · biz-cert-dialog.tsx
// 고른 뒤 입력 값을 비워 같은 파일도 다시 고를 수 있다
import { FileUp } from "lucide-react";
import { useId, useRef, useState } from "react";
import { Button } from "../button/Button.js";
import { useCopy } from "../copy/copy-context.js";
import { FieldNote, assertField, useRequiredMark, } from "./field-parts.js";
import { rootDomProps } from "./field-shell.js";
import { fileProblem, formatBytes } from "./file-check.js";
export function FileButton({ label, description, errorMessage, isRequired = false, isOptional, hideRequiredMark, isInvalid: invalidProp, isDisabled = false, isPending = false, accept, acceptLabel, maxSize, buttonLabel, variant = "outline", multiple = false, onFilesChange, resultText, pendingText, id, ...rest }) {
    const all = useCopy();
    const copy = all.file;
    const mark = useRequiredMark();
    const ariaLabel = rest["aria-label"];
    assertField({ label, "aria-label": ariaLabel, isRequired, isOptional }, "FileButton");
    const uid = useId();
    const ids = {
        label: `${uid}-label`,
        button: `${uid}-button`,
        side: `${uid}-side`,
        error: `${uid}-error`,
    };
    const input = useRef(null);
    const [files, setFiles] = useState([]);
    const [problem, setProblem] = useState([]);
    const take = (picked) => {
        if (!picked.length)
            return;
        const good = [];
        const bad = [];
        for (const f of multiple ? picked : picked.slice(0, 1)) {
            const why = fileProblem(f, { accept, acceptLabel, maxSize }, copy);
            if (why)
                bad.push(why);
            else
                good.push(f);
        }
        setProblem(bad);
        if (!good.length)
            return;
        setFiles(good);
        onFilesChange?.(good);
    };
    const error = problem.length ? problem.join(" ") : errorMessage;
    const isInvalid = Boolean(invalidProp || error);
    const star = isRequired && !hideRequiredMark && mark === "asterisk";
    const names = files
        .map((f) => `${f.name} (${formatBytes(f.size)})`)
        .join(", ");
    return (_jsxs("div", { ...rootDomProps(rest, "file-button"), id: id, "data-invalid": isInvalid || undefined, "data-disabled": isDisabled || undefined, className: "kui-field kui-file-pick", children: [label && (_jsxs("span", { id: ids.label, className: "kui-field-label", children: [label, star && (_jsx("span", { "aria-hidden": "true", className: "kui-file-star", children: "*" })), isOptional && mark === "optional" && (_jsx("span", { className: "kui-field-optional", children: all.field.optional }))] })), !label && ariaLabel && (_jsx("span", { id: ids.label, hidden: true, children: ariaLabel })), _jsxs("div", { className: "kui-file-row", children: [_jsx("input", { ref: input, type: "file", accept: accept, multiple: multiple, hidden: true, tabIndex: -1, onChange: (e) => {
                            const picked = [...(e.currentTarget.files ?? [])];
                            e.currentTarget.value = "";
                            take(picked);
                        } }), _jsx(Button, { id: ids.button, variant: variant, startIcon: _jsx(FileUp, {}), isDisabled: isDisabled, isPending: isPending, onPress: () => input.current?.click(), "data-focus-target": "", "aria-labelledby": label || ariaLabel ? `${ids.label} ${ids.button}` : undefined, "aria-describedby": `${ids.side} ${ids.error}`, children: buttonLabel ?? copy.choose }), _jsxs("span", { id: ids.side, className: "kui-file-side", "aria-disabled": isDisabled || undefined, children: [files.length ? copy.chosen(names) : copy.empty, description && _jsxs(_Fragment, { children: [" \u00B7 ", description] })] })] }), _jsx("p", { role: "status", className: "kui-file-result", children: isPending
                    ? (pendingText ?? (files[0] ? copy.reading(files[0].name) : null))
                    : resultText }), _jsx("div", { id: ids.error, role: "alert", className: "kui-file-alert", children: error && (_jsx(FieldNote, { id: `${ids.error}-note`, errorMessage: error, isDisabled: isDisabled, inset: false })) })] }));
}
