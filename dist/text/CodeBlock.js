"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// 121 코드 블록(복사 버튼은 오른쪽 위 · 언어 이름은 왼쪽 위 작은 글)
// 헤더 행: 왼쪽 위 언어 이름(작은 글 · 보조 텍스트 색) · 오른쪽 위 복사 버튼(10 CopyButton sm — 누르면 「복사했습니다」 · 읽기 · 키보드 그대로)
// 본문: <pre><code> — 줄바꿈 그대로 · 넘치는 낱말은 영역 안에서 끊음(가로 스크롤 없음 — 스크롤 영역의 Tab 정지 위치를 만들지 않는다)
// 구문 강조(syntax highlighting)는 하지 않는다 — 근거 · 판정 없음(명세 60의 121 열린 것)
import { CopyButton } from "../button/CopyButton.js";
import { useCopy } from "../copy/copy-context.js";
import { domProps } from "../core/dom-props.js";
export function CodeBlock({ children, lang, copyLabel, ...rest }) {
    const copy = useCopy();
    return (_jsxs("div", { ...domProps(rest, "code-block"), "data-lang": lang, className: "kui-code-block", children: [_jsxs("div", { className: "kui-code-block-head", children: [_jsx("span", { "data-slot": "code-block-lang", className: "kui-code-block-lang", children: lang }), _jsx(CopyButton, { value: children, size: "sm", accessibleLabel: copyLabel ?? copy.codeBlock.copyName(lang) })] }), _jsx("pre", { className: "kui-code-block-pre", children: _jsx("code", { "data-slot": "code-block-code", children: children }) })] }));
}
