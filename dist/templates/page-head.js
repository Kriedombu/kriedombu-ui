import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
// 템플릿의 헤더 · 액션 · 얼럿 슬롯(안쪽 도우미 — 내보내지 않음). 헤더는 83 PageHead, 액션은 kui 버튼만 그린다
// 액션이 둘 이상이면 9 ButtonGroup(보조 왼쪽 · 주 오른쪽 — 명세 10의 4 · 규칙 12), 주요 액션 하나면 버튼 하나
// 넘침(Polaris Page rollup · Carbon Button 「more than three actions … menu buttons」): 넓은 너비는 보조 둘까지 버튼 · 나머지는
//   「더보기」 메뉴, 부모 480 아래는 보조를 모두 「더보기」 하나로 · 주는 남김. 두 형태를 다 그리고 CSS(@container kui)가 하나만 보인다 —
//   서버 그림 · 하이드레이션 전과 같은 형태(너비를 측정하지 않음). 폼 템플릿(FormPage)은 접지 않는다([취소][저장]은 늘 보임).
//   보조가 하나면 접지 않는다 — 항목 하나짜리 메뉴는 누름만 하나 늘린다(Carbon overflow menu 「limited space」 ·
//   PatternFly overflow menu 「2 or fewer actions」 · Polaris Page는 늘 접지만 따르지 않음). 나눈 칸에 글이 안 들어가면 9 ButtonGroup이 한 열로 쌓는다
// 아이콘: 글 앞 · 어느 액션이든 · 한 줄에서 섞지 않음(Carbon) — 섞이면 개발 경고(렌더 검사 ⑦도 잡음). 인쇄 아이콘은 줄을 따른다
import { ChevronDown, Printer } from "lucide-react";
import { Children, Fragment, isValidElement, useId, } from "react";
import { BackButton } from "../button/BackButton.js";
import { Button } from "../button/Button.js";
import { ButtonGroup } from "../button/ButtonGroup.js";
import { ButtonLink } from "../button/ButtonLink.js";
import { domProps } from "../core/dom-props.js";
import { Container } from "../layout/Container.js";
import { Menu } from "../overlay/Menu.js";
import { Skeleton, SkeletonGroup } from "../status/Skeleton.js";
import { StatusBadge } from "../status/StatusBadge.js";
import { PageHead } from "../text/PageHead.js";
import { PageMore, PagePrint } from "./page-more.js";
const isDev = process.env.NODE_ENV !== "production";
/** 넓은 너비에서 버튼으로 보이는 보조 수 — 주 1 + 보조 2(Carbon 「셋 넘으면 메뉴」) */
const SHOWN = 2;
const isPrint = (a) => "print" in a && a.print === true;
const isMenu = (a) => "menu" in a && a.menu !== undefined;
/** 액션 아이콘 — 16 · 읽지 않음(버튼이 감싸 aria-hidden) */
const iconOf = (Icon) => (Icon ? _jsx(Icon, { size: 16 }) : undefined);
const toneOf = (a) => "tone" in a && a.tone === "danger" ? "danger" : undefined;
const disabledOf = (a) => "isDisabled" in a ? Boolean(a.isDisabled) : false;
export function actionOf(a, variant, printIcon, key, 
/** 이유 글의 id — 있으면 흐린 채 포커스를 받는 비활성(aria-disabled · aria-describedby) */
reasonId) {
    const attrs = domProps(a);
    if (isPrint(a))
        return _jsx(PagePrint, { ...attrs, label: a.label, icon: printIcon }, key);
    const { label } = a;
    const startIcon = iconOf(a.icon);
    if (isMenu(a))
        return (_jsx(Menu, { label: label, placement: "bottom end", sections: a.menu, onAction: a.onAction, trigger: _jsx(Button, { ...attrs, variant: "outline", startIcon: startIcon, endIcon: _jsx(ChevronDown, { size: 16 }), isDisabled: a.isDisabled, isPending: a.isPending, children: label }) }, key));
    if ("href" in a && a.href)
        return (_jsx(ButtonLink, { ...attrs, variant: variant, tone: toneOf(a), startIcon: startIcon, href: a.href, children: label }, key));
    if ("type" in a && a.type === "submit")
        return (_jsx(Button, { ...attrs, variant: variant, startIcon: startIcon, type: "submit", isPending: a.isPending, children: label }, key));
    const p = a;
    if (reasonId)
        return (_jsx(Button, { ...attrs, "aria-disabled": "true", "aria-describedby": reasonId, "data-blocked": "", variant: variant, startIcon: startIcon, children: label }, key));
    return (_jsx(Button, { ...attrs, variant: variant, tone: toneOf(a), startIcon: startIcon, isDisabled: disabledOf(a) || undefined, isPending: p.isPending, onPress: (e) => p.onPress(e.target), children: label }, key));
}
/** 「더보기」 안 항목 — 그린 아이콘 · 글 · 주소 · 함수만(page-more.tsx) */
function moreOf(a, rowIcons) {
    const icon = rowIcons && !isPrint(a) ? iconOf(a.icon) : undefined;
    if (isPrint(a))
        return {
            kind: "print",
            label: a.label,
            icon: rowIcons ? _jsx(Printer, { size: 16 }) : undefined,
        };
    if (isMenu(a))
        return {
            kind: "menu",
            label: a.label,
            sections: a.menu,
            isDisabled: a.isDisabled,
            isPending: a.isPending,
            onAction: a.onAction,
        };
    if ("href" in a && a.href)
        return {
            kind: "link",
            label: a.label,
            href: a.href,
            icon,
            danger: toneOf(a) === "danger",
        };
    const p = a;
    return {
        kind: "press",
        label: p.label,
        icon,
        danger: toneOf(p) === "danger",
        isDisabled: p.isDisabled,
        isPending: p.isPending,
        onPress: p.onPress,
    };
}
/** 액션 바 — 보조가 있으면 ButtonGroup(primary 버튼이 처리 중이면 보조 잠김), 주 하나면 버튼 하나. fold면 넘친 보조를 「더보기」로 접는다(보조 둘 이상일 때만) */
export function actionsOf({ primaryAction, secondaryActions, fold = true, }) {
    const secs = secondaryActions ?? [];
    const all = primaryAction ? [...secs, primaryAction] : [...secs];
    // 한 줄에서 아이콘을 섞지 않음 — 인쇄는 줄을 따르므로 계산하지 않는다. 다른 액션이 없으면 인쇄는 9 PrintButton처럼 아이콘을 가진다
    const others = all.filter((a) => !isPrint(a));
    const iconed = others.filter((a) => !isPrint(a) && a.icon);
    if (isDev && iconed.length > 0 && iconed.length < others.length)
        console.warn(`kriedombu-ui 페이지 템플릿: 액션 바에 아이콘이 있는 액션(${iconed.map((a) => a.label).join(" · ")})과 없는 액션이 섞였습니다 — 모두 주거나 모두 빼십시오(Carbon Button).`);
    const rowIcons = iconed.length > 0;
    const printIcon = others.length === 0 || rowIcons;
    const reason = primaryAction &&
        "disabledReason" in primaryAction &&
        primaryAction.isDisabled &&
        primaryAction.disabledReason
        ? primaryAction.disabledReason
        : undefined;
    if (reason && primaryAction)
        return (_jsx(WithReason, { reason: reason, render: (id) => actionsRow(primaryAction, secs, fold, printIcon, rowIcons, id) }));
    return actionsRow(primaryAction, secs, fold, printIcon, rowIcons);
}
/** 주요 액션의 비활성 이유 — 액션 바 아래 보이는 글(보통 대비 · 흐리지 않음 — WCAG 1.4.3은 비활성 컴포넌트만 뺌) · 버튼이 aria-describedby로 잇는다 */
function WithReason({ reason, render, }) {
    const id = useId();
    return (_jsxs("span", { className: "kui-page-reason-wrap", children: [render(id), _jsx("span", { id: id, className: "kui-page-reason", "data-slot": "page-action-reason", children: reason })] }));
}
function actionsRow(primaryAction, secs, fold, printIcon, rowIcons, reasonId) {
    const primary = primaryAction
        ? actionOf(primaryAction, "primary", printIcon, "primary", reasonId)
        : null;
    if (!secs.length)
        return primary;
    const pending = primaryAction && "isPending" in primaryAction
        ? Boolean(primaryAction.isPending)
        : false;
    const buttons = secs.map((a, i) => actionOf(a, "outline", printIcon, `s${i}`));
    // 보조 하나는 접지 않는다 — 넓을 때와 같은 [보조][주]
    if (!fold || secs.length === 1)
        return (_jsxs(ButtonGroup, { isPending: pending, children: [buttons, primary] }));
    const items = secs.map((a) => moreOf(a, rowIcons));
    // 래퍼(.kui-page-fold — 상자 없음)의 data-fold: wide는 부모 480 아래에서 숨고 narrow는 그 위에서 숨는다(templates.css). 9 ButtonGroup은 wide를 좁은 칸 수에 넣지 않는다
    return (_jsxs(ButtonGroup, { isPending: pending, children: [buttons.slice(0, SHOWN).map((b, i) => (_jsx("span", { className: "kui-page-fold", "data-fold": "wide", children: b }, `w${i}`))), items.length > SHOWN && (_jsx("span", { className: "kui-page-fold", "data-fold": "wide", children: _jsx(PageMore, { items: items.slice(SHOWN) }) }, "more-wide")), _jsx("span", { className: "kui-page-fold", "data-fold": "narrow", children: _jsx(PageMore, { items: items }) }, "more-narrow"), primary] }));
}
/** 헤더 행 — 숨은 제목이면 h1 하나, 아니면 83 PageHead(상위 링크 · 제목 · 상태 · 설명 · 번호 · 액션) */
export function HeadSlot({ header, actions, }) {
    if (!header)
        return null;
    if (header.isHidden)
        return (_jsx("h1", { className: "kui-sr-only", "data-slot": "page-title", children: header.title }));
    return (_jsx(PageHead, { title: header.title, size: header.size, description: header.description, meta: header.meta, parentLink: header.parentLink, back: header.parentLink ? undefined : header.back, badge: header.badge ? (_jsx(StatusBadge, { tone: header.badge.tone, icon: header.badge.icon, children: header.badge.label })) : undefined, actions: actions ?? undefined }));
}
/** 밴드 헤더(header.band) — 템플릿 맨 위 화면 너비 밴드(바탕 accent-soft · 위아래 --sec) 안에 본문과 같은 페이지 너비(Container)의 헤더 행.
 *  column은 폼 한 열(560)의 위치 — 밴드 안 헤더도 본문 열과 같은 왼쪽 선. 숨은 제목이면 밴드는 남기고(상태가 바뀌어도 밴드 영역 그대로) 상위 링크만 보인다 */
