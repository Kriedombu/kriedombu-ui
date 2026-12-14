import { type DomProps } from "../core/dom-props.ts";
export type BackToTopProps = DomProps & {
    /** 눌렀을 때 포커스가 갈 본문(tabIndex -1) */
    mainId?: string;
    /** 아래 · 오른쪽 여백 */
    offset?: number;
    label?: string;
};
export declare function BackToTop({ mainId, offset, label, ...rest }: BackToTopProps): import("react").ReactPortal | null;
