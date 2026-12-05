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
    /** 글을 숨기고 화살표만 — 이름(label)은 화면 읽기 이름 + 풍선(규칙 3). 앱 바 꼴 위 줄이 좁을 때(규칙 4.7 「뒤로 자리」 · Apple HIG Toolbars · Material top app bar).
     *  ghost · outline만(link 꼴은 ghost로 그림) */
    iconOnly?: boolean;
};
export declare function BackButton({ href, fallbackHref, label, variant, iconOnly, ...rest }: BackButtonProps): import("react").JSX.Element;
