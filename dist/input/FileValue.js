"use client";
import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
// 파일 값(명세 70 파일r · 05 60·70-16) — 정보 목록의 값 위치에 파일 하나. 첫 줄 아이콘 + 이름 + 크기, 다음 줄 버튼(어드민 account-detail.tsx:184-240 · signup-detail.tsx:302-325)
//  - 이름이 없으면 「파일 없음」과 앱의 등록 버튼 · 볼 권한이 없으면 이름 아래 「볼 권한이 없습니다」만(버튼 없음) · 둘이면 「파일 없음」만
//  - 버튼 그룹은 인쇄에서 숨긴다(05 60·70-35). 새 탭 숨은 글 · 내려받기 시작 알림은 버튼(2 ButtonLink)과 앱이 맡는다
import { FileText } from "lucide-react";
import { useCopy } from "../copy/copy-context.js";
import { domProps } from "../core/dom-props.js";
import { SrGap } from "../core/sr-gap.js";
import { Wrap } from "../text/Truncate.js";
export function FileValue({ name, size, isLocked = false, actions, ...rest }) {
    const copy = useCopy().file;
    const hasName = Boolean(name?.trim());
    const showActions = !isLocked && Boolean(actions);
    return (_jsxs("div", { ...domProps(rest, "file-value"), className: "kui-file-value", "data-empty": hasName ? undefined : "", "data-locked": isLocked ? "" : undefined, children: [hasName ? (_jsxs("span", { className: "kui-file-value-line", children: [_jsx("span", { className: "kui-file-value-icon", "aria-hidden": "true", children: _jsx(FileText, { size: 16 }) }), _jsxs("span", { className: "kui-file-value-name", children: [_jsx(Wrap, { children: name }), size && (_jsxs(_Fragment, { children: [_jsx(SrGap, {}), _jsx("span", { className: "kui-file-value-size", children: size })] }))] })] })) : (_jsx("span", { className: "kui-file-value-none", children: copy.none })), hasName && isLocked && _jsx(SrGap, {}), hasName && isLocked && (_jsx("span", { className: "kui-file-value-locked", children: copy.locked })), _jsx(SrGap, {}), showActions && (_jsx("span", { className: "kui-file-value-actions", "data-print-hide": "", children: actions }))] }));
}
