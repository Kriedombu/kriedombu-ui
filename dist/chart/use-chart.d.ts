import { type KeyboardEvent, type RefObject } from "react";
/** 너비 · 글 크기 · 글꼴 — 첫 렌더(서버)에서는 너비 0이라 그리지 않는다 */
export declare function useBox(ref: RefObject<HTMLElement | null>): {
    w: number;
    fs: number;
    family: string;
    fonts: number;
};
/** 고른 데이터 포인트 — 제어됨(activeIndex)과 조절 안 됨 둘 다. 끝에서 멈춤 · Esc 해제 · 포커스가 오면 마지막 데이터 포인트 */
export declare function useActive(n: number, activeIndex?: number | null, onActiveChange?: (i: number | null) => void): {
    active: number | null;
    set: (v: number | null) => void;
    /** 포인터가 데이터 포인트 i 위로 — 데이터 포인트가 바뀔 때만 고른다 */
    hover: (i: number | null) => void;
    press: (i: number | null) => void;
    leave: () => void;
    bind: {
        tabIndex: number;
        onKeyDown: (e: KeyboardEvent) => void;
        onFocus: () => void;
        onBlur: () => void;
    };
};
/** 처음 30%가 보일 때 한 번(동작 줄이기면 없음 · 너비가 0이 됐다 돌아와도 다시 움직이지 않음) */
export declare function useEnter(ref: RefObject<Element | null>, keyframes: Keyframe[], ready: boolean): void;
