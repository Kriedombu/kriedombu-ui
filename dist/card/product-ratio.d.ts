import type { PhotoRatio } from "../photo/AspectRatio.tsx";
export type RatioInput = {
    orientation: "vertical" | "horizontal";
    /** 격자가 준 비율 — 격자 밖이면 null */
    grid: PhotoRatio | null;
    /** 카드 ratio */
    card?: PhotoRatio;
    /** 옛 photo.ratio(@deprecated) — 카드 ratio가 없을 때만 */
    legacy?: PhotoRatio;
};
/** 그림 틀 비율 — 세로는 격자 → 카드 → 1:1, 가로는 카드 → 1:1(격자를 따르지 않음) */
export declare function frameRatio({ orientation, grid, card, legacy, }: RatioInput): PhotoRatio;
/** 격자 안 세로 카드가 격자와 다른 비율을 적었을 때의 개발 경고 — 없으면 null */
export declare function gridRatioWarning({ orientation, grid, card, legacy, }: RatioInput): string | null;
/** 세로 틀에 넣은 그림의 제 비율이 틀과 다를 때의 개발 경고 — 없으면 null. inner는 안 비율 틀(110 · 89)의 data-ratio */
export declare function mediaRatioWarning(frame: PhotoRatio, inner: string | null | undefined): string | null;
