import { jsx as _jsx } from "react/jsx-runtime";
import { domProps } from "../core/dom-props.js";
export function AspectRatio({ ratio = "1:1", radius = "photo", role, children, ...rest }) {
    return (_jsx("div", { ...domProps(rest), "data-slot": rest["data-slot"] ?? "aspect-ratio", "data-ratio": ratio, "data-round": radius, role: role, className: "kui-aspect", children: children }));
}
