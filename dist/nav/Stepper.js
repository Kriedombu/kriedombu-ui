"use client";
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
// 79 단계 표시(명세 60의 79 · 05 60-3 · 60·70-6 · 60·70-7) — 여러 화면에 나뉜 일의 순서와 지금 자리. 막대 + 이름(1A), 강조색 없음
// 막대는 바탕 위 채움 — 다음 · 이전으로 갈 때 채움이 늘고 줆 0.3초(CSS 전환만 · nav.css · W2 D2 79)
// 끝난 단계와 확인 필요 단계는 앱이 href를 주면 링크. 상태는 글 뒤 숨은 글로(색만으로 전하지 않음), 아이콘은 끝남 체크 · 확인 필요 ×(원 없음)
// 이름이 잘리면 풍선(링크가 아닌 단계도 Truncate 규칙), 지금 단계는 자르지 않고 제 글 폭까지 넓어진다(나머지가 줄어듦)
// 지금 자리(aria-current="step")는 isCurrent — 주지 않으면 state "now". 둘 이상이면 첫 것만, 없으면 없음
// 원본: 대런에 없음 · 견본 견본.jsx:48-49 · 178 · 비교7.jsx:11 · 부품.css:143
import { useCopy } from "../copy/copy-context.js";
import { domProps } from "../core/dom-props.js";
import { StatusIcon } from "../status/StatusIcon.js";
import { Truncate } from "../text/Truncate.js";
import { AppLink } from "../behavior/aria-router.js";
export function Stepper({ steps, label, ...rest }) {
    const copy = useCopy().stepper;
    const marked = steps.some((s) => s.isCurrent !== undefined);
    const current = steps.findIndex((s) => marked ? s.isCurrent : s.state === "now");
    return (_jsx("ol", { ...domProps(rest), "data-slot": "stepper", "aria-label": label ?? copy.label, className: "kui-stepper", children: steps.map((s, i) => {
            const isNow = i === current;
            const isLink = Boolean(s.href) && (s.state === "done" || s.state === "error");
            const body = (_jsxs(_Fragment, { children: [_jsx("i", { "aria-hidden": "true", className: "kui-step-bar" }), _jsxs("span", { className: "kui-step-name", children: [s.state === "done" && _jsx(StatusIcon, { kind: "success", size: 14 }), s.state === "error" && _jsx(StatusIcon, { kind: "danger", size: 14 }), isNow ? (_jsx("span", { className: "kui-step-now", children: s.label })) : (_jsx(Truncate, { isFocusable: !isLink, children: s.label })), _jsxs("span", { className: "kui-sr-only", children: [" ", copy[s.state]] })] })] }));
            return (_jsx("li", { "data-state": s.state, "data-current": isNow ? "" : undefined, "aria-current": isNow ? "step" : undefined, className: "kui-step", children: isLink ? (_jsx(AppLink, { href: s.href, className: "kui-step-link", children: body })) : (body) }, s.id));
        }) }));
}
