import { type DomProps } from "../core/dom-props.ts";
export type NavProgressProps = DomProps & {
    /** 경로 + 질의 — 바뀌면 옮겨진 것 */
    currentKey: string;
};
export declare function NavProgress({ currentKey, ...rest }: NavProgressProps): import("react").JSX.Element;
