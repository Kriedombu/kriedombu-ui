import { type DomProps } from "../core/dom-props.ts";
export type PrevNextProps = DomProps & {
    /** 전체 수 */
    total: number;
    /** 몇 번째(1부터) */
    value?: number;
    defaultValue?: number;
    /** 이전 · 다음 버튼을 누를 때 새 번호(1 – total) — 끝을 넘지 않는다. prevHref · nextHref를 주면 링크라 부르지 않음 */
    onChange?: (value: number) => void;
    /** 주면 링크 — null이면 그 끝 */
    prevHref?: string | null;
    nextHref?: string | null;
};
export declare function PrevNext({ total: rawTotal, value, defaultValue, onChange, prevHref, nextHref, ...rest }: PrevNextProps): import("react").JSX.Element | null;
