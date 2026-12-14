/** CSS 주석 · 문자열을 빈칸으로(줄바꿈은 남김) */
export declare function mask(css: string, { strings }?: {
    strings?: boolean | undefined;
}): string;
/** 글 안 위치 → 줄 번호 */
export declare const lineOf: (text: string, index: number) => number;
export type SelectorBlock = {
    file: string;
    line: number;
    /** 문자열을 가린 글(클래스 찾기용) */
    text: string;
    /** 문자열을 살린 글(보이기용) */
    shown: string;
};
/** 선택자 블록 목록(선택자 · 줄) — 선언이 없는 블록도 */
export declare function selectors(source: string, file?: string): SelectorBlock[];
/** JS · TS 글의 주석 위치 [시작, 끝) — 문자열 · 템플릿 · 정규식 글자 안은 주석이 아니다 */
export declare function jsCommentRanges(src: string): [number, number][];
/** JS · TS 글에서 주석을 빈칸으로(문자열 · 템플릿 · 정규식 글자 안은 그대로). 길이와 줄은 지킨다 */
export declare function maskJsComments(src: string): string;
/** 주석들(시작 줄 · 글) — JS · TS는 jsCommentRanges, CSS는 블록 주석 */
export declare function commentsOf(src: string, css?: boolean): {
    line: number;
    text: string;
}[];
