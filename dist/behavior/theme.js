const EVENT = "kui-theme-change";
const DARK = "(prefers-color-scheme: dark)";
const memory = new Map();
export function readMode({ storageKey }) {
    const m = memory.get(storageKey);
    if (m)
        return m;
    try {
        const v = localStorage.getItem(storageKey);
        return v === "light" || v === "dark" ? v : "system";
    }
    catch {
        return "system";
    }
}
export function resolveMode(mode) {
    if (mode !== "system")
        return mode;
    return typeof window !== "undefined" &&
        typeof window.matchMedia === "function" &&
        window.matchMedia(DARK).matches
        ? "dark"
        : "light";
}
/** <html>에 모드를 붙인다(첫 렌더 스크립트와 같은 일) */
export function applyMode(config, mode = readMode(config)) {
    const theme = resolveMode(mode);
    const html = document.documentElement;
    html.setAttribute("data-theme", theme);
    html.classList.remove(theme === "dark" ? "light" : "dark");
    html.classList.add(theme);
    html.style.colorScheme = theme;
    html.setAttribute("data-theme-mode", mode);
    for (const m of document.querySelectorAll('meta[name="theme-color"]'))
        m.setAttribute("content", config.colors[mode === "system"
            ? (m.getAttribute("media") ?? "").includes("dark")
                ? "dark"
                : "light"
            : theme]);
}
/** 모드를 고른다 — 저장(시스템은 지움) · 바로 붙임 · 같은 탭에 알림. 저장이 막히면 이 탭에서만 */
export function chooseMode(config, mode) {
    memory.delete(config.storageKey);
    try {
        if (mode === "system")
            localStorage.removeItem(config.storageKey);
        else
            localStorage.setItem(config.storageKey, mode);
    }
    catch {
        memory.set(config.storageKey, mode);
    }
    applyMode(config, mode);
    window.dispatchEvent(new Event(EVENT));
}
/** 이 탭 · 다른 탭 · 기기 설정이 바뀔 때 */
export function subscribeMode(config, onChange) {
    const media = typeof window.matchMedia === "function" ? window.matchMedia(DARK) : null;
    const onStorage = (e) => {
        if (e.key === config.storageKey || e.key === null)
            onChange();
    };
    window.addEventListener(EVENT, onChange);
    window.addEventListener("storage", onStorage);
    media?.addEventListener("change", onChange);
    return () => {
        window.removeEventListener(EVENT, onChange);
        window.removeEventListener("storage", onStorage);
        media?.removeEventListener("change", onChange);
    };
}
/** head 인라인 스크립트의 글 — 그리기 전에 홀로 돈다. CSP에는 이 글의 해시를 넣는다 */
export function createThemeScript({ storageKey, colors }) {
    return `(function(){var m;try{m=localStorage.getItem(${JSON.stringify(storageKey)})}catch(e){}var p=m==="dark"||m==="light";var t=m==="dark"||(!p&&window.matchMedia&&window.matchMedia(${JSON.stringify(DARK)}).matches)?"dark":"light";var h=document.documentElement;h.setAttribute("data-theme",t);h.classList.remove(t==="dark"?"light":"dark");h.classList.add(t);h.style.colorScheme=t;h.setAttribute("data-theme-mode",p?m:"system");var c=${JSON.stringify(colors)};document.querySelectorAll('meta[name="theme-color"]').forEach(function(e){e.setAttribute("content",c[p?t:(e.getAttribute("media")||"").indexOf("dark")>=0?"dark":"light"])})})()`;
}
