"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// 미끄럼 막대(명세 27) — 정확한 값이 필요하면 15를 함께 둔다. 끌기의 대신은 글쇠
import { Slider as HeroSlider } from "@heroui/react";
import { useContext, useId, useLayoutEffect, useRef, useState, } from "react";
import { SliderStateContext } from "react-aria-components";
import { FieldLabel, FieldNote, assertField } from "./field-parts.js";
import { rootDomProps } from "./field-shell.js";
const plain = (v) => v.toLocaleString("ko-KR");
/** 손잡이 — 읽는 값을 formatValue로, PageUp · PageDown은 단위의 10배(05 20-33) */
function Track({ format, step, isPending, name, form, }) {
    const state = useContext(SliderStateContext);
    const input = useRef(null);
    useLayoutEffect(() => {
        const el = input.current;
        if (!el || !state)
            return;
        // react-aria는 읽는 값을 숫자 서식으로만 정한다 — 보이는 값과 같게 다시 적는다
        el.setAttribute("aria-valuetext", format(state.getThumbValue(0)));
        if (isPending)
            el.setAttribute("aria-readonly", "true");
        else
            el.removeAttribute("aria-readonly");
    });
    return (_jsx("div", { className: "kui-slider-row", onKeyDownCapture: (e) => {
            if (!state || (e.key !== "PageUp" && e.key !== "PageDown"))
                return;
            e.preventDefault();
            e.stopPropagation();
            const by = step * 10 * (e.key === "PageUp" ? 1 : -1);
            state.setThumbDragging(0, true);
            state.setThumbValue(0, state.getThumbValue(0) + by);
            state.setThumbDragging(0, false);
        }, children: _jsxs(HeroSlider.Track, { className: "kui-slider-track", children: [_jsx(HeroSlider.Fill, { className: "kui-slider-fill" }), _jsx(HeroSlider.Thumb, { className: "kui-slider-thumb", inputRef: input, name: name, form: form })] }) }));
}
export function Slider({ label, description, value, defaultValue, onChange, onChangeEnd, minValue = 0, maxValue = 100, step = 1, formatValue = plain, isDisabled = false, isPending = false, name, form, id, ...rest }) {
    const ariaLabel = rest["aria-label"];
    assertField({ label, "aria-label": ariaLabel }, "Slider");
    const noteId = `${useId()}-note`;
    const [own, setOwn] = useState(defaultValue ?? minValue);
    const first = (v) => (Array.isArray(v) ? v[0] : v) ?? 0;
    const root = rootDomProps(rest, "slider");
    return (_jsxs(HeroSlider, { id: id, "aria-label": ariaLabel, "aria-labelledby": rest["aria-labelledby"], "aria-describedby": [description && noteId, rest["aria-describedby"]]
            .filter(Boolean)
            .join(" ") || undefined, className: "kui-slider", value: value ?? own, onChange: (v) => {
            if (isPending)
                return;
            setOwn(first(v));
            onChange?.(first(v));
        }, onChangeEnd: (v) => {
            if (!isPending)
                onChangeEnd?.(first(v));
        }, minValue: minValue, maxValue: maxValue, step: step, isDisabled: isDisabled, render: (p) => (_jsx("div", { ...p, ...root, "aria-disabled": isDisabled || undefined, "data-pending-field": isPending || undefined })), children: [_jsx(FieldLabel, { label: label }), _jsx(HeroSlider.Output, { "aria-hidden": "true", className: "kui-slider-value", children: ({ state }) => formatValue(state.getThumbValue(0)) }), _jsx(Track, { format: formatValue, step: step, isPending: isPending, name: name, form: form }), description && (_jsx("div", { className: "kui-slider-note", children: _jsx(FieldNote, { id: noteId, description: description, isDisabled: isDisabled, inset: false }) }))] }));
}
