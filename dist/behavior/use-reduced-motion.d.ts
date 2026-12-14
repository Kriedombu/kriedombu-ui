import { type RefObject } from "react";
/** 동작 줄이기 — 서버와 하이드레이션 전은 true(첫 렌더가 튀지 않게 · 명세 107) */
export declare function useReducedMotion(): boolean;
/** 요소 너비(px) — 첫 렌더에서는 0 */
export declare function useWidth(ref: RefObject<HTMLElement | null>): number;
