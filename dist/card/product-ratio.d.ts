import type { PhotoRatio } from "../photo/AspectRatio.tsx";
export type RatioInput = {
    orientation: "vertical" | "horizontal";
    /** 그리드가 준 비율 — 그리드 밖이면 null */
    grid: PhotoRatio | null;
    /** 카드 ratio */
    card?: PhotoRatio;
};
/** 이미지 영역 비율 — 세로는 그리드 → 카드 → 1:1, 가로는 카드 → 1:1(그리드를 따르지 않음) */
export declare function frameRatio({ orientation, grid, card, }: RatioInput): PhotoRatio;
/** 그리드 안 세로 카드가 그리드와 다른 비율을 적었을 때의 개발 경고 — 없으면 null */
export declare function gridRatioWarning({ orientation, grid, card, }: RatioInput): string | null;
/** 세로 이미지 영역에 넣은 그림의 제 비율이 이미지 영역과 다를 때의 개발 경고 — 없으면 null. inner는 안 이미지 영역(110 · 89)의 data-ratio */
export declare function mediaRatioWarning(frame: PhotoRatio, inner: string | null | undefined): string | null;
