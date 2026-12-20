"use client";
import { jsx as _jsx } from "react/jsx-runtime";
import { PopoverContext, useSlottedContext } from "react-aria-components";
export function PopoverDialogScope({ children }) {
    const ctx = useSlottedContext(PopoverContext);
    if (!ctx)
        return children;
    const { "aria-labelledby": _drop, ...rest } = ctx;
    void _drop;
    return (_jsx(PopoverContext.Provider, { value: rest, children: children }));
}
