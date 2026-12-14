import type { ReactNode } from "react";
import { type DomProps } from "../core/dom-props.ts";
export type FilterBarProps = DomProps & {
    /** 검색 영역의 이름 — 「주문 필터」 */
    label: string;
    /** 검색 필드 · 필터 버튼들 */
    children: ReactNode;
    /** 오른쪽 끝의 정렬 */
    sort?: ReactNode;
};
/** 서버 컴포넌트에서도 그린다 */
export declare function FilterBar({ label, children, sort, ...rest }: FilterBarProps): import("react").JSX.Element;
