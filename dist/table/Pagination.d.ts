import { type MouseEvent } from "react";
import { type QueryRecord } from "../behavior/list-query.ts";
import { type DomProps } from "../core/dom-props.ts";
export type PaginationProps = DomProps & {
    /** 지금 페이지 — 0 · 음수 · 글자는 1(05 30-11) */
    page: number;
    /** 한 페이지 행 수 */
    size: number;
    total: number;
    /** 서버 컴포넌트에서 — 지금 경로와 조건. 1페이지는 page를 뺀다 */
    path?: string;
    query?: QueryRecord;
    pageParam?: string;
    /** 클라이언트에서 — 페이지마다 주소 */
    hrefFor?: (page: number) => string;
    /** 한 화면에 둘이면 다르게 */
    label?: string;
    /** 요약의 단위(기본 「건」) */
    unit?: string;
    /** 지금 앞뒤 번호 수 */
    siblings?: number;
    /** 같은 탭 이동만(보조 키 · 가운데 버튼은 호출하지 않음) */
    onNavigate?: (page: number, event: MouseEvent<HTMLAnchorElement>) => void;
    /** 넘긴 뒤 맨 위를 맞출 목록 — 없으면 문서 순서로 바로 앞의 39 · 42 */
    scrollTargetId?: string;
    /** 행 수 선택(05 30-5 · 30-9) — 바꾸면 1페이지 · 위치 유지 · replace */
    pageSizes?: readonly number[];
    sizeParam?: string;
    onSizeChange?: (size: number) => void;
};
/** 보일 번호 — 처음 · 끝 · 지금 앞뒤 siblings. 한 칸만 비면 그 번호, 더 비면 줄임표(ellipsis) */
export declare function pageWindow(page: number, count: number, siblings?: number): (number | "gap")[];
export declare function Pagination({ page: rawPage, size, total, path, query, pageParam, hrefFor, label, unit, siblings, onNavigate, scrollTargetId, pageSizes, sizeParam, onSizeChange, ...rest }: PaginationProps): import("react").JSX.Element | null;
