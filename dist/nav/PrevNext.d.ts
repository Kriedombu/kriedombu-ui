import { type DomProps } from "../core/dom-props.ts";
export type PrevNextProps = DomProps & {
    /** 전체 수 */
    total: number;
    /** 몇 번째(1부터) */
    value?: number;
    defaultValue?: number;
    onChange?: (value: number) => void;
    /** 주면 링크 — null이면 그 끝 */
    prevHref?: string | null;
    nextHref?: string | null;
};
export declare function PrevNext({ total: rawTotal, value, defaultValue, onChange, prevHref, nextHref, ...rest }: PrevNextProps): import("react").JSX.Element | null;
