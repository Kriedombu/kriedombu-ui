// 움직임 토큰을 자바스크립트(Web Animations)에서 — 값은 토큰 층(styles/tokens.css · 원본 components/tokens/source.mjs)의
// --kui-motion-* · --kui-ease-*를 그 요소에서 읽는다(숫자를 여기 다시 적지 않는다 · W2 D2 51). 토큰 층이 없으면 움직이지 않는다(시간 0)
/** el에서 읽은 { duration(ms), easing } — el.animate(keyframes, motion(el, "slow-02", "enter")) */
export function motion(el, duration, ease) {
    const s = getComputedStyle(el);
    const d = s.getPropertyValue(`--kui-motion-${duration}`).trim();
    const n = parseFloat(d);
    return {
        duration: Number.isFinite(n) ? (d.endsWith("ms") ? n : n * 1000) : 0,
        easing: s.getPropertyValue(`--kui-ease-${ease}`).trim() || "linear",
    };
}
