import { type RefObject } from "react";
export type PageVar = "--kui-header-h" | "--kui-float-h" | "--kui-top-h";
/** 요소의 높이(테두리까지)를 쪽 변수에 적는다 — `isActive`가 거짓이거나 요소가 사라지면 걷는다 */
export declare function usePageVar(name: PageVar, ref: RefObject<HTMLElement | null>, isActive?: boolean): void;
/** 붙은 머리글 안에 초점이 있는 동안 <html data-focus-in-header> — 위 여백을 0으로(글자마다 화면이 밀리지 않게) */
export declare function useFocusInHeader(ref: RefObject<HTMLElement | null>): void;
