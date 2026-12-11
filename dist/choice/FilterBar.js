import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { domProps } from "../core/dom-props.js";
import { SearchScope } from "../input/search-scope.js";
/** 서버 컴포넌트에서도 그린다 */
export function FilterBar({ label, children, sort, ...rest }) {
    return (_jsxs("div", { ...domProps(rest, "filter-bar"), role: "search", "aria-label": label, className: "kui-filter-bar", children: [_jsx(SearchScope, { children: children }), sort && _jsx("div", { className: "kui-filter-bar-sort", children: sort })] }));
}
