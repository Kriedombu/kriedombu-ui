"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Alert as HeroAlert } from "@heroui/react";
import { createContext, useContext, useEffect, useId, useRef, } from "react";
import { Button } from "../button/Button.js";
import { useCopy } from "../copy/copy-context.js";
import { domProps } from "../core/dom-props.js";
import { StatusIcon } from "../status/StatusIcon.js";
const TitleContext = createContext(undefined);
/** 안쪽 — 오류 요약 · 명령 결과가 제목과 설명의 id를 준다 */
export function AlertFrame({ tone = "info", title, description, children, live, titleId, descriptionId, titleAs, ...rest }) {
    const copy = useCopy();
    return (_jsx(TitleContext.Provider, { value: titleId, children: _jsxs(HeroAlert, { ...domProps(rest, "alert"), "data-tone": tone, className: "kui-alert", role: live, children: [_jsx(HeroAlert.Indicator, { className: "kui-alert-icon", children: _jsx(StatusIcon, { kind: tone, size: 16 }) }), _jsxs(HeroAlert.Content, { className: "kui-alert-content", children: [_jsxs(HeroAlert.Title, { id: titleId, className: "kui-alert-title", render: titleAs ? (p) => _jsx("h2", { ...p }) : undefined, children: [_jsx("span", { className: "kui-sr-only", children: copy.alert.kind[tone] }), _jsx("span", { className: "kui-alert-title-text", children: title })] }), description && (_jsx(HeroAlert.Description, { id: descriptionId, className: "kui-alert-description", children: description })), children] })] }) }));
}
/** 화면 안에 남는 얼럿 — 닫기 버튼이 없다(규칙 18) */
export function Alert(props) {
    return _jsx(AlertFrame, { ...props, titleId: useId() });
}
/** 얼럿 안 버튼 그룹 */
export function AlertActions({ children, ...rest }) {
    return (_jsx("div", { ...domProps(rest, "alert-actions"), className: "kui-alert-actions", children: children }));
}
/** 얼럿 안 목록 — 앞 점 없음. 없으면 그리지 않는다 */
export function AlertList({ items, ...rest }) {
    if (!items.length)
        return null;
    return (_jsx("ul", { ...domProps(rest, "alert-list"), className: "kui-alert-list", children: items.map((x, i) => (_jsx("li", { children: x }, i))) }));
}
/** 두 번 클릭이 밀려 올라온 다음 항목까지 지우지 않게 하는 때(ms) */
const AGAIN_MS = 500;
function isAgain(last) {
    const now = performance.now();
    if (now - last.current < AGAIN_MS)
        return true;
    last.current = now;
    return false;
}
/** 항목마다 이유와 「제거」 — 누른 항목이 사라지면 다음(없으면 앞) 항목의 버튼으로, 항목이 없으면 그룹으로 포커스 */
export function AlertRejects({ items, onRemoveAll, removeAllLabel, ...rest }) {
    const copy = useCopy();
    const titleId = useContext(TitleContext);
    const box = useRef(null);
    const last = useRef(-AGAIN_MS);
    const gone = useRef(null);
    /** 얼럿째 사라질 때 갈 곳 — 앱의 그룹이나 본문 */
    const outer = useRef(null);
    useEffect(() => {
        const g = gone.current;
        if (!g || (g.id !== null && items.some((x) => x.id === g.id)))
            return;
        if (g.id === null && items.length)
            return;
        gone.current = null;
        const rows = box.current?.querySelectorAll('[data-slot="alert-reject"] button');
        const to = rows?.[Math.min(g.at, rows.length - 1)] ?? box.current;
        to?.focus();
    }, [items]);
    useEffect(() => () => {
        if (!gone.current)
            return;
        gone.current = null;
        const to = outer.current;
        // 같은 위치에 다시 그려지는 일이 있어 다음 차례에 본다
        setTimeout(() => {
            const a = document.activeElement;
            if (to?.isConnected && (!a || a === document.body))
                to.focus();
        }, 0);
    }, []);
    const remove = (id, at, run) => {
        if (isAgain(last))
            return;
        gone.current = { id, at };
        outer.current =
            box.current
                ?.closest('[data-slot="alert"]')
                ?.parentElement?.closest('[tabindex="-1"]') ?? null;
        run();
    };
    return (_jsxs("div", { ...domProps(rest, "alert-rejects"), ref: box, role: "group", "aria-labelledby": titleId, tabIndex: -1, className: "kui-alert-rejects", children: [items.length > 0 && (_jsx("ul", { className: "kui-alert-list", children: items.map((x, i) => (_jsxs("li", { "data-slot": "alert-reject", "data-id": x.id, className: "kui-alert-reject", children: [_jsx("span", { children: x.text }), _jsx(Button, { variant: "text", "aria-label": x.removeLabel ?? copy.alert.removeNamed(x.name), onPress: () => remove(x.id, i, x.onRemove), children: copy.alert.remove })] }, x.id))) })), onRemoveAll && items.length > 0 && (_jsx(Button, { variant: "text", onPress: () => remove(null, 0, onRemoveAll), "data-slot": "alert-remove-all", children: removeAllLabel ?? copy.alert.removeAll(items.length) }))] }));
}