export function BandHead({ header, actions, width, column, }) {
    const parent = header.parentLink ?? header.back;
    const head = header.isHidden ? (_jsxs(_Fragment, { children: [parent && (_jsx("div", { className: "kui-page-parent", "data-slot": "page-parent", "data-print-hide": "", children: _jsx(BackButton, { variant: "link", href: parent.href, label: parent.label }) })), _jsx("h1", { className: "kui-sr-only", "data-slot": "page-title", children: header.title })] })) : (_jsx(HeadSlot, { header: header, actions: actions }));
    return (_jsx("div", { className: "kui-page-band", "data-slot": "page-band", children: _jsx(Container, { size: width, children: column ? (_jsx("div", { className: "kui-form-column", "data-align": column, children: head })) : (head) }) }));
}
/** 밴드 헤더가 있으면 [밴드 + 페이지] 두 형제(밴드는 Container 밖 — 화면 너비), 없으면 페이지만 */
export function Banded({ band, children, }) {
    if (band == null)
        return children;
    return (_jsxs(_Fragment, { children: [band, children] }));
}
/** 조각(<>…</>)을 풀어 그릴 것이 있는지 — 조건부 얼럿이 모두 false인 조각은 빈 슬롯 */
function hasContent(node) {
    return Children.toArray(node).some((x) => isValidElement(x) && x.type === Fragment
        ? hasContent(x.props.children)
        : true);
}
/** 헤더 아래 얼럿 슬롯 — 비면(조각 안이 모두 비어도) 그리지 않음 */
export function NoticeSlot({ notice }) {
    if (!hasContent(notice))
        return null;
    return (_jsx("div", { className: "kui-page-notice", "data-slot": "page-notice", children: notice }));
}
/** 불러오는 중이면 본문을 스켈레톤 그룹으로 — Polaris SkeletonPage 패턴(템플릿이 불러오는 중 패턴을 정함). 헤더(header)가 없으면 제목 스켈레톤(40%)을 본문 위에 */
export function BodySlot({ header, titled = false, loading, children, }) {
    if (!loading)
        return children;
    return (_jsx(SkeletonGroup, { ...domProps(loading), label: loading.label, children: _jsxs("div", { className: "kui-page-body", children: [header || titled ? null : _jsx(Skeleton, { width: "40%" }), children] }) }));
}
