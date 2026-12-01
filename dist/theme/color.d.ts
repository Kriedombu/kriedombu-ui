type V3 = [number, number, number];
export declare const lab: (h: string) => V3;
/** [밝기, 채도, 색상] — OKLCH */
export declare const lch: (h: string) => V3;
/** sRGB 밖이면 색상과 밝기를 지키고 채도만 줄인다 */
export declare const hex: (L0: number, C: number, H: number) => string;
/** 명암비(WCAG) */
export declare const contrast: (a: string, b: string) => number;
/** 두 색의 거리 — OKLab × 100. kind를 주면 그 색각에서 */
export declare const distance: (a: string, b: string, kind?: "p" | "d") => number;
/** 바탕들 모두와 명암비가 t 이상이 될 때까지 밝기를 옮긴다 */
export declare const until: (h: string, bgs: string[], t: number, up?: boolean) => string;
/** [색상, 채도, 톤] — 머티리얼 HCT */
export declare const hct: (h: string) => V3;
export declare const fromHct: (h: number, c: number, t: number) => string;
export {};
