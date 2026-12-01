import { type DomProps } from "../core/dom-props.ts";
export type ToasterPlacement = "top" | "bottom" | "top start" | "top end" | "bottom start" | "bottom end";
export type ToasterProps = DomProps & {
    /** card 웹 · pill 어드민 */
    look?: "card" | "pill";
    placement?: ToasterPlacement;
    /** 보이는 수 — card 3 · pill 2. 넘친 것은 뒤에 숨고 시간은 간다 */
    maxVisible?: number;
};
/** 앱 뿌리에 하나 */
export declare function Toaster(props: ToasterProps): import("react").JSX.Element | null;
