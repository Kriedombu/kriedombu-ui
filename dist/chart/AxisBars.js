import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { domProps } from "../core/dom-props.js";
import { SrGap } from "../core/sr-gap.js";
const clamp = (v) => Number.isFinite(v) ? Math.max(0, Math.min(1, v)) : 0;
export function AxisBars({ data, label, formatValue = (v) => String(Math.round(v * 100)), ...rest }) {
    return (_jsx("ul", { ...domProps(rest, "axis-bars"), "aria-label": label, className: "kui-axis-bars", children: data.map((d, i) => {
            const v = clamp(d.value);
            return (_jsxs("li", { className: "kui-axis-row", children: [_jsx("span", { className: "kui-axis-name", children: d.label }), _jsx(SrGap, {}), _jsx("span", { className: "kui-axis-value", children: formatValue(v) }), _jsx(SrGap, {}), _jsx("span", { className: "kui-axis-track", "aria-hidden": "true", style: { "--_v": v }, children: _jsx("span", { className: "kui-axis-fill" }) }), _jsxs("span", { className: "kui-axis-ends", children: [_jsx("span", { children: d.start }), _jsx(SrGap, {}), _jsx("span", { children: d.end })] })] }, `${d.label}-${i}`));
        }) }));
}
