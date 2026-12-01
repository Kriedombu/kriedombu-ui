"use client";
import { jsx as _jsx } from "react/jsx-runtime";
// 밀도 · 모서리 · 테마의 문맥 — 포털로 나가는 창 · 목록 · 토스트가 연 구역의 값을 물려받게 한다(명세 00-공통 3 · 05 50-1)
import { createContext, useContext, useMemo } from "react";
const DENSITY = ["compact", "regular", "roomy"];
const RADIUS = ["base", "up"];
const ScopeContext = createContext({});
const clean = (v) => ({
    // 모르는 값은 물려받은 값 그대로(05 60-33)
    ...(v.density && DENSITY.includes(v.density) && { density: v.density }),
    ...(v.radius && RADIUS.includes(v.radius) && { radius: v.radius }),
    ...(v.mode && { mode: v.mode }),
    ...(v.theme && { theme: v.theme }),
});
export const scopeAttrs = (v) => ({
    "data-density": v.density,
    "data-radius": v.radius,
    "data-theme": v.mode,
    "data-kui-theme": v.theme,
});
export function useScope() {
    return useContext(ScopeContext);
}
/** 포털 뿌리에 적을 속성 */
export function useScopeAttrs() {
    return scopeAttrs(useScope());
}
/** 구역 — 안의 부품과 거기서 연 창이 이 값을 쓴다. 자리를 차지하지 않는다 */
export function Scope({ children, ...value }) {
    const parent = useScope();
    const { density, radius, mode, theme } = value;
    const own = useMemo(() => clean({ density, radius, mode, theme }), [density, radius, mode, theme]);
    const merged = useMemo(() => ({ ...parent, ...own }), [parent, own]);
    return (_jsx(ScopeContext.Provider, { value: merged, children: _jsx("div", { "data-slot": "scope", className: "kui-scope", ...scopeAttrs(merged), children: children }) }));
}
