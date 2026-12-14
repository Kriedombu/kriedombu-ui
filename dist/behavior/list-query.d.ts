export type QueryRecord = Record<string, string | string[] | undefined>;
export type QueryChanges = Record<string, string | null | undefined>;
export type HrefOptions = {
    /** 조건이 바뀔 때 지우는 값 */
    resetOnChange?: readonly string[];
    /** 기본값이 있는 조건 — 「전체」는 all로 적고, 기본과 같으면 뺀다 */
    defaults?: Readonly<Record<string, string>>;
    sortDefault?: string;
    /** 페이지를 지키기 */
    keepPage?: boolean;
};
/** 기본값이 있는 조건의 「전체」 */
export declare const LIST_ALL = "all";
export declare const RESET_ON_CHANGE: readonly ["page"];
/** 주소 값 하나(같은 이름이 여럿이면 첫째 · 빈 값은 없음) */
export declare function one(v: string | string[] | undefined): string | undefined;
/** 페이지 번호 — 소수는 내림, 1 미만 · 수가 아니면 1(05 60·70-17) */
export declare function pageOf(params: QueryRecord, key?: string): number;
/** 전체 페이지 수 — 응답이 답한 크기로 센다. 크기가 0 이하면 1 */
export declare function pageCountOf(page: {
    total: number;
    size: number;
}): number;
/** 지금 주소에서 몇 개만 바꾼 주소 — null · 빈 값 · 기본값은 쿼리에서 뺀다 */
export declare function hrefWith(path: string, params: QueryRecord | URLSearchParams, changes: QueryChanges, opts?: HrefOptions): string;
/** 검색 폼이 함께 보낼 조건(숨은 필드) — 검색어 · 페이지를 뺀 지금 조건 */
export declare function keepFor(params: QueryRecord, name?: string, resetOnChange?: readonly string[]): Record<string, string>;
