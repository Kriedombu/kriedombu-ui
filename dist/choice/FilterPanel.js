import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
// 36 왼쪽 필터 칸(FilterPanel) — 묶음마다 제목 + 줄. 링크라 자바스크립트 없이도 · 새 탭에서 됨(대런 웹 filter-panel.tsx:18-98)
// kind="link"는 하나 고르기(주소), kind="check"는 여럿 고르기 — 주소가 있으면 켜고 끄는 링크, 묶음에 onChange가 있으면 체크박스 28(05 10-25)
// 지금 것은 본문색 + 600(대런의 강조색 글은 11A로 뺌 — 05 10-28). 굵어져도 줄의 글 자리는 그대로(굵은 글을 숨겨 겹침)
// 서랍(FilterDrawer) 안에서도 같은 칸을 쓴다 — 제목 id가 겹치지 않게 useId
import { Check } from "lucide-react";
import { useId } from "react";
import { AppLink } from "../behavior/aria-router.js";
import { CopyText } from "../copy/copy-context.js";
import { domProps } from "../core/dom-props.js";
import { SrGap } from "../core/sr-gap.js";
import { CheckboxGroup } from "./Checkbox.js";
const num = (v) => v.toLocaleString("ko-KR");
function Line({ item, kind, replace, }) {
    const text = item.label;
    const inner = (_jsxs(_Fragment, { children: [kind === "check" && (_jsx("span", { className: "kui-filter-box", "aria-hidden": "true", children: _jsx(Check, { size: 14 }) })), _jsx("span", { className: "kui-chip-keep kui-filter-line-text", "data-text": text, children: _jsx("span", { children: text }) }), item.count !== undefined && (_jsxs(_Fragment, { children: [_jsx(SrGap, {}), _jsx("span", { className: "kui-filter-count", children: num(item.count) })] })), kind === "check" && (
            // 켜짐 · 꺼짐을 말로 — 링크라 aria-checked를 못 쓰고 aria-current만으로는 꺼짐이 들리지 않는다(결정 174 B5)
            _jsx("span", { className: "kui-sr-only", children: _jsx(CopyText, { pick: item.isCurrent ? "filter.on" : "filter.off" }) }))] }));
    if (!item.href) {
        if (process.env.NODE_ENV !== "production")
            console.warn(`FilterPanel: 「${text}」 줄에 href가 없습니다`);
        return (_jsx("span", { className: "kui-filter-line", "data-kind": kind, "aria-current": item.isCurrent ? "true" : undefined, children: inner }));
    }
    return (_jsx(AppLink, { href: item.href, scroll: false, replace: replace, className: "kui-filter-line", "data-kind": kind, "aria-current": item.isCurrent ? "true" : undefined, children: inner }));
}
function Group({ group, level, replace, }) {
    const id = useId();
    const kind = group.kind ?? "link";
    const H = `h${level}`;
    const boxes = kind === "check" && group.onChange;
    return (_jsxs("section", { "aria-labelledby": id, className: "kui-filter-group", children: [_jsx(H, { id: id, className: "kui-filter-title", children: group.title }), boxes ? (_jsx(CheckboxGroup, { "aria-label": group.title, isLabelHidden: true, options: group.items.map((it) => ({
                    value: it.key ?? it.label,
                    label: it.count === undefined ? (it.label) : (_jsxs(_Fragment, { children: [`${it.label} `, _jsx("span", { className: "kui-filter-count", children: num(it.count) })] })),
                })), value: group.items
                    .filter((it) => it.isCurrent)
                    .map((it) => it.key ?? it.label), onChange: group.onChange })) : (group.items.length > 0 && (_jsx("ul", { className: "kui-filter-lines", children: group.items.map((it) => (_jsx("li", { children: _jsx(Line, { item: it, kind: kind, replace: replace }) }, it.key ?? it.href ?? it.label))) }))), group.toggle && (_jsx(Line, { item: group.toggle, kind: "check", replace: replace }))] }));
}
/** 서버 컴포넌트에서도 그린다(체크박스 묶음의 onChange는 앱의 클라이언트 파일에서) */
export function FilterPanel({ groups, headingLevel = 2, replace = true, ...rest }) {
    const shown = groups.filter((g) => g.items.length > 0 || g.toggle);
    return (_jsx("div", { ...domProps(rest, "filter-panel"), className: "kui-filter-panel", children: shown.map((g) => (_jsx(Group, { group: g, level: headingLevel, replace: replace }, g.title))) }));
}
