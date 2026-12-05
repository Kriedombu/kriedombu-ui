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
/**
 * 목록 질의(검색어 · 거르개 · 페이지)를 주소에 두고 읽고 바꾼다(useSearchParams · router).
 * 훅이라 제 Suspense 경계를 둘 수 없다 — 정적으로 미리 그리는 경로면 이 훅을 부르는 컴포넌트를 Suspense 경계 안에 둔다
 * (없으면 next build 실패 — missing-suspense-with-csr-bailout). 페이지가 searchParams를 받는 경로(요청마다 그림)는 경계 없이 된다
 */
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
