"use client";
import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { ArrowLeft, ChevronLeft } from "lucide-react";
import { Button as AriaButton } from "react-aria-components";
// 피어 react-aria에서 부른다 — RouterProvider(react-aria-components → react-aria)와 같은 문맥. @react-aria/utils는 react-aria를 따로 의존해
//   범위 안 새 판이 한 벌 더 들어오면 문맥이 갈린다(D5 찾은 것 26). 안쪽 경로는 dialog-parts의 LiveAnnouncer와 같은 꼴 — 피어 판이 고정(3.52.1)
import { useRouter } from "react-aria/private/utils/openLink";
import { AppLink } from "../behavior/aria-router.js";
import { useCopy } from "../copy/copy-context.js";
import { domProps } from "../core/dom-props.js";
import { Tooltip } from "../overlay/Tooltip.js";
import { buttonAttrs } from "./attrs.js";
import { Button } from "./Button.js";
import { ButtonLink } from "./ButtonLink.js";
import { IconButton } from "./IconButton.js";
import { LinkRoot } from "./LinkRoot.js";
const NO_KEYS = {
    metaKey: false,
    ctrlKey: false,
    altKey: false,
    shiftKey: false,
};
export function BackButton({ href, fallbackHref = "/", label, variant = "ghost", iconOnly = false, ...rest }) {
    const copy = useCopy();
    const router = useRouter();
    const text = label ?? copy.back.label;
    const common = { ...domProps(rest, "back-button") };
    // 글 붙은 뒤로는 꺾쇠 16(글 앞 기호) · 아이콘만은 화살표 20(앱 바 이끄는 아이콘 — 머리글 메뉴 단추와 같은 20 · 결정 156)
    const icon = iconOnly ? (_jsx(ArrowLeft, { size: 20 })) : (_jsx(ChevronLeft, { size: 16, "data-icon": "chevron-x" }));
    const go = () => {
        if (history.length > 1)
            return history.back();
        if (router.isNative)
            return location.assign(fallbackHref);
        const a = document.createElement("a");
        a.href = fallbackHref;
        router.open(a, NO_KEYS, fallbackHref, undefined);
    };
    if (iconOnly) {
        const v = variant === "link" ? "ghost" : variant;
        if (!href)
            return (_jsx(IconButton, { ...common, variant: v, label: text, icon: icon, onPress: go }));
        return (_jsx(Tooltip, { content: text, describes: false, children: _jsx(LinkRoot, { ...common, ...buttonAttrs({ variant: v, isIconOnly: true }), className: "button kui-button", "aria-label": text, href: href, children: _jsx("span", { className: "kui-button-icon", "aria-hidden": "true", children: icon }) }) }));
    }
    if (variant === "link") {
        const inner = (_jsxs(_Fragment, { children: [_jsx(ChevronLeft, { size: 16, "aria-hidden": "true" }), _jsx("span", { className: "kui-label", children: text })] }));
        return href ? (_jsx(AppLink, { ...common, className: "kui-back-link", href: href, children: inner })) : (_jsx(AriaButton, { ...common, className: "kui-back-link", onPress: go, children: inner }));
    }
    return href ? (_jsx(ButtonLink, { ...common, variant: variant, href: href, startIcon: icon, children: text })) : (_jsx(Button, { ...common, variant: variant, startIcon: icon, onPress: go, children: text }));
}
