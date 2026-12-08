import type { ReactNode } from "react";
import { type DomProps } from "../core/dom-props.ts";
import type { PageHeadSlots } from "./types.ts";
export type ListPageProps = DomProps & PageHeadSlots & {
    /** 페이지 폭 — page 1200(기본 · 웹) · full(어드민) */
    width?: "page" | "full";
    /** 왼쪽 필터 칸 — 이름(aside의 aria-label)과 내용(FilterPanel). 없으면 한 열 */
    filter?: DomProps & {
        label: string;
        children: ReactNode;
    };
    /** 결과(검색 줄 · 걸린 조건 · CardGrid · ListPanel · 페이지 번호) */
    children: ReactNode;
};
/** 목록 틀 — 왼쪽 필터 칸이 있으면 칸마다 위아래 --sec(필터 칸의 세로선이 머리글 아래부터 닿게 — W2 판정 3-3) */
export declare function ListPage({ width, header, primaryAction, secondaryActions, notice, loading, filter, children, ...rest }: ListPageProps): import("react").JSX.Element;
export type ListPageFilterToggleProps = DomProps & {
    /** 필터 서랍 단추(36 FilterDrawer) */
    children: ReactNode;
};
/** 왼쪽 필터 칸이 숨는 폭(목록 틀 760 아래)에서만 보이는 자리 — 검색 줄 안의 필터 서랍 단추를 담는다.
 *  94 FilterToggle과 같은 것(목록 틀 밖 Split filter에도 쓰는 이름 — 결정 162 G23-1) — 칸 질의 kui-filter 하나로 칸과 함께 바뀐다 */
export declare function ListPageFilterToggle({ children, ...rest }: ListPageFilterToggleProps): import("react").JSX.Element;
