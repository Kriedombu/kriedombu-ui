import { type ReactNode } from "react";
import { type DomProps } from "../core/dom-props.ts";
import { type HrefOptions, type QueryChanges } from "../behavior/list-query.ts";
/** 안의 조건 바꾸기가 같은 isPending을 본다 */
export declare function ListQueryProvider({ children }: {
    children: ReactNode;
}): import("react").JSX.Element;
/** 안의 조건 바꾸기가 도는 동안만 도는 표시와 읽는 글(list.pending) — 자리는 늘 있다(role="status") */
export declare function ListPending({ label, ...rest }: DomProps & {
    label?: string;
}): import("react").JSX.Element;
export type ListQueryOptions = Omit<HrefOptions, "keepPage"> & {
    /** 필터 · 정렬의 기록 */
    history?: "replace" | "push";
    /** 검색어 이름 — 이 값만 바꾸는 것은 늘 replace */
    searchKey?: string;
};
export declare function useListQuery({ history, searchKey, ...options }?: ListQueryOptions): {
    pathname: string;
    params: import("next/navigation").ReadonlyURLSearchParams;
    isPending: boolean;
    hrefWith: (changes: QueryChanges, o?: {
        keepPage?: boolean;
    }) => string;
    set: (changes: QueryChanges, o?: {
        keepPage?: boolean;
        history?: "replace" | "push";
    }) => void;
    refresh: () => void;
};
