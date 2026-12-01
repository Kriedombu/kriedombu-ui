import { type DomProps } from "../core/dom-props.ts";
export type MarkProps = DomProps & {
    isOn: boolean;
    children?: string;
};
export declare function Mark({ isOn, children, ...rest }: MarkProps): import("react").JSX.Element;
