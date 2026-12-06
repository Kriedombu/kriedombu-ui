import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// 틀의 머리 · 행동 · 알림 자리(안쪽 도우미 — 내보내지 않음). 머리는 83 PageHead, 행동은 kui 단추만 그린다
// 행동이 둘 이상이면 9 ButtonGroup(보조 왼쪽 · 주 오른쪽 — 명세 10의 4 · 규칙 12), 주 행동 하나면 단추 하나
import { Children, Fragment, isValidElement } from "react";
import { Button } from "../button/Button.js";
import { ButtonGroup } from "../button/ButtonGroup.js";
import { ButtonLink } from "../button/ButtonLink.js";
import { PrintButton } from "../button/PrintButton.js";
import { domProps } from "../core/dom-props.js";
import { Skeleton, SkeletonGroup } from "../status/Skeleton.js";
import { StatusBadge } from "../status/StatusBadge.js";
import { PageHead } from "../text/PageHead.js";
function actionOf(a, variant) {
    const { label } = a;
    const attrs = domProps(a);
    if ("print" in a && a.print)
        return _jsx(PrintButton, { ...attrs, label: label }, `p-${label}`);
    if ("href" in a && a.href)
        return (_jsx(ButtonLink, { ...attrs, variant: variant, href: a.href, children: label }, a.href));
    if ("type" in a && a.type === "submit")
        return (_jsx(Button, { ...attrs, variant: variant, type: "submit", isPending: a.isPending, children: label }, `s-${label}`));
    const p = a;
    return (_jsx(Button, { ...attrs, variant: variant, isPending: p.isPending, onPress: p.onPress, children: label }, `b-${label}`));
}
/** 행동 줄 — 보조가 있으면 ButtonGroup(주 단추가 처리 중이면 보조 잠김), 주 하나면 단추 하나 */
export function actionsOf({ primaryAction, secondaryActions, }) {
    const primary = primaryAction ? actionOf(primaryAction, "primary") : null;
    if (!secondaryActions)
        return primary;
    const pending = primaryAction && "isPending" in primaryAction
        ? Boolean(primaryAction.isPending)
        : false;
    return (_jsxs(ButtonGroup, { isPending: pending, children: [secondaryActions.map((a) => actionOf(a, "outline")), primary] }));
}
/** 머리 줄 — 숨은 제목이면 h1 하나, 아니면 83 PageHead(상위 링크 · 제목 · 상태 · 설명 · 번호 · 행동) */
export function HeadSlot({ header, actions, }) {
    if (!header)
        return null;
    if (header.isHidden)
        return (_jsx("h1", { className: "kui-sr-only", "data-slot": "page-title", children: header.title }));
    return (_jsx(PageHead, { title: header.title, description: header.description, meta: header.meta, parentLink: header.parentLink, back: header.parentLink ? undefined : header.back, badge: header.badge ? (_jsx(StatusBadge, { tone: header.badge.tone, children: header.badge.label })) : undefined, actions: actions ?? undefined }));
}
/** 조각(<>…</>)을 풀어 그릴 것이 있는지 — 조건부 알림이 모두 false인 조각은 빈 자리 */
function hasContent(node) {
    return Children.toArray(node).some((x) => isValidElement(x) && x.type === Fragment
        ? hasContent(x.props.children)
        : true);
}
/** 머리 아래 알림 자리 — 비면(조각 안이 모두 비어도) 그리지 않음 */
export function NoticeSlot({ notice }) {
    if (!hasContent(notice))
        return null;
    return (_jsx("div", { className: "kui-page-notice", "data-slot": "page-notice", children: notice }));
}
/** 불러오는 중이면 본문을 뼈대 묶음으로 — Polaris SkeletonPage 꼴(틀이 불러오는 중 꼴을 정함). 머리(header)가 없으면 제목 자리 뼈대(40%)를 본문 위에 */
export function BodySlot({ header, loading, children, }) {
    if (!loading)
        return children;
    return (_jsx(SkeletonGroup, { ...domProps(loading), label: loading.label, children: _jsxs("div", { className: "kui-page-body", children: [header ? null : _jsx(Skeleton, { width: "40%" }), children] }) }));
}
