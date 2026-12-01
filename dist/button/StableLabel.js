import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/** 나올 수 있는 글을 한 칸에 겹쳐 폭을 가장 긴 글로 잡는다 — 글이 바뀌어도 폭이 그대로(명세 10 가-4) */
export function StableLabel({ children, labels = [], }) {
    if (!labels.length)
        return _jsx("span", { className: "kui-label", children: children });
    return (_jsxs("span", { className: "kui-stable", children: [_jsx("span", { children: children }), labels.map((l, i) => (_jsx("span", { className: "kui-stable-ghost", "aria-hidden": "true", children: l }, i)))] }));
}
