"use client";
import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
// 70 수 배지 — 그림은 aria-hidden, 개수는 감싼 것의 이름에(「장바구니 4개」). 바뀌어도 읽지 않는다(담기는 토스트가 읽음)
import { cloneElement, useId } from "react";
import { useCopy } from "../copy/copy-context.js";
import { domProps } from "../core/dom-props.js";
/** 음수는 0, 소수는 내림(05 50-23) */
const whole = (n) => Math.max(0, Math.floor(n) || 0);
function Badge({ count, max = 99, placement = "inline", ...rest }) {
    const copy = useCopy();
    const n = whole(count);
    if (!n)
        return null;
    return (_jsxs(_Fragment, { children: [_jsx("span", { ...domProps(rest, "count-badge"), "data-placement": placement, "aria-hidden": "true", className: "kui-count", children: n > max ? copy.countBadge.max(max) : n }), placement === "inline" && (_jsx("span", { className: "kui-sr-only", children: copy.countBadge.label(n) }))] }));
}
/** 아이콘 단추 · 링크에 겹친다 — 이름 뒤에 개수를 잇는다(제 이름 + 숨은 글) */
export function CountBadgeAnchor({ count, max, label, children, ...rest }) {
    const copy = useCopy();
    const ownId = useId();
    const labelId = useId();
    const n = whole(count);
    const id = children.props.id ?? ownId;
    return (_jsxs("span", { ...domProps(rest, "count-badge-anchor"), className: "kui-count-anchor", children: [cloneElement(children, {
                id,
                "aria-labelledby": n ? `${id} ${labelId}` : undefined,
            }), n > 0 && (_jsx("span", { id: labelId, hidden: true, children: (label ?? copy.countBadge.label)(n) })), _jsx(Badge, { count: n, max: max, placement: "overlap" })] }));
}
export const CountBadge = Object.assign(Badge, { Anchor: CountBadgeAnchor });
