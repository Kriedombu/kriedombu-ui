import { jsx as _jsx } from "react/jsx-runtime";
import { domProps } from "../core/dom-props.js";
/** 셸 없는 템플릿 */
export function PlainFrame({ children, ...rest }) {
    return (_jsx("main", { ...domProps(rest, "plain-frame"), id: "main", tabIndex: -1, className: "kui-plain-frame", children: children }));
}
