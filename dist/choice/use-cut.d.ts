/** 한 줄 글이 잘렸는지 측정한다 — 잘렸을 때만 툴팁(05 30-1). 포커스를 받는 것이 글을 감싼 버튼이라 Truncate를 쓰지 못한다 */
export declare function useCut(text: string): readonly [import("react").Dispatch<import("react").SetStateAction<HTMLElement | null>>, boolean];
