"use client";
import { jsx as _jsx } from "react/jsx-runtime";
// 85 자르기 · 줄바꿈(명세 60의 85 · 05 30-1 · 60-5) — 잘렸을 때만 툴팁(63). 포커스를 받는 요소 안이 아니면 Tab으로도 닿는다.
// title 속성은 쓰지 않는다(키보드로 볼 수 없고 화면 읽기가 두 번 읽는다). 자른 글 전체가 이름으로 읽힌다(보이는 것만 잘림)
// 원본: 어드민 kit/data-table.tsx:331-344 · 웹 app/globals.css:158-163 · product-card.tsx:170 · 데모 데모.jsx:184
import { useEffect, useRef, useState, } from "react";
import { domProps } from "../core/dom-props.js";
import { Tooltip } from "../overlay/Tooltip.js";
import { observeSize } from "../core/observe-size.js";
export function Truncate({ children, lines = 1, maxWidth, title, isFocusable = true, ...rest }) {
    const ref = useRef(null);
    const [cut, setCut] = useState(false);
    useEffect(() => {
        const el = ref.current;
        if (!el)
            return;
        const measure = () => setCut(el.scrollWidth > el.clientWidth + 1 ||
            el.scrollHeight > el.clientHeight + 1);
        measure();
        const stop = observeSize(el, measure);
        // 글꼴이 늦게 와도 다시 측정한다
        void document.fonts?.ready.then(measure);
        return stop;
    }, [children, lines]);
    const tip = title === null ? null : (title ?? children);
    const hasTip = cut && tip !== null;
    return (_jsx(Tooltip, { content: tip, describes: false, isDisabled: !hasTip, opensOnTouch: isFocusable, children: _jsx("span", { ...domProps(rest, "truncate"), ref: ref, "data-cut": cut ? "" : undefined, className: "kui-truncate", 
            // 받은 최대 너비는 변수로 — CSS가 셀 안에 묶는다(표 셀 밖은 min(최대, 100%)). 인라인 max-width는 CSS의 100%를 오버라이드했다
            style: {
                "--kui-truncate-max": maxWidth,
                WebkitLineClamp: lines > 1 ? lines : undefined,
            }, "data-lines": lines > 1 ? "many" : "one", tabIndex: hasTip && isFocusable ? 0 : undefined, children: children }) }));
}
/** 넘치는 낱말을 영역 안에서 끊는다(overflow-wrap: anywhere · word-break: keep-all) */
export function Wrap({ children, ...rest }) {
    return (_jsx("span", { ...domProps(rest, "wrap"), className: "kui-wrap", children: children }));
}
