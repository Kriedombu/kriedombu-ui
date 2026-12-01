export type MotionName = "fast-01" | "fast-02" | "moderate-01" | "moderate-02" | "slow-01" | "slow-02";
export type EaseName = "out" | "out-quad" | "out-css" | "enter";
/** el에서 읽은 { duration(ms), easing } — el.animate(keyframes, motion(el, "slow-02", "enter")) */
export declare function motion(el: Element, duration: MotionName, ease: EaseName): {
    duration: number;
    easing: string;
};
