import { type RefObject } from "react";
/** 움직임 줄이기 — 서버와 붙기 전은 true(첫 그림이 튀지 않게 · 명세 107) */
export declare function useReducedMotion(): boolean;
/** 요소 폭(px) — 첫 그림에서는 0 */
export declare function useWidth(ref: RefObject<HTMLElement | null>): number;
