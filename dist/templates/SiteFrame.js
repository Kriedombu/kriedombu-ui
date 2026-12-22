import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Banner } from "../card/Banner.js";
import { domProps } from "../core/dom-props.js";
import { Container } from "../layout/Container.js";
import { BottomNav } from "../nav/BottomNav.js";
import { Footer } from "../nav/Footer.js";
import { TextLink } from "../nav/TextLink.js";
import { Shell } from "../nav/TopNav.js";
import { SkipLink } from "./skip-link.js";
import { SiteBar, } from "./site-bar.js";
/** 웹 셸 템플릿 */
export function SiteFrame({ brand, nav, navTitle, navWideFrom = 1024, tools = [], themeToggle = true, search, settings, sectionNav, action, account, top, footer, bottomNav, children, ...rest }) {
    const groups = footer.groups ?? [];
    return (_jsxs(Shell, { ...domProps(rest), children: [_jsx(SkipLink, {}), top && (_jsx(Banner, { variant: "strip", "aria-label": top.label, text: top.text, shortText: top.shortText, action: top.action, "data-slot": "site-top" })), _jsxs("div", { className: "kui-site-frame", children: [_jsx(SiteBar, { brand: brand, nav: nav, navTitle: navTitle, navWideFrom: navWideFrom, tools: tools, themeToggle: themeToggle, search: search, settings: settings, sectionNav: sectionNav, action: action, account: account }), _jsx("main", { id: "main", tabIndex: -1, className: "kui-frame-main", children: children }), _jsx(Container, { children: _jsx(Footer, { links: footer.links, children: _jsxs("div", { className: "kui-site-frame-foot", children: [groups.length > 0 && (_jsx("div", { className: "kui-site-frame-groups", "data-slot": "site-footer-groups", children: groups.map((g) => (_jsxs("div", { className: "kui-site-frame-group", children: [_jsx("h2", { className: "kui-site-frame-group-title", children: g.title }), _jsx("ul", { className: "kui-site-frame-group-links", children: g.links.map((l) => (_jsx("li", { children: _jsx(TextLink, { href: l.href, tone: "inherit", isStandalone: true, children: l.label }) }, l.href + l.label))) })] }, g.title))) })), footer.logo && (_jsxs("span", { className: "kui-site-brand", "data-slot": "site-footer-brand", children: [brand.logo, brand.name] })), footer.lines.map((l) => (_jsx("p", { className: "kui-site-frame-line", children: l }, l)))] }) }) })] }), bottomNav && _jsx(BottomNav, { "data-wide-from": navWideFrom, ...bottomNav })] }));
}
