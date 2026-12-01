"use client";
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
// 49 LinkCard · LinkTiles — 누르는 카드 · 분류 타일(명세 40의 49 · 05 여쭘-5 · 40-3 · 40-4)
// 상자 전체가 링크 하나 — 안에 다른 초점 자리가 없다. 원본: 대런 웹 components/home/home-sections.tsx:224-264(타일) · :94-221(내 거래 칸)
import { Check, ChevronRight } from "lucide-react";
import { Children, useEffect, useRef, useState, } from "react";
import { AppLink } from "../behavior/aria-router.js";
import { domProps } from "../core/dom-props.js";
import { Tooltip } from "../overlay/Tooltip.js";
/** 잘렸는지 — 폭이 바뀌거나 글꼴이 늦게 와도 다시 잰다 */
function useCut(ref, text) {
    const [cut, setCut] = useState(false);
    useEffect(() => {
        const el = ref.current;
        if (!el)
            return;
        const measure = () => setCut(el.scrollWidth > el.clientWidth + 1);
        measure();
        const ro = new ResizeObserver(measure);
        ro.observe(el);
        void document.fonts?.ready.then(measure);
        return () => ro.disconnect();
    }, [ref, text]);
    return cut;
}
export function LinkCard({ href, layout = "card", title, description, icon, status, statusText, isPending = false, ...rest }) {
    const name = useRef(null);
    const cut = useCut(name, title);
    useEffect(() => {
        if (process.env.NODE_ENV !== "production" &&
            status === "todo" &&
            !statusText)
            console.warn("kriedombu-ui LinkCard: status=todo에 statusText가 없으면 선과 바탕만으로 상태를 전합니다(05 40-3)");
    }, [status, statusText]);
    const onClick = (e) => {
        if (isPending)
            e.preventDefault();
    };
    const mark = status && statusText && (_jsxs("span", { className: "kui-link-card-status", children: [status === "done" && _jsx(Check, { "aria-hidden": "true" }), statusText] }));
    const link = (_jsx(AppLink, { ...domProps(rest), href: href, "data-slot": "link-card", "data-layout": layout, "data-status": status, "data-pending": isPending ? "" : undefined, "aria-busy": isPending || undefined, className: "kui-link-card", onClick: onClick, children: layout === "tile" ? (_jsxs(_Fragment, { children: [icon && (_jsx("span", { className: "kui-link-card-icon", "aria-hidden": "true", children: icon })), _jsx("span", { ref: name, className: "kui-link-card-name", children: title }), description && (_jsx("span", { className: "kui-link-card-count", children: description })), mark] })) : (_jsxs(_Fragment, { children: [_jsxs("span", { className: "kui-link-card-head", children: [_jsx("span", { className: "kui-link-card-title", children: title }), _jsx(ChevronRight, { className: "kui-link-card-chevron", "aria-hidden": "true" })] }), description && (_jsx("span", { className: "kui-link-card-text", children: description })), mark] })) }));
    if (layout !== "tile")
        return link;
    // 잘린 이름에만 풍선 — 링크 이름에 이미 전체가 있어 설명으로 잇지 않는다
    return (_jsx(Tooltip, { content: title, describes: false, isDisabled: !cut, children: link }));
}
/** 분류 타일 격자 — 4열, 부모 760 이상 8열, 사이 8 */
export function LinkTiles({ children, ...rest }) {
    return (_jsx("div", { className: "kui-grid-box", "data-slot": "link-tiles", children: _jsx("ul", { ...domProps(rest), className: "kui-link-tiles", children: Children.toArray(children).map((c, i) => (_jsx("li", { children: c }, i))) }) }));
}
