import { type KeyboardEvent, type RefObject } from "react";
/** 폭 · 글 크기 · 글꼴 — 첫 그림(서버)에서는 폭 0이라 그리지 않는다 */
export declare function useBox(ref: RefObject<HTMLElement | null>): {
    w: number;
    fs: number;
    family: string;
    fonts: number;
};
/** 고른 칸 — 조절됨(activeIndex)과 조절 안 됨 둘 다. 끝에서 멈춤 · Esc 해제 · 초점이 오면 마지막 칸 */
export declare function useActive(n: number, activeIndex?: number | null, onActiveChange?: (i: number | null) => void): {
    active: number | null;
    set: (v: number | null) => void;
    /** 포인터가 칸 i 위로 — 칸이 바뀔 때만 고른다 */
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
/** 처음 30%가 보일 때 한 번(움직임 줄이기면 없음 · 폭이 0이 됐다 돌아와도 다시 움직이지 않음) */
export declare function useEnter(ref: RefObject<Element | null>, keyframes: Keyframe[], ready: boolean): void;
