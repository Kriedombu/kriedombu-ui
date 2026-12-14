/** 세는 법 — 이름이나 함수 */
export type CountBy = "utf16" | "codepoint" | "grapheme" | ((v: string) => number);
/** grapheme 클러스터(보이는 글자)으로 나눈다 — Intl.Segmenter가 없는 곳에서는 코드 포인트로 */
export declare function graphemes(text: string): string[];
/** 세는 법에 맞는 세는 함수 */
export declare function counter(by?: CountBy): (v: string) => number;
/** 브라우저의 maxlength가 같은 법으로 세는가(UTF-16) — 그때만 브라우저에 맡긴다 */
export declare const isNativeCount: (by?: CountBy) => by is "utf16" | undefined;
