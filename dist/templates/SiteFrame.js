import { jsxs as _jsxs, jsx as _jsx } from "react/jsx-runtime";
import { AppLink } from "../behavior/aria-router.js";
import { ThemeToggle } from "../button/ThemeToggle.js";
import { domProps } from "../core/dom-props.js";
import { Container } from "../layout/Container.js";
import { Footer } from "../nav/Footer.js";
import { HeaderIconLink, NavDrawer, NavLinks, Shell, StickyHeader, } from "../nav/TopNav.js";
/** 웹 셸 틀 */
export function SiteFrame({ brand, nav, navTitle, tools = [], themeToggle = true, footer, children, ...rest }) {
    const { name, href, logo, ...brandRest } = brand;
    return (_jsxs(Shell, { ...domProps(rest), children: [_jsxs(StickyHeader, { children: [_jsxs(AppLink, { ...domProps(brandRest, "site-brand"), href: href, className: "kui-site-brand", children: [logo, name] }), _jsx(NavLinks, { items: nav }), _jsx("span", { className: "kui-site-frame-gap" }), tools.map((t) => (_jsx(HeaderIconLink, { href: t.href, label: t.label, icon: t.icon, count: t.count }, t.href))), themeToggle && _jsx(ThemeToggle, { variant: "icon" }), _jsx(NavDrawer, { items: nav, title: navTitle })] }), _jsx("main", { id: "main", tabIndex: -1, className: "kui-frame-main", children: children }), _jsx(Container, { children: _jsx(Footer, { links: footer.links, children: footer.lines.map((l) => (_jsx("p", { className: "kui-site-frame-line", children: l }, l))) }) })] }));
}
