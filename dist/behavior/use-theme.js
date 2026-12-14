"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { createContext, useCallback, useContext, useLayoutEffect, useMemo, useSyncExternalStore, } from "react";
import { applyMode, chooseMode, createThemeScript, readMode, resolveMode, subscribeMode, } from "./theme.js";
const DEFAULT = {
    storageKey: "theme",
    colors: { light: "#ffffff", dark: "#12140f" },
};
const ThemeContext = createContext(DEFAULT);
/**
 * 앱의 저장 열쇠 · 주소창 색을 안에 알린다 + 모드를 늘 맞춘다(다른 탭 · 기기 설정 · 개발 모드의 다시 붙기)
 * @root 앱 루트에 한 번 — docs/getting-started.md 섹션 5(check:usage ⑪)
 */
export function ThemeConfigProvider({ config, children, }) {
    const { storageKey } = config;
    const { light, dark } = config.colors;
    const value = useMemo(() => ({ storageKey, colors: { light, dark } }), [storageKey, light, dark]);
    return (_jsxs(ThemeContext.Provider, { value: value, children: [_jsx(ThemeSync, {}), children] }));
}
/** 그린 뒤 다시 붙이고 바뀔 때마다 붙인다 */
export function ThemeSync() {
    const config = useContext(ThemeContext);
    useLayoutEffect(() => {
        applyMode(config);
        return subscribeMode(config, () => applyMode(config));
    }, [config]);
    return null;
}
/**
 * <head>에 하나 — 첫 렌더 전에 모드를 정한다
 * @root 앱 루트에 한 번 — docs/getting-started.md 섹션 5(check:usage ⑪)
 */
export function ThemeScript({ config = DEFAULT, nonce, }) {
    return (_jsx("script", { nonce: nonce, type: typeof window === "undefined" ? "text/javascript" : "text/plain", suppressHydrationWarning: true, dangerouslySetInnerHTML: { __html: createThemeScript(config) } }));
}
/** 지금 모드 — 서버와 하이드레이션 전은 시스템 · 라이트 */
export function useTheme() {
    const config = useContext(ThemeContext);
    const sub = useCallback((cb) => subscribeMode(config, cb), [config]);
    const mode = useSyncExternalStore(sub, () => readMode(config), () => "system");
    const theme = useSyncExternalStore(sub, () => resolveMode(readMode(config)), () => "light");
    const setMode = useCallback((m) => chooseMode(config, m), [config]);
    return { mode, theme, setMode };
}
