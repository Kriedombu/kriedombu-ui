import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { domProps } from "../core/dom-props.js";
import { SrGap } from "../core/sr-gap.js";
import { EmptyState } from "../notice/EmptyState.js";
import { Avatar } from "../text/Avatar.js";
import { TableText } from "./table-text.js";
export function Timeline({ items, variant = "dots", label, empty, ...rest }) {
    const dom = domProps(rest, "timeline");
    if (!items.length)
        return (_jsx("div", { ...dom, "data-empty": "", children: empty ?? (_jsx(EmptyState, { variant: "line", title: _jsx(TableText, { pick: "timeline.empty" }) })) }));
    return (_jsx("ol", { ...dom, "data-variant": variant, className: "kui-timeline", "aria-label": dom["aria-labelledby"] ? undefined : label, children: items.map((it) => {
            const face = variant === "activity" && it.who !== undefined;
            return (_jsxs("li", { className: "kui-timeline-item", children: [_jsx("span", { className: "kui-timeline-mark", "aria-hidden": "true", children: face ? (_jsx(Avatar, { name: it.who, size: "text" })) : (_jsx("span", { className: "kui-timeline-dot" })) }), _jsxs("span", { className: "kui-timeline-body", children: [_jsxs("span", { className: "kui-timeline-text", children: [variant === "activity" && it.who && (_jsxs(_Fragment, { children: [_jsx("span", { className: "kui-timeline-who", children: it.who }), " ", _jsx(SrGap, {})] })), it.text, it.note && (_jsxs(_Fragment, { children: [" ", _jsx(SrGap, {}), _jsx("span", { className: "kui-timeline-note", children: it.note })] }))] }), _jsx("time", { className: "kui-timeline-when", dateTime: it.at.dateTime, children: it.at.text })] })] }, it.id));
        }) }));
}
