import { type RefObject } from "react";
export type PageVar = "--kui-header-h" | "--kui-float-h" | "--kui-top-h" | "--kui-bottom-h";
/** 장부 한 항목 — 높이 · (하단 바) 패키지 바인가 · 아래 오프셋이 바뀌면 호출할 것 */
type Entry = {
    h: number;
    above?: boolean;
    below?: number;
    onStack?: (below: number) => void;
};
/** 장부에 적는다(패키지 안 — StickyBar). 같은 key면 고친다 */
export declare function setPageVar(name: PageVar, key: symbol, h: number, o?: Pick<Entry, "above" | "onStack">): void;
/** 장부에서 지운다 */
export declare function dropPageVar(name: PageVar, key: symbol): void;
/** --kui-bottom-h 합을 듣는다 — 곧바로 한 번 호출한다. 돌려준 것을 호출하면 그친다 */
export declare function onBottomTotal(f: (total: number) => void): () => void;
/** 요소의 높이(테두리까지)를 페이지 변수에 적는다 — `isActive`가 거짓이거나 요소가 사라지면 제거한다.
 *  화면 아래에 고정한 앱 바는 `--kui-bottom-h`에 — 패키지가 화면 높이 · 문서 끝 여백 · 포커스 여백을 맞춘다 */
export declare function usePageVar(name: PageVar, ref: RefObject<HTMLElement | null>, isActive?: boolean): void;
/** 붙은 헤더 안에 포커스가 있는 동안 <html data-focus-in-header> — 위 여백을 0으로(글자마다 화면이 밀리지 않게) */
export declare function useFocusInHeader(ref: RefObject<HTMLElement | null>): void;
export {};
