export declare const FROM_PARAM = "from";
/** 돌아올 주소 */
export declare function listBack(raw: string | string[] | undefined, fallback: string, allow?: readonly string[]): string;
/** 상세로 갈 주소 — 지금 목록에 조건이 있으면 from으로 포함한다 */
export declare function withFrom(href: string, path: string, query: string): string;
