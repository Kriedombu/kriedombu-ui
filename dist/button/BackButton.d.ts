import { type DomProps } from "../core/dom-props.ts";
export type BackButtonProps = DomProps & {
    /** 있으면 링크 — 목록 쿼리를 붙인 주소는 앱(listBack) */
    href?: string;
    /** href가 없고 히스토리도 없을 때 */
    fallbackHref?: string;
    /** 어디로 가는지 */
    label?: string;
    /** outline은 오류 화면의 버튼 그룹(68) */
    variant?: "ghost" | "outline" | "link";
    /** 글을 숨기고 왼쪽 화살표(arrow-left)만 — 이름(label)은 접근 가능한 이름 + 툴팁(규칙 3). 앱 바 맨 앞(DocumentPage · 규칙 4.7 「뒤로 자리」 ·
     *  Material top app bar의 이끄는 아이콘). ghost · outline만(link variant는 ghost로 그림) */
    iconOnly?: boolean;
};
export declare function BackButton({ href, fallbackHref, label, variant, iconOnly, ...rest }: BackButtonProps): import("react").JSX.Element;
