"use client";
import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
// 칸의 이름표 줄과 아래 글(명세 20의 0-1 · 0-2 · 0-4) — 글 칸 · 선택 칸 · 묶음이 함께 쓴다
import { Description, FieldError, Label } from "@heroui/react";
import { createContext, useContext } from "react";
import { useCopy } from "../copy/copy-context.js";
import { StatusIcon } from "../status/StatusIcon.js";
const MarkContext = createContext("asterisk");
/** FormSection이 준다 — 한 폼에서는 별표나 「(선택)」 하나만 */
export const RequiredMarkProvider = MarkContext.Provider;
export const useRequiredMark = () => useContext(MarkContext);
/** 개발 때 — 이름이 없거나 필수와 선택을 함께 주면 던진다 */
export function assertField(p, what) {
    if (process.env.NODE_ENV === "production")
        return;
    if (!p.label && !p["aria-label"])
        throw new Error(`${what}: label이나 aria-label이 필요합니다`);
    if (p.isRequired && p.isOptional)
        throw new Error(`${what}: isRequired와 isOptional을 함께 줄 수 없습니다`);
}
/** 오류인가 — 오류가 주의를 이긴다(0-3의 2) */
export const isFieldInvalid = (p) => Boolean(p.isInvalid || p.errorMessage);
/** 뿌리에 적는 상태 — 시험과 CSS가 본다. 저장 중(data-pending-field)은 읽기 전용 모양으로 그리지 않는다 */
export const fieldState = (p) => {
    const invalid = isFieldInvalid(p);
    return {
        "data-invalid": invalid || undefined,
        "data-warning": (!invalid && Boolean(p.warningMessage)) || undefined,
        "data-readonly": p.isReadOnly || undefined,
        "data-disabled": p.isDisabled || undefined,
        "data-required": p.isRequired || undefined,
        "data-pending-field": (p.isPending && !p.isReadOnly) || undefined,
    };
};
/** 이름표 뒤에 읽기만 하는 글 — 단추 · 묶음 역할처럼 aria-required · aria-readonly를 못 쓰거나 낭독기가 말하지 않는 자리.
 *  NVDA는 편집창 · 체크박스 · 스위치 밖 역할(라디오 묶음 · 날짜 · 시각 조각 · 단추)의 읽기 전용을 말하지 않는다(결정 184) */
export function SaidLabel({ children, said, }) {
    return (_jsxs(_Fragment, { children: [children, _jsx("span", { className: "kui-sr-only", children: said })] }));
}
/** 이름표 없이 aria-label만 준 칸 — SaidLabel과 같은 말을 이름 끝에(결정 184 · 05 정-18) */
export const saidName = (aria, said) => aria && said ? { "aria-label": `${String(aria)} ${said}` } : {};
/** 이름표 — 별표는 보이기만 하고 읽지 않는다 */
export function FieldLabel({ label, said, isRequired, isOptional, hideRequiredMark, isHidden, htmlFor, id, }) {
    const copy = useCopy();
    const mark = useRequiredMark();
    if (!label)
        return null;
    const star = isRequired && !hideRequiredMark && mark === "asterisk";
    const optional = isOptional && mark === "optional";
    return (_jsxs(Label, { ...(htmlFor && { htmlFor }), ...(id && { id }), className: isHidden ? "kui-sr-only" : "kui-field-label", "data-star": star ? "" : undefined, children: [said ? _jsx(SaidLabel, { said: said, children: label }) : label, optional && (_jsx("span", { className: "kui-field-optional", children: copy.field.optional }))] }));
}
/** 아래 글 한 자리 — 오류 → 주의 → 도움말. 오른쪽에 글자 수.
 *  id를 주면 그 id의 글로 그린다(칸이 aria-describedby에 직접 잇는 꼴 — react-aria는 글이 나중에 생기면 설명에 잇지 않는다).
 *  id가 없으면 HeroUI의 Description · FieldError(문맥이 잇는다) */
export function FieldNote({ id, description, errorMessage, warningMessage, isInvalid, isHidden, isDisabled, count, inset = true, }) {
    const kind = errorMessage
        ? "error"
        : warningMessage && !isInvalid
            ? "warning"
            : description
                ? "help"
                : null;
    const body = kind && (_jsxs(_Fragment, { children: [kind !== "help" && (_jsx(StatusIcon, { kind: kind === "error" ? "danger" : "warning", size: 14 })), _jsx("span", { className: "kui-field-note-text", children: kind === "error"
                    ? errorMessage
                    : kind === "warning"
                        ? warningMessage
                        : description })] }));
    const props = {
        className: "kui-field-note",
        "data-kind": kind ?? undefined,
        "data-hidden": isHidden || undefined,
    };
    const note = !kind ? null : id ? (_jsx("div", { ...props, id: id, children: body })) : kind === "error" ? (_jsx(FieldError, { ...props, children: body })) : (_jsx(Description, { ...props, children: body }));
    if (!note && !count)
        return null;
    return (
    // 비활성 칸의 아래 글은 칸과 함께 흐리다 — 쓸 수 없는 부품의 글임을 알린다(WCAG 1.4.3의 비활성 예외)
    _jsxs("div", { className: "kui-field-notes", "data-inset": inset ? "" : undefined, "aria-disabled": isDisabled || undefined, children: [note ?? _jsx("span", {}), count] }));
}
/** 오류 글 안의 링크 묶음 — 링크끼리 줄을 나누지 않는다(13r-2) */
export function FieldLinks({ children }) {
    return (_jsx("span", { className: "kui-field-links", "data-inline-target": "", children: children }));
}
