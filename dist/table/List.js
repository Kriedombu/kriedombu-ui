import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
// 42 List — 리스트(명세 30의 42 · 05 30-13 · 30-14). 서버 컴포넌트에서도 그린다. HeroUI 컴포넌트 없음
// 루트는 테두리 없는 컨테이너(부모 560을 테두리 없이 측정한다) — 모양은 안쪽 ul
// 원본: 대런 웹 app/(site)/my/page.tsx:126-157 · checkout-form.tsx:340-372 · home/notice-fold.tsx:70-96 · 데모 컴포넌트.css:29 · 170 · 438
import { ChevronRight } from "lucide-react";
import { Children } from "react";
import { AppLink } from "../behavior/aria-router.js";
import { domProps } from "../core/dom-props.js";
import { SrGap } from "../core/sr-gap.js";
import { EmptyState } from "../notice/EmptyState.js";
import { StatusIcon } from "../status/StatusIcon.js";
import { TableText } from "./table-text.js";
export function List({ label, variant = "plain", isOrdered = false, empty, children, ...rest }) {
    const Tag = isOrdered ? "ol" : "ul";
    const { "aria-labelledby": labelledBy, ...dom } = domProps(rest, "list");
    const none = Children.toArray(children).length === 0;
    return (_jsx("div", { ...dom, "data-variant": variant, className: "kui-rows-box", children: none ? ((empty ?? (_jsx(EmptyState, { variant: "line", title: _jsx(TableText, { pick: "list.emptyNone" }) })))) : (_jsx(Tag, { className: "kui-rows", "aria-label": labelledBy ? undefined : label, "aria-labelledby": labelledBy, children: children })) }));
}
export function ListRow({ href, titleHref, title, description, meta, isMetaStrong = false, note, noteTone, isUnread = false, badge, marker, chevron = false, ...rest }) {
    const name = (_jsxs("span", { className: "kui-rows-title", "data-unread": isUnread ? "" : undefined, children: [isUnread && (_jsxs("span", { className: "kui-sr-only", children: [_jsx(TableText, { pick: "list.unread" }), " "] })), titleHref && !href ? (_jsx(AppLink, { href: titleHref, className: "kui-rows-title-link", children: title })) : (title)] }));
    const lead = (_jsxs(_Fragment, { children: [badge && (_jsxs(_Fragment, { children: [_jsx("span", { className: "kui-rows-badge", children: badge }), _jsx(SrGap, {})] })), name] }));
    const body = (_jsxs(_Fragment, { children: [_jsxs("span", { className: "kui-rows-main", children: [_jsx("span", { className: "kui-rows-head", "data-marker": marker ? "" : undefined, children: marker ? (_jsxs(_Fragment, { children: [_jsx("span", { className: "kui-rows-marker kui-list-mark", "data-mark": marker, "aria-hidden": "true" }), _jsx("span", { className: "kui-rows-lead", children: lead })] })) : (lead) }), description && (_jsxs(_Fragment, { children: [_jsx(SrGap, {}), _jsx("span", { className: "kui-rows-desc", children: description })] })), note && _jsx(SrGap, {}), note && (_jsxs("span", { className: "kui-rows-note", "data-tone": noteTone, children: [noteTone && _jsx(StatusIcon, { kind: noteTone, size: 14 }), _jsx("span", { children: note })] }))] }), meta !== undefined && meta !== null && meta !== "" && _jsx(SrGap, {}), meta !== undefined && meta !== null && meta !== "" && (_jsx("span", { className: "kui-rows-meta", "data-strong": isMetaStrong ? "" : undefined, children: meta }))] }));
    return (_jsx("li", { ...domProps(rest), className: "kui-rows-item", children: href ? (_jsx(AppLink, { href: href, className: "kui-rows-row", "data-link": "", "data-chevron": chevron ? "" : undefined, children: chevron ? (_jsxs(_Fragment, { children: [_jsx("span", { className: "kui-rows-body", children: body }), _jsx(ChevronRight, { className: "kui-rows-chevron", "aria-hidden": "true" })] })) : (body) })) : (_jsx("div", { className: "kui-rows-row", children: body })) }));
}
