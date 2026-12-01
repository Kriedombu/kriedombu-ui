import { type DomProps } from "../core/dom-props.ts";
export type BackButtonProps = DomProps & {
    /** 있으면 링크 — 목록 조건을 붙인 주소는 앱(listBack) */
    href?: string;
    /** href가 없고 히스토리도 없을 때 */
    fallbackHref?: string;
    /** 어디로 가는지 */
    label?: string;
    /** outline은 오류 화면의 단추 줄(68) */
    variant?: "ghost" | "outline" | "link";
};
export declare function BackButton({ href, fallbackHref, label, variant, ...rest }: BackButtonProps): import("react").JSX.Element;
