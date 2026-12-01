"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// 121 코드 블록(명세 60의 121 · D4 사용자 말 2026-12-01 「클릭 시 복사되는 버튼이 우측 상단에」 · 「어떤 언어인지도 주석같은 작은 크기로 좌측 상단에」)
// 머리 줄: 왼쪽 위 언어 이름(작은 글 · 흐린 색) · 오른쪽 위 복사 단추(10 CopyButton sm — 누르면 「복사했습니다」 · 읽기 · 키보드 그대로)
// 본문: <pre><code> — 줄바꿈 그대로 · 넘치는 낱말은 칸 안에서 끊음(가로 넘김 없음 — 넘김 구역의 Tab 자리를 만들지 않는다)
// 글자 색 칠하기(문법 강조)는 하지 않는다 — 근거 · 판정 없음(명세 60의 121 열린 것)
import { CopyButton } from "../button/CopyButton.js";
import { useCopy } from "../copy/copy-context.js";
import { domProps } from "../core/dom-props.js";
export function CodeBlock({ children, lang, copyLabel, ...rest }) {
    const copy = useCopy();
    return (_jsxs("div", { ...domProps(rest), "data-slot": "code-block", "data-lang": lang, className: "kui-code-block", children: [_jsxs("div", { className: "kui-code-block-head", children: [_jsx("span", { "data-slot": "code-block-lang", className: "kui-code-block-lang", children: lang }), _jsx(CopyButton, { value: children, size: "sm", accessibleLabel: copyLabel ?? copy.codeBlock.copyName(lang) })] }), _jsx("pre", { className: "kui-code-block-pre", children: _jsx("code", { "data-slot": "code-block-code", children: children }) })] }));
}
