export declare const PLACEHOLDER_SCALES: readonly ["blue", "gray", "grass", "crimson", "purple", "teal"];
export declare const PLACEHOLDER_STEP: {
    readonly bg: 3;
    readonly fg: 12;
};
/** 한 모드의 자리 표시자 역할 여섯 쌍 */
export declare function placeholderRoles(mode: "light" | "dark"): Record<string, string>;
