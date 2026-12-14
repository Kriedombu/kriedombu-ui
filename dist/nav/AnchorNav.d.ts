import { type DomProps } from "../core/dom-props.ts";
export type AnchorNavItem = {
    id: string;
    label: string;
};
export type AnchorNavProps = DomProps & {
    items: readonly AnchorNavItem[];
    /** 이름(예: 「상품 정보 바로가기」) */
    label: string;
    /** horizontal 가로 줄(기본) · vertical 옆 열 목차(한 줄에 하나 · 지금 섹션 표시) */
    orientation?: "horizontal" | "vertical";
};
export declare function AnchorNav({ items, label, orientation, ...rest }: AnchorNavProps): import("react").JSX.Element | null;
