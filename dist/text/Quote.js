"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useCopy } from "../copy/copy-context.js";
import { domProps } from "../core/dom-props.js";
import { SrGap } from "../core/sr-gap.js";
import { TextLink } from "../nav/TextLink.js";
export function Quote({ children, source, isGone = false, goneText, ...rest }) {
    const copy = useCopy();
    const from = (() => {
        if (!source)
            return null;
        if (isGone)
            return _jsx("span", { children: source.label });
        if (source.href)
            return (_jsx(TextLink, { href: source.href, tone: "inherit", isStandalone: true, children: source.label }));
        if (source.onPress)
            return (_jsx("button", { type: "button", className: "kui-quote-button", onClick: source.onPress, children: source.label }));
        return _jsx("span", { children: source.label });
    })();
    return (_jsxs("blockquote", { ...domProps(rest, "quote"), "data-gone": isGone ? "" : undefined, className: "kui-quote", children: [_jsx("div", { className: "kui-quote-text", children: children }), (from || isGone) && (_jsxs("footer", { className: "kui-quote-source", children: [from, from && isGone && _jsx(SrGap, {}), isGone && _jsx("span", { children: goneText ?? copy.quote.gone })] }))] }));
}
