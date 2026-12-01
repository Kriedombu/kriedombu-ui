import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/** 그림 + 글 한 덩이 — 글이 바뀌는 단추에서 그림과 글이 함께 가운데 선다(견본 Keep) */
export function IconLabel({ icon, children, }) {
    return (_jsxs("span", { className: "kui-icon-label", children: [_jsx("span", { className: "kui-button-icon", "aria-hidden": "true", children: icon }), _jsx("span", { className: "kui-label", children: children })] }));
}
